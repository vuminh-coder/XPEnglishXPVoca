import { NextResponse } from "next/server";
import { isPayloadTooLarge } from "@/infrastructure/security/validation";
import {
  buildPaymentsDisabledResponsePayload,
  isAutoRefundWebhookEnabled,
  isPaymentsEnabled,
} from "@/infrastructure/security/paymentKillSwitch";
import { getPaymentProvider } from "@/features/payments/providers/registry";
import { PaymentProviderError } from "@/features/payments/providers/types";
import {
  applyVerifiedPayment,
  applyVerifiedRefundWebhook,
} from "@/features/payments/services/orderService";
import {
  MAX_WEBHOOK_BODY_BYTES,
  checkDistributedRateLimit,
  handlePaymentRouteError,
} from "@/features/payments/server/security";
import type { PaymentProviderType } from "@/features/payments/types";

export const dynamic = "force-dynamic";

function resolveProviderTypeFromParam(raw: string): PaymentProviderType | null {
  const normalized = raw.trim().toLowerCase();
  if (normalized === "payos") return "PAYOS";
  return null;
}

/**
 * Reads webhook raw body stream strictly ONCE with a hard byte cap (64 KB).
 * Never calls req.clone() and does not throttle shared gateway NAT IPs.
 */
async function readRawBodyOnceWithCap(
  req: Request,
  maxBytes: number
): Promise<{ tooLarge: true } | { tooLarge: false; rawBody: string }> {
  if (isPayloadTooLarge(req.headers.get("content-length"), maxBytes)) {
    return { tooLarge: true };
  }

  if (!req.body) {
    const rawBody = await req.text();
    if (Buffer.byteLength(rawBody, "utf8") > maxBytes) {
      return { tooLarge: true };
    }
    return { tooLarge: false, rawBody };
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel().catch(() => {});
      return { tooLarge: true };
    }
    chunks.push(value);
  }

  const rawBody = Buffer.concat(chunks, totalBytes).toString("utf8");
  return { tooLarge: false, rawBody };
}

export async function POST(
  req: Request,
  context: { params: Promise<{ provider: string }> }
) {
  try {
    if (!isPaymentsEnabled()) {
      return NextResponse.json(buildPaymentsDisabledResponsePayload(), {
        status: 503,
      });
    }

    const { provider: providerParam } = await context.params;
    const providerType = resolveProviderTypeFromParam(providerParam);
    if (!providerType) {
      return NextResponse.json(
        { success: false, error: "Unsupported payment provider." },
        { status: 404 }
      );
    }

    const bodyRead = await readRawBodyOnceWithCap(req, MAX_WEBHOOK_BODY_BYTES);
    if (bodyRead.tooLarge) {
      return NextResponse.json(
        { success: false, error: "Webhook payload exceeds maximum allowed size." },
        { status: 413 }
      );
    }
    const rawBody = bodyRead.rawBody;

    const headers: Record<string, string | undefined> = {};
    req.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });

    const provider = getPaymentProvider(providerType);
    const verified = await provider.verifyWebhook({
      rawBody,
      headers,
    });

    if (verified.status === "MALFORMED_PAYLOAD") {
      return NextResponse.json(
        { success: false, error: "Invalid webhook payload." },
        { status: 400 }
      );
    }

    if (verified.status === "INVALID_SIGNATURE") {
      // Track signature errors for observability without leaking secrets or expected signature
      void checkDistributedRateLimit(`webhook_bad_sig:${providerType}`, 1000, 300_000).catch(
        () => {}
      );
      console.warn(`[Webhook ${providerType}] Invalid signature rejected.`);
      return NextResponse.json(
        { success: false, error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    if (verified.status === "VERIFICATION_PROBE") {
      return NextResponse.json(
        { success: true, probe: true },
        { status: 200 }
      );
    }

    if (verified.status === "VALID_REFUND") {
      const event = verified.event;
      const refundSettlement = await applyVerifiedRefundWebhook({
        provider: event.provider,
        providerEventId: event.providerEventId,
        providerOrderCode: event.providerOrderCode,
        amountVnd: event.amountVnd,
        currency: event.currency,
        allowAutoRefund: isAutoRefundWebhookEnabled(),
        reason: "Hoàn tiền tự động từ webhook cổng thanh toán.",
        occurredAt: event.occurredAt,
        rawPayload: event.maskedPayload,
      });

      return NextResponse.json(
        {
          success: true,
          outcome: refundSettlement.outcome,
        },
        { status: 200 }
      );
    }

    const event = verified.event;
    const settlement = await applyVerifiedPayment(
      {
        provider: event.provider,
        providerEventId: event.providerEventId,
        providerOrderCode: event.providerOrderCode,
        amountVnd: event.amountVnd,
        currency: event.currency,
        isIncomingCredit: event.isIncomingCredit,
        receiverAccountMatches: event.receiverAccountMatches,
        occurredAt: event.occurredAt,
        rawPayload: event.maskedPayload,
      },
      {
        confirmWithProviderStatus: async (order) => {
          try {
            const liveStatus = await provider.getStatus(order.providerOrderCode);
            return {
              confirmedPaid: liveStatus.status === "PAID",
              paidAmountVnd: liveStatus.paidAmountVnd,
              providerStatus: liveStatus.status,
            };
          } catch (err) {
            if (err instanceof PaymentProviderError && !err.retryable) {
              return {
                confirmedPaid: false,
                providerStatus: err.code,
              };
            }
            throw err;
          }
        },
      }
    );

    return NextResponse.json(
      {
        success: true,
        outcome: settlement.outcome,
      },
      { status: 200 }
    );
  } catch (err) {
    return handlePaymentRouteError(err, "POST /api/payments/webhooks");
  }
}
