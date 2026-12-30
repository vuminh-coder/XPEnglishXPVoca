// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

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
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

vi.mock("@/stores/authStore", () => ({
  useAuthStore: (selector: (s: { setUserPayload: ReturnType<typeof vi.fn> }) => unknown) =>
    selector({ setUserPayload: vi.fn() }),
}));

vi.mock("@/shared/components/feedback/PageEntranceAnimation", () => ({
  PageEntranceWrapper: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <main className={className}>{children}</main>,
}));

import LoginPage from "@/app/(auth)/login/page";
import RegisterPage from "@/app/(auth)/register/page";
import LoginLoading from "@/app/(auth)/login/loading";
import RegisterLoading from "@/app/(auth)/register/loading";

describe("Auth Pages (/login & /register Unboxed Split UI)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("LoginPage renders unboxed reading split, flat buttons without 3D ledges, and working bilingual switcher", () => {
    const { container } = render(<LoginPage />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Chào mừng bạn quay lại");
    expect(screen.getByRole("heading", { level: 2, name: "Đăng Nhập" })).toBeInTheDocument();

    // No 3D tactile ledges or heavy Bento card shadow-xl wrappers
    const buttons = Array.from(container.querySelectorAll("button"));
    buttons.forEach((btn) => {
      expect(btn.className).not.toContain("border-b-[3px]");
      expect(btn.className).not.toContain("border-b-2");
    });
    expect(container.innerHTML).not.toContain("shadow-xl");

    // Bilingual switcher updates hero + form copy cleanly (inline Rule 14 buttons)
    fireEvent.click(screen.getByRole("button", { name: "English" }));

    expect(screen.getByRole("heading", { level: 2, name: "Sign In" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Welcome back");
  });

  it("LoginPage validates short password cleanly and toggles password visibility", () => {
    render(<LoginPage />);

    const userInput = screen.getByLabelText("Email / Tên đăng nhập");
    const pwdInput = screen.getByLabelText("Mật khẩu");

    fireEvent.change(userInput, { target: { value: "learner@xp.vn" } });
    fireEvent.change(pwdInput, { target: { value: "123" } });

    fireEvent.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
    expect(pwdInput).toHaveAttribute("type", "text");

    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Mật khẩu phải có ít nhất 6 ký tự.");
  });

  it("RegisterPage renders unboxed split, password strength + match indicators, /terms & /privacy links, and validates mismatches", () => {
    const { container } = render(<RegisterPage />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Tạo tài khoản miễn phí");
    expect(screen.getByRole("heading", { level: 2, name: "Đăng Ký Tài Khoản" })).toBeInTheDocument();

    const termsLink = screen.getByRole("link", { name: "Điều khoản dịch vụ" });
    const privacyLink = screen.getByRole("link", { name: "Chính sách bảo mật" });
    expect(termsLink).toHaveAttribute("href", "/terms");
    expect(privacyLink).toHaveAttribute("href", "/privacy");

    const buttons = Array.from(container.querySelectorAll("button"));
    buttons.forEach((btn) => {
      expect(btn.className).not.toContain("border-b-[3px]");
      expect(btn.className).not.toContain("border-b-2");
    });

    fireEvent.change(screen.getByLabelText("Họ và tên"), { target: { value: "Nguyễn Văn A" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@xp.vn" } });
    fireEvent.change(screen.getByLabelText("Mật khẩu"), { target: { value: "StrongPass9!" } });
    expect(screen.getByText("Mạnh")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Xác nhận mật khẩu"), { target: { value: "OtherPass9!" } });
    expect(screen.getByText("Chưa khớp")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Đăng ký" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Mật khẩu xác nhận không trùng khớp.");

    // Bilingual switch updates validation/strength labels too
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByRole("heading", { level: 2, name: "Create Account" })).toBeInTheDocument();
    expect(screen.getByText("Strong")).toBeInTheDocument();
    expect(screen.getByText("Mismatch")).toBeInTheDocument();
  });

  it("LoginLoading and RegisterLoading render matching skeleton chrome without overflow traps", () => {
    const { unmount } = render(<LoginLoading />);
    expect(
      document.querySelectorAll('[class*="animate-shimmer"], .animate-pulse').length
    ).toBeGreaterThan(0);
    unmount();

    render(<RegisterLoading />);
    expect(
      document.querySelectorAll('[class*="animate-shimmer"], .animate-pulse').length
    ).toBeGreaterThan(0);
  });

  it("A.5 regression guard: Login and Register pages contain zero unverified learner counts or 4.9 ratings", () => {
    const { container: loginContainer, unmount: unmountLogin } = render(<LoginPage />);
    const loginText = loginContainer.textContent || "";
    unmountLogin();

    const { container: registerContainer } = render(<RegisterPage />);
    const registerText = registerContainer.textContent || "";

    const combined = `${loginText}\n${registerText}`.toLowerCase();
    for (const banned of ["4.9", "12,450", "12.500", "50,000", "đánh giá"]) {
      expect(combined).not.toContain(banned);
    }
  });

  it("renders LoginPage header and footer brand wordmark matching Sidebar styling", () => {
    const { container } = render(<LoginPage />);

    const headerBrandLink = screen.getByRole("link", { name: /XP English\s*\|\s*XP Voca/i });
    expect(headerBrandLink).toHaveAttribute("href", "/");
    expect(headerBrandLink.className).toContain("font-bold");
    expect(headerBrandLink.className).toContain("font-display");
    expect(headerBrandLink.className).toContain("leading-snug");
    expect(headerBrandLink.className).toContain("tracking-tight");
    expect(headerBrandLink.className).not.toContain("font-black");
    expect(headerBrandLink.innerHTML).not.toContain("text-amber-500");
    expect(headerBrandLink.querySelector(".text-muted-theme")).toHaveTextContent("|");
    expect(headerBrandLink.querySelector(".text-brand-text")).toHaveTextContent("XP Voca");

    const footerBrand = container.querySelector("footer");
    expect(footerBrand?.innerHTML).not.toContain("text-amber-500");
    expect(footerBrand?.querySelector(".text-brand-text")).toHaveTextContent("XP Voca");
  });
});
