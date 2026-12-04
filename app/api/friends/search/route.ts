import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    if (!query.trim()) {
      return NextResponse.json({ success: true, data: [] });
    }

    const cleanQuery = query.trim().toLowerCase();

    // High-speed search in Profile table filtering out current user
    const matchedProfiles = await prisma.profile.findMany({
      where: {
        AND: [
          userId ? { id: { not: userId } } : {},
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
        username: true,
        level: true,
        title: true,
        totalXp: true,
        avatarEmoji: true,
      },
      take: 10,
    });

    const formattedData = matchedProfiles.map((p) => ({
      id: p.id,
      fullName: p.fullName || p.username || "Học viên XP",
      username: p.username || "user",
      level: p.level,
      title: p.title,
      xp: p.totalXp,
      avatarEmoji: p.avatarEmoji || "🦉",
    }));

    return NextResponse.json({ success: true, data: formattedData });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tìm kiếm người dùng lúc này.") },
      { status: 500 }
    );
  }
}
