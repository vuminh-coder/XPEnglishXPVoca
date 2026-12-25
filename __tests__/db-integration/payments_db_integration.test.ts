import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { assertSafeVitestDatabaseEnvironment } from "../../prisma/seedGuard";
import { seedPlanCatalog } from "../../prisma/seedPlans";
import { withPrismaRetry } from "../../infrastructure/database/prisma";
import { getEntitlement } from "../../features/payments/services/entitlementService";
import {
  applyVerifiedPayment,
  createOrder,
  expireOrders,
  refundPaymentOrder,
} from "../../features/payments/services/orderService";
import type { PaymentDbClient } from "../../features/payments/services/dbClient";

const isCi = (process.env.CI || "").trim().toLowerCase() === "true";
const runDbIntegration =
  (process.env.RUN_DB_INTEGRATION || "").trim().toLowerCase() === "true";

// G1: Khi CI=true mà thiếu DATABASE_URL thì FAIL, không bỏ qua.
if (isCi && !process.env.DATABASE_URL?.trim()) {
  throw new Error(
    "[G1 DB Integration] CRITICAL: CI=true nhưng thiếu DATABASE_URL để chạy test PostgreSQL thật."
  );
}

describe.runIf(runDbIntegration)(
  "G1 — Real PostgreSQL Transactional & Concurrency Integration Suite",
  () => {
    const rawPrisma = new PrismaClient();
    const db = rawPrisma as unknown as PaymentDbClient;
    const createdUserIds: string[] = [];
    const createdOrderIds: string[] = [];

    const createTestUser = async (suffix: string) => {
      const id = `usr_dbint_${suffix}_${randomUUID().slice(0, 8)}`;
      createdUserIds.push(id);
      await rawPrisma.profile.create({
        data: {
          id,
          email: `${id}@test.local`,
          username: id,
          fullName: `DB Integration ${suffix}`,
          streakFreezes: 0,
        },
      });
      return id;
    };

    beforeAll(async () => {
      assertSafeVitestDatabaseEnvironment();
      await rawPrisma.$connect();
      await seedPlanCatalog(rawPrisma, { dryRun: false });
    });

    afterAll(async () => {
      if (createdOrderIds.length > 0) {
        await rawPrisma.auditLog.deleteMany({
          where: { targetId: { in: createdOrderIds } },
        });
        await rawPrisma.paymentEvent.deleteMany({
          where: { orderId: { in: createdOrderIds } },
        });
        await rawPrisma.subscriptionEntitlement.deleteMany({
          where: { orderId: { in: createdOrderIds } },
        });
        await rawPrisma.paymentOrder.deleteMany({
          where: { id: { in: createdOrderIds } },
        });
      }
      if (createdUserIds.length > 0) {
        await rawPrisma.paymentEvent.deleteMany({
          where: { order: { userId: { in: createdUserIds } } },
        });
        await rawPrisma.subscriptionEntitlement.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await rawPrisma.paymentOrder.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await rawPrisma.purchaseLog.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await rawPrisma.profile.deleteMany({
          where: { id: { in: createdUserIds } },
        });
      }
      await rawPrisma.$disconnect();
    });

    it("1. Two parallel applyVerifiedPayment calls on the same PENDING order: strictly one wins", async () => {
      const userId = await createTestUser("race");
      const t0 = new Date();
      const { order } = await createOrder(
        {
          userId,
          planId: "yearly",
          idempotencyKey: randomUUID(),
          now: t0,
        },
        { db }
      );

      const results = await Promise.all([
        applyVerifiedPayment(
          {
            provider: "PAYOS",
            providerEventId: `dbint_race_a_${randomUUID()}`,
            providerOrderCode: order.providerOrderCode,
            amountVnd: 828_000,
            isIncomingCredit: true,
            receiverAccountMatches: true,
            rawPayload: {},
            now: t0,
          },
          { db }
        ),
        applyVerifiedPayment(
          {
            provider: "PAYOS",
            providerEventId: `dbint_race_b_${randomUUID()}`,
            providerOrderCode: order.providerOrderCode,
            amountVnd: 828_000,
            isIncomingCredit: true,
            receiverAccountMatches: true,
            rawPayload: {},
            now: t0,
          },
          { db }
        ),
      ]);

      expect(results.filter((r) => r.outcome === "PAID")).toHaveLength(1);

      const ents = await rawPrisma.subscriptionEntitlement.findMany({
        where: { userId },
      });
      expect(ents).toHaveLength(1);

      const prof = await rawPrisma.profile.findUniqueOrThrow({ where: { id: userId } });
      expect(prof.streakFreezes).toBe(3);
    });

    it("2. Replays with the exact same (provider, providerEventId) hit Postgres unique P2002 and ignore cleanly", async () => {
      const userId = await createTestUser("dup_evt");
      const t0 = new Date();
      const { order } = await createOrder(
        {
          userId,
          planId: "monthly",
          idempotencyKey: randomUUID(),
          now: t0,
        },
        { db }
      );

      const eventId = `dbint_dup_${randomUUID()}`;
      const first = await applyVerifiedPayment(
        {
          provider: "PAYOS",
          providerEventId: eventId,
          providerOrderCode: order.providerOrderCode,
          amountVnd: 99_000,
          isIncomingCredit: true,
          receiverAccountMatches: true,
          rawPayload: {},
          now: t0,
        },
        { db }
      );
      const second = await applyVerifiedPayment(
        {
          provider: "PAYOS",
          providerEventId: eventId,
          providerOrderCode: order.providerOrderCode,
          amountVnd: 99_000,
          isIncomingCredit: true,
          receiverAccountMatches: true,
          rawPayload: {},
          now: t0,
        },
        { db }
      );

      expect(first.outcome).toBe("PAID");
      expect(second.outcome).toBe("DUPLICATE_IGNORED");
    });

    it("3. Enforces unique constraint on subscription_entitlements.order_id at DB level", async () => {
      const userId = await createTestUser("uniq_ent");
      const t0 = new Date();
      const { order } = await createOrder(
        {
          userId,
          planId: "monthly",
          idempotencyKey: randomUUID(),
          now: t0,
        },
        { db }
      );

      await applyVerifiedPayment(
        {
          provider: "PAYOS",
          providerEventId: `dbint_ent_${randomUUID()}`,
          providerOrderCode: order.providerOrderCode,
          amountVnd: 99_000,
          isIncomingCredit: true,
          receiverAccountMatches: true,
          rawPayload: {},
          now: t0,
        },
        { db }
      );

      await expect(
        rawPrisma.subscriptionEntitlement.create({
          data: {
            userId,
            orderId: order.id,
            planId: "monthly",
            startsAt: t0,
            endsAt: new Date(t0.getTime() + 30 * 86_400_000),
            isLifetime: false,
            status: "ACTIVE",
            source: "PAYMENT",
          },
        })
      ).rejects.toMatchObject({ code: "P2002" });
    });

    it("4. Concurrent conditional updateMany WHERE status=PENDING yields count 1 and 0", async () => {
      const userId = await createTestUser("cond_upd");
      const { order } = await createOrder(
        {
          userId,
          planId: "monthly",
          idempotencyKey: randomUUID(),
        },
        { db }
      );

      const [u1, u2] = await Promise.all([
        rawPrisma.paymentOrder.updateMany({
          where: { id: order.id, status: "PENDING" },
          data: { status: "CANCELLED", cancelledAt: new Date() },
        }),
        rawPrisma.paymentOrder.updateMany({
          where: { id: order.id, status: "PENDING" },
          data: { status: "EXPIRED" },
        }),
      ]);

      expect([u1.count, u2.count].sort()).toEqual([0, 1]);
    });

    it("5. Concurrent createOrder calls with identical idempotencyKey create exactly one DB order", async () => {
      const userId = await createTestUser("idem_create");
      const idempotencyKey = randomUUID();

      const [r1, r2] = await Promise.all([
        createOrder({ userId, planId: "monthly", idempotencyKey }, { db }),
        createOrder({ userId, planId: "monthly", idempotencyKey }, { db }),
      ]);

      expect(r1.order.id).toBe(r2.order.id);
      const count = await rawPrisma.paymentOrder.count({
        where: { userId, idempotencyKey },
      });
      expect(count).toBe(1);
    });

    it("6. Concurrent expireOrders racing with applyVerifiedPayment leaves DB consistent", async () => {
      const userId = await createTestUser("expire_race");
      const tCreated = new Date(Date.now() - 16 * 60 * 1000);
      const { order } = await createOrder(
        {
          userId,
          planId: "monthly",
          idempotencyKey: randomUUID(),
          now: tCreated,
        },
        { db }
      );

      await Promise.all([
        expireOrders({ now: new Date() }, { db }),
        applyVerifiedPayment(
          {
            provider: "PAYOS",
            providerEventId: `dbint_exp_race_${randomUUID()}`,
            providerOrderCode: order.providerOrderCode,
            amountVnd: 99_000,
            isIncomingCredit: true,
            receiverAccountMatches: true,
            occurredAt: new Date(tCreated.getTime() + 60_000),
            rawPayload: {},
            now: new Date(tCreated.getTime() + 60_000),
          },
          { db }
        ),
      ]);

      const finalOrder = await rawPrisma.paymentOrder.findUniqueOrThrow({
        where: { id: order.id },
      });
      const ent = await rawPrisma.subscriptionEntitlement.findUnique({
        where: { orderId: order.id },
      });

      if (finalOrder.status === "PAID") {
        expect(ent).not.toBeNull();
      } else {
        expect(ent).toBeNull();
      }
    });

    it("7. Rolls back order update, entitlement, and streakFreezes cleanly when transaction fails mid-flight", async () => {
      const userId = await createTestUser("rollback");
      const { order } = await createOrder(
        {
          userId,
          planId: "monthly",
          idempotencyKey: randomUUID(),
        },
        { db }
      );

      await expect(
        rawPrisma.$transaction(async (tx) => {
          await tx.paymentOrder.updateMany({
            where: { id: order.id, status: "PENDING" },
            data: { status: "PAID", paidAt: new Date() },
          });
          await tx.subscriptionEntitlement.create({
            data: {
              userId,
              orderId: order.id,
              planId: "monthly",
              startsAt: new Date(),
              endsAt: new Date(Date.now() + 30 * 86_400_000),
              isLifetime: false,
              status: "ACTIVE",
              source: "PAYMENT",
            },
          });
          await tx.profile.update({
            where: { id: userId },
            data: { streakFreezes: { increment: 1 } },
          });
          throw new Error("Simulated crash before commit");
        })
      ).rejects.toThrow(/Simulated crash/);

      const persistedOrder = await rawPrisma.paymentOrder.findUniqueOrThrow({
        where: { id: order.id },
      });
      const persistedEnt = await rawPrisma.subscriptionEntitlement.findUnique({
        where: { orderId: order.id },
      });
      const persistedProfile = await rawPrisma.profile.findUniqueOrThrow({
        where: { id: userId },
      });

      expect(persistedOrder.status).toBe("PENDING");
      expect(persistedEnt).toBeNull();
      expect(persistedProfile.streakFreezes).toBe(0);
    });

    it("8. withPrismaRetry does NOT double-apply payment when socket resets right AFTER Postgres commit", async () => {
      const userId = await createTestUser("retry_post_commit");
      const t0 = new Date();
      const { order } = await createOrder(
        {
          userId,
          planId: "yearly",
          idempotencyKey: randomUUID(),
          now: t0,
        },
        { db }
      );

      const eventId = `dbint_postcommit_${randomUUID()}`;
      let attempts = 0;

      const result = await withPrismaRetry(async () => {
        attempts += 1;
        const settled = await applyVerifiedPayment(
          {
            provider: "PAYOS",
            providerEventId: eventId,
            providerOrderCode: order.providerOrderCode,
            amountVnd: 828_000,
            isIncomingCredit: true,
            receiverAccountMatches: true,
            rawPayload: {},
            now: t0,
          },
          { db }
        );
        if (attempts === 1) {
          throw new Error("PostgreSQL connection: Error: kind: Closed (10054)");
        }
        return settled;
      }, 2);

      expect(attempts).toBe(2);
      expect(result.outcome).toBe("DUPLICATE_IGNORED");

      const ents = await rawPrisma.subscriptionEntitlement.findMany({ where: { userId } });
      expect(ents).toHaveLength(1);

      const summary = await getEntitlement(userId, { now: t0, db });
      expect(summary.isPremium).toBe(true);
      const prof = await rawPrisma.profile.findUniqueOrThrow({ where: { id: userId } });
      expect(prof.streakFreezes).toBe(3);
    });

    it("9. Real Postgres: refundPaymentOrder atomically revokes entitlement + AuditLog, and userId=null PAID webhook lands in NEEDS_REVIEW", async () => {
      const userId = await createTestUser("refund_3c");
      const t0 = new Date();
      const { order } = await createOrder(
        {
          userId,
          planId: "monthly",
          idempotencyKey: randomUUID(),
          now: t0,
        },
        { db }
      );
      createdOrderIds.push(order.id);

      const paidRes = await applyVerifiedPayment(
        {
          provider: "PAYOS",
          providerEventId: `dbint_rf_pay_${randomUUID()}`,
          providerOrderCode: order.providerOrderCode,
          amountVnd: 99_000,
          isIncomingCredit: true,
          receiverAccountMatches: true,
          rawPayload: { step: "paid" },
          now: t0,
        },
        { db }
      );
      expect(paidRes.outcome).toBe("PAID");

      const refundRes = await refundPaymentOrder(
        {
          orderId: order.id,
          actorId: "admin_dbint",
          actorRole: "ADMIN",
          reason: "Hoàn tiền kiểm thử PostgreSQL thật",
          now: new Date(t0.getTime() + 10_000),
        },
        { db }
      );
      expect(refundRes.outcome).toBe("REFUNDED");

      const persistedOrd = await rawPrisma.paymentOrder.findUniqueOrThrow({
        where: { id: order.id },
      });
      expect(persistedOrd.status).toBe("REFUNDED");
      expect(persistedOrd.refundedAt).not.toBeNull();

      const persistedEnt = await rawPrisma.subscriptionEntitlement.findUniqueOrThrow({
        where: { orderId: order.id },
      });
      expect(persistedEnt.status).toBe("REVOKED");
      expect(persistedEnt.revokedAt).not.toBeNull();

      const persistedProfile = await rawPrisma.profile.findUniqueOrThrow({
        where: { id: userId },
      });
      expect(persistedProfile.isPremium).toBe(false);
      expect(persistedProfile.premiumTier).toBeNull();
      expect(persistedProfile.premiumExpiresAt).toBeNull();

      const logs = await rawPrisma.auditLog.findMany({
        where: { targetId: order.id, action: "PAYMENT_ORDER_REFUNDED_REVOKED" },
      });
      expect(logs).toHaveLength(1);

      // Anonymized order (userId = null) receiving PAID webhook -> NEEDS_REVIEW, zero entitlement, AuditLog
      const anonOrderCode = BigInt(7_000_000_000 + Math.floor(Math.random() * 900_000));
      const anonOrder = await rawPrisma.paymentOrder.create({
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
          providerOrderCode: anonOrderCode,
          transferSyntax: `XP${anonOrderCode.toString()}`,
          idempotencyKey: randomUUID(),
          expiresAt: new Date(t0.getTime() + 900_000),
        },
      });
      createdOrderIds.push(anonOrder.id);

      const anonPayRes = await applyVerifiedPayment(
        {
          provider: "PAYOS",
          providerEventId: `dbint_anon_pay_${randomUUID()}`,
          providerOrderCode: anonOrderCode,
          amountVnd: 99_000,
          isIncomingCredit: true,
          receiverAccountMatches: true,
          rawPayload: { step: "anon_paid" },
          now: new Date(t0.getTime() + 20_000),
        },
        { db }
      );
      expect(anonPayRes.outcome).toBe("NEEDS_REVIEW");
      expect(anonPayRes.reason).toBe("ANONYMIZED_ACCOUNT_DELETED");

      const persistedAnonOrder = await rawPrisma.paymentOrder.findUniqueOrThrow({
        where: { id: anonOrder.id },
      });
      expect(persistedAnonOrder.status).toBe("NEEDS_REVIEW");
      expect(persistedAnonOrder.paidAt).toBeNull();

      const anonEnt = await rawPrisma.subscriptionEntitlement.findUnique({
        where: { orderId: anonOrder.id },
      });
      expect(anonEnt).toBeNull();

      const anonLogs = await rawPrisma.auditLog.findMany({
        where: {
          targetId: anonOrder.id,
          action: "PAYMENT_ANONYMIZED_ORDER_PAID_NEEDS_REVIEW",
        },
      });
      expect(anonLogs).toHaveLength(1);
    });
  }
);
