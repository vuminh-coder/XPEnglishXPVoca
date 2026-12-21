import crypto from "node:crypto";
import type { Prisma } from "@prisma/client";
import {
  MAX_CONCURRENT_PENDING_ORDERS,
  ORDER_REUSE_BUFFER_MS,
  ORDER_TTL_MS,
} from "../constants";
import {
  ApplyVerifiedPaymentResult,
  CreateOrderInput,
  CreateOrderResult,
  ExpireOrdersResult,
  PaymentDomainError,
  PaymentOrderRecord,
  ProviderLinkInitPayload,
  ProviderLinkInitResult,
  RefundPaymentOrderInput,
  RefundPaymentOrderResult,
  VerifiedPaymentInput,
  VerifiedRefundWebhookInput,
} from "../types";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isAutoRefundWebhookEnabled } from "@/infrastructure/security/paymentKillSwitch";
import {
  PaymentDbClient,
  PaymentTxClient,
  getDefaultPaymentDb,
} from "./dbClient";
import {
  getEntitlement,
  grantEntitlementInTx,
  isPremium,
  parseUnlockItems,
  revokeEntitlementByOrderInTx,
} from "./entitlementService";
import {
  isPrismaUniqueConstraintError,
  redactSensitivePayload,
} from "./redaction";

export function generateProviderOrderCode(): bigint {
  // 10-digit safe integer [1_000_000_000, 8_999_999_999] -> fits PayOS `number` and DB BigInt with zero PII
  return BigInt(crypto.randomInt(1_000_000_000, 9_000_000_000));
}

export function formatSafeTransferSyntax(orderCode: bigint): string {
  // Always <= 14 chars (safe within PayOS 25-char bank description limit) and PII-free
  return `XP${orderCode.toString()}`;
}

export interface CreateOrderDeps {
  db?: PaymentDbClient;
  initializeProviderLink?: (
    payload: ProviderLinkInitPayload
  ) => Promise<ProviderLinkInitResult>;
}

/**
 * Pure server-authoritative order creation (P2):
 * - Ignores client amounts/durations; reads strictly from PlanCatalog.
 * - Rejects inactive plans (e.g. retired lifetime plan) and active lifetime holders (409).
 * - Guarantees idempotency on (userId, idempotencyKey) and reuses non-expiring same-plan PENDING orders.
 */
export async function createOrder(
  input: CreateOrderInput,
  deps: CreateOrderDeps = {}
): Promise<CreateOrderResult> {
  const now = input.now ?? new Date();
  const userId = input.userId?.trim();
  if (!userId || userId === "local_user" || userId === "guest_user" || userId.startsWith("local_user")) {
    throw new PaymentDomainError(
      "UNAUTHORIZED_USER",
      "Vui lòng đăng nhập tài khoản hợp lệ để tạo đơn thanh toán.",
      401
    );
  }

  const planId = input.planId?.trim();
  const idempotencyKey = input.idempotencyKey?.trim();
  if (!planId || !idempotencyKey) {
    throw new PaymentDomainError(
      "INVALID_INPUT",
      "Thiếu mã gói hoặc khóa idempotency hợp lệ.",
      400
    );
  }

  const db = deps.db ?? (await getDefaultPaymentDb());

  const profile = await db.profile.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!profile) {
    throw new PaymentDomainError(
      "PROFILE_NOT_FOUND",
      "Không tìm thấy hồ sơ tài khoản.",
      404
    );
  }

  // 1. Check idempotency key FIRST before rejecting active plan changes or counts
  const existingByKey = await db.paymentOrder.findUnique({
    where: {
      userId_idempotencyKey: { userId, idempotencyKey },
    },
  });
  if (existingByKey) {
    return {
      order: existingByKey,
      created: false,
      reusedBy: "idempotency_key",
    };
  }

  // 2. Fetch authoritative server plan catalog
  const plan = await db.planCatalog.findUnique({
    where: { id: planId },
  });
  if (!plan) {
    throw new PaymentDomainError(
      "PLAN_NOT_FOUND",
      "Gói Premium không tồn tại.",
      404
    );
  }
  if (!plan.active) {
    throw new PaymentDomainError(
      "PLAN_INACTIVE",
      "Gói này hiện đã ngừng mở bán mới.",
      400
    );
  }
  if (!Number.isInteger(plan.amountVnd) || plan.amountVnd <= 0) {
    throw new PaymentDomainError(
      "INVALID_INPUT",
      "Cấu hình giá gói phía máy chủ không hợp lệ.",
      500
    );
  }

  // 3. Reject purchasing any plan if user already owns active LIFETIME (Q3 -> 409)
  const entitlement = await getEntitlement(userId, { now, db });
  if (entitlement.isPremium && entitlement.isLifetime) {
    throw new PaymentDomainError(
      "ALREADY_LIFETIME",
      "Tài khoản của bạn đã sở hữu gói Trọn đời.",
      409
    );
  }

  // 4. Reuse active PENDING order for same (userId, planId) with >= 60s left
  const reuseFloor = new Date(now.getTime() + ORDER_REUSE_BUFFER_MS);
  const reusableOrder = await db.paymentOrder.findFirst({
    where: {
      userId,
      planId: plan.id,
      status: "PENDING",
      expiresAt: { gt: reuseFloor },
    },
    orderBy: { createdAt: "desc" },
  });
  if (reusableOrder) {
    return {
      order: reusableOrder,
      created: false,
      reusedBy: "active_pending_order",
    };
  }

  // 5. Limit concurrent un-expired PENDING orders per user
  const activePendingCount = await db.paymentOrder.count({
    where: {
      userId,
      status: "PENDING",
      expiresAt: { gt: now },
    },
  });
  if (activePendingCount >= MAX_CONCURRENT_PENDING_ORDERS) {
    throw new PaymentDomainError(
      "TOO_MANY_PENDING_ORDERS",
      "Bạn đang có quá nhiều đơn chờ thanh toán. Vui lòng hoàn tất hoặc hủy đơn cũ trước.",
      409
    );
  }

  const provider = input.provider ?? "PAYOS";
  const expiresAt = new Date(now.getTime() + ORDER_TTL_MS);

  // 6. Create PENDING order row (retrying only on rare providerOrderCode collision or returning raced idempotencyKey)
  let createdOrder: PaymentOrderRecord | null = null;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const providerOrderCode = generateProviderOrderCode();
    const transferSyntax = formatSafeTransferSyntax(providerOrderCode);

    try {
      createdOrder = await db.paymentOrder.create({
        data: {
          userId,
          planId: plan.id,
          amountVnd: plan.amountVnd,
          currency: "VND",
          durationDaysSnapshot: plan.durationDays,
          isLifetimeSnapshot: plan.isLifetime,
          streakFreezesSnapshot: plan.streakFreezesGift,
          unlockItemsSnapshot: parseUnlockItems(
            plan.unlockItemsJson
          ) as Prisma.InputJsonValue,
          status: "PENDING",
          provider,
          providerOrderCode,
          providerPaymentLinkId: null,
          transferSyntax,
          checkoutUrl: null,
          qrCodeData: null,
          idempotencyKey,
          expiresAt,
          paidAt: null,
          cancelledAt: null,
          refundedAt: null,
          lastProviderSyncAt: null,
          receivedAmountVnd: null,
          failureReason: null,
          notes: input.purchaseConsentNotes ?? null,
        },
      });
      break;
    } catch (err) {
      if (!isPrismaUniqueConstraintError(err)) {
        throw err;
      }
      // Race winner for exact same idempotencyKey returns cleanly
      const racedByKey = await db.paymentOrder.findUnique({
        where: {
          userId_idempotencyKey: { userId, idempotencyKey },
        },
      });
      if (racedByKey) {
        return {
          order: racedByKey,
          created: false,
          reusedBy: "idempotency_key",
        };
      }
      // Otherwise retry with fresh random providerOrderCode
    }
  }

  if (!createdOrder) {
    throw new PaymentDomainError(
      "PROVIDER_INIT_FAILED",
      "Không thể cấp mã đơn thanh toán duy nhất. Vui lòng thử lại.",
      500
    );
  }

  if (!deps.initializeProviderLink) {
    return {
      order: createdOrder,
      created: true,
      reusedBy: null,
    };
  }

  try {
    const providerResult = await deps.initializeProviderLink({
      orderId: createdOrder.id,
      providerOrderCode: createdOrder.providerOrderCode,
      amountVnd: createdOrder.amountVnd,
      description: createdOrder.transferSyntax ?? formatSafeTransferSyntax(createdOrder.providerOrderCode),
      expiresAt: createdOrder.expiresAt,
      planId: plan.id,
      planName: plan.name,
    });

    const finalized = await db.paymentOrder.update({
      where: { id: createdOrder.id },
      data: {
        providerPaymentLinkId: providerResult.providerPaymentLinkId,
        checkoutUrl: providerResult.checkoutUrl,
        qrCodeData: providerResult.qrCodeData,
        transferSyntax: providerResult.transferSyntax ?? createdOrder.transferSyntax,
      },
    });

    return {
      order: finalized,
      created: true,
      reusedBy: null,
    };
  } catch (err) {
    const safeReason =
      err instanceof Error ? err.message.slice(0, 300) : "Provider link initialization failed";
    await db.paymentOrder.update({
      where: { id: createdOrder.id },
      data: {
        status: "FAILED",
        failureReason: String(redactSensitivePayload(safeReason)).slice(0, 500),
      },
    });
    throw new PaymentDomainError(
      "PROVIDER_INIT_FAILED",
      "Không thể khởi tạo liên kết thanh toán. Vui lòng thử lại sau.",
      502
    );
  }
}

export interface ApplyVerifiedPaymentDeps {
  db?: PaymentDbClient;
  confirmWithProviderStatus?: (
    order: PaymentOrderRecord
  ) => Promise<{ confirmedPaid: boolean; paidAmountVnd?: number; providerStatus?: string }>;
}

async function markEventAndMaybeOrderReview(
  txOrDb: PaymentTxClient,
  params: {
    eventId: string;
    order?: PaymentOrderRecord | null;
    moveOrderToReview?: boolean;
    reason: string;
    receivedAmountVnd?: number;
    note?: string;
    now: Date;
  }
) {
  if (params.order && params.moveOrderToReview && params.order.status !== "PAID" && params.order.status !== "REFUNDED") {
    await txOrDb.paymentOrder.update({
      where: { id: params.order.id },
      data: {
        status: "NEEDS_REVIEW",
        receivedAmountVnd: params.receivedAmountVnd ?? params.order.receivedAmountVnd,
        notes: params.note ?? params.order.notes ?? params.reason,
      },
    });
  } else if (params.order && params.note) {
    await txOrDb.paymentOrder.update({
      where: { id: params.order.id },
      data: {
        notes: params.order.notes
          ? `${params.order.notes}\n${params.note}`.slice(0, 2000)
          : params.note,
      },
    });
  }

  await txOrDb.paymentEvent.update({
    where: { id: params.eventId },
    data: {
      orderId: params.order?.id ?? null,
      processingStatus: "NEEDS_REVIEW",
      errorReason: params.reason,
      processedAt: params.now,
    },
  });
}

/**
 * Pure verified-payment settlement engine (P3/P4 steps 4-8):
 * - Enforces hard dedup via PaymentEvent @@unique([provider, providerEventId]).
 * - Retries safely if a prior attempt recorded transient ERROR.
 * - Routes underpaid/overpaid/late/cancelled/unmatched/double-paid transfers to NEEDS_REVIEW without activating.
 * - Performs conditional updateMany(PENDING -> PAID) + single Entitlement grant inside one DB transaction.
 */
export async function applyVerifiedPayment(
  input: VerifiedPaymentInput,
  deps: ApplyVerifiedPaymentDeps = {}
): Promise<ApplyVerifiedPaymentResult> {
  const now = input.now ?? new Date();
  const db = deps.db ?? (await getDefaultPaymentDb());
  const maskedPayload = redactSensitivePayload(input.rawPayload) as Prisma.InputJsonValue;
  const eventType = input.eventType ?? "PAYMENT_WEBHOOK";

  // Resolve target order first (nullable when transfer description does not match any order)
  const initialOrder = input.orderId
    ? await db.paymentOrder.findUnique({ where: { id: input.orderId } })
    : input.providerOrderCode !== null
      ? await db.paymentOrder.findUnique({
          where: { providerOrderCode: input.providerOrderCode },
        })
      : null;

  // Step 4: Hard idempotency gate via PaymentEvent unique(provider, providerEventId)
  let eventId: string;
  try {
    const createdEvent = await db.paymentEvent.create({
      data: {
        provider: input.provider,
        providerEventId: input.providerEventId,
        orderId: initialOrder?.id ?? null,
        providerOrderCode: input.providerOrderCode,
        eventType,
        signatureValid: true,
        processingStatus: "RECEIVED",
        amountVnd: Number.isInteger(input.amountVnd) ? input.amountVnd : null,
        errorReason: null,
        maskedPayload,
        processedAt: null,
      },
    });
    eventId = createdEvent.id;
  } catch (err) {
    if (!isPrismaUniqueConstraintError(err)) {
      throw err;
    }

    // Look up existing event: allow resuming ONLY if previous attempt ended in transient ERROR
    const existing = db.paymentEvent.findUnique
      ? await db.paymentEvent.findUnique({
          where: {
            provider_providerEventId: {
              provider: input.provider,
              providerEventId: input.providerEventId,
            },
          },
        })
      : null;

    if (
      existing &&
      existing.processingStatus === "ERROR" &&
      db.paymentEvent.updateMany
    ) {
      const reclaimed = await db.paymentEvent.updateMany({
        where: { id: existing.id, processingStatus: "ERROR" },
        data: {
          processingStatus: "RECEIVED",
          errorReason: null,
          processedAt: null,
        },
      });
      if (reclaimed.count === 1) {
        eventId = existing.id;
      } else {
        return {
          outcome: "DUPLICATE_IGNORED",
          eventId: existing.id,
          orderId: existing.orderId,
          entitlementId: null,
          reason: "CONCURRENT_RETRY_CLAIMED",
        };
      }
    } else {
      return {
        outcome: "DUPLICATE_IGNORED",
        eventId: existing?.id ?? "duplicate",
        orderId: existing?.orderId ?? initialOrder?.id ?? null,
        entitlementId: null,
        reason: "DUPLICATE_EVENT_ID",
      };
    }
  }

  // Step 6a: Non-credit / outgoing event
  if (!input.isIncomingCredit) {
    await db.paymentEvent.update({
      where: { id: eventId },
      data: {
        processingStatus: "IGNORED",
        errorReason: "NOT_INCOMING_CREDIT",
        processedAt: now,
      },
    });
    return {
      outcome: "IGNORED",
      eventId,
      orderId: initialOrder?.id ?? null,
      entitlementId: null,
      reason: "NOT_INCOMING_CREDIT",
    };
  }

  // Step 5: Unmatched incoming transfer -> NEEDS_REVIEW (never silently dropped)
  if (!initialOrder) {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: null,
      reason: "ORDER_NOT_FOUND",
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: null,
      entitlementId: null,
      reason: "ORDER_NOT_FOUND",
    };
  }

  // Step 6b: Receiver bank account check
  if (!input.receiverAccountMatches) {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: true,
      reason: "RECEIVER_ACCOUNT_MISMATCH",
      receivedAmountVnd: input.amountVnd,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "RECEIVER_ACCOUNT_MISMATCH",
    };
  }

  // Step 6c: Already PAID (Case 4: paid twice with distinct reference) -> preserve PAID, flag NEEDS_REVIEW
  if (initialOrder.status === "PAID") {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: false,
      reason: "DUPLICATE_PAYMENT_ON_PAID_ORDER",
      note: `[${now.toISOString()}] Phát hiện giao dịch tiền vào lần 2 (${input.amountVnd} VND, event=${input.providerEventId}) trên đơn đã PAID.`,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "DUPLICATE_PAYMENT_ON_PAID_ORDER",
    };
  }

  // Step 6d: Cancelled or already refunded
  if (initialOrder.status === "CANCELLED" || initialOrder.status === "REFUNDED") {
    const reason =
      initialOrder.status === "CANCELLED" ? "PAID_AFTER_CANCEL" : "PAID_AFTER_REFUND";
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: initialOrder.status === "CANCELLED",
      reason,
      receivedAmountVnd: input.amountVnd,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason,
    };
  }

  // Step 6e: Expired or late payment check
  const paymentTimestamp = input.occurredAt ?? now;
  if (
    initialOrder.status === "EXPIRED" ||
    paymentTimestamp.getTime() > initialOrder.expiresAt.getTime()
  ) {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: true,
      reason: "PAID_AFTER_EXPIRY",
      receivedAmountVnd: input.amountVnd,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "PAID_AFTER_EXPIRY",
    };
  }

  // Step 6f: Non-PENDING unexpected state (e.g. already NEEDS_REVIEW or FAILED)
  if (initialOrder.status !== "PENDING") {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: true,
      reason: `UNEXPECTED_ORDER_STATUS_${initialOrder.status}`,
      receivedAmountVnd: input.amountVnd,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: `UNEXPECTED_ORDER_STATUS_${initialOrder.status}`,
    };
  }

  // Step 6g: Currency & exact integer VND match (P2 & Cases 1/2)
  if (input.currency && input.currency.toUpperCase() !== initialOrder.currency.toUpperCase()) {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: true,
      reason: "CURRENCY_MISMATCH",
      receivedAmountVnd: Number.isInteger(input.amountVnd) ? input.amountVnd : undefined,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "CURRENCY_MISMATCH",
    };
  }

  if (!Number.isInteger(input.amountVnd) || input.amountVnd <= 0) {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: true,
      reason: "INVALID_AMOUNT",
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "INVALID_AMOUNT",
    };
  }

  if (input.amountVnd < initialOrder.amountVnd) {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: true,
      reason: "UNDERPAID",
      receivedAmountVnd: input.amountVnd,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "UNDERPAID",
    };
  }

  if (input.amountVnd > initialOrder.amountVnd) {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: true,
      reason: "OVERPAID",
      receivedAmountVnd: input.amountVnd,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "OVERPAID",
    };
  }

  // Step 7 (P4 Defense in Depth): Verify directly against provider API when configured
  if (deps.confirmWithProviderStatus) {
    let probe: { confirmedPaid: boolean; paidAmountVnd?: number; providerStatus?: string };
    try {
      probe = await deps.confirmWithProviderStatus(initialOrder);
    } catch {
      await db.paymentEvent.update({
        where: { id: eventId },
        data: {
          processingStatus: "ERROR",
          errorReason: "PROVIDER_VERIFY_TRANSIENT",
          processedAt: null,
        },
      });
      throw new PaymentDomainError(
        "PROVIDER_UNAVAILABLE",
        "Không thể xác nhận trạng thái từ cổng thanh toán lúc này.",
        503
      );
    }

    if (
      !probe.confirmedPaid ||
      (probe.paidAmountVnd !== undefined && probe.paidAmountVnd !== initialOrder.amountVnd)
    ) {
      await markEventAndMaybeOrderReview(db, {
        eventId,
        order: initialOrder,
        moveOrderToReview: true,
        reason: `PROVIDER_STATUS_MISMATCH_${probe.providerStatus ?? "UNCONFIRMED"}`,
        receivedAmountVnd: probe.paidAmountVnd ?? input.amountVnd,
        now,
      });
      return {
        outcome: "NEEDS_REVIEW",
        eventId,
        orderId: initialOrder.id,
        entitlementId: null,
        reason: `PROVIDER_STATUS_MISMATCH_${probe.providerStatus ?? "UNCONFIRMED"}`,
      };
    }
  }

  // Step 8: Single atomic DB transaction — guard anonymized orders before granting entitlement
  return db.$transaction(async (tx) => {
    if (!initialOrder.userId) {
      const anonClaim = await tx.paymentOrder.updateMany({
        where: {
          id: initialOrder.id,
          status: "PENDING",
        },
        data: {
          status: "NEEDS_REVIEW",
          receivedAmountVnd: input.amountVnd,
          notes: appendOrderNote(
            initialOrder.notes,
            `[${now.toISOString()}] Đơn hàng thuộc tài khoản đã bị xóa nhận thanh toán (${input.amountVnd} VND) — chuyển NEEDS_REVIEW.`
          ),
        },
      });

      if (anonClaim.count !== 1) {
        const latestOrder = await tx.paymentOrder.findUnique({
          where: { id: initialOrder.id },
        });
        const reason = `CONCURRENT_STATUS_${latestOrder?.status ?? "UNKNOWN"}`;
        await markEventAndMaybeOrderReview(tx, {
          eventId,
          order: latestOrder,
          moveOrderToReview: false,
          reason,
          now,
        });
        return {
          outcome: "CONCURRENT_ALREADY_PROCESSED",
          eventId,
          orderId: initialOrder.id,
          entitlementId: null,
          reason,
        };
      }

      await tx.paymentEvent.update({
        where: { id: eventId },
        data: {
          orderId: initialOrder.id,
          processingStatus: "NEEDS_REVIEW",
          errorReason: "ANONYMIZED_ACCOUNT_DELETED",
          processedAt: now,
        },
      });

      if (tx.auditLog?.create) {
        await tx.auditLog.create({
          data: {
            actorId: `WEBHOOK:${input.provider}`,
            actorRole: "WEBHOOK",
            action: "PAYMENT_ANONYMIZED_ORDER_PAID_NEEDS_REVIEW",
            targetType: "PaymentOrder",
            targetId: initialOrder.id,
            reason: "Đơn hàng của tài khoản đã xóa nhận thanh toán — không cấp quyền lợi, chuyển đối soát thủ công.",
            metadata: {
              planId: initialOrder.planId,
              amountVnd: input.amountVnd,
              provider: input.provider,
              providerOrderCode: initialOrder.providerOrderCode.toString(),
              providerEventId: input.providerEventId,
            } as Prisma.InputJsonValue,
          },
        });
      }

      return {
        outcome: "NEEDS_REVIEW",
        eventId,
        orderId: initialOrder.id,
        entitlementId: null,
        reason: "ANONYMIZED_ACCOUNT_DELETED",
      };
    }

    const claim = await tx.paymentOrder.updateMany({
      where: {
        id: initialOrder.id,
        status: "PENDING",
      },
      data: {
        status: "PAID",
        paidAt: now,
        receivedAmountVnd: input.amountVnd,
      },
    });

    if (claim.count !== 1) {
      const latestOrder = await tx.paymentOrder.findUnique({
        where: { id: initialOrder.id },
      });
      const reason =
        latestOrder?.status === "PAID"
          ? "DUPLICATE_PAYMENT_ON_PAID_ORDER"
          : `CONCURRENT_STATUS_${latestOrder?.status ?? "UNKNOWN"}`;

      await markEventAndMaybeOrderReview(tx, {
        eventId,
        order: latestOrder,
        moveOrderToReview: Boolean(latestOrder && latestOrder.status !== "PAID" && latestOrder.status !== "REFUNDED"),
        reason,
        note:
          latestOrder?.status === "PAID"
            ? `[${now.toISOString()}] Giao dịch song song/lần 2 (${input.amountVnd} VND, event=${input.providerEventId}) trên đơn đã PAID.`
            : undefined,
        now,
      });

      return {
        outcome:
          latestOrder?.status === "PAID"
            ? "NEEDS_REVIEW"
            : "CONCURRENT_ALREADY_PROCESSED",
        eventId,
        orderId: initialOrder.id,
        entitlementId: null,
        reason,
      };
    }

    const grantResult = await grantEntitlementInTx(tx, {
      userId: initialOrder.userId,
      orderId: initialOrder.id,
      planId: initialOrder.planId,
      durationDays: initialOrder.durationDaysSnapshot,
      isLifetime: initialOrder.isLifetimeSnapshot,
      streakFreezesGift: initialOrder.streakFreezesSnapshot,
      unlockItems: parseUnlockItems(initialOrder.unlockItemsSnapshot),
      source: "PAYMENT",
      now,
    });

    await tx.paymentEvent.update({
      where: { id: eventId },
      data: {
        orderId: initialOrder.id,
        processingStatus: "PROCESSED",
        errorReason: null,
        processedAt: now,
      },
    });

    return {
      outcome: "PAID",
      eventId,
      orderId: initialOrder.id,
      entitlementId: grantResult.entitlement.id,
      giftsAwarded: grantResult.giftsAwarded,
    };
  });
}

export interface ExpireOrdersDeps {
  db?: PaymentDbClient;
  inspectProviderBeforeExpire?: (
    order: PaymentOrderRecord
  ) => Promise<{ status: "PENDING" | "PAID" | "CANCELLED" | "EXPIRED"; paidAmountVnd?: number; paidAt?: Date; providerEventId?: string; rawPayload?: unknown }>;
  cancelProviderOrder?: (order: PaymentOrderRecord) => Promise<void>;
}

/**
 * Transitions overdue PENDING orders to EXPIRED idempotently.
 * When `inspectProviderBeforeExpire` is provided (S3/S5), never silently expires an order
 * that the payment gateway already marked PAID.
 */
export async function expireOrders(
  options: { now?: Date; batchSize?: number } = {},
  deps: ExpireOrdersDeps = {}
): Promise<ExpireOrdersResult> {
  const now = options.now ?? new Date();
  const batchSize = Math.max(1, Math.min(200, options.batchSize ?? 50));
  const db = deps.db ?? (await getDefaultPaymentDb());

  const overdueOrders = await db.paymentOrder.findMany({
    where: {
      status: "PENDING",
      expiresAt: { lte: now },
    },
    orderBy: { expiresAt: "asc" },
    take: batchSize,
  });

  const expiredOrderIds: string[] = [];
  const reconciledPaidOrderIds: string[] = [];
  const needsReviewOrderIds: string[] = [];

  for (const order of overdueOrders) {
    if (deps.inspectProviderBeforeExpire) {
      try {
        const remote = await deps.inspectProviderBeforeExpire(order);
        if (remote.status === "PAID") {
          const paidWithinExpiry =
            remote.paidAt && remote.paidAt.getTime() <= order.expiresAt.getTime();

          if (paidWithinExpiry && remote.paidAmountVnd === order.amountVnd) {
            const settle = await applyVerifiedPayment(
              {
                provider: order.provider,
                providerEventId:
                  remote.providerEventId ?? `reconcile_expire_${order.providerOrderCode.toString()}`,
                providerOrderCode: order.providerOrderCode,
                orderId: order.id,
                eventType: "RECONCILE_POLL",
                amountVnd: remote.paidAmountVnd,
                currency: order.currency,
                isIncomingCredit: true,
                receiverAccountMatches: true,
                occurredAt: remote.paidAt,
                rawPayload: remote.rawPayload ?? { source: "expireOrders_reconcile" },
                now,
              },
              { db }
            );
            if (settle.outcome === "PAID") {
              reconciledPaidOrderIds.push(order.id);
              continue;
            }
          }

          await applyVerifiedPayment(
            {
              provider: order.provider,
              providerEventId:
                remote.providerEventId ?? `reconcile_late_${order.providerOrderCode.toString()}`,
              providerOrderCode: order.providerOrderCode,
              orderId: order.id,
              eventType: "RECONCILE_POLL",
              amountVnd: remote.paidAmountVnd ?? 0,
              currency: order.currency,
              isIncomingCredit: true,
              receiverAccountMatches: true,
              occurredAt: remote.paidAt ?? now,
              rawPayload: remote.rawPayload ?? { source: "expireOrders_late_review" },
              now,
            },
            { db }
          );
          needsReviewOrderIds.push(order.id);
          continue;
        }
      } catch {
        // Leave PENDING so next reconcile sweep retries cleanly
        continue;
      }
    }

    if (deps.cancelProviderOrder) {
      await deps.cancelProviderOrder(order).catch(() => {});
    }

    const upd = await db.paymentOrder.updateMany({
      where: {
        id: order.id,
        status: "PENDING",
      },
      data: {
        status: "EXPIRED",
      },
    });
    if (upd.count === 1) {
      expiredOrderIds.push(order.id);
    }
  }

  return {
    scannedCount: overdueOrders.length,
    expiredOrderIds,
    reconciledPaidOrderIds,
    needsReviewOrderIds,
  };
}

function appendOrderNote(existingNotes: string | null, addition: string): string {
  const safeAddition = String(redactSensitivePayload(addition)).slice(0, 600);
  if (!existingNotes) return safeAddition.slice(0, 2000);
  return `${existingNotes}\n${safeAddition}`.slice(0, 2000);
}

async function computeUserEntitlementStateInTx(
  tx: PaymentTxClient,
  userId: string | null,
  now: Date
): Promise<{ remainingEntitlementActive: boolean; profileIsPremium: boolean }> {
  if (!userId) {
    return { remainingEntitlementActive: false, profileIsPremium: false };
  }
  const entitlements = await tx.subscriptionEntitlement.findMany({
    where: { userId },
  });
  const active = isPremium(entitlements, now);
  return { remainingEntitlementActive: active, profileIsPremium: active };
}

async function applyRefundInTx(
  tx: PaymentTxClient,
  params: {
    order: PaymentOrderRecord;
    actorId: string;
    actorRole: "ADMIN" | "WEBHOOK" | "SYSTEM";
    reason: string;
    ipHash?: string | null;
    now: Date;
  }
): Promise<RefundPaymentOrderResult> {
  const { order, actorId, actorRole, reason, ipHash, now } = params;
  const refundNote = `[${now.toISOString()}] REFUNDED (${actorRole}): ${reason}`;
  const updatedNotes = appendOrderNote(order.notes, refundNote);

  const claim = await tx.paymentOrder.updateMany({
    where: {
      id: order.id,
      status: "PAID",
    },
    data: {
      status: "REFUNDED",
      refundedAt: now,
      notes: updatedNotes,
    },
  });

  if (claim.count !== 1) {
    const latestOrder = await tx.paymentOrder.findUnique({ where: { id: order.id } });
    if (latestOrder?.status === "REFUNDED") {
      const revokeSelfHeal = await revokeEntitlementByOrderInTx(tx, {
        orderId: latestOrder.id,
        reason,
        now,
      });
      const state = await computeUserEntitlementStateInTx(tx, latestOrder.userId, now);
      return {
        outcome: "ALREADY_REFUNDED",
        order: latestOrder,
        revokedEntitlementId: revokeSelfHeal.entitlement?.id ?? null,
        remainingEntitlementActive: state.remainingEntitlementActive,
        profileIsPremium: state.profileIsPremium,
      };
    }
    throw new PaymentDomainError(
      "ORDER_NOT_PAID",
      "Chỉ có thể hoàn tiền đơn hàng đang ở trạng thái đã thanh toán (PAID).",
      409
    );
  }

  const revokeResult = await revokeEntitlementByOrderInTx(tx, {
    orderId: order.id,
    reason,
    now,
  });

  const state = await computeUserEntitlementStateInTx(tx, order.userId, now);

  if (tx.auditLog?.create) {
    await tx.auditLog.create({
      data: {
        actorId,
        actorRole,
        action: "PAYMENT_ORDER_REFUNDED_REVOKED",
        targetType: "PaymentOrder",
        targetId: order.id,
        reason: reason.slice(0, 400),
        metadata: {
          planId: order.planId,
          amountVnd: order.amountVnd,
          provider: order.provider,
          providerOrderCode: order.providerOrderCode.toString(),
          revokedEntitlementId: revokeResult.entitlement?.id ?? null,
          remainingEntitlementActive: state.remainingEntitlementActive,
          profileIsPremium: state.profileIsPremium,
          anonymizedOrder: order.userId === null,
        } as Prisma.InputJsonValue,
        ipHash: ipHash ?? null,
      },
    });
  }

  const updatedOrder =
    (await tx.paymentOrder.findUnique({ where: { id: order.id } })) ?? {
      ...order,
      status: "REFUNDED",
      refundedAt: now,
      notes: updatedNotes,
    };

  return {
    outcome: "REFUNDED",
    order: updatedOrder,
    revokedEntitlementId: revokeResult.entitlement?.id ?? null,
    remainingEntitlementActive: state.remainingEntitlementActive,
    profileIsPremium: state.profileIsPremium,
  };
}

export interface RefundPaymentOrderDeps {
  db?: PaymentDbClient;
}

/**
 * Atomically transitions a PAID order to REFUNDED, revokes its SubscriptionEntitlement,
 * recalculates Profile premium projection, and records an immutable AuditLog entry.
 */
export async function refundPaymentOrder(
  input: RefundPaymentOrderInput,
  deps: RefundPaymentOrderDeps = {}
): Promise<RefundPaymentOrderResult> {
  const now = input.now ?? new Date();
  const reason = input.reason?.trim() ?? "";
  if (reason.length < 3 || reason.length > 400) {
    throw new PaymentDomainError(
      "INVALID_INPUT",
      "Lý do hoàn tiền phải từ 3 đến 400 ký tự.",
      400
    );
  }

  if (!input.orderId && input.providerOrderCode === undefined) {
    throw new PaymentDomainError(
      "INVALID_INPUT",
      "Thiếu mã đơn hàng cần hoàn tiền.",
      400
    );
  }

  const db = deps.db ?? (await getDefaultPaymentDb());

  const initialOrder = input.orderId
    ? await db.paymentOrder.findUnique({ where: { id: input.orderId } })
    : input.providerOrderCode !== undefined
      ? await db.paymentOrder.findUnique({
          where: { providerOrderCode: input.providerOrderCode },
        })
      : null;

  if (!initialOrder) {
    throw new PaymentDomainError("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng.", 404);
  }

  if (initialOrder.status === "REFUNDED") {
    const existingEntitlement = await db.subscriptionEntitlement.findUnique({
      where: { orderId: initialOrder.id },
    });
    const result = await db.$transaction(async (tx) => {
      if (existingEntitlement && existingEntitlement.status !== "REVOKED") {
        await revokeEntitlementByOrderInTx(tx, {
          orderId: initialOrder.id,
          reason,
          now,
        });
      }
      const state = await computeUserEntitlementStateInTx(tx, initialOrder.userId, now);
      return {
        outcome: "ALREADY_REFUNDED" as const,
        order: initialOrder,
        revokedEntitlementId: existingEntitlement?.id ?? null,
        remainingEntitlementActive: state.remainingEntitlementActive,
        profileIsPremium: state.profileIsPremium,
      };
    });
    return result;
  }

  if (initialOrder.status !== "PAID") {
    throw new PaymentDomainError(
      "ORDER_NOT_PAID",
      "Chỉ có thể hoàn tiền đơn hàng đang ở trạng thái đã thanh toán (PAID).",
      409
    );
  }

  const result = await db.$transaction((tx) =>
    applyRefundInTx(tx, {
      order: initialOrder,
      actorId: input.actorId,
      actorRole: input.actorRole,
      reason,
      ipHash: input.ipHash,
      now,
    })
  );

  if (result.order.userId) {
    try {
      invalidateDashboardCache(result.order.userId);
    } catch {
      // Cache invalidation is non-fatal
    }
  }

  return result;
}

export interface ApplyVerifiedRefundWebhookDeps {
  db?: PaymentDbClient;
}

/**
 * Processes a verified refund/reversal webhook event idempotently via PaymentEvent dedup.
 */
export async function applyVerifiedRefundWebhook(
  input: VerifiedRefundWebhookInput,
  deps: ApplyVerifiedRefundWebhookDeps = {}
): Promise<ApplyVerifiedPaymentResult> {
  const now = input.now ?? new Date();
  const db = deps.db ?? (await getDefaultPaymentDb());
  const maskedPayload = redactSensitivePayload(input.rawPayload) as Prisma.InputJsonValue;

  const initialOrder = input.orderId
    ? await db.paymentOrder.findUnique({ where: { id: input.orderId } })
    : input.providerOrderCode !== null
      ? await db.paymentOrder.findUnique({
          where: { providerOrderCode: input.providerOrderCode },
        })
      : null;

  let eventId: string;
  try {
    const createdEvent = await db.paymentEvent.create({
      data: {
        provider: input.provider,
        providerEventId: input.providerEventId,
        orderId: initialOrder?.id ?? null,
        providerOrderCode: input.providerOrderCode,
        eventType: "REFUND_WEBHOOK",
        signatureValid: true,
        processingStatus: "RECEIVED",
        amountVnd: Number.isInteger(input.amountVnd) ? input.amountVnd : null,
        errorReason: null,
        maskedPayload,
        processedAt: null,
      },
    });
    eventId = createdEvent.id;
  } catch (err) {
    if (!isPrismaUniqueConstraintError(err)) {
      throw err;
    }
    const existing = db.paymentEvent.findUnique
      ? await db.paymentEvent.findUnique({
          where: {
            provider_providerEventId: {
              provider: input.provider,
              providerEventId: input.providerEventId,
            },
          },
        })
      : null;

    if (
      existing &&
      existing.processingStatus === "ERROR" &&
      db.paymentEvent.updateMany
    ) {
      const reclaimed = await db.paymentEvent.updateMany({
        where: { id: existing.id, processingStatus: "ERROR" },
        data: {
          processingStatus: "RECEIVED",
          errorReason: null,
          processedAt: null,
        },
      });
      if (reclaimed.count === 1) {
        eventId = existing.id;
      } else {
        return {
          outcome: "DUPLICATE_IGNORED",
          eventId: existing.id,
          orderId: existing.orderId,
          entitlementId: null,
          reason: "CONCURRENT_RETRY_CLAIMED",
        };
      }
    } else {
      return {
        outcome: "DUPLICATE_IGNORED",
        eventId: existing?.id ?? "duplicate",
        orderId: existing?.orderId ?? initialOrder?.id ?? null,
        entitlementId: null,
        reason: "DUPLICATE_EVENT_ID",
      };
    }
  }

  if (!initialOrder) {
    const allowAutoRefund = input.allowAutoRefund ?? isAutoRefundWebhookEnabled();
    if (!allowAutoRefund) {
      await db.$transaction(async (tx) => {
        await tx.paymentEvent.update({
          where: { id: eventId },
          data: {
            processingStatus: "NEEDS_REVIEW",
            errorReason: "AUTO_REFUND_WEBHOOK_DISABLED_ORDER_NOT_FOUND",
            processedAt: now,
          },
        });
        if (tx.auditLog?.create) {
          await tx.auditLog.create({
            data: {
              actorId: `WEBHOOK:${input.provider}`,
              actorRole: "WEBHOOK",
              action: "PAYMENT_SUSPECTED_REFUND_WEBHOOK_REVIEW",
              targetType: "PaymentEvent",
              targetId: eventId,
              reason:
                "Nhận webhook nghi hoàn tiền chưa rõ đơn hàng khi PAYMENTS_AUTO_REFUND_WEBHOOK đang TẮT.",
              metadata: {
                provider: input.provider,
                providerOrderCode: input.providerOrderCode?.toString() ?? null,
                providerEventId: input.providerEventId,
                amountVnd: input.amountVnd,
                autoRefundEnabled: false,
              } as Prisma.InputJsonValue,
            },
          });
        }
      });
      return {
        outcome: "NEEDS_REVIEW",
        eventId,
        orderId: null,
        entitlementId: null,
        reason: "AUTO_REFUND_WEBHOOK_DISABLED",
      };
    }

    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: null,
      reason: "REFUND_ORDER_NOT_FOUND",
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: null,
      entitlementId: null,
      reason: "REFUND_ORDER_NOT_FOUND",
    };
  }

  const allowAutoRefund = input.allowAutoRefund ?? isAutoRefundWebhookEnabled();
  if (!allowAutoRefund) {
    const reviewNote = `[${now.toISOString()}] Webhook nghi hoàn tiền (event=${input.providerEventId}) bị chặn tự động theo PAYMENTS_AUTO_REFUND_WEBHOOK=false — giữ nguyên quyền lợi, chuyển đối soát Admin.`;
    await db.$transaction(async (tx) => {
      if (initialOrder.status !== "REFUNDED") {
        await tx.paymentOrder.update({
          where: { id: initialOrder.id },
          data: {
            status: "NEEDS_REVIEW",
            notes: appendOrderNote(initialOrder.notes, reviewNote),
          },
        });
      }

      await tx.paymentEvent.update({
        where: { id: eventId },
        data: {
          orderId: initialOrder.id,
          processingStatus: "NEEDS_REVIEW",
          errorReason: "AUTO_REFUND_WEBHOOK_DISABLED",
          processedAt: now,
        },
      });

      if (tx.auditLog?.create) {
        await tx.auditLog.create({
          data: {
            actorId: `WEBHOOK:${input.provider}`,
            actorRole: "WEBHOOK",
            action: "PAYMENT_SUSPECTED_REFUND_WEBHOOK_REVIEW",
            targetType: "PaymentOrder",
            targetId: initialOrder.id,
            reason:
              "Nhận webhook nghi hoàn tiền nhưng PAYMENTS_AUTO_REFUND_WEBHOOK đang TẮT — giữ nguyên quyền lợi, chuyển Admin đối soát.",
            metadata: {
              planId: initialOrder.planId,
              amountVnd: input.amountVnd,
              previousStatus: initialOrder.status,
              provider: input.provider,
              providerOrderCode: input.providerOrderCode?.toString() ?? null,
              providerEventId: input.providerEventId,
              autoRefundEnabled: false,
              entitlementUntouched: true,
            } as Prisma.InputJsonValue,
          },
        });
      }
    });

    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "AUTO_REFUND_WEBHOOK_DISABLED",
    };
  }

  if (initialOrder.status === "REFUNDED") {
    const result = await db.$transaction(async (tx) => {
      const revokeRes = await revokeEntitlementByOrderInTx(tx, {
        orderId: initialOrder.id,
        reason: input.reason || "Cổng thanh toán gửi thông báo hoàn tiền.",
        now,
      });
      await tx.paymentEvent.update({
        where: { id: eventId },
        data: {
          orderId: initialOrder.id,
          processingStatus: "PROCESSED",
          errorReason: null,
          processedAt: now,
        },
      });
      return revokeRes;
    });
    return {
      outcome: "ALREADY_REFUNDED",
      eventId,
      orderId: initialOrder.id,
      entitlementId: result.entitlement?.id ?? null,
    };
  }

  if (initialOrder.status !== "PAID") {
    const reason = `REFUND_ON_NON_PAID_ORDER_${initialOrder.status}`;
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: false,
      reason,
      note: `[${now.toISOString()}] Nhận webhook hoàn tiền trên đơn trạng thái ${initialOrder.status}.`,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason,
    };
  }

  if (input.currency && input.currency.toUpperCase() !== initialOrder.currency.toUpperCase()) {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: false,
      reason: "REFUND_CURRENCY_MISMATCH",
      note: `[${now.toISOString()}] Webhook hoàn tiền sai loại tiền tệ (${input.currency}).`,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "REFUND_CURRENCY_MISMATCH",
    };
  }

  if (!Number.isInteger(input.amountVnd) || input.amountVnd <= 0 || input.amountVnd !== initialOrder.amountVnd) {
    await markEventAndMaybeOrderReview(db, {
      eventId,
      order: initialOrder,
      moveOrderToReview: false,
      reason: "REFUND_AMOUNT_MISMATCH",
      note: `[${now.toISOString()}] Webhook hoàn tiền lệch số tiền (${input.amountVnd} vs ${initialOrder.amountVnd} VND).`,
      now,
    });
    return {
      outcome: "NEEDS_REVIEW",
      eventId,
      orderId: initialOrder.id,
      entitlementId: null,
      reason: "REFUND_AMOUNT_MISMATCH",
    };
  }

  const safeReason =
    input.reason?.trim().slice(0, 400) || "Cổng thanh toán ghi nhận hoàn tiền giao dịch.";

  const settled = await db.$transaction(async (tx) => {
    const refundRes = await applyRefundInTx(tx, {
      order: initialOrder,
      actorId: `WEBHOOK:${input.provider}`,
      actorRole: "WEBHOOK",
      reason: safeReason,
      now,
    });

    await tx.paymentEvent.update({
      where: { id: eventId },
      data: {
        orderId: initialOrder.id,
        processingStatus: "PROCESSED",
        errorReason: null,
        processedAt: now,
      },
    });

    return refundRes;
  });

  if (settled.order.userId) {
    try {
      invalidateDashboardCache(settled.order.userId);
    } catch {
      // Cache invalidation is non-fatal
    }
  }

  return {
    outcome: settled.outcome,
    eventId,
    orderId: settled.order.id,
    entitlementId: settled.revokedEntitlementId,
  };
}
