import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId, requireAdminUser } from "@/infrastructure/auth/auth";
import { requireVerifiedEmailForSensitiveAction } from "@/infrastructure/auth/emailVerification";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { PLANS } from "@/features/premium/constants";
import { PlanKey } from "@/features/premium/types";
import { activateVerifiedSubscription } from "@/features/premium/services/subscriptionActivation";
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

function hasValidWebhookSecret(req: NextRequest): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (!secret) return false;
  const header = req.headers.get("x-webhook-secret")?.trim();
  return safeEqualFixedDigest(header, secret);
}

/**
 * Subscription Confirmation Endpoint (Hardened).
 * Self-service VIP activation by unprivileged clients is strictly prohibited.
 * Only an authenticated ADMIN (approving a pending order) or a signed PAYMENT_WEBHOOK_SECRET caller can activate VIP.
 */
export async function POST(req: NextRequest) {
  try {
    if (!isPaymentsEnabled()) {
      return NextResponse.json(buildPaymentsDisabledResponsePayload(), { status: 503 });
    }

    const body = await req.json().catch(() => ({}));
    const planKey = (body?.planKey || "yearly") as PlanKey;
    const orderId = typeof body?.orderId === "string" ? body.orderId : undefined;
    const requestedUserId = typeof body?.userId === "string" ? body.userId : undefined;

    if (!PLANS[planKey]) {
      return NextResponse.json({ error: "Invalid plan key" }, { status: 400 });
    }

    // 1. Authorized internal webhook bypass check — requires valid numeric paidAmount >= plan price
    if (hasValidWebhookSecret(req) && requestedUserId) {
      const rawPaidAmount = body?.paidAmount ?? body?.amount;
      if (
        typeof rawPaidAmount !== "number" ||
        !Number.isFinite(rawPaidAmount) ||
        rawPaidAmount <= 0 ||
        rawPaidAmount < PLANS[planKey].totalPriceNum
      ) {
        return NextResponse.json(
          { error: "Thiếu hoặc số tiền thanh toán không đủ mức quy định của gói." },
          { status: 400 }
        );
      }

      const activation = await activateVerifiedSubscription({
        orderId,
        userId: requestedUserId,
        planKey,
        paidAmount: rawPaidAmount,
      });
      return NextResponse.json({
        success: true,
        message: "Kích hoạt Premium thành công qua đối soát thanh toán.",
        data: {
          isPremium: activation.profile.isPremium,
          premiumTier: activation.profile.premiumTier,
          premiumExpiresAt: activation.profile.premiumExpiresAt,
          streakFreezes: activation.profile.streakFreezes,
          orderId: activation.order.id,
          giftsAwarded: activation.giftsAwarded,
        },
      });
    }

    // 2. Check authenticated caller
    const callerId = await getAuthenticatedUserId(req);
    if (!callerId || callerId === "local_user" || callerId === "guest_user" || callerId.startsWith("local_user")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 3. Admin manual approval or rejection flow
    const adminCheck = await requireAdminUser(req);
    if (adminCheck.authorized) {
      if (body?.action === "reject" && orderId) {
        await prisma.subscriptionOrder.updateMany({
          where: { id: orderId, status: "pending" },
          data: { status: "cancelled" },
        });
        return NextResponse.json({
          success: true,
          message: "Đã hủy đơn nâng cấp VIP chờ đối soát.",
        });
      }

      let adminPaidAmount: number | undefined;
      if (body?.paidAmount !== undefined || body?.amount !== undefined) {
        const candidate = body?.paidAmount ?? body?.amount;
        if (
          typeof candidate !== "number" ||
          !Number.isFinite(candidate) ||
          candidate <= 0 ||
          candidate < PLANS[planKey].totalPriceNum
        ) {
          return NextResponse.json(
            { error: "Số tiền thanh toán gửi kèm không hợp lệ hoặc không đủ." },
            { status: 400 }
          );
        }
        adminPaidAmount = candidate;
      }

      const targetUserId = requestedUserId || callerId;
      const activation = await activateVerifiedSubscription({
        orderId,
        userId: targetUserId,
        planKey,
        ...(adminPaidAmount !== undefined ? { paidAmount: adminPaidAmount } : {}),
      });

      return NextResponse.json({
        success: true,
        message: `Admin đã phê duyệt kích hoạt gói ${PLANS[planKey].name} thành công.`,
        data: {
          isPremium: activation.profile.isPremium,
          premiumTier: activation.profile.premiumTier,
          premiumExpiresAt: activation.profile.premiumExpiresAt,
          streakFreezes: activation.profile.streakFreezes,
          orderId: activation.order.id,
          giftsAwarded: activation.giftsAwarded,
        },
      });
    }

    // 4. Unprivileged learner request -> require verified email before creating/checking upgrade order (still never grants VIP)
    const emailGate = await requireVerifiedEmailForSensitiveAction(
      callerId,
      "nâng cấp tài khoản Premium"
    );
    if (!emailGate.verified) {
      return emailGate.response;
    }

    const existingPendingOrder = await prisma.subscriptionOrder.findFirst({
      where: { userId: callerId, status: "pending" },
      orderBy: { createdAt: "desc" },
      select: { id: true, transferSyntax: true, status: true, amount: true },
    });

    let pendingOrder = existingPendingOrder;
    if (!pendingOrder) {
      const userSuffix = callerId.replace(/[^a-zA-Z0-9]/g, "").slice(-8).toUpperCase();
      const salt = Math.random().toString(36).substring(2, 6).toUpperCase();
      const durationMonths = planKey === "yearly" ? 15 : planKey === "monthly" ? 1 : 999;
      pendingOrder = await prisma.subscriptionOrder.create({
        data: {
          userId: callerId,
          planKey,
          amount: PLANS[planKey].totalPriceNum,
          currency: "VND",
          transferSyntax: `XP PRO ${userSuffix}_${salt}`,
          status: "pending",
          paymentMethod: "vietqr",
          durationMonths,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
        select: { id: true, transferSyntax: true, status: true, amount: true },
      });
    }

    return NextResponse.json(
      {
        success: false,
        pendingVerification: true,
        error: "Đơn hàng đang chờ đối soát giao dịch ngân hàng hoặc Admin phê duyệt.",
        order: pendingOrder,
      },
      { status: 403 }
    );
  } catch (error: any) {
    const msg = error instanceof Error ? error.message : "";
    if (
      msg.includes("Insufficient payment amount") ||
      msg.includes("planKey mismatch")
    ) {
      return NextResponse.json(
        { error: "Số tiền hoặc thông tin gói thanh toán không hợp lệ." },
        { status: 400 }
      );
    }
    if (msg.includes("does not belong to user")) {
      return NextResponse.json(
        { error: "Đơn thanh toán không thuộc tài khoản được chỉ định." },
        { status: 403 }
      );
    }
    if (msg.includes("order not found")) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn thanh toán cần kích hoạt." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Xác nhận thanh toán thất bại.") },
      { status: 500 }
    );
  }
}
