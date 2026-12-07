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
import { CheckoutOrderSummary } from "@/features/premium/components/checkout/CheckoutOrderSummary";
import { CheckoutSuccessReceipt } from "@/features/premium/components/checkout/CheckoutSuccessReceipt";
import { FAQS, FREE_VS_PRO_COMPARISON, PLANS } from "@/features/premium/constants";
import { useUserStore } from "@/stores/userStore";
import { useUiStore } from "@/stores/uiStore";

describe("Premium Page Comprehensive Unboxed Editorial & Tabs Polish", () => {
  const originalPaymentsEnabled = process.env.PAYMENTS_ENABLED;

  beforeEach(() => {
    delete process.env.PAYMENTS_ENABLED;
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
    if (originalPaymentsEnabled === undefined) {
      delete process.env.PAYMENTS_ENABLED;
    } else {
      process.env.PAYMENTS_ENABLED = originalPaymentsEnabled;
    }
    cleanup();
    vi.restoreAllMocks();
  });

  it("1. Renders single unified Editorial header, 4-col verified metrics strip & symmetric 3 plans computed from PLANS", () => {
    process.env.PAYMENTS_ENABLED = "true";
    const fetchSpy = vi.spyOn(global, "fetch");
    const { container } = render(<PremiumPage />);

    // Guest should not trigger background /api/subscription/checkout fetch
    expect(fetchSpy).not.toHaveBeenCalled();

    // H1 & 4-col metrics strip (derived from computePlanPricingMetrics & real entitlements)
    expect(screen.getByRole("heading", { name: /Gói Hội Viên XP Pro/i })).toBeInTheDocument();
    expect(screen.getByText("1.816 đ/ngày")).toBeInTheDocument();
    expect(screen.getByText("Tiết kiệm 44% gói 15 tháng")).toBeInTheDocument();
    expect(screen.getByText("X2 XP học tập")).toBeInTheDocument();
    expect(screen.getByText("Khiên Streak")).toBeInTheDocument();
    expect(screen.getByText("Cú Vàng và PRO")).toBeInTheDocument();
    expect(screen.queryByTestId("premium-projected-score")).not.toBeInTheDocument();

    // Exact 3 underline tabs
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");

    // 3 symmetric pricing columns & single primary CTA button rule (#18)
    const primaryLinks = container.querySelectorAll('a[class*="bg-brand "]');
    expect(primaryLinks).toHaveLength(1);
    expect(primaryLinks[0]).toHaveTextContent("Kích hoạt gói 15 tháng");
    expect(primaryLinks[0]).toHaveAttribute("href", "/premium/checkout?plan=yearly");

    // Computed 15-month comparison & baseline totals
    expect(
      screen.getByText("55.200 đ mỗi tháng, so với 99.000 đ khi trả theo tháng")
    ).toBeInTheDocument();
    expect(screen.getByText(/657\.000 đ \(44%\)/)).toBeInTheDocument();
    expect(screen.getByText(/1\.485\.000 đ/)).toBeInTheDocument();
  });

  it("2. Switches cleanly across tabs with Arrow keys & clicks, showing verified Comparison Table & 4 real entitlements without testimonials", () => {
    render(<PremiumPage />);

    const plansTab = screen.getByRole("tab", { name: /Bảng giá/i });
    const compTab = screen.getByRole("tab", { name: /So sánh & Pro/i });

    // WAI-ARIA ArrowRight switches from Plans -> Comparison
    fireEvent.keyDown(plansTab, { key: "ArrowRight" });
    expect(compTab).toHaveAttribute("aria-selected", "true");

    // Comparison table + 4 real perks render cleanly, with no unverified testimonials
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("So sánh tài khoản Miễn phí và XP Pro")).toBeInTheDocument();
    expect(screen.getByText("4 Quyền lợi thực tế khi nâng cấp")).toBeInTheDocument();
    expect(screen.queryByText("4 Trụ cột công nghệ XP Pro")).not.toBeInTheDocument();
    expect(screen.queryByText("Nguyễn Hoàng Nam")).not.toBeInTheDocument();
    expect(screen.queryByText("Trần Thu Trang")).not.toBeInTheDocument();
    expect(screen.queryByText("Lê Minh Đức")).not.toBeInTheDocument();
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
    expect(screen.getByText("Chính sách hỗ trợ và hoàn tiền")).toBeInTheDocument();

    // FAQ accordion toggle
    const secondFaqBtn = screen.getByRole("button", {
      name: /Trường hợp nào được hỗ trợ hoàn tiền giao dịch/i,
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

  it("5. A.5 regression guard: fails if unverified ratings, testimonials, score claims, or Free features reappear on /premium or checkout UI", async () => {
    const { container } = render(<PremiumPage />);
    const collectTabText = async () => {
      const tab1 = container.textContent || "";
      fireEvent.click(screen.getByRole("tab", { name: /So sánh & Pro/i }));
      await waitFor(() => {
        expect(screen.getByRole("table")).toBeInTheDocument();
      });
      const tab2 = container.textContent || "";
      fireEvent.click(screen.getByRole("tab", { name: /Giao dịch & FAQ/i }));
      await waitFor(() => {
        expect(screen.getByText("Câu hỏi thường gặp")).toBeInTheDocument();
      });
      const tab3 = container.textContent || "";
      return `${tab1}\n${tab2}\n${tab3}`;
    };

    const pageCorpus = await collectTabText();
    const { container: summaryContainer } = render(
      <CheckoutOrderSummary
        selectedKey="yearly"
        onSelectPlan={() => {}}
        plan={PLANS.yearly}
      />
    );
    const { container: receiptContainer } = render(
      <CheckoutSuccessReceipt
        plan={PLANS.yearly}
        receiptData={{ orderId: "ORD-123", expiresAt: "01/01/2028" }}
      />
    );

    const fullCorpus = [
      pageCorpus,
      summaryContainer.textContent || "",
      receiptContainer.textContent || "",
      JSON.stringify(PLANS),
      JSON.stringify(FAQS),
      JSON.stringify(FREE_VS_PRO_COMPARISON),
    ].join("\n");

    const bannedPhrases = [
      "đánh giá",
      "4.9",
      "12.500",
      "12,450",
      "50,000",
      "Nguyễn Hoàng Nam",
      "Trần Thu Trang",
      "Lê Minh Đức",
      "98.4",
      "95% sau 6 tháng",
      "hoàn tiền 100% trong 7 ngày",
      "39 đề thi",
      "Gia sư AI 24/7",
      "Top 1 Bảng Vàng",
      "215 chủ đề",
      "60 chuyên đề",
      "24 Units",
      "Lộ trình luyện đề chuyên sâu",
      "Lưu lịch sử đơn",
      "360.000",
      "1.188.000",
      "~2.300",
      "45%",
      "69.000",
    ];

    for (const phrase of bannedPhrases) {
      expect(fullCorpus.toLowerCase()).not.toContain(phrase.toLowerCase());
    }
  });

  it("6. Section B: /premium shows neutral disabled 'Chưa mở bán' buttons with aria-describedby when PAYMENTS_ENABLED is OFF while preserving prices & real benefits", async () => {
    for (const envVal of [undefined, "false"]) {
      window.history.replaceState(null, "", "/premium");
      if (envVal === undefined) {
        delete process.env.PAYMENTS_ENABLED;
      } else {
        process.env.PAYMENTS_ENABLED = envVal;
      }

      const fetchSpy = vi.spyOn(global, "fetch");
      const { container, unmount } = render(<PremiumPage />);

      // No API polling/calls on render & no email input form
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(container.querySelector('input[type="email"]')).toBeNull();
      expect(container.querySelectorAll('a[href*="/premium/checkout"]')).toHaveLength(0);

      // Prices and real benefits remain visible on Tab 1
      expect(screen.getByText("55.200 đ")).toBeInTheDocument();
      expect(screen.getByText(/Tổng 828\.000 đ cho 15 tháng/)).toBeInTheDocument();
      expect(screen.getAllByText("99.000 đ").length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText("1.490.000 đ")).toBeInTheDocument();
      expect(screen.getByText("X2 XP học tập")).toBeInTheDocument();
      expect(screen.getByText("Khiên Streak")).toBeInTheDocument();

      // Header button + 3 plan buttons are disabled, neutral (not red/rose/alert), and describe reason via aria-describedby
      const closedButtons = screen.getAllByRole("button", { name: "Chưa mở bán" });
      expect(closedButtons.length).toBeGreaterThanOrEqual(3);
      closedButtons.forEach((btn) => {
        expect(btn).toBeDisabled();
        expect(btn.className).not.toMatch(/rose|red|crimson|destructive/i);
        const descId = btn.getAttribute("aria-describedby");
        expect(descId).toBeTruthy();
        const descNode = document.getElementById(descId!);
        expect(descNode).toBeTruthy();
        expect(descNode!.textContent).toMatch(/tạm đóng/i);
      });

      // Switch to Tab 2 and Tab 3: zero checkout links, all CTAs disabled 'Chưa mở bán'
      fireEvent.click(screen.getByRole("tab", { name: /So sánh & Pro/i }));
      await waitFor(() => {
        expect(screen.getByRole("table")).toBeInTheDocument();
      });
      expect(container.querySelectorAll('a[href*="/premium/checkout"]')).toHaveLength(0);

      fireEvent.click(screen.getByRole("tab", { name: /Giao dịch & FAQ/i }));
      await waitFor(() => {
        expect(screen.getByText("Câu hỏi thường gặp")).toBeInTheDocument();
      });
      expect(container.querySelectorAll('a[href*="/premium/checkout"]')).toHaveLength(0);
      expect(container.querySelector('[role="alert"]')).toBeNull();
      expect(fetchSpy).not.toHaveBeenCalled();

      unmount();
      vi.restoreAllMocks();
    }
  });
});
