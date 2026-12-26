import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { requireVerifiedEmailForSensitiveAction } from "@/infrastructure/auth/emailVerification";
import { prisma, withPrismaRetry } from "@/infrastructure/database/prisma";
import { createOrder } from "@/features/payments/services/orderService";
import { getPaymentProvider } from "@/features/payments/providers/registry";
import { hashValueForAudit } from "@/infrastructure/security/auditLog";
import { isPaymentsEnabled } from "@/infrastructure/security/paymentKillSwitch";
import { resolvePaymentsUiVersion } from "@/infrastructure/security/paymentsUiVersion";
import { getTrustedClientIp } from "@/infrastructure/security/validation";
import {
  checkDistributedRateLimit,
  handlePaymentRouteError,
  resolveServerAppBaseUrl,
  serializeOrderForClient,
  verifySameOriginCsrf,
} from "@/features/payments/server/security";
import type { PaymentOrderRecord } from "@/features/payments/types";

export const dynamic = "force-dynamic";

const ADULT_OR_GUARDIAN_PURCHASE_STATEMENT =
  "Tôi từ 18 tuổi trở lên, hoặc đã được cha mẹ/người giám hộ đồng ý mua gói này";

const createOrderBodySchema = z
  .object({
    planId: z.enum(["monthly", "yearly"]),
    idempotencyKey: z.string().uuid(),
    adultOrGuardianConfirmed: z.literal(true),
  })
  .strict();

const listOrdersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(10),
});

export async function GET(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId || userId === "local_user" || userId === "guest_user") {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để xem đơn hàng." },
        { status: 401 }
      );
    }

    const rl = await checkDistributedRateLimit(`orders_list:${userId}`, 30, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Bạn đang tải danh sách quá nhanh. Vui lòng chờ giây lát." },
        { status: 429, headers: { "Retry-After": String(rl.resetSeconds) } }
      );
    }

    const url = new URL(req.url);
    const parsedQuery = listOrdersQuerySchema.safeParse({
      limit: url.searchParams.get("limit") ?? undefined,
    });
    if (!parsedQuery.success) {
      return NextResponse.json(
        { success: false, error: "Tham số truy vấn không hợp lệ." },
        { status: 400 }
      );
    }

    const orders = await withPrismaRetry(() =>
      prisma.paymentOrder.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: parsedQuery.data.limit,
      })
    );

    return NextResponse.json(
      {
        success: true,
        paymentsUiVersion: resolvePaymentsUiVersion(),
        orders: (orders as unknown as PaymentOrderRecord[]).map(serializeOrderForClient),
      },
      { status: 200 }
    );
  } catch (err) {
    return handlePaymentRouteError(err, "GET /api/payments/orders");
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId || userId === "local_user" || userId === "guest_user" || userId.startsWith("local_user")) {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để tạo đơn thanh toán." },
        { status: 401 }
      );
    }

    if (!verifySameOriginCsrf(req)) {
      return NextResponse.json(
        { success: false, error: "Yêu cầu không hợp lệ về nguồn gốc (CSRF)." },
        { status: 403 }
      );
    }

    if (!isPaymentsEnabled()) {
      return NextResponse.json(
        {
          success: false,
          error: "Cổng thanh toán đang tạm bảo trì. Vui lòng quay lại sau.",
          code: "PAYMENTS_DISABLED",
        },
        { status: 503 }
      );
    }

    const rlMinute = await checkDistributedRateLimit(`orders_create_m:${userId}`, 6, 60_000);
    if (!rlMinute.allowed) {
      return NextResponse.json(
        { success: false, error: "Bạn thao tác tạo đơn quá nhanh. Vui lòng thử lại sau." },
        { status: 429, headers: { "Retry-After": String(rlMinute.resetSeconds) } }
      );
    }

    const rlHour = await checkDistributedRateLimit(`orders_create_h:${userId}`, 15, 3_600_000);
    if (!rlHour.allowed) {
      return NextResponse.json(
        { success: false, error: "Bạn đã đạt giới hạn tạo đơn trong giờ. Vui lòng thử lại sau." },
        { status: 429, headers: { "Retry-After": String(rlHour.resetSeconds) } }
      );
    }

    const emailGate = await requireVerifiedEmailForSensitiveAction(
      userId,
      "nâng cấp tài khoản Premium"
    );
    if (!emailGate.verified) {
      return emailGate.response;
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Nội dung yêu cầu không phải JSON hợp lệ." },
        { status: 400 }
      );
    }

    const parsed = createOrderBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      const onlyConsentFailed =
        parsed.error.issues.length === 1 &&
        parsed.error.issues[0]?.path?.[0] === "adultOrGuardianConfirmed";
      if (onlyConsentFailed) {
        return NextResponse.json(
          {
            success: false,
            code: "PURCHASE_AGE_CONSENT_REQUIRED",
            error:
              "Vui lòng xác nhận bạn từ 18 tuổi trở lên, hoặc đã được cha mẹ/người giám hộ đồng ý mua gói này.",
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, error: "Thông tin gói thanh toán hoặc mã định danh không hợp lệ." },
        { status: 400 }
      );
    }

    const consentConfirmedAt = new Date();
    const consentMetadata = {
      adultOrGuardianConfirmed: true,
      confirmedAt: consentConfirmedAt.toISOString(),
      statement: ADULT_OR_GUARDIAN_PURCHASE_STATEMENT,
    };

    const appBaseUrl = resolveServerAppBaseUrl();
    const provider = getPaymentProvider();

    const result = await withPrismaRetry(() =>
      createOrder(
        {
          userId,
          planId: parsed.data.planId,
          idempotencyKey: parsed.data.idempotencyKey,
          provider: provider.providerType,
          purchaseConsentNotes: JSON.stringify(consentMetadata),
        },
        {
          initializeProviderLink: async (payload) =>
            provider.createPayment({
              orderId: payload.orderId,
              providerOrderCode: payload.providerOrderCode,
              amountVnd: payload.amountVnd,
              description: payload.description,
              planName: payload.planName,
              expiresAt: payload.expiresAt,
              appBaseUrl,
            }),
        }
      )
    );

    if (typeof (prisma as { auditLog?: { create?: unknown } }).auditLog?.create === "function") {
      const clientIp = getTrustedClientIp(req);
      await prisma.auditLog
        .create({
          data: {
            actorId: userId,
            actorRole: "USER",
            action: "PAYMENT_PURCHASE_CONSENT_CONFIRMED",
            targetType: "PaymentOrder",
            targetId: result.order.id,
            reason: ADULT_OR_GUARDIAN_PURCHASE_STATEMENT,
            ipHash: clientIp ? hashValueForAudit(clientIp) : null,
            metadata: {
              ...consentMetadata,
              orderId: result.order.id,
              planId: parsed.data.planId,
              providerOrderCode: result.order.providerOrderCode.toString(),
              created: result.created,
              reusedBy: result.reusedBy,
            } as Prisma.InputJsonValue,
          },
        })
        .catch(() => {});
    }

    return NextResponse.json(
      {
        success: true,
        created: result.created,
        reusedBy: result.reusedBy,
        order: serializeOrderForClient(result.order),
      },
      { status: result.created ? 201 : 200 }
    );
  } catch (err) {
    return handlePaymentRouteError(err, "POST /api/payments/orders");
  }
}
