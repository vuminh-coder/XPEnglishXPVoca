import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { activateVerifiedSubscription } from "@/features/premium/services/subscriptionActivation";
import { PlanKey } from "@/features/premium/types";
import {
  buildPaymentsDisabledResponsePayload,
  isPaymentsEnabled,
} from "@/infrastructure/security/paymentKillSwitch";

function safeEqualFixedDigest(candidate: string | null | undefined, expected: string): boolean {
  const cleanCandidate = candidate?.trim();
  const cleanExpected = expected.trim();
  if (!cleanCandidate || !cleanExpected) return false;

  const a = crypto.createHash("sha256").update(cleanCandidate).digest();
  const b = crypto.createHash("sha256").update(cleanExpected).digest();
  return crypto.timingSafeEqual(a, b);
}

function verifyWebhookToken(req: NextRequest, rawBody: string): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim() || process.env.SEPAY_WEBHOOK_TOKEN?.trim();
  if (!secret) {
    return false;
  }

  const authHeader = req.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  const headerToken = req.headers.get("x-webhook-secret")?.trim() || req.headers.get("x-api-key")?.trim();
  const signature = req.headers.get("x-webhook-signature")?.trim()?.toLowerCase();

  if (safeEqualFixedDigest(bearerToken, secret)) {
    return true;
  }

  if (safeEqualFixedDigest(headerToken, secret)) {
    return true;
  }

  if (signature && /^[0-9a-f]{64}$/.test(signature)) {
    const expectedHmac = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    return crypto.timingSafeEqual(
      Buffer.from(signature, "hex"),
      Buffer.from(expectedHmac, "hex")
    );
  }

  return false;
}

/**
 * Payment Webhook Receiver (VietQR / SePay / Casso / PayOS)
 * Matches incoming bank transfer content against pending SubscriptionOrder.transferSyntax.
 */
export async function POST(req: NextRequest) {
  try {
    if (!isPaymentsEnabled()) {
      return NextResponse.json(buildPaymentsDisabledResponsePayload(), { status: 503 });
    }

    const rawBody = await req.text();
    if (!verifyWebhookToken(req, rawBody)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized webhook signature" },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody) as {
      transferSyntax?: string;
      content?: string;
      description?: string;
      amount?: number;
      transferAmount?: number;
    };

    const rawText = String(payload.transferSyntax || payload.content || payload.description || "");
    const amount = Number(payload.amount ?? payload.transferAmount ?? 0);

    const match = rawText.toUpperCase().match(/XP\s*PRO\s*[A-Z0-9_]+/);
    if (!match) {
      return NextResponse.json(
        { success: false, error: "Transfer syntax not found in webhook payload" },
        { status: 400 }
      );
    }

    const normalizedSyntax = match[0].replace(/\s+/g, " ").trim();
    const order = await prisma.subscriptionOrder.findFirst({
      where: {
        transferSyntax: normalizedSyntax,
        status: "pending",
      },
      orderBy: { createdAt: "desc" },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Pending order not found for transfer syntax" },
        { status: 404 }
      );
    }

    if (!order.userId) {
      return NextResponse.json(
        { success: false, error: "Order user account was deleted/anonymized" },
        { status: 409 }
      );
    }

    if (amount < order.amount) {
      return NextResponse.json(
        { success: false, error: "Paid amount is less than order amount" },
        { status: 400 }
      );
    }

    const activation = await activateVerifiedSubscription({
      orderId: order.id,
      userId: order.userId,
      planKey: order.planKey as PlanKey,
      paidAmount: amount,
    });

    return NextResponse.json({
      success: true,
      alreadyCompleted: activation.alreadyCompleted,
      orderId: activation.order.id,
      userId: activation.profile.id,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: safeApiErrorMessage(error, "Xử lý webhook thất bại.") },
      { status: 500 }
    );
  }
}
