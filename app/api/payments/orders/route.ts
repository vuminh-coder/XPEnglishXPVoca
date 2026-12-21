import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { requireVerifiedEmailForSensitiveAction } from "@/infrastructure/auth/emailVerification";
import { prisma, withPrismaRetry } from "@/infrastructure/database/prisma";
import { createOrder } from "@/features/payments/services/orderService";
import { getPaymentProvider } from "@/features/payments/providers/registry";
import { isPaymentsEnabled } from "@/infrastructure/security/paymentKillSwitch";
import { resolvePaymentsUiVersion } from "@/infrastructure/security/paymentsUiVersion";
import {
  checkDistributedRateLimit,
  handlePaymentRouteError,
  resolveServerAppBaseUrl,
  serializeOrderForClient,
  verifySameOriginCsrf,
} from "@/features/payments/server/security";
import type { PaymentOrderRecord } from "@/features/payments/types";

export const dynamic = "force-dynamic";

const createOrderBodySchema = z
  .object({
    planId: z.enum(["monthly", "yearly"]),
    idempotencyKey: z.string().uuid(),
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

    const emailGate = await requireVerifiedEmailForSensitiveAction(userId, "tạo đơn thanh toán");
    if (!emailGate.verified) {
      return emailGate.response;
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
      return NextResponse.json(
        { success: false, error: "Thông tin gói thanh toán hoặc mã định danh không hợp lệ." },
        { status: 400 }
      );
    }

    const appBaseUrl = resolveServerAppBaseUrl();
    const provider = getPaymentProvider();

    const result = await withPrismaRetry(() =>
      createOrder(
        {
          userId,
          planId: parsed.data.planId,
          idempotencyKey: parsed.data.idempotencyKey,
          provider: provider.providerType,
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
