import { UNIT_CURRICULUM_CONFIGS } from "../data/curatedRoadmapPathway";
import { BASIC_VOCABULARIES } from "@/features/vocabulary/data/basicVocabularies";
import { ADVANCED_VOCABULARIES } from "@/features/vocabulary/data/advancedVocabularies";
import { BasicVocabularyItem } from "@/features/vocabulary/data/types";
import { isPureVocabularyWord } from "@/features/practice/utils/cleanText";
import {
  registerUserSessionCleanup,
  resolveActiveStorageUserId,
} from "@/shared/utils/storageKeys";

export type { ResolvedRoadmapContext } from "./roadmapContextResolver";
export { resolveActiveRoadmapContext } from "./roadmapContextResolver";

export interface StageVocabBridgePayload {
  themeId?: string;
  unitNumber?: number;
  part?: number;
  matchedIds: string[];
  mistakeIds?: string[];
  matchedWords?: string[];
  /**
   * When true, existing mistakeIds from an earlier stage (e.g. Stage 1 Practice)
   * are preserved and merged with new mistakeIds rather than overwritten.
   */
  mergeExistingMistakes?: boolean;
}

export interface StageVocabBridgeRecord {
  matchedIds: string[];
  mistakeIds: string[];
  matchedWords: string[];
  updatedAt: number;
}

const STORAGE_PREFIX = "xp_roadmap_vocab_bridge";
const memoryBridge = new Map<string, StageVocabBridgeRecord>();

export function clearRoadmapVocabBridgeMemory(): void {
  memoryBridge.clear();
}

registerUserSessionCleanup(clearRoadmapVocabBridgeMemory);

export function getVocabBridgeKey(params: {
  themeId?: string;
  unitNumber?: number;
  part?: number;
}): string {
  const unitConfig =
    (params.themeId
      ? UNIT_CURRICULUM_CONFIGS.find((u) => u.themeId === params.themeId)
      : undefined) ||
    (params.unitNumber
      ? UNIT_CURRICULUM_CONFIGS.find((u) => u.unitNumber === params.unitNumber)
      : undefined);

  const uid = resolveActiveStorageUserId();
  const theme = params.themeId || unitConfig?.themeId || "t_basic_greetings";
  const unit = params.unitNumber || unitConfig?.unitNumber || 1;
  const part = params.part || 1;
  return `${STORAGE_PREFIX}_${uid}_${theme}_u${unit}_p${part}`;
}

function readExistingBridgeRecord(key: string): StageVocabBridgeRecord | undefined {
  let record = memoryBridge.get(key);
  if (!record && typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        record = JSON.parse(raw) as StageVocabBridgeRecord;
        if (record) {
          memoryBridge.set(key, record);
        }
      }
    } catch {}
  }
  return record;
}

/**
 * Saves the exact vocabulary items and mistake IDs practiced in Stage 1 (Practice),
 * Stage 2 (Word Link), or Stage 3 (Sentence Builder) so downstream stages and
 * Stage 6 (Checkpoint) reinforce the same vocabulary and prioritize weak words.
 */
export function saveStageMatchedVocab(payload: StageVocabBridgePayload): void {
  const key = getVocabBridgeKey(payload);
  const existing = payload.mergeExistingMistakes ? readExistingBridgeRecord(key) : undefined;

  const incomingMatchedIds = Array.from(new Set(payload.matchedIds.filter(Boolean)));
  const incomingMatchedWords = Array.from(
    new Set((payload.matchedWords || []).filter(Boolean))
  );
  const incomingMistakeIds = Array.from(
    new Set([
      ...((payload.mistakeIds || []).filter(Boolean)),
      ...(existing?.mistakeIds || []),
    ])
  );

  const record: StageVocabBridgeRecord = {
    matchedIds:
      incomingMatchedIds.length > 0
        ? incomingMatchedIds
        : existing?.matchedIds || [],
    mistakeIds: incomingMistakeIds,
    matchedWords:
      incomingMatchedWords.length > 0
        ? incomingMatchedWords
        : existing?.matchedWords || [],
    updatedAt: Date.now(),
  };

  memoryBridge.set(key, record);

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(key, JSON.stringify(record));
    } catch {}
  }
}

/**
 * Retrieves prioritized vocabulary IDs and words from earlier stages
 * with mistake words placed first so the learner reinforces weak words immediately.
 */
export function getStageMatchedVocab(params: {
  themeId?: string;
  unitNumber?: number;
  part?: number;
}): {
  priorityVocabIds: string[];
  priorityWords: string[];
  mistakeIds: string[];
} {
  const key = getVocabBridgeKey(params);
  const record = readExistingBridgeRecord(key);

  if (!record) {
    return { priorityVocabIds: [], priorityWords: [], mistakeIds: [] };
  }

  // Place mistakes that belong to the latest matchedIds first, followed by the remaining
  // matchedIds (guaranteeing all 4 Stage 2 Word Link words come first), then any earlier Stage 1 mistakes.
  const mistakeList = record.mistakeIds || [];
  const matchedList = record.matchedIds || [];
  const mistakeSet = new Set(mistakeList);
  const matchedSet = new Set(matchedList);

  const matchedMistakes = mistakeList.filter((id) => matchedSet.has(id));
  const matchedNonMistakes = matchedList.filter((id) => !mistakeSet.has(id));
  const extraMistakes = mistakeList.filter((id) => !matchedSet.has(id));

  const prioritizedIds = [...matchedMistakes, ...matchedNonMistakes, ...extraMistakes];

  return {
    priorityVocabIds: prioritizedIds,
    priorityWords: record.matchedWords || [],
    mistakeIds: record.mistakeIds || [],
  };
}

/**
 * Returns the pure vocabulary pool (filtering out any multi-clause phrases)
 * for a given themeId so that Practice (Stage 1), Word Link (Stage 2),
 * Sentence Builder (Stage 3), and Checkpoint (Stage 6) share the exact same
 * 30-word base array and identical Part 1 / Part 2 partitions.
 */
export function getPureThemeVocabularyPool(themeId?: string | null): BasicVocabularyItem[] {
  const targetTheme = themeId?.trim() || "t_basic_greetings";

  const basicMatches = BASIC_VOCABULARIES.filter(
    (v) => v.themeId === targetTheme && isPureVocabularyWord(v)
  );
  if (basicMatches.length > 0) return basicMatches;

  const advMatches = ADVANCED_VOCABULARIES.filter(
    (v) => v.themeId === targetTheme && isPureVocabularyWord(v)
  );
  if (advMatches.length > 0) return advMatches as unknown as BasicVocabularyItem[];

  return BASIC_VOCABULARIES.filter(
    (v) => v.themeId === "t_basic_greetings" && isPureVocabularyWord(v)
  );
}
