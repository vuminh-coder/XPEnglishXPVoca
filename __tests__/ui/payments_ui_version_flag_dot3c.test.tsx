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
import { resolvePaymentsUiVersion } from "@/infrastructure/security/paymentsUiVersion";

describe("Đợt 3C Bổ sung 1 — Cờ env NEXT_PUBLIC_PAYMENTS_UI_VERSION quay UI về V1 không cần deploy lại", () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env = { ...origEnv };
    delete process.env.NEXT_PUBLIC_PAYMENTS_UI_VERSION;
    delete process.env.PAYMENTS_UI_VERSION;
    mockSearchParams.current = new URLSearchParams("plan=yearly");
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: "usr_flag_v1",
        username: "flagtester",
        email: "flag@xpenglish.vn",
        isPremium: false,
        emailVerifiedAt: "2026-01-01T00:00:00.000Z",
      },
      isAuthenticated: true,
      hasCheckedSession: true,
    });
  });

  afterEach(() => {
    cleanup();
    process.env = { ...origEnv };
  });

  it("1. Defaults resolvePaymentsUiVersion() to 'v2' and flips to 'v1' when PAYMENTS_UI_VERSION or NEXT_PUBLIC_PAYMENTS_UI_VERSION is 'v1'", () => {
    expect(resolvePaymentsUiVersion({})).toBe("v2");
    expect(resolvePaymentsUiVersion({ NEXT_PUBLIC_PAYMENTS_UI_VERSION: "V2" })).toBe("v2");
    expect(resolvePaymentsUiVersion({ NEXT_PUBLIC_PAYMENTS_UI_VERSION: "v1" })).toBe("v1");
    expect(resolvePaymentsUiVersion({ PAYMENTS_UI_VERSION: "v1" })).toBe("v1");
    expect(resolvePaymentsUiVersion({ PAYMENTS_UI_VERSION: "invalid" })).toBe("v2");
  });

  it("2. Switches /premium/checkout dynamically to V1 (/api/subscription/*) when GET /api/payments/plans returns runtime paymentsUiVersion='v1' without code rebuild", async () => {
    const fetchMock = vi.spyOn(global, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const method = (init?.method || "GET").toUpperCase();

      if (url.startsWith("/api/payments/plans") && method === "GET") {
        return new Response(
          JSON.stringify({
            success: true,
            paymentsEnabled: true,
            paymentsUiVersion: "v1",
            plans: [
              { id: "monthly", name: "Gói 1 tháng", amountVnd: 99_000 },
              { id: "yearly", name: "Gói 1 năm", amountVnd: 828_000 },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url === "/api/subscription/checkout" && method === "POST") {
        return new Response(
          JSON.stringify({
            success: true,
            order: {
              id: "sub_v1_ord_1",
              planKey: "yearly",
              transferSyntax: "XP PRO V1TEST",
              vietQrUrl: "https://img.vietqr.io/image/MB-9999-compact2.png",
              bankName: "MB Bank",
              bankCopyValue: "MB",
              accountNo: "99990000",
              accountName: "XP ENGLISH",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url === "/api/subscription/checkout" && method === "GET") {
        return new Response(
          JSON.stringify({ success: true, isPremium: false, order: { status: "pending" } }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url === "/api/subscription/confirm" && method === "POST") {
        return new Response(
          JSON.stringify({
            success: false,
            pendingVerification: true,
            error: "Đơn hàng đang chờ đối soát V1.",
          }),
          { status: 403, headers: { "Content-Type": "application/json" } }
        );
      }

      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });

    render(<PremiumCheckoutPage />);

    await waitFor(() => {
      expect(screen.getByText("XP PRO V1TEST")).toBeInTheDocument();
    });
    expect(screen.getByText("MB Bank")).toBeInTheDocument();
    expect(screen.getByAltText("Mã QR Chuyển Khoản VietQR Napas")).toBeInTheDocument();

    // Never hit /api/payments/orders POST when UI is switched back to V1
    expect(
      fetchMock.mock.calls.some(([u, req]) => String(u) === "/api/payments/orders" && (req?.method || "GET") === "POST")
    ).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: /Tôi đã chuyển khoản xong/i }));
    await waitFor(() => {
      expect(
        fetchMock.mock.calls.some(([u]) => String(u) === "/api/subscription/confirm")
      ).toBe(true);
    });
  });

  it("3. Switches /premium orders loader to V1 (/api/subscription/checkout) when runtime /api/payments/orders returns paymentsUiVersion='v1' or NEXT_PUBLIC_PAYMENTS_UI_VERSION='v1'", async () => {
    process.env.NEXT_PUBLIC_PAYMENTS_UI_VERSION = "v1";

    const fetchMock = vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          orders: [
            {
              id: "sub_legacy_1",
              planKey: "yearly",
              amount: 828_000,
              transferSyntax: "XP PRO LEGACY",
              status: "completed",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<PremiumPage />);
    fireEvent.click(screen.getByRole("button", { name: "Lịch sử giao dịch" }));

    await waitFor(() => {
      expect(screen.getByText("XP PRO LEGACY")).toBeInTheDocument();
    });

    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/subscription/checkout");
  });
});
