import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { sanitizeDisplayName } from "@/infrastructure/security/validation";
import { prisma, withPrismaRetry } from "@/infrastructure/database/prisma";
import { getPaymentProvider } from "@/features/payments/providers/registry";
import { PaymentProviderError } from "@/features/payments/providers/types";
import { applyVerifiedPayment } from "@/features/payments/services/orderService";
import {
  checkDistributedRateLimit,
  handlePaymentRouteError,
  serializeOrderForClient,
  verifySameOriginCsrf,
} from "@/features/payments/server/security";
import type { PaymentOrderRecord } from "@/features/payments/types";

export const dynamic = "force-dynamic";

const orderIdSchema = z.string().uuid();
const cancelBodySchema = z
  .object({
    reason: z.string().max(200).optional(),
  })
  .strict();

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId || userId === "local_user" || userId === "guest_user") {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để hủy đơn hàng." },
        { status: 401 }
      );
    }

    if (!verifySameOriginCsrf(req)) {
      return NextResponse.json(
        { success: false, error: "Yêu cầu không hợp lệ về nguồn gốc (CSRF)." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const idCheck = orderIdSchema.safeParse(id);
    if (!idCheck.success) {
      return NextResponse.json(
        { success: false, error: "Mã đơn hàng không hợp lệ." },
        { status: 400 }
      );
    }

    const rl = await checkDistributedRateLimit(`orders_cancel:${userId}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Bạn thao tác hủy đơn quá nhanh." },
        { status: 429, headers: { "Retry-After": String(rl.resetSeconds) } }
      );
    }

    let bodyObj: unknown = {};
    const rawText = await req.text();
    if (rawText.trim()) {
      try {
        bodyObj = JSON.parse(rawText);
      } catch {
        return NextResponse.json(
          { success: false, error: "Dữ liệu gửi lên không hợp lệ." },
          { status: 400 }
        );
      }
    }

    const parsedBody = cancelBodySchema.safeParse(bodyObj);
    if (!parsedBody.success) {
      return NextResponse.json(
        { success: false, error: "Lý do hủy đơn không hợp lệ." },
        { status: 400 }
      );
    }

    const safeReason =
      sanitizeDisplayName(parsedBody.data.reason ?? "", 120) || "Người dùng chủ động hủy đơn";

    const existing = (await withPrismaRetry(() =>
      prisma.paymentOrder.findUnique({ where: { id: idCheck.data } })
    )) as unknown as PaymentOrderRecord | null;

    if (!existing || existing.userId !== userId) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy đơn hàng." },
        { status: 404 }
      );
    }

    if (existing.status === "CANCELLED") {
      return NextResponse.json(
        { success: true, order: serializeOrderForClient(existing) },
        { status: 200 }
      );
    }

    if (existing.status !== "PENDING") {
      return NextResponse.json(
        {
          success: false,
          error: "Đơn hàng không còn ở trạng thái chờ thanh toán nên không thể hủy.",
          code: "ORDER_NOT_PENDING",
        },
        { status: 409 }
      );
    }

    const provider = getPaymentProvider(existing.provider);
    const now = new Date();

    // Verify gateway hasn't already collected funds right before cancelling
    const gatewayStatus = await provider.getStatus(existing.providerOrderCode);
    if (gatewayStatus.status === "PAID" || gatewayStatus.status === "UNDERPAID") {
      await applyVerifiedPayment({
        provider: existing.provider,
        providerEventId:
          gatewayStatus.providerEventId ??
          `cancel_race_${existing.providerOrderCode.toString()}_${gatewayStatus.paidAmountVnd}`,
        providerOrderCode: existing.providerOrderCode,
        orderId: existing.id,
        eventType: "RECONCILE_POLL",
        amountVnd: gatewayStatus.paidAmountVnd,
        currency: existing.currency,
        isIncomingCredit: true,
        receiverAccountMatches: true,
        occurredAt: gatewayStatus.paidAt ?? now,
        rawPayload: gatewayStatus.rawMasked,
        now,
      });

      return NextResponse.json(
        {
          success: false,
          error: "Hệ thống vừa ghi nhận giao dịch chuyển khoản cho đơn hàng này nên không thể hủy.",
          code: "ALREADY_PAID_AT_GATEWAY",
        },
        { status: 409 }
      );
    }

    if (gatewayStatus.status === "PENDING") {
      try {
        await provider.cancel(existing.providerOrderCode, safeReason);
      } catch (err) {
        if (!(err instanceof PaymentProviderError && err.code === "PROVIDER_NOT_FOUND")) {
          throw err;
        }
      }
    }

    const upd = await withPrismaRetry(() =>
      prisma.paymentOrder.updateMany({
        where: { id: existing.id, status: "PENDING" },
        data: {
          status: "CANCELLED",
          cancelledAt: now,
          notes: safeReason,
        },
      })
    );

    if (upd.count !== 1) {
      return NextResponse.json(
        {
          success: false,
          error: "Trạng thái đơn hàng vừa thay đổi. Vui lòng tải lại.",
          code: "ORDER_NOT_PENDING",
        },
        { status: 409 }
      );
    }

    const updatedOrder = (await prisma.paymentOrder.findUnique({
      where: { id: existing.id },
    })) as unknown as PaymentOrderRecord;

    return NextResponse.json(
      { success: true, order: serializeOrderForClient(updatedOrder) },
      { status: 200 }
    );
  } catch (err) {
    return handlePaymentRouteError(err, "POST /api/payments/orders/[id]/cancel");
  }
}
