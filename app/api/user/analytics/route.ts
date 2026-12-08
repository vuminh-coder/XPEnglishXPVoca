import { NextResponse } from "next/server";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import {
  ROLLING_30D_BUCKET_RANGES,
  getRolling30DayMilestoneDates,
} from "@/features/analytics/utils/months";
import {
  getAppStartOfToday,
  getLocalDateString,
  getShiftedAppDateString,
} from "@/shared/utils/dateUtils";

export const dynamic = "force-dynamic";

const VALID_SKILLS = ["dictation", "shadowing", "speaking", "vocab", "writing"] as const;
type SkillKey = typeof VALID_SKILLS[number];

function normalizeSkill(rawSkill: string | undefined | null): SkillKey {
  if (!rawSkill) return "vocab";
  const s = rawSkill.toLowerCase().trim();
  if (s.includes("dictation") || s.includes("nghe") || s.includes("listening")) return "dictation";
  if (s.includes("shadowing") || s.includes("nhại")) return "shadowing";
  if (s.includes("speaking") || s.includes("nói") || s === "ai_ask") return "speaking";
  if (s.includes("writing") || s.includes("viết") || s.includes("grammar")) return "writing";
  return "vocab";
}

export async function GET(request: Request) {
  try {
    const authUserId = await getAuthenticatedUserId(request);
    const userId = authUserId || "local_user";

    const today = new Date();
    const todayStr = getLocalDateString(today);

    const cacheKey = `analytics:${userId}:${todayStr}`;
    const cachedData = memoryCache.get<any>(cacheKey);
    if (cachedData) {
      return NextResponse.json(
        { success: true, data: cachedData },
        {
          headers: {
            "Cache-Control": "private, s-maxage=60, stale-while-revalidate=120",
            "X-Cache": "HIT",
          },
        }
      );
    }

    // 1. GENERATE 30-DAY MILESTONE DATES (-28, -24, -20, -16, -12, -8, -4, 0 [Hôm nay])
    const milestoneDates = getRolling30DayMilestoneDates(today);
    const milestoneIsoDates = ROLLING_30D_BUCKET_RANGES.map((range) =>
      getShiftedAppDateString(range.dateOffset, today)
    );

    // Initialize per-skill series maps
    const perSkillMinutes: Record<SkillKey, number[]> = {
      dictation: new Array(8).fill(0),
      shadowing: new Array(8).fill(0),
      speaking: new Array(8).fill(0),
      vocab: new Array(8).fill(0),
      writing: new Array(8).fill(0),
    };

    const perSkillXp: Record<SkillKey, number[]> = {
      dictation: new Array(8).fill(0),
      shadowing: new Array(8).fill(0),
      speaking: new Array(8).fill(0),
      vocab: new Array(8).fill(0),
      writing: new Array(8).fill(0),
    };

    const overallMinutes: number[] = new Array(8).fill(0);
    const overallXp: number[] = new Array(8).fill(0);

    // 2. GENERATE 6-MONTH HEATMAP TIMELINE (24 WEEKS x 7 DAYS = 168 DAYS)
    const totalHeatmapDays = 24 * 7; // 168 days
    const heatmapStartDate = getAppStartOfToday(
      new Date(today.getTime() - (totalHeatmapDays - 1) * 86_400_000)
    );

    const minQueryDate = getShiftedAppDateString(-(totalHeatmapDays - 1), today);
    const maxQueryDate = milestoneIsoDates[milestoneIsoDates.length - 1] || todayStr;

    // Database Results: Optimized Single Root Query + Highly Selective Scalar Count
    const dbData = await safeDbExecute(async () => {
      if (userId === "local_user") return null;

      const weekStartStr = getShiftedAppDateString(-7, today);

      // SINGLE ROOT QUERY ARCHITECTURE (Level 1 & Level 4 Optimization):
      // Fetches user profile stats and nested practices, exams, listening, and vocabulary counts in 1 query.
      // Drops connection checkout from 6 connections to 1 connection (83.3% pool pressure reduction).
      const profile = await prisma.profile.findUnique({
        where: { id: userId },
        select: {
          totalXp: true,
          minutesStudied: true,
          currentStreak: true,
          longestStreak: true,
          // 1. DailySkillPractice for 168 days heatmap & 30-day series (strictly needed columns only)
          dailySkillPractices: {
            where: {
              date: {
                gte: minQueryDate,
                lte: maxQueryDate,
              },
            },
            select: {
              skill: true,
              date: true,
              minutes: true,
              xpEarned: true,
            },
          },
          // 2. ExamAttempts in 168 days
          examAttempts: {
            where: {
              startedAt: {
                gte: heatmapStartDate,
              },
            },
            select: {
              startedAt: true,
              totalScore: true,
            },
          },
          // 3. ListeningProgresses in 168 days
          listeningProgresses: {
            where: {
              lastPracticedAt: {
                gte: heatmapStartDate,
              },
            },
            select: {
              lastPracticedAt: true,
              timeSpent: true,
            },
          },
          // 4. Words learned count via DB engine
          _count: {
            select: {
              vocabularies: {
                where: {
                  OR: [
                    { isFavorite: true },
                    { proficiency: { gt: 0 } },
                  ],
                },
              },
            },
          },
        },
      });

      if (!profile) return null;

      const practiceRecords = profile.dailySkillPractices || [];
      const examAttempts = profile.examAttempts || [];
      const listeningProgresses = profile.listeningProgresses || [];
      const wordsLearnedCount = profile._count?.vocabularies ?? 0;

      // Calculate user's weekly XP in-memory from the already fetched 168-day practices
      const userWeeklyXp = practiceRecords
        .filter((p) => p.date >= weekStartStr && p.date <= todayStr)
        .reduce((sum, p) => sum + (p.xpEarned || 0), 0);

      // Compute weekly rank:
      // If user has > 0 weekly XP, run a highly selective scalar COUNT query inside PostgreSQL engine.
      // This completely ELIMINATES the old unbounded full-table groupBy download of all users.
      let weeklyRankStr = "--";
      if (userWeeklyXp > 0) {
        try {
          const higherUsersResult = await prisma.$queryRaw<{ count: number }[]>`
            SELECT COUNT(*)::int as count FROM (
              SELECT user_id
              FROM daily_skill_practice
              WHERE date >= ${weekStartStr} AND date <= ${todayStr}
              GROUP BY user_id
              HAVING SUM(xp_earned) > ${userWeeklyXp}
            ) AS higher;
          `;
          const higherCount = Number(higherUsersResult?.[0]?.count ?? 0);
          weeklyRankStr = `#${higherCount + 1}`;
        } catch (rawError) {
          console.warn("[analytics] Fallback scalar rank count:", rawError);
          weeklyRankStr = "--";
        }
      } else {
        // No practice recorded this week yet: calculate rank based on all-time totalXp
        try {
          const higherXpProfiles = await prisma.profile.count({
            where: {
              totalXp: { gt: profile.totalXp },
            },
          });
          weeklyRankStr = `#${higherXpProfiles + 1}`;
        } catch {
          weeklyRankStr = "--";
        }
      }

      return {
        profile,
        weeklyRankStr,
        wordsLearnedCount,
        practiceRecords,
        examAttempts,
        listeningProgresses,
      };
    }, "Analytics Single Root Query");

    const profile = dbData?.profile;
    const weeklyRankStr = dbData?.weeklyRankStr || "--";
    const finalWordsLearned = dbData?.wordsLearnedCount || 0;
    const totalXp = profile?.totalXp || 0;
    const minutesStudied = profile?.minutesStudied || 0;
    const currentStreak = profile?.currentStreak ?? 0;
    const longestStreak = profile?.longestStreak ?? profile?.currentStreak ?? 0;

    // Practice date mapping
    const practiceDateMap: Record<
      string,
      {
        totalMinutes: number;
        totalXp: number;
        skills: Record<SkillKey, { minutes: number; xp: number }>;
        extraActivityCount: number;
      }
    > = {};

    if (dbData?.practiceRecords) {
      dbData.practiceRecords.forEach((rec: any) => {
        const sk = normalizeSkill(rec.skill);
        const dt = rec.date;
        if (!practiceDateMap[dt]) {
          practiceDateMap[dt] = {
            totalMinutes: 0,
            totalXp: 0,
            skills: {
              dictation: { minutes: 0, xp: 0 },
              shadowing: { minutes: 0, xp: 0 },
              speaking: { minutes: 0, xp: 0 },
              vocab: { minutes: 0, xp: 0 },
              writing: { minutes: 0, xp: 0 },
            },
            extraActivityCount: 0,
          };
        }
        const mins = rec.minutes || 0;
        const xp = rec.xpEarned || 0;

        practiceDateMap[dt].totalMinutes += mins;
        practiceDateMap[dt].totalXp += xp;
        if (practiceDateMap[dt].skills[sk]) {
          practiceDateMap[dt].skills[sk].minutes += mins;
          practiceDateMap[dt].skills[sk].xp += xp;
        }
      });
    }

    // Integrate Exam Attempts into date map
    if (dbData?.examAttempts) {
      dbData.examAttempts.forEach((exam: any) => {
        const examDate = getLocalDateString(new Date(exam.startedAt));
        if (!practiceDateMap[examDate]) {
          practiceDateMap[examDate] = {
            totalMinutes: 0,
            totalXp: 0,
            skills: {
              dictation: { minutes: 0, xp: 0 },
              shadowing: { minutes: 0, xp: 0 },
              speaking: { minutes: 0, xp: 0 },
              vocab: { minutes: 0, xp: 0 },
              writing: { minutes: 0, xp: 0 },
            },
            extraActivityCount: 0,
          };
        }
        practiceDateMap[examDate].extraActivityCount += 2;
      });
    }

    // Integrate Listening Progress into date map
    if (dbData?.listeningProgresses) {
      dbData.listeningProgresses.forEach((lp: any) => {
        const lpDate = getLocalDateString(new Date(lp.lastPracticedAt));
        if (!practiceDateMap[lpDate]) {
          practiceDateMap[lpDate] = {
            totalMinutes: 0,
            totalXp: 0,
            skills: {
              dictation: { minutes: 0, xp: 0 },
              shadowing: { minutes: 0, xp: 0 },
              speaking: { minutes: 0, xp: 0 },
              vocab: { minutes: 0, xp: 0 },
              writing: { minutes: 0, xp: 0 },
            },
            extraActivityCount: 0,
          };
        }
        practiceDateMap[lpDate].extraActivityCount += 1;
      });
    }

    // 3. POPULATE 30-DAY MILESTONE BUCKETS WITH INTERVAL AGGREGATION
    // Buckets correspond to 8 points on the SVG waveform chart:
    // Bucket 0: d-21 to d-17 (centered at -19)
    // Bucket 1: d-16 to d-12 (centered at -14)
    // 5. AGGREGATE 30-DAY SERIES FROM REAL DAILY PRACTICE BUCKETS (-29 to 0)
    const bucketRanges = ROLLING_30D_BUCKET_RANGES;

    bucketRanges.forEach((range, mIdx) => {
      let bucketMinutes = 0;
      let bucketXp = 0;
      const skillMins: Record<SkillKey, number> = { dictation: 0, shadowing: 0, speaking: 0, vocab: 0, writing: 0 };
      const skillXps: Record<SkillKey, number> = { dictation: 0, shadowing: 0, speaking: 0, vocab: 0, writing: 0 };

      for (let dayOffset = range.startOffset; dayOffset <= range.endOffset; dayOffset++) {
        const iso = getShiftedAppDateString(dayOffset, today);
        const dayData = practiceDateMap[iso];

        if (dayData) {
          bucketMinutes += dayData.totalMinutes;
          bucketXp += dayData.totalXp;
          VALID_SKILLS.forEach((sk) => {
            skillMins[sk] += dayData.skills[sk]?.minutes || 0;
            skillXps[sk] += dayData.skills[sk]?.xp || 0;
          });
        }
      }

      overallMinutes[mIdx] = bucketMinutes;
      overallXp[mIdx] = bucketXp;
      VALID_SKILLS.forEach((sk) => {
        perSkillMinutes[sk][mIdx] = skillMins[sk];
        perSkillXp[sk][mIdx] = skillXps[sk];
      });
    });

    // 4. CONSTRUCT 6-MONTH HEATMAP MATRIX (24 WEEKS x 7 DAYS = 168 DAYS)
    const monthNames = ["Thg 1", "Thg 2", "Thg 3", "Thg 4", "Thg 5", "Thg 6", "Thg 7", "Thg 8", "Thg 9", "Thg 10", "Thg 11", "Thg 12"];
    let heatmapTotalActivities = 0;
    const heatmapDaysData: any[] = [];

    for (let i = 0; i < totalHeatmapDays; i++) {
      const isoDate = getShiftedAppDateString(i - (totalHeatmapDays - 1), today);
      const [yearStr, monthStr, dayStr] = isoDate.split("-");
      const dayNum = parseInt(dayStr, 10);
      const monthName = monthNames[parseInt(monthStr, 10) - 1] || monthStr;
      const dateStr = `Ngày ${dayNum} ${monthName}, ${yearStr}`;

      const dayData = practiceDateMap[isoDate];
      const dayMin = dayData?.totalMinutes || 0;
      const dayXp = dayData?.totalXp || 0;
      const extraCount = dayData?.extraActivityCount || 0;

      let count = 0;
      if (dayMin > 0 || dayXp > 0 || extraCount > 0) {
        count = Math.max(1, Math.floor(dayMin / 3) + Math.floor(dayXp / 15) + extraCount);
      }

      heatmapTotalActivities += count;

      let intensity = 0;
      if (count >= 5) intensity = 3;
      else if (count >= 3) intensity = 2;
      else if (count >= 1) intensity = 1;

      heatmapDaysData.push({ intensity, count, dateStr, isoDate });
    }

    const heatmapWeeks: any[][] = [];
    for (let w = 0; w < 24; w++) {
      heatmapWeeks.push(heatmapDaysData.slice(w * 7, (w + 1) * 7));
    }

    const responsePayload = {
      stats: {
        currentStreak,
        longestStreak,
        wordsLearned: finalWordsLearned,
        minutesStudied,
        totalXp,
        weeklyRank: weeklyRankStr,
      },
      series: {
        dates: milestoneDates,
        isoDates: milestoneIsoDates,
        minutesSeries: overallMinutes,
        xpSeries: overallXp,
      },
      perSkill: {
        dictation: { minutes: perSkillMinutes.dictation, xp: perSkillXp.dictation },
        shadowing: { minutes: perSkillMinutes.shadowing, xp: perSkillXp.shadowing },
        speaking: { minutes: perSkillMinutes.speaking, xp: perSkillXp.speaking },
        vocab: { minutes: perSkillMinutes.vocab, xp: perSkillXp.vocab },
        writing: { minutes: perSkillMinutes.writing, xp: perSkillXp.writing },
      },
      heatmap: {
        weeks: heatmapWeeks,
        totalActivities: heatmapTotalActivities,
      },
    };

    if (userId !== "local_user") {
      memoryCache.set(cacheKey, responsePayload, 60);
    }

    return NextResponse.json(
      {
        success: true,
        data: responsePayload,
      },
      {
        headers: {
          "Cache-Control": "private, s-maxage=60, stale-while-revalidate=120",
          "X-Cache": "MISS",
        },
      }
    );
  } catch (error: any) {
    console.error("Error in GET /api/user/analytics:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        success: true,
        data: {
          stats: {
            currentStreak: 0,
            longestStreak: 0,
            wordsLearned: 0,
            minutesStudied: 0,
            totalXp: 0,
            weeklyRank: "--",
          },
          series: {
            dates: getRolling30DayMilestoneDates(),
            minutesSeries: [0, 0, 0, 0, 0, 0, 0, 0],
            xpSeries: [0, 0, 0, 0, 0, 0, 0, 0],
          },
          perSkill: {
            dictation: { minutes: [0, 0, 0, 0, 0, 0, 0, 0], xp: [0, 0, 0, 0, 0, 0, 0, 0] },
            shadowing: { minutes: [0, 0, 0, 0, 0, 0, 0, 0], xp: [0, 0, 0, 0, 0, 0, 0, 0] },
            speaking: { minutes: [0, 0, 0, 0, 0, 0, 0, 0], xp: [0, 0, 0, 0, 0, 0, 0, 0] },
            vocab: { minutes: [0, 0, 0, 0, 0, 0, 0, 0], xp: [0, 0, 0, 0, 0, 0, 0, 0] },
            writing: { minutes: [0, 0, 0, 0, 0, 0, 0, 0], xp: [0, 0, 0, 0, 0, 0, 0, 0] },
          },
          heatmap: {
            weeks: [],
            totalActivities: 0,
          },
        },
      },
      { status: 200 }
    );
  }
}
