import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { LEVEL_TITLES } from "@/shared/constants";
import {
  aggregateSkillMinutes,
  buildShopInventory,
  buildTitleProgression,
  evaluateAchievements,
} from "@/features/profile/services/achievementCatalog";
import type { ProfileOverviewResponse } from "@/features/profile/types";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
    }

    if (await isDistributedRateLimited(`profile_overview_${userId}`, 60, 60_000)) {
      return NextResponse.json(
        { error: "Bạn gửi yêu cầu quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const cacheKey = `profile_overview:${userId}`;
    const cached = memoryCache.get<ProfileOverviewResponse>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          success: true,
          cached: true,
          data: cached,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        level: true,
        totalXp: true,
        currentStreak: true,
        longestStreak: true,
        minutesStudied: true,
        avatarEmoji: true,
        avatarUrl: true,
        bio: true,
        preferences: true,
        title: true,
        coins: true,
        streakFreezes: true,
        role: true,
        isPremium: true,
        premiumTier: true,
        activeAvatarFrame: true,
        activeChatBubble: true,
        doubleXpUntil: true,
        studyPlan: {
          select: {
            targetExam: true,
            targetScore: true,
            targetDate: true,
            currentLevel: true,
            weeklyHours: true,
          },
        },
        dailySkillPractices: {
          select: {
            skill: true,
            minutes: true,
          },
          orderBy: { date: "desc" },
          take: 365,
        },
        purchaseLogs: {
          select: {
            itemId: true,
            isEquipped: true,
          },
          orderBy: { purchasedAt: "desc" },
          take: 200,
        },
        matchHistories: {
          where: { result: "WIN" },
          select: { id: true },
          take: 500,
        },
        _count: {
          select: {
            vocabularies: { where: { proficiency: { gt: 0 } } },
            examAttempts: { where: { status: "COMPLETED" } },
            matchHistories: true,
            listeningProgresses: { where: { status: "COMPLETED" } },
            sentFriendships: { where: { status: "ACCEPTED" } },
            receivedFriendships: { where: { status: "ACCEPTED" } },
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404, headers: NO_STORE_HEADERS });
    }

    const wordsLearned = profile._count?.vocabularies ?? 0;
    const examsCompleted = profile._count?.examAttempts ?? 0;
    const pvpMatches = profile._count?.matchHistories ?? 0;
    const pvpWins = profile.matchHistories?.length ?? 0;
    const listeningCompleted = profile._count?.listeningProgresses ?? 0;
    const friendsCount =
      (profile._count?.sentFriendships ?? 0) + (profile._count?.receivedFriendships ?? 0);
    const shopPurchasesCount = profile.purchaseLogs?.length ?? 0;

    const skillMinutes = aggregateSkillMinutes(profile.dailySkillPractices ?? []);
    const totalTrackedSkillMinutes =
      skillMinutes.dictation +
      skillMinutes.shadowing +
      skillMinutes.speaking +
      skillMinutes.vocab +
      skillMinutes.writing;

    const effectiveMinutesStudied = Math.max(
      profile.minutesStudied ?? 0,
      totalTrackedSkillMinutes
    );

    const achievements = evaluateAchievements({
      totalXp: profile.totalXp ?? 0,
      level: profile.level ?? 1,
      currentStreak: profile.currentStreak ?? 0,
      longestStreak: profile.longestStreak ?? 0,
      wordsLearned,
      minutesStudied: effectiveMinutesStudied,
      streakFreezes: profile.streakFreezes ?? 0,
      examsCompleted,
      pvpMatches,
      pvpWins,
      listeningCompleted,
      friendsCount,
      shopPurchasesCount,
      coins: profile.coins ?? 0,
    });

    const unlockedAchievementsCount = achievements.filter((item) => item.unlocked).length;
    const titleProgression = buildTitleProgression(profile.level ?? 1);
    const sanitizedEmoji =
      profile.avatarEmoji === "🔥" || profile.avatarEmoji === "👤"
        ? ""
        : profile.avatarEmoji ?? "";

    const inventory = buildShopInventory(
      profile.purchaseLogs ?? [],
      profile.activeAvatarFrame ?? null,
      profile.activeChatBubble ?? null,
      sanitizedEmoji
    );

    const resolvedTitle =
      LEVEL_TITLES[profile.level ?? 1] || profile.title || "Tân Binh";

    const responseData: ProfileOverviewResponse = {
      profile: {
        id: profile.id,
        username: profile.username || "",
        fullName: profile.fullName || "Học viên XP Voca",
        email: profile.email || "",
        level: profile.level ?? 1,
        totalXp: profile.totalXp ?? 0,
        currentStreak: profile.currentStreak ?? 0,
        longestStreak: profile.longestStreak ?? 0,
        minutesStudied: effectiveMinutesStudied,
        avatarEmoji: sanitizedEmoji,
        avatarUrl: profile.avatarUrl ?? null,
        bio: profile.bio || "",
        preferences: (profile.preferences as Record<string, unknown> | null) ?? null,
        title: resolvedTitle,
        coins: profile.coins ?? 0,
        streakFreezes: profile.streakFreezes ?? 0,
        role: profile.role || "USER",
        isPremium: Boolean(profile.isPremium),
        premiumTier: profile.premiumTier ?? null,
        activeAvatarFrame: profile.activeAvatarFrame ?? null,
        activeChatBubble: profile.activeChatBubble ?? null,
        doubleXpUntil: profile.doubleXpUntil ? profile.doubleXpUntil.toISOString() : null,
        wordsLearned,
      },
      stats: {
        wordsLearned,
        examsCompleted,
        pvpMatches,
        pvpWins,
        listeningCompleted,
        friendsCount,
        shopPurchasesCount,
      },
      skillMinutes,
      achievements,
      unlockedAchievementsCount,
      titleProgression,
      inventory,
      studyGoal: profile.studyPlan
        ? {
            targetExam: profile.studyPlan.targetExam,
            targetScore: profile.studyPlan.targetScore ?? null,
            targetDate: profile.studyPlan.targetDate
              ? profile.studyPlan.targetDate.toISOString()
              : null,
            currentLevel: profile.studyPlan.currentLevel ?? null,
            weeklyHours: profile.studyPlan.weeklyHours,
            dailyMinutesTarget: Math.max(
              15,
              Math.round((profile.studyPlan.weeklyHours * 60) / 7)
            ),
          }
        : null,
    };

    memoryCache.set(cacheKey, responseData, 60);

    return NextResponse.json(
      {
        success: true,
        cached: false,
        data: responseData,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    const { error: message, status } = handlePrismaError(error);
    return NextResponse.json({ error: message }, { status, headers: NO_STORE_HEADERS });
  }
}
