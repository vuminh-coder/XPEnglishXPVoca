import { getLocalDateString } from "@/shared/utils/dateUtils";

export interface SM2Result {
  interval: number;
  easeFactor: number;
  repetitions: number;
}

/**
 * Calculates the next interval, ease factor, and repetitions for a vocabulary card
 * based on the SuperMemo-2 (SM-2) Spaced Repetition Algorithm.
 * 
 * @param quality Response quality from 0 to 5:
 *                0: "Total blackout", complete failure to recall
 *                1: Incorrect response, but upon seeing the correct answer it felt familiar
 *                2: Incorrect response, but easy to recall once corrected
 *                3: Correct response recalled with serious difficulty
 *                4: Correct response after a hesitation
 *                5: Perfect response
 * @param prevInterval Previous interval in days
 * @param prevEaseFactor Previous ease factor (default is 2.5)
 * @param prevRepetitions Number of consecutive correct repetitions
 */
export function calculateSM2(
  quality: number,
  prevInterval: number,
  prevEaseFactor: number,
  prevRepetitions: number
): SM2Result {
  let interval = 1;
  let easeFactor = prevEaseFactor;
  let repetitions = prevRepetitions;

  if (quality < 3) {
    // Incorrect answer: reset repetitions and schedule for 1 day
    repetitions = 0;
    interval = 1;
  } else {
    // Correct answer: increment repetitions
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(prevInterval * easeFactor);
    }
    repetitions++;
  }

  // Adjust Ease Factor (EF)
  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

  // Keep EF at least 1.3
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }

  return { interval, easeFactor, repetitions };
}

/**
 * Formats an ISO timestamp or Date into a Vietnam (+07:00) calendar date string `YYYY-MM-DD`.
 */
export function getVocabDueDateVn(value?: string | Date | null): string | null {
  if (!value) return null;
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return getLocalDateString(parsed);
}

/**
 * Returns how many Vietnam (+07:00) calendar days a card is overdue (> 0 when dueDate < todayVn, else 0).
 */
export function getOverdueDaysCount(
  nextReview?: string | Date | null,
  now: Date = new Date()
): number {
  const dueVn = getVocabDueDateVn(nextReview);
  if (!dueVn) return 0;
  const todayVn = getLocalDateString(now);
  if (dueVn >= todayVn) return 0;

  const dueUtcMs = Date.parse(`${dueVn}T00:00:00Z`);
  const todayUtcMs = Date.parse(`${todayVn}T00:00:00Z`);
  if (Number.isNaN(dueUtcMs) || Number.isNaN(todayUtcMs)) return 0;
  return Math.max(0, Math.round((todayUtcMs - dueUtcMs) / 86_400_000));
}

/**
 * Unified Vietnam (+07:00) SRS due check shared across `/myvocab` and `/review` (VR-04).
 * - Mastered words (`proficiency >= 5`) are not due.
 * - Newly saved / unreviewed cards without `nextReview` are due immediately.
 * - Any card whose Vietnam due date is today OR overdue (`dueDateVn <= todayVn`) is due.
 * - Tomorrow's scheduled cards (`dueDateVn > todayVn`) are NOT counted as due today.
 */
export function isVocabDueForReview(
  item: { proficiency?: number | null; nextReview?: string | Date | null },
  now: Date = new Date()
): boolean {
  const prof = Number(item.proficiency ?? 0);
  if (prof >= 5) return false;
  if (!item.nextReview) return true;
  const dueVn = getVocabDueDateVn(item.nextReview);
  if (!dueVn) return true;
  return dueVn <= getLocalDateString(now);
}

/**
 * Determines whether a card appears on a given calendar date in `/review`:
 * - When `targetDate` is today (+07:00), includes BOTH overdue cards and cards due today.
 * - For any other date (past/future), matches cards scheduled on that exact +07:00 calendar date.
 */
export function isVocabScheduledForDate(
  item: { proficiency?: number | null; nextReview?: string | Date | null },
  targetDate: Date,
  now: Date = new Date()
): boolean {
  const targetVn = getLocalDateString(targetDate);
  const todayVn = getLocalDateString(now);
  if (targetVn === todayVn) {
    return isVocabDueForReview(item, now);
  }
  const dueVn = getVocabDueDateVn(item.nextReview);
  return Boolean(dueVn && dueVn === targetVn);
}
