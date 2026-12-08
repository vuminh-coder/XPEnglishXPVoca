// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { NextRequest } from "next/server";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/login",
}));

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
    },
  },
}));

vi.mock("@/infrastructure/database/prisma", async () => {
  const dbErrors = await import("@/infrastructure/database/dbErrors");
  return {
    prisma: mockPrisma,
    safeDbExecute: vi.fn(async (op: () => Promise<unknown>) => {
      try {
        return await op();
      } catch {
        return null;
      }
    }),
    handlePrismaError: (error: unknown) => {
      if (dbErrors.isDatabaseUnavailableError(error)) {
        return { error: dbErrors.DB_UNAVAILABLE_MESSAGE, status: 503 };
      }
      return { error: "Database error", status: 500 };
    },
    ...dbErrors,
  };
});

import {
  AuthServiceUnavailableError,
  getAuthenticatedUserId,
  requireAdminUser,
} from "@/infrastructure/auth/auth";
import { issueAuthSessionToken } from "@/infrastructure/auth/sessionHelpers";
import { hashPassword } from "@/infrastructure/auth/password";
import { signAuthToken } from "@/infrastructure/auth/jwt";
import { GET as getMe } from "@/app/api/auth/me/route";
import { POST as postRefresh } from "@/app/api/auth/refresh/route";
import { GET as getProfile } from "@/app/api/user/profile/route";
import { GET as getAdminOverview } from "@/app/api/admin/overview/route";
import { GET as getDashboardOverview } from "@/app/api/dashboard/overview/route";
import { GET as getMyVideo } from "@/app/api/myvideo/route";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { proxy } from "@/proxy";
import LoginPage from "@/app/(auth)/login/page";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe("PR1 Auth Item 3a — DB Outage 503 vs Revoked 401 & Client Session Preservation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("localStorage", createMemoryStorage());
    vi.stubGlobal("sessionStorage", createMemoryStorage());
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
    });
    useNotificationStore.setState({ toasts: [], notificationsEnabled: true });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("Server: returns HTTP 503 (never 401) and preserves cookie when DB errors/times out during auth verification", async () => {
    const pwdHash = hashPassword("StrongPass1!");
    const validToken = issueAuthSessionToken({
      id: "user_503_test",
      email: "user503@xp.vn",
      username: "user503",
      role: "ADMIN",
      passwordHash: pwdHash,
    });
    const reqInit = { headers: { cookie: `xp_voca_session=${validToken}` } };

    // Simulate PostgreSQL unreachable (P1001) and pool/socket timeout
    mockPrisma.profile.findUnique.mockRejectedValue(
      Object.assign(new Error("Can't reach database server at localhost:5432"), { code: "P1001" })
    );

    await expect(
      getAuthenticatedUserId(new Request("http://localhost/api/user/profile", reqInit))
    ).rejects.toBeInstanceOf(AuthServiceUnavailableError);

    const adminAuth = await requireAdminUser(new Request("http://localhost/api/admin/overview", reqInit));
    expect(adminAuth.authorized).toBe(false);
    if (!adminAuth.authorized) {
      expect(adminAuth.response.status).toBe(503);
    }

    const meRes = await getMe(new NextRequest("http://localhost/api/auth/me", reqInit));
    expect(meRes.status).toBe(503);
    // Must NEVER issue a clearing cookie header during transient DB outage
    expect(meRes.headers.get("set-cookie")).toBeNull();

    const refreshRes = await postRefresh(
      new NextRequest("http://localhost/api/auth/refresh", { method: "POST", ...reqInit })
    );
    expect(refreshRes.status).toBe(503);
    expect(refreshRes.headers.get("set-cookie")).toBeNull();

    const profileRes = await getProfile(new Request("http://localhost/api/user/profile", reqInit));
    expect(profileRes.status).toBe(503);

    const adminRes = await getAdminOverview(
      new NextRequest("http://localhost/api/admin/overview", reqInit)
    );
    expect(adminRes.status).toBe(503);

    const overviewRes = await getDashboardOverview(
      new Request("http://localhost/api/dashboard/overview", reqInit)
    );
    expect(overviewRes.status).toBe(503);

    const myvideoRes = await getMyVideo(new Request("http://localhost/api/myvideo", reqInit));
    expect(myvideoRes.status).toBe(503);
  });

  it("Server: contrasts DB outage (503) with genuinely revoked/missing-pwdSig tokens (401 + clear cookie)", async () => {
    const newHash = hashPassword("NewPass9!");
    const missingSigToken = signAuthToken({ userId: "user_revoked_01", role: "USER" });
    mockPrisma.profile.findUnique.mockResolvedValue({
      id: "user_revoked_01",
      passwordHash: newHash,
      role: "USER",
    });

    const reqInit = { headers: { cookie: `xp_voca_session=${missingSigToken}` } };
    expect(
      await getAuthenticatedUserId(new Request("http://localhost/api/user/profile", reqInit))
    ).toBeNull();

    const meRes = await getMe(new NextRequest("http://localhost/api/auth/me", reqInit));
    expect(meRes.status).toBe(401);
    const setCookie = meRes.headers.get("set-cookie") || "";
    expect(setCookie).toContain("xp_voca_session=");
  });

  it("Client: preserves in-memory & localStorage session when /api/auth/me returns 503, and wipes only on 401", async () => {
    const hydratedUser = {
      ...DEFAULT_LEARNER_USER,
      id: "auth_user_503",
      username: "minhnguyen",
      fullName: "Minh Nguyen",
      email: "minh@xp.vn",
      level: 4,
      totalXp: 1200,
      coins: 350,
      currentStreak: 6,
      longestStreak: 12,
      wordsLearned: 80,
      minutesStudied: 240,
      title: "Học Giả",
    };

    // 1. In-memory hydrated user encounters 503 -> must preserve user & isAuthenticated=true & active_userId
    localStorage.setItem("xp_voca_active_userId", "auth_user_503");
    localStorage.setItem("xp_voca_user_auth_user_503", JSON.stringify(hydratedUser));
    useUserStore.setState({ user: hydratedUser, isAuthenticated: true, hasCheckedSession: false });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ success: false, error: "Database unavailable", data: null }), {
          status: 503,
          headers: { "content-type": "application/json" },
        })
      )
    );

    await useUserStore.getState().checkSession();
    expect(useUserStore.getState().isAuthenticated).toBe(true);
    expect(useUserStore.getState().hasCheckedSession).toBe(true);
    expect(useUserStore.getState().user?.id).toBe("auth_user_503");
    expect(localStorage.getItem("xp_voca_active_userId")).toBe("auth_user_503");

    // 2. Fresh page reload (store user === null) during 503 outage -> must restore cached auth user WITHOUT dropping to guest
    useUserStore.setState({ user: null, isAuthenticated: false, hasCheckedSession: false });
    await useUserStore.getState().checkSession();
    expect(useUserStore.getState().isAuthenticated).toBe(true);
    expect(useUserStore.getState().hasCheckedSession).toBe(true);
    expect(useUserStore.getState().user?.id).toBe("auth_user_503");
    expect(localStorage.getItem("xp_voca_active_userId")).toBe("auth_user_503");

    // 3. Genuine 401 session revocation -> must downgrade to local_user & clear active_userId
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ success: false, error: "Phiên đăng nhập đã hết hiệu lực.", data: null }), {
          status: 401,
          headers: { "content-type": "application/json" },
        })
      )
    );

    await useUserStore.getState().checkSession();
    expect(useUserStore.getState().isAuthenticated).toBe(false);
    expect(localStorage.getItem("xp_voca_active_userId")).toBe("local_user");
    expect(useUserStore.getState().user?.id).toBe("local_user");
    expect(
      useNotificationStore
        .getState()
        .toasts.some((t) => /nâng cấp bảo mật, vui lòng đăng nhập lại/i.test(t.message || ""))
    ).toBe(true);
  });

  it("Client & Edge UX (SEC-03): redirects stale cookie on protected routes with reason=session_expired and renders /login banner", async () => {
    const req = new NextRequest(new URL("https://xpenglish.com/settings"));
    req.cookies.set("xp_voca_session", "legacy.stale.jwt");
    const res = await proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("reason=session_expired");

    window.history.replaceState({}, "", "/login?reason=session_expired&redirect=%2Fsettings");
    render(<LoginPage />);
    expect(screen.getByRole("alert").textContent).toContain(
      "Phiên đăng nhập cũ đã hết hiệu lực để nâng cấp bảo mật, vui lòng đăng nhập lại."
    );
  });
});
