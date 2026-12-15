import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
    }

    if (await isDistributedRateLimited(`shop_inv_${userId}`, 60, 60_000)) {
      return NextResponse.json(
        { error: "Bạn gửi yêu cầu quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: {
        coins: true,
        streakFreezes: true,
        doubleXpUntil: true,
        activeAvatarFrame: true,
        activeChatBubble: true,
      },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404, headers: NO_STORE_HEADERS });
    }

    const purchaseLogs = await prisma.purchaseLog.findMany({
      where: { userId },
      take: 100,
      orderBy: { purchasedAt: "desc" },
      select: {
        itemId: true,
        cost: true,
        purchasedAt: true,
        isEquipped: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        coins: profile.coins,
        streakFreezes: profile.streakFreezes,
        doubleXpUntil: profile.doubleXpUntil ? profile.doubleXpUntil.toISOString() : null,
        activeAvatarFrame: profile.activeAvatarFrame,
        activeChatBubble: profile.activeChatBubble,
        purchaseLogs,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error in GET /api/shop/inventory:", error);
    const { error: message, status } = handlePrismaError(error);
    return NextResponse.json({ error: message }, { status, headers: NO_STORE_HEADERS });
  }
}
