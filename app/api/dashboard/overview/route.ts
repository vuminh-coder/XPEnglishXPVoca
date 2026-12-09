import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { resolveApiErrorStatus } from "@/infrastructure/database/dbErrors";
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

// In-Flight Request Deduplication map: userId -> Promise<any>
const inFlightOverviewMap = new Map<string, Promise<any>>();

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const isGuest = !userId || userId === "guest_user" || userId === "local_user";
    const today = new Date();
    const todayStr = getLocalDateString(today);

    const cacheKey = `dashboard_overview:${userId}:${todayStr}`;
    if (!isGuest) {
      const cached = memoryCache.get<any>(cacheKey);
      if (cached) {
        return NextResponse.json(
          {
            success: true,
            data: cached,
          },
          {
            headers: {
              "Cache-Control": "private, s-maxage=30, stale-while-revalidate=60",
              "X-Cache": "HIT",
            },
          }
        );
      }

      // In-flight request coalescing to prevent cache stampedes
      if (inFlightOverviewMap.has(userId)) {
        const inFlightData = await inFlightOverviewMap.get(userId);
        return NextResponse.json(
          {
            success: true,
            data: inFlightData,
          },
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

    // Mon-Sun ISO week window for dashboard skills (Asia/Ho_Chi_Minh)
    const rollingDates: string[] = weekDates;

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

    if (isGuest) {
      return NextResponse.json({
        success: true,
        data: {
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
          studyPlan: {
            todayTask: "Luyện nghe chép Dictation 10 phút & ôn tập từ vựng",
          },
          skillPractice: {
            skills: initialSkillMap,
            xpSkills: initialSkillXpMap,
            dates: rollingDates,
            todayDate: todayStr,
          },
        },
      });
    }

    const fetchOverviewData = async () => {
      return await safeDbExecute(async () => {
        const startOfWeekDate = new Date(`${startOfWeekStr}T00:00:00.000+07:00`);
        const endOfWeekDate = new Date(`${endOfWeekStr}T23:59:59.999+07:00`);
        const startOfToday = getAppStartOfToday(today);

        const startRollingDate = new Date(`${rollingDates[0]}T00:00:00.000+07:00`);
        const endRollingDate = new Date(`${rollingDates[rollingDates.length - 1]}T23:59:59.999+07:00`);

        const minListeningDate = startOfWeekDate < startRollingDate ? startOfWeekDate : startRollingDate;
        const maxListeningDate = endOfWeekDate > endRollingDate ? endOfWeekDate : endRollingDate;

        const minDateStr = startOfWeekStr < rollingDates[0] ? startOfWeekStr : rollingDates[0];
        const maxDateStr = endOfWeekStr > rollingDates[rollingDates.length - 1] ? endOfWeekStr : rollingDates[rollingDates.length - 1];

        // SINGLE ROOT QUERY ARCHITECTURE:
        // Consolidates 8 parallel queries into 1 single query on Profile using nested relations and filtered _count.
        // Drops connection checkout from 8 connections to exactly 1 connection (87.5% pool pressure reduction).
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
            // 1. DailySkillPractice (contiguous range for index efficiency)
            dailySkillPractices: {
              where: {
                date: { gte: minDateStr, lte: maxDateStr },
              },
              select: { date: true, skill: true, minutes: true, xpEarned: true },
            },
            // 2. ExamAttempts this week
            examAttempts: {
              where: { startedAt: { gte: startOfWeekDate, lte: endOfWeekDate } },
              select: { startedAt: true },
            },
            // 3. ListeningProgress (this week + rolling dates)
            listeningProgresses: {
              where: { lastPracticedAt: { gte: minListeningDate, lte: maxListeningDate } },
              select: { lastPracticedAt: true, timeSpent: true },
            },
            // 4. UserVocabulary this week (select proficiency so today's review progress resets at midnight)
            vocabularies: {
              where: { lastPracticed: { gte: startOfWeekDate, lte: endOfWeekDate } },
              select: { lastPracticed: true, proficiency: true },
            },
            // 5. StudyPlan with selective, bounded dailyTasks (Leverages @@index([planId, date]))
            studyPlan: {
              select: {
                id: true,
                dailyTasks: {
                  where: {
                    date: {
                      gte: startOfToday,
                    },
                  },
                  take: 7,
                  orderBy: { date: "asc" },
                  select: { date: true, description: true },
                },
              },
            },
            // 6. Filtered counts computed inside PostgreSQL engine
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
        const examsThisWeek = profile?.examAttempts ?? [];
        const allListeningRecords = profile?.listeningProgresses ?? [];
        const vocabThisWeek = profile?.vocabularies ?? [];
        const studyPlan = profile?.studyPlan ?? null;

      // In-memory partitioning to preserve exact logic without extra queries
      const practicesThisWeek = allDailySkillPractices.filter(
        (p) => p.date >= startOfWeekStr && p.date <= endOfWeekStr
      );
      const rollingSkillPractices = allDailySkillPractices.filter((p) =>
        rollingDates.includes(p.date)
      );

      const listeningThisWeek = allListeningRecords.filter(
        (l) => l.lastPracticedAt && l.lastPracticedAt >= startOfWeekDate && l.lastPracticedAt <= endOfWeekDate
      );
      const listeningRollingRecords = allListeningRecords.filter(
        (l) => l.lastPracticedAt && l.lastPracticedAt >= startRollingDate && l.lastPracticedAt <= endRollingDate
      );

      const wordsTodayCount = vocabThisWeek.filter(
        (v) => v.lastPracticed && v.lastPracticed >= startOfToday
      ).length;
      const wordsReviewedTodayCount = vocabThisWeek.filter(
        (v) => v.lastPracticed && v.lastPracticed >= startOfToday && (v.proficiency ?? 0) > 0
      ).length;

      // --- 1. Compute Checkin & Unified Streak Data ---
      const { activeDates: activeDaysSet, checkedInDates } = collectUnifiedActivityDates({
        dailySkillPractices: practicesThisWeek,
        examAttempts: examsThisWeek,
        listeningProgresses: listeningThisWeek,
        vocabularies: vocabThisWeek,
      });

      const isCheckedInToday = checkedInDates.has(todayStr);

      // Server-authoritative consecutive days streak from unified learning + check-in dates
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
        wordsLearned: wordsLearnedCount,
        minutesStudied: profile?.minutesStudied || 0,
        todayStr,
      };

      // --- 2. Compute Challenges Data ---
      const practicesToday = practicesThisWeek.filter((p) => p.date === todayStr);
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

      const challenges = CHALLENGE_DEFINITIONS.map((def) => {
        let actualProgress = 0;
        switch (def.id) {
          case "learn_words":
            actualProgress = wordsTodayCount;
            break;
          case "review_cards":
            actualProgress = Math.max(wordsTodayCount, Math.min(def.target, wordsReviewedTodayCount));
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

      // --- 3. Compute Study Plan Data ---
      let todayTask: string | null = null;
      if (studyPlan && studyPlan.dailyTasks && studyPlan.dailyTasks.length > 0) {
        const found = studyPlan.dailyTasks.find((t: any) => {
          const taskDate = getLocalDateString(new Date(t.date));
          return taskDate === todayStr;
        });
        if (found) {
          todayTask = found.description;
        }
      }
      if (!todayTask) {
        todayTask = "Luyện nghe chép Dictation 10 phút & ôn tập từ vựng";
      }

      // --- 4. Compute Skill Practice Chart Data (Strict <= todayStr, never draw future) ---
      rollingSkillPractices.forEach((rec: any) => {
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

        const skillPractice = {
          skills: initialSkillMap,
          xpSkills: initialSkillXpMap,
          dates: rollingDates,
          todayDate: todayStr,
        };

        return {
          todayStr,
          checkin,
          challenges,
          studyPlan: { todayTask },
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
      memoryCache.set(cacheKey, overviewData, 30);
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
      { success: false, error: safeApiErrorMessage(error, "Không thể tải tổng quan bảng điều khiển.") },
      { status: resolveApiErrorStatus(error, 500) }
    );
  }
}
