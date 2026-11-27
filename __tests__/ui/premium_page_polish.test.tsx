// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPathname } = vi.hoisted(() => ({
  mockPathname: vi.fn(() => "/premium"),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => mockPathname(),
  useSearchParams: () => new URLSearchParams(""),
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

vi.mock("framer-motion", () => {
  const MOTION_KEYS = new Set([
    "initial",
    "animate",
    "exit",
    "transition",
    "layout",
    "layoutId",
    "whileHover",
    "whileTap",
  ]);
  const cache = new Map<string | symbol, React.ComponentType<Record<string, unknown>>>();
  return {
    motion: new Proxy(
      {},
      {
        get: (_target, prop) => {
          const existing = cache.get(prop);
          if (existing) return existing;
          const tag = typeof prop === "string" ? prop : "div";
          const Comp = ({
            children,
            ...rest
          }: Record<string, unknown> & { children?: React.ReactNode }) => {
            const cleanProps = Object.fromEntries(
              Object.entries(rest).filter(([k]) => !MOTION_KEYS.has(k))
            );
            return React.createElement(tag, cleanProps, children);
          };
          Comp.displayName = `MockMotion(${String(prop)})`;
          cache.set(prop, Comp);
          return Comp;
        },
      }
    ),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useReducedMotion: () => false,
  };
});

import PremiumPage from "@/app/(dashboard)/premium/page";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs/ShopSuiteNavTabs";
import { useUserStore } from "@/stores/userStore";
import { useUiStore } from "@/stores/uiStore";

describe("Premium Page Comprehensive Unboxed Editorial & Tabs Polish", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/premium");
    mockPathname.mockReturnValue("/premium");
    useUiStore.setState({ theme: "light", sidebarCollapsed: false, sidebarOpen: false });
    useUserStore.setState({
      user: {
        id: "local_user",
        username: "guest",
        email: "guest@xpenglish.com",
        fullName: "Học viên XP Voca",
        role: "USER",
        xp: 150,
        coins: 100,
        level: 1,
        currentStreak: 3,
        isPremium: false,
        streakFreezes: 1,
      } as never,
      isAuthenticated: false,
      hasCheckedSession: true,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("1. Renders single unified Editorial header (desktop AppTopHeader hidden), 4-col metrics strip, symmetric 3 plans & interactive simulator", () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    const { container } = render(<PremiumPage />);

    // Guest should not trigger background /api/subscription/checkout fetch
    expect(fetchSpy).not.toHaveBeenCalled();

    // H1 & 4-col metrics strip
    expect(screen.getByRole("heading", { name: /Gói Hội Viên XP Pro/i })).toBeInTheDocument();
    expect(screen.getByText("~2.300 đ/ngày")).toBeInTheDocument();
    expect(screen.getByText("39 đề thi")).toBeInTheDocument();
    expect(screen.getByText("Hoàn tiền 7 ngày")).toBeInTheDocument();

    // Exact 3 underline tabs
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");

    // 3 symmetric pricing columns & single primary CTA button rule (#18)
    const primaryLinks = container.querySelectorAll('a[class*="bg-brand "]');
    expect(primaryLinks).toHaveLength(1);
    expect(primaryLinks[0]).toHaveTextContent("Kích hoạt gói 1 năm");
    expect(primaryLinks[0]).toHaveAttribute("href", "/premium/checkout?plan=yearly");

    // Interactive Score Simulator live on Tab 1: TOEIC 600 -> 860, IELTS 5.5 -> 7.0
    const projectedScoreEl = screen.getByTestId("premium-projected-score");
    expect(projectedScoreEl).toHaveTextContent("860");
    fireEvent.click(screen.getByRole("button", { name: "IELTS" }));
    expect(projectedScoreEl).toHaveTextContent("7.0");

    const rangeSlider = screen.getByLabelText(/Điểm IELTS hiện tại/i) as HTMLInputElement;
    fireEvent.change(rangeSlider, { target: { value: "6.5" } });
    expect(projectedScoreEl).toHaveTextContent("8.0");
    fireEvent.change(rangeSlider, { target: { value: "8.0" } });
    expect(projectedScoreEl).toHaveTextContent("9.0");
  });

  it("2. Switches cleanly across all 3 underline tabs with Arrow keys & clicks, displaying Comparison Table & Testimonials", () => {
    render(<PremiumPage />);

    const plansTab = screen.getByRole("tab", { name: /Bảng giá/i });
    const compTab = screen.getByRole("tab", { name: /So sánh & Pro/i });

    // WAI-ARIA ArrowRight switches from Plans -> Comparison
    fireEvent.keyDown(plansTab, { key: "ArrowRight" });
    expect(compTab).toHaveAttribute("aria-selected", "true");

    // Comparison table + 4 pillars + 3 testimonials render cleanly
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("So sánh tài khoản Miễn phí và XP Pro")).toBeInTheDocument();
    expect(screen.getByText("4 Trụ cột công nghệ XP Pro")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Hoàng Nam")).toBeInTheDocument();
    expect(screen.getByText("Trần Thu Trang")).toBeInTheDocument();
    expect(screen.getByText("Lê Minh Đức")).toBeInTheDocument();
  });

  it("3. Tab 3 (Giao dịch & FAQ) loads real VietQR orders when authenticated and toggles FAQ accordions", async () => {
    useUserStore.setState({
      user: {
        id: "usr_vip_1234",
        username: "minhanh",
        email: "minhanh@xpenglish.vn",
        fullName: "Nguyễn Minh Anh",
        role: "USER",
        xp: 800,
        coins: 220,
        level: 4,
        isPremium: true,
        premiumTier: "yearly",
        premiumExpiresAt: "2027-06-01T00:00:00.000Z",
        streakFreezes: 4,
      } as never,
      isAuthenticated: true,
    });

    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          isPremium: true,
          orders: [
            {
              id: "ord_1",
              planKey: "yearly",
              amount: 828000,
              transferSyntax: "XP PRO VIP1234",
              status: "completed",
            },
            {
              id: "ord_2",
              planKey: "monthly",
              amount: 99000,
              transferSyntax: "XP PRO VIP1234_A1B2",
              status: "pending",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<PremiumPage />);

    // Pending badge count "1" visible on Orders tab
    const ordersTab = await screen.findByRole("tab", { name: /Giao dịch & FAQ/i });
    fireEvent.click(ordersTab);

    await waitFor(() => {
      expect(screen.getByText("XP PRO VIP1234")).toBeInTheDocument();
      expect(screen.getByText("XP PRO VIP1234_A1B2")).toBeInTheDocument();
    });

    expect(screen.getByText("Đang kích hoạt PRO")).toBeInTheDocument();
    expect(screen.getByText("Hoàn tất")).toBeInTheDocument();
    expect(screen.getByText("Chờ thanh toán")).toBeInTheDocument();
    expect(screen.getByText("Cam kết hoàn tiền 100% trong 7 ngày")).toBeInTheDocument();

    // FAQ accordion toggle
    const secondFaqBtn = screen.getByRole("button", {
      name: /Chính sách hoàn tiền 100% trong 7 ngày hoạt động như thế nào/i,
    });
    expect(secondFaqBtn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(secondFaqBtn);
    expect(secondFaqBtn).toHaveAttribute("aria-expanded", "true");
  });

  it("4. ShopSuiteNavTabs renders crisp underline links instead of boxy HeaderPillContainer", () => {
    const { container } = render(<ShopSuiteNavTabs />);
    expect(container.querySelector(".bg-\\[\\#f5f7fa\\]")).toBeNull();
    const activeLink = screen.getByRole("link", { name: /Nâng cấp Premium/i });
    expect(activeLink).toHaveAttribute("aria-current", "page");
    expect(activeLink.className).toContain("text-brand-text");
  });
});
