// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockSearchParams } = vi.hoisted(() => ({
  mockSearchParams: { current: new URLSearchParams("plan=yearly") },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/premium/checkout",
  useSearchParams: () => mockSearchParams.current,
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
    useReducedMotion: () => true,
  };
});

import PremiumPage from "@/app/(dashboard)/premium/page";
import PremiumCheckoutPage from "@/app/(dashboard)/premium/checkout/page";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";

const ACTIVE_PLANS_RESPONSE = {
  success: true,
  paymentsEnabled: true,
  plans: [
    {
      id: "monthly",
      name: "Gói 1 tháng",
      badge: "Linh hoạt",
      durationDays: 30,
      isLifetime: false,
      amountVnd: 99_000,
      streakFreezesGift: 1,
      unlockItems: [],
    },
    {
      id: "yearly",
      name: "Gói 1 năm",
      badge: "Đề xuất",
      durationDays: 456,
      isLifetime: false,
      amountVnd: 828_000,
      streakFreezesGift: 3,
      unlockItems: ["premium_owl"],
    },
  ],
};

describe("Đợt 3C-2 — Premium & Checkout UI Migrated to Payments V2", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, "", "/premium");
    mockSearchParams.current = new URLSearchParams("plan=yearly");
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: "usr_v2_learner",
        username: "learner_v2",
        email: "learner_v2@xpenglish.com",
        isPremium: false,
        emailVerifiedAt: "2026-01-01T00:00:00.000Z",
      },
      isAuthenticated: true,
      hasCheckedSession: true,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("1. /premium loads order history from GET /api/payments/orders?limit=20 (zero V1 calls) and renders V2 statuses including REFUNDED", async () => {
    const fetchMock = vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          orders: [
            {
              id: "11111111-1111-4111-8111-111111111111",
              planId: "yearly",
              amountVnd: 828_000,
              status: "REFUNDED",
              providerOrderCode: "1000000001",
              transferSyntax: "XP1000000001",
              paidAt: "2026-06-01T10:00:00.000Z",
              refundedAt: "2026-06-02T10:00:00.000Z",
              createdAt: "2026-06-01T09:50:00.000Z",
            },
            {
              id: "22222222-2222-4222-8222-222222222222",
              planId: "monthly",
              amountVnd: 99_000,
              status: "PAID",
              providerOrderCode: "1000000002",
              transferSyntax: "XP1000000002",
              paidAt: "2026-06-03T10:00:00.000Z",
              createdAt: "2026-06-03T09:50:00.000Z",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<PremiumPage />);
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Lịch sử giao dịch" }));

    await waitFor(() => {
      expect(screen.getByText("XP1000000001")).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("/api/payments/orders");
    expect(String(url)).not.toContain("/api/subscription/");

    expect(screen.getByText("Đã hoàn tiền")).toBeInTheDocument();
    expect(screen.getByText("Đã thanh toán")).toBeInTheDocument();
  });

  it("2. /premium/checkout creates PayOS V2 order via POST /api/payments/orders, polls GET /api/payments/orders/[id], and unlocks receipt", async () => {
    const orderId = "33333333-3333-4333-8333-333333333333";
    const expiresAt = new Date(Date.now() + 14 * 60 * 1000).toISOString();

    const fetchMock = vi.spyOn(global, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const method = (init?.method || "GET").toUpperCase();

      if (url.startsWith("/api/payments/plans") && method === "GET") {
        return new Response(JSON.stringify(ACTIVE_PLANS_RESPONSE), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (url === "/api/payments/orders" && method === "POST") {
        const parsed = JSON.parse(String(init?.body || "{}"));
        expect(parsed.planId).toBe("yearly");
        expect(parsed.adultOrGuardianConfirmed).toBe(true);
        expect(parsed.idempotencyKey).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
        );
        return new Response(
          JSON.stringify({
            success: true,
            created: true,
            order: {
              id: orderId,
              planId: "yearly",
              amountVnd: 828_000,
              currency: "VND",
              durationDays: 456,
              isLifetime: false,
              status: "PENDING",
              provider: "PAYOS",
              providerOrderCode: "1234567890",
              transferSyntax: "XP1234567890",
              checkoutUrl: "https://pay.payos.vn/web/link_123",
              qrCodeData: "00020101021238570010A000000727",
              expiresAt,
              createdAt: new Date().toISOString(),
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url === `/api/payments/orders/${orderId}` && method === "GET") {
        return new Response(
          JSON.stringify({
            success: true,
            order: {
              id: orderId,
              planId: "yearly",
              amountVnd: 828_000,
              status: "PAID",
              transferSyntax: "XP1234567890",
              paidAt: "2026-06-05T10:00:00.000Z",
              expiresAt,
            },
            entitlement: {
              isPremium: true,
              planId: "yearly",
              startsAt: "2026-06-05T10:00:00.000Z",
              endsAt: "2027-09-04T10:00:00.000Z",
              isLifetime: false,
              remainingDays: 456,
              source: "PAYMENT",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });

    render(<PremiumCheckoutPage />);

    const consentCheckbox = await screen.findByLabelText(
      /Tôi từ 18 tuổi trở lên, hoặc đã được cha mẹ\/người giám hộ đồng ý mua gói này/i
    );
    expect((consentCheckbox as HTMLInputElement).checked).toBe(false);
    // Do NOT auto-create PayOS order before user checks confirmation & submits
    expect(
      fetchMock.mock.calls.some(([u, req]) => String(u) === "/api/payments/orders" && (req?.method || "GET") === "POST")
    ).toBe(false);

    // Click create without checking box -> inline alert and still zero POST
    fireEvent.click(screen.getByRole("button", { name: /Tạo mã thanh toán PayOS/i }));
    expect(screen.getByRole("alert").textContent).toMatch(/18 tuổi|giám hộ/i);
    expect(
      fetchMock.mock.calls.some(([u, req]) => String(u) === "/api/payments/orders" && (req?.method || "GET") === "POST")
    ).toBe(false);

    // Tick checkbox & create order
    fireEvent.click(consentCheckbox);
    fireEvent.click(screen.getByRole("button", { name: /Tạo mã thanh toán PayOS/i }));

    await waitFor(() => {
      expect(screen.getByText("XP1234567890")).toBeInTheDocument();
    });

    expect(
      screen.getByRole("link", { name: /Mở cổng thanh toán PayOS/i })
    ).toHaveAttribute("href", "https://pay.payos.vn/web/link_123");

    // Verify ZERO V1 subscription calls were made
    expect(
      fetchMock.mock.calls.some(([u]) => String(u).includes("/api/subscription/"))
    ).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: /Tôi đã chuyển khoản xong/i }));

    await waitFor(() => {
      expect(screen.getByText(/Kích hoạt Gói 1 năm thành công/i)).toBeInTheDocument();
    });

    expect(useUserStore.getState().user?.isPremium).toBe(true);
    expect(useUserStore.getState().user?.premiumTier).toBe("yearly");
  });

  it("3. Gates unverified-email learners on /premium/checkout until verified, allowing inline resend and session recheck to unlock checkout", async () => {
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: "usr_unverified_checkout",
        username: "unverified_learner",
        email: "unverified@xpenglish.com",
        isPremium: false,
        emailVerifiedAt: null,
      },
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    const fetchMock = vi.spyOn(global, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const method = (init?.method || "GET").toUpperCase();

      if (url.startsWith("/api/payments/plans")) {
        return new Response(JSON.stringify(ACTIVE_PLANS_RESPONSE), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === "/api/auth/resend-verification" && method === "POST") {
        return new Response(
          JSON.stringify({ success: true, message: "Đã gửi email xác minh mới." }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url === "/api/auth/me") {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              ...DEFAULT_LEARNER_USER,
              id: "usr_unverified_checkout",
              username: "unverified_learner",
              email: "unverified@xpenglish.com",
              isPremium: false,
              emailVerifiedAt: "2026-12-26T00:00:00.000Z",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });

    render(<PremiumCheckoutPage />);

    expect(
      await screen.findByText(/Xác minh email để nâng cấp Premium/i)
    ).toBeInTheDocument();
    expect(screen.getByText("unverified@xpenglish.com")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Nhập mã xác minh/i })).toHaveAttribute(
      "href",
      "/verify-email?redirect=%2Fpremium%2Fcheckout%3Fplan%3Dyearly"
    );
    expect(screen.queryByRole("button", { name: /Tạo mã thanh toán PayOS/i })).toBeNull();

    // Resend verification email inline
    fireEvent.click(screen.getByRole("button", { name: /Gửi email xác minh/i }));
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(/Đã gửi email xác minh mới/i);
    });

    // Recheck session unlocks checkout once server reports verified email
    fireEvent.click(
      screen.getByRole("button", { name: /Tôi đã xác minh — kiểm tra lại/i })
    );
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Tạo mã thanh toán PayOS/i })
      ).toBeInTheDocument();
    });
    expect(
      fetchMock.mock.calls.some(([u, reqInit]) => {
        const method = (reqInit?.method || "GET").toUpperCase();
        return String(u) === "/api/payments/orders" && method === "POST";
      })
    ).toBe(false);
  });

  it("4. Supports explicit order cancellation via POST /api/payments/orders/[id]/cancel and generates fresh idempotencyKey for next order", async () => {
    const orderId = "44444444-4444-4444-8444-444444444444";
    const idempotencyKeys: string[] = [];

    vi.spyOn(global, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const method = (init?.method || "GET").toUpperCase();

      if (url.startsWith("/api/payments/plans")) {
        return new Response(JSON.stringify(ACTIVE_PLANS_RESPONSE), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === "/api/payments/orders" && method === "POST") {
        const body = JSON.parse(String(init?.body || "{}"));
        idempotencyKeys.push(body.idempotencyKey);
        const suffix = idempotencyKeys.length;
        return new Response(
          JSON.stringify({
            success: true,
            created: true,
            order: {
              id: suffix === 1 ? orderId : "55555555-5555-4555-8555-555555555555",
              planId: "yearly",
              amountVnd: 828_000,
              status: "PENDING",
              provider: "PAYOS",
              providerOrderCode: `123456789${suffix}`,
              transferSyntax: `XP123456789${suffix}`,
              checkoutUrl: `https://pay.payos.vn/web/link_${suffix}`,
              expiresAt: new Date(Date.now() + 900_000).toISOString(),
              createdAt: new Date().toISOString(),
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url === `/api/payments/orders/${orderId}/cancel` && method === "POST") {
        return new Response(
          JSON.stringify({
            success: true,
            order: {
              id: orderId,
              planId: "yearly",
              amountVnd: 828_000,
              status: "CANCELLED",
              transferSyntax: "XP1234567891",
              cancelledAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 900_000).toISOString(),
              createdAt: new Date().toISOString(),
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });

    render(<PremiumCheckoutPage />);

    const consentCheckbox = await screen.findByLabelText(
      /Tôi từ 18 tuổi trở lên, hoặc đã được cha mẹ\/người giám hộ đồng ý mua gói này/i
    );
    fireEvent.click(consentCheckbox);
    fireEvent.click(screen.getByRole("button", { name: /Tạo mã thanh toán PayOS/i }));

    await waitFor(() => {
      expect(screen.getByText("XP1234567891")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Hủy đơn hàng/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Tạo đơn thanh toán mới/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Tạo đơn thanh toán mới/i }));

    await waitFor(() => {
      expect(screen.getByText("XP1234567892")).toBeInTheDocument();
    });

    expect(idempotencyKeys).toHaveLength(2);
    expect(idempotencyKeys[0]).not.toBe(idempotencyKeys[1]);
  });

  it("5. Shows retired plan notice on ?plan=lifetime without calling POST /api/payments/orders, and reconciles ?orderId=...&result=return", async () => {
    mockSearchParams.current = new URLSearchParams("plan=lifetime");
    const fetchMock = vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify(ACTIVE_PLANS_RESPONSE), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<PremiumCheckoutPage />);

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Gói trọn đời đã ngừng mở bán mới" })
      ).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    cleanup();
    const returnOrderId = "66666666-6666-4666-8666-666666666666";
    mockSearchParams.current = new URLSearchParams(
      `plan=yearly&orderId=${returnOrderId}&result=return`
    );

    vi.spyOn(global, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.startsWith("/api/payments/plans")) {
        return new Response(JSON.stringify(ACTIVE_PLANS_RESPONSE), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === `/api/payments/orders/${returnOrderId}`) {
        return new Response(
          JSON.stringify({
            success: true,
            order: {
              id: returnOrderId,
              planId: "yearly",
              amountVnd: 828_000,
              status: "PAID",
              transferSyntax: "XP999888777",
              paidAt: "2026-06-05T10:00:00.000Z",
              expiresAt: new Date(Date.now() + 900_000).toISOString(),
            },
            entitlement: {
              isPremium: true,
              planId: "yearly",
              endsAt: "2027-09-04T10:00:00.000Z",
              isLifetime: false,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });

    render(<PremiumCheckoutPage />);

    await waitFor(() => {
      expect(screen.getByText(/Kích hoạt Gói 1 năm thành công/i)).toBeInTheDocument();
    });
  });
});
