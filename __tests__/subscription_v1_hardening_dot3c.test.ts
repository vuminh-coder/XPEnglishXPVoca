import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockAuth = vi.hoisted(() => ({
  userId: "admin_1" as string | null,
  isAdmin: true,
}));

const mockStore = vi.hoisted(() => {
  const profiles = new Map<string, any>();
  const orders = new Map<string, any>();
  const purchaseLogs: any[] = [];

  const reset = () => {
    purchaseLogs.length = 0;
    profiles.clear();
    orders.clear();

    profiles.set("usr_owner", {
      id: "usr_owner",
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      streakFreezes: 1,
    });
    profiles.set("usr_attacker", {
      id: "usr_attacker",
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      streakFreezes: 0,
    });

    orders.set("ord_owner_1", {
      id: "ord_owner_1",
      userId: "usr_owner",
      planKey: "yearly",
      amount: 828_000,
      transferSyntax: "XP PRO OWNER",
      status: "pending",
      createdAt: new Date(),
    });
  };

  reset();

  const prismaMock: any = {
    profile: {
      findUnique: async ({ where }: any) => profiles.get(where.id) ?? null,
      update: async ({ where, data }: any) => {
        const cur = profiles.get(where.id);
        if (!cur) throw new Error("Profile not found");
        const nextFreezes =
          typeof data.streakFreezes === "object" && data.streakFreezes !== null
            ? cur.streakFreezes + data.streakFreezes.increment
            : cur.streakFreezes;
        const upd = { ...cur, ...data, streakFreezes: nextFreezes };
        profiles.set(where.id, upd);
        return upd;
      },
    },
    subscriptionOrder: {
      findUnique: async ({ where }: any) => orders.get(where.id) ?? null,
      findUniqueOrThrow: async ({ where }: any) => {
        const o = orders.get(where.id);
        if (!o) throw new Error("Not found");
        return o;
      },
      findFirst: async ({ where }: any) =>
        Array.from(orders.values()).find(
          (o) => o.userId === where.userId && o.status === where.status
        ) ?? null,
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (const [id, ord] of orders.entries()) {
          if (where.id && ord.id !== where.id) continue;
          if (where.userId && ord.userId !== where.userId) continue;
          if (where.status && ord.status !== where.status) continue;
          orders.set(id, { ...ord, ...data });
          count += 1;
        }
        return { count };
      },
      update: async ({ where, data }: any) => {
        const cur = orders.get(where.id);
        if (!cur) throw new Error("Order not found");
        const upd = { ...cur, ...data };
        orders.set(where.id, upd);
        return upd;
      },
      create: async ({ data }: any) => {
        const row = { id: `ord_${Date.now()}`, ...data };
        orders.set(row.id, row);
        return row;
      },
    },
    purchaseLog: {
      findFirst: async () => null,
      create: async ({ data }: any) => {
        purchaseLogs.push(data);
        return data;
      },
    },
    $transaction: async (fn: (tx: any) => Promise<any>) => fn(prismaMock),
  };

  return { reset, prismaMock, profiles, orders };
});

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockStore.prismaMock,
  withPrismaRetry: async <T>(fn: () => Promise<T>) => fn(),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
  requireAdminUser: async () =>
    mockAuth.isAdmin
      ? { authorized: true as const, userId: "admin_1" }
      : { authorized: false as const, response: new Response("Forbidden", { status: 403 }) },
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(),
}));

import { activateVerifiedSubscription } from "@/features/premium/services/subscriptionActivation";
import { POST as confirmPOST } from "@/app/api/subscription/confirm/route";

describe("Đợt 3C Bổ sung 4 — V1 subscriptionActivation & confirm Hardening", () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    mockStore.reset();
    process.env = { ...origEnv };
    process.env.PAYMENTS_ENABLED = "true";
    process.env.PAYMENT_WEBHOOK_SECRET = "v1_secret_for_tests_3c_ok";
    mockAuth.userId = "admin_1";
    mockAuth.isAdmin = true;
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it("1. Rejects orderId belonging to another user (pendingOrder.userId !== userId) & unknown explicit orderId", async () => {
    await expect(
      activateVerifiedSubscription({
        orderId: "ord_owner_1",
        userId: "usr_attacker",
        planKey: "yearly",
        paidAmount: 828_000,
      })
    ).rejects.toThrow(/belong|owner|không thuộc/i);

    await expect(
      activateVerifiedSubscription({
        orderId: "ord_does_not_exist",
        userId: "usr_owner",
        planKey: "yearly",
        paidAmount: 828_000,
      })
    ).rejects.toThrow(/not found|không tìm thấy/i);

    // Owner's order stays untouched and attacker does NOT gain VIP
    expect(mockStore.orders.get("ord_owner_1").status).toBe("pending");
    expect(mockStore.profiles.get("usr_attacker").isPremium).toBe(false);
  });

  it("2. Requires valid sufficient paidAmount on POST /api/subscription/confirm V1 webhook & blocks underpayment or missing amount", async () => {
    // Missing paidAmount on webhook secret caller -> 400
    const missingAmtRes = await confirmPOST(
      new NextRequest("http://localhost:3000/api/subscription/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": "v1_secret_for_tests_3c_ok",
        },
        body: JSON.stringify({
          orderId: "ord_owner_1",
          userId: "usr_owner",
          planKey: "yearly",
        }),
      })
    );
    expect(missingAmtRes.status).toBe(400);
    expect(mockStore.profiles.get("usr_owner").isPremium).toBe(false);

    // Underpaid amount -> rejected (400), order remains pending
    const underpaidRes = await confirmPOST(
      new NextRequest("http://localhost:3000/api/subscription/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": "v1_secret_for_tests_3c_ok",
        },
        body: JSON.stringify({
          orderId: "ord_owner_1",
          userId: "usr_owner",
          planKey: "yearly",
          paidAmount: 99_000,
        }),
      })
    );
    expect(underpaidRes.status).toBe(400);
    expect(mockStore.orders.get("ord_owner_1").status).toBe("pending");
    expect(mockStore.profiles.get("usr_owner").isPremium).toBe(false);

    // Admin sending invalid negative/underpaid amount or mismatched orderId -> rejected 400
    const adminMismatchRes = await confirmPOST(
      new NextRequest("http://localhost:3000/api/subscription/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: "ord_owner_1",
          userId: "usr_attacker",
          planKey: "yearly",
        }),
      })
    );
    expect(adminMismatchRes.status).toBeGreaterThanOrEqual(400);
    expect(mockStore.profiles.get("usr_attacker").isPremium).toBe(false);

    // Exact match on webhook -> 200 activates VIP for owner
    const okRes = await confirmPOST(
      new NextRequest("http://localhost:3000/api/subscription/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": "v1_secret_for_tests_3c_ok",
        },
        body: JSON.stringify({
          orderId: "ord_owner_1",
          userId: "usr_owner",
          planKey: "yearly",
          paidAmount: 828_000,
        }),
      })
    );
    expect(okRes.status).toBe(200);
    expect(mockStore.profiles.get("usr_owner").isPremium).toBe(true);
    expect(mockStore.orders.get("ord_owner_1").status).toBe("completed");
  });
});
