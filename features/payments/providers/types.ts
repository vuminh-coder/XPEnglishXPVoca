import type { PaymentProviderType } from "../types";

export type ProviderRuntimeMode = "live" | "sandbox" | "mock";

export type ProviderNormalizedStatus =
  | "PENDING"
  | "PAID"
  | "UNDERPAID"
  | "CANCELLED"
  | "EXPIRED"
  | "PROCESSING"
  | "FAILED"
  | "REFUNDED";

export type PaymentProviderErrorCode =
  | "PROVIDER_CONFIG_MISSING"
  | "PROVIDER_MODE_FORBIDDEN"
  | "PROVIDER_UNAVAILABLE"
  | "PROVIDER_RATE_LIMITED"
  | "PROVIDER_BAD_REQUEST"
  | "PROVIDER_NOT_FOUND"
  | "PROVIDER_INVALID_RESPONSE_SIGNATURE";

export class PaymentProviderError extends Error {
  public readonly code: PaymentProviderErrorCode;
  public readonly retryable: boolean;
  public readonly statusHint: number;

  constructor(
    code: PaymentProviderErrorCode,
    message: string,
    options: { retryable: boolean; statusHint?: number }
  ) {
    super(message);
    this.name = "PaymentProviderError";
    this.code = code;
    this.retryable = options.retryable;
    this.statusHint = options.statusHint ?? (options.retryable ? 503 : 502);
  }
}

export interface ProviderCreatePaymentInput {
  orderId: string;
  providerOrderCode: bigint;
  amountVnd: number;
  description: string;
  planName: string;
  expiresAt: Date;
  appBaseUrl: string;
}

export interface ProviderCreatePaymentOutput {
  providerPaymentLinkId: string | null;
  checkoutUrl: string | null;
  qrCodeData: string | null;
  transferSyntax: string;
  bin?: string | null;
  accountNumberMasked?: string | null;
}

export interface ProviderWebhookVerifyInput {
  rawBody: string;
  headers: Record<string, string | undefined>;
  expectedAccountNumber?: string | null;
  now?: Date;
}

export interface NormalizedWebhookPaymentEvent {
  provider: PaymentProviderType;
  providerEventId: string;
  providerOrderCode: bigint;
  amountVnd: number;
  currency: string;
  isIncomingCredit: boolean;
  receiverAccountMatches: boolean;
  occurredAt: Date;
  maskedPayload: Record<string, unknown>;
}

export type ProviderWebhookVerifyOutput =
  | {
      status: "VALID_PAYMENT";
      event: NormalizedWebhookPaymentEvent;
    }
  | {
      status: "VALID_REFUND";
      event: NormalizedWebhookPaymentEvent;
    }
  | {
      status: "VERIFICATION_PROBE";
      provider: PaymentProviderType;
      maskedPayload: Record<string, unknown>;
    }
  | {
      status: "INVALID_SIGNATURE";
      reason: string;
    }
  | {
      status: "MALFORMED_PAYLOAD";
      reason: string;
    };

export interface ProviderOrderStatusOutput {
  providerOrderCode: bigint;
  status: ProviderNormalizedStatus;
  amountVnd: number;
  paidAmountVnd: number;
  remainingAmountVnd: number;
  providerEventId: string | null;
  paidAt: Date | null;
  rawMasked: Record<string, unknown>;
}

export interface ProviderCancelOutput {
  providerOrderCode: bigint;
  status: ProviderNormalizedStatus;
  cancelledAt: Date | null;
}

export interface PaymentProvider {
  readonly providerType: PaymentProviderType;
  readonly providerMode: ProviderRuntimeMode;
  createPayment(input: ProviderCreatePaymentInput): Promise<ProviderCreatePaymentOutput>;
  verifyWebhook(input: ProviderWebhookVerifyInput): Promise<ProviderWebhookVerifyOutput>;
  getStatus(orderCode: bigint): Promise<ProviderOrderStatusOutput>;
  cancel(orderCode: bigint, reason?: string): Promise<ProviderCancelOutput>;
}
