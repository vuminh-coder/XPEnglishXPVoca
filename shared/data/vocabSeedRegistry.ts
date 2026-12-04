import seedBasicData from "@/prisma/seed-basic-vocabularies.json";
import { MOCK_VOCABULARIES } from "@/prisma/mock-vocabularies";

export interface SeedVocabularyEntry {
  id: string;
  word: string;
  phonetic?: string | null;
  definition: string;
  definitionVn: string;
  pos: string;
  difficulty: number;
  frequency: number;
  themeId: string;
  themeNameVn?: string;
  themeNameEn?: string;
  examples?: string[];
  synonyms?: string[];
  antonyms?: string[];
}

export interface SeedThemeMeta {
  name: string;
  nameVn: string;
  icon: string;
}

const themeMetaMap = (seedBasicData?.themeMeta || {}) as Record<string, SeedThemeMeta>;
const basicList = (seedBasicData?.basicVocabs || []) as SeedVocabularyEntry[];
const advancedList = MOCK_VOCABULARIES as SeedVocabularyEntry[];

let byIdCache: Map<string, SeedVocabularyEntry> | null = null;
let byWordCache: Map<string, SeedVocabularyEntry> | null = null;

function ensureIndexes() {
  if (byIdCache && byWordCache) return;
  byIdCache = new Map();
  byWordCache = new Map();

  for (const item of basicList) {
    if (!item?.id || !item?.word) continue;
    byIdCache.set(item.id, item);
    const wordKey = item.word.toLowerCase();
    if (!byWordCache.has(wordKey)) byWordCache.set(wordKey, item);
  }

  for (const item of advancedList) {
    if (!item?.id || !item?.word) continue;
    if (!byIdCache.has(item.id)) byIdCache.set(item.id, item);
    const wordKey = item.word.toLowerCase();
    if (!byWordCache.has(wordKey)) byWordCache.set(wordKey, item);
  }
}

export function getSeedThemeMeta(themeId: string): SeedThemeMeta {
  return (
    themeMetaMap[themeId] || {
      name: "General English",
      nameVn: "Tiếng Anh Tổng Quát",
      icon: "📚",
    }
  );
}

/** O(1) lookup across both curated Basic (A1-A2) and Advanced (B1-C2) vocabulary datasets. */
export function findSeedVocabulary(vocabIdOrWord: string): SeedVocabularyEntry | undefined {
  if (!vocabIdOrWord) return undefined;
  ensureIndexes();
  return (
    byIdCache!.get(vocabIdOrWord) ||
    byWordCache!.get(vocabIdOrWord.trim().toLowerCase())
  );
}
