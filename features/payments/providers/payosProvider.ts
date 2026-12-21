import { createHmac, timingSafeEqual } from "node:crypto";
import {
  BadRequestError,
  ConnectionError,
  ConnectionTimeoutError,
  ForbiddenError,
  InternalServerError,
  InvalidSignatureError,
  NotFoundError,
  PayOS,
  PayOSError,
  TooManyRequestError,
  UnauthorizedError,
  WebhookError,
} from "@payos/node";
import type { Webhook as PayOSWebhook } from "@payos/node";
import { z } from "zod";
import {
  maskAccountNumber,
  redactSensitivePayload,
} from "../services/redaction";
import {
  PaymentProvider,
  PaymentProviderError,
  ProviderCancelOutput,
  ProviderCreatePaymentInput,
  ProviderCreatePaymentOutput,
  ProviderNormalizedStatus,
  ProviderOrderStatusOutput,
  ProviderRuntimeMode,
  ProviderWebhookVerifyInput,
  ProviderWebhookVerifyOutput,
} from "./types";

const PAYOS_TEST_PROBE_ORDER_CODE = 123;
const HEX_64_REGEX = /^[0-9a-f]{64}$/i;

const payosEnvelopeSchema = z.object({
  code: z.string(),
  desc: z.string(),
  success: z.boolean(),
  data: z.record(z.string(), z.unknown()),
  signature: z.string(),
});

function sortObjectKeys(obj: Record<string, unknown>): Record<string, unknown> {
  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(obj).sort()) {
    sorted[key] = obj[key];
  }
  return sorted;
}

/**
 * Computes PayOS canonical query-string HMAC-SHA256 digest over an object's sorted keys.
 */
export function buildPayosSortedQuerySignature(
  data: Record<string, unknown>,
  checksumKey: string
): string {
  const sorted = sortObjectKeys(data);
  const queryString = Object.keys(sorted)
    .filter((key) => sorted[key] !== undefined)
    .map((key) => {
      let value = sorted[key];
      if (Array.isArray(value)) {
        value = JSON.stringify(
          value.map((item) =>
            item && typeof item === "object" && !Array.isArray(item)
              ? sortObjectKeys(item as Record<string, unknown>)
              : item
          )
        );
      }
      if (
        value === null ||
        value === undefined ||
        value === "undefined" ||
        value === "null"
      ) {
        value = "";
      }
      return `${key}=${String(value)}`;
    })
    .join("&");

  return createHmac("sha256", checksumKey).update(queryString).digest("hex");
}

/**
 * Constant-time comparison of two SHA-256 hex strings over decoded 32-byte buffers.
 */
export function timingSafeHexEqual(expectedHex: string, candidateHex: string): boolean {
  if (!HEX_64_REGEX.test(expectedHex) || !HEX_64_REGEX.test(candidateHex)) {
    return false;
  }
  const a = Buffer.from(expectedHex.toLowerCase(), "hex");
  const b = Buffer.from(candidateHex.toLowerCase(), "hex");
  if (a.length !== 32 || b.length !== 32) {
    return false;
  }
  return timingSafeEqual(a, b);
}

/**
 * Converts PayOS Vietnam local timestamp ("YYYY-MM-DD HH:MM:SS" UTC+7) into a validated UTC Date.
 */
export function parsePayosDateTimeToUtc(raw: string | null | undefined): Date | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);

  if (
    year < 2020 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59
  ) {
    return null;
  }

  // Verify calendar validity (rejects e.g. 2026-02-31)
  const utcCheck = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  if (
    utcCheck.getUTCFullYear() !== year ||
    utcCheck.getUTCMonth() !== month - 1 ||
    utcCheck.getUTCDate() !== day
  ) {
    return null;
  }

  const isoWithOffset = `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}+07:00`;
  const parsedMs = Date.parse(isoWithOffset);
  return Number.isNaN(parsedMs) ? null : new Date(parsedMs);
}

export function sanitizePayosDescription(raw: string): string {
  const cleaned = raw
    .replace(/=/g, " ")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return (cleaned || "XP ENGLISH VIP").slice(0, 25);
}

function buildCheckoutUrls(appBaseUrl: string, orderId: string): {
  returnUrl: string;
  cancelUrl: string;
} {
  let origin: string;
  try {
    origin = new URL(appBaseUrl).origin;
  } catch {
    throw new PaymentProviderError(
      "PROVIDER_CONFIG_MISSING",
      "URL ứng dụng nội bộ không hợp lệ để tạo đường dẫn quay lại.",
      { retryable: false, statusHint: 500 }
    );
  }
  const encodedOrderId = encodeURIComponent(orderId);
  return {
    returnUrl: `${origin}/premium/checkout?orderId=${encodedOrderId}&result=return`,
    cancelUrl: `${origin}/premium/checkout?orderId=${encodedOrderId}&result=cancel`,
  };
}

function mapPayosSdkError(err: unknown): PaymentProviderError {
  if (err instanceof PaymentProviderError) {
    return err;
  }
  if (err instanceof InvalidSignatureError) {
    return new PaymentProviderError(
      "PROVIDER_INVALID_RESPONSE_SIGNATURE",
      "Chữ ký phản hồi từ PayOS không hợp lệ.",
      { retryable: false, statusHint: 502 }
    );
  }
  if (
    err instanceof ConnectionTimeoutError ||
    err instanceof ConnectionError ||
    err instanceof TooManyRequestError ||
    err instanceof InternalServerError
  ) {
    const code =
      err instanceof TooManyRequestError ? "PROVIDER_RATE_LIMITED" : "PROVIDER_UNAVAILABLE";
    return new PaymentProviderError(
      code,
      "Cổng thanh toán PayOS đang bận hoặc không phản hồi.",
      { retryable: true, statusHint: 503 }
    );
  }
  if (err instanceof NotFoundError) {
    return new PaymentProviderError(
      "PROVIDER_NOT_FOUND",
      "Không tìm thấy yêu cầu thanh toán trên PayOS.",
      { retryable: false, statusHint: 404 }
    );
  }
  if (
    err instanceof UnauthorizedError ||
    err instanceof ForbiddenError ||
    err instanceof BadRequestError
  ) {
    return new PaymentProviderError(
      "PROVIDER_BAD_REQUEST",
      "Yêu cầu tới cổng thanh toán bị từ chối.",
      { retryable: false, statusHint: 502 }
    );
  }
  if (err instanceof PayOSError) {
    return new PaymentProviderError(
      "PROVIDER_UNAVAILABLE",
      "Lỗi giao tiếp cổng thanh toán PayOS.",
      { retryable: true, statusHint: 503 }
    );
  }
  return new PaymentProviderError(
    "PROVIDER_UNAVAILABLE",
    "Lỗi không xác định khi gọi PayOS.",
    { retryable: true, statusHint: 503 }
  );
}

export interface PayOSProviderConfig {
  clientId: string;
  apiKey: string;
  checksumKey: string;
  expectedAccountNumber?: string | null;
  mode?: Exclude<ProviderRuntimeMode, "mock">;
  baseURL?: string | null;
  timeoutMs?: number;
  maxRetries?: number;
  fetchImpl?: typeof fetch;
}

export class PayOSProvider implements PaymentProvider {
  public readonly providerType = "PAYOS" as const;
  public readonly providerMode: ProviderRuntimeMode;
  private readonly checksumKey: string;
  private readonly expectedAccountNumber: string | null;
  private readonly client: PayOS;

  constructor(config: PayOSProviderConfig) {
    if (!config.clientId?.trim() || !config.apiKey?.trim() || !config.checksumKey?.trim()) {
      throw new PaymentProviderError(
        "PROVIDER_CONFIG_MISSING",
        "Thiếu thông tin cấu hình PAYOS_CLIENT_ID, PAYOS_API_KEY hoặc PAYOS_CHECKSUM_KEY.",
        { retryable: false, statusHint: 500 }
      );
    }

    this.providerMode = config.mode ?? "sandbox";
    this.checksumKey = config.checksumKey.trim();
    this.expectedAccountNumber = config.expectedAccountNumber?.trim() || null;

    const redactedSdkLogger = {
      error: (message: string, ...rest: unknown[]) => {
        console.error(
          "[payos-sdk:error]",
          String(redactSensitivePayload(message)),
          redactSensitivePayload(rest)
        );
      },
      warn: (message: string, ...rest: unknown[]) => {
        console.warn(
          "[payos-sdk:warn]",
          String(redactSensitivePayload(message)),
          redactSensitivePayload(rest)
        );
      },
      info: () => {},
      debug: () => {},
    };

    this.client = new PayOS({
      clientId: config.clientId.trim(),
      apiKey: config.apiKey.trim(),
      checksumKey: this.checksumKey,
      baseURL: config.baseURL ?? undefined,
      timeout: config.timeoutMs ?? 5000,
      maxRetries: config.maxRetries ?? 1,
      logLevel: "warn",
      logger: redactedSdkLogger,
      fetch: config.fetchImpl,
    });
  }

  public async createPayment(
    input: ProviderCreatePaymentInput
  ): Promise<ProviderCreatePaymentOutput> {
    if (!Number.isInteger(input.amountVnd) || input.amountVnd <= 0) {
      throw new PaymentProviderError(
        "PROVIDER_BAD_REQUEST",
        "Số tiền tạo link thanh toán phải là số nguyên VND dương.",
        { retryable: false, statusHint: 400 }
      );
    }

    const orderCodeNum = Number(input.providerOrderCode);
    if (!Number.isSafeInteger(orderCodeNum) || orderCodeNum <= 0) {
      throw new PaymentProviderError(
        "PROVIDER_BAD_REQUEST",
        "Mã đơn hàng PayOS vượt phạm vi số nguyên an toàn.",
        { retryable: false, statusHint: 400 }
      );
    }

    const { returnUrl, cancelUrl } = buildCheckoutUrls(input.appBaseUrl, input.orderId);
    const description = sanitizePayosDescription(input.description);
    const expiredAt = Math.floor(input.expiresAt.getTime() / 1000);

    try {
      const response = await this.client.paymentRequests.create({
        orderCode: orderCodeNum,
        amount: input.amountVnd,
        description,
        cancelUrl,
        returnUrl,
        expiredAt,
        items: [
          {
            name: input.planName.slice(0, 60),
            quantity: 1,
            price: input.amountVnd,
          },
        ],
      });

      return {
        providerPaymentLinkId: response.paymentLinkId || null,
        checkoutUrl: response.checkoutUrl || null,
        qrCodeData: response.qrCode || null,
        transferSyntax: response.description || description,
        bin: response.bin || null,
        accountNumberMasked: maskAccountNumber(response.accountNumber),
      };
    } catch (err) {
      throw mapPayosSdkError(err);
    }
  }

  public async verifyWebhook(
    input: ProviderWebhookVerifyInput
  ): Promise<ProviderWebhookVerifyOutput> {
    const rawBody = input.rawBody?.trim();
    if (!rawBody || rawBody.includes('"__proto__"')) {
      return {
        status: "MALFORMED_PAYLOAD",
        reason: "Nội dung webhook rỗng hoặc chứa khóa không hợp lệ.",
      };
    }

    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawBody);
    } catch {
      return {
        status: "MALFORMED_PAYLOAD",
        reason: "Payload webhook không phải JSON hợp lệ.",
      };
    }

    const envelopeResult = payosEnvelopeSchema.safeParse(rawJson);
    if (!envelopeResult.success) {
      return {
        status: "MALFORMED_PAYLOAD",
        reason: "Cấu trúc phong bì webhook PayOS không hợp lệ.",
      };
    }

    const envelope = envelopeResult.data;
    const expectedSig = buildPayosSortedQuerySignature(envelope.data, this.checksumKey);

    // 1. Constant-time SHA-256 hex check over canonical data payload
    if (!timingSafeHexEqual(expectedSig, envelope.signature)) {
      return {
        status: "INVALID_SIGNATURE",
        reason: "Chữ ký HMAC-SHA256 webhook PayOS không khớp.",
      };
    }

    // 2. SDK structural + cryptographic double-verification
    let verifiedData;
    try {
      verifiedData = await this.client.webhooks.verify(envelope as unknown as PayOSWebhook);
    } catch (err) {
      if (err instanceof WebhookError) {
        const msg = err.message.toLowerCase();
        if (msg.includes("signature") || msg.includes("integrity")) {
          return { status: "INVALID_SIGNATURE", reason: err.message };
        }
        return { status: "MALFORMED_PAYLOAD", reason: err.message };
      }
      return {
        status: "MALFORMED_PAYLOAD",
        reason: "Lỗi xác thực dữ liệu webhook.",
      };
    }

    const maskedPayload = (redactSensitivePayload(envelope) ?? {}) as Record<string, unknown>;

    // 3. Validly signed PayOS URL confirmation probe (orderCode = 123)
    if (verifiedData.orderCode === PAYOS_TEST_PROBE_ORDER_CODE) {
      return {
        status: "VERIFICATION_PROBE",
        provider: "PAYOS",
        maskedPayload,
      };
    }

    const expectedAccount = input.expectedAccountNumber?.trim() || this.expectedAccountNumber;
    const receiverAccountMatches = expectedAccount
      ? verifiedData.accountNumber.trim() === expectedAccount
      : true;

    const isIncomingCredit =
      envelope.success === true &&
      envelope.code === "00" &&
      verifiedData.code === "00";

    const occurredAt =
      parsePayosDateTimeToUtc(verifiedData.transactionDateTime) ??
      input.now ??
      new Date();

    const eventSuffix =
      verifiedData.reference?.trim() || verifiedData.paymentLinkId?.trim();
    const providerEventId = `${verifiedData.orderCode}:${eventSuffix}`;

    const refundCodes = new Set(["REFUND", "REFUNDED", "REVERSED", "CHARGEBACK"]);
    const isRefundEvent =
      refundCodes.has(envelope.code.trim().toUpperCase()) ||
      refundCodes.has(verifiedData.code.trim().toUpperCase()) ||
      verifiedData.amount < 0;

    if (isRefundEvent) {
      return {
        status: "VALID_REFUND",
        event: {
          provider: "PAYOS",
          providerEventId,
          providerOrderCode: BigInt(verifiedData.orderCode),
          amountVnd: Math.abs(verifiedData.amount),
          currency: verifiedData.currency || "VND",
          isIncomingCredit: false,
          receiverAccountMatches,
          occurredAt,
          maskedPayload,
        },
      };
    }

    return {
      status: "VALID_PAYMENT",
      event: {
        provider: "PAYOS",
        providerEventId,
        providerOrderCode: BigInt(verifiedData.orderCode),
        amountVnd: verifiedData.amount,
        currency: verifiedData.currency || "VND",
        isIncomingCredit,
        receiverAccountMatches,
        occurredAt,
        maskedPayload,
      },
    };
  }

  public async getStatus(orderCode: bigint): Promise<ProviderOrderStatusOutput> {
    const orderCodeNum = Number(orderCode);
    if (!Number.isSafeInteger(orderCodeNum) || orderCodeNum <= 0) {
      throw new PaymentProviderError(
        "PROVIDER_BAD_REQUEST",
        "Mã đơn hàng không hợp lệ.",
        { retryable: false, statusHint: 400 }
      );
    }

    try {
      const link = await this.client.paymentRequests.get(orderCodeNum);
      const firstTx = link.transactions?.[0] ?? null;
      const paidAt = firstTx
        ? parsePayosDateTimeToUtc(firstTx.transactionDateTime)
        : null;
      const providerEventId = firstTx?.reference?.trim()
        ? `${link.orderCode}:${firstTx.reference.trim()}`
        : null;

      return {
        providerOrderCode: BigInt(link.orderCode),
        status: link.status as ProviderNormalizedStatus,
        amountVnd: link.amount,
        paidAmountVnd: link.amountPaid,
        remainingAmountVnd: link.amountRemaining,
        providerEventId,
        paidAt,
        rawMasked: (redactSensitivePayload(link) ?? {}) as Record<string, unknown>,
      };
    } catch (err) {
      throw mapPayosSdkError(err);
    }
  }

  public async cancel(orderCode: bigint, reason?: string): Promise<ProviderCancelOutput> {
    const orderCodeNum = Number(orderCode);
    if (!Number.isSafeInteger(orderCodeNum) || orderCodeNum <= 0) {
      throw new PaymentProviderError(
        "PROVIDER_BAD_REQUEST",
        "Mã đơn hàng không hợp lệ.",
        { retryable: false, statusHint: 400 }
      );
    }

    const safeReason = reason?.trim().slice(0, 120) || "Người dùng hủy đơn";
    try {
      const link = await this.client.paymentRequests.cancel(orderCodeNum, safeReason);
      return {
        providerOrderCode: BigInt(link.orderCode),
        status: link.status as ProviderNormalizedStatus,
        cancelledAt: link.canceledAt ? new Date(link.canceledAt) : new Date(),
      };
    } catch (err) {
      throw mapPayosSdkError(err);
    }
  }
}
