import { GRAMMAR_TOPICS } from "./grammarTopics";
import type { GrammarLevel, GrammarTopic } from "../types/grammarTypes";

export type GrammarCategorySlug = GrammarLevel;

export const GRAMMAR_SECTION_PAGE_SIZE = 15;

export const GRAMMAR_CATEGORY_ORDER: GrammarCategorySlug[] = [
  "basic",
  "intermediate",
  "advanced",
];

export const GRAMMAR_CATEGORY_META: Record<
  GrammarCategorySlug,
  {
    slug: GrammarCategorySlug;
    badge: string;
    badgeClass: string;
    title: string;
    subtitle: string;
    orderIndex: number;
  }
> = {
  basic: {
    slug: "basic",
    badge: "A1 – A2",
    badgeClass: "bg-brand-tint text-brand-text border-brand-subtle",
    title: "Nền tảng cốt lõi (A1 – A2)",
    subtitle: "12 thì động từ, từ loại, giới từ và các mẫu câu nền tảng mục tiêu TOEIC 500+.",
    orderIndex: 0,
  },
  intermediate: {
    slug: "intermediate",
    badge: "B1 – B2",
    badgeClass:
      "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-800/40",
    title: "Tăng tốc & Bứt phá (B1 – B2)",
    subtitle: "Câu bị động, mệnh đề quan hệ, câu điều kiện và liên từ bứt phá 750+.",
    orderIndex: 1,
  },
  advanced: {
    slug: "advanced",
    badge: "C1",
    badgeClass:
      "bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border-violet-200/70 dark:border-violet-800/40",
    title: "Chinh phục 900+ & Học thuật (C1)",
    subtitle: "Đảo ngữ, giả định thức, rút gọn mệnh đề và cấu trúc bẫy Part 5–6.",
    orderIndex: 2,
  },
};

export interface GrammarCategorySummary {
  slug: GrammarCategorySlug;
  badge: string;
  badgeClass: string;
  title: string;
  subtitle: string;
  orderIndex: number;
  topicsCount: number;
}

export interface GrammarTopicCatalogCard extends GrammarTopic {
  orderIndex?: number;
  completed?: boolean;
  inProgress?: boolean;
  score?: number;
}

export interface GrammarTopicProgressMapEntry {
  score: number;
}

export interface DbGrammarTopicRow {
  id: string;
  name: string;
  nameVn?: string | null;
  category?: string | null;
  difficulty?: number | null;
  orderIndex?: number | null;
}

export function normalizeGrammarCategorySlug(
  raw?: string | null
): GrammarCategorySlug | "all" | "completed" {
  const cleaned = (raw || "").trim().toLowerCase();
  if (cleaned === "basic" || cleaned === "a1-a2") return "basic";
  if (cleaned === "intermediate" || cleaned === "b1-b2") return "intermediate";
  if (cleaned === "advanced" || cleaned === "c1") return "advanced";
  if (cleaned === "completed") return "completed";
  return "all";
}

export function mapDifficultyToGrammarLevel(difficulty?: number | null): GrammarCategorySlug {
  const val = typeof difficulty === "number" && Number.isFinite(difficulty) ? difficulty : 1;
  if (val <= 1) return "basic";
  if (val === 2) return "intermediate";
  return "advanced";
}

/**
 * Strips heavy theory/exercise fields from topic objects so SWR & sessionStorage payloads stay minimal.
 */
export function pickGrammarTopicCatalogCard(
  topic: GrammarTopicCatalogCard | Record<string, unknown>
): GrammarTopicCatalogCard {
  const src = topic as GrammarTopicCatalogCard;
  const level = normalizeGrammarCategorySlug(src.level);
  const resolvedLevel: GrammarCategorySlug =
    level === "basic" || level === "intermediate" || level === "advanced"
      ? level
      : "basic";

  return {
    id: String(src.id || ""),
    name: String(src.name || ""),
    nameEn: String(src.nameEn || ""),
    icon: String(src.icon || "📘"),
    desc: String(src.desc || ""),
    level: resolvedLevel,
    focus: String(src.focus || "TOEIC & IELTS"),
    ...(typeof src.orderIndex === "number" ? { orderIndex: src.orderIndex } : {}),
    ...(typeof src.completed === "boolean" ? { completed: src.completed } : {}),
    ...(typeof src.inProgress === "boolean" ? { inProgress: src.inProgress } : {}),
    ...(typeof src.score === "number" ? { score: src.score } : {}),
  };
}

export function aggregateGrammarProgressMap(
  rows: Array<{ topicId: string; score: number }>
): Record<string, GrammarTopicProgressMapEntry> {
  const map: Record<string, GrammarTopicProgressMapEntry> = {};
  for (const row of rows) {
    if (!row?.topicId) continue;
    const prev = map[row.topicId];
    const nextScore = typeof row.score === "number" ? row.score : 0;
    if (!prev || nextScore > prev.score) {
      map[row.topicId] = { score: nextScore };
    }
  }
  return map;
}

/**
 * Merges DB `grammar_topics` rows (ordered by `orderIndex`) with curated `GRAMMAR_TOPICS`
 * and optional user completion scores from `grammar_progresses`.
 */
export function mergeDbAndCuratedGrammarTopics(
  dbRows: DbGrammarTopicRow[] = [],
  progressByTopicId: Record<string, GrammarTopicProgressMapEntry> = {}
): GrammarTopicCatalogCard[] {
  const curatedById = new Map<string, GrammarTopicCatalogCard>();
  const orderedIds: string[] = [];

  GRAMMAR_TOPICS.forEach((topic, idx) => {
    curatedById.set(topic.id, {
      ...topic,
      orderIndex: idx,
    });
    orderedIds.push(topic.id);
  });

  for (const dbRow of dbRows) {
    if (!dbRow?.id) continue;
    const existing = curatedById.get(dbRow.id);
    if (existing) {
      curatedById.set(dbRow.id, {
        ...existing,
        name: dbRow.nameVn?.trim() || existing.name,
        nameEn: dbRow.name?.trim() || existing.nameEn,
        level:
          typeof dbRow.difficulty === "number"
            ? mapDifficultyToGrammarLevel(dbRow.difficulty)
            : existing.level,
        orderIndex:
          typeof dbRow.orderIndex === "number" ? dbRow.orderIndex : existing.orderIndex,
      });
    } else {
      const level = mapDifficultyToGrammarLevel(dbRow.difficulty);
      curatedById.set(dbRow.id, {
        id: dbRow.id,
        name: dbRow.nameVn?.trim() || dbRow.name,
        nameEn: dbRow.name,
        icon: "📘",
        desc: `Chuyên đề ngữ pháp ${dbRow.category || level}.`,
        level,
        focus: "TOEIC & IELTS",
        orderIndex:
          typeof dbRow.orderIndex === "number" ? dbRow.orderIndex : orderedIds.length,
      });
      orderedIds.push(dbRow.id);
    }
  }

  const merged = orderedIds
    .map((id) => curatedById.get(id)!)
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));

  return merged.map((topic) => {
    const prog = progressByTopicId[topic.id];
    const hasScore = typeof prog?.score === "number";
    const completed = Boolean(hasScore && prog.score >= 60);
    const inProgress = Boolean(hasScore && !completed);
    return pickGrammarTopicCatalogCard({
      ...topic,
      ...(hasScore ? { score: prog.score, completed, inProgress } : {}),
    });
  });
}

export function buildGrammarCategorySummaries(
  topics: GrammarTopicCatalogCard[]
): GrammarCategorySummary[] {
  const counts = new Map<GrammarCategorySlug, number>(
    GRAMMAR_CATEGORY_ORDER.map((slug) => [slug, 0])
  );
  for (const topic of topics) {
    counts.set(topic.level, (counts.get(topic.level) || 0) + 1);
  }
  return GRAMMAR_CATEGORY_ORDER.map((slug) => {
    const meta = GRAMMAR_CATEGORY_META[slug];
    return {
      slug: meta.slug,
      badge: meta.badge,
      badgeClass: meta.badgeClass,
      title: meta.title,
      subtitle: meta.subtitle,
      orderIndex: meta.orderIndex,
      topicsCount: counts.get(slug) || 0,
    };
  });
}

export function getDefaultGrammarCategories(): GrammarCategorySummary[] {
  return buildGrammarCategorySummaries(
    GRAMMAR_TOPICS.map((t, idx) => pickGrammarTopicCatalogCard({ ...t, orderIndex: idx }))
  );
}

export function filterGrammarCatalogTopics(
  topics: GrammarTopicCatalogCard[],
  filters: {
    category?: string | null;
    level?: string | null;
    search?: string | null;
    completedTopicIds?: Set<string> | null;
  }
): GrammarTopicCatalogCard[] {
  const normCategory = normalizeGrammarCategorySlug(filters.category);
  const normLevel = normalizeGrammarCategorySlug(filters.level);
  const activeTierFilter =
    normCategory !== "all"
      ? normCategory
      : normLevel !== "all"
      ? normLevel
      : "all";
  const q = (filters.search || "").trim().toLowerCase();

  return topics.filter((topic) => {
    if (activeTierFilter === "completed") {
      const isDone =
        Boolean(topic.completed) ||
        Boolean(filters.completedTopicIds?.has(topic.id));
      if (!isDone) return false;
    } else if (activeTierFilter !== "all") {
      if (topic.level !== activeTierFilter) return false;
    }

    if (!q) return true;
    return (
      topic.name.toLowerCase().includes(q) ||
      topic.nameEn.toLowerCase().includes(q) ||
      topic.desc.toLowerCase().includes(q) ||
      topic.focus.toLowerCase().includes(q)
    );
  });
}

export function isTransientGrammarDbError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: unknown; message?: unknown; name?: unknown };
  const code = typeof e.code === "string" ? e.code : "";
  const msg = typeof e.message === "string" ? e.message.toLowerCase() : "";
  const name = typeof e.name === "string" ? e.name : "";
  if (
    code === "P1000" ||
    code === "P1001" ||
    code === "P1002" ||
    code === "P1008" ||
    code === "P1017" ||
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    code === "ENOTFOUND"
  ) {
    return true;
  }
  if (name === "PrismaClientInitializationError") return true;
  return (
    msg.includes("can't reach database server") ||
    msg.includes("connection refused") ||
    msg.includes("connection timed out") ||
    msg.includes("econnrefused")
  );
}
