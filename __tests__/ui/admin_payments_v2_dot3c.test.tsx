// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/admin",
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

import AdminPage from "@/app/(dashboard)/admin/page";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";

describe("Đợt 3C Bổ sung 5 — Admin Dashboard Nối V2 Orders & Refund Confirmation Dialog", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: "admin_1",
        username: "admin",
        email: "admin@xpenglish.vn",
        role: "ADMIN",
      },
      isAuthenticated: true,
      hasCheckedSession: true,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("loads GET /api/admin/payments/orders, displays V2 order rows, opens confirmation dialog on Refund, and submits POST /api/admin/payments/orders/[id]/refund", async () => {
    const v2OrderId = "11111111-1111-4111-8111-111111111111";

    const fetchMock = vi.spyOn(global, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const method = (init?.method || "GET").toUpperCase();

      if (url === "/api/admin/overview") {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              stats: {
                totalUsers: 10,
                totalVocabDb: 200,
                totalExamAttempts: 30,
                totalPlatformXp: 5000,
              },
              dailyActive: [{ date: "2026-12-21", day: "T2", users: 4 }],
              pendingOrders: [],
              themeStats: [],
              vocabs: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.startsWith("/api/admin/payments/orders") && method === "GET") {
        return new Response(
          JSON.stringify({
            success: true,
            orders: [
              {
                id: v2OrderId,
                planId: "yearly",
                amountVnd: 828_000,
                currency: "VND",
                status: "PAID",
                provider: "PAYOS",
                providerOrderCode: "1000008888",
                transferSyntax: "XP1000008888",
                paidAt: "2026-12-20T09:00:00.000Z",
                createdAt: "2026-12-20T08:50:00.000Z",
                user: {
                  username: "alice_v2",
                  fullName: "Nguyễn Alice",
                  email: "alice@xpenglish.vn",
                },
                entitlement: {
                  id: "ent_1",
                  status: "ACTIVE",
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url === `/api/admin/payments/orders/${v2OrderId}/refund` && method === "POST") {
        const body = JSON.parse(String(init?.body || "{}"));
        expect(body.reason).toBe("Khách yêu cầu hoàn tiền qua hỗ trợ");
        return new Response(
          JSON.stringify({
            success: true,
            alreadyRefunded: false,
            revokedEntitlementId: "ent_1",
            order: {
              id: v2OrderId,
              planId: "yearly",
              amountVnd: 828_000,
              currency: "VND",
              status: "REFUNDED",
              provider: "PAYOS",
              providerOrderCode: "1000008888",
              transferSyntax: "XP1000008888",
              refundedAt: "2026-12-21T10:00:00.000Z",
              createdAt: "2026-12-20T08:50:00.000Z",
            },
            entitlement: { isPremium: false },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });

    render(<AdminPage />);

    await waitFor(() => {
      expect(screen.getByText("XP1000008888")).toBeInTheDocument();
    });

    expect(screen.getByText(/Nguyễn Alice/i)).toBeInTheDocument();
    const refundTrigger = screen.getByRole("button", { name: /Hoàn tiền & thu hồi/i });
    fireEvent.click(refundTrigger);

    // Accessible confirmation dialog opens
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const reasonInput = screen.getByLabelText(/Lý do hoàn tiền/i);
    fireEvent.change(reasonInput, {
      target: { value: "Khách yêu cầu hoàn tiền qua hỗ trợ" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Xác nhận hoàn tiền/i }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    expect(
      fetchMock.mock.calls.some(
        ([u, req]) =>
          String(u) === `/api/admin/payments/orders/${v2OrderId}/refund` &&
          (req?.method || "GET") === "POST"
      )
    ).toBe(true);
    expect(screen.getByText("REFUNDED")).toBeInTheDocument();
  });
});
