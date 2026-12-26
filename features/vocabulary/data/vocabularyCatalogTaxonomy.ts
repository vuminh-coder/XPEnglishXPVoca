import { BASIC_VOCABULARY_THEMES } from "./themes";
import { BASIC_VOCABULARIES } from "./basicVocabularies";
import { ADVANCED_VOCABULARIES, ADVANCED_VOCABULARY_THEMES } from "./advancedVocabularies";
import { getCefrLabelForTheme, type PracticeMacroTab } from "@/features/practice/utils/vocabDeckResolver";

export type VocabCategorySlug =
  | "basic-daily"
  | "general-advanced"
  | "academic-ielts"
  | "business-toeic"
  | "specialized-mastery";

export interface VocabCategorySummary {
  slug: VocabCategorySlug;
  name: string;
  description: string;
  cefrRange: string;
  tier: "basic" | "advanced";
  orderIndex: number;
  themesCount: number;
}

export interface VocabThemeCatalogItem {
  id: string;
  name: string;
  nameEn: string;
  icon?: string;
  totalVocabs: number;
  difficulty: number;
  tier: "basic" | "advanced";
  cefrLabel: string;
  categorySlug: VocabCategorySlug;
  orderIndex: number;
  learnedCount?: number;
}

export const VOCAB_CATEGORY_ORDER: VocabCategorySlug[] = [
  "basic-daily",
  "general-advanced",
  "academic-ielts",
  "business-toeic",
  "specialized-mastery",
];

export const VOCAB_CATEGORY_META: Record<
  VocabCategorySlug,
  Omit<VocabCategorySummary, "slug" | "themesCount">
> = {
  "basic-daily": {
    name: "Cơ bản & Đời sống",
    description: "60 chủ đề từ vựng nền tảng giao tiếp hàng ngày",
    cefrRange: "A1–A2",
    tier: "basic",
    orderIndex: 0,
  },
  "general-advanced": {
    name: "Giao tiếp & Mở rộng",
    description: "Chủ đề đời sống, xã hội và phản xạ mở rộng",
    cefrRange: "B1–B2",
    tier: "advanced",
    orderIndex: 1,
  },
  "academic-ielts": {
    name: "Học thuật & Luyện thi",
    description: "Từ vựng học thuật trọng tâm IELTS & TOEFL",
    cefrRange: "B2–C1",
    tier: "advanced",
    orderIndex: 2,
  },
  "business-toeic": {
    name: "Công việc & Kinh doanh",
    description: "Kinh doanh, công sở & luyện thi TOEIC",
    cefrRange: "B1–C1",
    tier: "advanced",
    orderIndex: 3,
  },
  "specialized-mastery": {
    name: "Chuyên ngành & Thuật ngữ",
    description: "Khoa học, luật, y khoa & kỹ thuật chuyên sâu",
    cefrRange: "C1–C2",
    tier: "advanced",
    orderIndex: 4,
  },
};

function mapAdvancedCategoryToSlug(rawCat?: string): VocabCategorySlug {
  switch (rawCat) {
    case "academic":
      return "academic-ielts";
    case "business":
      return "business-toeic";
    case "specialized":
      return "specialized-mastery";
    default:
      return "general-advanced";
  }
}

export const CURATED_VOCABULARY_THEMES: VocabThemeCatalogItem[] = [
  ...BASIC_VOCABULARY_THEMES.map((t, idx) => ({
    id: t.id,
    name: t.name,
    nameEn: t.nameEn,
    icon: t.icon,
    totalVocabs: t.totalVocabs || 25,
    difficulty: 1,
    tier: "basic" as const,
    cefrLabel: getCefrLabelForTheme(t.difficulty ?? 1, "basic"),
    categorySlug: "basic-daily" as VocabCategorySlug,
    orderIndex: idx,
  })),
  ...ADVANCED_VOCABULARY_THEMES.map((t, idx) => {
    const diff = t.difficulty >= 4 ? 3 : 2;
    return {
      id: t.id,
      name: t.name,
      nameEn: t.nameEn,
      icon: t.icon,
      totalVocabs: t.totalVocabs || 35,
      difficulty: diff,
      tier: "advanced" as const,
      cefrLabel: getCefrLabelForTheme(t.difficulty ?? 3, "advanced"),
      categorySlug: mapAdvancedCategoryToSlug(t.category),
      orderIndex: 100 + idx,
    };
  }),
];

const CURATED_THEME_BY_ID = new Map<string, VocabThemeCatalogItem>(
  CURATED_VOCABULARY_THEMES.map((item) => [item.id, item])
);

const BASE_THEME_COUNTS_BY_CATEGORY = VOCAB_CATEGORY_ORDER.reduce<Record<VocabCategorySlug, number>>(
  (acc, slug) => {
    acc[slug] = CURATED_VOCABULARY_THEMES.filter((t) => t.categorySlug === slug).length;
    return acc;
  },
  {
    "basic-daily": 0,
    "general-advanced": 0,
    "academic-ielts": 0,
    "business-toeic": 0,
    "specialized-mastery": 0,
  }
);

export function getDefaultVocabCategoriesForLevel(
  levelFilter: "all" | "basic" | "advanced" | "started" = "all",
  _tab: PracticeMacroTab = "vocab"
): VocabCategorySummary[] {
  void _tab;
  const slugs = VOCAB_CATEGORY_ORDER.filter((slug) => {
    if (levelFilter === "basic") return slug === "basic-daily";
    if (levelFilter === "advanced") return slug !== "basic-daily";
    return true;
  });

  return slugs.map((slug) => ({
    slug,
    ...VOCAB_CATEGORY_META[slug],
    themesCount: BASE_THEME_COUNTS_BY_CATEGORY[slug] || 0,
  }));
}

export function normalizeVocabCategorySlug(raw?: string | null): VocabCategorySlug | "all" | "started" {
  const clean = (raw || "").trim().toLowerCase();
  if (!clean || clean === "all") return "all";
  if (clean === "started") return "started";
  if (VOCAB_CATEGORY_ORDER.includes(clean as VocabCategorySlug)) {
    return clean as VocabCategorySlug;
  }
  return "all";
}

export interface DbVocabularyThemeRow {
  id: string;
  name: string;
  nameVn: string;
  icon: string | null;
  orderIndex: number;
  _count?: {
    vocabularies?: number;
  };
}

/**
 * Merges DB rows (`vocabulary_themes`) with the canonical 215 curated themes.
 * Guarantees 60 basic (`t_basic_*`) + 155 advanced (`t1..t155`) plus any custom DB themes created by admins.
 */
export function mergeDbAndCuratedVocabularyThemes(
  dbRows: DbVocabularyThemeRow[],
  learnedCountsByTheme: Record<string, number> = {}
): VocabThemeCatalogItem[] {
  const dbMap = new Map<string, DbVocabularyThemeRow>();
  for (const row of dbRows || []) {
    if (row && row.id) {
      dbMap.set(row.id, row);
    }
  }

  const merged: VocabThemeCatalogItem[] = [];
  const seen = new Set<string>();

  for (const base of CURATED_VOCABULARY_THEMES) {
    const db = dbMap.get(base.id);
    const dbVocabCount = db?._count?.vocabularies ?? 0;
    merged.push({
      ...base,
      totalVocabs: Math.max(base.totalVocabs, dbVocabCount),
      learnedCount: learnedCountsByTheme[base.id] ?? 0,
    });
    seen.add(base.id);
  }

  // Append any custom admin-created DB themes not present in curated bank
  for (const row of dbRows || []) {
    if (!row?.id || seen.has(row.id)) continue;
    const isBasic = row.id.startsWith("t_basic_");
    const dbCount = row._count?.vocabularies ?? 0;
    merged.push({
      id: row.id,
      name: row.nameVn || row.name || row.id,
      nameEn: row.name || row.nameVn || "Vocabulary Topic",
      icon: row.icon || undefined,
      totalVocabs: Math.max(1, dbCount || 20),
      difficulty: isBasic ? 1 : 2,
      tier: isBasic ? "basic" : "advanced",
      cefrLabel: isBasic ? "A1" : "B1",
      categorySlug: isBasic ? "basic-daily" : "general-advanced",
      orderIndex: 1000 + (row.orderIndex || 0),
      learnedCount: learnedCountsByTheme[row.id] ?? 0,
    });
  }

  return merged;
}

let cachedVocabIdToThemeMap: Map<string, string> | null = null;

export function getStaticVocabToThemeLookup(): Map<string, string> {
  if (cachedVocabIdToThemeMap) return cachedVocabIdToThemeMap;
  const map = new Map<string, string>();
  for (const v of BASIC_VOCABULARIES) {
    if (v.id && v.themeId) map.set(v.id, v.themeId);
  }
  for (const v of ADVANCED_VOCABULARIES) {
    if (v.id && v.themeId) map.set(v.id, v.themeId);
  }
  cachedVocabIdToThemeMap = map;
  return map;
}

export function getCuratedThemeById(themeId: string): VocabThemeCatalogItem | undefined {
  return CURATED_THEME_BY_ID.get(themeId);
}
