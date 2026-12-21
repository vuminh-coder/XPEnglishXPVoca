import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";

export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.subscriptionOrder.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        planKey: true,
        amount: true,
        currency: true,
        transferSyntax: true,
        status: true,
        paymentMethod: true,
        durationMonths: true,
        createdAt: true,
        activatedAt: true,
        expiresAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: orders,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải lịch sử giao dịch lúc này.") },
      { status: 500 }
    );
  }
}
