import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { withPrismaRetry } from "@/infrastructure/database/prisma";
import { getEntitlement } from "@/features/payments/services/entitlementService";
import {
  checkDistributedRateLimit,
  handlePaymentRouteError,
  serializeEntitlementForClient,
} from "@/features/payments/server/security";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId || userId === "local_user" || userId === "guest_user") {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để kiểm tra quyền lợi." },
        { status: 401 }
      );
    }

    const rl = await checkDistributedRateLimit(`entitlement_get:${userId}`, 60, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Bạn đang kiểm tra quá nhanh. Vui lòng thử lại sau." },
        { status: 429, headers: { "Retry-After": String(rl.resetSeconds) } }
      );
    }

    const summary = await withPrismaRetry(() => getEntitlement(userId));

    return NextResponse.json(
      {
        success: true,
        entitlement: serializeEntitlementForClient(summary),
      },
      { status: 200 }
    );
  } catch (err) {
    return handlePaymentRouteError(err, "GET /api/payments/entitlement");
  }
}
