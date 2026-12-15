import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

const ITEM_COSTS: Record<string, number> = {
  streak_freeze: 50,
  double_xp: 100,
  premium_owl: 250,
  energy_boost: 75,
  super_streak_shield: 120,
  cyber_glasses: 200,
  golden_badge: 300,
  ielts_champion_cape: 350,
};

const COSMETIC_ITEM_IDS = new Set([
  "premium_owl",
  "cyber_glasses",
  "golden_badge",
  "ielts_champion_cape",
]);

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
    }

    if (await isDistributedRateLimited(`shop_buy_${userId}`, 20, 60_000)) {
      return NextResponse.json(
        { error: "Bạn thao tác mua hàng quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400, headers: NO_STORE_HEADERS });
    }
    const itemId = typeof body?.itemId === "string" ? body.itemId.trim() : "";

    const cost = ITEM_COSTS[itemId];
    if (cost === undefined) {
      return NextResponse.json({ error: "Invalid item ID" }, { status: 400, headers: NO_STORE_HEADERS });
    }

    // Reject placeholder item cleanly without deducting coins
    if (itemId === "energy_boost") {
      return NextResponse.json(
        { error: "Vật phẩm Bình Tăng Tốc Năng Lượng đang tạm khóa (chưa mở bán)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Execute database updates atomically with conditional balance guard against TOCTOU races
    const result = await prisma.$transaction(async (tx) => {
      if (COSMETIC_ITEM_IDS.has(itemId) && (tx as any).purchaseLog?.findFirst) {
        const alreadyOwned = await tx.purchaseLog.findFirst({
          where: { userId, itemId },
          select: { id: true },
        });
        if (alreadyOwned) {
          throw new Error("Already owned cosmetic");
        }
      }
      const profile = await tx.profile.findUnique({
        where: { id: userId },
        select: { coins: true, streakFreezes: true, doubleXpUntil: true },
      });

      if (!profile) {
        throw new Error("Profile not found");
      }

      if (profile.coins < cost) {
        throw new Error("Insufficient coins");
      }

      const nowMs = Date.now();
      const activeUntilMs = profile.doubleXpUntil ? new Date(profile.doubleXpUntil).getTime() : 0;
      const nextDoubleXpUntil =
        itemId === "double_xp" ? new Date(Math.max(nowMs, activeUntilMs) + 30 * 60_000) : undefined;

      // Atomic conditional debit ensures concurrent requests cannot double-spend coins
      const updateManyFn = (tx.profile as { updateMany?: typeof prisma.profile.updateMany }).updateMany;
      let updatedProfile: { coins: number; streakFreezes: number; doubleXpUntil?: Date | null } | null = null;

      if (typeof updateManyFn === "function") {
        const debitResult = await updateManyFn({
          where: { id: userId, coins: { gte: cost } },
          data: {
            coins: { decrement: cost },
            ...(itemId === "streak_freeze" ? { streakFreezes: { increment: 1 } } : {}),
            ...(itemId === "super_streak_shield" ? { streakFreezes: { increment: 3 } } : {}),
            ...(nextDoubleXpUntil ? { doubleXpUntil: nextDoubleXpUntil } : {}),
          },
        });
        if (debitResult.count === 0) {
          throw new Error("Insufficient coins");
        }
        updatedProfile = await tx.profile.findUnique({
          where: { id: userId },
          select: { coins: true, streakFreezes: true, doubleXpUntil: true },
        });
      } else {
        updatedProfile = await tx.profile.update({
          where: { id: userId },
          data: {
            coins: { decrement: cost },
            ...(itemId === "streak_freeze" ? { streakFreezes: { increment: 1 } } : {}),
            ...(itemId === "super_streak_shield" ? { streakFreezes: { increment: 3 } } : {}),
            ...(nextDoubleXpUntil ? { doubleXpUntil: nextDoubleXpUntil } : {}),
          },
          select: { coins: true, streakFreezes: true, doubleXpUntil: true },
        });
      }

      const resolvedCoins = updatedProfile?.coins ?? profile.coins - cost;
      const resolvedFreezes =
        updatedProfile?.streakFreezes ??
        profile.streakFreezes + (itemId === "streak_freeze" ? 1 : itemId === "super_streak_shield" ? 3 : 0);
      const resolvedDoubleXpUntil = updatedProfile?.doubleXpUntil ?? nextDoubleXpUntil ?? null;

      // Log purchase history
      const log = await tx.purchaseLog.create({
        data: {
          userId,
          itemId,
          cost,
          isEquipped: false,
        },
        select: {
          id: true,
          itemId: true,
          cost: true,
          purchasedAt: true,
          isEquipped: true,
        },
      });

      return {
        coins: resolvedCoins,
        streakFreezes: resolvedFreezes,
        doubleXpUntil: resolvedDoubleXpUntil ? new Date(resolvedDoubleXpUntil).toISOString() : null,
        log,
      };
    });

    invalidateDashboardCache(userId);

    return NextResponse.json(
      {
        success: true,
        coins: result.coins,
        streakFreezes: result.streakFreezes,
        doubleXpUntil: result.doubleXpUntil,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    console.error("Error in POST /api/shop/purchase:", error);
    const errMsg = error instanceof Error ? error.message : "";
    if (errMsg === "Profile not found") {
      return NextResponse.json({ error: "Profile not found" }, { status: 404, headers: NO_STORE_HEADERS });
    }
    if (errMsg === "Insufficient coins") {
      return NextResponse.json({ error: "Insufficient coins" }, { status: 400, headers: NO_STORE_HEADERS });
    }
    if (errMsg === "Already owned cosmetic") {
      return NextResponse.json(
        { error: "Bạn đã sở hữu trang phục vĩnh viễn này rồi." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
    const { error: message, status } = handlePrismaError(error);
    return NextResponse.json({ error: message }, { status, headers: NO_STORE_HEADERS });
  }
}
