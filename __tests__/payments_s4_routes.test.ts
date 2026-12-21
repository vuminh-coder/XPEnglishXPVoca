import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  MockPaymentProvider,
  signMockPayosWebhook,
} from "../features/payments/providers/mockProvider";

const TEST_CHECKSUM = "s4_test_checksum_key_32_bytes_minimum_ok";

const mockAuthState = vi.hoisted(() => ({
  userId: "usr_alice" as string | null,
  isAdmin: false,
}));

const mockStore = vi.hoisted(() => {
  let seq = 1;
  const nextId = (p: string) => {
    const n = String(seq++).padStart(12, "0");
    if (p === "ord") {
      return `00000000-0000-4000-8000-${n}`;
    }
    return `${p}_${n}`;
  };
  const plans = new Map<string, any>([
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
    [
      "lifetime",
      {
        id: "lifetime",
        name: "Gói trọn đời",
        badge: "Ngừng bán mới",
        durationDays: null,
        isLifetime: true,
        amountVnd: 1_490_000,
        streakFreezesGift: 99,
        unlockItemsJson: ["premium_owl", "golden_badge"],
        active: false,
        sortOrder: 3,
      },
    ],
  ]);

  const profiles = new Map<string, any>();
  const orders: any[] = [];
  const events: any[] = [];
  const entitlements: any[] = [];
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
    profiles.set("usr_alice", {
      id: "usr_alice",
      emailVerifiedAt: new Date("2026-01-01T00:00:00.000Z"),
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      streakFreezes: 0,
    });
    profiles.set("usr_bob", {
      id: "usr_bob",
      emailVerifiedAt: new Date("2026-01-01T00:00:00.000Z"),
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      streakFreezes: 1,
    });
  };

  reset();

  const prismaMock: any = {
    planCatalog: {
      findMany: async ({ where }: any) => {
        const list = Array.from(plans.values());
        return where?.active !== undefined
          ? list.filter((p) => p.active === where.active).sort((a, b) => a.sortOrder - b.sortOrder)
          : list.sort((a, b) => a.sortOrder - b.sortOrder);
      },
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
          if (where.userId && o.userId !== where.userId) return false;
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
          .filter((o) => (!where?.userId || o.userId === where.userId))
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return typeof take === "number" ? res.slice(0, take) : res;
      },
      count: async ({ where }: any) =>
        orders.filter((o) => {
          if (where.userId && o.userId !== where.userId) return false;
          if (where.status && o.status !== where.status) return false;
          if (where.expiresAt?.gt && o.expiresAt.getTime() <= where.expiresAt.gt.getTime()) return false;
          return true;
        }).length,
      create: async ({ data }: any) => {
        if (orders.some((o) => o.providerOrderCode === data.providerOrderCode)) {
          throw p2002("provider_order_code");
        }
        if (orders.some((o) => o.userId === data.userId && o.idempotencyKey === data.idempotencyKey)) {
          throw p2002("user_id_idempotency_key");
        }
        const now = new Date();
        const row = { ...data, id: nextId("ord"), createdAt: now, updatedAt: now };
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
        const row = { ...data, id: nextId("evt"), receivedAt: new Date() };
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
          if (e.userId !== where.userId) return false;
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
        const row = { ...data, id: nextId("ent"), createdAt: now, updatedAt: now };
        entitlements.push(row);
        return row;
      },
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (let i = 0; i < entitlements.length; i += 1) {
          if (entitlements[i].userId !== where.userId) continue;
          if (where.status && entitlements[i].status !== where.status) continue;
          if (where.isLifetime !== undefined && entitlements[i].isLifetime !== where.isLifetime) continue;
          entitlements[i] = { ...entitlements[i], ...data, updatedAt: new Date() };
          count += 1;
        }
        return { count };
      },
    },
    ephemeralState: {
      findUnique: async ({ where }: any) => ephemeral.get(where.key) ?? null,
      upsert: async ({ where, create, update }: any) => {
        const entry = ephemeral.has(where.key) ? update : create;
        ephemeral.set(where.key, entry);
        return entry;
      },
      delete: async ({ where }: any) => {
        ephemeral.delete(where.key);
      },
    },
    auditLog: {
      create: async ({ data }: any) => {
        const row = { id: nextId("aud"), createdAt: new Date(), ...data };
        auditLogs.push(row);
        return row;
      },
    },
    $transaction: async (fn: (tx: any) => Promise<any>) => fn(prismaMock),
  };

  return { prismaMock, orders, events, entitlements, profiles, auditLogs, ephemeral, reset };
});

let currentMockProvider = new MockPaymentProvider({
  checksumKey: TEST_CHECKSUM,
  expectedAccountNumber: "0386766688",
});

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockStore.prismaMock,
  withPrismaRetry: async <T>(fn: () => Promise<T>) => fn(),
  safeDbExecute: async <T>(fn: () => Promise<T>) => fn(),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuthState.userId,
  requireAdminUser: async () =>
    mockAuthState.isAdmin
      ? { authorized: true as const, userId: mockAuthState.userId ?? "admin_1" }
      : {
          authorized: false as const,
          response: new Response(JSON.stringify({ error: "Forbidden" }), {
            status: 403,
          }),
        },
}));

vi.mock("@/features/payments/providers/registry", async () => {
  const actual = await vi.importActual<typeof import("../features/payments/providers/registry")>(
    "../features/payments/providers/registry"
  );
  return {
    ...actual,
    getPaymentProvider: () => currentMockProvider,
  };
});

import { proxy } from "../proxy";
import { GET as getPlans } from "../app/api/payments/plans/route";
import { GET as listOrders, POST as createOrderRoute } from "../app/api/payments/orders/route";
import { GET as getOrderDetail } from "../app/api/payments/orders/[id]/route";
import { POST as cancelOrderRoute } from "../app/api/payments/orders/[id]/cancel/route";
import { POST as webhookRoute } from "../app/api/payments/webhooks/[provider]/route";
import { GET as getEntitlementRoute } from "../app/api/payments/entitlement/route";

describe("Payments V2 S4 — Zod-Validated API Route Handlers & Security Gates", () => {
  beforeEach(() => {
    mockStore.reset();
    mockAuthState.userId = "usr_alice";
    mockAuthState.isAdmin = false;
    process.env.PAYMENTS_ENABLED = "true";
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    currentMockProvider = new MockPaymentProvider({
      checksumKey: TEST_CHECKSUM,
      expectedAccountNumber: "0386766688",
    });
  });

  it("returns active plans only (excludes retired lifetime) and reflects PAYMENTS_ENABLED kill switch", async () => {
    process.env.PAYMENTS_ENABLED = "false";
    const res = await getPlans();
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.paymentsEnabled).toBe(false);
    expect(json.plans.map((p: any) => p.id)).toEqual(["monthly", "yearly"]);
  });

  it("enforces auth, CSRF Origin, kill switch 503, and strict Zod schema rejecting price/lifetime tampering", async () => {
    // 1. Unauthenticated -> 401
    mockAuthState.userId = null;
    const unauthRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({
          planId: "yearly",
          idempotencyKey: "11111111-1111-4111-8111-111111111111",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    expect(unauthRes.status).toBe(401);

    mockAuthState.userId = "usr_alice";

    // 2. Cross-origin CSRF -> 403
    const csrfRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "https://evil.example" },
        body: JSON.stringify({
          planId: "yearly",
          idempotencyKey: "11111111-1111-4111-8111-111111111111",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    expect(csrfRes.status).toBe(403);

    // 3. Kill switch off -> 503
    process.env.PAYMENTS_ENABLED = "false";
    const disabledRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({
          planId: "yearly",
          idempotencyKey: "11111111-1111-4111-8111-111111111111",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    expect(disabledRes.status).toBe(503);

    process.env.PAYMENTS_ENABLED = "true";

    // 3b. Missing or false 18+/guardian purchase confirmation -> 400 PURCHASE_AGE_CONSENT_REQUIRED
    for (const badBody of [
      { planId: "yearly", idempotencyKey: "11111111-1111-4111-8111-111111111111" },
      { planId: "yearly", idempotencyKey: "11111111-1111-4111-8111-111111111111", adultOrGuardianConfirmed: false },
    ]) {
      const missingConsentRes = await createOrderRoute(
        new NextRequest("http://localhost:3000/api/payments/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
          body: JSON.stringify(badBody),
        })
      );
      expect(missingConsentRes.status).toBe(400);
      const missingJson = await missingConsentRes.json();
      expect(missingJson.code).toBe("PURCHASE_AGE_CONSENT_REQUIRED");
    }
    expect(mockStore.orders).toHaveLength(0);
    expect(mockStore.auditLogs).toHaveLength(0);

    // 4. Amount tampering (.strict() rejects extra fields) & retired lifetime plan -> 400
    const tamperRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({
          planId: "yearly",
          idempotencyKey: "11111111-1111-4111-8111-111111111111",
          adultOrGuardianConfirmed: true,
          amountVnd: 1000,
        }),
      })
    );
    expect(tamperRes.status).toBe(400);

    const lifetimeRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({
          planId: "lifetime",
          idempotencyKey: "11111111-1111-4111-8111-111111111111",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    expect(lifetimeRes.status).toBe(400);

    // 5. Valid creation -> 201 with serialized string orderCode + AuditLog & PaymentOrder notes proof
    const validRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({
          planId: "yearly",
          idempotencyKey: "22222222-2222-4222-8222-222222222222",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    expect(validRes.status).toBe(201);
    const createdJson = await validRes.json();
    expect(createdJson.order.amountVnd).toBe(828_000);
    expect(typeof createdJson.order.providerOrderCode).toBe("string");
    expect(createdJson.order.qrCodeData).toContain("MOCK-VIETQR");

    const storedOrder = mockStore.orders.find((o) => o.id === createdJson.order.id);
    expect(storedOrder?.notes).toContain("adultOrGuardianConfirmed");
    expect(storedOrder?.notes).toContain("confirmedAt");
    expect(mockStore.auditLogs).toHaveLength(1);
    expect(mockStore.auditLogs[0]).toMatchObject({
      actorId: "usr_alice",
      actorRole: "USER",
      action: "PAYMENT_PURCHASE_CONSENT_CONFIRMED",
      targetType: "PaymentOrder",
      targetId: createdJson.order.id,
      metadata: expect.objectContaining({
        orderId: createdJson.order.id,
        planId: "yearly",
        adultOrGuardianConfirmed: true,
      }),
    });
    expect(Number.isNaN(Date.parse(mockStore.auditLogs[0].metadata.confirmedAt))).toBe(false);
  });

  it("blocks IDOR reading/cancelling other user's order (404) and blocks cancelling an already gateway-PAID order (409)", async () => {
    // 0. Invalid UUID id -> 400; guest on entitlement -> 401
    const badIdGet = await getOrderDetail(
      new NextRequest("http://localhost:3000/api/payments/orders/not-a-uuid"),
      { params: Promise.resolve({ id: "not-a-uuid" }) }
    );
    expect(badIdGet.status).toBe(400);

    mockAuthState.userId = null;
    const unauthEnt = await getEntitlementRoute(
      new NextRequest("http://localhost:3000/api/payments/entitlement")
    );
    expect(unauthEnt.status).toBe(401);

    mockAuthState.userId = "usr_alice";
    const createRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({
          planId: "monthly",
          idempotencyKey: "33333333-3333-4333-8333-333333333333",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    const { order } = await createRes.json();

    // User B tries to read or cancel Alice's order -> 404 (not revealing existence)
    mockAuthState.userId = "usr_bob";
    const bobGet = await getOrderDetail(
      new NextRequest(`http://localhost:3000/api/payments/orders/${order.id}`),
      { params: Promise.resolve({ id: order.id }) }
    );
    expect(bobGet.status).toBe(404);

    const bobCancel = await cancelOrderRoute(
      new NextRequest(`http://localhost:3000/api/payments/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { origin: "http://localhost:3000", "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "IDOR attempt" }),
      }),
      { params: Promise.resolve({ id: order.id }) }
    );
    expect(bobCancel.status).toBe(404);

    // Suppose gateway already became PAID just before Alice clicks Cancel -> refuses cancel (409) & activates instead!
    mockAuthState.userId = "usr_alice";
    currentMockProvider.setMockOrderState(BigInt(order.providerOrderCode), {
      status: "PAID",
      paidAmountVnd: 99_000,
      paidAt: new Date(),
      providerEventId: `${order.providerOrderCode}:MOCKPAID_RACE`,
    });

    const raceCancel = await cancelOrderRoute(
      new NextRequest(`http://localhost:3000/api/payments/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { origin: "http://localhost:3000", "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
      { params: Promise.resolve({ id: order.id }) }
    );
    expect(raceCancel.status).toBe(409);
    expect(mockStore.entitlements).toHaveLength(1);
  });

  it("handles PayOS webhook pipeline (413 size, 401 bad sig, 200 probe, 503 P4 transient, 200 PAID + entitlement)", async () => {
    // 0. Invalid UUID id -> 400; guest on entitlement -> 401
    const badIdGet = await getOrderDetail(
      new NextRequest("http://localhost:3000/api/payments/orders/not-a-uuid"),
      { params: Promise.resolve({ id: "not-a-uuid" }) }
    );
    expect(badIdGet.status).toBe(400);

    mockAuthState.userId = null;
    const unauthEnt = await getEntitlementRoute(
      new NextRequest("http://localhost:3000/api/payments/entitlement")
    );
    expect(unauthEnt.status).toBe(401);

    mockAuthState.userId = "usr_alice";
    const createRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({
          planId: "yearly",
          idempotencyKey: "44444444-4444-4444-8444-444444444444",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    const { order } = await createRes.json();

    // 1. Oversized body (> 64KB) -> 413
    const hugeBody = "x".repeat(70_000);
    const hugeRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        headers: { "Content-Length": String(hugeBody.length) },
        body: hugeBody,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    expect(hugeRes.status).toBe(413);

    // 2. Invalid signature -> 401
    const badSigRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: JSON.stringify({
          code: "00",
          desc: "ok",
          success: true,
          data: { orderCode: Number(order.providerOrderCode), amount: 828000 },
          signature: "0".repeat(64),
        }),
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    expect(badSigRes.status).toBe(401);

    // 3. Valid signed probe -> 200 without creating order/entitlement
    const probeBody = signMockPayosWebhook(
      {
        orderCode: 123,
        amount: 3000,
        description: "VQRIO123",
        accountNumber: "0386766688",
        reference: "PROBE123",
        transactionDateTime: "2026-12-07 08:00:00",
        currency: "VND",
        paymentLinkId: "probe_link",
        code: "00",
        desc: "Thành công",
      },
      TEST_CHECKSUM
    );
    const probeRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: probeBody,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    expect(probeRes.status).toBe(200);
    expect(mockStore.entitlements).toHaveLength(0);

    // 4. Real signed webhook when P4 status endpoint fails -> 503 for retry
    const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
    const pad2 = (n: number) => String(n).padStart(2, "0");
    const vnDateTimeStr = `${vnNow.getUTCFullYear()}-${pad2(vnNow.getUTCMonth() + 1)}-${pad2(
      vnNow.getUTCDate()
    )} ${pad2(vnNow.getUTCHours())}:${pad2(vnNow.getUTCMinutes())}:${pad2(vnNow.getUTCSeconds())}`;

    const signedWebhook = signMockPayosWebhook(
      {
        orderCode: Number(order.providerOrderCode),
        amount: 828_000,
        description: order.transferSyntax,
        accountNumber: "0386766688",
        reference: "FT_REAL_001",
        transactionDateTime: vnDateTimeStr,
        currency: "VND",
        paymentLinkId: order.providerPaymentLinkId,
        code: "00",
        desc: "Thành công",
      },
      TEST_CHECKSUM
    );

    currentMockProvider.setTransientFailureMode("STATUS_503");
    const transientRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: signedWebhook,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    expect(transientRes.status).toBe(503);
    expect(mockStore.entitlements).toHaveLength(0);

    // 5a. Kill switch enforced (503) when PAYMENTS_ENABLED is OFF
    process.env.PAYMENTS_ENABLED = "false";
    currentMockProvider.setTransientFailureMode("NONE");
    currentMockProvider.setMockOrderState(BigInt(order.providerOrderCode), {
      status: "PAID",
      paidAmountVnd: 828_000,
      paidAt: new Date(),
      providerEventId: `${order.providerOrderCode}:FT_REAL_001`,
    });

    const killSwitchRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: signedWebhook,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    expect(killSwitchRes.status).toBe(503);
    expect(mockStore.entitlements).toHaveLength(0);

    // 5b. Retry after kill switch re-enabled -> 200 & activates entitlement cleanly
    process.env.PAYMENTS_ENABLED = "true";
    const okRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: signedWebhook,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    expect(okRes.status).toBe(200);
    expect(mockStore.entitlements).toHaveLength(1);

    // 6. Entitlement endpoint reflects authoritative server status + orders list shows PAID
    const entRes = await getEntitlementRoute(
      new NextRequest("http://localhost:3000/api/payments/entitlement")
    );
    const entJson = await entRes.json();
    expect(entRes.status).toBe(200);
    expect(entJson.entitlement.isPremium).toBe(true);
    expect(entJson.entitlement.planId).toBe("yearly");

    const listRes = await listOrders(
      new NextRequest("http://localhost:3000/api/payments/orders?limit=5")
    );
    const listJson = await listRes.json();
    expect(listRes.status).toBe(200);
    expect(listJson.orders[0]?.status).toBe("PAID");
  });

  it("performs on-demand P4 reconciliation on GET /api/payments/orders/[id] when webhook was missed", async () => {
    // 0. Invalid UUID id -> 400; guest on entitlement -> 401
    const badIdGet = await getOrderDetail(
      new NextRequest("http://localhost:3000/api/payments/orders/not-a-uuid"),
      { params: Promise.resolve({ id: "not-a-uuid" }) }
    );
    expect(badIdGet.status).toBe(400);

    mockAuthState.userId = null;
    const unauthEnt = await getEntitlementRoute(
      new NextRequest("http://localhost:3000/api/payments/entitlement")
    );
    expect(unauthEnt.status).toBe(401);

    mockAuthState.userId = "usr_alice";
    const createRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({
          planId: "monthly",
          idempotencyKey: "55555555-5555-4555-8555-555555555555",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    const { order } = await createRes.json();

    // Gateway paid, webhook lost -> client polls GET /api/payments/orders/[id]
    currentMockProvider.setMockOrderState(BigInt(order.providerOrderCode), {
      status: "PAID",
      paidAmountVnd: 99_000,
      paidAt: new Date(),
      providerEventId: `${order.providerOrderCode}:LOST_WEBHOOK_TX`,
    });

    const pollRes = await getOrderDetail(
      new NextRequest(`http://localhost:3000/api/payments/orders/${order.id}`),
      { params: Promise.resolve({ id: order.id }) }
    );
    const pollJson = await pollRes.json();
    expect(pollRes.status).toBe(200);
    expect(pollJson.order.status).toBe("PAID");
    expect(pollJson.entitlement.isPremium).toBe(true);
    expect(mockStore.entitlements).toHaveLength(1);
  });

  it("Rà soát S3-S4(a): allows unauthenticated cookie-less webhook traffic in proxy.ts without 100/min/IP throttle and reads rawBody once", async () => {
    for (let i = 0; i < 105; i += 1) {
      const req = new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        headers: { "x-forwarded-for": "203.0.113.77" },
        body: "{}",
      });
      const proxyRes = await proxy(req);
      expect(proxyRes.status).not.toBe(401);
      expect(proxyRes.status).not.toBe(403);
      expect(proxyRes.status).not.toBe(429);
    }

    const reqSingleRead = new NextRequest(
      "http://localhost:3000/api/payments/webhooks/payos",
      {
        method: "POST",
        body: "{bad_json",
      }
    );
    const cloneSpy = vi.spyOn(reqSingleRead, "clone");
    const whRes = await webhookRoute(reqSingleRead, {
      params: Promise.resolve({ provider: "payos" }),
    });
    expect(whRes.status).toBe(400);
    expect(cloneSpy).not.toHaveBeenCalled();
  });
});
