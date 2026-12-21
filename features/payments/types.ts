export type PaymentPlanId = "monthly" | "yearly" | "lifetime";

export type PaymentOrderStatus =
  | "PENDING"
  | "PAID"
  | "EXPIRED"
  | "CANCELLED"
  | "FAILED"
  | "NEEDS_REVIEW"
  | "REFUNDED";

export type PaymentProviderType = "PAYOS" | "SEPAY";

export type PaymentEventProcessingStatus =
  | "RECEIVED"
  | "PROCESSED"
  | "IGNORED"
  | "NEEDS_REVIEW"
  | "ERROR";

export type EntitlementStatus = "ACTIVE" | "EXPIRED" | "REVOKED" | "SUPERSEDED";

export type PaymentErrorCode =
  | "UNAUTHORIZED_USER"
  | "INVALID_INPUT"
  | "PLAN_NOT_FOUND"
  | "PLAN_INACTIVE"
  | "ALREADY_LIFETIME"
  | "TOO_MANY_PENDING_ORDERS"
  | "ORDER_NOT_FOUND"
  | "ORDER_NOT_PENDING"
  | "ORDER_NOT_PAID"
  | "ALREADY_REFUNDED"
  | "PROVIDER_INIT_FAILED"
  | "PROVIDER_UNAVAILABLE"
  | "PROFILE_NOT_FOUND"
  | "DUPLICATE_ENTITLEMENT";

export class PaymentDomainError extends Error {
  public readonly code: PaymentErrorCode;
  public readonly statusHint: number;

  constructor(code: PaymentErrorCode, message: string, statusHint = 400) {
    super(message);
    this.name = "PaymentDomainError";
    this.code = code;
    this.statusHint = statusHint;
  }
}

export interface PlanCatalogRecord {
  id: string;
  name: string;
  badge: string | null;
  durationDays: number | null;
  isLifetime: boolean;
  amountVnd: number;
  streakFreezesGift: number;
  unlockItemsJson: unknown;
  active: boolean;
  sortOrder: number;
}

export interface PaymentOrderRecord {
  id: string;
  userId: string | null;
  planId: string;
  amountVnd: number;
  currency: string;
  durationDaysSnapshot: number | null;
  isLifetimeSnapshot: boolean;
  streakFreezesSnapshot: number;
  unlockItemsSnapshot: unknown;
  status: PaymentOrderStatus;
  provider: PaymentProviderType;
  providerOrderCode: bigint;
  providerPaymentLinkId: string | null;
  transferSyntax: string | null;
  checkoutUrl: string | null;
  qrCodeData: string | null;
  idempotencyKey: string;
  expiresAt: Date;
  paidAt: Date | null;
  cancelledAt: Date | null;
  refundedAt: Date | null;
  lastProviderSyncAt: Date | null;
  receivedAmountVnd: number | null;
  failureReason: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentEventRecord {
  id: string;
  provider: PaymentProviderType;
  providerEventId: string;
  orderId: string | null;
  providerOrderCode: bigint | null;
  eventType: string;
  signatureValid: boolean;
  processingStatus: PaymentEventProcessingStatus;
  amountVnd: number | null;
  errorReason: string | null;
  maskedPayload: unknown;
  receivedAt: Date;
  processedAt: Date | null;
}

export interface EntitlementRecord {
  id: string;
  userId: string;
  orderId: string | null;
  legacyOrderId: string | null;
  planId: string;
  startsAt: Date;
  endsAt: Date | null;
  isLifetime: boolean;
  status: EntitlementStatus;
  source: string;
  revokedAt: Date | null;
  revokeReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EntitlementSummary {
  isPremium: boolean;
  planId: string | null;
  startsAt: Date | null;
  endsAt: Date | null;
  isLifetime: boolean;
  remainingDays: number | null;
  source: string | null;
  activeEntitlementIds: string[];
}

export interface CreateOrderInput {
  userId: string;
  planId: string;
  idempotencyKey: string;
  provider?: PaymentProviderType;
  purchaseConsentNotes?: string | null;
  now?: Date;
}

export interface ProviderLinkInitPayload {
  orderId: string;
  providerOrderCode: bigint;
  amountVnd: number;
  description: string;
  expiresAt: Date;
  planId: string;
  planName: string;
}

export interface ProviderLinkInitResult {
  providerPaymentLinkId: string | null;
  checkoutUrl: string | null;
  qrCodeData: string | null;
  transferSyntax?: string | null;
}

export interface CreateOrderResult {
  order: PaymentOrderRecord;
  created: boolean;
  reusedBy: "idempotency_key" | "active_pending_order" | null;
}

export interface GrantEntitlementInput {
  userId: string;
  planId: string;
  orderId?: string | null;
  legacyOrderId?: string | null;
  durationDays: number | null;
  isLifetime: boolean;
  streakFreezesGift?: number;
  unlockItems?: string[];
  source?: "PAYMENT" | "ADMIN_OVERRIDE" | "LEGACY_BACKFILL";
  now?: Date;
}

export interface GrantEntitlementResult {
  entitlement: EntitlementRecord;
  giftsAwarded: string[];
  supersededCount: number;
}

export interface VerifiedPaymentInput {
  provider: PaymentProviderType;
  providerEventId: string;
  providerOrderCode: bigint | null;
  orderId?: string | null;
  eventType?: string;
  amountVnd: number;
  currency?: string;
  isIncomingCredit: boolean;
  receiverAccountMatches: boolean;
  occurredAt?: Date;
  rawPayload: unknown;
  now?: Date;
}

export type ApplyVerifiedPaymentOutcome =
  | "PAID"
  | "REFUNDED"
  | "ALREADY_REFUNDED"
  | "DUPLICATE_IGNORED"
  | "IGNORED"
  | "NEEDS_REVIEW"
  | "CONCURRENT_ALREADY_PROCESSED";

export interface ApplyVerifiedPaymentResult {
  outcome: ApplyVerifiedPaymentOutcome;
  eventId: string;
  orderId: string | null;
  entitlementId: string | null;
  reason?: string;
  giftsAwarded?: string[];
}

export interface RefundPaymentOrderInput {
  orderId?: string;
  providerOrderCode?: bigint;
  actorId: string;
  actorRole: "ADMIN" | "WEBHOOK" | "SYSTEM";
  reason: string;
  ipHash?: string | null;
  now?: Date;
}

export interface RefundPaymentOrderResult {
  outcome: "REFUNDED" | "ALREADY_REFUNDED";
  order: PaymentOrderRecord;
  revokedEntitlementId: string | null;
  remainingEntitlementActive: boolean;
  profileIsPremium: boolean;
}

export interface VerifiedRefundWebhookInput {
  provider: PaymentProviderType;
  providerEventId: string;
  providerOrderCode: bigint | null;
  orderId?: string | null;
  amountVnd: number;
  currency?: string;
  reason?: string;
  allowAutoRefund?: boolean;
  occurredAt?: Date;
  rawPayload: unknown;
  now?: Date;
}

export interface ExpireOrdersResult {
  scannedCount: number;
  expiredOrderIds: string[];
  reconciledPaidOrderIds: string[];
  needsReviewOrderIds: string[];
}
