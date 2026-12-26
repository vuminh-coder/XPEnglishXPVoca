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
type AnalyticsSection = "metrics" | "heatmap" | "charts";

function parseAnalyticsSection(request: Request): AnalyticsSection | null {
  try {
    const raw = new URL(request.url).searchParams.get("section");
    if (raw === "metrics" || raw === "heatmap" || raw === "charts") {
      return raw;
    }
  } catch {
    // Synthetic test URL without full origin falls back cleanly to full analytics payload
  }
  return null;
}

function sliceAnalyticsBySection(data: any, section: AnalyticsSection) {
  if (section === "metrics") {
    return { stats: data.stats };
  }
  if (section === "heatmap") {
    return { heatmap: data.heatmap };
  }
  return { series: data.series, perSkill: data.perSkill };
}

async function resolveWeeklyRankStr(
  userId: string,
  userWeeklyXp: number,
  userWeeklyMinutes: number,
  weekStartStr: string,
  boundedWeekEndStr: string
): Promise<string> {
  if (userWeeklyXp <= 0) return "--";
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
    return `#${higherCount + 1}`;
  } catch (rawError) {
    if (isDatabaseUnavailableError(rawError)) throw rawError;
    console.warn("[analytics] Fallback scalar rank count:", rawError);
    return "--";
  }
}

function buildPracticeDateMap(
  practiceRecords: any[] = [],
  examAttempts: any[] = [],
  listeningProgresses: any[] = []
) {
  const practiceDateMap: Record<
    string,
    {
      totalMinutes: number;
      totalXp: number;
      skills: Record<SkillKey, { minutes: number; xp: number }>;
      extraActivityCount: number;
    }
  > = {};

  const ensureEntry = (dt: string) => {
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
    return practiceDateMap[dt];
  };

  practiceRecords.forEach((rec: any) => {
    const bucket = normalizeAnalyticsSkillBucket(rec.skill);
    const entry = ensureEntry(rec.date);
    const mins = rec.minutes || 0;
    const xp = rec.xpEarned || 0;

    entry.totalXp += xp;
    if (isPracticeSkillKey(bucket)) {
      entry.totalMinutes += mins;
      entry.skills[bucket].minutes += mins;
      entry.skills[bucket].xp += xp;
    } else {
      entry.extraActivityCount += 1;
    }
  });

  examAttempts.forEach((exam: any) => {
    const examDate = getLocalDateString(new Date(exam.startedAt));
    ensureEntry(examDate).extraActivityCount += 2;
  });

  listeningProgresses.forEach((lp: any) => {
    const lpDate = getLocalDateString(new Date(lp.lastPracticedAt));
    ensureEntry(lpDate).extraActivityCount += 1;
  });

  return practiceDateMap;
}

function buildChartsSeriesFromMap(
  practiceDateMap: ReturnType<typeof buildPracticeDateMap>,
  today: Date
) {
  const milestoneDates = getRolling30DayMilestoneDates(today);
  const milestoneIsoDates = getRolling30DayMilestoneIsoDates(today);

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

  ROLLING_30D_BUCKET_RANGES.forEach((range, mIdx) => {
    let bucketMinutes = 0;
    let bucketXp = 0;
    const skillMins: Record<SkillKey, number> = {
      dictation: 0,
      shadowing: 0,
      speaking: 0,
      vocab: 0,
      writing: 0,
    };
    const skillXps: Record<SkillKey, number> = {
      dictation: 0,
      shadowing: 0,
      speaking: 0,
      vocab: 0,
      writing: 0,
    };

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

  return {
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
  };
}

function buildHeatmapFromMap(
  practiceDateMap: ReturnType<typeof buildPracticeDateMap>,
  today: Date
) {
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
  const { weeks, totalActivities } = buildMonSunHeatmapMatrix(heatmapActivityMap, today, 24);
  return { weeks, totalActivities };
}

export async function GET(request: Request) {
  try {
    const authUserId = await getAuthenticatedUserId(request);
    const userId = authUserId || "local_user";
    const section = parseAnalyticsSection(request);

    const today = new Date();
    const todayStr = getLocalDateString(today);

    const cacheKey = `analytics:${userId}:${todayStr}`;
    const sectionCacheKey = section ? `${cacheKey}:${section}` : cacheKey;

    if (userId !== "local_user") {
      const cachedData = memoryCache.get<any>(cacheKey);
      if (cachedData) {
        return NextResponse.json(
          {
            success: true,
            data: section ? sliceAnalyticsBySection(cachedData, section) : cachedData,
          },
          {
            headers: {
              "Cache-Control": "private, no-store",
              "X-Cache": "HIT",
            },
          }
        );
      }

      if (section) {
        const cachedSection = memoryCache.get<any>(sectionCacheKey);
        if (cachedSection) {
          return NextResponse.json(
            { success: true, data: cachedSection },
            {
              headers: {
                "Cache-Control": "private, no-store",
                "X-Cache": "HIT",
              },
            }
          );
        }
      }
    }

    const totalHeatmapDays = 24 * 7; // 168 days max window covering Mon..today
    const heatmapStartDate = getAppStartOfToday(
      new Date(today.getTime() - (totalHeatmapDays - 1) * 86_400_000)
    );
    const milestoneIsoDates = getRolling30DayMilestoneIsoDates(today);
    const minQueryDate = getShiftedAppDateString(-(totalHeatmapDays - 1), today);
    const maxQueryDate = milestoneIsoDates[milestoneIsoDates.length - 1] || todayStr;

    // Staged section slices (Top -> Bottom): metrics -> heatmap -> charts
    if (section === "metrics") {
      let stats = {
        currentStreak: 0,
        longestStreak: 0,
        wordsLearned: 0,
        minutesStudied: 0,
        totalXp: 0,
        weeklyRank: "--",
      };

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
            dailySkillPractices: {
              where: { date: { gte: weekStartStr, lte: boundedWeekEndStr } },
              select: { minutes: true, xpEarned: true },
            },
            _count: {
              select: {
                vocabularies: {
                  where: {
                    OR: [{ isFavorite: true }, { proficiency: { gt: 0 } }],
                  },
                },
              },
            },
          },
        });

        if (profile) {
          const weeklyRecords = profile.dailySkillPractices || [];
          const userWeeklyXp = weeklyRecords.reduce((sum, p) => sum + (p.xpEarned || 0), 0);
          const userWeeklyMinutes = weeklyRecords.reduce((sum, p) => sum + (p.minutes || 0), 0);
          const weeklyRankStr = await resolveWeeklyRankStr(
            userId,
            userWeeklyXp,
            userWeeklyMinutes,
            weekStartStr,
            boundedWeekEndStr
          );

          stats = {
            currentStreak: profile.currentStreak ?? 0,
            longestStreak: profile.longestStreak ?? profile.currentStreak ?? 0,
            wordsLearned: profile._count?.vocabularies ?? 0,
            minutesStudied: profile.minutesStudied || 0,
            totalXp: profile.totalXp || 0,
            weeklyRank: weeklyRankStr,
          };
        }
      }

      const metricsPayload = { stats };
      if (userId !== "local_user") {
        memoryCache.set(sectionCacheKey, metricsPayload, 60);
      }
      return NextResponse.json(
        { success: true, data: metricsPayload },
        { headers: { "Cache-Control": "private, no-store", "X-Cache": "MISS" } }
      );
    }

    if (section === "heatmap") {
      let practiceDateMap: ReturnType<typeof buildPracticeDateMap> = {};
      if (userId !== "local_user") {
        const profile = await prisma.profile.findUnique({
          where: { id: userId },
          select: {
            dailySkillPractices: {
              where: { date: { gte: minQueryDate, lte: maxQueryDate } },
              select: { skill: true, date: true, minutes: true, xpEarned: true },
            },
            examAttempts: {
              where: { startedAt: { gte: heatmapStartDate } },
              select: { startedAt: true },
            },
            listeningProgresses: {
              where: { lastPracticedAt: { gte: heatmapStartDate } },
              select: { lastPracticedAt: true },
            },
          },
        });
        practiceDateMap = buildPracticeDateMap(
          profile?.dailySkillPractices ?? [],
          profile?.examAttempts ?? [],
          profile?.listeningProgresses ?? []
        );
      }

      const heatmapPayload = { heatmap: buildHeatmapFromMap(practiceDateMap, today) };
      if (userId !== "local_user") {
        memoryCache.set(sectionCacheKey, heatmapPayload, 60);
      }
      return NextResponse.json(
        { success: true, data: heatmapPayload },
        { headers: { "Cache-Control": "private, no-store", "X-Cache": "MISS" } }
      );
    }

    if (section === "charts") {
      let practiceDateMap: ReturnType<typeof buildPracticeDateMap> = {};
      if (userId !== "local_user") {
        const minChartsDateStr = getShiftedAppDateString(-29, today);
        const profile = await prisma.profile.findUnique({
          where: { id: userId },
          select: {
            dailySkillPractices: {
              where: { date: { gte: minChartsDateStr, lte: maxQueryDate } },
              select: { skill: true, date: true, minutes: true, xpEarned: true },
            },
          },
        });
        practiceDateMap = buildPracticeDateMap(profile?.dailySkillPractices ?? []);
      }

      const chartsPayload = buildChartsSeriesFromMap(practiceDateMap, today);
      if (userId !== "local_user") {
        memoryCache.set(sectionCacheKey, chartsPayload, 60);
      }
      return NextResponse.json(
        { success: true, data: chartsPayload },
        { headers: { "Cache-Control": "private, no-store", "X-Cache": "MISS" } }
      );
    }

    // SINGLE ROOT QUERY (Full Analytics compatibility when no section query is passed)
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

        const weeklyRankStr = await resolveWeeklyRankStr(
          userId,
          userWeeklyXp,
          userWeeklyMinutes,
          weekStartStr,
          boundedWeekEndStr
        );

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

    const practiceDateMap = buildPracticeDateMap(
      dbData?.practiceRecords ?? [],
      dbData?.examAttempts ?? [],
      dbData?.listeningProgresses ?? []
    );

    const { series, perSkill } = buildChartsSeriesFromMap(practiceDateMap, today);
    const heatmap = buildHeatmapFromMap(practiceDateMap, today);

    const responsePayload = {
      stats: {
        currentStreak,
        longestStreak,
        wordsLearned: finalWordsLearned,
        minutesStudied,
        totalXp,
        weeklyRank: weeklyRankStr,
      },
      series,
      perSkill,
      heatmap,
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
