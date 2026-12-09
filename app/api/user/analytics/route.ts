import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import {
  PRACTICE_SKILLS,
  PracticeSkillKey,
  isPracticeSkillKey,
  normalizeAnalyticsSkillBucket,
} from "@/shared/utils/canonicalSkill";
import {
  ROLLING_30D_BUCKET_RANGES,
  buildMonSunHeatmapMatrix,
  createZeroMilestoneSeries,
  getRolling30DayMilestoneDates,
  getRolling30DayMilestoneIsoDates,
} from "@/features/analytics/utils/months";
import {
  getAppStartOfToday,
  getLocalDateString,
  getShiftedAppDateString,
  getWeekDateRange,
} from "@/shared/utils/dateUtils";

export const dynamic = "force-dynamic";

type SkillKey = PracticeSkillKey;

export async function GET(request: Request) {
  try {
    const authUserId = await getAuthenticatedUserId(request);
    const userId = authUserId || "local_user";

    const today = new Date();
    const todayStr = getLocalDateString(today);

    const cacheKey = `analytics:${userId}:${todayStr}`;
    if (userId !== "local_user") {
      const cachedData = memoryCache.get<any>(cacheKey);
      if (cachedData) {
        return NextResponse.json(
          { success: true, data: cachedData },
          {
            headers: {
              "Cache-Control": "private, no-store",
              "X-Cache": "HIT",
            },
          }
        );
      }
    }

    // 1. GENERATE 30-DAY MILESTONE DATES (-27, -22, -17, -12, -7, -2, 0 [Hôm nay])
    const milestoneDates = getRolling30DayMilestoneDates(today);
    const milestoneIsoDates = getRolling30DayMilestoneIsoDates(today);

    // Initialize per-skill series maps (7 milestones)
    const perSkillMinutes: Record<SkillKey, number[]> = {
      dictation: createZeroMilestoneSeries(),
      shadowing: createZeroMilestoneSeries(),
      speaking: createZeroMilestoneSeries(),
      vocab: createZeroMilestoneSeries(),
      writing: createZeroMilestoneSeries(),
    };

    const perSkillXp: Record<SkillKey, number[]> = {
      dictation: createZeroMilestoneSeries(),
      shadowing: createZeroMilestoneSeries(),
      speaking: createZeroMilestoneSeries(),
      vocab: createZeroMilestoneSeries(),
      writing: createZeroMilestoneSeries(),
    };

    const overallMinutes: number[] = createZeroMilestoneSeries();
    const overallXp: number[] = createZeroMilestoneSeries();

    const totalHeatmapDays = 24 * 7; // 168 days max window covering Mon..today
    const heatmapStartDate = getAppStartOfToday(
      new Date(today.getTime() - (totalHeatmapDays - 1) * 86_400_000)
    );

    const minQueryDate = getShiftedAppDateString(-(totalHeatmapDays - 1), today);
    const maxQueryDate = milestoneIsoDates[milestoneIsoDates.length - 1] || todayStr;

    // Database Results: Direct fail-closed Single Root Query + Scalar Weekly Rank Count
    let dbData: {
      profile: any;
      weeklyRankStr: string;
      wordsLearnedCount: number;
      practiceRecords: any[];
      examAttempts: any[];
      listeningProgresses: any[];
    } | null = null;

    if (userId !== "local_user") {
      const { startOfWeekStr: weekStartStr, endOfWeekStr: weekEndStr } =
        getWeekDateRange(today);
      const boundedWeekEndStr = todayStr <= weekEndStr ? todayStr : weekEndStr;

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

      if (profile) {
        const practiceRecords = profile.dailySkillPractices || [];
        const examAttempts = profile.examAttempts || [];
        const listeningProgresses = profile.listeningProgresses || [];
        const wordsLearnedCount = profile._count?.vocabularies ?? 0;

        // Calculate user's weekly XP & minutes cleanly on Mon-Sun (Asia/Ho_Chi_Minh)
        const weeklyRecords = practiceRecords.filter(
          (p) => p.date >= weekStartStr && p.date <= boundedWeekEndStr
        );
        const userWeeklyXp = weeklyRecords.reduce((sum, p) => sum + (p.xpEarned || 0), 0);
        const userWeeklyMinutes = weeklyRecords.reduce((sum, p) => sum + (p.minutes || 0), 0);

        // Compute weekly rank matching /api/leaderboard tie-breaker; never fallback to all-time totalXp when 0 XP
        let weeklyRankStr = "--";
        if (userWeeklyXp > 0) {
          try {
            const higherUsersResult = await prisma.$queryRaw<{ count: number }[]>`
              SELECT COUNT(*)::int as count FROM (
                SELECT
                  user_id,
                  COALESCE(SUM(xp_earned), 0)::int as periodic_xp,
                  COALESCE(SUM(minutes), 0)::int as periodic_minutes
                FROM daily_skill_practice
                WHERE date >= ${weekStartStr} AND date <= ${boundedWeekEndStr}
                GROUP BY user_id
              ) AS higher
              WHERE (higher.periodic_xp > ${userWeeklyXp})
                 OR (higher.periodic_xp = ${userWeeklyXp} AND higher.periodic_minutes > ${userWeeklyMinutes})
                 OR (higher.periodic_xp = ${userWeeklyXp} AND higher.periodic_minutes = ${userWeeklyMinutes} AND higher.user_id < ${userId});
            `;
            const higherCount = Number(higherUsersResult?.[0]?.count ?? 0);
            weeklyRankStr = `#${higherCount + 1}`;
          } catch (rawError) {
            if (isDatabaseUnavailableError(rawError)) throw rawError;
            console.warn("[analytics] Fallback scalar rank count:", rawError);
            weeklyRankStr = "--";
          }
        }

        dbData = {
          profile,
          weeklyRankStr,
          wordsLearnedCount,
          practiceRecords,
          examAttempts,
          listeningProgresses,
        };
      }
    }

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
        const bucket = normalizeAnalyticsSkillBucket(rec.skill);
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

        practiceDateMap[dt].totalXp += xp;
        if (isPracticeSkillKey(bucket)) {
          practiceDateMap[dt].totalMinutes += mins;
          practiceDateMap[dt].skills[bucket].minutes += mins;
          practiceDateMap[dt].skills[bucket].xp += xp;
        } else {
          // Keep non-5-skill records (reading, checkin, quests, placement) out of perSkill.vocab
          practiceDateMap[dt].extraActivityCount += 1;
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

    // 3. POPULATE 30-DAY MILESTONE BUCKETS WITH INTERVAL AGGREGATION (7 points)
    // Buckets aggregate all 30 days (-29..0) ending cleanly at Today (0..0)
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
          PRACTICE_SKILLS.forEach((sk) => {
            skillMins[sk] += dayData.skills[sk]?.minutes || 0;
            skillXps[sk] += dayData.skills[sk]?.xp || 0;
          });
        }
      }

      overallMinutes[mIdx] = bucketMinutes;
      overallXp[mIdx] = bucketXp;
      PRACTICE_SKILLS.forEach((sk) => {
        perSkillMinutes[sk][mIdx] = skillMins[sk];
        perSkillXp[sk][mIdx] = skillXps[sk];
      });
    });

    // 4. CONSTRUCT 6-MONTH HEATMAP MATRIX (24 WEEKS x 7 DAYS T2->CN in +07:00)
    const heatmapActivityMap: Record<
      string,
      { minutes: number; xp: number; extraActivityCount: number }
    > = {};
    Object.entries(practiceDateMap).forEach(([iso, dayVal]) => {
      heatmapActivityMap[iso] = {
        minutes: dayVal.totalMinutes,
        xp: dayVal.totalXp,
        extraActivityCount: dayVal.extraActivityCount,
      };
    });
    const { weeks: heatmapWeeks, totalActivities: heatmapTotalActivities } =
      buildMonSunHeatmapMatrix(heatmapActivityMap, today, 24);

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
          "Cache-Control": "private, no-store",
          "X-Cache": "MISS",
        },
      }
    );
  } catch (error: any) {
    console.error("Error in GET /api/user/analytics:", error);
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
