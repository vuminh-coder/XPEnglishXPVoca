import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma, mockSendVerifyEmail } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
  mockSendVerifyEmail: vi.fn(async () => ({ delivered: true, provider: "dev-log" })),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("@/infrastructure/email/authMailer", () => ({
  sendPasswordResetEmail: vi.fn(async () => ({ delivered: true, provider: "dev-log" })),
  sendEmailVerificationEmail: mockSendVerifyEmail,
}));

import { POST as registerHandler } from "@/app/api/auth/register/route";
import { POST as loginHandler } from "@/app/api/auth/login/route";
import { GET as meHandler } from "@/app/api/auth/me/route";
import { resolveOrCreateOAuthProfile } from "@/infrastructure/auth/oauthProfileHelper";
import {
  isSecureCookieRequest,
  SESSION_COOKIE_NAME,
} from "@/infrastructure/auth/sessionHelpers";
import { issueAuthSessionToken } from "@/infrastructure/auth/sessionHelpers";
import { hashPassword } from "@/infrastructure/auth/password";

function makeP2022Error(column = "profiles.age_confirmed_at", modelName?: string) {
  const err = new Error(
    `Invalid \`prisma.profile.findFirst()\` invocation:\n\nThe column \`${column}\` does not exist in the current database.`
  ) as Error & { code?: string; meta?: { column?: string; modelName?: string } };
  err.code = "P2022";
  err.meta = modelName ? { modelName, column } : { column };
  return err;
}

describe("Auth Resilience against Unmigrated Dot 3A Neon Columns (P2022) & Loopback HTTP Cookies", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("allows POST /api/auth/register to succeed with cookie when DB lacks Dot 3A profile columns (P2022)", async () => {
    mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);

    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => {
      if ("ageConfirmedAt" in data || "emailVerifiedAt" in data) {
        throw makeP2022Error("profiles.age_confirmed_at");
      }
      return data;
    });
    mockPrisma.profile.create.mockImplementationOnce(async ({ data, select }: any) => {
      expect(data).not.toHaveProperty("ageConfirmedAt");
      expect(data).not.toHaveProperty("emailVerifiedAt");
      expect(data).not.toHaveProperty("emailVerificationToken");
      expect(data).not.toHaveProperty("emailVerificationExpires");
      expect(select).not.toHaveProperty("ageConfirmedAt");
      expect(select).not.toHaveProperty("emailVerifiedAt");
      return {
        ...data,
        avatarUrl: null,
        isPremium: false,
        premiumTier: null,
        premiumStartedAt: null,
        premiumExpiresAt: null,
        doubleXpUntil: null,
        activeAvatarFrame: null,
        activeChatBubble: null,
      };
    });

    const req = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.99.1.1" },
      body: JSON.stringify({
        fullName: "Fallback Learner",
        email: "fallback_reg@xpenglish.vn",
        password: "Password123!",
        termsAccepted: true,
      }),
    });

    const res = await registerHandler(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.user.email).toBe("fallback_reg@xpenglish.vn");
    expect(json.user.ageConfirmedAt).toBeNull();
    expect(json.user.emailVerifiedAt).toBeNull();
    expect(res.cookies.get(SESSION_COOKIE_NAME)?.value).toBeTruthy();
    // Token was not saved in DB without email_verification_token column -> skip sending invalid link
    expect(mockSendVerifyEmail).not.toHaveBeenCalled();
  });

  it("allows POST /api/auth/login to succeed when DB lacks age_confirmed_at / email_verified_at (P2022)", async () => {
    const pwdHash = hashPassword("Secret123!");
    mockPrisma.profile.findFirst.mockImplementationOnce(async ({ select }: any) => {
      if (select?.ageConfirmedAt || select?.emailVerifiedAt) {
        throw makeP2022Error("profiles.age_confirmed_at");
      }
      return null;
    });
    mockPrisma.profile.findFirst.mockImplementationOnce(async ({ select }: any) => {
      expect(select).not.toHaveProperty("ageConfirmedAt");
      expect(select).not.toHaveProperty("emailVerifiedAt");
      return {
        id: "usr_legacy_p2022",
        username: "legacy_p2022",
        fullName: "Legacy Learner",
        email: "legacy_p2022@xpenglish.vn",
        passwordHash: pwdHash,
        role: "USER",
        level: 3,
        totalXp: 150,
        currentStreak: 2,
        longestStreak: 5,
        minutesStudied: 20,
        avatarEmoji: "🦉",
        avatarUrl: null,
        title: "Học viên",
        coins: 120,
        streakFreezes: 1,
        isPremium: false,
        premiumTier: null,
        premiumStartedAt: null,
        premiumExpiresAt: null,
        doubleXpUntil: null,
        activeAvatarFrame: null,
        activeChatBubble: null,
      };
    });

    const req = new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.99.1.2" },
      body: JSON.stringify({
        emailOrUsername: "legacy_p2022@xpenglish.vn",
        password: "Secret123!",
      }),
    });

    const res = await loginHandler(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.user.id).toBe("usr_legacy_p2022");
    expect(json.user.ageConfirmedAt).toBeNull();
    expect(json.user.emailVerifiedAt).toBeNull();
    expect(res.cookies.get(SESSION_COOKIE_NAME)?.value).toBeTruthy();
  });

  it("does NOT swallow unrelated P2022 column errors on login/register", async () => {
    mockPrisma.profile.findFirst.mockRejectedValueOnce(makeP2022Error("profiles.password_hash"));

    const req = new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.99.1.3" },
      body: JSON.stringify({
        emailOrUsername: "broken@xpenglish.vn",
        password: "Secret123!",
      }),
    });

    const res = await loginHandler(req);
    expect(res.status).toBe(500);
  });

  it("allows GET /api/auth/me and OAuth profile resolution when DB lacks Dot 3A columns (P2022)", async () => {
    const pwdHash = hashPassword("OAuthSecret1!");
    const token = issueAuthSessionToken({
      id: "usr_me_p2022",
      email: "me_p2022@xpenglish.vn",
      username: "mep2022",
      role: "USER",
      passwordHash: pwdHash,
    });

    mockPrisma.profile.findUnique.mockImplementationOnce(async ({ select }: any) => {
      if (select?.ageConfirmedAt || select?.emailVerifiedAt) {
        throw makeP2022Error("profiles.email_verified_at");
      }
      return null;
    });
    mockPrisma.profile.findUnique.mockImplementationOnce(async ({ select }: any) => {
      expect(select).not.toHaveProperty("ageConfirmedAt");
      expect(select).not.toHaveProperty("emailVerifiedAt");
      return {
        id: "usr_me_p2022",
        username: "mep2022",
        fullName: "Me P2022",
        email: "me_p2022@xpenglish.vn",
        passwordHash: pwdHash,
        level: 1,
        totalXp: 0,
        currentStreak: 1,
        longestStreak: 1,
        minutesStudied: 0,
        avatarEmoji: null,
        avatarUrl: null,
        bio: null,
        preferences: null,
        title: "Newbie",
        coins: 100,
        streakFreezes: 0,
        role: "USER",
        isPremium: false,
        premiumTier: null,
        premiumStartedAt: null,
        premiumExpiresAt: null,
        doubleXpUntil: null,
        activeAvatarFrame: null,
        activeChatBubble: null,
        _count: { vocabularies: 0 },
      };
    });

    const meRes = await meHandler(
      new NextRequest("http://localhost:3000/api/auth/me", {
        headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
      })
    );
    const meJson = await meRes.json();
    expect(meRes.status).toBe(200);
    expect(meJson.success).toBe(true);
    expect(meJson.data.id).toBe("usr_me_p2022");

    // OAuth lookup + creation with P2022 fallback
    mockPrisma.profile.findFirst
      .mockRejectedValueOnce(makeP2022Error("profiles.age_confirmed_at"))
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null);
    mockPrisma.profile.create
      .mockRejectedValueOnce(makeP2022Error("profiles.email_verified_at"))
      .mockImplementationOnce(async ({ data }: any) => {
        expect(data).not.toHaveProperty("emailVerifiedAt");
        return data;
      });

    const oauthRes = await resolveOrCreateOAuthProfile({
      provider: "google",
      providerUserId: "gg_p2022",
      email: "oauth_p2022@gmail.com",
      hasVerifiedEmail: true,
      displayName: "OAuth Learner",
    });
    expect(oauthRes.isNewUser).toBe(true);
    expect(oauthRes.profile.id).toBe("usr_gg_gg_p2022");
  });

  it("sets non-Secure cookie for local HTTP loopback requests even in production with https NEXT_PUBLIC_APP_URL", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://xpenglishvoca.vercel.app";
    vi.stubEnv("NODE_ENV", "production");
    try {
      const localHttpReq = new NextRequest("http://0.0.0.0:3000/api/auth/login", {
        headers: { host: "localhost:3000" },
      });
      expect(isSecureCookieRequest(localHttpReq)).toBe(false);

      const loopback127Req = new NextRequest("http://127.0.0.1:3000/api/auth/login", {
        headers: { host: "127.0.0.1:3000" },
      });
      expect(isSecureCookieRequest(loopback127Req)).toBe(false);

      const prodHttpsReq = new NextRequest("http://0.0.0.0:3000/api/auth/login", {
        headers: {
          "x-forwarded-proto": "https",
          "x-forwarded-host": "xpenglishvoca.vercel.app",
        },
      });
      expect(isSecureCookieRequest(prodHttpsReq)).toBe(true);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("recovers login & OAuth lookup when @prisma/adapter-pg emits opaque P2022 (not available) on Profile, while still throwing if fallback fails", async () => {
    const pwdHash = hashPassword("AdapterSecret1!");
    mockPrisma.profile.findFirst.mockImplementationOnce(async ({ select }: any) => {
      if (select?.ageConfirmedAt || select?.emailVerifiedAt) {
        throw makeP2022Error("(not available)", "Profile");
      }
      return null;
    });
    mockPrisma.profile.findFirst.mockResolvedValueOnce({
      id: "usr_adapter_p2022",
      username: "adapter_p2022",
      fullName: "Adapter Learner",
      email: "adapter_p2022@xpenglish.vn",
      passwordHash: pwdHash,
      role: "USER",
      level: 2,
      totalXp: 50,
      currentStreak: 1,
      longestStreak: 1,
      minutesStudied: 10,
      avatarEmoji: "🦉",
      avatarUrl: null,
      title: "Học viên",
      coins: 100,
      streakFreezes: 0,
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      doubleXpUntil: null,
      activeAvatarFrame: null,
      activeChatBubble: null,
    });

    const loginRes = await loginHandler(
      new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.99.1.11" },
        body: JSON.stringify({
          emailOrUsername: "adapter_p2022@xpenglish.vn",
          password: "AdapterSecret1!",
        }),
      })
    );
    const loginJson = await loginRes.json();
    expect(loginRes.status).toBe(200);
    expect(loginJson.success).toBe(true);
    expect(loginJson.user.id).toBe("usr_adapter_p2022");

    // OAuth lookup with opaque P2022 (not available) on Profile also recovers cleanly
    mockPrisma.profile.findFirst
      .mockRejectedValueOnce(makeP2022Error("(not available)", "Profile"))
      .mockResolvedValueOnce({
        id: "usr_gg_adapter",
        email: "adapter_oauth@gmail.com",
        username: "adapter_oauth",
        fullName: "OAuth Adapter",
        role: "USER",
        passwordHash: null,
        totalXp: 10,
        minutesStudied: 5,
        avatarUrl: null,
      });

    const oauthRes = await resolveOrCreateOAuthProfile({
      provider: "google",
      providerUserId: "gg_adapter",
      email: "adapter_oauth@gmail.com",
      hasVerifiedEmail: true,
      displayName: "OAuth Adapter",
    });
    expect(oauthRes.profile.id).toBe("usr_gg_adapter");

    // If fallback query itself fails with opaque P2022 (genuinely missing base column), do NOT swallow -> 500
    mockPrisma.profile.findFirst
      .mockRejectedValueOnce(makeP2022Error("(not available)", "Profile"))
      .mockRejectedValueOnce(makeP2022Error("(not available)", "Profile"));

    const brokenRes = await loginHandler(
      new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.99.1.12" },
        body: JSON.stringify({
          emailOrUsername: "broken_adapter@xpenglish.vn",
          password: "AdapterSecret1!",
        }),
      })
    );
    expect(brokenRes.status).toBe(500);
  });
});
