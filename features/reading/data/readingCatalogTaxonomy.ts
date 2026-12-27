import { READING_PASSAGES_DATA } from "./readingMockData";
import type { ReadingPassage } from "./passages/types";

export type ReadingCategorySlug = "basic" | "advanced";
export type ReadingFilterLevel =
  | "all"
  | "basic"
  | "intermediate"
  | "advanced"
  | "completed";

export const READING_CATEGORY_ORDER: ReadingCategorySlug[] = ["basic", "advanced"];

export const READING_CATEGORY_META: Record<
  ReadingCategorySlug,
  {
    slug: ReadingCategorySlug;
    badge: string;
    badgeVariant: "blue" | "indigo";
    title: string;
    orderIndex: number;
  }
> = {
  basic: {
    slug: "basic",
    badge: "A1 - A2",
    badgeVariant: "blue",
    title: "Bài đọc cơ bản & giao tiếp",
    orderIndex: 0,
  },
  advanced: {
    slug: "advanced",
    badge: "B1 - C2",
    badgeVariant: "indigo",
    title: "Bài đọc học thuật & chuyên sâu",
    orderIndex: 1,
  },
};

export const READING_CATEGORY_LABELS_VI: Record<string, string> = {
  Workplace: "Công sở",
  Business: "Kinh doanh",
  Travel: "Du lịch",
  "Daily Life": "Đời sống",
  Lifestyle: "Lối sống",
  Science: "Khoa học",
  Technology: "Công nghệ",
  Health: "Sức khỏe",
  Education: "Giáo dục",
  Environment: "Môi trường",
  Culture: "Văn hóa",
  Psychology: "Tâm lý học",
  Economics: "Kinh tế",
  History: "Lịch sử",
  Art: "Nghệ thuật",
  Architecture: "Kiến trúc",
  Exploration: "Khám phá",
};

export function formatReadingCategoryVi(category?: string): string {
  if (!category) return "Đời sống";
  return READING_CATEGORY_LABELS_VI[category] || category;
}

export const BASIC_READING_LEVELS = new Set([
  "Easy",
  "Beginner",
  "A1",
  "A2",
]);
export const INTERMEDIATE_READING_LEVELS = new Set([
  "Intermediate",
  "B1",
  "B2",
]);
export const ADVANCED_READING_LEVELS = new Set([
  "Hard",
  "Advanced",
  "C1",
  "C2",
]);

export interface ReadingCategorySummary {
  slug: ReadingCategorySlug;
  badge: string;
  badgeVariant: "blue" | "indigo";
  title: string;
  orderIndex: number;
  passagesCount: number;
}

export interface ReadingPassageCatalogCard {
  id: string;
  title: string;
  category: string;
  level: ReadingPassage["level"];
  icon: string;
  coverImage?: string;
  duration?: string;
  wordCount: number;
  questionsCount: number;
  orderIndex: number;
  completed?: boolean;
  bestScore?: number;
}

export function normalizeReadingCategorySlug(
  raw?: string | null
): "all" | ReadingCategorySlug {
  const clean = (raw || "").trim().toLowerCase();
  if (clean === "basic" || clean === "a1-a2") return "basic";
  if (clean === "advanced" || clean === "b1-c2") return "advanced";
  return "all";
}

export function normalizeReadingFilterLevel(
  raw?: string | null
): ReadingFilterLevel {
  const clean = (raw || "").trim().toLowerCase();
  if (clean === "basic") return "basic";
  if (clean === "intermediate") return "intermediate";
  if (clean === "advanced") return "advanced";
  if (clean === "completed") return "completed";
  return "all";
}

/**
 * Strips heavy passage body text, Vietnamese translation, vocabulary lists, and quiz arrays
 * so sessionStorage & category-page API payloads remain ultra-lightweight.
 */
export function pickReadingPassageCatalogCard(
  item: ReadingPassage | ReadingPassageCatalogCard,
  orderIndex?: number
): ReadingPassageCatalogCard {
  const anyItem = item as any;
  const questionsCount =
    typeof anyItem.questionsCount === "number"
      ? anyItem.questionsCount
      : Array.isArray(anyItem.questions)
      ? anyItem.questions.length
      : 5;

  return {
    id: item.id,
    title: item.title,
    category: item.category || "Daily Life",
    level: item.level,
    icon: item.icon || "📘",
    coverImage: item.coverImage,
    duration: item.duration || "4 min",
    wordCount: typeof item.wordCount === "number" ? item.wordCount : 150,
    questionsCount,
    orderIndex:
      typeof orderIndex === "number"
        ? orderIndex
        : typeof anyItem.orderIndex === "number"
        ? anyItem.orderIndex
        : 0,
    ...(typeof anyItem.completed === "boolean"
      ? { completed: anyItem.completed }
      : {}),
    ...(typeof anyItem.bestScore === "number"
      ? { bestScore: anyItem.bestScore }
      : {}),
  };
}

export function aggregateReadingProgressMap(
  rows: Array<{
    passageId?: string | null;
    bestScore?: number | null;
    xpClaimed?: boolean | null;
  }>
): Record<string, { bestScore: number; completed: boolean }> {
  const map: Record<string, { bestScore: number; completed: boolean }> = {};
  for (const row of rows) {
    const pid = typeof row?.passageId === "string" ? row.passageId.trim() : "";
    if (!pid) continue;
    const score = Math.max(0, Math.min(100, Math.round(Number(row?.bestScore ?? 0))));
    const completed = Boolean(row?.xpClaimed || score >= 60);
    const existing = map[pid];
    if (!existing) {
      map[pid] = { bestScore: score, completed };
    } else {
      map[pid] = {
        bestScore: Math.max(existing.bestScore, score),
        completed: existing.completed || completed,
      };
    }
  }
  return map;
}

/**
 * Returns light catalog cards ordered cleanly:
 * - A1-A2 passages first (`basic`)
 * - B1-B2 passages then C1-C2 passages (`advanced` B1-C2 row)
 */
export function buildReadingPassageCards(
  progressMap: Record<string, { bestScore: number; completed: boolean }> = {}
): ReadingPassageCatalogCard[] {
  const basic = READING_PASSAGES_DATA.filter((p) =>
    BASIC_READING_LEVELS.has(p.level || "")
  );
  const intermediate = READING_PASSAGES_DATA.filter((p) =>
    INTERMEDIATE_READING_LEVELS.has(p.level || "")
  );
  const advanced = READING_PASSAGES_DATA.filter((p) =>
    ADVANCED_READING_LEVELS.has(p.level || "")
  );
  const seen = new Set<string>();
  const ordered: ReadingPassage[] = [];
  for (const p of [...basic, ...intermediate, ...advanced, ...READING_PASSAGES_DATA]) {
    if (!seen.has(p.id)) {
      seen.add(p.id);
      ordered.push(p);
    }
  }

  return ordered.map((p, idx) => {
    const prog = progressMap[p.id];
    const card = pickReadingPassageCatalogCard(p, idx);
    if (prog) {
      card.completed = prog.completed;
      card.bestScore = prog.bestScore;
    }
    return card;
  });
}

export function buildReadingCategorySummaries(
  cards: ReadingPassageCatalogCard[]
): ReadingCategorySummary[] {
  const basicCount = cards.filter((c) => BASIC_READING_LEVELS.has(c.level || "")).length;
  const advancedCount = cards.length - basicCount;

  return [
    {
      ...READING_CATEGORY_META.basic,
      passagesCount: basicCount,
    },
    {
      ...READING_CATEGORY_META.advanced,
      passagesCount: advancedCount,
    },
  ];
}

export function getDefaultReadingCategories(): ReadingCategorySummary[] {
  return buildReadingCategorySummaries(buildReadingPassageCards());
}

export function filterReadingCatalogPassages(
  cards: ReadingPassageCatalogCard[],
  options: {
    category?: "all" | ReadingCategorySlug;
    level?: ReadingFilterLevel;
    search?: string;
  }
): ReadingPassageCatalogCard[] {
  const category = options.category ?? "all";
  const level = options.level ?? "all";
  const q = (options.search || "").trim().toLowerCase();

  return cards.filter((card) => {
    const isBasic = BASIC_READING_LEVELS.has(card.level || "");
    const isIntermediate = INTERMEDIATE_READING_LEVELS.has(card.level || "");
    const isAdvanced = ADVANCED_READING_LEVELS.has(card.level || "");

    if (category === "basic" && !isBasic) return false;
    if (category === "advanced" && isBasic) return false;

    if (level === "basic" && !isBasic) return false;
    if (level === "intermediate" && !isIntermediate) return false;
    if (level === "advanced" && !isAdvanced) return false;
    if (level === "completed" && !card.completed) return false;

    if (q) {
      const catVi = formatReadingCategoryVi(card.category).toLowerCase();
      const matched =
        card.title.toLowerCase().includes(q) ||
        (card.category && card.category.toLowerCase().includes(q)) ||
        catVi.includes(q) ||
        (card.level && card.level.toLowerCase().includes(q));
      if (!matched) return false;
    }

    return true;
  });
}

export function isTransientReadingDbError(err: unknown): boolean {
  const msg = String(
    err && typeof err === "object" && "message" in err
      ? (err as { message?: unknown }).message
      : err || ""
  ).toLowerCase();
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: unknown }).code || "")
      : "";

  if (
    code === "P1001" ||
    code === "P1002" ||
    code === "P1008" ||
    code === "P1017" ||
    code === "P2024"
  ) {
    return true;
  }

  return (
    msg.includes("can't reach database") ||
    msg.includes("connection") ||
    msg.includes("timed out") ||
    msg.includes("timeout") ||
    msg.includes("econnrefused") ||
    msg.includes("enotfound") ||
    msg.includes("database is not configured")
  );
}
