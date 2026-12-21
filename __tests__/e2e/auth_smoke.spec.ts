import crypto from "crypto";
import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { assertSafeVitestDatabaseEnvironment } from "../../prisma/seedGuard";

let prisma: PrismaClient;
const createdUserIds: string[] = [];

test.beforeAll(() => {
  if ((process.env.CI === "true" || process.env.CI === "1") && !process.env.DATABASE_URL?.trim()) {
    throw new Error("[auth-smoke] CI=true nhưng thiếu DATABASE_URL cho Playwright Auth E2E.");
  }
  assertSafeVitestDatabaseEnvironment();
  prisma = new PrismaClient();
});

test.afterAll(async () => {
  if (prisma) {
    if (createdUserIds.length > 0) {
      await prisma.profile
        .deleteMany({
          where: { id: { in: createdUserIds } },
        })
        .catch(() => {});
    }
    await prisma.$disconnect();
  }
});

test.describe("Auth Smoke E2E (R8 + SEC-03 + OAuth Callback)", () => {
  test("login, /api/auth/me, /api/auth/refresh, reset password revokes old cookie, logout & OAuth callback", async ({
    browser,
    page,
    baseURL,
  }) => {
    const suffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const email = `e2e_auth_${suffix}@xpenglish.test`;
    const initialPassword = "InitialPass123!";
    const nextPassword = "RotatedPass456!";

    // 1. Register test account cleanly against real DB
    const regRes = await page.request.post("/api/auth/register", {
      data: {
        fullName: "Auth Smoke User",
        email,
        password: initialPassword,
        confirmOver16: true,
      },
    });
    expect(regRes.status()).toBe(200);
    const regJson = await regRes.json();
    expect(regJson.success).toBe(true);
    const userId = regJson.user?.id as string;
    expect(userId).toBeTruthy();
    createdUserIds.push(userId);

    // Sign out registration cookie so UI login is tested cleanly from /login
    await page.request.post("/api/auth/logout");

    // 2. UI Login via /login form
    await page.goto("/login");
    await page.locator('input[type="text"], input[type="email"]').first().fill(email);
    await page.locator('input[type="password"]').first().fill(initialPassword);
    await page.getByRole("button", { name: /Đăng nhập|Sign in/i }).click();
    await page.waitForURL((url) => url.pathname === "/dashboard" || url.pathname === "/onboarding", {
      timeout: 15_000,
    });

    // 3. Verify GET /api/auth/me & POST /api/auth/refresh on valid session
    const meRes = await page.request.get("/api/auth/me");
    expect(meRes.status()).toBe(200);
    const meJson = await meRes.json();
    expect(meJson.success).toBe(true);
    expect(meJson.data?.email).toBe(email);

    const cookiesBeforeReset = await page.context().cookies();
    const initialCookie = cookiesBeforeReset.find((c) => c.name === "xp_voca_session")?.value;
    expect(initialCookie).toBeTruthy();

    const refreshRes = await page.request.post("/api/auth/refresh");
    expect(refreshRes.status()).toBe(200);
    const refreshJson = await refreshRes.json();
    expect(refreshJson.success).toBe(true);

    // 4. Simulate password reset & assert old token is globally rejected with 401 (R8)
    const rawResetToken = `smoke_reset_${suffix}`;
    const resetTokenHash = crypto.createHash("sha256").update(rawResetToken).digest("hex");
    await prisma.profile.update({
      where: { id: userId },
      data: {
        passwordResetToken: resetTokenHash,
        passwordResetExpires: new Date(Date.now() + 30 * 60 * 1000),
      },
    });

    const resetRes = await page.request.post("/api/auth/reset-password", {
      data: {
        token: rawResetToken,
        newPassword: nextPassword,
      },
    });
    expect(resetRes.status()).toBe(200);

    // Replay the stale session cookie captured BEFORE password reset in an isolated context
    const staleCtx = await browser.newContext({
      baseURL: baseURL || "http://localhost:3000",
      extraHTTPHeaders: {
        cookie: `xp_voca_session=${initialCookie}`,
      },
    });
    try {
      const staleMe = await staleCtx.request.get("/api/auth/me");
      expect(staleMe.status()).toBe(401);

      const staleRefresh = await staleCtx.request.post("/api/auth/refresh");
      expect(staleRefresh.status()).toBe(401);

      const staleProfile = await staleCtx.request.get("/api/user/profile");
      expect(staleProfile.status()).toBe(401);
    } finally {
      await staleCtx.close();
    }

    // Old password must fail; new password must succeed
    const oldLoginRes = await page.request.post("/api/auth/login", {
      data: { emailOrUsername: email, password: initialPassword },
    });
    expect(oldLoginRes.status()).toBe(401);

    const newLoginRes = await page.request.post("/api/auth/login", {
      data: { emailOrUsername: email, password: nextPassword },
    });
    expect(newLoginRes.status()).toBe(200);

    const verifiedMeAfterLogin = await page.request.get("/api/auth/me");
    expect(verifiedMeAfterLogin.status()).toBe(200);

    // 5. Logout clears session cookie & blocks protected route
    const logoutRes = await page.request.post("/api/auth/logout");
    expect(logoutRes.status()).toBe(200);

    const meAfterLogout = await page.request.get("/api/auth/me");
    const meLogoutJson = await meAfterLogout.json();
    expect(meLogoutJson.data).toBeNull();

    const refreshAfterLogout = await page.request.post("/api/auth/refresh");
    expect(refreshAfterLogout.status()).toBe(401);

    await page.goto("/profile");
    await page.waitForURL((url) => url.pathname === "/login", { timeout: 10_000 });

    // 6. OAuth callback CSRF state rejection, valid state pass-through & UI error banner
    const badOAuthRes = await page.request.get(
      "/api/auth/google/callback?state=invalid_csrf_state&code=fake_code",
      { maxRedirects: 0 }
    );
    expect([302, 307, 308]).toContain(badOAuthRes.status());
    const locationHeader = badOAuthRes.headers()["location"] || "";
    expect(locationHeader).toContain("/login?error=google_state_invalid");

    await page.goto(locationHeader);
    await expect(
      page.getByText(/Phiên xác thực Google đã hết hạn hoặc không hợp lệ/i)
    ).toBeVisible();

    const validState = crypto.randomBytes(32).toString("base64url");
    const oauthCtx = await browser.newContext({
      baseURL: baseURL || "http://localhost:3000",
      extraHTTPHeaders: {
        cookie: `xp_voca_oauth_state_google=${validState}`,
      },
    });
    try {
      const validStateRes = await oauthCtx.request.get(
        `/api/auth/google/callback?state=${encodeURIComponent(validState)}&code=smoke_code`,
        { maxRedirects: 0 }
      );
      expect([302, 307, 308]).toContain(validStateRes.status());
      const validStateLocation = validStateRes.headers()["location"] || "";
      expect(validStateLocation).not.toContain("google_state_invalid");
      expect(validStateLocation).toContain("/login?error=google_");

      if (process.env.ENABLE_MOCK_OAUTH === "true") {
        const mockOAuthRes = await oauthCtx.request.get("/api/auth/google", { maxRedirects: 0 });
        expect([302, 307, 308]).toContain(mockOAuthRes.status());
        const oauthMe = await oauthCtx.request.get("/api/auth/me");
        expect(oauthMe.status()).toBe(200);
        const oauthMeJson = await oauthMe.json();
        if (oauthMeJson?.data?.id) {
          createdUserIds.push(oauthMeJson.data.id);
        }
        const oauthRefresh = await oauthCtx.request.post("/api/auth/refresh");
        expect(oauthRefresh.status()).toBe(200);
      }
    } finally {
      await oauthCtx.close();
    }
  });
});
