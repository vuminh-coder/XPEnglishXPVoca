import { BASIC_VOCABULARIES } from "../data/basicVocabularies";
import { ADVANCED_VOCABULARIES } from "../data/advancedVocabularies";

let cachedVocabToThemeMap: Map<string, string> | null = null;

/**
 * Builds and caches an O(1) lookup from vocabulary ID to its canonical theme ID
 * across both Basic (60 topics) and Advanced (155 topics) static banks.
 */
export function getVocabToThemeMap(): Map<string, string> {
  if (cachedVocabToThemeMap) return cachedVocabToThemeMap;

  const map = new Map<string, string>();
  for (const item of BASIC_VOCABULARIES) {
    if (item.id && item.themeId) {
      map.set(item.id, item.themeId);
    }
  }
  for (const item of ADVANCED_VOCABULARIES) {
    if (item.id && item.themeId) {
      map.set(item.id, item.themeId);
    }
  }
  cachedVocabToThemeMap = map;
  return map;
}

export interface LearnedProgressLike {
  vocabId?: string;
  themeId?: string;
  isLearned?: boolean;
  proficiency?: number;
}

/**
 * Counts accurately how many learned/practiced words belong to each theme ID
 * in O(learnedList.length) time, avoiding broken substring heuristics.
 */
export function countLearnedByTheme(
  learnedList: LearnedProgressLike[] = []
): Record<string, number> {
  const counts: Record<string, number> = {};
  if (!learnedList || learnedList.length === 0) return counts;

  const vocabToTheme = getVocabToThemeMap();

  for (const entry of learnedList) {
    const practiced = Boolean(entry.isLearned || (entry.proficiency && entry.proficiency > 0));
    if (!practiced) continue;

    const resolvedThemeId =
      entry.themeId || (entry.vocabId ? vocabToTheme.get(entry.vocabId) : undefined);

    if (resolvedThemeId) {
      counts[resolvedThemeId] = (counts[resolvedThemeId] || 0) + 1;
    }
  }

  return counts;
}

/**
 * Computes learned word count for a single theme when rendering ThemeCardItem standalone.
 */
export function getThemeLearnedCount(
  themeId: string,
  learnedList: LearnedProgressLike[] = []
): number {
  if (!themeId || !learnedList || learnedList.length === 0) return 0;
  const counts = countLearnedByTheme(learnedList);
  return counts[themeId] || 0;
}
