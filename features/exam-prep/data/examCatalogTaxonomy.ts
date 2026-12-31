import { MOCK_EXAM_PAPERS, ExamPaper, SkillType } from "./exam-papers";

export type ExamCategorySlug = "toeic-lr" | "ielts-academic" | "speaking-writing";

export interface ExamCategorySummary {
  slug: ExamCategorySlug;
  badge: string;
  badgeClass: string;
  title: string;
  description: string;
  orderIndex: number;
  examsCount: number;
}

export interface ExamPaperCatalogCard {
  id: string;
  title: string;
  type: ExamPaper["type"];
  level: ExamPaper["level"];
  timeLimitMinutes: number;
  totalQuestions: number;
  maxScore: number;
  description: string;
  categoryBadge: string;
  tags: string[];
  supportedSkills: SkillType[];
  categorySlug: ExamCategorySlug;
  orderIndex?: number;
  isCompleted?: boolean;
  completedAttemptsCount?: number;
  bestScore?: number | null;
}

export interface DbExamRow {
  id: string;
  title: string;
  description: string | null;
  duration: number;
  totalQuestions: number;
  difficulty: number;
  isFullTest: boolean;
  examType?: {
    id: string;
    name: string;
  } | null;
}

export interface ExamAttemptStatsByExam {
  attemptsCount: number;
  bestScore: number | null;
}

export function aggregateExamAttemptStats(
  attempts: Array<{ examId?: string | null; totalScore?: number | null }>
): Record<string, ExamAttemptStatsByExam> {
  const statsByExam: Record<string, ExamAttemptStatsByExam> = {};
  for (const att of attempts || []) {
    if (!att?.examId) continue;
    const cur = statsByExam[att.examId] || {
      attemptsCount: 0,
      bestScore: null,
    };
    cur.attemptsCount += 1;
    if (typeof att.totalScore === "number") {
      cur.bestScore =
        cur.bestScore === null ? att.totalScore : Math.max(cur.bestScore, att.totalScore);
    }
    statsByExam[att.examId] = cur;
  }
  return statsByExam;
}

export const EXAM_CATEGORY_ORDER: ExamCategorySlug[] = [
  "toeic-lr",
  "ielts-academic",
  "speaking-writing",
];

export const EXAM_CATEGORY_META: Record<
  ExamCategorySlug,
  Omit<ExamCategorySummary, "slug" | "examsCount">
> = {
  "toeic-lr": {
    badge: "TOEIC L&R",
    badgeClass: "bg-brand-tint text-brand-text border-brand-subtle",
    title: "ETS TOEIC Nghe & Đọc",
    description: "Bộ đề ETS TOEIC Listening & Reading, Sprint & Full Test 200 câu chuẩn format",
    orderIndex: 0,
  },
  "ielts-academic": {
    badge: "IELTS",
    badgeClass:
      "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/40",
    title: "IELTS Academic & General Full Test",
    description: "Luyện đề IELTS Academic & General Training Listening, Reading và Full Combo",
    orderIndex: 1,
  },
  "speaking-writing": {
    badge: "SPEAKING & WRITING",
    badgeClass:
      "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/70 dark:border-purple-800/40",
    title: "Luyện Nói & Viết AI Chuẩn Quốc Tế",
    description: "Chấm điểm Speaking & Writing AI theo tiêu chí ETS & IELTS Band Descriptors",
    orderIndex: 2,
  },
};

export function resolveExamCategorySlug(exam: {
  type?: string;
  examType?: string | { name?: string };
}): ExamCategorySlug {
  const rawType = String(exam.type || "").toUpperCase();
  if (
    rawType === "TOEIC_SPEAKING_WRITING" ||
    rawType === "IELTS_SPEAKING" ||
    rawType === "IELTS_WRITING"
  ) {
    return "speaking-writing";
  }
  if (rawType.startsWith("IELTS")) {
    return "ielts-academic";
  }
  const examTypeName =
    typeof exam.examType === "string"
      ? exam.examType.toUpperCase()
      : String(exam.examType?.name || "").toUpperCase();
  if (examTypeName === "IELTS") {
    return "ielts-academic";
  }
  return "toeic-lr";
}

export function normalizeExamCategorySlug(
  raw?: string | null
): ExamCategorySlug | "all" {
  const clean = (raw || "").trim().toLowerCase();
  if (!clean || clean === "all") return "all";
  if (EXAM_CATEGORY_ORDER.includes(clean as ExamCategorySlug)) {
    return clean as ExamCategorySlug;
  }
  return "all";
}

const VALID_EXAM_TYPES = new Set<ExamPaper["type"]>([
  "TOEIC_FULL",
  "TOEIC_LR",
  "TOEIC_MINI",
  "TOEIC_SPEAKING_WRITING",
  "IELTS_FULL",
  "IELTS_LISTENING",
  "IELTS_READING",
  "IELTS_SPEAKING",
  "IELTS_WRITING",
]);

function normalizeExamType(raw?: unknown): ExamPaper["type"] {
  const up = String(raw || "TOEIC_LR").toUpperCase();
  if (VALID_EXAM_TYPES.has(up as ExamPaper["type"])) {
    return up as ExamPaper["type"];
  }
  return "TOEIC_LR";
}

function normalizeExamLevel(raw?: unknown): ExamPaper["level"] {
  if (raw === "Beginner" || raw === "Intermediate" || raw === "Advanced") {
    return raw;
  }
  const diff = typeof raw === "number" ? raw : Number(raw);
  if (Number.isFinite(diff)) {
    if (diff <= 2) return "Beginner";
    if (diff >= 4) return "Advanced";
  }
  return "Intermediate";
}

/**
 * Strips heavy `questions`, `sections`, `answers`, or `passageText` payloads from exam items
 * before caching in memory or sessionStorage.
 */
export function pickExamPaperCatalogCard(raw: any): ExamPaperCatalogCard {
  const resolvedType = normalizeExamType(raw?.type);
  const categorySlug =
    normalizeExamCategorySlug(raw?.categorySlug) === "all"
      ? resolveExamCategorySlug({ type: resolvedType, examType: raw?.examType })
      : (normalizeExamCategorySlug(raw?.categorySlug) as ExamCategorySlug);

  return {
    id: String(raw?.id || ""),
    title: String(raw?.title || "Đề thi chuẩn"),
    type: resolvedType,
    level: normalizeExamLevel(raw?.level ?? raw?.difficulty),
    timeLimitMinutes:
      typeof raw?.timeLimitMinutes === "number"
        ? raw.timeLimitMinutes
        : typeof raw?.durationMinutes === "number"
        ? raw.durationMinutes
        : typeof raw?.duration === "number"
        ? raw.duration
        : 60,
    totalQuestions: typeof raw?.totalQuestions === "number" ? raw.totalQuestions : 50,
    maxScore:
      typeof raw?.maxScore === "number"
        ? raw.maxScore
        : resolvedType.startsWith("IELTS")
        ? 9
        : 990,
    description: String(raw?.description || ""),
    categoryBadge: String(
      raw?.categoryBadge || EXAM_CATEGORY_META[categorySlug].badge
    ),
    tags: Array.isArray(raw?.tags) ? raw.tags.map(String) : [],
    supportedSkills: Array.isArray(raw?.supportedSkills) && raw.supportedSkills.length > 0
      ? (raw.supportedSkills as SkillType[])
      : (["LISTENING", "READING"] as SkillType[]),
    categorySlug,
    ...(typeof raw?.orderIndex === "number" ? { orderIndex: raw.orderIndex } : {}),
    ...(typeof raw?.isCompleted === "boolean" ? { isCompleted: raw.isCompleted } : {}),
    ...(typeof raw?.completedAttemptsCount === "number"
      ? { completedAttemptsCount: raw.completedAttemptsCount }
      : {}),
    ...(typeof raw?.bestScore === "number" ? { bestScore: raw.bestScore } : {}),
  };
}

export function mergeDbAndCuratedExamPapers(
  dbRows: DbExamRow[],
  attemptStatsByExam: Record<string, ExamAttemptStatsByExam> = {}
): ExamPaperCatalogCard[] {
  const combined = new Map<string, ExamPaperCatalogCard>();

  MOCK_EXAM_PAPERS.forEach((paper, idx) => {
    const attempt = attemptStatsByExam[paper.id];
    combined.set(paper.id, {
      ...pickExamPaperCatalogCard(paper),
      orderIndex: idx,
      ...(attempt
        ? {
            isCompleted: attempt.attemptsCount > 0,
            completedAttemptsCount: attempt.attemptsCount,
            bestScore: attempt.bestScore,
          }
        : {}),
    });
  });

  (dbRows || []).forEach((row, idx) => {
    if (!row?.id) return;
    const existing = combined.get(row.id);
    const attempt = attemptStatsByExam[row.id];
    if (existing) {
      combined.set(row.id, {
        ...existing,
        title: row.title || existing.title,
        description: row.description || existing.description,
        timeLimitMinutes: row.duration || existing.timeLimitMinutes,
        totalQuestions: row.totalQuestions || existing.totalQuestions,
        level: normalizeExamLevel(row.difficulty ?? existing.level),
        ...(attempt
          ? {
              isCompleted: attempt.attemptsCount > 0,
              completedAttemptsCount: attempt.attemptsCount,
              bestScore: attempt.bestScore,
            }
          : {}),
      });
    } else {
      const inferredType: ExamPaper["type"] =
        row.examType?.name?.toUpperCase() === "IELTS"
          ? "IELTS_FULL"
          : row.isFullTest
          ? "TOEIC_FULL"
          : "TOEIC_LR";
      const slug = resolveExamCategorySlug({
        type: inferredType,
        examType: row.examType?.name,
      });
      combined.set(row.id, {
        id: row.id,
        title: row.title,
        type: inferredType,
        level: normalizeExamLevel(row.difficulty),
        timeLimitMinutes: row.duration || 60,
        totalQuestions: row.totalQuestions || 50,
        maxScore: slug === "ielts-academic" ? 9 : 990,
        description: row.description || "",
        categoryBadge: EXAM_CATEGORY_META[slug].badge,
        tags: [row.examType?.name || "TOEIC"],
        supportedSkills:
          slug === "speaking-writing"
            ? (["SPEAKING", "WRITING"] as SkillType[])
            : (["LISTENING", "READING"] as SkillType[]),
        categorySlug: slug,
        orderIndex: 1000 + idx,
        ...(attempt
          ? {
              isCompleted: attempt.attemptsCount > 0,
              completedAttemptsCount: attempt.attemptsCount,
              bestScore: attempt.bestScore,
            }
          : {}),
      });
    }
  });

  return Array.from(combined.values());
}

export function getDefaultExamCategories(): ExamCategorySummary[] {
  const counts: Record<ExamCategorySlug, number> = {
    "toeic-lr": 0,
    "ielts-academic": 0,
    "speaking-writing": 0,
  };
  for (const p of MOCK_EXAM_PAPERS) {
    counts[resolveExamCategorySlug(p)] += 1;
  }
  return EXAM_CATEGORY_ORDER.map((slug) => ({
    slug,
    ...EXAM_CATEGORY_META[slug],
    examsCount: counts[slug],
  }));
}

export function filterExamCatalogCards(
  cards: ExamPaperCatalogCard[],
  opts: {
    category?: string | null;
    type?: string | null;
    skill?: string | null;
    difficulty?: number | null;
    search?: string | null;
  }
): ExamPaperCatalogCard[] {
  const normCategory = normalizeExamCategorySlug(opts.category);
  const normType = (opts.type || "ALL").trim().toUpperCase();
  const normSkill = (opts.skill || "").trim().toUpperCase();
  const normSearch = (opts.search || "").trim().toLowerCase();

  return cards.filter((exam) => {
    if (normCategory !== "all" && exam.categorySlug !== normCategory) {
      return false;
    }

    if (normType !== "ALL") {
      if (normType === "TOEIC_LR") {
        if (exam.type !== "TOEIC_LR" && exam.type !== "TOEIC_MINI") return false;
      } else if (normType === "IELTS_FULL") {
        if (!exam.type.startsWith("IELTS")) return false;
      } else if (normType === "TOEIC_SPEAKING_WRITING") {
        if (exam.type !== "TOEIC_SPEAKING_WRITING" && !exam.type.includes("SW")) return false;
      } else if (normType === "TOEIC_FULL") {
        if (exam.type !== "TOEIC_FULL") return false;
      } else if (!exam.type.toUpperCase().includes(normType)) {
        return false;
      }
    }

    if (normSkill && !exam.supportedSkills.includes(normSkill as SkillType)) {
      return false;
    }

    if (opts.difficulty && !Number.isNaN(opts.difficulty)) {
      const diffNum =
        exam.level === "Advanced" ? 4 : exam.level === "Intermediate" ? 3 : 2;
      if (diffNum !== opts.difficulty) return false;
    }

    if (normSearch) {
      const hitTitle = exam.title.toLowerCase().includes(normSearch);
      const hitId = exam.id.toLowerCase().includes(normSearch);
      const hitDesc = exam.description.toLowerCase().includes(normSearch);
      const hitTags = exam.tags.some((t) => t.toLowerCase().includes(normSearch));
      if (!hitTitle && !hitId && !hitDesc && !hitTags) return false;
    }

    return true;
  });
}

export function isTransientExamDbError(err: unknown): boolean {
  const code = String((err as { code?: unknown })?.code || "");
  const msg = String((err as { message?: unknown })?.message || err || "");
  if (/^P10(01|02|03|08|11|17)$/.test(code)) return true;
  return /(Can't reach database|ECONNREFUSED|ETIMEDOUT|Connection terminated|Connection pool|socket hang up|Environment variable not found: DATABASE_URL)/i.test(
    msg
  );
}
