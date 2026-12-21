import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { consumeDailyTelemetryQuota } from "@/infrastructure/security/telemetryGuard";
import { calculateLevelProgression } from "@/shared/utils/xp";
import {
  PRACTICE_SKILLS,
  PracticeSkillKey,
  isPracticeSkillKey,
  normalizeAnalyticsSkillBucket,
} from "@/shared/utils/canonicalSkill";

export const dynamic = "force-dynamic";

type SkillKey = PracticeSkillKey;

export async function GET(request: Request) {
  try {
    const authUserId = await getAuthenticatedUserId(request);
    const userId = authUserId || "local_user";

    // 7-day rolling window in Asia/Ho_Chi_Minh (+07:00)
    const today = new Date();
    const todayStr = getLocalDateString(today);
    const rollingDates: string[] = [];
    for (let offset = -4; offset <= 2; offset++) {
      rollingDates.push(getShiftedAppDateString(offset, today));
    }

    const initialMap: Record<SkillKey, Record<string, number>> = {
      dictation: {},
      shadowing: {},
      speaking: {},
      vocab: {},
      writing: {},
    };

    const initialXpMap: Record<SkillKey, Record<string, number>> = {
      dictation: {},
      shadowing: {},
      speaking: {},
      vocab: {},
      writing: {},
    };

    // Initialize all dates with 0
    PRACTICE_SKILLS.forEach((sk) => {
      rollingDates.forEach((dt) => {
        initialMap[sk][dt] = 0;
        initialXpMap[sk][dt] = 0;
      });
    });

    if (userId !== "local_user") {
      const records = await prisma.dailySkillPractice.findMany({
        where: {
          userId,
          date: { in: rollingDates },
        },
      });

      records.forEach((rec: any) => {
        const bucket = normalizeAnalyticsSkillBucket(rec.skill);
        if (!isPracticeSkillKey(bucket) || !rec.date) return;
        initialMap[bucket][rec.date] =
          (initialMap[bucket][rec.date] || 0) + (rec.minutes || 0);
        initialXpMap[bucket][rec.date] =
          (initialXpMap[bucket][rec.date] || 0) + (rec.xpEarned || 0);
      });

      // Aggregate actual recorded timeSpent from ListeningProgress without hardcoded 5m floor
      const startRollingDate = new Date(`${rollingDates[0]}T00:00:00.000+07:00`);
      const endRollingDate = new Date(
        `${rollingDates[rollingDates.length - 1]}T23:59:59.999+07:00`
      );

      const listeningRecords = await prisma.listeningProgress.findMany({
        where: {
          userId,
          lastPracticedAt: {
            gte: startRollingDate,
            lte: endRollingDate,
          },
        },
        select: {
          lastPracticedAt: true,
          timeSpent: true,
        },
      });

      listeningRecords.forEach((l) => {
        if (l.lastPracticedAt) {
          const dt = getLocalDateString(new Date(l.lastPracticedAt));
          const actualMins =
            l.timeSpent && l.timeSpent > 0 ? Math.round(l.timeSpent / 60) : 0;
          if (actualMins > 0 && initialMap.dictation && dt in initialMap.dictation) {
            initialMap.dictation[dt] = Math.max(
              initialMap.dictation[dt] || 0,
              actualMins
            );
          }
        }
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          skills: initialMap,
          xpSkills: initialXpMap,
          dates: rollingDates,
          todayDate: todayStr,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error: unknown) {
    console.error("Error in GET /api/user/skill-practice:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: { "Cache-Control": "private, no-store" } }
      );
    }
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}

export async function POST(request: Request) {
  try {
    const authUserId = await getAuthenticatedUserId(request);
    const userId = authUserId || "local_user";

    if (userId !== "local_user" && (await isDistributedRateLimited(`skill_practice_${userId}`, 12, 60_000))) {
      return NextResponse.json(
        { success: false, error: "Bạn đang đồng bộ tiến độ quá nhanh. Vui lòng chờ giây lát." },
        { status: 429, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const body = await request.json();
    const { skill, minutes, xp, date } = body;

    const normalizedBucket = normalizeAnalyticsSkillBucket(skill);
    const normalizedSkill =
      isPracticeSkillKey(normalizedBucket)
        ? normalizedBucket
        : normalizedBucket === "reading"
        ? "reading"
        : "vocab";
    // Client-supplied telemetry must be tightly bounded and rate/quota-limited (R7)
    const boundedMinutes = typeof minutes === "number" && Number.isFinite(minutes) && minutes > 0
      ? Math.min(60, Math.round(minutes))
      : 0;
    const boundedXp = typeof xp === "number" && Number.isFinite(xp) && xp > 0
      ? Math.min(120, Math.round(xp))
      : 0;
    const today = getLocalDateString(new Date());
    const targetDate = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today;

    if (targetDate !== today) {
      return NextResponse.json({ success: false, error: "Practice can only be recorded for today" }, { status: 400 });
    }

    if (boundedMinutes <= 0 && boundedXp <= 0) {
      return NextResponse.json({ success: true, message: "No minutes or XP to record" });
    }

    const hasRedis = Boolean(
      process.env.UPSTASH_REDIS_REST_URL?.trim() &&
        process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
    );
    let validMinutes = boundedMinutes;
    let validXp = boundedXp;
    let quotaCheckedBeforeTx = false;

    if (userId !== "local_user" && hasRedis) {
      try {
        const quota = await consumeDailyTelemetryQuota(userId, targetDate, boundedXp, boundedMinutes);
        validXp = quota.grantedXp;
        validMinutes = quota.grantedMinutes;
        quotaCheckedBeforeTx = true;
        if (validMinutes <= 0 && validXp <= 0) {
          return NextResponse.json({
            success: true,
            quotaReached: true,
            message: "Daily self-reported practice quota reached",
            data: {
              skill: normalizedSkill,
              date: targetDate,
              addedMinutes: 0,
              addedXp: 0,
            },
          });
        }
      } catch (redisErr) {
        if (isDatabaseUnavailableError(redisErr)) {
          throw redisErr;
        }
      }
    }

    let updatedRecord: any = null;
    let newMinutesStudied = 0;
    let quotaReachedInTx = false;

    if (userId !== "local_user") {
      try {
        await prisma.$transaction(
          async (tx) => {
            if (!quotaCheckedBeforeTx) {
              const txQuota = await consumeDailyTelemetryQuota(
                userId,
                targetDate,
                boundedXp,
                boundedMinutes,
                tx
              );
              validXp = txQuota.grantedXp;
              validMinutes = txQuota.grantedMinutes;
              quotaCheckedBeforeTx = true;
              if (validMinutes <= 0 && validXp <= 0) {
                quotaReachedInTx = true;
                return;
              }
            }

            // 1. Upsert DailySkillPractice
            updatedRecord = await tx.dailySkillPractice.upsert({
              where: {
                userId_skill_date: {
                  userId,
                  skill: normalizedSkill,
                  date: targetDate,
                },
              },
              update: {
                minutes: { increment: validMinutes },
                xpEarned: { increment: validXp },
              },
              create: {
                userId,
                skill: normalizedSkill,
                date: targetDate,
                minutes: validMinutes,
                xpEarned: validXp,
              },
            });

            // 2. Increment Profile minutesStudied & totalXp (and synchronize level/title/coins if XP increased)
            const profile = await tx.profile.update({
              where: { id: userId },
              data: {
                minutesStudied: { increment: validMinutes },
                ...(validXp > 0 ? { totalXp: { increment: validXp } } : {}),
              },
              select: {
                minutesStudied: true,
                totalXp: true,
                level: true,
                currentStreak: true,
              },
            });

            if (
              validXp > 0 &&
              typeof profile.totalXp === "number" &&
              typeof (tx.profile as { updateMany?: unknown })?.updateMany === "function"
            ) {
              const prog = calculateLevelProgression(profile.totalXp, profile.level || 1);
              if (prog.level > (profile.level || 1)) {
                await tx.profile.updateMany({
                  where: { id: userId, level: { lt: prog.level } },
                  data: {
                    level: prog.level,
                    title: prog.title,
                    coins: { increment: prog.levelUpCoins },
                  },
                });
              }
            }

            newMinutesStudied = profile.minutesStudied;
          },
          {
            maxWait: 10000,
            timeout: 15000,
          }
        );
      } catch (txError: any) {
        if (isDatabaseUnavailableError(txError)) {
          throw txError;
        }
        console.warn("[skill-practice] Transaction timed out or pool busy, executing resilient fallback:", txError?.message || txError);
        if (!quotaCheckedBeforeTx) {
          const fallbackQuota = await consumeDailyTelemetryQuota(
            userId,
            targetDate,
            boundedXp,
            boundedMinutes
          );
          validXp = fallbackQuota.grantedXp;
          validMinutes = fallbackQuota.grantedMinutes;
          quotaCheckedBeforeTx = true;
          if (validMinutes <= 0 && validXp <= 0) {
            quotaReachedInTx = true;
          }
        }
        if (!quotaReachedInTx) {
          // Fallback: sequential execution ensures user practice minutes and XP are always recorded
        updatedRecord = await prisma.dailySkillPractice.upsert({
          where: {
            userId_skill_date: {
              userId,
              skill: normalizedSkill,
              date: targetDate,
            },
          },
          update: {
            minutes: { increment: validMinutes },
            xpEarned: { increment: validXp },
          },
          create: {
            userId,
            skill: normalizedSkill,
            date: targetDate,
            minutes: validMinutes,
            xpEarned: validXp,
          },
        });

        const profile = await prisma.profile.update({
          where: { id: userId },
          data: {
            minutesStudied: { increment: validMinutes },
            ...(validXp > 0 ? { totalXp: { increment: validXp } } : {}),
          },
          select: {
            minutesStudied: true,
            totalXp: true,
            level: true,
            currentStreak: true,
          },
        });

        newMinutesStudied = profile.minutesStudied;
        }
      }

      if (quotaReachedInTx) {
        return NextResponse.json(
          {
            success: true,
            quotaReached: true,
            message: "Daily self-reported practice quota reached",
            data: {
              skill: normalizedSkill,
              date: targetDate,
              addedMinutes: 0,
              addedXp: 0,
            },
          },
          { headers: { "Cache-Control": "private, no-store" } }
        );
      }

      invalidateDashboardCache(userId);
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          skill: normalizedSkill,
          date: targetDate,
          addedMinutes: validMinutes,
          addedXp: validXp,
          totalSkillMinutesToday: updatedRecord?.minutes ?? validMinutes,
          totalMinutesStudied: newMinutesStudied,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error: unknown) {
    console.error("Error in POST /api/user/skill-practice:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: { "Cache-Control": "private, no-store" } }
      );
    }
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
