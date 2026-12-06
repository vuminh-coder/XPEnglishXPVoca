// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPathname, mockPush, mockUseReducedMotion } = vi.hoisted(() => ({
  mockPathname: vi.fn(() => "/premium"),
  mockPush: vi.fn(),
  mockUseReducedMotion: vi.fn(() => false),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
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
              Object.entries(rest).filter(([k]) => !MOTION_KEYS.has(k)),
            );
            return React.createElement(tag, cleanProps, children);
          };
          Comp.displayName = `MockMotion(${String(prop)})`;
          cache.set(prop, Comp);
          return Comp;
        },
      },
    ),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useReducedMotion: () => mockUseReducedMotion(),
  };
});

import PremiumPage from "@/app/(dashboard)/premium/page";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs/ShopSuiteNavTabs";
import { useUserStore } from "@/stores/userStore";
import { useUiStore } from "@/stores/uiStore";

describe("Premium Page Editorial Redesign & A11y Polish", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/premium");
    mockPathname.mockReturnValue("/premium");
    mockPush.mockReset();
    mockUseReducedMotion.mockReturnValue(false);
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

  it("1. Renders lean editorial header, 2-plan radiogroup, single primary CTA, 4 benefits, and collapsed disclosures", () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    const { container } = render(<PremiumPage />);

    // Guest does not fetch orders on mount
    expect(fetchSpy).not.toHaveBeenCalled();

    expect(
      screen.getByRole("heading", { level: 1, name: "Nâng cấp Premium" }),
    ).toBeInTheDocument();

    const radiogroup = screen.getByRole("radiogroup", { name: "Chọn gói Premium" });
    expect(radiogroup).toBeInTheDocument();

    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(2);
    expect(radios[0]).toHaveAttribute("aria-checked", "false");
    expect(radios[1]).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("Đề xuất")).toBeInTheDocument();

    // Only one primary CTA button
    const primaryButtons = container.querySelectorAll('button[class*="bg-brand "]');
    expect(primaryButtons).toHaveLength(1);
    const ctaBtn = screen.getByRole("button", { name: "Thanh toán gói 1 năm" });
    expect(ctaBtn).toBeInTheDocument();

    // Subtle lifetime link remains reachable
    const lifetimeLink = screen.getByRole("link", { name: "Gói trọn đời" });
    expect(lifetimeLink).toHaveAttribute("href", "/premium/checkout?plan=lifetime");

    // 4 short real benefits
    const benefitList = screen.getByRole("list", { name: "Quyền lợi Premium" });
    expect(benefitList.querySelectorAll("li")).toHaveLength(4);

    // Comparison & FAQ start collapsed
    expect(screen.getByRole("button", { name: "So sánh gói" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByRole("button", { name: "Hỏi đáp" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    // Keyboard ArrowLeft switches radiogroup selection & updates primary CTA target
    fireEvent.keyDown(radiogroup, { key: "ArrowLeft" });
    expect(radios[0]).toHaveAttribute("aria-checked", "true");
    expect(radios[1]).toHaveAttribute("aria-checked", "false");

    const updatedCta = screen.getByRole("button", { name: "Thanh toán gói 1 tháng" });
    fireEvent.click(updatedCta);
    expect(mockPush).toHaveBeenCalledWith("/premium/checkout?plan=monthly");
  });

  it("2. Displays Emerald active Premium status banner with formatted date and handles invalid ?plan query safely", async () => {
    window.history.replaceState(null, "", "/premium?plan=invalid_tier");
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

    render(<PremiumPage />);

    expect(screen.getByText("Đang kích hoạt Premium")).toBeInTheDocument();
    expect(screen.getByText(/01\/06\/2027/)).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByText("Không tìm thấy gói được yêu cầu. Đã chọn Gói 1 năm."),
      ).toBeInTheDocument();
    });
  });

  it("3. Expands comparison table (<= 6 rows), FAQ accordions (<= 5 items), and renders legal links", () => {
    mockUseReducedMotion.mockReturnValue(true);
    render(<PremiumPage />);

    const compToggle = screen.getByRole("button", { name: "So sánh gói" });
    fireEvent.click(compToggle);
    expect(compToggle).toHaveAttribute("aria-expanded", "true");

    const table = screen.getByRole("table");
    expect(table.querySelectorAll("tbody tr")).toHaveLength(5);

    const faqToggle = screen.getByRole("button", { name: "Hỏi đáp" });
    fireEvent.click(faqToggle);
    expect(faqToggle).toHaveAttribute("aria-expanded", "true");

    const firstFaq = screen.getByRole("button", {
      name: /Sau khi chuyển khoản VietQR thì bao lâu/i,
    });
    expect(firstFaq).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(firstFaq);
    expect(firstFaq).toHaveAttribute("aria-expanded", "true");

    expect(screen.getByRole("link", { name: "Điều khoản sử dụng" })).toHaveAttribute(
      "href",
      "/terms",
    );
    expect(screen.getByRole("link", { name: "Chính sách bảo mật" })).toHaveAttribute(
      "href",
      "/privacy",
    );
  });

  it("4. Lazily loads order history when toggled, distinguishes cancelled/pending/completed/expired statuses, and handles fetch errors", async () => {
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
        isPremium: false,
        streakFreezes: 1,
      } as never,
      isAuthenticated: true,
    });

    const fetchMock = vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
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
              {
                id: "ord_3",
                planKey: "monthly",
                amount: 99000,
                transferSyntax: "XP PRO VIP1234_C3D4",
                status: "cancelled",
              },
              {
                id: "ord_4",
                planKey: "lifetime",
                amount: 1490000,
                transferSyntax: "XP PRO VIP1234_E5F6",
                status: "expired",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(new Response("Error", { status: 500 }));

    render(<PremiumPage />);
    expect(fetchMock).not.toHaveBeenCalled();

    const ordersBtn = screen.getByRole("button", { name: "Lịch sử giao dịch" });
    fireEvent.click(ordersBtn);
    expect(ordersBtn).toHaveAttribute("aria-expanded", "true");

    await waitFor(() => {
      expect(screen.getByText("XP PRO VIP1234")).toBeInTheDocument();
    });

    expect(screen.getByText("Đã thanh toán")).toBeInTheDocument();
    expect(screen.getByText("Đang chờ")).toBeInTheDocument();
    expect(screen.getByText("Đã hủy")).toBeInTheDocument();
    expect(screen.getByText("Hết hạn")).toBeInTheDocument();
    expect(screen.queryByText("Chờ thanh toán")).not.toBeInTheDocument();

    // Refresh failure renders accessible alert without crashing
    fireEvent.click(screen.getByRole("button", { name: "Tải lại lịch sử giao dịch" }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Không tải được lịch sử giao dịch. Vui lòng thử lại.",
      );
    });
  });

  it("5. ShopSuiteNavTabs keeps 3 clean underline links and unified Premium label", () => {
    const { container } = render(<ShopSuiteNavTabs />);
    expect(container.querySelector(".bg-\\[\\#f5f7fa\\]")).toBeNull();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(3);
    const activeLink = screen.getByRole("link", { name: "Premium" });
    expect(activeLink).toHaveAttribute("aria-current", "page");
    expect(activeLink.className).toContain("text-brand-text");
  });
});
