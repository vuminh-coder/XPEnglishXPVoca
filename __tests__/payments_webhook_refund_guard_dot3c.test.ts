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

const TEST_CHECKSUM = "auto_refund_guard_3c_checksum_key_ok";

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
  const auditLogs: any[] = [];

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
    auditLogs.length = 0;
    profiles.clear();
    profiles.set("usr_guard", {
      id: "usr_guard",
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
        if (
          events.some(
            (e) => e.provider === data.provider && e.providerEventId === data.providerEventId
          )
        ) {
          throw p2002("provider_event_id");
        }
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
      findMany: async ({ where }: any) =>
        entitlements.filter((e) => (!where.userId || e.userId === where.userId)),
      findUnique: async ({ where }: any) =>
        where.orderId ? entitlements.find((e) => e.orderId === where.orderId) ?? null : null,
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
      updateMany: async ({ where, data }: any) => {
        let count = 0;
        for (let i = 0; i < entitlements.length; i += 1) {
          if (where.id && entitlements[i].id !== where.id) continue;
          entitlements[i] = { ...entitlements[i], ...data, updatedAt: new Date() };
          count += 1;
        }
        return { count };
      },
    },
    $transaction: async (fn: (tx: any) => Promise<any>) => fn(prismaMock),
  };

  return { reset, prismaMock, profiles, orders, events, entitlements, auditLogs };
});

let currentMockProvider = new MockPaymentProvider({ checksumKey: TEST_CHECKSUM });

vi.mock("../infrastructure/database/prisma", () => ({
  prisma: mockStore.prismaMock,
  withPrismaRetry: async <T>(fn: () => Promise<T>) => fn(),
}));

vi.mock("../features/payments/providers/registry", () => ({
  getPaymentProvider: () => currentMockProvider,
}));

import { applyVerifiedPayment, createOrder } from "../features/payments/services/orderService";
import { isAutoRefundWebhookEnabled } from "../infrastructure/security/paymentKillSwitch";
import { POST as webhookRoute } from "../app/api/payments/webhooks/[provider]/route";

describe("Đợt 3C Bổ sung 3 — PAYMENTS_AUTO_REFUND_WEBHOOK mặc định TẮT & Chống nhầm PAID thành Refund", () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    mockStore.reset();
    process.env = { ...origEnv };
    process.env.PAYMENTS_ENABLED = "true";
    delete process.env.PAYMENTS_AUTO_REFUND_WEBHOOK;
    currentMockProvider = new MockPaymentProvider({ checksumKey: TEST_CHECKSUM });
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  async function seedPaidOrder(suffix: string) {
    const t0 = new Date("2026-12-20T10:00:00.000Z");
    const { order } = await createOrder(
      {
        userId: "usr_guard",
        planId: "monthly",
        idempotencyKey: `11111111-1111-4111-8111-0000000000${suffix}`,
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

    await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: `${order.providerOrderCode}:INITIAL_PAID_${suffix}`,
        providerOrderCode: order.providerOrderCode,
        orderId: order.id,
        amountVnd: 99_000,
        currency: "VND",
        isIncomingCredit: true,
        receiverAccountMatches: true,
        occurredAt: t0,
        rawPayload: { ref: "initial" },
        now: t0,
      },
      { db: mockStore.prismaMock }
    );

    return mockStore.orders.find((o) => o.id === order.id)!;
  }

  it("1. Defaults PAYMENTS_AUTO_REFUND_WEBHOOK to false and routes suspected refund webhooks to NEEDS_REVIEW + AuditLog WITHOUT revoking entitlement", async () => {
    expect(isAutoRefundWebhookEnabled({})).toBe(false);
    expect(isAutoRefundWebhookEnabled({ PAYMENTS_AUTO_REFUND_WEBHOOK: "false" })).toBe(false);
    expect(isAutoRefundWebhookEnabled({ PAYMENTS_AUTO_REFUND_WEBHOOK: "true" })).toBe(true);

    const paidOrder = await seedPaidOrder("01");
    expect(mockStore.entitlements[0].status).toBe("ACTIVE");
    expect(mockStore.profiles.get("usr_guard").isPremium).toBe(true);

    const suspectedRefundBody = signMockPayosWebhook(
      {
        orderCode: Number(paidOrder.providerOrderCode),
        amount: 99_000,
        description: paidOrder.transferSyntax!,
        accountNumber: "0386766688",
        reference: "SUSPECT_RF_1",
        transactionDateTime: "2026-12-21 10:00:00",
        currency: "VND",
        paymentLinkId: paidOrder.providerPaymentLinkId!,
        code: "REFUNDED",
        desc: "Reversed",
      },
      TEST_CHECKSUM,
      { code: "REFUNDED", desc: "Reversed", success: false }
    );

    const res = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: suspectedRefundBody,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.outcome).toBe("NEEDS_REVIEW");

    // Must record PaymentEvent, move order to NEEDS_REVIEW, log AuditLog, and NEVER revoke entitlement
    expect(mockStore.orders.find((o) => o.id === paidOrder.id)?.status).toBe("NEEDS_REVIEW");
    expect(mockStore.orders.find((o) => o.id === paidOrder.id)?.refundedAt).toBeNull();
    expect(mockStore.events.some((e) => e.processingStatus === "NEEDS_REVIEW")).toBe(true);
    expect(mockStore.entitlements[0].status).toBe("ACTIVE");
    expect(mockStore.profiles.get("usr_guard").isPremium).toBe(true);
    expect(
      mockStore.auditLogs.some((a) => a.action === "PAYMENT_SUSPECTED_REFUND_WEBHOOK_REVIEW")
    ).toBe(true);
  });

  it("2. Guarantees duplicate or out-of-order PAID webhooks NEVER trigger refund/revocation or leave VALID_PAYMENT class", async () => {
    const paidOrder = await seedPaidOrder("02");
    currentMockProvider.setMockOrderState(paidOrder.providerOrderCode, {
      status: "PAID",
      paidAmountVnd: 99_000,
      paidAt: new Date(),
      providerEventId: `${paidOrder.providerOrderCode}:INITIAL_PAID_02`,
    });

    // Duplicate PAID webhook (same reference as INITIAL_PAID_02)
    const dupSameRefBody = signMockPayosWebhook(
      {
        orderCode: Number(paidOrder.providerOrderCode),
        amount: 99_000,
        description: paidOrder.transferSyntax!,
        accountNumber: "0386766688",
        reference: "INITIAL_PAID_02",
        transactionDateTime: "2026-12-21 10:05:00",
        currency: "VND",
        paymentLinkId: paidOrder.providerPaymentLinkId!,
        code: "00",
        desc: "Thành công",
      },
      TEST_CHECKSUM
    );

    const verified1 = await currentMockProvider.verifyWebhook({
      rawBody: dupSameRefBody,
      headers: {},
    });
    expect(verified1.status).toBe("VALID_PAYMENT");

    const dupRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: dupSameRefBody,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    expect(dupRes.status).toBe(200);
    expect((await dupRes.json()).outcome).toBe("DUPLICATE_IGNORED");

    // Out-of-order / retry PAID webhook with distinct reference on already-PAID order
    const retryPaidBody = signMockPayosWebhook(
      {
        orderCode: Number(paidOrder.providerOrderCode),
        amount: 99_000,
        description: paidOrder.transferSyntax!,
        accountNumber: "0386766688",
        reference: "LATE_OUT_OF_ORDER_PAID_02",
        transactionDateTime: "2026-12-21 10:06:00",
        currency: "VND",
        paymentLinkId: paidOrder.providerPaymentLinkId!,
        code: "00",
        desc: "Thành công",
      },
      TEST_CHECKSUM
    );

    const verified2 = await currentMockProvider.verifyWebhook({
      rawBody: retryPaidBody,
      headers: {},
    });
    expect(verified2.status).toBe("VALID_PAYMENT");

    const retryRes = await webhookRoute(
      new NextRequest("http://localhost:3000/api/payments/webhooks/payos", {
        method: "POST",
        body: retryPaidBody,
      }),
      { params: Promise.resolve({ provider: "payos" }) }
    );
    expect(retryRes.status).toBe(200);
    expect((await retryRes.json()).outcome).toBe("NEEDS_REVIEW");

    // Order MUST remain PAID and entitlement ACTIVE (never treated as refund)
    expect(mockStore.orders.find((o) => o.id === paidOrder.id)?.status).toBe("PAID");
    expect(mockStore.entitlements[0].status).toBe("ACTIVE");
    expect(mockStore.profiles.get("usr_guard").isPremium).toBe(true);
  });
});
