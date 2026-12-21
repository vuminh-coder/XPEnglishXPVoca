import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  MockPaymentProvider,
  signMockPayosWebhook,
} from "../features/payments/providers/mockProvider";
import {
  type EntitlementRecord,
  type PaymentEventRecord,
  type PaymentOrderRecord,
  type PlanCatalogRecord,
} from "../features/payments/types";

const TEST_CHECKSUM = "refund_3c_test_checksum_key_32bytes_ok";

const mockAuthState = vi.hoisted(() => ({
  userId: "admin_1" as string | null,
  role: "ADMIN" as "ADMIN" | "USER",
  failClosed503: false,
}));

const mockStore = vi.hoisted(() => {
  let seq = 1;
  const nextId = (prefix: string) => {
    const padded = String(seq++).padStart(12, "0");
    if (prefix === "ord") return `00000000-0000-4000-8000-${padded}`;
    return `${prefix}_${padded}`;
  };

  const plans = new Map<string, PlanCatalogRecord>([
    [
      "monthly",
      {
        id: "monthly",
        name: "Gói 1 tháng",
        badge: "Linh hoạt",
        durationDays: 30,
        isLifetime: false,
        amountVnd: 99_000,
        streakFreezesGift: 1,
        unlockItemsJson: [],
        active: true,
        sortOrder: 1,
      },
    ],
    [
      "yearly",
      {
        id: "yearly",
        name: "Gói 1 năm",
        badge: "Đề xuất",
        durationDays: 456,
        isLifetime: false,
        amountVnd: 828_000,
        streakFreezesGift: 3,
        unlockItemsJson: ["premium_owl"],
        active: true,
        sortOrder: 2,
      },
    ],
  ]);

  const profiles = new Map<string, any>();
  const orders: PaymentOrderRecord[] = [];
  const events: PaymentEventRecord[] = [];
  const entitlements: EntitlementRecord[] = [];
  const purchaseLogs: any[] = [];
  const auditLogs: any[] = [];
  const ephemeral = new Map<string, { valueJson: string; expiresAt: Date }>();

  const p2002 = (msg: string) => {
    const e = new Error(msg) as Error & { code?: string };
    e.code = "P2002";
    return e;
  };

  const reset = () => {
    seq = 1;
    orders.length = 0;
    events.length = 0;
    entitlements.length = 0;
    purchaseLogs.length = 0;
    auditLogs.length = 0;
    ephemeral.clear();
    profiles.clear();

    profiles.set("admin_1", {
      id: "admin_1",
      role: "ADMIN",
      emailVerifiedAt: new Date("2026-01-01T00:00:00.000Z"),
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      streakFreezes: 0,
    });
    profiles.set("usr_alice", {
      id: "usr_alice",
      role: "USER",
      emailVerifiedAt: new Date("2026-01-01T00:00:00.000Z"),
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      streakFreezes: 0,
    });
  };

  reset();

  const prismaMock: any = {
    planCatalog: {
      findMany: async () => Array.from(plans.values()),
      findUnique: async ({ where }: any) => plans.get(where.id) ?? null,
    },
    profile: {
      findUnique: async ({ where }: any) => profiles.get(where.id) ?? null,
      update: async ({ where, data }: any) => {
        const cur = profiles.get(where.id);
        if (!cur) throw new Error("Profile not found");
        const nextFreezes =
          typeof data.streakFreezes === "object" && data.streakFreezes !== null
            ? cur.streakFreezes + data.streakFreezes.increment
            : data.streakFreezes ?? cur.streakFreezes;
        const upd = { ...cur, ...data, streakFreezes: nextFreezes };
        profiles.set(where.id, upd);
        return upd;
      },
    },
    purchaseLog: {
      findFirst: async ({ where }: any) =>
        purchaseLogs.find((l) => l.userId === where.userId && l.itemId === where.itemId) ?? null,
      create: async ({ data }: any) => {
        const row = { id: nextId("plog"), ...data };
        purchaseLogs.push(row);
        return row;
      },
    },
    auditLog: {
      create: async ({ data }: any) => {
        const row = { id: nextId("aud"), createdAt: new Date(), ...data };
        auditLogs.push(row);
        return row;
      },
    },
    paymentOrder: {
      findUnique: async ({ where }: any) => {
        if (where.id) return orders.find((o) => o.id === where.id) ?? null;
        if (where.providerOrderCode !== undefined) {
          return orders.find((o) => o.providerOrderCode === where.providerOrderCode) ?? null;
        }
        if (where.userId_idempotencyKey) {
          return (
            orders.find(
              (o) =>
                o.userId === where.userId_idempotencyKey.userId &&
                o.idempotencyKey === where.userId_idempotencyKey.idempotencyKey
            ) ?? null
          );
        }
        return null;
      },
      findFirst: async ({ where, orderBy }: any) => {
        let res = orders.filter((o) => {
          if (where.userId !== undefined && o.userId !== where.userId) return false;
          if (where.planId && o.planId !== where.planId) return false;
          if (where.status && o.status !== where.status) return false;
          if (where.expiresAt?.gt && o.expiresAt.getTime() <= where.expiresAt.gt.getTime()) return false;
          return true;
        });
        if (orderBy?.createdAt === "desc") {
          res = [...res].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        }
        return res[0] ?? null;
      },
      findMany: async ({ where, take }: any) => {
        const res = orders
          .filter((o) => {
            if (where?.userId !== undefined && o.userId !== where.userId) return false;
            if (where?.status && o.status !== where.status) return false;
            return true;
          })
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return typeof take === "number" ? res.slice(0, take) : res;
      },
      count: async ({ where }: any) =>
        orders.filter((o) => {
          if (where?.userId !== undefined && o.userId !== where.userId) return false;
          if (where?.status && o.status !== where.status) return false;
          if (where?.expiresAt?.gt && o.expiresAt.getTime() <= where.expiresAt.gt.getTime()) return false;
          return true;
        }).length,
      create: async ({ data }: any) => {
        if (orders.some((o) => o.providerOrderCode === data.providerOrderCode)) {
          throw p2002("provider_order_code");
        }
        if (
          data.userId &&
          orders.some((o) => o.userId === data.userId && o.idempotencyKey === data.idempotencyKey)
        ) {
          throw p2002("user_id_idempotency_key");
        }
        const now = new Date();
        const row: PaymentOrderRecord = {
          ...data,
          id: nextId("ord"),
          createdAt: now,
          updatedAt: now,
        };
        orders.push(row);
        return row;
      },
      update: async ({ where, data }: any) => {
        const idx = orders.findIndex((o) => o.id === where.id);
        if (idx === -1) throw new Error("Order not found");
        orders[idx] = { ...orders[idx], ...data, updatedAt: new Date() };
        return orders[idx];
      },
      updateMany: async ({ where, data }: any) => {
        await Promise.resolve();
        let count = 0;
        for (let i = 0; i < orders.length; i += 1) {
          if (orders[i].id !== where.id) continue;
          if (where.status && orders[i].status !== where.status) continue;
          orders[i] = { ...orders[i], ...data, updatedAt: new Date() };
          count += 1;
        }
        return { count };
      },
    },
    paymentEvent: {
      findUnique: async ({ where }: any) => {
        if (where.id) return events.find((e) => e.id === where.id) ?? null;
        if (where.provider_providerEventId) {
          return (
            events.find(
              (e) =>
                e.provider === where.provider_providerEventId.provider &&
                e.providerEventId === where.provider_providerEventId.providerEventId
            ) ?? null
          );
        }
        return null;
      },
      create: async ({ data }: any) => {
        if (
          events.some(
            (e) => e.provider === data.provider && e.providerEventId === data.providerEventId
          )
        ) {
          throw p2002("provider_event_id");
        }
        const row: PaymentEventRecord = {
          ...data,
          id: nextId("evt"),
          receivedAt: new Date(),
        };
        events.push(row);
        return row;
      },
      update: async ({ where, data }: any) => {
        const idx = events.findIndex((e) => e.id === where.id);
        if (idx === -1) throw new Error("Event not found");
        events[idx] = { ...events[idx], ...data };
        return events[idx];
      },
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (let i = 0; i < events.length; i += 1) {
          if (events[i].id !== where.id) continue;
          if (where.processingStatus && events[i].processingStatus !== where.processingStatus) continue;
          events[i] = { ...events[i], ...data };
          count += 1;
        }
        return { count };
      },
    },
    subscriptionEntitlement: {
      findMany: async ({ where }: any) =>
        entitlements.filter((e) => {
          if (where.userId && e.userId !== where.userId) return false;
          if (where.status && e.status !== where.status) return false;
          if (where.isLifetime !== undefined && e.isLifetime !== where.isLifetime) return false;
          return true;
        }),
      findUnique: async ({ where }: any) => {
        if (where.orderId) return entitlements.find((e) => e.orderId === where.orderId) ?? null;
        if (where.legacyOrderId) {
          return entitlements.find((e) => e.legacyOrderId === where.legacyOrderId) ?? null;
        }
        return null;
      },
      create: async ({ data }: any) => {
        if (data.orderId && entitlements.some((e) => e.orderId === data.orderId)) {
          throw p2002("order_id");
        }
        const now = new Date();
        const row: EntitlementRecord = {
          ...data,
          id: nextId("ent"),
          createdAt: now,
          updatedAt: now,
        };
        entitlements.push(row);
        return row;
      },
      update: async ({ where, data }: any) => {
        const idx = entitlements.findIndex((e) => e.id === where.id);
        if (idx === -1) throw new Error("Entitlement not found");
        entitlements[idx] = { ...entitlements[idx], ...data, updatedAt: new Date() };
        return entitlements[idx];
      },
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (let i = 0; i < entitlements.length; i += 1) {
          if (where.id && entitlements[i].id !== where.id) continue;
          if (where.orderId && entitlements[i].orderId !== where.orderId) continue;
          if (where.userId && entitlements[i].userId !== where.userId) continue;
          if (where.status !== undefined) {
            if (typeof where.status === "string" && entitlements[i].status !== where.status) {
              continue;
            }
            if (
              typeof where.status === "object" &&
              where.status !== null &&
              "not" in where.status &&
              entitlements[i].status === where.status.not
            ) {
              continue;
            }
          }
          if (where.isLifetime !== undefined && entitlements[i].isLifetime !== where.isLifetime) {
            continue;
          }
          entitlements[i] = { ...entitlements[i], ...data, updatedAt: new Date() };
          count += 1;
        }
        return { count };
      },
    },
    ephemeralState: {
      findUnique: async ({ where }: any) => ephemeral.get(where.key) ?? null,
      upsert: async ({ where, create, update }: any) => {
        const existing = ephemeral.get(where.key);
        const val = existing ? { ...existing, ...update } : { ...create };
        ephemeral.set(where.key, val);
        return val;
      },
    },
    $transaction: async (fn: (tx: any) => Promise<any>) => fn(prismaMock),
  };

  return {
    reset,
    prismaMock,
    profiles,
    orders,
    events,
    entitlements,
    auditLogs,
  };
});

let currentMockProvider = new MockPaymentProvider({ checksumKey: TEST_CHECKSUM });

vi.mock("../infrastructure/database/prisma", () => ({
  prisma: mockStore.prismaMock,
  withPrismaRetry: async <T>(fn: () => Promise<T>) => fn(),
}));

vi.mock("../infrastructure/auth/auth", async () => {
  const { AuthServiceUnavailableError } = await import("../infrastructure/database/dbErrors");
  return {
    getAuthenticatedUserId: async () => {
      if (mockAuthState.failClosed503) {
        throw new AuthServiceUnavailableError();
      }
      return mockAuthState.userId;
    },
    requireAdminUser: async () => {
      if (mockAuthState.failClosed503) {
        return {
          authorized: false,
          response: new Response(
            JSON.stringify({ success: false, error: "Máy chủ tạm gián đoạn." }),
            { status: 503, headers: { "Content-Type": "application/json" } }
          ),
        };
      }
      if (!mockAuthState.userId) {
        return {
          authorized: false,
          response: new Response(
            JSON.stringify({ success: false, error: "Unauthorized" }),
            { status: 401, headers: { "Content-Type": "application/json" } }
          ),
        };
      }
      if (mockAuthState.role !== "ADMIN") {
        return {
          authorized: false,
          response: new Response(
            JSON.stringify({ success: false, error: "Forbidden" }),
            { status: 403, headers: { "Content-Type": "application/json" } }
          ),
        };
      }
      return { authorized: true, userId: mockAuthState.userId };
    },
  };
});

vi.mock("../infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(async () => {}),
}));

vi.mock("../features/payments/providers/registry", () => ({
  getPaymentProvider: () => currentMockProvider,
}));

import {
  applyVerifiedPayment,
  applyVerifiedRefundWebhook,
  createOrder,
  refundPaymentOrder,
} from "../features/payments/services/orderService";
import { getEntitlement } from "../features/payments/services/entitlementService";
import { GET as listAdminOrdersRoute } from "../app/api/admin/payments/orders/route";
import { POST as adminRefundOrderRoute } from "../app/api/admin/payments/orders/[id]/refund/route";
import { POST as webhookRoute } from "../app/api/payments/webhooks/[provider]/route";

describe("Đợt 3C-1 — Payments V2 REFUNDED & REVOKED Flow", () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    mockStore.reset();
    process.env = { ...origEnv };
    process.env.PAYMENTS_ENABLED = "true";
    mockAuthState.userId = "admin_1";
    mockAuthState.role = "ADMIN";
    mockAuthState.failClosed503 = false;
    currentMockProvider = new MockPaymentProvider({ checksumKey: TEST_CHECKSUM });
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  async function seedPaidOrder(
    userId: string | null,
    planId: "monthly" | "yearly",
    idempotencyKey: string,
    now = new Date("2026-06-01T10:00:00.000Z")
  ) {
    const owner = userId ?? "usr_alice";
    const { order } = await createOrder(
      { userId: owner, planId, idempotencyKey, provider: "PAYOS", now },
      {
        db: mockStore.prismaMock,
        initializeProviderLink: async (payload) =>
          currentMockProvider.createPayment({
            ...payload,
            appBaseUrl: "https://xpenglishvoca.vercel.app",
          }),
      }
    );

    const settlement = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: `${order.providerOrderCode}:PAY_${idempotencyKey}`,
        providerOrderCode: order.providerOrderCode,
        orderId: order.id,
        amountVnd: order.amountVnd,
        currency: "VND",
        isIncomingCredit: true,
        receiverAccountMatches: true,
        occurredAt: new Date(now.getTime() + 5_000),
        rawPayload: { ref: "ok" },
        now: new Date(now.getTime() + 5_000),
      },
      { db: mockStore.prismaMock }
    );

    expect(settlement.outcome).toBe("PAID");
    return {
      order: mockStore.orders.find((o) => o.id === order.id)!,
      entitlementId: settlement.entitlementId!,
    };
  }

  it("1. Atomically transitions PAID -> REFUNDED, revokes SubscriptionEntitlement -> REVOKED, downgrades Profile & records AuditLog", async () => {
    const t0 = new Date("2026-06-01T10:00:00.000Z");
    const tRefund = new Date("2026-06-02T12:00:00.000Z");
    const { order, entitlementId } = await seedPaidOrder(
      "usr_alice",
      "yearly",
      "11111111-1111-4111-8111-111111111111",
      t0
    );

    expect((await getEntitlement("usr_alice", { now: tRefund, db: mockStore.prismaMock })).isPremium).toBe(true);
    expect(mockStore.profiles.get("usr_alice").isPremium).toBe(true);

    const result = await refundPaymentOrder(
      {
        orderId: order.id,
        actorId: "admin_1",
        actorRole: "ADMIN",
        reason: "Khách yêu cầu hoàn tiền theo hỗ trợ kỹ thuật",
        now: tRefund,
      },
      { db: mockStore.prismaMock }
    );

    expect(result.outcome).toBe("REFUNDED");
    expect(result.order.status).toBe("REFUNDED");
    expect(result.order.refundedAt?.toISOString()).toBe(tRefund.toISOString());
    expect(result.revokedEntitlementId).toBe(entitlementId);
    expect(result.profileIsPremium).toBe(false);

    const ent = mockStore.entitlements.find((e) => e.id === entitlementId)!;
    expect(ent.status).toBe("REVOKED");
    expect(ent.revokedAt?.toISOString()).toBe(tRefund.toISOString());
    expect(ent.revokeReason).toContain("Khách yêu cầu hoàn tiền");

    const profile = mockStore.profiles.get("usr_alice");
    expect(profile.isPremium).toBe(false);
    expect(profile.premiumTier).toBeNull();
    expect(profile.premiumExpiresAt).toBeNull();

    expect((await getEntitlement("usr_alice", { now: tRefund, db: mockStore.prismaMock })).isPremium).toBe(false);

    expect(mockStore.auditLogs).toHaveLength(1);
    expect(mockStore.auditLogs[0]).toMatchObject({
      actorId: "admin_1",
      actorRole: "ADMIN",
      action: "PAYMENT_ORDER_REFUNDED_REVOKED",
      targetType: "PaymentOrder",
      targetId: order.id,
    });

    // Idempotent repeat + parallel refund calls must safely yield ALREADY_REFUNDED without duplicate AuditLogs
    const [repeatA, repeatB] = await Promise.all([
      refundPaymentOrder(
        {
          orderId: order.id,
          actorId: "admin_1",
          actorRole: "ADMIN",
          reason: "Thử hoàn tiền lại",
          now: tRefund,
        },
        { db: mockStore.prismaMock }
      ),
      refundPaymentOrder(
        {
          orderId: order.id,
          actorId: "admin_1",
          actorRole: "ADMIN",
          reason: "Thử hoàn tiền song song",
          now: tRefund,
        },
        { db: mockStore.prismaMock }
      ),
    ]);
    expect(repeatA.outcome).toBe("ALREADY_REFUNDED");
    expect(repeatB.outcome).toBe("ALREADY_REFUNDED");
    expect(mockStore.auditLogs).toHaveLength(1);
  });

  it("2. Keeps remaining stacked active entitlement active when a second extension order is refunded, and supports anonymized orders", async () => {
    const t0 = new Date("2026-06-01T10:00:00.000Z");
    const first = await seedPaidOrder(
      "usr_alice",
      "monthly",
      "22222222-2222-4222-8222-222222222222",
      t0
    );
    const second = await seedPaidOrder(
      "usr_alice",
      "yearly",
      "33333333-3333-4333-8333-333333333333",
      new Date(t0.getTime() + 60_000)
    );

    const tCheck = new Date(t0.getTime() + 120_000);
    const res = await refundPaymentOrder(
      {
        orderId: second.order.id,
        actorId: "admin_1",
        actorRole: "ADMIN",
        reason: "Hoàn tiền gói gia hạn 1 năm",
        now: tCheck,
      },
      { db: mockStore.prismaMock }
    );

    expect(res.outcome).toBe("REFUNDED");
    expect(res.remainingEntitlementActive).toBe(true);
    expect(res.profileIsPremium).toBe(true);

    const entSummary = await getEntitlement("usr_alice", { now: tCheck, db: mockStore.prismaMock });
    expect(entSummary.isPremium).toBe(true);
    expect(entSummary.planId).toBe("monthly");

    const profile = mockStore.profiles.get("usr_alice");
    expect(profile.isPremium).toBe(true);
    expect(profile.premiumTier).toBe("monthly");

    // Anonymized order (user deleted their account earlier, userId = null & entitlement deleted)
    const idx = mockStore.orders.findIndex((o) => o.id === first.order.id);
    mockStore.orders[idx] = { ...mockStore.orders[idx], userId: null };
    const entIdx = mockStore.entitlements.findIndex((e) => e.id === first.entitlementId);
    mockStore.entitlements.splice(entIdx, 1);

    const anonRefund = await refundPaymentOrder(
      {
        orderId: first.order.id,
        actorId: "admin_1",
        actorRole: "ADMIN",
        reason: "Hoàn tiền đơn đã ẩn danh tài khoản",
        now: tCheck,
      },
      { db: mockStore.prismaMock }
    );
    expect(anonRefund.outcome).toBe("REFUNDED");
    expect(anonRefund.order.status).toBe("REFUNDED");
    expect(anonRefund.revokedEntitlementId).toBeNull();
  });

  it("3. Rejects invalid state transitions (PENDING/CANCELLED -> 409 ORDER_NOT_PAID) and short reasons", async () => {
    const t0 = new Date("2026-06-01T10:00:00.000Z");
    const { order: pendingOrder } = await createOrder(
      {
        userId: "usr_alice",
        planId: "monthly",
        idempotencyKey: "44444444-4444-4444-8444-444444444444",
        provider: "PAYOS",
        now: t0,
      },
      {
        db: mockStore.prismaMock,
        initializeProviderLink: async (payload) =>
          currentMockProvider.createPayment({
            ...payload,
            appBaseUrl: "https://xpenglishvoca.vercel.app",
          }),
      }
    );

    await expect(
      refundPaymentOrder(
        {
          orderId: pendingOrder.id,
          actorId: "admin_1",
          actorRole: "ADMIN",
          reason: "Thử hoàn đơn pending",
          now: t0,
        },
        { db: mockStore.prismaMock }
      )
    ).rejects.toMatchObject({
      code: "ORDER_NOT_PAID",
      statusHint: 409,
    });

    await expect(
      refundPaymentOrder(
        {
          orderId: pendingOrder.id,
          actorId: "admin_1",
          actorRole: "ADMIN",
          reason: " ",
          now: t0,
        },
        { db: mockStore.prismaMock }
      )
    ).rejects.toMatchObject({
      code: "INVALID_INPUT",
      statusHint: 400,
    });
  });

  it("4. Handles signed refund/reversal webhooks via POST /api/payments/webhooks/payos idempotently & rejects forged signatures", async () => {
    const t0 = new Date("2026-06-01T10:00:00.000Z");
    const { order, entitlementId } = await seedPaidOrder(
      "usr_alice",
      "monthly",
      "55555555-5555-4555-8555-555555555555",
      t0
    );

    const forgedBody = signMockPayosWebhook(
      {
        orderCode: Number(order.providerOrderCode),
        amount: order.amountVnd,
        description: order.transferSyntax!,
        accountNumber: "0386766688",
        reference: "REFUND_FORGED_1",
        transactionDateTime: "2026-06-02 10:00:00",
        currency: "VND",
        paymentLinkId: order.providerPaymentLinkId!,
        code: "REFUNDED",
        desc: "Refund reversal",
      },
      "wrong_checksum_key_cannot_forge_hmac_1234",
      { code: "REFUNDED", desc: "Refunded", success: false }
    );

    const badSigRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: forgedBody,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    expect(badSigRes.status).toBe(401);
    expect(mockStore.orders.find((o) => o.id === order.id)?.status).toBe("PAID");

    const validRefundBody = signMockPayosWebhook(
      {
        orderCode: Number(order.providerOrderCode),
        amount: order.amountVnd,
        description: order.transferSyntax!,
        accountNumber: "0386766688",
        reference: "REFUND_TX_9001",
        transactionDateTime: "2026-06-02 10:00:00",
        currency: "VND",
        paymentLinkId: order.providerPaymentLinkId!,
        code: "REFUNDED",
        desc: "Hoàn tiền giao dịch qua cổng",
      },
      TEST_CHECKSUM,
      { code: "REFUNDED", desc: "Refunded", success: false }
    );

    process.env.PAYMENTS_AUTO_REFUND_WEBHOOK = "true";
    const whRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: validRefundBody,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    const whJson = await whRes.json();
    expect(whRes.status).toBe(200);
    expect(whJson.outcome).toBe("REFUNDED");

    expect(mockStore.orders.find((o) => o.id === order.id)?.status).toBe("REFUNDED");
    expect(mockStore.entitlements.find((e) => e.id === entitlementId)?.status).toBe("REVOKED");
    expect(mockStore.profiles.get("usr_alice").isPremium).toBe(false);

    // Replay same refund event -> DUPLICATE_IGNORED
    const replayRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: validRefundBody,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    const replayJson = await replayRes.json();
    expect(replayRes.status).toBe(200);
    expect(replayJson.outcome).toBe("DUPLICATE_IGNORED");

    // Partial/mismatched refund amount on a PAID order -> flagged NEEDS_REVIEW cleanly without throwing
    const secondPaid = await seedPaidOrder(
      "usr_alice",
      "monthly",
      "77777777-7777-4777-8777-777777777777",
      t0
    );
    const partialRes = await applyVerifiedRefundWebhook(
      {
        provider: "PAYOS",
        providerEventId: `${secondPaid.order.providerOrderCode}:PARTIAL_RF`,
        providerOrderCode: secondPaid.order.providerOrderCode,
        amountVnd: 10_000,
        currency: "VND",
        reason: "Partial refund probe",
        rawPayload: { partial: true },
      },
      { db: mockStore.prismaMock }
    );
    expect(partialRes.outcome).toBe("NEEDS_REVIEW");
    expect(partialRes.reason).toBe("REFUND_AMOUNT_MISMATCH");
    expect(mockStore.orders.find((o) => o.id === secondPaid.order.id)?.status).toBe("PAID");
  });

  it("5. Enforces RBAC, CSRF, fail-closed 503, and lists/refunds orders on Admin routes", async () => {
    const t0 = new Date("2026-06-01T10:00:00.000Z");
    const { order, entitlementId } = await seedPaidOrder(
      "usr_alice",
      "monthly",
      "66666666-6666-4666-8666-666666666666",
      t0
    );

    // Non-admin learner blocked 403
    mockAuthState.userId = "usr_alice";
    mockAuthState.role = "USER";
    const learnerAttempt = await adminRefundOrderRoute(
      new NextRequest(`http://localhost:3000/api/admin/payments/orders/${order.id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({ reason: "Self refund test" }),
      }),
      { params: Promise.resolve({ id: order.id }) }
    );
    expect(learnerAttempt.status).toBe(403);

    // DB/auth down -> fail-closed 503
    mockAuthState.userId = "admin_1";
    mockAuthState.role = "ADMIN";
    mockAuthState.failClosed503 = true;
    const unavailableRes = await adminRefundOrderRoute(
      new NextRequest(`http://localhost:3000/api/admin/payments/orders/${order.id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({ reason: "DB down" }),
      }),
      { params: Promise.resolve({ id: order.id }) }
    );
    expect(unavailableRes.status).toBe(503);

    // CSRF cross-site rejected 403
    mockAuthState.failClosed503 = false;
    const csrfRes = await adminRefundOrderRoute(
      new NextRequest(`http://localhost:3000/api/admin/payments/orders/${order.id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "https://evil.example" },
        body: JSON.stringify({ reason: "Admin refund" }),
      }),
      { params: Promise.resolve({ id: order.id }) }
    );
    expect(csrfRes.status).toBe(403);

    // Valid admin refund -> 200 REFUNDED + REVOKED + idempotent retry
    const adminRes = await adminRefundOrderRoute(
      new NextRequest(`http://localhost:3000/api/admin/payments/orders/${order.id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({ reason: "Hoàn tiền theo yêu cầu hỗ trợ" }),
      }),
      { params: Promise.resolve({ id: order.id }) }
    );
    const adminJson = await adminRes.json();
    expect(adminRes.status).toBe(200);
    expect(adminJson.success).toBe(true);
    expect(adminJson.order.status).toBe("REFUNDED");
    expect(adminJson.order.refundedAt).toBeTruthy();
    expect(adminJson.entitlement.isPremium).toBe(false);
    expect(mockStore.entitlements.find((e) => e.id === entitlementId)?.status).toBe("REVOKED");

    // Admin list orders route returns REFUNDED order cleanly
    const listRes = await listAdminOrdersRoute(
      new NextRequest("http://localhost:3000/api/admin/payments/orders?status=REFUNDED")
    );
    const listJson = await listRes.json();
    expect(listRes.status).toBe(200);
    expect(listJson.orders).toHaveLength(1);
    expect(listJson.orders[0].status).toBe("REFUNDED");
  });
});
