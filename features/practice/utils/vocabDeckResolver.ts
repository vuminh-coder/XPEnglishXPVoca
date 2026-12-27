import { BASIC_VOCABULARIES, BASIC_VOCABULARY_THEMES } from "@/features/vocabulary/data/basicVocabularies";
import type { BasicVocabularyItem } from "@/features/vocabulary/data/types";
import {
  ADVANCED_VOCABULARIES,
  ADVANCED_VOCABULARY_THEMES,
} from "@/features/vocabulary/data/advancedVocabularies";
import { UNIT_CURRICULUM_CONFIGS } from "@/features/roadmap/data/curatedRoadmapPathway";
import { buildRoadmapReturnUrl } from "@/features/roadmap/utils/roadmapNavigation";
import { isPureVocabularyWord } from "./cleanText";
import { seededShuffle } from "./shuffle";
import { getBookmarkedWords } from "./bookmark";
import type { LearnedVocabulary } from "@/shared/types";

export type PracticeMacroTab = "vocab" | "word-link" | "sentence";
export type SmartDeckId = "mistakes" | "bookmarks" | "random";

export interface ResolvedPracticeDeck {
  pool: (BasicVocabularyItem & { level?: string; themeNameVn?: string })[];
  themeId?: string;
  deckId?: SmartDeckId;
  topicLabel: string;
  topicLabelEn?: string;
  levelLabel: string;
  roadmapUnitNumber?: number;
  defaultTotalParts: number;
}

export interface StudioReturnTarget {
  href: string;
  label: string;
  isFromRoadmap: boolean;
}

export function normalizeMacroTab(raw?: string | null): PracticeMacroTab {
  if (!raw) return "vocab";
  const clean = raw.trim().toLowerCase();
  if (clean === "word-link" || clean === "wordlink" || clean === "match_pairs" || clean === "match") {
    return "word-link";
  }
  if (clean === "sentence" || clean === "sentence-builder" || clean === "sentence_builder") {
    return "sentence";
  }
  return "vocab";
}

export function isValidSmartDeckId(raw?: string | null): raw is SmartDeckId {
  return raw === "mistakes" || raw === "bookmarks" || raw === "random";
}

/**
 * Determines whether the URL requests an active 100dvh Focus Studio session
 * (`?theme=...`, `?unit=...`, `?deck=...`, or `?mode=checkpoint`) vs. the Catalog Hub.
 */
export function isStudioSessionActive(
  searchParams?: { get: (key: string) => string | null } | null
): boolean {
  if (!searchParams) return false;
  const hasTheme = Boolean(searchParams.get("theme") || searchParams.get("themeId"));
  const hasUnit = Boolean(searchParams.get("unit"));
  const hasDeck = isValidSmartDeckId(searchParams.get("deck"));
  const modeVal = searchParams.get("mode");
  const isCheckpoint =
    modeVal === "checkpoint" || searchParams.get("subMode") === "checkpoint";
  const isReviewQuery =
    modeVal === "review" ||
    modeVal === "early-review" ||
    modeVal === "focus-review" ||
    Boolean(searchParams.get("wordId"));
  return hasTheme || hasUnit || hasDeck || isCheckpoint || isReviewQuery;
}

export function getCefrLabelForTheme(
  difficulty: number,
  tier: "basic" | "advanced"
): string {
  if (tier === "basic") {
    return difficulty <= 1 ? "A1" : "A2";
  }
  if (difficulty <= 2) return "B1";
  if (difficulty === 3) return "B2";
  if (difficulty === 4) return "C1";
  return "C2";
}

let cachedAllPureVocabs: (BasicVocabularyItem & { level?: string; themeNameVn?: string })[] | null =
  null;

function getAllPureVocabsWithMeta(): (BasicVocabularyItem & {
  level?: string;
  themeNameVn?: string;
})[] {
  if (cachedAllPureVocabs) return cachedAllPureVocabs;

  const basicThemeMap = new Map(BASIC_VOCABULARY_THEMES.map((t) => [t.id, t]));
  const advThemeMap = new Map(ADVANCED_VOCABULARY_THEMES.map((t) => [t.id, t]));

  const basicItems = BASIC_VOCABULARIES.filter((v) => isPureVocabularyWord(v)).map((v) => {
    const t = basicThemeMap.get(v.themeId);
    return {
      ...v,
      themeNameVn: v.themeNameVn || t?.name || "Từ vựng Cơ bản",
      level: getCefrLabelForTheme(t?.difficulty ?? v.difficulty ?? 1, "basic"),
    };
  });

  const advItems = ADVANCED_VOCABULARIES.filter((v) => isPureVocabularyWord(v)).map((v) => {
    const t = advThemeMap.get(v.themeId);
    return {
      ...(v as unknown as BasicVocabularyItem),
      themeNameVn: t?.name || "Từ vựng Nâng cao",
      level: getCefrLabelForTheme(t?.difficulty ?? v.difficulty ?? 3, "advanced"),
    };
  });

  cachedAllPureVocabs = [...basicItems, ...advItems];
  return cachedAllPureVocabs;
}

/**
 * Collects mistake vocab IDs saved in Roadmap Vocab Bridge across localStorage
 */
export function collectBridgeMistakeIds(userId?: string | null): Set<string> {
  const mistakeIds = new Set<string>();
  if (typeof window === "undefined") return mistakeIds;
  try {
    const resolvedUid =
      (typeof userId === "string" && userId.trim()) ||
      window.localStorage?.getItem("xp_voca_active_userId")?.trim() ||
      "local_user";
    const scopedPrefix = `xp_roadmap_vocab_bridge_${resolvedUid}_`;
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(scopedPrefix)) {
        const raw = window.localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.mistakeIds)) {
          parsed.mistakeIds.forEach((id: unknown) => {
            if (typeof id === "string" && id.trim()) {
              mistakeIds.add(id.trim());
            }
          });
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return mistakeIds;
}

/**
 * Counts real user items available for Smart Decks (Mistakes & Bookmarks)
 */
export function countSmartDeckItems(learned: LearnedVocabulary[]): {
  mistakesCount: number;
  bookmarksCount: number;
} {
  const bridgeMistakes = collectBridgeMistakeIds();
  const weakIds = new Set<string>(bridgeMistakes);
  const favIds = new Set<string>();

  learned.forEach((item) => {
    if (item.vocabId) {
      if (typeof item.proficiency === "number" && item.proficiency <= 2 && !item.isFavorite) {
        weakIds.add(item.vocabId);
      }
      if (item.isFavorite) {
        favIds.add(item.vocabId);
      }
    }
  });

  const localBookmarks = getBookmarkedWords();
  localBookmarks.forEach((key) => {
    if (key) favIds.add(key);
  });

  return {
    mistakesCount: weakIds.size,
    bookmarksCount: favIds.size,
  };
}

/**
 * Resolves any of the 215 Vocabulary Themes (`60` A1-A2 + `155` B1-C2) into a rich pool
 * compatible with Practice (4 sub-modes), Word Link, and Sentence Builder.
 */
export function resolveThemeDeck(
  themeId?: string | null,
  explicitUnit?: number | string | null
): ResolvedPracticeDeck {
  const parsedUnit =
    typeof explicitUnit === "number"
      ? explicitUnit
      : explicitUnit
      ? parseInt(String(explicitUnit), 10)
      : NaN;

  const matchedUnitByNumber =
    !Number.isNaN(parsedUnit) && parsedUnit >= 1
      ? UNIT_CURRICULUM_CONFIGS.find((u) => u.unitNumber === parsedUnit)
      : undefined;

  const targetThemeId = (themeId?.trim() || matchedUnitByNumber?.themeId || "t_basic_greetings");

  const basicTheme = BASIC_VOCABULARY_THEMES.find((t) => t.id === targetThemeId);
  const advTheme = !basicTheme
    ? ADVANCED_VOCABULARY_THEMES.find((t) => t.id === targetThemeId)
    : undefined;

  const matchedUnitByTheme = UNIT_CURRICULUM_CONFIGS.find((u) => u.themeId === targetThemeId);
  const roadmapUnitNumber = !Number.isNaN(parsedUnit) && parsedUnit >= 1
    ? parsedUnit
    : matchedUnitByTheme?.unitNumber;

  const tier: "basic" | "advanced" = advTheme ? "advanced" : "basic";
  const difficulty = advTheme?.difficulty ?? basicTheme?.difficulty ?? 1;
  const levelLabel = roadmapUnitNumber
    ? roadmapUnitNumber <= 6
      ? "A1"
      : roadmapUnitNumber <= 12
      ? "A1+"
      : roadmapUnitNumber <= 18
      ? "A2"
      : "A2+"
    : getCefrLabelForTheme(difficulty, tier);

  const topicLabel =
    matchedUnitByNumber && !themeId
      ? matchedUnitByNumber.title
      : basicTheme?.name || advTheme?.name || matchedUnitByTheme?.title || "Chủ đề từ vựng";
  const topicLabelEn = basicTheme?.nameEn || advTheme?.nameEn;

  const rawSource: BasicVocabularyItem[] = basicTheme
    ? BASIC_VOCABULARIES.filter((v) => v.themeId === targetThemeId)
    : advTheme
    ? (ADVANCED_VOCABULARIES.filter(
        (v) => v.themeId === targetThemeId
      ) as unknown as BasicVocabularyItem[])
    : BASIC_VOCABULARIES.filter((v) => v.themeId === targetThemeId);

  let purePool = rawSource.filter((v) => isPureVocabularyWord(v));

  if (purePool.length === 0 && rawSource.length > 0) {
    // Dedicated phrase/collocation/idiom/phrasal-verb themes keep their full curated deck
    purePool = [...rawSource];
  } else if (purePool.length < 6 && rawSource.length > 0) {
    const existingIds = new Set(purePool.map((p) => p.id));
    for (const item of rawSource) {
      if (!existingIds.has(item.id)) {
        existingIds.add(item.id);
        purePool.push(item);
      }
      if (purePool.length >= Math.min(12, rawSource.length)) break;
    }
  }

  if (purePool.length === 0) {
    purePool = BASIC_VOCABULARIES.filter(
      (v) => v.themeId === "t_basic_greetings" && isPureVocabularyWord(v)
    );
  }

  const enrichedPool = purePool.map((v) => ({
    ...v,
    themeNameVn: v.themeNameVn || topicLabel,
    level: levelLabel,
  }));

  const defaultTotalParts = enrichedPool.length > 20 ? 2 : 1;

  return {
    pool: enrichedPool,
    themeId: targetThemeId,
    topicLabel,
    topicLabelEn,
    levelLabel,
    roadmapUnitNumber,
    defaultTotalParts,
  };
}

/**
 * Resolves Smart Decks (`mistakes`, `bookmarks`, `random`) into a clean 15-25 word pool.
 */
export function resolveSmartDeck(
  deckId: SmartDeckId,
  learned: LearnedVocabulary[] = [],
  seedKey?: string | null
): ResolvedPracticeDeck {
  const allVocabs = getAllPureVocabsWithMeta();
  const byId = new Map(allVocabs.map((v) => [v.id, v]));
  const byWordLower = new Map(allVocabs.map((v) => [v.word.toLowerCase(), v]));

  if (deckId === "mistakes") {
    const picked: (BasicVocabularyItem & { level?: string; themeNameVn?: string })[] = [];
    const seen = new Set<string>();

    const bridgeMistakes = collectBridgeMistakeIds();
    bridgeMistakes.forEach((id) => {
      const found = byId.get(id);
      if (found && !seen.has(found.id)) {
        seen.add(found.id);
        picked.push(found);
      }
    });

    learned.forEach((l) => {
      if (typeof l.proficiency === "number" && l.proficiency <= 2) {
        const found = (l.vocabId && byId.get(l.vocabId)) || (l.word && byWordLower.get(l.word.toLowerCase()));
        if (found && !seen.has(found.id)) {
          seen.add(found.id);
          picked.push(found);
        }
      }
    });

    if (picked.length < 12) {
      const fallback = seededShuffle(allVocabs, seedKey || "mistakes_supplement");
      for (const item of fallback) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          picked.push(item);
        }
        if (picked.length >= 16) break;
      }
    }

    return {
      pool: picked.slice(0, 20),
      deckId: "mistakes",
      topicLabel: "Ôn từ hay sai & cần củng cố",
      levelLabel: "Cá nhân hóa",
      defaultTotalParts: 1,
    };
  }

  if (deckId === "bookmarks") {
    const picked: (BasicVocabularyItem & { level?: string; themeNameVn?: string })[] = [];
    const seen = new Set<string>();

    learned.forEach((l) => {
      if (l.isFavorite) {
        const found = (l.vocabId && byId.get(l.vocabId)) || (l.word && byWordLower.get(l.word.toLowerCase()));
        if (found && !seen.has(found.id)) {
          seen.add(found.id);
          picked.push(found);
        }
      }
    });

    const localBookmarks = getBookmarkedWords();
    localBookmarks.forEach((key) => {
      const found = byId.get(key) || byWordLower.get(key.toLowerCase());
      if (found && !seen.has(found.id)) {
        seen.add(found.id);
        picked.push(found);
      }
    });

    if (picked.length < 12) {
      const fallback = seededShuffle(allVocabs, seedKey || "bookmarks_supplement");
      for (const item of fallback) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          picked.push(item);
        }
        if (picked.length >= 16) break;
      }
    }

    return {
      pool: picked.slice(0, 20),
      deckId: "bookmarks",
      topicLabel: "Sổ từ đã lưu của tôi",
      levelLabel: "Sổ tay",
      defaultTotalParts: 1,
    };
  }

  // deckId === "random"
  const todaySeed =
    seedKey ||
    (typeof window !== "undefined"
      ? new Date().toISOString().slice(0, 10)
      : "random_25_default");
  const randomPool = seededShuffle(allVocabs, `random_deck_${todaySeed}`).slice(0, 25);

  return {
    pool: randomPool,
    deckId: "random",
    topicLabel: "Phản xạ 25 từ ngẫu nhiên",
    levelLabel: "A1–C1",
    defaultTotalParts: 1,
  };
}

/**
 * Computes context-aware return URL & label so Studio never traps Sidebar/Hub users into /roadmap.
 */
export function resolveStudioReturnTarget(params: {
  unit?: string | number | null;
  from?: string | null;
  theme?: string | null;
  activeTab?: PracticeMacroTab;
  basePath?: string;
}): StudioReturnTarget {
  const { unit, from, activeTab = "vocab", basePath = "/vocabulary" } = params;

  const parsedUnit =
    typeof unit === "number" ? unit : unit ? parseInt(String(unit), 10) : NaN;

  if (!Number.isNaN(parsedUnit) && parsedUnit >= 1 && from !== "hub" && from !== "vocab") {
    return {
      href: buildRoadmapReturnUrl(parsedUnit),
      label: "Tiếp tục Lộ trình",
      isFromRoadmap: true,
    };
  }

  return {
    href: activeTab !== "vocab" ? `${basePath}?tab=${activeTab}` : basePath,
    label: "Chọn bài khác",
    isFromRoadmap: false,
  };
}

/**
 * Builds an in-studio URL switching macro mode (`vocab` | `word-link` | `sentence`)
 * while preserving the exact lesson/deck/unit/part context.
 */
export function buildStudioModeSwitchUrl(
  searchParams: { get: (key: string) => string | null },
  targetTab: PracticeMacroTab,
  basePath = "/vocabulary"
): string {
  const qs = new URLSearchParams();
  const theme = searchParams.get("theme") || searchParams.get("themeId");
  const unit = searchParams.get("unit");
  const part = searchParams.get("part");
  const totalParts = searchParams.get("totalParts");
  const deck = searchParams.get("deck");
  const from = searchParams.get("from");
  const seed = searchParams.get("seed");

  if (theme) qs.set("theme", theme);
  if (unit) qs.set("unit", unit);
  if (part) qs.set("part", part);
  if (totalParts) qs.set("totalParts", totalParts);
  if (deck) qs.set("deck", deck);
  if (from) qs.set("from", from);
  if (seed) qs.set("seed", seed);
  qs.set("tab", targetTab);

  const subMode = searchParams.get("subMode");
  if (
    targetTab === "vocab" &&
    subMode &&
    ["quiz", "flashcard", "writing", "speaking", "ai_coach"].includes(subMode)
  ) {
    qs.set("subMode", subMode);
  }

  const query = qs.toString();
  return query ? `${basePath}?${query}` : basePath;
}
