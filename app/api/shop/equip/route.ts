import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
    }

    if (await isDistributedRateLimited(`shop_equip_${userId}`, 30, 60_000)) {
      return NextResponse.json(
        { error: "Bạn thao tác trang bị quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: "Dữ liệu gửi lên không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const itemId = typeof body?.itemId === "string" ? body.itemId.trim() : "";
    const equip = body?.equip;
    if (!itemId || typeof equip !== "boolean") {
      return NextResponse.json(
        { error: "Dữ liệu trang bị không hợp lệ (cần itemId và equip boolean)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Check if the user has indeed purchased this item
    const purchase = await prisma.purchaseLog.findFirst({
      where: { userId, itemId },
      select: { id: true },
    });

    if (!purchase) {
      return NextResponse.json({ error: "Item not purchased" }, { status: 400, headers: NO_STORE_HEADERS });
    }

    // Determine field to update based on item category
    let updateField: Record<string, string | null> = {};
    if (itemId.includes("frame")) {
      updateField = { activeAvatarFrame: equip ? itemId : null };
    } else if (itemId.includes("bubble")) {
      updateField = { activeChatBubble: equip ? itemId : null };
    } else if (itemId === "premium_owl") {
      updateField = { avatarEmoji: equip ? "🎓" : null };
    } else if (itemId === "cyber_glasses") {
      updateField = { avatarEmoji: equip ? "🕶️" : null };
    } else if (itemId === "golden_badge") {
      updateField = { avatarEmoji: equip ? "👑" : null };
    } else if (itemId === "ielts_champion_cape") {
      updateField = { avatarEmoji: equip ? "🦸" : null };
    } else {
      return NextResponse.json({ error: "Item cannot be equipped" }, { status: 400, headers: NO_STORE_HEADERS });
    }

    // Update profile and log equip state in a transaction
    const txResults = await prisma.$transaction([
      prisma.profile.update({
        where: { id: userId },
        data: updateField,
        select: {
          id: true,
          activeAvatarFrame: true,
          activeChatBubble: true,
          avatarEmoji: true,
        },
      }),
      // Set all other items of same category to unequipped, and update current item
      prisma.purchaseLog.updateMany({
        where: {
          userId,
          itemId: ["premium_owl", "cyber_glasses", "golden_badge", "ielts_champion_cape"].includes(itemId)
            ? { in: ["premium_owl", "cyber_glasses", "golden_badge", "ielts_champion_cape"] }
            : { contains: itemId.includes("frame") ? "frame" : itemId.includes("bubble") ? "bubble" : itemId },
        },
        data: { isEquipped: false },
      }),
      prisma.purchaseLog.updateMany({
        where: { userId, itemId },
        data: { isEquipped: equip },
      }),
    ]);

    const updatedProfile = Array.isArray(txResults)
      ? (txResults[0] as
          | {
              avatarEmoji?: string | null;
              activeAvatarFrame?: string | null;
              activeChatBubble?: string | null;
            }
          | undefined)
      : undefined;

    invalidateDashboardCache(userId);

    return NextResponse.json(
      {
        success: true,
        equipped: equip,
        data: {
          avatarEmoji: updatedProfile?.avatarEmoji ?? null,
          activeAvatarFrame: updatedProfile?.activeAvatarFrame ?? null,
          activeChatBubble: updatedProfile?.activeChatBubble ?? null,
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Error in POST /api/shop/equip:", error);
    const { error: message, status } = handlePrismaError(error);
    return NextResponse.json({ error: message }, { status, headers: NO_STORE_HEADERS });
  }
}
