// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPush, mockSearchParamsState } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockSearchParamsState: { current: new URLSearchParams("") },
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

import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import LoginPage from "@/app/(auth)/login/page";
import RegisterPage from "@/app/(auth)/register/page";
import ForgotPasswordPage from "@/app/(auth)/forgot-password/page";

describe("Tier 3: Client Auth Store & Auth Pages Deep Integration", () => {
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
  });

  afterEach(() => {
    cleanup();
    global.fetch = originalFetch;
  });

  describe("userStore Cross-Account Isolation & Session Resilience", () => {
    it("does not leak previous account avatar or bio when switching user accounts", () => {
      const store = useUserStore.getState();

      store.setUserPayload({
        ...DEFAULT_LEARNER_USER,
        id: "usr_alpha",
        username: "alpha",
        fullName: "Alpha Learner",
        email: "alpha@xpenglish.vn",
        imageUrl: "https://cdn.example.com/alpha-avatar.png",
        bio: "Private bio of Alpha",
      });

      expect(useUserStore.getState().user?.imageUrl).toBe(
        "https://cdn.example.com/alpha-avatar.png"
      );
      expect(useUserStore.getState().user?.bio).toBe("Private bio of Alpha");

      store.setUserPayload({
        ...DEFAULT_LEARNER_USER,
        id: "usr_beta",
        username: "beta",
        fullName: "Beta Learner",
        email: "beta@xpenglish.vn",
        imageUrl: "",
        bio: "Fresh bio of Beta",
      });

      const nextUser = useUserStore.getState().user;
      expect(nextUser?.id).toBe("usr_beta");
      expect(nextUser?.imageUrl).toBe("");
      expect(nextUser?.bio).toBe("Fresh bio of Beta");
    });

    it("preserves active authenticated user on 503 outage and clears inFlightSessionPromise immediately", async () => {
      useUserStore.getState().setUserPayload({
        ...DEFAULT_LEARNER_USER,
        id: "usr_active_1",
        username: "active1",
        fullName: "Active User",
        email: "active@xpenglish.vn",
      });

      let meCallCount = 0;
      global.fetch = vi.fn(async (url: RequestInfo | URL) => {
        if (String(url).includes("/api/user/vocab")) {
          return new Response(JSON.stringify({ success: true, data: [] }), { status: 200 });
        }
        meCallCount += 1;
        if (meCallCount === 1) {
          return new Response(JSON.stringify({ success: false, error: "DB down" }), { status: 503 });
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: "usr_active_2",
              username: "active2",
              fullName: "Updated User",
              email: "active2@xpenglish.vn",
            },
          }),
          { status: 200 }
        );
      }) as typeof fetch;

      await useUserStore.getState().checkSession();
      // Kept usr_active_1 intact during transient 503 outage!
      expect(useUserStore.getState().user?.id).toBe("usr_active_1");

      // Immediate second call runs right away (no 1500ms stale promise lock)
      await useUserStore.getState().checkSession();
      expect(meCallCount).toBe(2);
      expect(useUserStore.getState().user?.id).toBe("usr_active_2");
    });
  });

  describe("/login Bilingual OAuth Error Banner, RememberMe & Redirect Preservation", () => {
    it("displays distinct bilingual Facebook errors, passes rememberMe=false, and handles pageshow bfcache", async () => {
      window.history.replaceState({}, "", "/login?error=facebook_config_missing&redirect=%2Fsettings");
      render(<LoginPage />);

      const alert = screen.getByRole("alert");
      expect(alert.textContent).toMatch(/Facebook/i);
      expect(alert.textContent).not.toMatch(/Google/i);

      // Switching to English dynamically updates OAuth error copy
      fireEvent.click(screen.getByRole("button", { name: /English/i }));
      expect(screen.getByRole("alert").textContent).toMatch(/Facebook sign-in is not configured/i);

      // Uncheck Remember me and submit
      const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
      expect(checkbox.checked).toBe(true);
      fireEvent.click(checkbox);
      expect(checkbox.checked).toBe(false);

      let capturedBody: Record<string, unknown> | null = null;
      global.fetch = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
        if (String(url).includes("/api/user/vocab")) {
          return new Response(JSON.stringify({ success: true, data: [] }), { status: 200 });
        }
        if (String(url).includes("/api/auth/login")) {
          capturedBody = JSON.parse(String(init?.body || "{}"));
        }
        return new Response(
          JSON.stringify({
            success: true,
            user: {
              id: "usr_test",
              email: "user@xp.vn",
              username: "user",
              fullName: "Test User",
            },
          }),
          { status: 200 }
        );
      }) as typeof fetch;

      fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "user@xp.vn" } });
      fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: "Secret123!" } });
      fireEvent.click(screen.getByRole("button", { name: /^Sign in$/i }));

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/settings"));
      expect(capturedBody).toMatchObject({
        emailOrUsername: "user@xp.vn",
        rememberMe: false,
      });

      // Verify bfcache pageshow resets stuck isLoading cleanly
      const event = new Event("pageshow");
      Object.defineProperty(event, "persisted", { value: true });
      act(() => {
        window.dispatchEvent(event);
      });
      expect(screen.getByRole("button", { name: /^Sign in$/i })).not.toBeDisabled();
    });
  });

  describe("/register Login Link Cleanliness & Client Validation", () => {
    it("links to clean /login without appending ?redirect=%2Fonboarding and rejects whitespace password", () => {
      window.history.replaceState({}, "", "/register");
      render(<RegisterPage />);

      const loginLink = screen.getByRole("link", { name: /Đăng nhập tại đây/i });
      expect(loginLink).toHaveAttribute("href", "/login");

      const fetchSpy = vi.fn();
      global.fetch = fetchSpy as typeof fetch;

      fireEvent.change(screen.getByLabelText(/Họ và tên/i), {
        target: { value: "Alex" },
      });
      fireEvent.change(screen.getByLabelText(/^Email$/i), {
        target: { value: "alex@xp.vn" },
      });
      fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), {
        target: { value: "      " },
      });
      fireEvent.change(screen.getByLabelText(/^Xác nhận mật khẩu$/i), {
        target: { value: "      " },
      });
      fireEvent.click(screen.getByRole("button", { name: /^Đăng ký$/i }));

      expect(screen.getByRole("alert").textContent).toMatch(/khoảng trắng/i);
      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });

  describe("/forgot-password Bilingual AuthSplitShell & 3-Step Recovery Flow", () => {
    it("uses flat unboxed layout, toggles VI/EN cleanly, and steps through Request -> Sent -> Reset", async () => {
      window.history.replaceState({}, "", "/forgot-password");
      const { container } = render(<ForgotPasswordPage />);

      expect(container.querySelector(".border-b-\\[3px\\]")).toBeNull();
      expect(container.querySelector(".shadow-xl")).toBeNull();
      expect(screen.getByRole("heading", { name: /Quên mật khẩu/i })).toBeInTheDocument();

      // Switch to English
      fireEvent.click(screen.getByRole("button", { name: /English/i }));
      expect(screen.getByRole("heading", { name: /Forgot Password/i })).toBeInTheDocument();

      // Mock request -> sent -> reset
      global.fetch = vi.fn(async (url: RequestInfo | URL) => {
        if (String(url).includes("forgot-password")) {
          return new Response(
            JSON.stringify({
              success: true,
              message: "Uniform anti-enumeration response",
            }),
            { status: 200 }
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            message: "Updated",
          }),
          { status: 200 }
        );
      }) as typeof fetch;

      fireEvent.change(screen.getByLabelText(/Registered Email/i), {
        target: { value: "hero@xp.vn" },
      });
      fireEvent.click(screen.getByRole("button", { name: /Send reset link/i }));

      await waitFor(() =>
        expect(screen.getByRole("heading", { name: /Check your inbox/i })).toBeInTheDocument()
      );

      fireEvent.click(screen.getByRole("button", { name: /I have a code/i }));
      expect(screen.getByRole("heading", { name: /Set a New Password/i })).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText(/Verification token/i), {
        target: { value: "token_from_email_123" },
      });
      fireEvent.change(screen.getByLabelText(/^New password$/i), {
        target: { value: "HeroPass123!" },
      });
      fireEvent.change(screen.getByLabelText(/^Confirm new password$/i), {
        target: { value: "HeroPass123!" },
      });

      expect(screen.getByText(/^Strong$/)).toBeInTheDocument();
      expect(screen.getByText(/^Matches$/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Update new password/i }));
      await waitFor(() =>
        expect(screen.getByRole("status").textContent).toMatch(/Password updated successfully/i)
      );
    });
  });
});
