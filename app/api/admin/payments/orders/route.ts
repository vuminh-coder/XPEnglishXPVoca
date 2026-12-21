import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/infrastructure/auth/auth";
import { prisma, withPrismaRetry } from "@/infrastructure/database/prisma";
import {
  checkDistributedRateLimit,
  handlePaymentRouteError,
  serializeOrderForClient,
} from "@/features/payments/server/security";
import type { PaymentOrderRecord } from "@/features/payments/types";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

const listAdminOrdersQuerySchema = z.object({
  status: z
    .enum([
      "PENDING",
      "PAID",
      "EXPIRED",
      "CANCELLED",
      "FAILED",
      "NEEDS_REVIEW",
      "REFUNDED",
    ])
    .optional(),
  limit: z.coerce.number().int().min(1).max(50).default(25),
});

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdminUser(req);
    if (!admin.authorized) {
      return admin.response;
    }

    const rl = await checkDistributedRateLimit(
      `admin_orders_list:${admin.userId}`,
      60,
      60_000
    );
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Bạn đang truy vấn quá nhanh. Vui lòng thử lại sau." },
        { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": String(rl.resetSeconds) } }
      );
    }

    const url = new URL(req.url);
    const parsedQuery = listAdminOrdersQuerySchema.safeParse({
      status: url.searchParams.get("status") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });
    if (!parsedQuery.success) {
      return NextResponse.json(
        { success: false, error: "Tham số truy vấn không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const orders = await withPrismaRetry(() =>
      prisma.paymentOrder.findMany({
        where: parsedQuery.data.status ? { status: parsedQuery.data.status } : undefined,
        orderBy: { createdAt: "desc" },
        take: parsedQuery.data.limit,
        include: {
          user: {
            select: {
              username: true,
              fullName: true,
              email: true,
            },
          },
          entitlement: {
            select: {
              id: true,
              status: true,
              endsAt: true,
              isLifetime: true,
              revokedAt: true,
              revokeReason: true,
            },
          },
        },
      })
    );

    const serializedOrders = orders.map((order) => {
      const rec = order as unknown as PaymentOrderRecord & {
        user?: {
          username: string | null;
          fullName: string | null;
          email: string | null;
        } | null;
        entitlement?: {
          id: string;
          status: string;
          endsAt: Date | null;
          isLifetime: boolean;
          revokedAt: Date | null;
          revokeReason: string | null;
        } | null;
      };
      return {
        ...serializeOrderForClient(rec),
        user: rec.user ?? null,
        entitlement: rec.entitlement
          ? {
              id: rec.entitlement.id,
              status: rec.entitlement.status,
              endsAt: rec.entitlement.endsAt ? rec.entitlement.endsAt.toISOString() : null,
              isLifetime: rec.entitlement.isLifetime,
              revokedAt: rec.entitlement.revokedAt ? rec.entitlement.revokedAt.toISOString() : null,
              revokeReason: rec.entitlement.revokeReason,
            }
          : null,
      };
    });

    return NextResponse.json(
      {
        success: true,
        orders: serializedOrders,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return handlePaymentRouteError(err, "GET /api/admin/payments/orders");
  }
}
