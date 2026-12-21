// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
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
import { serializeProfileToAuthUser } from "@/infrastructure/auth/sessionHelpers";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import RegisterPage from "@/app/(auth)/register/page";
import { AccountComplianceBanners } from "@/features/auth/components/AccountComplianceBanners";

describe("Đợt 3C Policy Update: Open Registration Consent & Removal of Legacy >=16 Age Gate", () => {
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

  it("removes legacy POST /api/user/confirm-age route and unused confirmAge store action", () => {
    const legacyConfirmAgePath = path.join(
      process.cwd(),
      "app",
      "api",
      "user",
      "confirm-age",
      "route.ts"
    );
    expect(fs.existsSync(legacyConfirmAgePath)).toBe(false);
    expect("confirmAge" in useUserStore.getState()).toBe(false);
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

  it("hides legacy >= 16 age banner even when ageConfirmedAt is null while keeping email verification reminder", () => {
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
    const { container, rerender } = render(<AccountComplianceBanners />);
    expect(screen.queryByRole("button", { name: /Xác nhận đủ 16 tuổi/i })).toBeNull();
    expect(screen.queryByText(/16 tuổi/i)).toBeNull();
    expect(container.firstChild).toBeNull();

    // Unverified email user with null ageConfirmedAt sees ONLY email verification reminder
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: "usr_legacy_unverified",
        email: "legacy@xpenglish.vn",
        ageConfirmedAt: null,
        emailVerifiedAt: null,
      },
      isAuthenticated: true,
      hasCheckedSession: true,
    });
    rerender(<AccountComplianceBanners />);
    expect(screen.queryByRole("button", { name: /Xác nhận đủ 16 tuổi/i })).toBeNull();
    expect(screen.getByRole("button", { name: /Gửi lại email xác minh/i })).toBeInTheDocument();
  });
});
