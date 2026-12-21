import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/infrastructure/auth/auth";
import { withPrismaRetry } from "@/infrastructure/database/prisma";
import { hashValueForAudit } from "@/infrastructure/security/auditLog";
import { getTrustedClientIp, sanitizeDisplayName } from "@/infrastructure/security/validation";
import { getEntitlement } from "@/features/payments/services/entitlementService";
import { refundPaymentOrder } from "@/features/payments/services/orderService";
import {
  checkDistributedRateLimit,
  handlePaymentRouteError,
  serializeEntitlementForClient,
  serializeOrderForClient,
  verifySameOriginCsrf,
} from "@/features/payments/server/security";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

const orderIdSchema = z.string().uuid();
const refundBodySchema = z
  .object({
    reason: z.string().trim().min(3).max(400),
  })
  .strict();

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminUser(req);
    if (!admin.authorized) {
      return admin.response;
    }

    if (!verifySameOriginCsrf(req)) {
      return NextResponse.json(
        { success: false, error: "Yêu cầu không hợp lệ về nguồn gốc (CSRF)." },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const rl = await checkDistributedRateLimit(
      `admin_orders_refund:${admin.userId}`,
      20,
      60_000
    );
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Bạn thao tác hoàn tiền quá nhanh. Vui lòng thử lại sau." },
        { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": String(rl.resetSeconds) } }
      );
    }

    const { id } = await context.params;
    const idCheck = orderIdSchema.safeParse(id);
    if (!idCheck.success) {
      return NextResponse.json(
        { success: false, error: "Mã đơn hàng không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Nội dung yêu cầu không phải JSON hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const parsedBody = refundBodySchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        { success: false, error: "Vui lòng cung cấp lý do hoàn tiền hợp lệ (tối thiểu 3 ký tự)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const safeReason = sanitizeDisplayName(parsedBody.data.reason, 400);
    if (safeReason.length < 3) {
      return NextResponse.json(
        { success: false, error: "Lý do hoàn tiền không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const clientIp = getTrustedClientIp(req);
    const result = await withPrismaRetry(() =>
      refundPaymentOrder({
        orderId: idCheck.data,
        actorId: admin.userId,
        actorRole: "ADMIN",
        reason: safeReason,
        ipHash: clientIp ? hashValueForAudit(clientIp) : null,
      })
    );

    const entitlement = result.order.userId
      ? await withPrismaRetry(() => getEntitlement(result.order.userId!))
      : {
          isPremium: false,
          planId: null,
          startsAt: null,
          endsAt: null,
          isLifetime: false,
          remainingDays: null,
          source: null,
          activeEntitlementIds: [],
        };

    return NextResponse.json(
      {
        success: true,
        alreadyRefunded: result.outcome === "ALREADY_REFUNDED",
        revokedEntitlementId: result.revokedEntitlementId,
        order: serializeOrderForClient(result.order),
        entitlement: serializeEntitlementForClient(entitlement),
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return handlePaymentRouteError(err, "POST /api/admin/payments/orders/[id]/refund");
  }
}
