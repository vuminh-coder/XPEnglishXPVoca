import { create } from "zustand";
import {
  MOCK_EXAM_PAPERS,
  ExamPaper,
  SkillType,
} from "@/features/exam-prep/data/exam-papers";
import {
  ExamCategorySlug,
  ExamCategorySummary,
  ExamPaperCatalogCard,
  normalizeExamCategorySlug,
  pickExamPaperCatalogCard,
} from "@/features/exam-prep/data/examCatalogTaxonomy";
import { mergeDbQuestionsWithMock } from "@/features/exam-prep/utils/examQuestionMerger";
import {
  ExamResultSummary,
  UserExamAnswers,
} from "@/features/exam-prep/utils/examScoringEngine";
import { isAuthenticatedUserId } from "@/shared/utils/authIdentity";
import {
  CachedMultiPageChainResult,
  mergeDedupeById,
  readSessionSwr,
  removeSessionSwr,
  resolveCachedMultiPageChain,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";

export interface CachedExamEntry<T> {
  data: T;
  timestamp: number;
  userId?: string | null;
  version?: string;
}

export interface ExamCategorySummaryResult {
  categories: ExamCategorySummary[];
  totalExams: number;
  attemptedExamsCount: number;
}

export interface ExamCategoryPageResult {
  exams: ExamPaperCatalogCard[];
  total: number;
  totalPages: number;
  page?: number;
  limit?: number;
  hasMore?: boolean;
}

export interface ExamCategoryPageQueryParams {
  category: ExamCategorySlug | "all" | string;
  type?: string;
  skill?: string;
  search?: string;
  limit?: number;
  page?: number;
  userId?: string | null;
}

/** Default cache stale time: 5 minutes (300,000 ms) */
export const EXAM_CATALOG_STALE_TIME_MS = 5 * 60 * 1000;
export const EXAM_CATALOG_CACHE_VERSION = "v1";
export const EXAM_CATEGORIES_SESSION_KEY = "xp_swr_exam_categories_v1";
export const EXAM_PAGES_SESSION_KEY = "xp_swr_exam_pages_v1";

export function isExamEntryStale(
  timestamp: number,
  maxAgeMs = EXAM_CATALOG_STALE_TIME_MS
): boolean {
  if (!timestamp || !Number.isFinite(timestamp)) return true;
  return Date.now() - timestamp > maxAgeMs;
}

function getEffectiveExamUserScope(userId?: string | null): string | null {
  return isAuthenticatedUserId(userId) ? userId!.trim() : null;
}

export function buildExamCategoriesSwrKey(userId?: string | null): string {
  const userScope = getEffectiveExamUserScope(userId) || "guest";
  return `${EXAM_CATALOG_CACHE_VERSION}__${userScope}__exam_cats`;
}

export function buildExamCategoryPageCacheKey(
  params: ExamCategoryPageQueryParams
): string {
  const userScope = getEffectiveExamUserScope(params.userId) || "guest";
  const normCategory = normalizeExamCategorySlug(params.category);
  const normType = (params.type || "ALL").trim().toUpperCase() || "ALL";
  const normSkill = (params.skill || "").trim().toUpperCase();
  const normSearch = (params.search || "").trim().toLowerCase();
  const normPage = params.page && params.page > 0 ? params.page : 1;
  const normLimit = params.limit && params.limit > 0 ? params.limit : 8;
  return `${EXAM_CATALOG_CACHE_VERSION}__${userScope}__exam__cat:${normCategory}__t:${normType}__sk:${normSkill}__q:${normSearch}__p:${normPage}__l:${normLimit}`;
}

export function resolveCachedExamPagesChain(
  categoryExamsCache: Record<string, CachedExamEntry<ExamCategoryPageResult>>,
  params: Omit<ExamCategoryPageQueryParams, "page">
): CachedMultiPageChainResult<ExamPaperCatalogCard> | null {
  const effectiveUserId = getEffectiveExamUserScope(params.userId);
  const limit = params.limit && params.limit > 0 ? params.limit : 8;
  return resolveCachedMultiPageChain({
    cacheMap: categoryExamsCache,
    expectedUserId: effectiveUserId,
    buildKeyForPage: (page) =>
      buildExamCategoryPageCacheKey({
        ...params,
        page,
        limit,
        userId: effectiveUserId,
      }),
    extractItems: (data) => data.exams,
    extractTotal: (data) => data.total,
    extractHasMore: (data, count, total) =>
      typeof data.hasMore === "boolean" ? data.hasMore : count < total,
    isStale: isExamEntryStale,
  });
}

export { mergeDedupeById as mergeDedupeExamPapers };

function createExamAbortError(): Error {
  const err = new Error("Aborted");
  err.name = "AbortError";
  return err;
}

const activeExamControllers = new Set<AbortController>();
let didHydrateExamSession = false;

function registerExamEpochController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeExamControllers.add(controller);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      activeExamControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

function abortActiveExamControllers(): void {
  for (const controller of Array.from(activeExamControllers)) {
    try {
      controller.abort();
    } catch {}
  }
  activeExamControllers.clear();
}

function isValidExamCategoriesEntry(
  val: unknown
): val is CachedExamEntry<ExamCategorySummaryResult> {
  if (!val || typeof val !== "object" || Array.isArray(val)) return false;
  const entry = val as Record<string, unknown>;
  if (
    typeof entry.timestamp !== "number" ||
    entry.version !== EXAM_CATALOG_CACHE_VERSION
  ) {
    return false;
  }
  const data = entry.data as Record<string, unknown> | undefined;
  return Boolean(data && typeof data === "object" && Array.isArray(data.categories));
}

function isValidExamPageEntry(
  val: unknown
): val is CachedExamEntry<ExamCategoryPageResult> {
  if (!val || typeof val !== "object" || Array.isArray(val)) return false;
  const entry = val as Record<string, unknown>;
  if (
    typeof entry.timestamp !== "number" ||
    entry.version !== EXAM_CATALOG_CACHE_VERSION
  ) {
    return false;
  }
  const data = entry.data as Record<string, unknown> | undefined;
  return Boolean(
    data &&
      typeof data === "object" &&
      Array.isArray(data.exams) &&
      typeof data.total === "number"
  );
}

function sanitizeHydratedExamCategories(
  rawMap: Record<string, unknown> | null
): Record<string, CachedExamEntry<ExamCategorySummaryResult>> {
  if (!rawMap) return {};
  const next: Record<string, CachedExamEntry<ExamCategorySummaryResult>> = {};
  for (const [key, entry] of Object.entries(rawMap)) {
    if (
      key.startsWith(`${EXAM_CATALOG_CACHE_VERSION}__`) &&
      isValidExamCategoriesEntry(entry)
    ) {
      next[key] = entry;
    }
  }
  return next;
}

function sanitizeHydratedExamPages(
  rawMap: Record<string, unknown> | null
): Record<string, CachedExamEntry<ExamCategoryPageResult>> {
  if (!rawMap) return {};
  const next: Record<string, CachedExamEntry<ExamCategoryPageResult>> = {};
  for (const [key, entry] of Object.entries(rawMap)) {
    if (
      key.startsWith(`${EXAM_CATALOG_CACHE_VERSION}__`) &&
      isValidExamPageEntry(entry)
    ) {
      next[key] = {
        ...entry,
        data: {
          ...entry.data,
          exams: entry.data.exams.map(pickExamPaperCatalogCard),
        },
      };
    }
  }
  return trimSessionSwrMap(next, 48);
}

export interface ExamCatalogFilters {
  filterType: string;
  selectedCategory: ExamCategorySlug | "all";
  searchQuery: string;
  configMode: "PRESET" | "AI_GEN";
  activeSkills: SkillType[];
  aiExamType: "TOEIC" | "IELTS";
  aiTopic: string;
  aiTargetScore: string;
  aiQuestionCount: number;
  scrollPosition: number;
}

export const DEFAULT_EXAM_FILTERS: ExamCatalogFilters = {
  filterType: "ALL",
  selectedCategory: "all",
  searchQuery: "",
  configMode: "PRESET",
  activeSkills: ["LISTENING", "READING", "SPEAKING", "WRITING"],
  aiExamType: "TOEIC",
  aiTopic: "Business & Travel",
  aiTargetScore: "700+",
  aiQuestionCount: 20,
  scrollPosition: 0,
};

export interface ExamWorkspaceSession {
  examId: string;
  currentQuestionIndex: number;
  userAnswers: UserExamAnswers;
  flaggedQuestions: Record<string, boolean>;
  secondsRemaining: number;
  timeSpentSeconds: number;
}

interface ExamCatalogStoreState {
  hasClientHydrated: boolean;
  requestEpoch: number;

  // Categorized 5-min SWR + sessionStorage Caches
  categoriesByKey: Record<string, CachedExamEntry<ExamCategorySummaryResult>>;
  categoryExamsCache: Record<string, CachedExamEntry<ExamCategoryPageResult>>;

  // Backwards-compatible Full Paper & Detail State
  examPapers: ExamPaper[];
  examPapersTimestamp: number;
  isExamPapersLoading: boolean;
  examPapersError: string | null;

  examDetailCache: Record<string, CachedExamEntry<ExamPaper>>;
  isLoadingDetail: boolean;

  // Active Live Exam State
  ownerUserId: string | null;
  selectedExam: ExamPaper | null;
  activeMode: "HUB" | "WORKSPACE" | "REPORT";
  workspaceSession: ExamWorkspaceSession | null;
  lastSubmittedResult: ExamResultSummary | null;
  lastSubmittedPaper: ExamPaper | null;
  lastSubmittedUserId: string | null;

  // Preserved Filter States
  filters: ExamCatalogFilters;

  // Session Hydration & Pure Cache Readers
  hydrateExamSessionCaches: () => void;
  markClientHydrated: () => void;
  getCachedExamCategoriesSnapshot: (userId?: string | null) => {
    data: ExamCategorySummaryResult;
    timestamp: number;
    isStale: boolean;
    isFresh: boolean;
  } | null;
  getCachedExamCategoryPapersSnapshot: (params: ExamCategoryPageQueryParams) => {
    data: ExamCategoryPageResult;
    timestamp: number;
    isStale: boolean;
    isFresh: boolean;
  } | null;

  // Categorized SWR Actions
  fetchExamCategories: (options?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<ExamCategorySummaryResult>;
  fetchExamCategoryPapers: (
    params: ExamCategoryPageQueryParams,
    options?: { forceRefresh?: boolean; signal?: AbortSignal }
  ) => Promise<ExamCategoryPageResult>;
  markExamCachesStale: (examId?: string) => void;

  // Legacy & Workspace Actions
  fetchExamPapers: (options?: {
    forceRefresh?: boolean;
    type?: string;
    skill?: string;
    search?: string;
  }) => Promise<ExamPaper[]>;
  fetchExamDetail: (
    examIdOrIndex: string | number,
    options?: { forceRefresh?: boolean }
  ) => Promise<ExamPaper | null>;

  // Exam Lifecycle & Workspace Navigation
  setSelectedExam: (exam: ExamPaper | null) => void;
  setActiveMode: (mode: "HUB" | "WORKSPACE" | "REPORT") => void;
  startExam: (paper: ExamPaper | ExamPaperCatalogCard) => void;
  quitExamToHub: () => void;
  setLastSubmittedResult: (
    result: ExamResultSummary | null,
    paper?: ExamPaper | null,
    ownerUserId?: string | null
  ) => void;
  resetUserSession: (nextUserId?: string | null) => void;
  updateWorkspaceSession: (session: Partial<ExamWorkspaceSession>) => void;
  clearWorkspaceSession: () => void;

  // Filter Setters
  setFilterType: (type: string) => void;
  setSelectedCategory: (cat: ExamCategorySlug | "all") => void;
  setSearchQuery: (query: string) => void;
  setConfigMode: (mode: "PRESET" | "AI_GEN") => void;
  setActiveSkills: (skills: SkillType[]) => void;
  toggleSkill: (skill: SkillType) => void;
  setAiExamType: (examType: "TOEIC" | "IELTS") => void;
  setAiTopic: (topic: string) => void;
  setAiTargetScore: (score: string) => void;
  setAiQuestionCount: (count: number) => void;
  setScrollPosition: (pos: number) => void;
  resetFilters: () => void;

  // Cache Invalidation
  invalidateCache: (scope?: "all" | "papers" | "detail" | "categories") => void;
}

/** Pre-populate initial detail cache with verified standardized mock papers for Frame 0 Studio launch */
function buildInitialDetailCache(): Record<string, CachedExamEntry<ExamPaper>> {
  const cache: Record<string, CachedExamEntry<ExamPaper>> = {};
  const now = Date.now();
  MOCK_EXAM_PAPERS.forEach((paper, idx) => {
    const entry: CachedExamEntry<ExamPaper> = { data: paper, timestamp: now };
    cache[paper.id] = entry;
    cache[String(idx + 1)] = entry;
  });
  return cache;
}

export const useExamCatalogStore = create<ExamCatalogStoreState>((set, get) => ({
  hasClientHydrated: false,
  requestEpoch: 0,
  categoriesByKey: {},
  categoryExamsCache: {},

  examPapers: MOCK_EXAM_PAPERS,
  examPapersTimestamp: 0,
  isExamPapersLoading: false,
  examPapersError: null,

  examDetailCache: buildInitialDetailCache(),
  isLoadingDetail: false,

  ownerUserId: null,
  selectedExam: null,
  activeMode: "HUB",
  workspaceSession: null,
  lastSubmittedResult: null,
  lastSubmittedPaper: null,
  lastSubmittedUserId: null,

  filters: { ...DEFAULT_EXAM_FILTERS },

  hydrateExamSessionCaches: () => {
    if (typeof window === "undefined") return;
    if (didHydrateExamSession && get().hasClientHydrated) return;
    didHydrateExamSession = true;

    const rawCats = readSessionSwr<Record<string, unknown>>(EXAM_CATEGORIES_SESSION_KEY);
    const rawPages = readSessionSwr<Record<string, unknown>>(EXAM_PAGES_SESSION_KEY);
    const nextCats = sanitizeHydratedExamCategories(rawCats);
    const nextPages = sanitizeHydratedExamPages(rawPages);

    if (Object.keys(nextCats).length > 0 || Object.keys(nextPages).length > 0) {
      set((state) => ({
        categoriesByKey: { ...nextCats, ...state.categoriesByKey },
        categoryExamsCache: trimSessionSwrMap(
          { ...nextPages, ...state.categoryExamsCache },
          48
        ),
      }));
    }
  },

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  getCachedExamCategoriesSnapshot: (userId = null) => {
    const effectiveUserId = getEffectiveExamUserScope(userId);
    const key = buildExamCategoriesSwrKey(effectiveUserId);
    const entry = get().categoriesByKey[key];
    if (
      !entry ||
      entry.userId !== effectiveUserId ||
      !Array.isArray(entry.data?.categories)
    ) {
      return null;
    }
    const isStale = isExamEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale,
      isFresh: !isStale,
    };
  },

  getCachedExamCategoryPapersSnapshot: (params) => {
    const effectiveUserId = getEffectiveExamUserScope(params.userId);
    const key = buildExamCategoryPageCacheKey({
      ...params,
      userId: effectiveUserId,
    });
    const entry = get().categoryExamsCache[key];
    if (
      !entry ||
      entry.userId !== effectiveUserId ||
      !Array.isArray(entry.data?.exams)
    ) {
      return null;
    }
    const isStale = isExamEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale,
      isFresh: !isStale,
    };
  },

  fetchExamCategories: async (options = {}) => {
    get().hydrateExamSessionCaches();
    const {
      userId = null,
      forceRefresh = false,
      signal: externalSignal,
    } = options;
    if (externalSignal?.aborted) {
      throw createExamAbortError();
    }

    const effectiveUserId = getEffectiveExamUserScope(userId);
    const cacheKey = buildExamCategoriesSwrKey(effectiveUserId);
    const cached = get().categoriesByKey[cacheKey];

    if (
      cached &&
      cached.userId === effectiveUserId &&
      cached.data?.categories?.length > 0 &&
      !isExamEntryStale(cached.timestamp) &&
      !forceRefresh
    ) {
      return cached.data;
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerExamEpochController(externalSignal);

    try {
      const res = await fetch("/api/exams/categories", {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createExamAbortError();
      }
      if (!res.ok) {
        throw new Error(`Exam categories API returned status ${res.status}`);
      }
      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createExamAbortError();
      }
      if (!json?.success || !Array.isArray(json.categories)) {
        throw new Error(json?.error || "Invalid exam categories payload");
      }

      const sortedCategories: ExamCategorySummary[] = [...json.categories].sort(
        (a: ExamCategorySummary, b: ExamCategorySummary) =>
          (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
      );

      const summary: ExamCategorySummaryResult = {
        categories: sortedCategories,
        totalExams:
          typeof json.totalExams === "number"
            ? json.totalExams
            : sortedCategories.reduce((acc, c) => acc + (c.examsCount || 0), 0),
        attemptedExamsCount:
          typeof json.attemptedExamsCount === "number" ? json.attemptedExamsCount : 0,
      };

      const now = Date.now();
      set((state) => {
        if (startEpoch !== state.requestEpoch || signal.aborted) return {};
        const nextCategories = trimSessionSwrMap(
          {
            ...state.categoriesByKey,
            [cacheKey]: {
              data: summary,
              timestamp: now,
              userId: effectiveUserId,
              version: EXAM_CATALOG_CACHE_VERSION,
            },
          },
          16
        );
        writeSessionSwr(EXAM_CATEGORIES_SESSION_KEY, nextCategories);
        return { categoriesByKey: nextCategories };
      });

      return summary;
    } finally {
      cleanup();
    }
  },

  fetchExamCategoryPapers: async (params, options = {}) => {
    get().hydrateExamSessionCaches();
    const { forceRefresh = false, signal: externalSignal } = options;
    if (externalSignal?.aborted) {
      throw createExamAbortError();
    }

    const effectiveUserId = getEffectiveExamUserScope(params.userId);
    const cacheKey = buildExamCategoryPageCacheKey({
      ...params,
      userId: effectiveUserId,
    });
    const cached = get().categoryExamsCache[cacheKey];

    if (
      cached &&
      cached.userId === effectiveUserId &&
      !isExamEntryStale(cached.timestamp) &&
      !forceRefresh
    ) {
      return cached.data;
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerExamEpochController(externalSignal);

    try {
      const qs = new URLSearchParams();
      qs.set("category", String(normalizeExamCategorySlug(params.category)));
      if (params.type && params.type !== "ALL") qs.set("type", String(params.type));
      if (params.skill) qs.set("skill", String(params.skill));
      if (params.search && params.search.trim()) {
        qs.set("search", params.search.trim());
      }
      if (params.page && params.page > 0) qs.set("page", String(params.page));
      if (params.limit && params.limit > 0) qs.set("limit", String(params.limit));

      const res = await fetch(`/api/exams?${qs.toString()}`, {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createExamAbortError();
      }
      if (!res.ok) {
        throw new Error(`Exams API returned status ${res.status}`);
      }
      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createExamAbortError();
      }
      const rawExams = Array.isArray(json?.exams) ? json.exams : null;
      if (!json?.success || !rawExams) {
        throw new Error(json?.error || "Invalid exams payload");
      }

      const exams = rawExams.map(pickExamPaperCatalogCard);
      const total =
        typeof json.total === "number" ? json.total : exams.length;
      const limit =
        typeof json.limit === "number" && json.limit > 0
          ? json.limit
          : params.limit && params.limit > 0
          ? params.limit
          : 8;
      const page =
        typeof json.page === "number" && json.page > 0
          ? json.page
          : params.page && params.page > 0
          ? params.page
          : 1;
      const totalPages =
        typeof json.totalPages === "number" && json.totalPages > 0
          ? json.totalPages
          : Math.max(1, Math.ceil(total / limit));
      const hasMore =
        typeof json.hasMore === "boolean"
          ? Boolean(json.hasMore) && (page - 1) * limit + exams.length < total
          : (page - 1) * limit + exams.length < total;
      const payload: ExamCategoryPageResult = {
        exams,
        total,
        totalPages,
        page,
        limit,
        hasMore,
      };

      const now = Date.now();
      set((state) => {
        if (startEpoch !== state.requestEpoch || signal.aborted) return {};
        const nextPages = trimSessionSwrMap(
          {
            ...state.categoryExamsCache,
            [cacheKey]: {
              data: payload,
              timestamp: now,
              userId: effectiveUserId,
              version: EXAM_CATALOG_CACHE_VERSION,
            },
          },
          48
        );
        writeSessionSwr(EXAM_PAGES_SESSION_KEY, nextPages);
        return { categoryExamsCache: nextPages };
      });

      return payload;
    } finally {
      cleanup();
    }
  },

  markExamCachesStale: (_examId?: string) => {
    void _examId;
    set((state) => {
      const nextCats: Record<string, CachedExamEntry<ExamCategorySummaryResult>> = {};
      for (const [k, entry] of Object.entries(state.categoriesByKey)) {
        nextCats[k] = { ...entry, timestamp: 0 };
      }
      const nextPages: Record<string, CachedExamEntry<ExamCategoryPageResult>> = {};
      for (const [k, entry] of Object.entries(state.categoryExamsCache)) {
        nextPages[k] = { ...entry, timestamp: 0 };
      }
      writeSessionSwr(EXAM_CATEGORIES_SESSION_KEY, nextCats);
      writeSessionSwr(EXAM_PAGES_SESSION_KEY, nextPages);
      return {
        categoriesByKey: nextCats,
        categoryExamsCache: nextPages,
        examPapersTimestamp: 0,
      };
    });
  },

  fetchExamPapers: async (options = {}) => {
    const { forceRefresh = false, type = "ALL", skill = "", search = "" } = options;
    const { examPapers, examPapersTimestamp } = get();

    const hasCache = examPapers.length > 0 && examPapersTimestamp > 0;
    const stale = isExamEntryStale(examPapersTimestamp);

    if (hasCache && !stale && !forceRefresh) {
      return examPapers;
    }

    try {
      if (typeof window !== "undefined") {
        const queryParams = new URLSearchParams();
        if (type !== "ALL") queryParams.set("type", type);
        if (skill) queryParams.set("skill", skill);
        if (search) queryParams.set("search", search);
        queryParams.set("limit", "50");

        const res = await fetch(`/api/exams?${queryParams.toString()}`);
        const data = res.ok ? await res.json().catch(() => null) : null;
        if (data && Array.isArray(data.exams) && data.exams.length > 0) {
          const paperMap = new Map<string, ExamPaper>();
          MOCK_EXAM_PAPERS.forEach((paper) => {
            paperMap.set(paper.id, paper);
          });

          data.exams.forEach((apiItem: any) => {
            const existing = paperMap.get(apiItem.id);
            if (existing) {
              paperMap.set(apiItem.id, {
                ...existing,
                ...apiItem,
                type: existing.type,
                questions: existing.questions,
              });
            } else {
              paperMap.set(apiItem.id, {
                ...apiItem,
                questions: Array.isArray(apiItem.questions) ? apiItem.questions : [],
              });
            }
          });

          const allPapers = Array.from(paperMap.values());
          set({
            examPapers: allPapers,
            examPapersTimestamp: Date.now(),
            isExamPapersLoading: false,
          });
          return allPapers;
        }
      }

      set({ examPapersTimestamp: Date.now() });
      return examPapers.length > 0 ? examPapers : MOCK_EXAM_PAPERS;
    } catch (err: any) {
      console.warn("[ExamCatalogStore] Fetch exam papers fallback:", err);
      return examPapers.length > 0 ? examPapers : MOCK_EXAM_PAPERS;
    }
  },

  fetchExamDetail: async (examIdOrIndex: string | number, options = {}) => {
    if (!examIdOrIndex && examIdOrIndex !== 0) return null;
    const { forceRefresh = false } = options;

    const rawKey = String(examIdOrIndex).trim();
    const num = parseInt(rawKey, 10);

    let canonicalId = rawKey;
    if (!isNaN(num) && num >= 1 && num <= MOCK_EXAM_PAPERS.length) {
      canonicalId = MOCK_EXAM_PAPERS[num - 1].id;
    }

    const { examDetailCache } = get();
    const cachedEntry = examDetailCache[rawKey] || examDetailCache[canonicalId];
    const hasCache = Boolean(cachedEntry && cachedEntry.data);
    const stale = cachedEntry ? isExamEntryStale(cachedEntry.timestamp) : true;

    if (hasCache && !stale && !forceRefresh) {
      return cachedEntry.data;
    }

    const mockMatch =
      MOCK_EXAM_PAPERS.find((p) => p.id === canonicalId) ||
      (!isNaN(num) && num >= 1 && num <= MOCK_EXAM_PAPERS.length
        ? MOCK_EXAM_PAPERS[num - 1]
        : null);

    if (hasCache && stale && !forceRefresh) {
      if (typeof window !== "undefined") {
        fetch(`/api/exams/${encodeURIComponent(canonicalId)}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data?.exam) {
              const fullPaper: ExamPaper = {
                ...mockMatch,
                ...data.exam,
                questions:
                  data.exam.questions && data.exam.questions.length > 0
                    ? data.exam.questions
                    : mockMatch?.questions || [],
              };
              set((state) => ({
                examDetailCache: {
                  ...state.examDetailCache,
                  [canonicalId]: { data: fullPaper, timestamp: Date.now() },
                  [rawKey]: { data: fullPaper, timestamp: Date.now() },
                },
              }));
            }
          })
          .catch((err) => {
            console.warn("[ExamCatalogStore] Background detail revalidate notice:", err);
          });
      }
      return cachedEntry.data;
    }

    try {
      if (typeof window !== "undefined") {
        const res = await fetch(`/api/exams/${encodeURIComponent(canonicalId)}`);
        if (res.ok) {
          const data = await res.json();
          if (data?.exam) {
            const incomingQuestions =
              Array.isArray(data.exam.questions) && data.exam.questions.length > 0
                ? mergeDbQuestionsWithMock(data.exam.questions, mockMatch)
                : mockMatch?.questions || [];
            const resolvedPaper: ExamPaper = {
              ...mockMatch,
              ...data.exam,
              questions: incomingQuestions,
            };
            const now = Date.now();
            set((state) => ({
              examDetailCache: {
                ...state.examDetailCache,
                [canonicalId]: { data: resolvedPaper, timestamp: now },
                [rawKey]: { data: resolvedPaper, timestamp: now },
              },
            }));
            return resolvedPaper;
          }
        }
      }
    } catch (err) {
      console.warn("[ExamCatalogStore] Detail fetch fallback:", err);
    }

    if (mockMatch) {
      const now = Date.now();
      set((state) => ({
        examDetailCache: {
          ...state.examDetailCache,
          [canonicalId]: { data: mockMatch, timestamp: now },
          [rawKey]: { data: mockMatch, timestamp: now },
        },
      }));
      return mockMatch;
    }

    return null;
  },

  setSelectedExam: (exam) => set({ selectedExam: exam }),
  setActiveMode: (mode) => set({ activeMode: mode }),

  startExam: (paperOrCard) => {
    const cachedFull =
      get().examDetailCache[paperOrCard.id]?.data ||
      MOCK_EXAM_PAPERS.find((p) => p.id === paperOrCard.id);
    const resolvedPaper: ExamPaper =
      "questions" in paperOrCard &&
      Array.isArray(paperOrCard.questions) &&
      paperOrCard.questions.length > 0
        ? paperOrCard
        : cachedFull || {
            ...(paperOrCard as ExamPaperCatalogCard),
            questions: [],
          };

    set({
      selectedExam: resolvedPaper,
      activeMode: "WORKSPACE",
      workspaceSession: {
        examId: resolvedPaper.id,
        currentQuestionIndex: 0,
        userAnswers: {},
        flaggedQuestions: {},
        secondsRemaining: resolvedPaper.timeLimitMinutes * 60,
        timeSpentSeconds: 0,
      },
      lastSubmittedResult: null,
    });
  },

  quitExamToHub: () =>
    set({
      selectedExam: null,
      activeMode: "HUB",
      workspaceSession: null,
    }),

  setLastSubmittedResult: (result, paper, ownerUserId) =>
    set({
      lastSubmittedResult: result,
      lastSubmittedPaper: paper || null,
      lastSubmittedUserId: ownerUserId ?? null,
      activeMode: "REPORT",
    }),

  resetUserSession: (nextUserId = null) => {
    const prevOwner = get().ownerUserId;
    const isAccountSwitch = Boolean(
      !nextUserId || (prevOwner && prevOwner !== nextUserId)
    );
    if (isAccountSwitch) {
      abortActiveExamControllers();
      didHydrateExamSession = false;
      removeSessionSwr(EXAM_CATEGORIES_SESSION_KEY);
      removeSessionSwr(EXAM_PAGES_SESSION_KEY);
    }

    if (typeof window !== "undefined" && typeof window.sessionStorage !== "undefined") {
      try {
        for (let i = window.sessionStorage.length - 1; i >= 0; i--) {
          const key = window.sessionStorage.key(i);
          if (key && key.startsWith("xp_latest_exam_result")) {
            window.sessionStorage.removeItem(key);
          }
        }
      } catch {}
    }

    set((state) => ({
      ownerUserId: nextUserId ?? null,
      selectedExam: null,
      activeMode: "HUB",
      workspaceSession: null,
      lastSubmittedResult: null,
      lastSubmittedPaper: null,
      lastSubmittedUserId: null,
      ...(isAccountSwitch
        ? {
            requestEpoch: state.requestEpoch + 1,
            categoriesByKey: {},
            categoryExamsCache: {},
            examPapersTimestamp: 0,
          }
        : {}),
    }));
  },

  updateWorkspaceSession: (patch) =>
    set((state) => ({
      workspaceSession: state.workspaceSession
        ? { ...state.workspaceSession, ...patch }
        : null,
    })),

  clearWorkspaceSession: () => set({ workspaceSession: null }),

  setFilterType: (type) =>
    set((state) => ({ filters: { ...state.filters, filterType: type } })),

  setSelectedCategory: (cat) =>
    set((state) => ({ filters: { ...state.filters, selectedCategory: cat } })),

  setSearchQuery: (query) =>
    set((state) => ({ filters: { ...state.filters, searchQuery: query } })),

  setConfigMode: (mode) =>
    set((state) => ({ filters: { ...state.filters, configMode: mode } })),

  setActiveSkills: (skills) =>
    set((state) => ({ filters: { ...state.filters, activeSkills: skills } })),

  toggleSkill: (skill) =>
    set((state) => {
      const current = state.filters.activeSkills;
      if (current.includes(skill)) {
        if (current.length === 1) return state;
        return {
          filters: {
            ...state.filters,
            activeSkills: current.filter((s) => s !== skill),
          },
        };
      }
      return {
        filters: {
          ...state.filters,
          activeSkills: [...current, skill],
        },
      };
    }),

  setAiExamType: (examType) =>
    set((state) => ({
      filters: {
        ...state.filters,
        aiExamType: examType,
        aiTargetScore: examType === "IELTS" ? "Band 7.0" : "700+",
      },
    })),

  setAiTopic: (topic) =>
    set((state) => ({ filters: { ...state.filters, aiTopic: topic } })),

  setAiTargetScore: (score) =>
    set((state) => ({ filters: { ...state.filters, aiTargetScore: score } })),

  setAiQuestionCount: (count) =>
    set((state) => ({ filters: { ...state.filters, aiQuestionCount: count } })),

  setScrollPosition: (pos) =>
    set((state) => ({ filters: { ...state.filters, scrollPosition: pos } })),

  resetFilters: () =>
    set({
      filters: { ...DEFAULT_EXAM_FILTERS },
    }),

  invalidateCache: (scope = "all") => {
    if (scope === "all" || scope === "categories" || scope === "papers") {
      abortActiveExamControllers();
      didHydrateExamSession = false;
      removeSessionSwr(EXAM_CATEGORIES_SESSION_KEY);
      removeSessionSwr(EXAM_PAGES_SESSION_KEY);
    }

    set((state) => {
      if (scope === "papers") {
        return {
          requestEpoch: state.requestEpoch + 1,
          examPapersTimestamp: 0,
          categoryExamsCache: {},
        };
      }
      if (scope === "categories") {
        return {
          requestEpoch: state.requestEpoch + 1,
          categoriesByKey: {},
          categoryExamsCache: {},
        };
      }
      if (scope === "detail") {
        return { examDetailCache: {} };
      }
      return {
        requestEpoch: state.requestEpoch + 1,
        categoriesByKey: {},
        categoryExamsCache: {},
        examPapersTimestamp: 0,
        examDetailCache: {},
      };
    });
  },
}));
