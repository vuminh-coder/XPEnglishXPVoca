import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { formatCleanName } from "@/shared/utils/formatName";
import {
  buildCommunityErrorResponse,
  COMMUNITY_NO_STORE_HEADERS,
} from "@/features/community/utils/communityServerReward";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (isRateLimited(`friends_search_${userId}`, 30, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn tìm kiếm quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    if (!query.trim()) {
      return NextResponse.json(
        { success: true, data: [] },
        { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const cleanQuery = query.trim().slice(0, 80).toLowerCase();

    // Require auth and return minimal non-PII fields (strip username, email, totalXp)
    const matchedProfiles = await prisma.profile.findMany({
      where: {
        AND: [
          { id: { not: userId } },
          {
            OR: [
              { fullName: { contains: cleanQuery, mode: "insensitive" } },
              { username: { contains: cleanQuery, mode: "insensitive" } },
            ],
          },
        ],
      },
      select: {
        id: true,
        fullName: true,
        level: true,
        title: true,
        avatarEmoji: true,
      },
      take: 10,
    });

    const formattedData = matchedProfiles.map((p) => ({
      id: p.id,
      fullName: p.fullName ? formatCleanName(p.fullName) : "Học viên XP",
      level: p.level,
      title: p.title,
      avatarEmoji: p.avatarEmoji || "🦉",
    }));

    return NextResponse.json(
      { success: true, data: formattedData },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể tìm kiếm người dùng lúc này.");
  }
}
