import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { sanitizeInput } from "@/infrastructure/security/validation";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

const PROFILE_SAFE_SELECT = {
  id: true,
  fullName: true,
  username: true,
  avatarEmoji: true,
  avatarUrl: true,
  bio: true,
  preferences: true,
  level: true,
  totalXp: true,
  currentStreak: true,
  longestStreak: true,
  minutesStudied: true,
  title: true,
  coins: true,
  streakFreezes: true,
  activeAvatarFrame: true,
  activeChatBubble: true,
  updatedAt: true,
};

function sanitizeUserPreferences(raw: unknown): Record<string, unknown> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const cleaned: Record<string, unknown> = {};
  if (typeof obj.dailyGoal === "number" && Number.isFinite(obj.dailyGoal)) {
    cleaned.dailyGoal = Math.min(100, Math.max(5, Math.round(obj.dailyGoal)));
  }
  if (typeof obj.dailyMinutes === "number" && Number.isFinite(obj.dailyMinutes)) {
    cleaned.dailyMinutes = Math.min(240, Math.max(5, Math.round(obj.dailyMinutes)));
  }
  if (typeof obj.notifyXp === "boolean") cleaned.notifyXp = obj.notifyXp;
  if (typeof obj.notifyChallenge === "boolean") cleaned.notifyChallenge = obj.notifyChallenge;
  if (typeof obj.notifyStreak === "boolean") cleaned.notifyStreak = obj.notifyStreak;
  if (typeof obj.darkMode === "boolean") cleaned.darkMode = obj.darkMode;
  if (typeof obj.hideFromLeaderboard === "boolean") {
    cleaned.hideFromLeaderboard = obj.hideFromLeaderboard;
  }
  if (typeof obj.leaderboardAlias === "string") {
    const trimmed = sanitizeInput(obj.leaderboardAlias.trim()).slice(0, 32);
    cleaned.leaderboardAlias = trimmed;
  }
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
    }

    if (await isDistributedRateLimited(`profile_get_${userId}`, 60, 60_000)) {
      return NextResponse.json(
        { error: "Bạn gửi yêu cầu quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    let profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: PROFILE_SAFE_SELECT,
    });

    if (!profile) {
      // Fetch default user details if profile missing
      const safeSuffix = userId.substring(Math.max(0, userId.length - 8));
      const fullName = "Học viên XP Voca";
      const username = "user_" + safeSuffix;

      // Create a default profile if it doesn't exist
      profile = await prisma.profile.create({
        data: {
          id: userId,
          fullName,
          username,
          avatarEmoji: null,
          level: 1,
          totalXp: 0,
          currentStreak: 1,
          longestStreak: 1,
          minutesStudied: 0,
          title: "Tân Binh",
          coins: 100,
          streakFreezes: 0,
        },
        select: PROFILE_SAFE_SELECT,
      });
    }

    return NextResponse.json({ success: true, data: profile }, { headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json({ error: errorMsg }, { status, headers: NO_STORE_HEADERS });
  }
}

/**
 * Update User Profile (Metadata Only).
 * Strictly prevents Mass-Assignment: totalXp, level, coins, and streak values are server-authoritative
 * and CANNOT be modified directly via this endpoint.
 */
export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
    }

    if (await isDistributedRateLimited(`profile_post_${userId}`, 20, 60_000)) {
      return NextResponse.json(
        { error: "Bạn cập nhật hồ sơ quá nhanh. Vui lòng đợi giây lát." },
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
    const {
      fullName,
      username,
      bio,
      preferences,
      avatarEmoji,
      avatarUrl,
      imageUrl,
      avatar,
      activeAvatarFrame,
      activeChatBubble,
    } = body;

    const rawAvatar = avatarUrl ?? imageUrl ?? avatar;
    const clearAvatarRequested = rawAvatar === null || rawAvatar === "";
    const trimmedAvatar = typeof rawAvatar === "string" ? rawAvatar.trim() : undefined;
    if (trimmedAvatar && !/^(\/[^\s]+|https?:\/\/[^\s]+)$/i.test(trimmedAvatar)) {
      return NextResponse.json(
        { error: "Đường dẫn ảnh đại diện không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const finalAvatar = trimmedAvatar && trimmedAvatar.length > 0 ? trimmedAvatar.slice(0, 500) : undefined;

    let sanitizedFullName: string | undefined = undefined;
    if (fullName !== undefined) {
      sanitizedFullName = sanitizeInput(String(fullName).trim().slice(0, 100));
      if (sanitizedFullName.length < 2) {
        return NextResponse.json(
          { error: "Tên hiển thị cần ít nhất 2 ký tự." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
    }

    let sanitizedUsername: string | undefined = undefined;
    if (username !== undefined) {
      sanitizedUsername = String(username)
        .trim()
        .toLowerCase()
        .replace(/[^a-zA-Z0-9_]/g, "")
        .slice(0, 30);
      if (sanitizedUsername.length < 3) {
        return NextResponse.json(
          { error: "Username cần ít nhất 3 ký tự (chữ cái, số hoặc dấu _)." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
    }

    const sanitizedBio =
      bio !== undefined && bio !== null
        ? sanitizeInput(String(bio).trim().slice(0, 300))
        : undefined;
    const sanitizedPreferences = sanitizeUserPreferences(preferences);
    const rawAvatarEmoji = typeof avatarEmoji === "string" ? avatarEmoji.trim() : undefined;
    const sanitizedAvatarEmoji =
      rawAvatarEmoji === undefined
        ? undefined
        : rawAvatarEmoji === "🔥" || rawAvatarEmoji === "👤" || rawAvatarEmoji === ""
        ? null
        : rawAvatarEmoji.slice(0, 10);

    const safeSuffix = userId.substring(Math.max(0, userId.length - 8));
    const defaultFullName = "Học viên XP Voca";
    const defaultUsername = "user_" + safeSuffix;

    // Ensure sanitizedUsername is unique across other profiles before updating
    if (sanitizedUsername) {
      const conflictProfile = await prisma.profile.findFirst({
        where: {
          username: sanitizedUsername,
          id: { not: userId },
        },
        select: { id: true },
      });
      if (conflictProfile) {
        return NextResponse.json(
          { error: "Tên người dùng (username) này đã được sử dụng. Vui lòng chọn tên khác." },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }
    }

    // Verify cosmetic ownership in PurchaseLog before equipping on profile
    if (activeAvatarFrame !== undefined && activeAvatarFrame !== null) {
      const ownedFrame = await prisma.purchaseLog.findFirst({
        where: { userId, itemId: String(activeAvatarFrame) },
        select: { id: true },
      });
      if (!ownedFrame) {
        return NextResponse.json(
          { error: "Bạn chưa sở hữu khung avatar này trong Kho đồ." },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }
    }

    if (activeChatBubble !== undefined && activeChatBubble !== null) {
      const ownedBubble = await prisma.purchaseLog.findFirst({
        where: { userId, itemId: String(activeChatBubble) },
        select: { id: true },
      });
      if (!ownedBubble) {
        return NextResponse.json(
          { error: "Bạn chưa sở hữu khung chat này trong Kho đồ." },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }
    }

    let mergedPreferences = sanitizedPreferences;
    if (sanitizedPreferences !== undefined && typeof prisma.profile.findUnique === "function") {
      const existingForPrefs = await prisma.profile.findUnique({
        where: { id: userId },
        select: { preferences: true },
      });
      const prevPrefs =
        existingForPrefs?.preferences &&
        typeof existingForPrefs.preferences === "object" &&
        !Array.isArray(existingForPrefs.preferences)
          ? (existingForPrefs.preferences as Record<string, unknown>)
          : {};
      mergedPreferences = { ...prevPrefs, ...sanitizedPreferences };
    }

    const updatedProfile = await prisma.profile.upsert({
      where: { id: userId },
      update: {
        ...(sanitizedFullName ? { fullName: sanitizedFullName } : {}),
        ...(sanitizedUsername ? { username: sanitizedUsername } : {}),
        ...(sanitizedBio !== undefined ? { bio: sanitizedBio } : {}),
        ...(mergedPreferences !== undefined ? { preferences: mergedPreferences as any } : {}),
        ...(sanitizedAvatarEmoji !== undefined ? { avatarEmoji: sanitizedAvatarEmoji } : {}),
        ...(clearAvatarRequested ? { avatarUrl: null } : finalAvatar ? { avatarUrl: finalAvatar } : {}),
        ...(activeAvatarFrame !== undefined ? { activeAvatarFrame } : {}),
        ...(activeChatBubble !== undefined ? { activeChatBubble } : {}),
      },
      create: {
        id: userId,
        fullName: sanitizedFullName || defaultFullName,
        username: sanitizedUsername || defaultUsername,
        ...(sanitizedBio !== undefined ? { bio: sanitizedBio } : {}),
        ...(mergedPreferences !== undefined ? { preferences: mergedPreferences as any } : {}),
        avatarEmoji: sanitizedAvatarEmoji ?? null,
        avatarUrl: finalAvatar || null,
        level: 1,
        totalXp: 0,
        currentStreak: 1,
        longestStreak: 1,
        minutesStudied: 0,
        title: "Tân Binh",
        coins: 100,
        streakFreezes: 0,
      },
      select: PROFILE_SAFE_SELECT,
    });

    invalidateDashboardCache(userId);

    return NextResponse.json({ success: true, data: updatedProfile }, { headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json({ error: errorMsg }, { status, headers: NO_STORE_HEADERS });
  }
}

export async function PATCH(request: Request) {
  return POST(request);
}
