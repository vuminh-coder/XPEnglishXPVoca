// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPush } = vi.hoisted(() => ({
  mockPush: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/settings",
}));

vi.mock("@/shared/components/layout/AppTopHeader", () => ({
  AppTopHeader: () => <div data-testid="app-top-header" />,
}));

vi.mock("@/shared/components/feedback/PageEntranceAnimation", () => ({
  PageEntranceWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/shared/components/feedback/ThemeSelector", () => ({
  ThemeVisualCardsGrid: () => <div data-testid="theme-grid" />,
}));

vi.mock("@/shared/components/ui/TTSSettingsModal", () => ({
  TTSSettingsInlinePanel: () => <div data-testid="tts-inline" />,
}));

vi.mock("@/features/profile/components/shared/ProfileWorkspaceHeader", () => ({
  ProfileWorkspaceHeader: ({ title }: { title: string }) => <h1>{title}</h1>,
}));

vi.mock("@/features/profile/components/ProfileSkeletons", () => ({
  SettingsPageSkeleton: () => <div data-testid="settings-skeleton" />,
}));

import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { serializeProfileToAuthUser } from "@/infrastructure/auth/sessionHelpers";
import SettingsPage from "@/app/(dashboard)/settings/page";

describe("Đợt 3B-3: /settings Export Data & Delete Account UI + Client Cleanup", () => {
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
    useNotificationStore.setState({ toasts: [] });
    global.fetch = originalFetch;

    Object.defineProperty(URL, "createObjectURL", {
      writable: true,
      value: vi.fn(() => "blob:xp-export-mock"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      writable: true,
      value: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
    global.fetch = originalFetch;
  });

  it("serializes safe hasPassword boolean without exposing passwordHash", () => {
    const withPwd = serializeProfileToAuthUser({
      id: "u_pwd",
      passwordHash: "pbkdf2$secret",
    });
    expect(withPwd.hasPassword).toBe(true);
    expect(withPwd).not.toHaveProperty("passwordHash");

    const oauthOnly = serializeProfileToAuthUser({
      id: "u_oauth",
      passwordHash: null,
    });
    expect(oauthOnly.hasPassword).toBe(false);
  });

  it("renders Export Data button in /settings, calls GET /api/user/export, and triggers JSON download", async () => {
    const uid = "usr_settings_export";
    const userObj = {
      ...DEFAULT_LEARNER_USER,
      id: uid,
      fullName: "Export Tester",
      email: "export@xpenglish.vn",
      hasPassword: true,
    };
    useUserStore.setState({
      user: userObj,
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return new Response(JSON.stringify({ success: true, data: userObj }), { status: 200 });
      }
      if (url.includes("/api/user/export")) {
        return new Response(JSON.stringify({ meta: { formatVersion: "1.0" }, data: {} }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
    global.fetch = fetchMock as typeof fetch;

    const clickAnchorSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    render(<SettingsPage />);

    const exportBtn = await screen.findByRole("button", { name: /Xuất dữ liệu/i });
    expect(exportBtn).toBeInTheDocument();
    fireEvent.click(exportBtn);

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/user/export",
        expect.objectContaining({ method: "GET" })
      )
    );
    await waitFor(() => expect(clickAnchorSpy).toHaveBeenCalled());
  });

  it("handles active Premium warning + second confirmation, deletes account, purges ALL user localStorage keys, and navigates", async () => {
    const uid = "usr_settings_delete";
    const vipUser = {
      ...DEFAULT_LEARNER_USER,
      id: uid,
      fullName: "VIP Deleter",
      email: "vip@xpenglish.vn",
      hasPassword: true,
      isPremium: true,
      premiumTier: "yearly" as const,
      premiumExpiresAt: "2027-06-01T00:00:00.000Z",
    };

    // Populate heterogeneous user-scoped localStorage entries before deletion
    localStorage.setItem("xp_voca_active_userId", uid);
    localStorage.setItem(`xp_voca_user_${uid}`, JSON.stringify(vipUser));
    localStorage.setItem(`xp_voca_bio_${uid}`, "Personal bio");
    localStorage.setItem(`xp_voca_ai_conversation_persona_${uid}`, "alex");
    localStorage.setItem(`xp_user_settings_${uid}`, "{}");
    localStorage.setItem("unrelated_global_pref", "keep-me");

    useUserStore.setState({
      user: vipUser,
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    let deleteCalls = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return new Response(JSON.stringify({ success: true, data: vipUser }), { status: 200 });
      }
      if (url.includes("/api/user/account") && init?.method === "DELETE") {
        deleteCalls += 1;
        const body = JSON.parse(String(init.body || "{}"));
        if (!body.confirmPremiumLoss) {
          return new Response(
            JSON.stringify({
              success: false,
              code: "PREMIUM_ACTIVE_CONFIRMATION_REQUIRED",
              hasActivePremium: true,
              error:
                "Tài khoản đang có gói Premium còn thời hạn. Sẽ không hoàn tiền tự động.",
            }),
            { status: 409 }
          );
        }
        return new Response(JSON.stringify({ success: true, deleted: true }), { status: 200 });
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
    global.fetch = fetchMock as typeof fetch;

    render(<SettingsPage />);

    // Dialog is NOT mounted until user clicks "Xóa tài khoản"
    expect(screen.queryByRole("dialog")).toBeNull();

    const openBtn = await screen.findByRole("button", { name: /^Xóa tài khoản$/i });
    fireEvent.click(openBtn);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const pwdInput = screen.getByLabelText(/Mật khẩu hiện tại/i);
    fireEvent.change(pwdInput, { target: { value: "MySecretPass123!" } });

    const premiumWarnCheckbox = screen.getByLabelText(/không hoàn tiền/i) as HTMLInputElement;
    expect(premiumWarnCheckbox.checked).toBe(false);

    // Must check the non-refundable Premium warning acknowledgment to proceed
    fireEvent.click(premiumWarnCheckbox);
    expect(premiumWarnCheckbox.checked).toBe(true);

    const confirmDeleteBtn = screen.getByRole("button", { name: /Xóa vĩnh viễn tài khoản/i });
    fireEvent.click(confirmDeleteBtn);

    await waitFor(() => expect(deleteCalls).toBe(1));
    await waitFor(() => expect(useUserStore.getState().isAuthenticated).toBe(false));
    expect(useUserStore.getState().user).toBeNull();
    expect(localStorage.getItem("xp_voca_active_userId")).toBeNull();
    expect(localStorage.getItem(`xp_voca_user_${uid}`)).toBeNull();
    expect(localStorage.getItem(`xp_voca_bio_${uid}`)).toBeNull();
    expect(localStorage.getItem(`xp_voca_ai_conversation_persona_${uid}`)).toBeNull();
    expect(localStorage.getItem(`xp_user_settings_${uid}`)).toBeNull();
    expect(localStorage.getItem("unrelated_global_pref")).toBe("keep-me");
    expect(mockPush).toHaveBeenCalledWith("/login?deleted=1");
  });

  it("shows typed confirmation phrase input instead of password for passwordless OAuth accounts", async () => {
    const uid = "usr_oauth_delete";
    const oauthUser = {
      ...DEFAULT_LEARNER_USER,
      id: uid,
      email: "oauth@gmail.com",
      hasPassword: false,
      isPremium: false,
    };
    useUserStore.setState({
      user: oauthUser,
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return new Response(JSON.stringify({ success: true, data: oauthUser }), { status: 200 });
      }
      if (url.includes("/api/user/account") && init?.method === "DELETE") {
        const body = JSON.parse(String(init.body || "{}"));
        expect(body.confirmPhrase).toBe("XOA TAI KHOAN");
        return new Response(JSON.stringify({ success: true, deleted: true }), { status: 200 });
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    }) as typeof fetch;

    render(<SettingsPage />);
    fireEvent.click(await screen.findByRole("button", { name: /^Xóa tài khoản$/i }));

    expect(screen.queryByLabelText(/Mật khẩu hiện tại/i)).toBeNull();
    const phraseInput = screen.getByLabelText(/Nhập cụm từ xác nhận/i);
    fireEvent.change(phraseInput, { target: { value: "XOA TAI KHOAN" } });
    fireEvent.click(screen.getByRole("button", { name: /Xóa vĩnh viễn tài khoản/i }));

    await waitFor(() => expect(useUserStore.getState().isAuthenticated).toBe(false));
  });
});
