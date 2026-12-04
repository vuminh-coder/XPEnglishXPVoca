import {
  getAppStartOfToday,
  getLocalDateString,
  getShiftedAppDateString,
} from "@/shared/utils/dateUtils";

interface UnifiedActivityDbClient {
  dailySkillPractice?: {
    findFirst?: (args: any) => Promise<{ date?: string | null } | null>;
  };
  examAttempt?: {
    findFirst?: (args: any) => Promise<{ startedAt?: Date | null } | null>;
  };
  listeningProgress?: {
    findFirst?: (args: any) => Promise<{ lastPracticedAt?: Date | null } | null>;
  };
  userVocabulary?: {
    findFirst?: (args: any) => Promise<{ lastPracticed?: Date | null } | null>;
  };
}

/**
 * Checks whether a user has ANY recorded study or check-in activity within a specific
 * Asia/Ho_Chi_Minh calendar day [dayStr 00:00:00+07:00 .. nextDay 00:00:00+07:00).
 * Safely uses optional chaining for compatibility with partial Prisma transaction mocks in tests.
 */
async function hasUnifiedActivityOnAppDay(
  db: UnifiedActivityDbClient,
  userId: string,
  dayStr: string
): Promise<boolean> {
  const dayStart = new Date(`${dayStr}T00:00:00.000+07:00`);
  const dayEnd = new Date(dayStart.getTime() + 86_400_000 - 1);

  const checks: Promise<boolean>[] = [];

  if (db.dailySkillPractice?.findFirst) {
    checks.push(
      db.dailySkillPractice
        .findFirst({
          where: { userId, date: dayStr },
          select: { date: true },
        })
        .then(Boolean)
        .catch(() => false)
    );
  }

  if (db.examAttempt?.findFirst) {
    checks.push(
      db.examAttempt
        .findFirst({
          where: { userId, startedAt: { gte: dayStart, lte: dayEnd } },
          select: { startedAt: true },
        })
        .then(Boolean)
        .catch(() => false)
    );
  }

  if (db.listeningProgress?.findFirst) {
    checks.push(
      db.listeningProgress
        .findFirst({
          where: { userId, lastPracticedAt: { gte: dayStart, lte: dayEnd } },
          select: { lastPracticedAt: true },
        })
        .then(Boolean)
        .catch(() => false)
    );
  }

  if (db.userVocabulary?.findFirst) {
    checks.push(
      db.userVocabulary
        .findFirst({
          where: { userId, lastPracticed: { gte: dayStart, lte: dayEnd } },
          select: { lastPracticed: true },
        })
        .then(Boolean)
        .catch(() => false)
    );
  }

  const results = await Promise.all(checks);
  return results.some(Boolean);
}

/**
 * Computes the next streak & freeze count consistently whenever a user studies OR checks in today.
 * - Counts a calendar day at most once even if user both studies and checks in on the same day.
 * - Bridges missed days cleanly using Asia/Ho_Chi_Minh dates across all 4 activity sources.
 */
export async function resolveNextUnifiedStreak(
  db: UnifiedActivityDbClient,
  {
    userId,
    now = new Date(),
    currentStreak = 0,
    longestStreak = 0,
    streakFreezes = 0,
    alreadyCountedTodayOverride,
  }: {
    userId: string;
    now?: Date;
    currentStreak?: number;
    longestStreak?: number;
    streakFreezes?: number;
    alreadyCountedTodayOverride?: boolean;
  }
): Promise<{
  newStreak: number;
  newLongestStreak: number;
  newFreezes: number;
  alreadyCountedToday: boolean;
}> {
  const todayStr = getLocalDateString(now);
  const yesterdayStr = getShiftedAppDateString(-1, now);
  const dayBeforeYesterdayStr = getShiftedAppDateString(-2, now);

  let alreadyCountedToday = Boolean(alreadyCountedTodayOverride);
  if (alreadyCountedTodayOverride === undefined && db.dailySkillPractice?.findFirst) {
    const existingDspToday = await db.dailySkillPractice
      .findFirst({
        where: { userId, date: todayStr },
        select: { date: true },
      })
      .catch(() => null);
    alreadyCountedToday = Boolean(existingDspToday);
  }

  let newStreak = Math.max(1, currentStreak || 0);
  let newFreezes = Math.max(0, streakFreezes ?? 0);

  if (!alreadyCountedToday) {
    const hadYesterdayActivity = await hasUnifiedActivityOnAppDay(
      db,
      userId,
      yesterdayStr
    );

    if (hadYesterdayActivity) {
      newStreak = Math.max(1, currentStreak || 0) + 1;
    } else if (newFreezes > 0) {
      const hadDayBeforeYesterdayActivity = await hasUnifiedActivityOnAppDay(
        db,
        userId,
        dayBeforeYesterdayStr
      );
      if (hadDayBeforeYesterdayActivity) {
        newFreezes -= 1;
        newStreak = Math.max(1, currentStreak || 0) + 1;
      } else {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }
  }

  const newLongestStreak = Math.max(longestStreak || 1, newStreak);
  return {
    newStreak,
    newLongestStreak,
    newFreezes,
    alreadyCountedToday,
  };
}

export function getAppTodayStart(now: Date = new Date()): Date {
  return getAppStartOfToday(now);
}
