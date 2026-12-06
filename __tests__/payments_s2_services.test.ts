import { describe, expect, it } from "vitest";
import {
  isEntitlementActive,
  isPremium,
  getEntitlement,
  grantEntitlement,
} from "../features/payments/services/entitlementService";
import {
  createOrder,
  applyVerifiedPayment,
  expireOrders,
} from "../features/payments/services/orderService";
import {
  maskAccountNumber,
  redactSensitivePayload,
} from "../features/payments/services/redaction";
import {
  EntitlementRecord,
  PaymentDomainError,
  PaymentEventRecord,
  PaymentOrderRecord,
  PaymentProviderType,
  PlanCatalogRecord,
} from "../features/payments/types";

/**
 * In-memory PostgreSQL-like transactional test harness enforcing Prisma constraints:
 * - @@unique([userId, idempotencyKey])
 * - @unique(providerOrderCode)
 * - @@unique([provider, providerEventId])
 * - @unique(orderId) & @unique(legacyOrderId) on SubscriptionEntitlement
 * - Atomic conditional updateMany(where: { id, status: "PENDING" })
 * - Async yields during concurrent operations to expose race conditions if lock-unsafe
 */
function createStatefulPaymentHarness() {
  let idSeq = 1;
  const nextId = (prefix: string) => `${prefix}_${idSeq++}`;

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

  const profiles = new Map<
    string,
    {
      id: string;
      isPremium: boolean;
      premiumTier: string | null;
      premiumStartedAt: Date | null;
      premiumExpiresAt: Date | null;
      streakFreezes: number;
    }
  >([
    [
      "usr_alice",
      {
        id: "usr_alice",
        isPremium: false,
        premiumTier: null,
        premiumStartedAt: null,
        premiumExpiresAt: null,
        streakFreezes: 0,
      },
    ],
    [
      "usr_bob",
      {
        id: "usr_bob",
        isPremium: false,
        premiumTier: null,
        premiumStartedAt: null,
        premiumExpiresAt: null,
        streakFreezes: 2,
      },
    ],
  ]);

  const orders: PaymentOrderRecord[] = [];
  const events: PaymentEventRecord[] = [];
  const entitlements: EntitlementRecord[] = [];
  const purchaseLogs: Array<{ id: string; userId: string; itemId: string; cost: number; isEquipped: boolean }> = [];

  const p2002Error = (target: string) => {
    const err = new Error(`Unique constraint failed on the fields: (${target})`) as Error & {
      code?: string;
    };
    err.code = "P2002";
    return err;
  };

  function buildClient(state?: {
    orders: PaymentOrderRecord[];
    events: PaymentEventRecord[];
    entitlements: EntitlementRecord[];
    profiles: typeof profiles;
    purchaseLogs: typeof purchaseLogs;
  }) {
    const oList = state?.orders ?? orders;
    const eList = state?.events ?? events;
    const entList = state?.entitlements ?? entitlements;
    const pMap = state?.profiles ?? profiles;
    const logs = state?.purchaseLogs ?? purchaseLogs;

    const client = {
      planCatalog: {
        findUnique: async ({ where }: { where: { id: string } }) => plans.get(where.id) ?? null,
      },
      profile: {
        findUnique: async ({ where }: { where: { id: string } }) => pMap.get(where.id) ?? null,
        update: async ({
          where,
          data,
        }: {
          where: { id: string };
          data: {
            isPremium?: boolean;
            premiumTier?: string | null;
            premiumStartedAt?: Date | null;
            premiumExpiresAt?: Date | null;
            streakFreezes?: number | { increment: number };
          };
        }) => {
          const existing = pMap.get(where.id);
          if (!existing) throw new Error("Profile not found");
          const nextFreezes =
            typeof data.streakFreezes === "object" && data.streakFreezes !== null
              ? existing.streakFreezes + data.streakFreezes.increment
              : data.streakFreezes ?? existing.streakFreezes;
          const updated = {
            ...existing,
            isPremium: data.isPremium ?? existing.isPremium,
            premiumTier: data.premiumTier !== undefined ? data.premiumTier : existing.premiumTier,
            premiumStartedAt:
              data.premiumStartedAt !== undefined ? data.premiumStartedAt : existing.premiumStartedAt,
            premiumExpiresAt:
              data.premiumExpiresAt !== undefined ? data.premiumExpiresAt : existing.premiumExpiresAt,
            streakFreezes: nextFreezes,
          };
          pMap.set(where.id, updated);
          return updated;
        },
      },
      purchaseLog: {
        findFirst: async ({ where }: { where: { userId: string; itemId: string } }) =>
          logs.find((l) => l.userId === where.userId && l.itemId === where.itemId) ?? null,
        create: async ({
          data,
        }: {
          data: { userId: string; itemId: string; cost: number; isEquipped: boolean };
        }) => {
          const row = { id: nextId("plog"), ...data };
          logs.push(row);
          return row;
        },
      },
      paymentOrder: {
        findUnique: async ({
          where,
        }: {
          where: { id?: string; providerOrderCode?: bigint; userId_idempotencyKey?: { userId: string; idempotencyKey: string } };
        }) => {
          if (where.id) return oList.find((o) => o.id === where.id) ?? null;
          if (where.providerOrderCode !== undefined) {
            return oList.find((o) => o.providerOrderCode === where.providerOrderCode) ?? null;
          }
          if (where.userId_idempotencyKey) {
            return (
              oList.find(
                (o) =>
                  o.userId === where.userId_idempotencyKey!.userId &&
                  o.idempotencyKey === where.userId_idempotencyKey!.idempotencyKey
              ) ?? null
            );
          }
          return null;
        },
        findFirst: async ({
          where,
          orderBy,
        }: {
          where: { userId?: string; planId?: string; status?: string; expiresAt?: { gt: Date } };
          orderBy?: { createdAt: "desc" | "asc" };
        }) => {
          let filtered = oList.filter((o) => {
            if (where.userId && o.userId !== where.userId) return false;
            if (where.planId && o.planId !== where.planId) return false;
            if (where.status && o.status !== where.status) return false;
            if (where.expiresAt?.gt && o.expiresAt.getTime() <= where.expiresAt.gt.getTime()) {
              return false;
            }
            return true;
          });
          if (orderBy?.createdAt === "desc") {
            filtered = [...filtered].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
          }
          return filtered[0] ?? null;
        },
        findMany: async ({
          where,
          take,
        }: {
          where: { status?: string; expiresAt?: { lte: Date } };
          take?: number;
        }) => {
          const filtered = oList.filter((o) => {
            if (where.status && o.status !== where.status) return false;
            if (where.expiresAt?.lte && o.expiresAt.getTime() > where.expiresAt.lte.getTime()) {
              return false;
            }
            return true;
          });
          return typeof take === "number" ? filtered.slice(0, take) : filtered;
        },
        count: async ({
          where,
        }: {
          where: { userId?: string; status?: string; expiresAt?: { gt: Date } };
        }) =>
          oList.filter((o) => {
            if (where.userId && o.userId !== where.userId) return false;
            if (where.status && o.status !== where.status) return false;
            if (where.expiresAt?.gt && o.expiresAt.getTime() <= where.expiresAt.gt.getTime()) {
              return false;
            }
            return true;
          }).length,
        create: async ({ data }: { data: Omit<PaymentOrderRecord, "id" | "createdAt" | "updatedAt"> }) => {
          await Promise.resolve();
          if (oList.some((o) => o.providerOrderCode === data.providerOrderCode)) {
            throw p2002Error("provider_order_code");
          }
          if (
            oList.some((o) => o.userId === data.userId && o.idempotencyKey === data.idempotencyKey)
          ) {
            throw p2002Error("user_id, idempotency_key");
          }
          const now = new Date();
          const row: PaymentOrderRecord = {
            ...data,
            id: nextId("ord"),
            createdAt: now,
            updatedAt: now,
          };
          oList.push(row);
          return row;
        },
        update: async ({
          where,
          data,
        }: {
          where: { id: string };
          data: Partial<PaymentOrderRecord>;
        }) => {
          const idx = oList.findIndex((o) => o.id === where.id);
          if (idx === -1) throw new Error("Order not found");
          const updated: PaymentOrderRecord = {
            ...oList[idx],
            ...data,
            updatedAt: new Date(),
          };
          oList[idx] = updated;
          return updated;
        },
        updateMany: async ({
          where,
          data,
        }: {
          where: { id: string; status?: string };
          data: Partial<PaymentOrderRecord>;
        }) => {
          await Promise.resolve(); // Force async yield to verify conditional update safety
          let count = 0;
          for (let i = 0; i < oList.length; i += 1) {
            const row = oList[i];
            if (row.id !== where.id) continue;
            if (where.status && row.status !== where.status) continue;
            oList[i] = { ...row, ...data, updatedAt: new Date() };
            count += 1;
          }
          return { count };
        },
      },
      paymentEvent: {
        findUnique: async ({
          where,
        }: {
          where: {
            id?: string;
            provider_providerEventId?: {
              provider: PaymentProviderType;
              providerEventId: string;
            };
          };
        }) => {
          if (where.id) return eList.find((e) => e.id === where.id) ?? null;
          if (where.provider_providerEventId) {
            return (
              eList.find(
                (e) =>
                  e.provider === where.provider_providerEventId!.provider &&
                  e.providerEventId === where.provider_providerEventId!.providerEventId
              ) ?? null
            );
          }
          return null;
        },
        create: async ({ data }: { data: Omit<PaymentEventRecord, "id" | "receivedAt"> }) => {
          await Promise.resolve();
          if (
            eList.some(
              (ev) =>
                ev.provider === data.provider && ev.providerEventId === data.providerEventId
            )
          ) {
            throw p2002Error("provider, provider_event_id");
          }
          const row: PaymentEventRecord = {
            ...data,
            id: nextId("evt"),
            receivedAt: new Date(),
          };
          eList.push(row);
          return row;
        },
        update: async ({
          where,
          data,
        }: {
          where: { id: string };
          data: Partial<PaymentEventRecord>;
        }) => {
          const idx = eList.findIndex((e) => e.id === where.id);
          if (idx === -1) throw new Error("Event not found");
          const updated: PaymentEventRecord = { ...eList[idx], ...data };
          eList[idx] = updated;
          return updated;
        },
        updateMany: async ({
          where,
          data,
        }: {
          where: { id: string; processingStatus?: string };
          data: Partial<PaymentEventRecord>;
        }) => {
          let count = 0;
          for (let i = 0; i < eList.length; i += 1) {
            const ev = eList[i];
            if (ev.id !== where.id) continue;
            if (where.processingStatus && ev.processingStatus !== where.processingStatus) {
              continue;
            }
            eList[i] = { ...ev, ...data };
            count += 1;
          }
          return { count };
        },
      },
      subscriptionEntitlement: {
        findMany: async ({
          where,
        }: {
          where: { userId: string; status?: string; isLifetime?: boolean };
        }) =>
          entList.filter((e) => {
            if (e.userId !== where.userId) return false;
            if (where.status && e.status !== where.status) return false;
            if (where.isLifetime !== undefined && e.isLifetime !== where.isLifetime) return false;
            return true;
          }),
        findUnique: async ({
          where,
        }: {
          where: { orderId?: string; legacyOrderId?: string };
        }) => {
          if (where.orderId) return entList.find((e) => e.orderId === where.orderId) ?? null;
          if (where.legacyOrderId) {
            return entList.find((e) => e.legacyOrderId === where.legacyOrderId) ?? null;
          }
          return null;
        },
        create: async ({
          data,
        }: {
          data: Omit<EntitlementRecord, "id" | "createdAt" | "updatedAt">;
        }) => {
          await Promise.resolve();
          if (data.orderId && entList.some((e) => e.orderId === data.orderId)) {
            throw p2002Error("order_id");
          }
          if (
            data.legacyOrderId &&
            entList.some((e) => e.legacyOrderId === data.legacyOrderId)
          ) {
            throw p2002Error("legacy_order_id");
          }
          const now = new Date();
          const row: EntitlementRecord = {
            ...data,
            id: nextId("ent"),
            createdAt: now,
            updatedAt: now,
          };
          entList.push(row);
          return row;
        },
        updateMany: async ({
          where,
          data,
        }: {
          where: { userId: string; status?: string; isLifetime?: boolean };
          data: Partial<EntitlementRecord>;
        }) => {
          let count = 0;
          for (let i = 0; i < entList.length; i += 1) {
            const row = entList[i];
            if (row.userId !== where.userId) continue;
            if (where.status && row.status !== where.status) continue;
            if (where.isLifetime !== undefined && row.isLifetime !== where.isLifetime) continue;
            entList[i] = { ...row, ...data, updatedAt: new Date() };
            count += 1;
          }
          return { count };
        },
      },
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>): Promise<T> => {
        // Snapshot for atomic rollback semantics on throw
        const snapOrders = orders.map((o) => ({ ...o }));
        const snapEvents = events.map((e) => ({ ...e }));
        const snapEnts = entitlements.map((e) => ({ ...e }));
        const snapLogs = purchaseLogs.map((l) => ({ ...l }));
        const snapProfiles = new Map(
          Array.from(profiles.entries()).map(([k, v]) => [k, { ...v }])
        );
        try {
          return await fn(client);
        } catch (err) {
          orders.splice(0, orders.length, ...snapOrders);
          events.splice(0, events.length, ...snapEvents);
          entitlements.splice(0, entitlements.length, ...snapEnts);
          purchaseLogs.splice(0, purchaseLogs.length, ...snapLogs);
          profiles.clear();
          for (const [k, v] of snapProfiles.entries()) profiles.set(k, v);
          throw err;
        }
      },
    };
    return client;
  }

  return {
    db: buildClient(),
    orders,
    events,
    entitlements,
    profiles,
    purchaseLogs,
  };
}

describe("Payments V2 S2 — Pure Domain Services & Concurrency Safety", () => {
  it("evaluates isEntitlementActive and isPremium strictly at read-time UTC without cron", () => {
    const t0 = new Date("2026-12-07T00:00:00.000Z");
    const activeTimed: Pick<EntitlementRecord, "status" | "isLifetime" | "endsAt"> = {
      status: "ACTIVE",
      isLifetime: false,
      endsAt: new Date("2026-12-07T00:00:01.000Z"),
    };
    const exactBoundary = new Date("2026-12-07T00:00:01.000Z");
    const lifetimeEnt: Pick<EntitlementRecord, "status" | "isLifetime" | "endsAt"> = {
      status: "ACTIVE",
      isLifetime: true,
      endsAt: null,
    };
    const revokedLifetime: Pick<EntitlementRecord, "status" | "isLifetime" | "endsAt"> = {
      status: "REVOKED",
      isLifetime: true,
      endsAt: null,
    };

    expect(isEntitlementActive(activeTimed, t0)).toBe(true);
    expect(isEntitlementActive(activeTimed, exactBoundary)).toBe(false);
    expect(isPremium([activeTimed], t0)).toBe(true);
    expect(isPremium([activeTimed], exactBoundary)).toBe(false);
    expect(isPremium([lifetimeEnt], new Date("2099-01-01T00:00:00.000Z"))).toBe(true);
    expect(isPremium([revokedLifetime], t0)).toBe(false);
  });

  it("redacts secrets, tokens, signatures, DB URLs, and full bank account numbers", () => {
    expect(maskAccountNumber("0386766688")).toBe("******6688");
    expect(maskAccountNumber("123")).toBe("***");
    const sanitized = redactSensitivePayload({
      orderCode: 123456,
      accountNumber: "0386766688",
      signature: "deadbeef12345678",
      nested: {
        checksumKey: "secret_key_val",
        apiKey: "payos_api_secret",
        db: "postgresql://admin:pass123@db.example.com/prod",
      },
    }) as Record<string, unknown>;

    expect(sanitized.orderCode).toBe(123456);
    expect(sanitized.accountNumber).toBe("******6688");
    expect(sanitized.signature).toBe("[REDACTED]");
    const nested = sanitized.nested as Record<string, unknown>;
    expect(nested.checksumKey).toBe("[REDACTED]");
    expect(nested.apiKey).toBe("[REDACTED]");
    expect(String(nested.db)).not.toContain("pass123");
  });

  it("enforces server catalog prices, rejects retired lifetime plan, and reuses active/idempotent orders", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T01:00:00.000Z");

    // 1. Rejects retired lifetime plan on new purchase (Q2)
    await expect(
      createOrder(
        {
          userId: "usr_alice",
          planId: "lifetime",
          idempotencyKey: "11111111-1111-4111-8111-111111111111",
          now: t0,
        },
        { db: h.db as never }
      )
    ).rejects.toMatchObject({ code: "PLAN_INACTIVE" });

    // 2. Creates yearly order with exact 828000 VND & 15m TTL
    const r1 = await createOrder(
      {
        userId: "usr_alice",
        planId: "yearly",
        idempotencyKey: "22222222-2222-4222-8222-222222222222",
        now: t0,
      },
      { db: h.db as never }
    );
    expect(r1.created).toBe(true);
    expect(r1.order.amountVnd).toBe(828_000);
    expect(r1.order.durationDaysSnapshot).toBe(456);
    expect(r1.order.expiresAt.getTime() - t0.getTime()).toBe(15 * 60 * 1000);

    // 3. Reuses by idempotencyKey
    const r2 = await createOrder(
      {
        userId: "usr_alice",
        planId: "yearly",
        idempotencyKey: "22222222-2222-4222-8222-222222222222",
        now: new Date(t0.getTime() + 5_000),
      },
      { db: h.db as never }
    );
    expect(r2.created).toBe(false);
    expect(r2.reusedBy).toBe("idempotency_key");
    expect(r2.order.id).toBe(r1.order.id);

    // 4. Reuses active PENDING order for same plan with different idempotencyKey
    const r3 = await createOrder(
      {
        userId: "usr_alice",
        planId: "yearly",
        idempotencyKey: "33333333-3333-4333-8333-333333333333",
        now: new Date(t0.getTime() + 10_000),
      },
      { db: h.db as never }
    );
    expect(r3.created).toBe(false);
    expect(r3.reusedBy).toBe("active_pending_order");
    expect(r3.order.id).toBe(r1.order.id);

    // 5. Allows second PENDING for different plan (monthly), blocks third concurrent PENDING (>2)
    const rMonthly = await createOrder(
      {
        userId: "usr_alice",
        planId: "monthly",
        idempotencyKey: "44444444-4444-4444-8444-444444444444",
        now: new Date(t0.getTime() + 10_000),
      },
      { db: h.db as never }
    );
    expect(rMonthly.created).toBe(true);
    expect(rMonthly.order.amountVnd).toBe(99_000);

    // Force simulate hitting concurrency limit by canceling nothing and making monthly look near expiry (<60s) won't work unless new plan — test explicit limit when 2 PENDING already exist
    h.orders[0].planId = "legacy_custom";
    await expect(
      createOrder(
        {
          userId: "usr_alice",
          planId: "yearly",
          idempotencyKey: "55555555-5555-4555-8555-555555555555",
          now: new Date(t0.getTime() + 10_000),
        },
        { db: h.db as never }
      )
    ).rejects.toMatchObject({ code: "TOO_MANY_PENDING_ORDERS" });
  });

  it("blocks creating orders when user holds active LIFETIME entitlement", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T02:00:00.000Z");

    await grantEntitlement(
      {
        userId: "usr_bob",
        planId: "lifetime",
        legacyOrderId: "legacy_ord_1",
        durationDays: null,
        isLifetime: true,
        streakFreezesGift: 99,
        unlockItems: ["premium_owl", "golden_badge"],
        source: "LEGACY_BACKFILL",
        now: t0,
      },
      h.db as never
    );

    const summary = await getEntitlement("usr_bob", { now: t0, db: h.db as never });
    expect(summary.isPremium).toBe(true);
    expect(summary.isLifetime).toBe(true);

    await expect(
      createOrder(
        {
          userId: "usr_bob",
          planId: "monthly",
          idempotencyKey: "66666666-6666-4666-8666-666666666666",
          now: t0,
        },
        { db: h.db as never }
      )
    ).rejects.toThrowError(PaymentDomainError);
  });

  it("applies verified payment idempotently, grants stacked entitlements + gifts once, and routes edge mismatches to NEEDS_REVIEW", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T03:00:00.000Z");

    const { order: ord1 } = await createOrder(
      {
        userId: "usr_alice",
        planId: "monthly",
        idempotencyKey: "aaaa1111-1111-4111-8111-111111111111",
        now: t0,
      },
      { db: h.db as never }
    );

    // Pay exact 99000 -> PAID
    const res1 = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_exact_1",
        providerOrderCode: ord1.providerOrderCode,
        amountVnd: 99_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: { accountNumber: "0386766688", signature: "secret_sig" },
        now: new Date(t0.getTime() + 60_000),
      },
      { db: h.db as never }
    );
    expect(res1.outcome).toBe("PAID");
    expect(h.profiles.get("usr_alice")?.streakFreezes).toBe(1);
    expect(h.events[0]?.maskedPayload).toMatchObject({
      accountNumber: "******6688",
      signature: "[REDACTED]",
    });

    // Replay same eventId -> DUPLICATE_IGNORED
    const replay = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_exact_1",
        providerOrderCode: ord1.providerOrderCode,
        amountVnd: 99_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: {},
        now: new Date(t0.getTime() + 120_000),
      },
      { db: h.db as never }
    );
    expect(replay.outcome).toBe("DUPLICATE_IGNORED");
    expect(h.entitlements).toHaveLength(1);

    // Paid twice on already PAID order with NEW reference -> NEEDS_REVIEW, preserves PAID, zero double grant!
    const paidTwice = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_second_transfer_same_order",
        providerOrderCode: ord1.providerOrderCode,
        amountVnd: 99_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: {},
        now: new Date(t0.getTime() + 180_000),
      },
      { db: h.db as never }
    );
    expect(paidTwice.outcome).toBe("NEEDS_REVIEW");
    expect(paidTwice.reason).toBe("DUPLICATE_PAYMENT_ON_PAID_ORDER");
    expect(h.entitlements).toHaveLength(1);
    expect(h.profiles.get("usr_alice")?.streakFreezes).toBe(1);

    // Renewal with yearly plan stacks onto existing endsAt!
    const tRenew = new Date(t0.getTime() + 240_000);
    const { order: ord2 } = await createOrder(
      {
        userId: "usr_alice",
        planId: "yearly",
        idempotencyKey: "bbbb2222-2222-4222-8222-222222222222",
        now: tRenew,
      },
      { db: h.db as never }
    );
    const res2 = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_exact_2",
        providerOrderCode: ord2.providerOrderCode,
        amountVnd: 828_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: {},
        now: tRenew,
      },
      { db: h.db as never }
    );
    expect(res2.outcome).toBe("PAID");
    expect(h.profiles.get("usr_alice")?.streakFreezes).toBe(4); // 1 + 3
    expect(h.purchaseLogs.some((l) => l.userId === "usr_alice" && l.itemId === "premium_owl")).toBe(
      true
    );

    const summary = await getEntitlement("usr_alice", { now: tRenew, db: h.db as never });
    // Cumulative: ~30 days (minus 3 mins elapsed) + 456 days = ~486 days total from now
    expect(summary.isPremium).toBe(true);
    expect(summary.endsAt!.getTime()).toBeGreaterThan(
      tRenew.getTime() + 485 * 24 * 60 * 60 * 1000
    );

    // Underpaid order -> NEEDS_REVIEW (no entitlement)
    const { order: ordUnder } = await createOrder(
      {
        userId: "usr_bob",
        planId: "monthly",
        idempotencyKey: "cccc3333-3333-4333-8333-333333333333",
        now: tRenew,
      },
      { db: h.db as never }
    );
    const underRes = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_underpaid",
        providerOrderCode: ordUnder.providerOrderCode,
        amountVnd: 50_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: {},
        now: tRenew,
      },
      { db: h.db as never }
    );
    expect(underRes.outcome).toBe("NEEDS_REVIEW");
    expect(underRes.reason).toBe("UNDERPAID");
    expect((await getEntitlement("usr_bob", { now: tRenew, db: h.db as never })).isPremium).toBe(false);
  });

  it("serializes parallel webhook calls on the same PENDING order with exactly one activation", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T04:00:00.000Z");

    const { order } = await createOrder(
      {
        userId: "usr_alice",
        planId: "yearly",
        idempotencyKey: "dddd4444-4444-4444-8444-444444444444",
        now: t0,
      },
      { db: h.db as never }
    );

    // Two distinct webhooks firing at the exact same instant + two identical retries
    const results = await Promise.all([
      applyVerifiedPayment(
        {
          provider: "PAYOS",
          providerEventId: "evt_race_A",
          providerOrderCode: order.providerOrderCode,
          amountVnd: 828_000,
          isIncomingCredit: true,
          receiverAccountMatches: true,
          rawPayload: {},
          now: t0,
        },
        { db: h.db as never }
      ),
      applyVerifiedPayment(
        {
          provider: "PAYOS",
          providerEventId: "evt_race_B",
          providerOrderCode: order.providerOrderCode,
          amountVnd: 828_000,
          isIncomingCredit: true,
          receiverAccountMatches: true,
          rawPayload: {},
          now: t0,
        },
        { db: h.db as never }
      ),
      applyVerifiedPayment(
        {
          provider: "PAYOS",
          providerEventId: "evt_race_A",
          providerOrderCode: order.providerOrderCode,
          amountVnd: 828_000,
          isIncomingCredit: true,
          receiverAccountMatches: true,
          rawPayload: {},
          now: t0,
        },
        { db: h.db as never }
      ),
    ]);

    const paidCount = results.filter((r) => r.outcome === "PAID").length;
    expect(paidCount).toBe(1);
    expect(h.entitlements).toHaveLength(1);
    expect(h.profiles.get("usr_alice")?.streakFreezes).toBe(3);
  });

  it("expires overdue PENDING orders idempotently and routes late payments to NEEDS_REVIEW", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T05:00:00.000Z");

    const { order } = await createOrder(
      {
        userId: "usr_bob",
        planId: "monthly",
        idempotencyKey: "eeee5555-5555-4555-8555-555555555555",
        now: t0,
      },
      { db: h.db as never }
    );

    const tExpired = new Date(t0.getTime() + 16 * 60 * 1000);
    const exp1 = await expireOrders({ now: tExpired }, { db: h.db as never });
    expect(exp1.expiredOrderIds).toEqual([order.id]);

    // Second run is idempotent
    const exp2 = await expireOrders({ now: tExpired }, { db: h.db as never });
    expect(exp2.expiredOrderIds).toEqual([]);

    // Late webhook arrives -> NEEDS_REVIEW (not auto-activated)
    const latePay = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_late_after_expiry",
        providerOrderCode: order.providerOrderCode,
        amountVnd: 99_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: {},
        now: tExpired,
      },
      { db: h.db as never }
    );
    expect(latePay.outcome).toBe("NEEDS_REVIEW");
    expect(latePay.reason).toBe("PAID_AFTER_EXPIRY");
    expect((await getEntitlement("usr_bob", { now: tExpired, db: h.db as never })).isPremium).toBe(false);
  });

  it("handles transient provider verify failures (503) cleanly so subsequent retry with same eventId succeeds", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T06:00:00.000Z");

    const { order } = await createOrder(
      {
        userId: "usr_alice",
        planId: "monthly",
        idempotencyKey: "ffff6666-6666-4666-8666-666666666666",
        now: t0,
      },
      { db: h.db as never }
    );

    // First attempt: provider verification fails transiently
    await expect(
      applyVerifiedPayment(
        {
          provider: "PAYOS",
          providerEventId: "evt_retry_after_503",
          providerOrderCode: order.providerOrderCode,
          amountVnd: 99_000,
          isIncomingCredit: true,
          receiverAccountMatches: true,
          rawPayload: {},
          now: t0,
        },
        {
          db: h.db as never,
          confirmWithProviderStatus: async () => {
            throw new Error("PayOS 504 timeout");
          },
        }
      )
    ).rejects.toMatchObject({ code: "PROVIDER_UNAVAILABLE", statusHint: 503 });

    expect(h.events[0]?.processingStatus).toBe("ERROR");
    expect((await getEntitlement("usr_alice", { now: t0, db: h.db as never })).isPremium).toBe(false);

    // Retry with SAME providerEventId succeeds once provider recovers
    const retryRes = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_retry_after_503",
        providerOrderCode: order.providerOrderCode,
        amountVnd: 99_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: {},
        now: new Date(t0.getTime() + 15_000),
      },
      {
        db: h.db as never,
        confirmWithProviderStatus: async () => ({
          confirmedPaid: true,
          paidAmountVnd: 99_000,
          providerStatus: "PAID",
        }),
      }
    );
    expect(retryRes.outcome).toBe("PAID");
    expect(h.entitlements).toHaveLength(1);
    expect(h.events[0]?.processingStatus).toBe("PROCESSED");
  });

  it("serializes concurrent createOrder calls with identical idempotencyKey and catches overpaid/cancelled/unmatched transfers", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T07:00:00.000Z");

    const [c1, c2] = await Promise.all([
      createOrder(
        {
          userId: "usr_alice",
          planId: "monthly",
          idempotencyKey: "12341234-1234-4234-8234-123412341234",
          now: t0,
        },
        { db: h.db as never }
      ),
      createOrder(
        {
          userId: "usr_alice",
          planId: "monthly",
          idempotencyKey: "12341234-1234-4234-8234-123412341234",
          now: t0,
        },
        { db: h.db as never }
      ),
    ]);

    expect(c1.order.id).toBe(c2.order.id);
    expect([c1.created, c2.created].filter(Boolean)).toHaveLength(1);
    expect(h.orders).toHaveLength(1);

    // Overpaid -> NEEDS_REVIEW
    const overRes = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_overpaid",
        providerOrderCode: c1.order.providerOrderCode,
        amountVnd: 150_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: {},
        now: t0,
      },
      { db: h.db as never }
    );
    expect(overRes.outcome).toBe("NEEDS_REVIEW");
    expect(overRes.reason).toBe("OVERPAID");

    // Unmatched orderCode (wrong transfer content) -> NEEDS_REVIEW
    const unmatched = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_unmatched",
        providerOrderCode: BigInt(9999999999),
        amountVnd: 99_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: { description: "CHUYEN KHOAN HOC PHI" },
        now: t0,
      },
      { db: h.db as never }
    );
    expect(unmatched.outcome).toBe("NEEDS_REVIEW");
    expect(unmatched.reason).toBe("ORDER_NOT_FOUND");
    expect(unmatched.orderId).toBeNull();

    // Wrong currency / non-incoming / receiver mismatch
    const { order: ordBob } = await createOrder(
      {
        userId: "usr_bob",
        planId: "monthly",
        idempotencyKey: "23452345-2345-4345-8345-234523452345",
        now: t0,
      },
      { db: h.db as never }
    );

    const outgoing = await applyVerifiedPayment(
      {
        provider: "SEPAY",
        providerEventId: "evt_out",
        providerOrderCode: ordBob.providerOrderCode,
        amountVnd: 99_000,
        isIncomingCredit: false,
        receiverAccountMatches: true,
        rawPayload: {},
        now: t0,
      },
      { db: h.db as never }
    );
    expect(outgoing.outcome).toBe("IGNORED");

    const badReceiver = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_bad_acc",
        providerOrderCode: ordBob.providerOrderCode,
        amountVnd: 99_000,
        isIncomingCredit: true,
        receiverAccountMatches: false,
        rawPayload: {},
        now: t0,
      },
      { db: h.db as never }
    );
    expect(badReceiver.outcome).toBe("NEEDS_REVIEW");
    expect(badReceiver.reason).toBe("RECEIVER_ACCOUNT_MISMATCH");
  });

  it("G1 & G2: marks order FAILED with redacted failureReason on provider error and stops reusing PENDING orders with <60s left", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T08:00:00.000Z");

    // G1: Provider link initialization throws with raw DB connection string / API key
    await expect(
      createOrder(
        {
          userId: "usr_alice",
          planId: "monthly",
          idempotencyKey: "g1111111-1111-4111-8111-111111111111",
          now: t0,
        },
        {
          db: h.db as never,
          initializeProviderLink: async () => {
            throw new Error(
              "Upstream error postgresql://user:secret_pass@neon.tech/prod"
            );
          },
        }
      )
    ).rejects.toMatchObject({ code: "PROVIDER_INIT_FAILED", statusHint: 502 });

    expect(h.orders[0]?.status).toBe("FAILED");
    expect(h.orders[0]?.failureReason).not.toContain("secret_pass");
    expect(h.orders[0]?.failureReason).toContain("[REDACTED]");

    // G2: Create valid order at t0 (expires t0 + 15m), then retry at t0 + 14m20s (<60s left)
    const first = await createOrder(
      {
        userId: "usr_bob",
        planId: "monthly",
        idempotencyKey: "g2111111-1111-4111-8111-111111111111",
        now: t0,
      },
      { db: h.db as never }
    );
    expect(first.created).toBe(true);

    const nearExpiry = new Date(t0.getTime() + 14 * 60 * 1000 + 20 * 1000);
    const second = await createOrder(
      {
        userId: "usr_bob",
        planId: "monthly",
        idempotencyKey: "g2222222-2222-4222-8222-222222222222",
        now: nearExpiry,
      },
      { db: h.db as never }
    );
    expect(second.created).toBe(true);
    expect(second.reusedBy).toBeNull();
    expect(second.order.id).not.toBe(first.order.id);
  });

  it("G3: expireOrders reconciles gateway-PAID orders instead of closing them and tolerates cancel network errors", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T09:00:00.000Z");

    const { order: paidInTime } = await createOrder(
      {
        userId: "usr_alice",
        planId: "monthly",
        idempotencyKey: "g3111111-1111-4111-8111-111111111111",
        now: t0,
      },
      { db: h.db as never }
    );
    const { order: paidLate } = await createOrder(
      {
        userId: "usr_bob",
        planId: "monthly",
        idempotencyKey: "g3222222-2222-4222-8222-222222222222",
        now: t0,
      },
      { db: h.db as never }
    );
    const { order: unpaid } = await createOrder(
      {
        userId: "usr_alice",
        planId: "yearly",
        idempotencyKey: "g3333333-3333-4333-8333-333333333333",
        now: t0,
      },
      { db: h.db as never }
    );

    const tSweep = new Date(t0.getTime() + 16 * 60 * 1000);
    const res = await expireOrders(
      { now: tSweep },
      {
        db: h.db as never,
        inspectProviderBeforeExpire: async (ord) => {
          if (ord.id === paidInTime.id) {
            return {
              status: "PAID",
              paidAmountVnd: 99_000,
              paidAt: new Date(t0.getTime() + 5 * 60 * 1000),
              providerEventId: "evt_reconcile_in_time",
            };
          }
          if (ord.id === paidLate.id) {
            return {
              status: "PAID",
              paidAmountVnd: 99_000,
              paidAt: new Date(t0.getTime() + 15 * 60 * 1000 + 5_000),
              providerEventId: "evt_reconcile_late",
            };
          }
          return { status: "EXPIRED" };
        },
        cancelProviderOrder: async () => {
          throw new Error("Transient cancel failure should not block DB expiration");
        },
      }
    );

    expect(res.scannedCount).toBe(3);
    expect(res.reconciledPaidOrderIds).toEqual([paidInTime.id]);
    expect(res.needsReviewOrderIds).toEqual([paidLate.id]);
    expect(res.expiredOrderIds).toEqual([unpaid.id]);
    expect((await getEntitlement("usr_alice", { now: tSweep, db: h.db as never })).isPremium).toBe(
      true
    );
    expect((await getEntitlement("usr_bob", { now: tSweep, db: h.db as never })).isPremium).toBe(
      false
    );
  });

  it("G4: routes PAID_AFTER_CANCEL and CURRENCY_MISMATCH to NEEDS_REVIEW and allows exact-expiry boundary millisecond", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T10:00:00.000Z");

    const { order: cancelledOrder } = await createOrder(
      {
        userId: "usr_alice",
        planId: "monthly",
        idempotencyKey: "g4111111-1111-4111-8111-111111111111",
        now: t0,
      },
      { db: h.db as never }
    );
    cancelledOrder.status = "CANCELLED";

    const cancelPay = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_after_cancel",
        providerOrderCode: cancelledOrder.providerOrderCode,
        amountVnd: 99_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: {},
        now: t0,
      },
      { db: h.db as never }
    );
    expect(cancelPay.outcome).toBe("NEEDS_REVIEW");
    expect(cancelPay.reason).toBe("PAID_AFTER_CANCEL");

    const { order: usdOrder } = await createOrder(
      {
        userId: "usr_bob",
        planId: "monthly",
        idempotencyKey: "g4222222-2222-4222-8222-222222222222",
        now: t0,
      },
      { db: h.db as never }
    );
    const badCurrency = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_bad_currency",
        providerOrderCode: usdOrder.providerOrderCode,
        amountVnd: 99_000,
        currency: "USD",
        isIncomingCredit: true,
        receiverAccountMatches: true,
        rawPayload: {},
        now: t0,
      },
      { db: h.db as never }
    );
    expect(badCurrency.outcome).toBe("NEEDS_REVIEW");
    expect(badCurrency.reason).toBe("CURRENCY_MISMATCH");

    // Exact millisecond equality occurredAt === expiresAt stays valid (only > expiresAt is late)
    const { order: boundaryOrder } = await createOrder(
      {
        userId: "usr_alice",
        planId: "monthly",
        idempotencyKey: "g4333333-3333-4333-8333-333333333333",
        now: t0,
      },
      { db: h.db as never }
    );
    const exactRes = await applyVerifiedPayment(
      {
        provider: "PAYOS",
        providerEventId: "evt_exact_boundary_ms",
        providerOrderCode: boundaryOrder.providerOrderCode,
        amountVnd: 99_000,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        occurredAt: boundaryOrder.expiresAt,
        rawPayload: {},
        now: t0,
      },
      { db: h.db as never }
    );
    expect(exactRes.outcome).toBe("PAID");
  });

  it("G5: evaluates legacy Profile fallback expiry strictly and never revives REVOKED v2 entitlements", async () => {
    const h = createStatefulPaymentHarness();
    const t0 = new Date("2026-12-07T11:00:00.000Z");

    // Expired legacy profile must return false
    h.profiles.set("usr_legacy_expired", {
      id: "usr_legacy_expired",
      isPremium: true,
      premiumTier: "monthly",
      premiumStartedAt: new Date("2026-10-01T00:00:00.000Z"),
      premiumExpiresAt: new Date("2026-11-01T00:00:00.000Z"),
      streakFreezes: 1,
    });
    expect(
      (await getEntitlement("usr_legacy_expired", { now: t0, db: h.db as never })).isPremium
    ).toBe(false);

    // Valid legacy profile with no v2 entitlements returns true until expiry
    h.profiles.set("usr_legacy_active", {
      id: "usr_legacy_active",
      isPremium: true,
      premiumTier: "yearly",
      premiumStartedAt: new Date("2026-11-01T00:00:00.000Z"),
      premiumExpiresAt: new Date("2027-02-01T00:00:00.000Z"),
      streakFreezes: 3,
    });
    const legacyActive = await getEntitlement("usr_legacy_active", { now: t0, db: h.db as never });
    expect(legacyActive.isPremium).toBe(true);
    expect(legacyActive.source).toBe("LEGACY_PROFILE");

    // Revoked v2 entitlement MUST NOT fall back to stale Profile.isPremium=true
    h.profiles.set("usr_revoked_v2", {
      id: "usr_revoked_v2",
      isPremium: true,
      premiumTier: "yearly",
      premiumStartedAt: t0,
      premiumExpiresAt: new Date("2028-01-01T00:00:00.000Z"),
      streakFreezes: 0,
    });
    h.entitlements.push({
      id: "ent_revoked_1",
      userId: "usr_revoked_v2",
      orderId: null,
      legacyOrderId: null,
      planId: "yearly",
      startsAt: t0,
      endsAt: new Date("2028-01-01T00:00:00.000Z"),
      isLifetime: false,
      status: "REVOKED",
      source: "PAYMENT",
      revokedAt: t0,
      revokeReason: "Refunded",
      createdAt: t0,
      updatedAt: t0,
    });
    expect(
      (await getEntitlement("usr_revoked_v2", { now: t0, db: h.db as never })).isPremium
    ).toBe(false);
  });
});
