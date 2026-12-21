// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { NextRequest } from "next/server";

const { mockPush, mockSearchParamsState, mockPrisma } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockSearchParamsState: { current: new URLSearchParams("") },
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    ephemeralState: {
      findUnique: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
  },
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    prefetch,
    ...rest
  }: {
    href: string | { pathname?: string };
    children: React.ReactNode;
    prefetch?: boolean;
    [key: string]: unknown;
  }) => {
    void prefetch;
    const resolved = typeof href === "string" ? href : href?.pathname || "/";
    return (
      <a href={resolved} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => mockSearchParamsState.current,
}));

vi.mock("@/shared/components/feedback/PageEntranceAnimation", () => ({
  PageEntranceWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/infrastructure/database/prisma", async () => {
  const dbErrors = await import("@/infrastructure/database/dbErrors");
  return {
    prisma: mockPrisma,
    handlePrismaError: (error: unknown) => {
      if (dbErrors.isDatabaseUnavailableError(error)) {
        return { error: dbErrors.DB_UNAVAILABLE_MESSAGE, status: 503 };
      }
      return { error: "Database error", status: 500 };
    },
    ...dbErrors,
  };
});

import { POST as registerHandler } from "@/app/api/auth/register/route";
import { POST as confirmAgeHandler } from "@/app/api/user/confirm-age/route";
import { serializeProfileToAuthUser } from "@/infrastructure/auth/sessionHelpers";
import { signAuthToken } from "@/infrastructure/auth/jwt";
import { computePasswordSignature, hashPassword } from "@/infrastructure/auth/password";
import { AuthServiceUnavailableError } from "@/infrastructure/database/dbErrors";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import RegisterPage from "@/app/(auth)/register/page";
import { AccountComplianceBanners } from "@/features/auth/components/AccountComplianceBanners";

describe("Đợt 3A-2: Age >= 16 Confirmation & Legacy Account Prompt", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    const store = new Map<string, string>();
    const storageMock: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, String(value));
      },
    };
    Object.defineProperty(window, "localStorage", { writable: true, value: storageMock });
    Object.defineProperty(globalThis, "localStorage", { writable: true, value: storageMock });
    mockSearchParamsState.current = new URLSearchParams("");
    window.history.replaceState({}, "", "/");
    global.fetch = originalFetch;

    mockPrisma.ephemeralState.findUnique.mockResolvedValue(null);
    mockPrisma.ephemeralState.create.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});
  });

  afterEach(() => {
    cleanup();
    global.fetch = originalFetch;
  });

  it("rejects POST /api/auth/register when termsAccepted is missing or false and does not require confirmOver16", async () => {
    const ip = "10.30.1.11";
    for (const payload of [
      {},
      { termsAccepted: false },
      { confirmOver16: true },
    ]) {
      const req = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({
          fullName: "Young Learner",
          email: "young@xpenglish.vn",
          password: "Password123!",
          ...payload,
        }),
      });
      const res = await registerHandler(req);
      const json = await res.json();
      expect(res.status).toBe(400);
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Điều khoản|Chính sách/i);
    }
    expect(mockPrisma.profile.create).not.toHaveBeenCalled();
  });

  it("persists consent timestamp in ageConfirmedAt on register when termsAccepted is true without confirmOver16", async () => {
    mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => ({
      ...data,
      avatarUrl: null,
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      doubleXpUntil: null,
      activeAvatarFrame: null,
      activeChatBubble: null,
    }));

    const ip = "10.30.2.22";
    const req = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify({
        fullName: "All Age Learner",
        email: "allage@xpenglish.vn",
        password: "Password123!",
        termsAccepted: true,
      }),
    });

    const res = await registerHandler(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(mockPrisma.profile.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          ageConfirmedAt: expect.any(Date),
        }),
      })
    );
    expect(typeof json.user.ageConfirmedAt).toBe("string");
    expect(Number.isNaN(Date.parse(json.user.ageConfirmedAt))).toBe(false);
    expect(json.user.emailVerifiedAt).toBeNull();

    const serializedLegacy = serializeProfileToAuthUser({
      id: "legacy_1",
      ageConfirmedAt: null,
      emailVerifiedAt: null,
    });
    expect(serializedLegacy.ageConfirmedAt).toBeNull();
    expect(serializedLegacy.emailVerifiedAt).toBeNull();
  });

  it("handles POST /api/user/confirm-age auth (401/503), validation (400), idempotent persistence (200) and AuditLog", async () => {
    const unauthReq = new NextRequest("http://localhost:3000/api/user/confirm-age", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ confirmOver16: true }),
    });
    const unauthRes = await confirmAgeHandler(unauthReq);
    expect(unauthRes.status).toBe(401);

    const pwdHash = hashPassword("Secret123!");
    const token = signAuthToken(
      {
        userId: "usr_legacy_1",
        email: "legacy@xpenglish.vn",
        username: "legacy1",
        role: "USER",
        pwdSig: computePasswordSignature(pwdHash),
      },
      3600
    );

    // 503 fail-closed if auth lookup throws AuthServiceUnavailableError
    mockPrisma.ephemeralState.findUnique.mockRejectedValueOnce(
      new AuthServiceUnavailableError("DB offline")
    );
    const outageReq = new NextRequest("http://localhost:3000/api/user/confirm-age", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: `xp_voca_session=${token}`,
      },
      body: JSON.stringify({ confirmOver16: true }),
    });
    const outageRes = await confirmAgeHandler(outageReq);
    expect(outageRes.status).toBe(503);

    // 400 if confirmOver16 !== true
    mockPrisma.profile.findUnique.mockResolvedValue({
      id: "usr_legacy_1",
      passwordHash: pwdHash,
      role: "USER",
      ageConfirmedAt: null,
    });
    const badReq = new NextRequest("http://localhost:3000/api/user/confirm-age", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: `xp_voca_session=${token}`,
      },
      body: JSON.stringify({ confirmOver16: false }),
    });
    const badRes = await confirmAgeHandler(badReq);
    expect(badRes.status).toBe(400);

    // 200 updates null ageConfirmedAt & logs AuditLog
    const confirmedDate = new Date("2026-12-21T10:00:00.000Z");
    mockPrisma.profile.update.mockResolvedValueOnce({
      id: "usr_legacy_1",
      ageConfirmedAt: confirmedDate,
    });
    const okReq = new NextRequest("http://localhost:3000/api/user/confirm-age", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: `xp_voca_session=${token}`,
      },
      body: JSON.stringify({ confirmOver16: true }),
    });
    const okRes = await confirmAgeHandler(okReq);
    const okJson = await okRes.json();
    expect(okRes.status).toBe(200);
    expect(okJson.success).toBe(true);
    expect(okJson.ageConfirmedAt).toBe(confirmedDate.toISOString());
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          actorId: "usr_legacy_1",
          action: "AUTH_AGE_CONFIRMED",
        }),
      })
    );

    // Idempotent when already confirmed
    const existingDate = new Date("2026-01-01T00:00:00.000Z");
    mockPrisma.profile.findUnique.mockResolvedValue({
      id: "usr_legacy_1",
      passwordHash: pwdHash,
      role: "USER",
      ageConfirmedAt: existingDate,
    });
    const idemReq = new NextRequest("http://localhost:3000/api/user/confirm-age", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: `xp_voca_session=${token}`,
      },
      body: JSON.stringify({ confirmOver16: true }),
    });
    const idemRes = await confirmAgeHandler(idemReq);
    const idemJson = await idemRes.json();
    expect(idemRes.status).toBe(200);
    expect(idemJson.ageConfirmedAt).toBe(existingDate.toISOString());
    expect(mockPrisma.profile.update).toHaveBeenCalledTimes(1);
  });

  it("replaces 16+ gate on /register UI with a single Terms + Privacy + under-16 guardian note checkbox and submits termsAccepted: true", async () => {
    window.history.replaceState({}, "", "/register");
    render(<RegisterPage />);

    expect(document.getElementById("register-confirm-over-16")).toBeNull();
    expect(screen.queryByText(/từ 16 tuổi trở lên/i)).toBeNull();

    const termsCheckbox = document.getElementById("register-agree-terms") as HTMLInputElement | null;
    expect(termsCheckbox).not.toBeNull();
    expect(termsCheckbox!.checked).toBe(false);
    expect(
      screen.getByText(/Nếu bạn dưới 16 tuổi, hãy chắc rằng cha mẹ\/người giám hộ đã đồng ý\./i)
    ).toBeInTheDocument();

    const fetchSpy = vi.fn(async () =>
      new Response(
        JSON.stringify({
          success: true,
          user: {
            ...DEFAULT_LEARNER_USER,
            id: "usr_reg_ui",
            email: "reg@xp.vn",
            ageConfirmedAt: new Date().toISOString(),
            emailVerifiedAt: null,
          },
        }),
        { status: 200 }
      )
    );
    global.fetch = fetchSpy as typeof fetch;

    fireEvent.change(screen.getByLabelText(/Họ và tên/i), { target: { value: "Nguyễn Minh" } });
    fireEvent.change(screen.getByLabelText(/^Email$/i), { target: { value: "reg@xp.vn" } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: "Strong123!" } });
    fireEvent.change(screen.getByLabelText(/^Xác nhận mật khẩu$/i), { target: { value: "Strong123!" } });

    // Submit without checking terms+guardian checkbox -> blocked client-side
    fireEvent.click(screen.getByRole("button", { name: /^Đăng ký$/i }));
    expect(screen.getByRole("alert").textContent).toMatch(/Điều khoản|Chính sách/i);
    expect(fetchSpy).not.toHaveBeenCalled();

    // Check single Terms + Guardian checkbox & submit
    fireEvent.click(termsCheckbox!);
    expect(termsCheckbox!.checked).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /^Đăng ký$/i }));

    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1));
    const [, init] = fetchSpy.mock.calls[0] as unknown as [string, RequestInit];
    const submitted = JSON.parse(String(init.body));
    expect(submitted).toMatchObject({
      email: "reg@xp.vn",
      termsAccepted: true,
    });
    expect(submitted).not.toHaveProperty("confirmOver16");
  });

  it("renders non-blocking legacy age prompt for authenticated users without ageConfirmedAt and updates store on confirm", async () => {
    // 1. Guest user sees no prompt
    useUserStore.setState({
      user: DEFAULT_LEARNER_USER,
      isAuthenticated: false,
      hasCheckedSession: true,
    });
    const { rerender } = render(<AccountComplianceBanners />);
    expect(screen.queryByRole("button", { name: /Xác nhận đủ 16 tuổi/i })).toBeNull();

    // 2. Authenticated legacy user without ageConfirmedAt sees non-blocking prompt
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: "usr_legacy_ui",
        ageConfirmedAt: null,
        emailVerifiedAt: new Date().toISOString(),
      },
      isAuthenticated: true,
      hasCheckedSession: true,
    });
    rerender(<AccountComplianceBanners />);
    const confirmBtn = screen.getByRole("button", { name: /Xác nhận đủ 16 tuổi/i });
    expect(confirmBtn).toBeInTheDocument();

    const confirmedAtIso = "2026-12-21T11:00:00.000Z";
    global.fetch = vi.fn(async (url: RequestInfo | URL) => {
      if (String(url).includes("/api/user/confirm-age")) {
        return new Response(
          JSON.stringify({ success: true, ageConfirmedAt: confirmedAtIso }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    }) as typeof fetch;

    fireEvent.click(confirmBtn);
    await waitFor(() =>
      expect(useUserStore.getState().user?.ageConfirmedAt).toBe(confirmedAtIso)
    );
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: /Xác nhận đủ 16 tuổi/i })).toBeNull()
    );
  });
});
