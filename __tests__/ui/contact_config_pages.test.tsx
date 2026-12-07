// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

vi.mock("@/stores/authStore", () => ({
  useAuthStore: () => ({ user: null, isAuthenticated: false, checkSession: vi.fn() }),
}));

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: (_target, prop) => {
        const Tag = String(prop) as keyof React.JSX.IntrinsicElements;
        return function MotionMock({ children, ...rest }: any) {
          return React.createElement(Tag, rest, children);
        };
      },
    }
  ),
  AnimatePresence: ({ children }: any) => React.createElement(React.Fragment, null, children),
}));

vi.mock("@/features/landing/components/HeroQuickStudyCard", () => ({
  HeroQuickStudyCard: () => React.createElement("div", { "data-testid": "hero-quick-card" }),
}));

vi.mock("@/shared/components/feedback/ThemeSelector", () => ({
  ThemePopoverButton: () => React.createElement("button", null, "Theme"),
}));

import LandingPage from "@/app/page";

describe("LandingPage footer contact link configuration", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("hides support mailto link when NEXT_PUBLIC_SUPPORT_EMAIL / SUPPORT_EMAIL are unset", () => {
    delete process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
    delete process.env.SUPPORT_EMAIL;

    render(<LandingPage />);
    expect(screen.queryByRole("link", { name: "Liên hệ hỗ trợ" })).toBeNull();
    expect(document.body.innerHTML).not.toContain("xpenglish.com");
  });

  it("renders configured NEXT_PUBLIC_SUPPORT_EMAIL mailto link in footer", () => {
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL = "hotro@custom-verified.example";

    render(<LandingPage />);
    const link = screen.getByRole("link", { name: "Liên hệ hỗ trợ" });
    expect(link.getAttribute("href")).toBe("mailto:hotro@custom-verified.example");
  });
});
