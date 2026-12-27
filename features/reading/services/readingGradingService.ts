import {
  ALL_READING_PASSAGES_DATA,
  findReadingPassageById,
  ReadingPassage,
} from "../data/readingMockData";
import { prisma } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { invalidateReadingServerCaches } from "../utils/readingServerCache";
import { consumeDailyCounterQuota } from "@/infrastructure/security/telemetryGuard";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { calculateLevelProgression } from "@/shared/utils/xp";

export const READING_PASS_PERCENT = 60;
export const READING_MAX_FIRST_CLAIM_XP = 120;
export const READING_MAX_REPEAT_ATTEMPT_XP = 5;
export const READING_MAX_DAILY_REPEAT_XP = 25;

export interface ReadingQuestionGradingResult {
  questionId: string;
  questionText: string;
  selectedOption: number;
  correctOption: number;
  isCorrect: boolean;
  explanation: string;
}

export interface ReadingGradingSummary {
  passageId: string;
  passageTitle: string;
  totalQuestions: number;
  correctCount: number;
  scorePercentage: number;
  accuracy: number;
  xpEarned: number;
  accuracyBonus: number;
  breakdown: {
    baseXp: number;
    perQuestionXp: number;
    accuracyBonus: number;
  };
  timeSpentSeconds: number;
  isPassed: boolean;
  completedAt: string;
}

export interface ReadingGradingResult {
  success: boolean;
  summary: ReadingGradingSummary;
  results: ReadingQuestionGradingResult[];
}

/**
 * Resolves a reading passage from mock dataset by canonical ID, case-insensitive ID,
 * or numeric shorthand (e.g. "5" -> "r5").
 */
export function resolveReadingPassage(passageId: string): ReadingPassage | null {
  if (!passageId) return null;
  const byHelper = findReadingPassageById(passageId);
  if (byHelper) return byHelper;
  const cleanId = passageId.trim().toLowerCase();
  return ALL_READING_PASSAGES_DATA.find((p) => p.id.toLowerCase() === cleanId) ?? null;
}

/**
 * Server-side grading logic for a reading passage quiz attempt.
 * Evaluates submitted answer indices against server dataset, prevents client-side tampering,
 * calculates accuracy, XP reward, and returns full question explanations.
 */
export function gradeReadingPassageAttempt(
  passageId: string,
  answers: Record<string, number> | Array<{ questionId: string; selectedOption: number }>,
  timeSpentSeconds: number = 60
): ReadingGradingResult {
  const passage = resolveReadingPassage(passageId);
  if (!passage) {
    throw new Error(`Reading passage not found: "${passageId}"`);
  }

  if (!passage.questions || passage.questions.length === 0) {
    throw new Error(`Bài đọc "${passage.title}" không có câu hỏi trắc nghiệm.`);
  }

  // Normalize answers into a lookup map: { [questionId]: optionIndex }
  const answersMap: Record<string, number> = {};
  if (Array.isArray(answers)) {
    answers.forEach((item) => {
      if (item && item.questionId) {
        answersMap[item.questionId] = Number(item.selectedOption);
      }
    });
  } else if (typeof answers === "object" && answers !== null) {
    Object.entries(answers).forEach(([qId, optIdx]) => {
      answersMap[qId] = Number(optIdx);
    });
  }

  // Anti-cheat sanitization: time spent must be positive and reasonable
  const sanitizedTimeSeconds = Math.max(
    5,
    Math.min(7200, isNaN(timeSpentSeconds) ? 60 : Math.round(timeSpentSeconds))
  );

  let correctCount = 0;

  const results: ReadingQuestionGradingResult[] = passage.questions.map((q) => {
    const userAnswerIndex = answersMap[q.id];
    const hasAnswered = typeof userAnswerIndex === "number" && !isNaN(userAnswerIndex);

    // Validate bounds against available options
    const isValidOptionRange =
      hasAnswered && userAnswerIndex >= 0 && userAnswerIndex < q.options.length;

    const isCorrect = isValidOptionRange && userAnswerIndex === q.correct;
    if (isCorrect) {
      correctCount++;
    }

    return {
      questionId: q.id,
      questionText: q.text,
      selectedOption: isValidOptionRange ? userAnswerIndex : -1,
      correctOption: q.correct,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const totalQuestions = passage.questions.length;
  const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
  const isPassed = scorePercentage >= READING_PASS_PERCENT;

  // XP Reward Formula (requires minimum passing accuracy >= 60%):
  // Base completion XP = 20 XP
  // Per correct question = 15 XP
  // Accuracy Bonus: 100% -> +15 XP bonus, >= 80% -> +10 XP bonus
  const baseXp = isPassed ? 20 : 0;
  const perQuestionXp = isPassed ? correctCount * 15 : 0;
  let accuracyBonus = 0;
  if (isPassed) {
    if (scorePercentage >= 100) {
      accuracyBonus = 15;
    } else if (scorePercentage >= 80) {
      accuracyBonus = 10;
    }
  }

  const xpEarned = baseXp + perQuestionXp + accuracyBonus;

  return {
    success: true,
    summary: {
      passageId: passage.id,
      passageTitle: passage.title,
      totalQuestions,
      correctCount,
      scorePercentage,
      accuracy: scorePercentage,
      xpEarned,
      accuracyBonus,
      breakdown: {
        baseXp,
        perQuestionXp,
        accuracyBonus,
      },
      timeSpentSeconds: sanitizedTimeSeconds,
      isPassed,
      completedAt: new Date().toISOString(),
    },
    results,
  };
}

export interface ReadingPersistResult {
  persisted: boolean;
  xpEarned: number;
  profile?: {
    id: string;
    totalXp: number;
    level: number;
    title: string;
    coins: number;
    minutesStudied: number;
  } | null;
}

/**
 * Persists the graded attempt and user rewards into the PostgreSQL database via Prisma.
 * Enforces anti-cheat caps (<= 30 mins, repeat-passage XP cap via ReadingProgress),
 * computes level progression, and returns authoritative Profile stats.
 */
export async function persistReadingAttemptToDatabase(
  userId: string,
  summary: ReadingGradingSummary
): Promise<ReadingPersistResult> {
  if (!userId || userId.startsWith("guest_") || userId === "local_user") {
    return { persisted: false, xpEarned: summary.xpEarned, profile: null };
  }

  const todayStr = getLocalDateString(new Date());
  const minutesStudied = Math.min(30, Math.max(1, Math.round(summary.timeSpentSeconds / 60)));

  const txResult = await prisma.$transaction(async (tx) => {
    let existingProgress: { bestScore: number; xpClaimed: boolean } | null = null;
    if ((tx as any).readingProgress?.findUnique) {
      existingProgress = await (tx as any).readingProgress.findUnique({
        where: {
          userId_passageId: {
            userId,
            passageId: summary.passageId,
          },
        },
        select: { bestScore: true, xpClaimed: true },
      });
    }

    let effectiveXp = 0;
    if (summary.isPassed) {
      if (existingProgress?.xpClaimed) {
        const rawRepeatXp = Math.min(READING_MAX_REPEAT_ATTEMPT_XP, Math.max(0, summary.xpEarned));
        effectiveXp = await consumeDailyCounterQuota(
          "reading_repeat_xp",
          userId,
          todayStr,
          rawRepeatXp,
          READING_MAX_DAILY_REPEAT_XP,
          tx as any
        );
      } else {
        effectiveXp = Math.min(READING_MAX_FIRST_CLAIM_XP, Math.max(0, summary.xpEarned));
      }
    }

    const nextXpClaimed = Boolean(
      existingProgress?.xpClaimed || (summary.isPassed && effectiveXp > 0)
    );

    if ((tx as any).readingProgress?.upsert && (summary.isPassed || existingProgress)) {
      await (tx as any).readingProgress.upsert({
        where: {
          userId_passageId: {
            userId,
            passageId: summary.passageId,
          },
        },
        create: {
          userId,
          passageId: summary.passageId,
          bestScore: summary.scorePercentage,
          xpClaimed: nextXpClaimed,
          completedAt: new Date(),
        },
        update: {
          bestScore: Math.max(existingProgress?.bestScore ?? 0, summary.scorePercentage),
          xpClaimed: nextXpClaimed,
          completedAt: new Date(),
        },
      });
    }

    const currentProfile = await tx.profile.findUnique({
      where: { id: userId },
      select: {
        id: true,
        totalXp: true,
        level: true,
        title: true,
        coins: true,
        minutesStudied: true,
      },
    });

    const baseXp = currentProfile?.totalXp ?? 0;
    const newTotalXp = baseXp + effectiveXp;
    const { level: newLevel, title: newTitle, levelUpCoins } = calculateLevelProgression(
      newTotalXp,
      currentProfile?.level ?? 1,
      currentProfile?.title ?? "Tân Binh"
    );

    const updatedProfile = await tx.profile.update({
      where: { id: userId },
      data: {
        totalXp: newTotalXp,
        level: newLevel,
        title: newTitle,
        ...(levelUpCoins > 0 ? { coins: { increment: levelUpCoins } } : {}),
        minutesStudied: { increment: minutesStudied },
      },
      select: {
        id: true,
        totalXp: true,
        level: true,
        title: true,
        coins: true,
        minutesStudied: true,
      },
    });

    await tx.dailySkillPractice.upsert({
      where: {
        userId_skill_date: {
          userId,
          skill: "reading",
          date: todayStr,
        },
      },
      create: {
        userId,
        date: todayStr,
        skill: "reading",
        xpEarned: effectiveXp,
        minutes: minutesStudied,
      },
      update: {
        xpEarned: { increment: effectiveXp },
        minutes: { increment: minutesStudied },
      },
    });

    return { updatedProfile, effectiveXp };
  });

  invalidateDashboardCache(userId);
  invalidateReadingServerCaches(userId);
  return {
    persisted: true,
    xpEarned: txResult.effectiveXp,
    profile: txResult.updatedProfile,
  };
}

/**
 * Retrieves the aggregated reading progress for a given user.
 */
export async function getUserReadingStats(userId?: string | null): Promise<{
  totalReadingMinutes: number;
  totalReadingXp: number;
  todayMinutes: number;
  todayXp: number;
  completedPassages: string[];
  totalPassagesRead: number;
  totalWordsRead: number;
  averageScore: number;
}> {
  if (!userId || userId.startsWith("guest_") || userId === "local_user") {
    return {
      totalReadingMinutes: 0,
      totalReadingXp: 0,
      todayMinutes: 0,
      todayXp: 0,
      completedPassages: [],
      totalPassagesRead: 0,
      totalWordsRead: 0,
      averageScore: 0,
    };
  }

  const todayStr = getLocalDateString(new Date());

  const [allPractice, progressRows] = await Promise.all([
    prisma.dailySkillPractice.findMany({
      where: {
        userId,
        skill: "reading",
      },
      orderBy: { date: "desc" },
      take: 1000,
    }),
    (prisma as any).readingProgress?.findMany
      ? (prisma as any).readingProgress.findMany({
          where: { userId },
          select: { passageId: true, bestScore: true, xpClaimed: true },
          orderBy: { completedAt: "desc" },
          take: 500,
        })
      : Promise.resolve([]),
  ]);

  let totalReadingMinutes = 0;
  let totalReadingXp = 0;
  let todayMinutes = 0;
  let todayXp = 0;

  allPractice.forEach((record) => {
    totalReadingMinutes += record.minutes;
    totalReadingXp += record.xpEarned;
    if (record.date === todayStr) {
      todayMinutes += record.minutes;
      todayXp += record.xpEarned;
    }
  });

  const completedMap = new Map<string, number>();
  if (Array.isArray(progressRows)) {
    for (const row of progressRows as Array<{
      passageId?: string;
      bestScore?: number;
      xpClaimed?: boolean;
    }>) {
      const pid = typeof row?.passageId === "string" ? row.passageId.trim() : "";
      const score = Number(row?.bestScore ?? 0);
      if (!pid || (!row?.xpClaimed && score < READING_PASS_PERCENT)) continue;
      if (!completedMap.has(pid)) {
        completedMap.set(pid, score);
      }
    }
  }

  const completedPassages = Array.from(completedMap.keys());
  const totalPassagesRead = completedPassages.length;
  let totalWordsRead = 0;
  let scoreSum = 0;
  completedMap.forEach((score, pid) => {
    const passage = resolveReadingPassage(pid);
    totalWordsRead += passage?.wordCount ?? 0;
    scoreSum += Math.max(0, Math.min(100, Math.round(score)));
  });
  const averageScore = totalPassagesRead > 0 ? Math.round(scoreSum / totalPassagesRead) : 0;

  return {
    totalReadingMinutes,
    totalReadingXp,
    todayMinutes,
    todayXp,
    completedPassages,
    totalPassagesRead,
    totalWordsRead,
    averageScore,
  };
}
