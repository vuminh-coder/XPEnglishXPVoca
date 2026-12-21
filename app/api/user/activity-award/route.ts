import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { resolveNextUnifiedStreak } from "@/infrastructure/services/streakService";
import { calculateLevelFromXp } from "@/shared/utils/xp";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import {
  consumeDailyTelemetryQuota,
  normalizeTelemetrySkill,
} from "@/infrastructure/security/telemetryGuard";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

/**
 * Server-Hardened Activity Telemetry Award Endpoint (R7, D9).
 * - Never mints unverified client coins (`awardedCoins = 0`; coins come from level-ups or dedicated authoritative routes).
 * - Enforces per-user burst rate limit (12/min) and daily telemetry quota (500 XP / 180 mins).
 * - Wraps profile progression, conditional level-up bonus, streak update, and DailySkillPractice in a single $transaction.
 */
export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const body = await request.json().catch(() => ({}));
    const { xp = 0, minutes = 0, skill = "vocab" } = body;

    // Bounds checking & sanity validation; open telemetry NEVER trusts client coin payloads (R7/D9)
    const boundedXp = Math.max(0, Math.min(50, Math.round(Number(xp) || 0)));
    const safeCoins = 0;
    const boundedMinutes = Math.max(0, Math.min(30, Math.round(Number(minutes) || 0)));
    const safeSkill = normalizeTelemetrySkill(skill);

    // If unauthenticated (Guest / Local User Mode), return accepted payload without DB mutation
    if (!userId || userId === "local_user" || userId.startsWith("local_user") || userId === "guest_user") {
      return NextResponse.json({
        success: true,
        guest: true,
        message: "Activity tracked in guest mode.",
        data: {
          awardedXp: boundedXp,
          awardedCoins: safeCoins,
          awardedMinutes: boundedMinutes,
        },
      });
    }

    if (await isDistributedRateLimited(`activity_award_${userId}`, 12, 60_000)) {
      return NextResponse.json(
        { error: "Bạn đang gửi yêu cầu nhận thưởng quá nhanh. Vui lòng chờ giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const todayStr = getLocalDateString(new Date());
    const hasRedis = Boolean(
      process.env.UPSTASH_REDIS_REST_URL?.trim() &&
        process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
    );
    let preSafeXp = 0;
    let preSafeMinutes = 0;
    let quotaCheckedViaRedis = false;

    if (hasRedis) {
      try {
        const quota = await consumeDailyTelemetryQuota(userId, todayStr, boundedXp, boundedMinutes);
        preSafeXp = quota.grantedXp;
        preSafeMinutes = quota.grantedMinutes;
        quotaCheckedViaRedis = true;
        if (preSafeXp <= 0 && preSafeMinutes <= 0) {
          return NextResponse.json(
            {
              success: true,
              quotaReached: true,
              message: "Đã đạt giới hạn ghi nhận tự động trong ngày.",
              data: {
                awardedXp: 0,
                awardedCoins: 0,
                awardedMinutes: 0,
              },
            },
            { headers: NO_STORE_HEADERS }
          );
        }
      } catch (redisErr) {
        if (isDatabaseUnavailableError(redisErr)) throw redisErr;
        // Fall through to transactional Postgres quota inside $transaction below
      }
    }

    const result = await prisma.$transaction(async (tx) => {
        let safeXp = preSafeXp;
        let safeMinutes = preSafeMinutes;
        if (!quotaCheckedViaRedis) {
          const txQuota = await consumeDailyTelemetryQuota(
            userId,
            todayStr,
            boundedXp,
            boundedMinutes,
            tx
          );
          safeXp = txQuota.grantedXp;
          safeMinutes = txQuota.grantedMinutes;
          if (safeXp <= 0 && safeMinutes <= 0) {
            return { quotaReached: true as const };
          }
        }

        // 0. Check server-authoritative 2X XP multipliers (VIP Premium or active Double XP Boost)
        const bonusState =
          typeof (tx.profile as any)?.findUnique === "function"
            ? await tx.profile.findUnique({
                where: { id: userId },
                select: { isPremium: true, doubleXpUntil: true },
              })
            : null;
        const hasDoubleXp = Boolean(
          bonusState?.isPremium ||
            (bonusState?.doubleXpUntil && new Date(bonusState.doubleXpUntil).getTime() > Date.now())
        );
        const grantedXp = hasDoubleXp ? safeXp * 2 : safeXp;

        // 1. Atomically increment stats on profile
        const updatedProfile = await tx.profile.update({
          where: { id: userId },
          data: {
            totalXp: { increment: grantedXp },
            minutesStudied: { increment: safeMinutes },
            updatedAt: new Date(),
          },
          select: {
            id: true,
            totalXp: true,
            level: true,
            title: true,
            coins: true,
            minutesStudied: true,
            currentStreak: true,
            longestStreak: true,
            streakFreezes: true,
          },
        });

        // 2. Race-safe level up & bonus coin guard via conditional updateMany (D9)
        const { level: computedLevel, title: computedTitle } = calculateLevelFromXp(updatedProfile.totalXp);
        let levelUp = false;
        let finalLevel = updatedProfile.level;
        let finalTitle = updatedProfile.title;
        let awardedLevelCoins = 0;

        if (computedLevel > updatedProfile.level) {
          const levelUpCoinsBonus = 100 * computedLevel;
          const levelGuard =
            typeof (tx.profile as any)?.updateMany === "function"
              ? await tx.profile.updateMany({
                  where: {
                    id: userId,
                    level: { lt: computedLevel },
                  },
                  data: {
                    level: computedLevel,
                    title: computedTitle,
                    coins: { increment: levelUpCoinsBonus },
                  },
                })
              : await tx.profile
                  .update({
                    where: { id: userId },
                    data: {
                      level: computedLevel,
                      title: computedTitle,
                      coins: { increment: levelUpCoinsBonus },
                    },
                  })
                  .then(() => ({ count: 1 }));

          if (levelGuard.count > 0) {
            levelUp = true;
            finalLevel = computedLevel;
            finalTitle = computedTitle;
            awardedLevelCoins = levelUpCoinsBonus;
          }
        }

        // Check whether today already has any practice recorded prior to this award
        const existingPracticeToday = await tx.dailySkillPractice.findFirst({
          where: {
            userId,
            date: todayStr,
          },
        });
        const isFirstActivityToday = !existingPracticeToday;

        // Resolve unified streak BEFORE inserting today's DailySkillPractice row
        let finalStreak = updatedProfile.currentStreak;
        let finalLongest = updatedProfile.longestStreak;
        let finalFreezes = updatedProfile.streakFreezes ?? 0;

        if (isFirstActivityToday) {
          const streakRes = await resolveNextUnifiedStreak(tx as any, {
            userId,
            now: new Date(`${todayStr}T12:00:00.000+07:00`),
            currentStreak: updatedProfile.currentStreak,
            longestStreak: updatedProfile.longestStreak,
            streakFreezes: updatedProfile.streakFreezes ?? 0,
            alreadyCountedTodayOverride: false,
          });
          finalStreak = streakRes.newStreak;
          finalLongest = streakRes.newLongestStreak;
          finalFreezes = streakRes.newFreezes;

          await tx.profile.update({
            where: { id: userId },
            data: {
              currentStreak: finalStreak,
              longestStreak: finalLongest,
              streakFreezes: finalFreezes,
            },
          });
        }

        // 3. Upsert DailySkillPractice entry for today
        if (safeMinutes > 0 || grantedXp > 0) {
          await tx.dailySkillPractice.upsert({
            where: {
              userId_skill_date: {
                userId,
                skill: safeSkill,
                date: todayStr,
              },
            },
            update: {
              minutes: { increment: safeMinutes },
              xpEarned: { increment: grantedXp },
              updatedAt: new Date(),
            },
            create: {
              userId,
              skill: safeSkill,
              date: todayStr,
              minutes: safeMinutes,
              xpEarned: grantedXp,
            },
          });
        }

      return {
        totalXp: updatedProfile.totalXp,
        awardedXp: grantedXp,
        awardedCoins: awardedLevelCoins,
        awardedMinutes: safeMinutes,
        multiplier: hasDoubleXp ? 2 : 1,
        level: finalLevel,
        title: finalTitle,
        coins: updatedProfile.coins + awardedLevelCoins,
        minutesStudied: updatedProfile.minutesStudied,
        currentStreak: finalStreak,
        longestStreak: finalLongest,
        streakFreezes: finalFreezes,
        levelUp,
      };
    });

    if ("quotaReached" in result && result.quotaReached) {
      return NextResponse.json(
        {
          success: true,
          quotaReached: true,
          message: "Đã đạt giới hạn ghi nhận tự động trong ngày.",
          data: {
            awardedXp: 0,
            awardedCoins: 0,
            awardedMinutes: 0,
          },
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // Invalidate RAM cache for dashboard and analytics to immediately reflect new XP/Level/Coins
    invalidateDashboardCache(userId);

    return NextResponse.json(
      {
        success: true,
        data: result,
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
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json({ error: errorMsg }, { status, headers: NO_STORE_HEADERS });
  }
}
