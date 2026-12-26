import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { requireVerifiedEmailForSensitiveAction } from "@/infrastructure/auth/emailVerification";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { PLANS } from "@/features/premium/constants";
import { PlanKey } from "@/features/premium/types";
import {
  buildPaymentsDisabledResponsePayload,
  isPaymentsEnabled,
} from "@/infrastructure/security/paymentKillSwitch";

function readReceiverBankConfig(
  env: NodeJS.ProcessEnv | Record<string, string | undefined> = process.env
) {
  const bankId = env.VIETQR_BANK_ID?.trim() || "";
  const bankName = env.VIETQR_BANK_NAME?.trim() || "";
  const bankCopyValue = env.VIETQR_BANK_COPY?.trim() || bankName;
  const accountNo = env.VIETQR_ACCOUNT_NO?.trim() || "";
  const accountName = env.VIETQR_ACCOUNT_NAME?.trim() || "";

  if (!bankId || !bankName || !accountNo || !accountName) {
    return null;
  }

  return { bankId, bankName, bankCopyValue, accountNo, accountName };
}

function buildPaymentsMisconfiguredResponse() {
  return NextResponse.json(
    {
      success: false,
      code: "PAYMENTS_MISCONFIGURED",
      error: "Hệ thống chưa cấu hình đầy đủ thông tin tài khoản nhận thanh toán.",
    },
    { status: 503 }
  );
}

/**
 * Checks whether the current user's subscription order has been confirmed via webhook or Admin.
 */
export async function GET(req: NextRequest) {
  try {
    if (!isPaymentsEnabled()) {
      return NextResponse.json(buildPaymentsDisabledResponsePayload(), { status: 503 });
    }

    const userId = await getAuthenticatedUserId(req);
    if (!userId || userId === "local_user" || userId === "guest_user" || userId.startsWith("local_user")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!readReceiverBankConfig()) {
      return buildPaymentsMisconfiguredResponse();
    }

    const [profile, orders] = await Promise.all([
      prisma.profile.findUnique({
        where: { id: userId },
        select: {
          isPremium: true,
          premiumTier: true,
          premiumStartedAt: true,
          premiumExpiresAt: true,
          streakFreezes: true,
        },
      }),
      prisma.subscriptionOrder.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          planKey: true,
          amount: true,
          transferSyntax: true,
          status: true,
          paymentMethod: true,
          durationMonths: true,
          activatedAt: true,
          expiresAt: true,
          createdAt: true,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      isPremium: Boolean(profile?.isPremium),
      profile,
      order: orders[0] || null,
      orders,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải trạng thái thanh toán.") },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isPaymentsEnabled()) {
      return NextResponse.json(buildPaymentsDisabledResponsePayload(), { status: 503 });
    }

    const userId = await getAuthenticatedUserId(req);
    if (!userId || userId === "local_user" || userId === "guest_user" || userId.startsWith("local_user")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const planKey = body?.planKey as PlanKey;

    if (!planKey || !PLANS[planKey]) {
      return NextResponse.json(
        { error: "Invalid plan key. Must be 'monthly', 'yearly', or 'lifetime'." },
        { status: 400 }
      );
    }

    const receiverConfig = readReceiverBankConfig();
    if (!receiverConfig) {
      return buildPaymentsMisconfiguredResponse();
    }

    const emailGate = await requireVerifiedEmailForSensitiveAction(
      userId,
      "nâng cấp tài khoản Premium"
    );
    if (!emailGate.verified) {
      return emailGate.response;
    }

    const planConfig = PLANS[planKey];
    const userSuffix = userId.startsWith("usr_")
      ? userId.replace(/[^a-zA-Z0-9]/g, "").slice(-8).toUpperCase()
      : userId.slice(0, 8).toUpperCase();
    let transferSyntax = `XP PRO ${userSuffix}`;

    const durationMonths = planKey === "yearly" ? 15 : planKey === "monthly" ? 1 : 999;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins checkout session window

    // Reuse or create a pending order for this user
    let order = await prisma.subscriptionOrder.findFirst({
      where: {
        userId,
        planKey,
        status: "pending",
      },
    });

    if (!order) {
      // Check if this transferSyntax is already claimed by another order
      const existingWithSyntax = await prisma.subscriptionOrder.findUnique({
        where: { transferSyntax },
        select: { id: true, userId: true, status: true },
      });

      if (existingWithSyntax) {
        const salt = Math.random().toString(36).substring(2, 6).toUpperCase();
        transferSyntax = `XP PRO ${userSuffix}_${salt}`;
      }

      order = await prisma.subscriptionOrder.create({
        data: {
          userId,
          planKey,
          amount: planConfig.totalPriceNum,
          currency: "VND",
          transferSyntax,
          status: "pending",
          paymentMethod: "vietqr",
          durationMonths,
          expiresAt,
        },
      });
    }

    // Generate bank transfer QR strictly from validated server-only receiver configuration
    const name = encodeURIComponent(receiverConfig.accountName);
    const desc = encodeURIComponent(order.transferSyntax);
    const vietQrUrl = `https://img.vietqr.io/image/${encodeURIComponent(receiverConfig.bankId)}-${encodeURIComponent(receiverConfig.accountNo)}-compact2.png?amount=${order.amount}&addInfo=${desc}&accountName=${name}`;

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        planKey: order.planKey,
        amount: order.amount,
        transferSyntax: order.transferSyntax,
        status: order.status,
        vietQrUrl,
        qrImageUrl: vietQrUrl,
        bankName: receiverConfig.bankName,
        bankCopyValue: receiverConfig.bankCopyValue,
        accountNo: receiverConfig.accountNo,
        accountName: receiverConfig.accountName,
        expiresAt: order.expiresAt,
        durationMonths: order.durationMonths,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể khởi tạo phiên thanh toán.") },
      { status: 500 }
    );
  }
}
