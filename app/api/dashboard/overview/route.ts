import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { resolveApiErrorStatus } from "@/infrastructure/database/dbErrors";
import { afterAbove } from "@/shared/lib/topDown";
import {
  getLocalDateString,
  getAppStartOfToday,
  getWeekDateRange,
  calculateStreakFromActiveDates,
  collectUnifiedActivityDates,
} from "@/shared/utils/dateUtils";
import { NextResponse } from "next/server";

interface ChallengeDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  coinReward: number;
  target: number;
}

const CHALLENGE_DEFINITIONS: ChallengeDef[] = [
  { id: "learn_words", title: "Học 5 từ mới", description: "Thực hành 5 từ vựng hôm nay", icon: "📚", xpReward: 15, coinReward: 10, target: 5 },
  { id: "review_cards", title: "Ôn tập 10 từ vựng", description: "Hoàn thành 10 lượt ôn tập", icon: "🔄", xpReward: 20, coinReward: 15, target: 10 },
  { id: "win_pvp", title: "Thắng 1 trận PvP", description: "Giành chiến thắng trong Đấu trường", icon: "⚔️", xpReward: 25, coinReward: 20, target: 1 },
  { id: "speak_practice", title: "Luyện nói hoặc Shadowing", description: "Luyện phát âm chuẩn ít nhất 5 phút", icon: "🎤", xpReward: 25, coinReward: 20, target: 5 },
  { id: "write_essay", title: "Luyện Dictation / Viết", description: "Luyện nghe chép hoặc viết ít nhất 5 phút", icon: "✍️", xpReward: 25, coinReward: 20, target: 5 },
];

const VALID_SKILLS = ["dictation", "shadowing", "speaking", "vocab", "writing"] as const;
type SkillKey = (typeof VALID_SKILLS)[number];
type DashboardSection = "hero" | "mission" | "top" | "activity" | "quests";

const DEFAULT_TODAY_TASK = "Luyện nghe chép Dictation 10 phút & ôn tập từ vựng";

function normalizeSkill(rawSkill: string | undefined | null): SkillKey {
  if (!rawSkill) return "vocab";
  const s = rawSkill.toLowerCase().trim();
  if (s.includes("dictation") || s.includes("nghe") || s.includes("listening")) return "dictation";
  if (s.includes("shadowing") || s.includes("nhại")) return "shadowing";
  if (s.includes("speaking") || s.includes("nói") || s === "ai_ask") return "speaking";
  if (s.includes("writing") || s.includes("viết") || s.includes("grammar")) return "writing";
  return "vocab";
}

function buildEmptySkillMaps(rollingDates: string[]) {
  const initialSkillMap: Record<SkillKey, Record<string, number>> = {
    dictation: {},
    shadowing: {},
    speaking: {},
    vocab: {},
    writing: {},
  };
  const initialSkillXpMap: Record<SkillKey, Record<string, number>> = {
    dictation: {},
    shadowing: {},
    speaking: {},
    vocab: {},
    writing: {},
  };
  VALID_SKILLS.forEach((sk) => {
    rollingDates.forEach((dt) => {
      initialSkillMap[sk][dt] = 0;
      initialSkillXpMap[sk][dt] = 0;
    });
  });
  return { initialSkillMap, initialSkillXpMap };
}

function parseDashboardSection(request: Request): DashboardSection | null {
  try {
    const raw = new URL(request.url).searchParams.get("section");
    if (
      raw === "hero" ||
      raw === "mission" ||
      raw === "top" ||
      raw === "activity" ||
      raw === "quests"
    ) {
      return raw;
    }
  } catch {
    // Fallback to full overview when synthetic test URL omits host
  }
  return null;
}

function computeTodayTask(studyPlan: { dailyTasks?: Array<{ date: Date; description: string }> } | null, todayStr: string): string {
  if (studyPlan?.dailyTasks?.length) {
    const found = studyPlan.dailyTasks.find(
      (t) => getLocalDateString(new Date(t.date)) === todayStr
    );
    if (found?.description) {
      return found.description;
    }
  }
  return DEFAULT_TODAY_TASK;
}

function computeChallengesPayload({
  practicesToday,
  vocabToday,
  pvpWinsTodayCount,
  startOfToday,
}: {
  practicesToday: Array<{ skill: string; minutes?: number | null }>;
  vocabToday: Array<{ lastPracticed?: Date | null; proficiency?: number | null }>;
  pvpWinsTodayCount: number;
  startOfToday: Date;
}) {
  const wordsTodayCount = vocabToday.filter(
    (v) => v.lastPracticed && v.lastPracticed >= startOfToday
  ).length;
  const wordsReviewedTodayCount = vocabToday.filter(
    (v) =>
      v.lastPracticed &&
      v.lastPracticed >= startOfToday &&
      (v.proficiency ?? 0) > 0
  ).length;

  let speakingMinutes = 0;
  let writingMinutes = 0;
  const claimedChallengeIds = new Set<string>();

  practicesToday.forEach((p) => {
    if (p.skill === "speaking" || p.skill === "shadowing") {
      speakingMinutes += p.minutes || 0;
    }
    if (p.skill === "writing" || p.skill === "dictation") {
      writingMinutes += p.minutes || 0;
    }
    if (p.skill?.startsWith("challenge_claim_")) {
      claimedChallengeIds.add(p.skill.replace("challenge_claim_", ""));
    }
  });

  return CHALLENGE_DEFINITIONS.map((def) => {
    let actualProgress = 0;
    switch (def.id) {
      case "learn_words":
        actualProgress = wordsTodayCount;
        break;
      case "review_cards":
        actualProgress = Math.max(
          wordsTodayCount,
          Math.min(def.target, wordsReviewedTodayCount)
        );
        break;
      case "win_pvp":
        actualProgress = pvpWinsTodayCount;
        break;
      case "speak_practice":
        actualProgress = speakingMinutes;
        break;
      case "write_essay":
        actualProgress = writingMinutes;
        break;
      default:
        actualProgress = 0;
    }

    return {
      ...def,
      progress: actualProgress,
      isCompleted: actualProgress >= def.target,
      isClaimed: claimedChallengeIds.has(def.id),
    };
  });
}

function computeActivityPayload({
  profile,
  today,
  todayStr,
  startOfWeekStr,
  endOfWeekStr,
  startOfWeekDate,
  endOfWeekDate,
  startRollingDate,
  endRollingDate,
  rollingDates,
  wordsLearnedCount,
}: {
  profile: {
    currentStreak?: number | null;
    longestStreak?: number | null;
    totalXp?: number | null;
    coins?: number | null;
    minutesStudied?: number | null;
    streakFreezes?: number | null;
    dailySkillPractices?: Array<{ date: string; skill: string; minutes?: number | null; xpEarned?: number | null }>;
    examAttempts?: Array<{ startedAt: Date }>;
    listeningProgresses?: Array<{ lastPracticedAt: Date | null; timeSpent?: number | null }>;
    vocabularies?: Array<{ lastPracticed: Date | null; proficiency?: number | null }>;
  } | null;
  today: Date;
  todayStr: string;
  startOfWeekStr: string;
  endOfWeekStr: string;
  startOfWeekDate: Date;
  endOfWeekDate: Date;
  startRollingDate: Date;
  endRollingDate: Date;
  rollingDates: string[];
  wordsLearnedCount?: number;
}) {
  const { initialSkillMap, initialSkillXpMap } = buildEmptySkillMaps(rollingDates);
  const allDailySkillPractices = profile?.dailySkillPractices ?? [];
  const examsThisWeek = profile?.examAttempts ?? [];
  const allListeningRecords = profile?.listeningProgresses ?? [];
  const vocabThisWeek = profile?.vocabularies ?? [];

  const practicesThisWeek = allDailySkillPractices.filter(
    (p) => p.date >= startOfWeekStr && p.date <= endOfWeekStr
  );
  const rollingSkillPractices = allDailySkillPractices.filter((p) =>
    rollingDates.includes(p.date)
  );
  const listeningThisWeek = allListeningRecords.filter(
    (l) =>
      l.lastPracticedAt &&
      l.lastPracticedAt >= startOfWeekDate &&
      l.lastPracticedAt <= endOfWeekDate
  );
  const listeningRollingRecords = allListeningRecords.filter(
    (l) =>
      l.lastPracticedAt &&
      l.lastPracticedAt >= startRollingDate &&
      l.lastPracticedAt <= endRollingDate
  );

  const { activeDates: activeDaysSet, checkedInDates } = collectUnifiedActivityDates({
    dailySkillPractices: practicesThisWeek,
    examAttempts: examsThisWeek,
    listeningProgresses: listeningThisWeek,
    vocabularies: vocabThisWeek,
  });

  const isCheckedInToday = checkedInDates.has(todayStr);
  const { currentStreak: calculatedStreak } = calculateStreakFromActiveDates(
    activeDaysSet,
    today,
    profile?.streakFreezes ?? 0
  );
  const effectiveStreak =
    calculatedStreak > 0
      ? Math.max(calculatedStreak, profile?.currentStreak ?? 0)
      : profile?.currentStreak ?? 0;
  const effectiveLongest = Math.max(profile?.longestStreak || 0, effectiveStreak);

  const checkin = {
    isCheckedInToday,
    activeDaysInWeek: Array.from(activeDaysSet),
    checkedInDaysInWeek: Array.from(checkedInDates),
    currentStreak: effectiveStreak,
    longestStreak: effectiveLongest,
    streakFreezes: profile?.streakFreezes ?? 0,
    totalXp: profile?.totalXp || 0,
    coins: profile?.coins || 0,
    ...(typeof wordsLearnedCount === "number" ? { wordsLearned: wordsLearnedCount } : {}),
    minutesStudied: profile?.minutesStudied || 0,
    todayStr,
  };

  rollingSkillPractices.forEach((rec) => {
    const sk = normalizeSkill(rec.skill);
    if (initialSkillMap[sk] && rec.date && rec.date <= todayStr) {
      initialSkillMap[sk][rec.date] = (initialSkillMap[sk][rec.date] || 0) + (rec.minutes || 0);
    }
    if (initialSkillXpMap[sk] && rec.date && rec.date <= todayStr) {
      initialSkillXpMap[sk][rec.date] = (initialSkillXpMap[sk][rec.date] || 0) + (rec.xpEarned || 0);
    }
  });

  listeningRollingRecords.forEach((l) => {
    if (l.lastPracticedAt) {
      const dt = getLocalDateString(new Date(l.lastPracticedAt));
      if (dt <= todayStr && initialSkillMap.dictation && dt in initialSkillMap.dictation) {
        const estimatedMins = Math.max(5, Math.round((l.timeSpent || 0) / 60) || 5);
        initialSkillMap.dictation[dt] = Math.max(initialSkillMap.dictation[dt] || 0, estimatedMins);
      }
    }
  });

  return {
    checkin,
    skillPractice: {
      skills: initialSkillMap,
      xpSkills: initialSkillXpMap,
      dates: rollingDates,
      todayDate: todayStr,
    },
  };
}

function sliceCachedOverviewBySection(
  cached: any,
  section: DashboardSection,
  todayStr: string
) {
  const buildHeroStats = () => ({
    currentStreak: cached.checkin?.currentStreak ?? 0,
    longestStreak: cached.checkin?.longestStreak ?? 0,
    totalXp: cached.checkin?.totalXp ?? 0,
    coins: cached.checkin?.coins ?? 0,
    minutesStudied: cached.checkin?.minutesStudied ?? 0,
    streakFreezes: cached.checkin?.streakFreezes ?? 0,
    wordsLearned: cached.checkin?.wordsLearned ?? 0,
    wordsPracticedToday:
      cached.challenges?.find?.((c: { id?: string }) => c.id === "learn_words")
        ?.progress ?? 0,
  });

  if (section === "hero") {
    return {
      todayStr: cached.todayStr || todayStr,
      profileStats: buildHeroStats(),
    };
  }
  if (section === "mission") {
    return {
      todayStr: cached.todayStr || todayStr,
      studyPlan: cached.studyPlan || { todayTask: DEFAULT_TODAY_TASK },
    };
  }
  if (section === "top") {
    return {
      todayStr: cached.todayStr || todayStr,
      profileStats: buildHeroStats(),
      studyPlan: cached.studyPlan || { todayTask: DEFAULT_TODAY_TASK },
    };
  }
  if (section === "activity") {
    return {
      todayStr: cached.todayStr || todayStr,
      checkin: cached.checkin,
      skillPractice: cached.skillPractice,
    };
  }
  return {
    todayStr: cached.todayStr || todayStr,
    challenges: cached.challenges || [],
  };
}

// In-Flight Request Deduplication maps (full overview & section slices)
const inFlightOverviewMap = new Map<string, Promise<any>>();
const inFlightSectionMap = new Map<string, Promise<any>>();

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const isGuest = !userId || userId === "guest_user" || userId === "local_user";
    const section = parseDashboardSection(request);
    const today = new Date();
    const todayStr = getLocalDateString(today);
    const fullCacheKey = `dashboard_overview:${userId}:${todayStr}`;
    const sectionCacheKey = section ? `${fullCacheKey}:${section}` : fullCacheKey;

    if (!isGuest) {
      const fullCached = memoryCache.get<any>(fullCacheKey);
      if (fullCached) {
        return NextResponse.json(
          {
            success: true,
            data: section ? sliceCachedOverviewBySection(fullCached, section, todayStr) : fullCached,
          },
          {
            headers: {
              "Cache-Control": "private, s-maxage=30, stale-while-revalidate=60",
              "X-Cache": "HIT",
            },
          }
        );
      }

      if (section) {
        const sectionCached = memoryCache.get<any>(sectionCacheKey);
        if (sectionCached) {
          return NextResponse.json(
            { success: true, data: sectionCached },
            {
              headers: {
                "Cache-Control": "private, s-maxage=30, stale-while-revalidate=60",
                "X-Cache": "HIT",
              },
            }
          );
        }

        const inFlightSection = inFlightSectionMap.get(sectionCacheKey);
        if (inFlightSection) {
          return NextResponse.json(
            { success: true, data: await inFlightSection },
            {
              headers: {
                "Cache-Control": "private, s-maxage=30, stale-while-revalidate=60",
                "X-Cache": "IN_FLIGHT_COALESCED",
              },
            }
          );
        }
      } else if (inFlightOverviewMap.has(userId)) {
        const inFlightData = await inFlightOverviewMap.get(userId);
        return NextResponse.json(
          { success: true, data: inFlightData },
          {
            headers: {
              "Cache-Control": "private, s-maxage=30, stale-while-revalidate=60",
              "X-Cache": "IN_FLIGHT_COALESCED",
            },
          }
        );
      }
    }

    const { startOfWeekStr, endOfWeekStr, weekDates } = getWeekDateRange(today);
    const rollingDates: string[] = weekDates;
    const { initialSkillMap, initialSkillXpMap } = buildEmptySkillMaps(rollingDates);

    if (isGuest) {
      const guestFull = {
        todayStr,
        checkin: {
          isCheckedInToday: false,
          activeDaysInWeek: [],
          checkedInDaysInWeek: [],
          currentStreak: 0,
          longestStreak: 0,
          totalXp: 0,
          coins: 0,
          wordsLearned: 0,
          minutesStudied: 0,
          todayStr,
        },
        challenges: CHALLENGE_DEFINITIONS.map((c) => ({
          ...c,
          progress: 0,
          isCompleted: false,
          isClaimed: false,
        })),
        studyPlan: { todayTask: DEFAULT_TODAY_TASK },
        skillPractice: {
          skills: initialSkillMap,
          xpSkills: initialSkillXpMap,
          dates: rollingDates,
          todayDate: todayStr,
        },
      };

      return NextResponse.json({
        success: true,
        data: section ? sliceCachedOverviewBySection(guestFull, section, todayStr) : guestFull,
      });
    }

    const startOfWeekDate = new Date(`${startOfWeekStr}T00:00:00.000+07:00`);
    const endOfWeekDate = new Date(`${endOfWeekStr}T23:59:59.999+07:00`);
    const startOfToday = getAppStartOfToday(today);
    const startRollingDate = new Date(`${rollingDates[0]}T00:00:00.000+07:00`);
    const endRollingDate = new Date(`${rollingDates[rollingDates.length - 1]}T23:59:59.999+07:00`);
    const minListeningDate = startOfWeekDate < startRollingDate ? startOfWeekDate : startRollingDate;
    const maxListeningDate = endOfWeekDate > endRollingDate ? endOfWeekDate : endRollingDate;
    const minDateStr = startOfWeekStr < rollingDates[0] ? startOfWeekStr : rollingDates[0];
    const maxDateStr =
      endOfWeekStr > rollingDates[rollingDates.length - 1]
        ? endOfWeekStr
        : rollingDates[rollingDates.length - 1];

    // Staged section queries (Hero -> Mission -> Activity -> Quests) query only DB tables needed for each tier
    const runCachedSection = async <T,>(loader: () => Promise<T>) => {
      const promise = loader();
      inFlightSectionMap.set(sectionCacheKey, promise);
      let sectionData: T;
      try {
        sectionData = await promise;
      } finally {
        inFlightSectionMap.delete(sectionCacheKey);
      }
      if (sectionData) memoryCache.set(sectionCacheKey, sectionData, 30);
      return NextResponse.json(
        { success: true, data: sectionData },
        {
          headers: {
            "Cache-Control": "private, s-maxage=30, stale-while-revalidate=60",
            "X-Cache": "MISS",
          },
        }
      );
    };

    const loadHeroSection = () =>
      safeDbExecute(async () => {
        const profile = await prisma.profile.findUnique({
          where: { id: userId },
          select: {
            currentStreak: true,
            longestStreak: true,
            totalXp: true,
            coins: true,
            minutesStudied: true,
            streakFreezes: true,
            vocabularies: {
              where: { lastPracticed: { gte: startOfToday } },
              select: { lastPracticed: true },
            },
            _count: {
              select: {
                vocabularies: { where: { proficiency: { gt: 0 } } },
              },
            },
          },
        });

        const wordsPracticedToday = (profile?.vocabularies ?? []).filter(
          (v) => v.lastPracticed && v.lastPracticed >= startOfToday
        ).length;

        return {
          todayStr,
          profileStats: {
            currentStreak: profile?.currentStreak ?? 0,
            longestStreak: profile?.longestStreak ?? 0,
            totalXp: profile?.totalXp ?? 0,
            coins: profile?.coins ?? 0,
            minutesStudied: profile?.minutesStudied ?? 0,
            streakFreezes: profile?.streakFreezes ?? 0,
            wordsLearned: profile?._count?.vocabularies ?? 0,
            wordsPracticedToday,
          },
        };
      }, "Dashboard Overview Hero Query");

    const loadMissionSection = () =>
      safeDbExecute(async () => {
        const profile = await prisma.profile.findUnique({
          where: { id: userId },
          select: {
            studyPlan: {
              select: {
                id: true,
                dailyTasks: {
                  where: { date: { gte: startOfToday } },
                  take: 7,
                  orderBy: { date: "asc" },
                  select: { date: true, description: true },
                },
              },
            },
          },
        });

        return {
          todayStr,
          studyPlan: {
            todayTask: computeTodayTask(profile?.studyPlan ?? null, todayStr),
          },
        };
      }, "Dashboard Overview Mission Query");

    if (section === "hero") {
      return runCachedSection(loadHeroSection);
    }

    if (section === "mission") {
      return runCachedSection(loadMissionSection);
    }

    if (section === "top") {
      return runCachedSection(async () => {
        const heroPromise = loadHeroSection();
        const missionPromise = afterAbove(heroPromise, loadMissionSection);
        const [heroData, missionData] = await Promise.all([
          heroPromise.catch(() => null),
          missionPromise,
        ]);
        return {
          todayStr,
          profileStats: heroData?.profileStats ?? {
            currentStreak: 0,
            longestStreak: 0,
            totalXp: 0,
            coins: 0,
            minutesStudied: 0,
            streakFreezes: 0,
            wordsLearned: 0,
            wordsPracticedToday: 0,
          },
          studyPlan: missionData?.studyPlan ?? { todayTask: DEFAULT_TODAY_TASK },
        };
      });
    }

    if (section === "activity") {
      return runCachedSection(() =>
        safeDbExecute(async () => {
          const profile = await prisma.profile.findUnique({
            where: { id: userId },
            select: {
              currentStreak: true,
              longestStreak: true,
              totalXp: true,
              coins: true,
              minutesStudied: true,
              streakFreezes: true,
              updatedAt: true,
              dailySkillPractices: {
                where: { date: { gte: minDateStr, lte: maxDateStr } },
                select: { date: true, skill: true, minutes: true, xpEarned: true },
              },
              examAttempts: {
                where: { startedAt: { gte: startOfWeekDate, lte: endOfWeekDate } },
                select: { startedAt: true },
              },
              listeningProgresses: {
                where: { lastPracticedAt: { gte: minListeningDate, lte: maxListeningDate } },
                select: { lastPracticedAt: true, timeSpent: true },
              },
              vocabularies: {
                where: { lastPracticed: { gte: startOfWeekDate, lte: endOfWeekDate } },
                select: { lastPracticed: true, proficiency: true },
              },
            },
          });

          const activityPayload = computeActivityPayload({
            profile,
            today,
            todayStr,
            startOfWeekStr,
            endOfWeekStr,
            startOfWeekDate,
            endOfWeekDate,
            startRollingDate,
            endRollingDate,
            rollingDates,
          });

          return { todayStr, ...activityPayload };
        }, "Dashboard Overview Activity Query")
      );
    }

    if (section === "quests") {
      return runCachedSection(() =>
        safeDbExecute(async () => {
          const profile = await prisma.profile.findUnique({
            where: { id: userId },
            select: {
              dailySkillPractices: {
                where: { date: todayStr },
                select: { skill: true, minutes: true },
              },
              vocabularies: {
                where: { lastPracticed: { gte: startOfToday } },
                select: { lastPracticed: true, proficiency: true },
              },
              _count: {
                select: {
                  matchHistories: { where: { result: "WIN", createdAt: { gte: startOfToday } } },
                },
              },
            },
          });

          const challenges = computeChallengesPayload({
            practicesToday: profile?.dailySkillPractices ?? [],
            vocabToday: profile?.vocabularies ?? [],
            pvpWinsTodayCount: profile?._count?.matchHistories ?? 0,
            startOfToday,
          });

          return { todayStr, challenges };
        }, "Dashboard Overview Quests Query")
      );
    }

    // SINGLE ROOT QUERY ARCHITECTURE (Full Overview compatibility when no section query is passed)
    const fetchOverviewData = async () => {
      return await safeDbExecute(async () => {
        const profile = await prisma.profile.findUnique({
          where: { id: userId },
          select: {
            currentStreak: true,
            longestStreak: true,
            totalXp: true,
            coins: true,
            minutesStudied: true,
            streakFreezes: true,
            updatedAt: true,
            dailySkillPractices: {
              where: { date: { gte: minDateStr, lte: maxDateStr } },
              select: { date: true, skill: true, minutes: true, xpEarned: true },
            },
            examAttempts: {
              where: { startedAt: { gte: startOfWeekDate, lte: endOfWeekDate } },
              select: { startedAt: true },
            },
            listeningProgresses: {
              where: { lastPracticedAt: { gte: minListeningDate, lte: maxListeningDate } },
              select: { lastPracticedAt: true, timeSpent: true },
            },
            vocabularies: {
              where: { lastPracticed: { gte: startOfWeekDate, lte: endOfWeekDate } },
              select: { lastPracticed: true, proficiency: true },
            },
            studyPlan: {
              select: {
                id: true,
                dailyTasks: {
                  where: { date: { gte: startOfToday } },
                  take: 7,
                  orderBy: { date: "asc" },
                  select: { date: true, description: true },
                },
              },
            },
            _count: {
              select: {
                vocabularies: { where: { proficiency: { gt: 0 } } },
                matchHistories: { where: { result: "WIN", createdAt: { gte: startOfToday } } },
              },
            },
          },
        });

        const wordsLearnedCount = profile?._count?.vocabularies ?? 0;
        const pvpWinsTodayCount = profile?._count?.matchHistories ?? 0;
        const allDailySkillPractices = profile?.dailySkillPractices ?? [];
        const vocabThisWeek = profile?.vocabularies ?? [];

        const { checkin, skillPractice } = computeActivityPayload({
          profile,
          today,
          todayStr,
          startOfWeekStr,
          endOfWeekStr,
          startOfWeekDate,
          endOfWeekDate,
          startRollingDate,
          endRollingDate,
          rollingDates,
          wordsLearnedCount,
        });

        const practicesToday = allDailySkillPractices.filter((p) => p.date === todayStr);
        const challenges = computeChallengesPayload({
          practicesToday,
          vocabToday: vocabThisWeek,
          pvpWinsTodayCount,
          startOfToday,
        });

        return {
          todayStr,
          checkin,
          challenges,
          studyPlan: {
            todayTask: computeTodayTask(profile?.studyPlan ?? null, todayStr),
          },
          skillPractice,
        };
      }, "Dashboard Overview Query");
    };

    const overviewPromise = fetchOverviewData();
    if (!isGuest) {
      inFlightOverviewMap.set(userId, overviewPromise);
    }

    let overviewData;
    try {
      overviewData = await overviewPromise;
    } finally {
      if (!isGuest) {
        inFlightOverviewMap.delete(userId);
      }
    }

    if (!isGuest && overviewData) {
      memoryCache.set(fullCacheKey, overviewData, 30);
    }

    return NextResponse.json(
      {
        success: true,
        data: overviewData,
      },
      {
        headers: {
          "Cache-Control": isGuest
            ? "public, s-maxage=60, stale-while-revalidate=120"
            : "private, s-maxage=30, stale-while-revalidate=60",
          "X-Cache": "MISS",
        },
      }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể tải tổng quan bảng điều khiển."),
      },
      { status: resolveApiErrorStatus(error, 500) }
    );
  }
}
