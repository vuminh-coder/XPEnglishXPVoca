import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  MockPaymentProvider,
  signMockPayosWebhook,
} from "../features/payments/providers/mockProvider";
import type {
  EntitlementRecord,
  PaymentEventRecord,
  PaymentOrderRecord,
  PlanCatalogRecord,
} from "../features/payments/types";

const TEST_CHECKSUM = "wh_hardening_3c_checksum_key_32bytes_ok";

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
  ]);

  const profiles = new Map<string, any>();
  const orders: PaymentOrderRecord[] = [];
  const events: PaymentEventRecord[] = [];
  const entitlements: EntitlementRecord[] = [];
  const purchaseLogs: any[] = [];
  const auditLogs: any[] = [];

  const reset = () => {
    seq = 1;
    orders.length = 0;
    events.length = 0;
    entitlements.length = 0;
    purchaseLogs.length = 0;
    auditLogs.length = 0;
    profiles.clear();
    profiles.set("usr_bob", {
      id: "usr_bob",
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
      findUnique: async ({ where }: any) => plans.get(where.id) ?? null,
    },
    profile: {
      findUnique: async ({ where }: any) => profiles.get(where.id) ?? null,
      update: async ({ where, data }: any) => {
        const cur = profiles.get(where.id);
        if (!cur) throw new Error("Profile not found");
        const upd = { ...cur, ...data };
        profiles.set(where.id, upd);
        return upd;
      },
    },
    purchaseLog: {
      findFirst: async () => null,
      create: async ({ data }: any) => data,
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
        return null;
      },
      findFirst: async () => null,
      count: async () => 0,
      create: async ({ data }: any) => {
        const now = new Date();
        const row: PaymentOrderRecord = { ...data, id: nextId("ord"), createdAt: now, updatedAt: now };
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
        const row: PaymentEventRecord = { ...data, id: nextId("evt"), receivedAt: new Date() };
        events.push(row);
        return row;
      },
      update: async ({ where, data }: any) => {
        const idx = events.findIndex((e) => e.id === where.id);
        if (idx === -1) throw new Error("Event not found");
        events[idx] = { ...events[idx], ...data };
        return events[idx];
      },
    },
    subscriptionEntitlement: {
      findMany: async () => [],
      findUnique: async () => null,
      create: async ({ data }: any) => {
        const row: EntitlementRecord = {
          ...data,
          id: nextId("ent"),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        entitlements.push(row);
        return row;
      },
      updateMany: async () => ({ count: 0 }),
    },
    $transaction: async (fn: (tx: any) => Promise<any>) => fn(prismaMock),
  };

  return { reset, prismaMock, orders, events, entitlements, auditLogs };
});

let currentMockProvider = new MockPaymentProvider({ checksumKey: TEST_CHECKSUM });

vi.mock("../infrastructure/database/prisma", () => ({
  prisma: mockStore.prismaMock,
  withPrismaRetry: async <T>(fn: () => Promise<T>) => fn(),
}));

vi.mock("../features/payments/providers/registry", () => ({
  getPaymentProvider: () => currentMockProvider,
}));

import { POST as webhookRoute } from "../app/api/payments/webhooks/[provider]/route";

describe("Đợt 3C Bổ sung 2 — Webhook V2 Kill-Switch & Đơn userId = null", () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    mockStore.reset();
    process.env = { ...origEnv };
    process.env.PAYMENTS_ENABLED = "true";
    currentMockProvider = new MockPaymentProvider({ checksumKey: TEST_CHECKSUM });
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it("1. Rejects POST /api/payments/webhooks/payos with 503 PAYMENTS_DISABLED when PAYMENTS_ENABLED is off", async () => {
    for (const val of [undefined, "", "false", "0"]) {
      if (val === undefined) delete process.env.PAYMENTS_ENABLED;
      else process.env.PAYMENTS_ENABLED = val;

      const res = await webhookRoute(
        new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
          method: "POST",
          body: JSON.stringify({ any: "payload" }),
        }),
        { params: Promise.resolve({ provider: "payos" }) }
      );
      expect(res.status).toBe(503);
      const json = await res.json();
      expect(json.success).toBe(false);
      expect(json.paymentsEnabled).toBe(false);
      expect(json.code).toBe("PAYMENTS_DISABLED");
    }
    expect(mockStore.events).toHaveLength(0);
  });

  it("2. Handles PAID webhook on anonymized order (userId = null): zero entitlement, zero crash, status NEEDS_REVIEW (paidAt=null), writes AuditLog", async () => {
    const orderCode = BigInt(1000009999);
    const created = await mockStore.prismaMock.paymentOrder.create({
      data: {
        userId: null,
        planId: "monthly",
        amountVnd: 99_000,
        currency: "VND",
        durationDaysSnapshot: 30,
        isLifetimeSnapshot: false,
        streakFreezesSnapshot: 1,
        unlockItemsSnapshot: [],
        status: "PENDING",
        provider: "PAYOS",
        providerOrderCode: orderCode,
        providerPaymentLinkId: "link_anon_9999",
        transferSyntax: "XP1000009999",
        checkoutUrl: "https://pay.payos.vn/web/anon",
        qrCodeData: "qr",
        idempotencyKey: "11111111-1111-4111-8111-111111111111",
        expiresAt: new Date(Date.now() + 900_000),
        paidAt: null,
        cancelledAt: null,
        refundedAt: null,
        lastProviderSyncAt: null,
        receivedAmountVnd: null,
        failureReason: null,
        notes: null,
      },
    });

    currentMockProvider.setMockOrderState(orderCode, {
      status: "PAID",
      amountVnd: 99_000,
      paidAmountVnd: 99_000,
      paidAt: new Date(),
      providerEventId: "1000009999:ANON_TX_1",
    });

    const signedBody = signMockPayosWebhook(
      {
        orderCode: Number(orderCode),
        amount: 99_000,
        description: "XP1000009999",
        accountNumber: "0386766688",
        reference: "ANON_TX_1",
        transactionDateTime: "2026-12-21 19:00:00",
        currency: "VND",
        paymentLinkId: "link_anon_9999",
        code: "00",
        desc: "success",
      },
      TEST_CHECKSUM
    );

    const res = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: signedBody,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.outcome).toBe("NEEDS_REVIEW");

    const updatedOrder = mockStore.orders.find((o) => o.id === created.id)!;
    expect(updatedOrder.status).toBe("NEEDS_REVIEW");
    expect(updatedOrder.paidAt).toBeNull();
    expect(updatedOrder.receivedAmountVnd).toBe(99_000);

    expect(mockStore.entitlements).toHaveLength(0);
    expect(mockStore.events[0]?.processingStatus).toBe("NEEDS_REVIEW");
    expect(mockStore.events[0]?.errorReason).toBe("ANONYMIZED_ACCOUNT_DELETED");

    expect(mockStore.auditLogs.length).toBeGreaterThanOrEqual(1);
    expect(mockStore.auditLogs[0]).toMatchObject({
      action: "PAYMENT_ANONYMIZED_ORDER_PAID_NEEDS_REVIEW",
      targetType: "PaymentOrder",
      targetId: created.id,
    });
  });
});
