import { NextResponse } from "next/server";
import { prisma, withPrismaRetry } from "@/infrastructure/database/prisma";
import { isPaymentsEnabled } from "@/infrastructure/security/paymentKillSwitch";
import { resolvePaymentsUiVersion } from "@/infrastructure/security/paymentsUiVersion";
import { handlePaymentRouteError } from "@/features/payments/server/security";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const plans = await withPrismaRetry(() =>
      prisma.planCatalog.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      })
    );

    return NextResponse.json(
      {
        success: true,
        paymentsEnabled: isPaymentsEnabled(),
        paymentsUiVersion: resolvePaymentsUiVersion(),
        plans: plans.map((plan) => ({
          id: plan.id,
          name: plan.name,
          badge: plan.badge,
          durationDays: plan.durationDays,
          isLifetime: plan.isLifetime,
          amountVnd: plan.amountVnd,
          streakFreezesGift: plan.streakFreezesGift,
          unlockItems: Array.isArray(plan.unlockItemsJson) ? plan.unlockItemsJson : [],
        })),
      },
      { status: 200 }
    );
  } catch (err) {
    return handlePaymentRouteError(err, "GET /api/payments/plans");
  }
}
