import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { invalidateGrammarServerCaches } from "@/features/grammar/utils/grammarServerCache";
import { safeApiErrorMessage, sanitizeInput } from "@/infrastructure/security/validation";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { consumeDailyCounterQuota } from "@/infrastructure/security/telemetryGuard";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { calculateLevelProgression } from "@/shared/utils/xp";
import { GRAMMAR_TOPICS, getGrammarTopicById } from "@/features/grammar/data/grammarTopics";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const MAX_DAILY_GRAMMAR_REPLAY_XP = 20;

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);

    if (userId && (await isDistributedRateLimited(`ai_grammar_progress_${userId}`, 30, 60 * 1000))) {
      return NextResponse.json(
        { error: "Too many requests." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: "Dữ liệu gửi lên không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { topicId, score, xpEarned } = body || {};

    if (!topicId || score === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const sanitizedTopicId = sanitizeInput(String(topicId).trim().slice(0, 100));
    const matchedTopic = getGrammarTopicById(sanitizedTopicId);
    if (!matchedTopic) {
      return NextResponse.json(
        { error: "Chuyên đề ngữ pháp không tồn tại." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const canonicalTopicId = matchedTopic.id;
    const canonicalLevel = matchedTopic.level;
    const numericScore = typeof score === "number" ? score : parseInt(String(score), 10);
    const parsedScore = Math.max(0, Math.min(100, Number.isFinite(numericScore) ? Math.round(numericScore) : 0));
    const rawXp = typeof xpEarned === "number" ? xpEarned : parseInt(String(xpEarned ?? 0), 10);
    const isPassed = parsedScore >= 60;
    // Server-authoritative XP security cap (max 35 XP per grammar quiz session; 0 XP when below 60% mastery)
    const cappedXp = isPassed ? Math.max(0, Math.min(35, Number.isFinite(rawXp) ? Math.round(rawXp) : 0)) : 0;

    // Handle Unauthenticated / Guest Users safely
    if (!userId) {
      return NextResponse.json(
        {
          success: true,
          guest: true,
          progress: {
            id: `guest_grammar_${Date.now()}`,
            userId: "guest",
            topicId: canonicalTopicId,
            level: canonicalLevel,
            score: parsedScore,
            xpEarned: cappedXp,
            createdAt: new Date().toISOString(),
          },
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    const todayDate = getLocalDateString(new Date());

    // Atomic Database Transaction (Single-Root Persistence)
    const result = await prisma.$transaction(async (tx) => {
      // 1. Check existing record with selective projection (Index: @@index([userId]))
      const existing = await tx.grammarProgress.findFirst({
        where: {
          userId,
          topicId: canonicalTopicId,
        },
        select: {
          id: true,
          score: true,
          xpEarned: true,
        },
      });

      let progressRecord;
      const alreadyCompleted = Boolean(existing && existing.score >= 60);
      const candidateXp = !isPassed ? 0 : alreadyCompleted ? Math.min(10, cappedXp) : cappedXp;
      const awardedXp =
        candidateXp > 0 && alreadyCompleted
          ? await consumeDailyCounterQuota(
              "grammar_replay_xp",
              userId,
              todayDate,
              candidateXp,
              MAX_DAILY_GRAMMAR_REPLAY_XP,
              tx as unknown as { ephemeralState?: typeof prisma.ephemeralState }
            )
          : candidateXp;
      const replayQuotaReached = Boolean(isPassed && alreadyCompleted && candidateXp > 0 && awardedXp === 0);
      const trackedMinutes = awardedXp > 0 ? 3 : parsedScore > 0 ? 1 : 0;

      if (existing) {
        // Keep best score
        const bestScore = Math.max(existing.score, parsedScore);
        progressRecord = await tx.grammarProgress.update({
          where: { id: existing.id },
          data: {
            score: bestScore,
            level: canonicalLevel,
            xpEarned: Math.max(existing.xpEarned, awardedXp),
          },
          select: {
            id: true,
            userId: true,
            topicId: true,
            level: true,
            score: true,
            xpEarned: true,
            createdAt: true,
          },
        });
      } else {
        // Create new record with selective projection (Rule 3)
        progressRecord = await tx.grammarProgress.create({
          data: {
            userId,
            topicId: canonicalTopicId,
            level: canonicalLevel,
            score: parsedScore,
            xpEarned: awardedXp,
          },
          select: {
            id: true,
            userId: true,
            topicId: true,
            level: true,
            score: true,
            xpEarned: true,
            createdAt: true,
          },
        });
      }

      // 2. Increment profile XP/minutes and synchronize level/title/coins progression
      let profile: {
        id: string;
        totalXp: number;
        minutesStudied: number;
        level: number;
        title?: string;
        coins?: number;
        currentStreak: number;
      } | null = null;

      if (awardedXp > 0 || trackedMinutes > 0) {
        const updatedProfile = await tx.profile.update({
          where: { id: userId },
          data: {
            ...(awardedXp > 0 ? { totalXp: { increment: awardedXp } } : {}),
            ...(trackedMinutes > 0 ? { minutesStudied: { increment: trackedMinutes } } : {}),
          },
          select: {
            id: true,
            totalXp: true,
            minutesStudied: true,
            level: true,
            title: true,
            coins: true,
            currentStreak: true,
          },
        });

        let finalLevel = updatedProfile.level;
        let finalTitle = updatedProfile.title;
        let finalCoins = updatedProfile.coins;

        if (awardedXp > 0) {
          const prog = calculateLevelProgression(updatedProfile.totalXp, updatedProfile.level);
          if (prog.level > updatedProfile.level && typeof (tx.profile as { updateMany?: unknown })?.updateMany === "function") {
            const levelGuard = await tx.profile.updateMany({
              where: {
                id: userId,
                level: { lt: prog.level },
              },
              data: {
                level: prog.level,
                title: prog.title,
                coins: { increment: prog.levelUpCoins },
              },
            });
            if (levelGuard.count > 0) {
              finalLevel = prog.level;
              finalTitle = prog.title;
              finalCoins = (updatedProfile.coins ?? 0) + prog.levelUpCoins;
            }
          }
        }

        profile = {
          ...updatedProfile,
          level: finalLevel,
          ...(finalTitle !== undefined ? { title: finalTitle } : {}),
          ...(finalCoins !== undefined ? { coins: finalCoins } : {}),
        };
      }

      // 3. Upsert DailySkillPractice for 7-day analytics (grammar maps to writing skill)
      if (trackedMinutes > 0 || awardedXp > 0) {
        await tx.dailySkillPractice.upsert({
          where: {
            userId_skill_date: {
              userId,
              skill: "writing",
              date: todayDate,
            },
          },
          update: {
            minutes: { increment: trackedMinutes },
            xpEarned: { increment: awardedXp },
          },
          create: {
            userId,
            skill: "writing",
            date: todayDate,
            minutes: trackedMinutes,
            xpEarned: awardedXp,
          },
        });
      }

      return { progressRecord, profile, awardedXp, replayQuotaReached };
    });

    // Invalidate dashboard, analytics, and grammar catalog caches atomically
    invalidateDashboardCache(userId);
    invalidateGrammarServerCaches(userId);

    return NextResponse.json(
      {
        success: true,
        guest: false,
        xpEarned: result.awardedXp,
        replayQuotaReached: result.replayQuotaReached,
        profile: result.profile,
        progress: result.progressRecord,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const { status } = handlePrismaError(error);
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể lưu tiến độ ngữ pháp lúc này.") },
      { status: status >= 400 ? status : 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function GET(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        {
          success: true,
          guest: true,
          data: {
            progressList: [],
            completedTopicIds: [],
            stats: {
              completed: 0,
              total: GRAMMAR_TOPICS.length,
              accuracy: 0,
            },
          },
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // Leverage index @@index([userId]) with selective projection (Rule 3)
    const records = await prisma.grammarProgress.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: {
        id: true,
        topicId: true,
        level: true,
        score: true,
        xpEarned: true,
        createdAt: true,
      },
    });

    // Unique topics with best score
    const topicMap = new Map<string, (typeof records)[0]>();
    records.forEach((r) => {
      const existing = topicMap.get(r.topicId);
      if (!existing || r.score > existing.score) {
        topicMap.set(r.topicId, r);
      }
    });

    const uniqueRecords = Array.from(topicMap.values());
    const completedTopicIds = uniqueRecords
      .filter((r) => r.score >= 60)
      .map((r) => r.topicId);

    const totalScore = uniqueRecords.reduce((acc, r) => acc + r.score, 0);
    const accuracy = uniqueRecords.length > 0 ? Math.round(totalScore / uniqueRecords.length) : 0;

    return NextResponse.json(
      {
        success: true,
        guest: false,
        data: {
          progressList: uniqueRecords,
          completedTopicIds,
          stats: {
            completed: completedTopicIds.length,
            total: GRAMMAR_TOPICS.length,
            accuracy,
          },
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const { status } = handlePrismaError(error);
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải tiến độ ngữ pháp lúc này.") },
      { status: status >= 400 ? status : 500, headers: NO_STORE_HEADERS }
    );
  }
}
