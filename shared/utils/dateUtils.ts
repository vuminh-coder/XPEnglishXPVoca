/**
 * Shared Server-Side Date Utilities.
 * Single source of truth for date string formatting across all API routes.
 * Eliminates 6 duplicated copies of getLocalDateString / getWeekDateRange.
 */

/**
 * Returns a YYYY-MM-DD string for a given Date (server-local timezone).
 */
const APP_TIME_ZONE = "Asia/Ho_Chi_Minh";

export function getLocalDateString(d: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: APP_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  } catch {
    const vnTime = new Date(d.getTime() + 7 * 60 * 60 * 1000);
    const year = vnTime.getUTCFullYear();
    const month = String(vnTime.getUTCMonth() + 1).padStart(2, "0");
    const day = String(vnTime.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
}

export function getAppDateString(d: Date = new Date()): string {
  return getLocalDateString(d);
}

/**
 * Returns the UTC Date representing 00:00:00.000 in Asia/Ho_Chi_Minh (+07:00)
 * for the given reference timestamp.
 */
export function getAppStartOfToday(now: Date = new Date()): Date {
  const dateStr = getLocalDateString(now);
  return new Date(`${dateStr}T00:00:00.000+07:00`);
}

/**
 * Returns milliseconds remaining until the next 00:00:00.500 in Asia/Ho_Chi_Minh (+07:00).
 * Always clamped to at least 1000ms to prevent tight timer loops right around midnight.
 */
export function getMsUntilNextAppMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(getAppStartOfToday(now).getTime() + 86_400_000 + 500);
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}

export function getShiftedAppDateString(offsetDays: number, now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + offsetDays * 86_400_000);
  return getLocalDateString(shifted);
}

/**
 * Formats a YYYY-MM-DD date string to compact Vietnamese day label (e.g. "4 Th12")
 * purely from calendar digits to avoid local OS timezone shifts.
 */
export function formatChartDayLabel(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const monthNum = parseInt(match[2], 10);
  const dayNum = parseInt(match[3], 10);
  return `${dayNum} Th${monthNum}`;
}

/**
 * Returns the ISO-week (Monday-start, Asia/Ho_Chi_Minh) date range for the current week.
 */
export function getWeekDateRange(now: Date = new Date()): {
  startOfWeekStr: string;
  endOfWeekStr: string;
  weekDates: string[];
} {
  const todayStr = getLocalDateString(now);
  const appMidnight = new Date(`${todayStr}T00:00:00.000+07:00`);
  const dayOfWeek = new Date(appMidnight.getTime() + 7 * 60 * 60 * 1000).getUTCDay();
  const dayDiff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday start

  const weekDates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const shifted = new Date(appMidnight.getTime() + (dayDiff + i) * 86_400_000);
    weekDates.push(getLocalDateString(shifted));
  }

  return {
    startOfWeekStr: weekDates[0],
    endOfWeekStr: weekDates[6],
    weekDates,
  };
}

/**
 * Returns the calendar month date range (YYYY-MM-01 .. today) in Asia/Ho_Chi_Minh (+07:00).
 */
export function getMonthDateRange(now: Date = new Date()): {
  startOfMonthStr: string;
  todayStr: string;
} {
  const todayStr = getLocalDateString(now);
  return {
    startOfMonthStr: `${todayStr.slice(0, 8)}01`,
    todayStr,
  };
}

/**
 * Calculates consecutive learning days (streak) from a set of active practice dates (YYYY-MM-DD).
 * Handles streak freezes gracefully to bridge missed days.
 */
export function calculateStreakFromActiveDates(
  activeDates: Iterable<string>,
  today: Date = new Date(),
  streakFreezes = 0
): { currentStreak: number; freezesConsumed: number; isLearnedToday: boolean } {
  const dateSet = activeDates instanceof Set ? activeDates : new Set(activeDates);
  const todayStr = getLocalDateString(today);
  const isLearnedToday = dateSet.has(todayStr);

  let currentStreak = 0;
  let remainingFreezes = Math.max(0, streakFreezes);
  let freezesConsumed = 0;

  // Iterate backwards day by day strictly in Asia/Ho_Chi_Minh calendar days (up to 365 days max)
  const appTodayMidnightMs = getAppStartOfToday(today).getTime();
  let dayOffset = isLearnedToday ? 0 : 1;

  for (let i = 0; i < 365; i++) {
    const checkStr = getLocalDateString(new Date(appTodayMidnightMs - dayOffset * 86_400_000));
    if (dateSet.has(checkStr)) {
      currentStreak += 1;
    } else {
      if (remainingFreezes > 0) {
        remainingFreezes -= 1;
        freezesConsumed += 1;
        // Freeze bridges the missed day, continue to previous day
      } else {
        break;
      }
    }
    dayOffset += 1;
  }

  return { currentStreak, freezesConsumed, isLearnedToday };
}

export interface UnifiedActivitySources {
  dailySkillPractices?: { date?: string | null; skill?: string | null }[];
  examAttempts?: { startedAt?: Date | string | null }[];
  listeningProgresses?: { lastPracticedAt?: Date | string | null }[];
  vocabularies?: { lastPracticed?: Date | string | null }[];
}

/**
 * Single source of truth converting learning/check-in records across all 4 activity tables
 * into Asia/Ho_Chi_Minh YYYY-MM-DD sets:
 * - activeDates: days where user studied ANY skill OR checked in
 * - checkedInDates: days where user explicitly completed daily check-in
 */
export function collectUnifiedActivityDates(sources: UnifiedActivitySources): {
  activeDates: Set<string>;
  checkedInDates: Set<string>;
} {
  const activeDates = new Set<string>();
  const checkedInDates = new Set<string>();

  for (const p of sources.dailySkillPractices ?? []) {
    if (p.date) {
      activeDates.add(p.date);
      if (p.skill === "checkin") {
        checkedInDates.add(p.date);
      }
    }
  }

  for (const e of sources.examAttempts ?? []) {
    if (e.startedAt) {
      activeDates.add(getLocalDateString(new Date(e.startedAt)));
    }
  }

  for (const l of sources.listeningProgresses ?? []) {
    if (l.lastPracticedAt) {
      activeDates.add(getLocalDateString(new Date(l.lastPracticedAt)));
    }
  }

  for (const v of sources.vocabularies ?? []) {
    if (v.lastPracticed) {
      activeDates.add(getLocalDateString(new Date(v.lastPracticed)));
    }
  }

  return { activeDates, checkedInDates };
}

