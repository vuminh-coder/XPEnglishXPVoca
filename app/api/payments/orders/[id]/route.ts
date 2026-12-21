import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUserId, requireAdminUser } from "@/infrastructure/auth/auth";
import { prisma, withPrismaRetry } from "@/infrastructure/database/prisma";
import { getPaymentProvider } from "@/features/payments/providers/registry";
import { getEntitlement } from "@/features/payments/services/entitlementService";
import { applyVerifiedPayment } from "@/features/payments/services/orderService";
import {
  checkDistributedRateLimit,
  handlePaymentRouteError,
  serializeEntitlementForClient,
  serializeOrderForClient,
} from "@/features/payments/server/security";
import type { PaymentOrderRecord } from "@/features/payments/types";

export const dynamic = "force-dynamic";

const SYNC_COOLDOWN_MS = 10_000;
const orderIdSchema = z.string().uuid();

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId || userId === "local_user" || userId === "guest_user") {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để kiểm tra đơn hàng." },
        { status: 401 }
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

    const rl = await checkDistributedRateLimit(`orders_get:${userId}`, 30, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Bạn đang kiểm tra trạng thái quá nhanh." },
        { status: 429, headers: { "Retry-After": String(rl.resetSeconds) } }
      );
    }

    const foundOrder = (await withPrismaRetry(() =>
      prisma.paymentOrder.findUnique({ where: { id: idCheck.data } })
    )) as unknown as PaymentOrderRecord | null;

    if (!foundOrder) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy đơn hàng." },
        { status: 404 }
      );
    }

    if (foundOrder.userId !== userId) {
      const adminCheck = await requireAdminUser(req);
      if (!adminCheck.authorized) {
        return NextResponse.json(
          { success: false, error: "Không tìm thấy đơn hàng." },
          { status: 404 }
        );
      }
    }

    let currentOrder = foundOrder;
    const now = new Date();

    if (currentOrder.status === "PENDING") {
      const dueForSync =
        !currentOrder.lastProviderSyncAt ||
        now.getTime() - currentOrder.lastProviderSyncAt.getTime() >= SYNC_COOLDOWN_MS ||
        now.getTime() >= currentOrder.expiresAt.getTime();

      if (dueForSync) {
        try {
          const provider = getPaymentProvider(currentOrder.provider);
          await prisma.paymentOrder.update({
            where: { id: currentOrder.id },
            data: { lastProviderSyncAt: now },
          });

          const remote = await provider.getStatus(currentOrder.providerOrderCode);

          if (remote.status === "PAID" || remote.status === "UNDERPAID") {
            await applyVerifiedPayment({
              provider: currentOrder.provider,
              providerEventId:
                remote.providerEventId ??
                `poll_sync_${currentOrder.providerOrderCode.toString()}_${remote.paidAmountVnd}`,
              providerOrderCode: currentOrder.providerOrderCode,
              orderId: currentOrder.id,
              eventType: "RECONCILE_POLL",
              amountVnd: remote.paidAmountVnd,
              currency: currentOrder.currency,
              isIncomingCredit: true,
              receiverAccountMatches: true,
              occurredAt: remote.paidAt ?? now,
              rawPayload: remote.rawMasked,
              now,
            });
          } else if (
            now.getTime() > currentOrder.expiresAt.getTime() ||
            remote.status === "EXPIRED"
          ) {
            await prisma.paymentOrder.updateMany({
              where: { id: currentOrder.id, status: "PENDING" },
              data: { status: "EXPIRED" },
            });
          } else if (remote.status === "CANCELLED") {
            await prisma.paymentOrder.updateMany({
              where: { id: currentOrder.id, status: "PENDING" },
              data: { status: "CANCELLED", cancelledAt: now },
            });
          }

          const refreshed = (await prisma.paymentOrder.findUnique({
            where: { id: currentOrder.id },
          })) as unknown as PaymentOrderRecord | null;
          if (refreshed) {
            currentOrder = refreshed;
          }
        } catch {
          // Non-fatal: still evaluate local expiry accurately if gateway cannot respond
          if (now.getTime() > currentOrder.expiresAt.getTime()) {
            await prisma.paymentOrder.updateMany({
              where: { id: currentOrder.id, status: "PENDING" },
              data: { status: "EXPIRED" },
            });
            const refreshed = (await prisma.paymentOrder.findUnique({
              where: { id: currentOrder.id },
            })) as unknown as PaymentOrderRecord | null;
            if (refreshed) {
              currentOrder = refreshed;
            }
          }
        }
      }
    }

    const entitlement = await getEntitlement(currentOrder.userId ?? "guest_user", { now });

    return NextResponse.json(
      {
        success: true,
        order: serializeOrderForClient(currentOrder),
        entitlement: serializeEntitlementForClient(entitlement),
      },
      { status: 200 }
    );
  } catch (err) {
    return handlePaymentRouteError(err, "GET /api/payments/orders/[id]");
  }
}
