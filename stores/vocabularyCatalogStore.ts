import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import { BASIC_VOCABULARY_THEMES } from "@/features/vocabulary/data/themes";
import { ADVANCED_VOCABULARY_THEMES } from "@/features/vocabulary/data/advancedVocabularies";
import {
  VOCAB_CATEGORY_ORDER,
  normalizeVocabCategorySlug,
  type VocabCategorySlug,
  type VocabCategorySummary,
  type VocabThemeCatalogItem,
} from "@/features/vocabulary/data/vocabularyCatalogTaxonomy";
import type { PracticeMacroTab } from "@/features/vocabulary/utils/cefrLevel";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { resolveCachedMultiPageChain } from "@/shared/lib/sessionSwr";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwrCache";

export interface ClientTheme {
  id: string;
  name: string;
  nameEn: string;
  icon?: string;
  totalVocabs: number;
  difficulty: number;
  color?: string;
  description?: string;
}

export interface CachedVocabularyEntry<T> {
  data: T;
  timestamp: number;
  userId?: string | null;
  version?: string;
}

export interface VocabCategorySummaryResult {
  categories: VocabCategorySummary[];
  totalThemes: number;
  startedThemesCount: number;
}

export interface VocabCategoryPageResult {
  themes: VocabThemeCatalogItem[];
  total: number;
  totalPages: number;
  hasMore?: boolean;
}

export const VOCAB_FETCH_TIMEOUT_MS = 10_000;

/** Default cache stale time: 5 minutes (300,000 ms) */
export const VOCABULARY_CATALOG_STALE_TIME_MS = 5 * 60 * 1000;
export const VOCAB_CATALOG_CACHE_VERSION = "v1";
export const VOCAB_CATEGORIES_SESSION_KEY = "xp_swr_vocab_categories_v1";
export const VOCAB_CATEGORY_PAGES_SESSION_KEY = "xp_swr_vocab_category_pages_v1";

export function isVocabularyEntryStale(
  timestamp: number,
  maxAgeMs = VOCABULARY_CATALOG_STALE_TIME_MS
): boolean {
  if (!timestamp || !Number.isFinite(timestamp)) return true;
  return Date.now() - timestamp > maxAgeMs;
}

function getEffectiveVocabUserScope(userId?: string | null): string | null {
  return isAuthenticatedUserId(userId) ? userId!.trim() : null;
}

export function buildVocabCategoriesSwrKey(
  level: string = "all",
  tab: PracticeMacroTab | string = "vocab",
  userId?: string | null
): string {
  const userScope = getEffectiveVocabUserScope(userId) || "guest";
  const normLevel = (level || "all").trim().toLowerCase() || "all";
  const normTab = (tab || "vocab").trim().toLowerCase() || "vocab";
  return `${VOCAB_CATALOG_CACHE_VERSION}__${userScope}__vocab:${normTab}__cats:${normLevel}`;
}

export interface VocabCategoryThemeQueryParams {
  category: VocabCategorySlug | "all" | "started" | string;
  level?: "all" | "basic" | "advanced" | "started" | string;
  tab?: PracticeMacroTab | string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
  userId?: string | null;
}

export function buildVocabCategoryPageCacheKey(params: VocabCategoryThemeQueryParams): string {
  const userScope = getEffectiveVocabUserScope(params.userId) || "guest";
  const normTab = (params.tab || "vocab").trim().toLowerCase() || "vocab";
  const normCategory = normalizeVocabCategorySlug(params.category);
  const normLevel = (params.level || "all").trim().toLowerCase() || "all";
  const normSearch = (params.search || "").trim().toLowerCase();
  const normSort = (params.sort || "order").trim().toLowerCase() || "order";
  const normPage = params.page && params.page > 0 ? params.page : 1;
  const normLimit = params.limit && params.limit > 0 ? params.limit : 15;
  return `${VOCAB_CATALOG_CACHE_VERSION}__${userScope}__vocab:${normTab}__cat:${normCategory}__lvl:${normLevel}__q:${normSearch}__s:${normSort}__p:${normPage}__l:${normLimit}`;
}

/**
 * Strips any word lists, examples, definitions, or heavy payloads from theme cards
 * before persisting catalog entries to sessionStorage.
 */
export function pickVocabThemeCatalogCard(raw: any): VocabThemeCatalogItem {
  return {
    id: String(raw?.id || ""),
    name: String(raw?.name || raw?.nameVn || ""),
    nameEn: String(raw?.nameEn || "Vocabulary Topic"),
    ...(typeof raw?.icon === "string" && raw.icon ? { icon: raw.icon } : {}),
    totalVocabs: typeof raw?.totalVocabs === "number" ? raw?.totalVocabs : 20,
    difficulty: typeof raw?.difficulty === "number" ? raw?.difficulty : 1,
    tier: raw?.tier === "advanced" ? "advanced" : "basic",
    cefrLabel: String(raw?.cefrLabel || "A1"),
    categorySlug: normalizeVocabCategorySlug(raw?.categorySlug) === "all" ||
      normalizeVocabCategorySlug(raw?.categorySlug) === "started"
      ? "basic-communication-people"
      : (normalizeVocabCategorySlug(raw?.categorySlug) as VocabCategorySlug),
    orderIndex: typeof raw?.orderIndex === "number" ? raw.orderIndex : 0,
    ...(typeof raw?.learnedCount === "number" ? { learnedCount: raw.learnedCount } : {}),
  };
}

function createVocabAbortError(): Error {
  const err = new Error("Aborted");
  err.name = "AbortError";
  return err;
}

const activeVocabControllers = new Set<AbortController>();

interface InFlightVocabTask<T> {
  controller: AbortController;
  waiters: number;
  promise: Promise<T>;
}

const inFlightVocabTasks = new Map<string, InFlightVocabTask<any>>();

async function runCoalescedTimedVocabRequest<T>(
  flightKey: string,
  externalSignal: AbortSignal | undefined,
  forceRefresh: boolean,
  run: (signal: AbortSignal) => Promise<T>
): Promise<T> {
  if (externalSignal?.aborted) {
    throw createVocabAbortError();
  }

  let entry = !forceRefresh ? inFlightVocabTasks.get(flightKey) : undefined;
  if (!entry) {
    const controller = new AbortController();
    activeVocabControllers.add(controller);

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        controller.abort();
        reject(new Error("Kết nối tải danh mục từ vựng quá hạn. Vui lòng thử lại."));
      }, VOCAB_FETCH_TIMEOUT_MS);
      if (typeof (timeoutId as { unref?: () => void }).unref === "function") {
        (timeoutId as { unref: () => void }).unref();
      }
    });

    const createdEntry: InFlightVocabTask<T> = {
      controller,
      waiters: 0,
      promise: Promise.race([run(controller.signal), timeoutPromise]).finally(() => {
        if (timeoutId !== undefined) clearTimeout(timeoutId);
        activeVocabControllers.delete(controller);
        if (inFlightVocabTasks.get(flightKey) === createdEntry) {
          inFlightVocabTasks.delete(flightKey);
        }
      }),
    };

    if (!forceRefresh) {
      inFlightVocabTasks.set(flightKey, createdEntry);
    }
    entry = createdEntry;
  }

  entry.waiters += 1;

  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const onExternalAbort = () => {
      if (settled) return;
      settled = true;
      entry!.waiters = Math.max(0, entry!.waiters - 1);
      if (entry!.waiters === 0) {
        entry!.controller.abort();
        if (inFlightVocabTasks.get(flightKey) === entry) {
          inFlightVocabTasks.delete(flightKey);
        }
      }
      reject(createVocabAbortError());
    };

    if (externalSignal) {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }

    entry!.promise.then(
      (value) => {
        if (externalSignal) {
          externalSignal.removeEventListener("abort", onExternalAbort);
        }
        if (!settled) {
          settled = true;
          resolve(value);
        }
      },
      (err) => {
        if (externalSignal) {
          externalSignal.removeEventListener("abort", onExternalAbort);
        }
        if (!settled) {
          settled = true;
          reject(err);
        }
      }
    );
  });
}

function isValidVocabCategoryEntry(val: unknown): val is CachedVocabularyEntry<VocabCategorySummaryResult> {
  if (!val || typeof val !== "object" || Array.isArray(val)) return false;
  const entry = val as Record<string, unknown>;
  if (typeof entry.timestamp !== "number" || entry.version !== VOCAB_CATALOG_CACHE_VERSION) {
    return false;
  }
  const data = entry.data as Record<string, unknown> | undefined;
  return Boolean(data && typeof data === "object" && Array.isArray(data.categories));
}

function isValidVocabPageEntry(val: unknown): val is CachedVocabularyEntry<VocabCategoryPageResult> {
  if (!val || typeof val !== "object" || Array.isArray(val)) return false;
  const entry = val as Record<string, unknown>;
  if (typeof entry.timestamp !== "number" || entry.version !== VOCAB_CATALOG_CACHE_VERSION) {
    return false;
  }
  const data = entry.data as Record<string, unknown> | undefined;
  return Boolean(
    data &&
      typeof data === "object" &&
      Array.isArray(data.themes) &&
      typeof data.total === "number"
  );
}

function sanitizeHydratedCategories(
  rawMap: Record<string, unknown> | null
): Record<string, CachedVocabularyEntry<VocabCategorySummaryResult>> {
  if (!rawMap) return {};
  const next: Record<string, CachedVocabularyEntry<VocabCategorySummaryResult>> = {};
  for (const [key, entry] of Object.entries(rawMap)) {
    if (key.startsWith(`${VOCAB_CATALOG_CACHE_VERSION}__`) && isValidVocabCategoryEntry(entry)) {
      next[key] = entry;
    }
  }
  return next;
}

function sanitizeHydratedCategoryPages(
  rawMap: Record<string, unknown> | null
): Record<string, CachedVocabularyEntry<VocabCategoryPageResult>> {
  if (!rawMap) return {};
  const next: Record<string, CachedVocabularyEntry<VocabCategoryPageResult>> = {};
  for (const [key, entry] of Object.entries(rawMap)) {
    if (key.startsWith(`${VOCAB_CATALOG_CACHE_VERSION}__`) && isValidVocabPageEntry(entry)) {
      next[key] = {
        ...entry,
        data: {
          ...entry.data,
          themes: entry.data.themes.map(pickVocabThemeCatalogCard),
          ...(typeof entry.data.hasMore === "boolean" ? { hasMore: entry.data.hasMore } : {}),
        },
      };
    }
  }
  return trimSessionSwrMap(next, 96);
}

export interface VocabularyCatalogFilters {
  levelMode: "basic" | "advanced";
  hubFilterTab: "all" | "basic" | "advanced" | "started";
  selectedCategory: VocabCategorySlug | "all" | "started";
  searchQuery: string;
  displayedCount: number;
  viewMode: "flashcard" | "list" | "quiz" | "ai";
}

export const DEFAULT_VOCABULARY_FILTERS: VocabularyCatalogFilters = {
  levelMode: "basic",
  hubFilterTab: "all",
  selectedCategory: "all",
  searchQuery: "",
  displayedCount: 16,
  viewMode: "flashcard",
};

export interface ReviewCatalogFilters {
  selectedDateStr: string | null;
  currentMonthYear: { year: number; month: number } | null;
  searchTerm: string;
  selectedPos: string;
  selectedProficiency: string;
  selectedBookmark: string;
  expandedWordId: string | null;
}

export const DEFAULT_REVIEW_FILTERS: ReviewCatalogFilters = {
  selectedDateStr: null,
  currentMonthYear: null,
  searchTerm: "",
  selectedPos: "all",
  selectedProficiency: "all",
  selectedBookmark: "all",
  expandedWordId: null,
};

export type MyVocabTabFilter = "all" | "due" | "learning" | "mastered" | "favorite";

export interface MyVocabCatalogFilters {
  filterTab: MyVocabTabFilter;
  searchQuery: string;
}

export const DEFAULT_MYVOCAB_FILTERS: MyVocabCatalogFilters = {
  filterTab: "all",
  searchQuery: "",
};

export interface ThemeFlashcardSession {
  currentIndex: number;
  isWordMasked: boolean;
  autoPlayAudio: boolean;
  bookmarkedIds: string[];
}

export interface ThemeQuizSession {
  quizIndex: number;
  quizScore: number;
  selectedAnswer: number | null;
  isQuizSubmitted: boolean;
  quizFinished: boolean;
}

export interface ThemeAiCoachSession {
  aiQuestion: string;
  aiResponse: string | null;
}

interface VocabularyCatalogStoreState {
  hasClientHydrated: boolean;
  requestEpoch: number;

  // 5-Category Catalog SWR Caches (persisted safely to sessionStorage post-hydration)
  categoriesByKey: Record<string, CachedVocabularyEntry<VocabCategorySummaryResult>>;
  categoryThemesCache: Record<string, CachedVocabularyEntry<VocabCategoryPageResult>>;

  // Theme Catalog Cache
  basicThemes: ClientTheme[];
  advancedThemes: ClientTheme[];
  themesTimestamp: number;
  isThemesLoading: boolean;

  // Words Cache per Theme (e.g. themeWordsCache["t_basic_family_relatives"])
  themeWordsCache: Record<string, CachedVocabularyEntry<any[]>>;
  isLoadingWords: boolean;

  // Preserved Filter & UI States
  filters: VocabularyCatalogFilters;

  // Preserved Per-Theme Learning Sessions & Modes
  themeViewModes: Record<string, "flashcard" | "list" | "quiz" | "ai">;
  themeFlashcardSessions: Record<string, ThemeFlashcardSession>;
  themeQuizSessions: Record<string, ThemeQuizSession>;
  themeAiCoachSessions: Record<string, ThemeAiCoachSession>;

  setThemeViewMode: (themeId: string, mode: "flashcard" | "list" | "quiz" | "ai") => void;
  setThemeFlashcardSession: (themeId: string, session: Partial<ThemeFlashcardSession>) => void;
  setThemeQuizSession: (themeId: string, session: Partial<ThemeQuizSession>) => void;
  resetThemeQuizSession: (themeId: string) => void;
  setThemeAiCoachSession: (themeId: string, session: Partial<ThemeAiCoachSession>) => void;

  // Preserved Review Filters & UI States
  reviewFilters: ReviewCatalogFilters;
  setReviewFilter: (filter: Partial<ReviewCatalogFilters>) => void;
  resetReviewFilters: () => void;

  // Preserved MyVocab Filters & UI States
  myVocabFilters: MyVocabCatalogFilters;
  setMyVocabFilter: (filter: Partial<MyVocabCatalogFilters>) => void;
  resetMyVocabFilters: () => void;

  // Session Hydration & Pure Cache Readers
  hydrateVocabularySessionCaches: () => void;
  markClientHydrated: () => void;
  getCachedCategoriesSnapshot: (
    level?: string,
    tab?: PracticeMacroTab | string,
    userId?: string | null
  ) => { data: VocabCategorySummaryResult; timestamp: number; isStale: boolean; isFresh: boolean } | null;
  getCachedCategoryThemesSnapshot: (
    params: VocabCategoryThemeQueryParams
  ) => { data: VocabCategoryPageResult; timestamp: number; isStale: boolean; isFresh: boolean } | null;
  getCachedCategoryThemesSequenceSnapshot: (
    params: Omit<VocabCategoryThemeQueryParams, "page">
  ) => {
    themes: VocabThemeCatalogItem[];
    total: number;
    loadedPage: number;
    hasMore: boolean;
    isStale: boolean;
    isFresh: boolean;
  } | null;

  // SWR Actions
  fetchVocabCategories: (options?: {
    level?: "all" | "basic" | "advanced" | "started" | string;
    tab?: PracticeMacroTab | string;
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<VocabCategorySummaryResult>;
  fetchCategoryThemes: (
    params: VocabCategoryThemeQueryParams,
    options?: { forceRefresh?: boolean; signal?: AbortSignal }
  ) => Promise<VocabCategoryPageResult>;
  fetchThemeVocabs: (
    themeId: string,
    options?: { forceRefresh?: boolean }
  ) => Promise<any[]>;
  fetchThemeDetail: (themeId: string) => ClientTheme | null;

  // Filter Setters
  setLevelMode: (mode: "basic" | "advanced") => void;
  setHubFilterTab: (tab: "all" | "basic" | "advanced" | "started") => void;
  setSelectedCategory: (cat: VocabCategorySlug | "all" | "started") => void;
  setSearchQuery: (query: string) => void;
  setDisplayedCount: (count: number | ((prev: number) => number)) => void;
  setViewMode: (mode: "flashcard" | "list" | "quiz" | "ai") => void;
  resetFilters: () => void;

  // Cache Invalidation & User Isolation
  markVocabularyCachesStale: (themeId?: string) => void;
  invalidateCache: (scope?: "all" | "themes" | "words" | "categories") => void;
  resetUserSessions: () => void;
}

const INITIAL_BASIC_THEMES: ClientTheme[] = BASIC_VOCABULARARY_FALLBACK();

function BASIC_VOCABULARARY_FALLBACK(): ClientTheme[] {
  return BASIC_VOCABULARY_THEMES.map((t) => ({
    id: t.id,
    name: t.name,
    nameEn: t.nameEn,
    icon: t.icon,
    totalVocabs: t.totalVocabs || 20,
    difficulty: t.difficulty,
    color: (t as any).color || "#0059bb",
    description: (t as any).description,
  }));
}

const INITIAL_ADVANCED_THEMES: ClientTheme[] = ADVANCED_VOCABULARY_THEMES.map((t) => ({
  id: t.id,
  name: t.name,
  nameEn: t.nameEn,
  icon: t.icon,
  totalVocabs: t.totalVocabs || 35,
  difficulty: t.difficulty,
  color: (t as any).color || "#0059bb",
  description: (t as any).description,
}));

/** Lazy-load full word arrays ONLY when entering Flashcard/Quiz study fallback */
async function loadLocalWordsForTheme(canonicalId: string): Promise<any[]> {
  const [{ BASIC_VOCABULARIES }, { ADVANCED_VOCABULARIES }] = await Promise.all([
    import("@/features/vocabulary/data/basicVocabularies"),
    import("@/features/vocabulary/data/advancedVocabularies"),
  ]);
  const basicList = BASIC_VOCABULARIES.filter((v) => v.themeId === canonicalId);
  return basicList.length > 0
    ? basicList
    : ADVANCED_VOCABULARIES.filter((v) => v.themeId === canonicalId);
}

const syncedDbThemes = new Set<string>();
let didHydrateVocabSession = false;

export const useVocabularyCatalogStore = create<VocabularyCatalogStoreState>((set, get) => ({
  hasClientHydrated: false,
  requestEpoch: 0,
  categoriesByKey: {},
  categoryThemesCache: {},

  // Lightweight theme metadata available at 0ms without hydrating word arrays into catalog Hub
  basicThemes: INITIAL_BASIC_THEMES,
  advancedThemes: INITIAL_ADVANCED_THEMES,
  themesTimestamp: Date.now(),
  isThemesLoading: false,

  themeWordsCache: {},
  isLoadingWords: false,

  filters: { ...DEFAULT_VOCABULARY_FILTERS },

  hydrateVocabularySessionCaches: () => {
    if (typeof window === "undefined") return;
    if (didHydrateVocabSession && get().hasClientHydrated) return;
    didHydrateVocabSession = true;

    const rawCats = readSessionSwr<Record<string, unknown>>(VOCAB_CATEGORIES_SESSION_KEY);
    const rawPages = readSessionSwr<Record<string, unknown>>(VOCAB_CATEGORY_PAGES_SESSION_KEY);
    const nextCats = sanitizeHydratedCategories(rawCats);
    const nextPages = sanitizeHydratedCategoryPages(rawPages);

    if (Object.keys(nextCats).length > 0 || Object.keys(nextPages).length > 0) {
      set((state) => ({
        categoriesByKey: { ...nextCats, ...state.categoriesByKey },
        categoryThemesCache: trimSessionSwrMap({ ...nextPages, ...state.categoryThemesCache }, 96),
      }));
    }
  },

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  getCachedCategoriesSnapshot: (level = "all", tab = "vocab", userId = null) => {
    const effectiveUserId = getEffectiveVocabUserScope(userId);
    const key = buildVocabCategoriesSwrKey(level, tab, effectiveUserId);
    const entry = get().categoriesByKey[key];
    if (!entry || entry.userId !== effectiveUserId || !Array.isArray(entry.data?.categories)) {
      return null;
    }
    const isStale = isVocabularyEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale,
      isFresh: !isStale,
    };
  },

  getCachedCategoryThemesSnapshot: (params) => {
    const effectiveUserId = getEffectiveVocabUserScope(params.userId);
    const key = buildVocabCategoryPageCacheKey({ ...params, userId: effectiveUserId });
    const entry = get().categoryThemesCache[key];
    if (!entry || entry.userId !== effectiveUserId || !Array.isArray(entry.data?.themes)) {
      return null;
    }
    const isStale = isVocabularyEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale,
      isFresh: !isStale,
    };
  },

  getCachedCategoryThemesSequenceSnapshot: (params) => {
    const effectiveUserId = getEffectiveVocabUserScope(params.userId);
    const limit = params.limit && params.limit > 0 ? params.limit : 15;
    const chain = resolveCachedMultiPageChain<VocabThemeCatalogItem, VocabCategoryPageResult>({
      cacheMap: get().categoryThemesCache,
      expectedUserId: effectiveUserId,
      buildKeyForPage: (page) =>
        buildVocabCategoryPageCacheKey({ ...params, page, limit, userId: effectiveUserId }),
      extractItems: (data) => data.themes,
      extractTotal: (data) => data.total,
      extractHasMore: (data, accumulatedCount, total) =>
        typeof data.hasMore === "boolean" ? data.hasMore : accumulatedCount < total,
      isStale: (ts) => isVocabularyEntryStale(ts),
    });
    if (!chain) return null;
    return {
      themes: chain.items,
      total: chain.total,
      loadedPage: chain.loadedPage,
      hasMore: chain.hasMore,
      isStale: chain.isStale,
      isFresh: chain.isFresh,
    };
  },

  fetchVocabCategories: async (options = {}) => {
    get().hydrateVocabularySessionCaches();
    const {
      level = "all",
      tab = "vocab",
      userId = null,
      forceRefresh = false,
      signal: externalSignal,
    } = options;
    if (externalSignal?.aborted) {
      throw createVocabAbortError();
    }

    const effectiveUserId = getEffectiveVocabUserScope(userId);
    const cacheKey = buildVocabCategoriesSwrKey(level, tab, effectiveUserId);
    const cached = get().categoriesByKey[cacheKey];

    if (
      cached &&
      cached.userId === effectiveUserId &&
      cached.data?.categories?.length > 0 &&
      !isVocabularyEntryStale(cached.timestamp) &&
      !forceRefresh
    ) {
      return cached.data;
    }

    const startEpoch = get().requestEpoch;
    const flightKey = `cats:${startEpoch}:${cacheKey}`;

    return runCoalescedTimedVocabRequest(flightKey, externalSignal, forceRefresh, async (signal) => {
      const qs = new URLSearchParams();
      if (level) qs.set("level", String(level));
      if (tab) qs.set("tab", String(tab));
      const res = await fetch(`/api/vocabulary/categories?${qs.toString()}`, {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createVocabAbortError();
      }
      if (!res.ok) {
        throw new Error(`Vocabulary categories API returned status ${res.status}`);
      }
      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createVocabAbortError();
      }
      if (!json?.success || !Array.isArray(json.categories)) {
        throw new Error(json?.error || "Invalid vocabulary categories payload");
      }

      const sortedCategories: VocabCategorySummary[] = [...json.categories].sort(
        (a: VocabCategorySummary, b: VocabCategorySummary) => {
          const oa = typeof a.orderIndex === "number" ? a.orderIndex : VOCAB_CATEGORY_ORDER.indexOf(a.slug);
          const ob = typeof b.orderIndex === "number" ? b.orderIndex : VOCAB_CATEGORY_ORDER.indexOf(b.slug);
          return oa - ob;
        }
      );

      const summary: VocabCategorySummaryResult = {
        categories: sortedCategories,
        totalThemes:
          typeof json.totalThemes === "number"
            ? json.totalThemes
            : sortedCategories.reduce((acc, c) => acc + (c.themesCount || 0), 0),
        startedThemesCount: typeof json.startedThemesCount === "number" ? json.startedThemesCount : 0,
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
              version: VOCAB_CATALOG_CACHE_VERSION,
            },
          },
          24
        );
        writeSessionSwr(VOCAB_CATEGORIES_SESSION_KEY, nextCategories);
        return { categoriesByKey: nextCategories };
      });

      return summary;
    });
  },

  fetchCategoryThemes: async (params, options = {}) => {
    get().hydrateVocabularySessionCaches();
    const { forceRefresh = false, signal: externalSignal } = options;
    if (externalSignal?.aborted) {
      throw createVocabAbortError();
    }

    const effectiveUserId = getEffectiveVocabUserScope(params.userId);
    const cacheKey = buildVocabCategoryPageCacheKey({ ...params, userId: effectiveUserId });
    const cached = get().categoryThemesCache[cacheKey];

    if (
      cached &&
      cached.userId === effectiveUserId &&
      !isVocabularyEntryStale(cached.timestamp) &&
      !forceRefresh
    ) {
      return cached.data;
    }

    const startEpoch = get().requestEpoch;
    const flightKey = `themes:${startEpoch}:${cacheKey}`;

    return runCoalescedTimedVocabRequest(flightKey, externalSignal, forceRefresh, async (signal) => {
      const qs = new URLSearchParams();
      qs.set("category", String(normalizeVocabCategorySlug(params.category)));
      if (params.level) qs.set("level", String(params.level));
      if (params.tab) qs.set("tab", String(params.tab));
      if (params.search && params.search.trim()) qs.set("search", params.search.trim());
      if (params.sort) qs.set("sort", String(params.sort));
      if (params.page && params.page > 0) qs.set("page", String(params.page));
      if (params.limit && params.limit > 0) qs.set("limit", String(params.limit));

      const res = await fetch(`/api/vocabulary/themes?${qs.toString()}`, {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createVocabAbortError();
      }
      if (!res.ok) {
        throw new Error(`Vocabulary themes API returned status ${res.status}`);
      }
      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createVocabAbortError();
      }
      const rawThemes = Array.isArray(json?.themes)
        ? json.themes
        : Array.isArray(json?.data)
        ? json.data
        : null;
      if (!json?.success || !rawThemes) {
        throw new Error(json?.error || "Invalid vocabulary themes payload");
      }

      const themes = rawThemes.map(pickVocabThemeCatalogCard);
      const total =
        typeof json.total === "number"
          ? json.total
          : typeof json.pagination?.total === "number"
          ? json.pagination.total
          : themes.length;
      const limit = params.limit && params.limit > 0 ? params.limit : 15;
      const page = params.page && params.page > 0 ? params.page : 1;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const skip = (page - 1) * limit;
      const hasMore =
        typeof json.hasMore === "boolean"
          ? json.hasMore
          : themes.length > 0 && skip + themes.length < total;
      const payload: VocabCategoryPageResult = { themes, total, totalPages, hasMore };

      const now = Date.now();
      set((state) => {
        if (startEpoch !== state.requestEpoch || signal.aborted) return {};
        const nextPages = trimSessionSwrMap(
          {
            ...state.categoryThemesCache,
            [cacheKey]: {
              data: payload,
              timestamp: now,
              userId: effectiveUserId,
              version: VOCAB_CATALOG_CACHE_VERSION,
            },
          },
          96
        );
        writeSessionSwr(VOCAB_CATEGORY_PAGES_SESSION_KEY, nextPages);
        return { categoryThemesCache: nextPages };
      });

      return payload;
    });
  },

  /**
   * SWR Theme Vocabulary Words Fetch:
   * 1. Returns cached words instantly (0ms)
   * 2. Revalidates once per session (and whenever stale > 5 min or forceRefresh) so Admin DB entries appear
   * 3. Falls back gracefully to local verified vocabulary bank
   */
  fetchThemeVocabs: async (themeId: string, options = {}) => {
    if (!themeId) return [];
    const { forceRefresh = false } = options;

    const rawId = String(themeId).trim();
    const num = parseInt(rawId, 10);

    // Resolve numeric alias (e.g. "1" -> first basic theme)
    let canonicalId = rawId;
    if (!isNaN(num) && num >= 1 && num <= INITIAL_BASIC_THEMES.length) {
      canonicalId = INITIAL_BASIC_THEMES[num - 1].id;
    }

    const { themeWordsCache } = get();
    const cachedEntry = themeWordsCache[rawId] || themeWordsCache[canonicalId];
    const hasCache = Boolean(cachedEntry && cachedEntry.data && cachedEntry.data.length > 0);
    const stale = cachedEntry ? isVocabularyEntryStale(cachedEntry.timestamp) : true;
    const needsDbSync = !syncedDbThemes.has(canonicalId);

    // Cache hit (already synced from DB within TTL): 0ms instant return
    if (hasCache && !stale && !needsDbSync && !forceRefresh) {
      return cachedEntry.data;
    }

    const startEpoch = get().requestEpoch;

    // Background revalidate when cache is present but not yet DB-synced or stale
    if (hasCache && (stale || needsDbSync) && !forceRefresh) {
      syncedDbThemes.add(canonicalId);
      if (typeof window !== "undefined") {
        fetch(`/api/vocabulary?themeId=${encodeURIComponent(canonicalId)}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((res) => {
            if (startEpoch !== get().requestEpoch) return;
            if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
              const now = Date.now();
              set((state) => ({
                themeWordsCache: {
                  ...state.themeWordsCache,
                  [canonicalId]: { data: res.data, timestamp: now },
                  [rawId]: { data: res.data, timestamp: now },
                },
              }));
            }
          })
          .catch((err) => {
            console.warn("[VocabularyCatalogStore] Background words revalidate notice:", err);
          });
      }
      return cachedEntry.data;
    }

    // Initial fetch / forced refresh
    try {
      if (typeof window !== "undefined") {
        const res = await fetch(`/api/vocabulary?themeId=${encodeURIComponent(canonicalId)}`);
        if (res.ok) {
          const json = await res.json();
          if (startEpoch !== get().requestEpoch) {
            return await loadLocalWordsForTheme(canonicalId);
          }
          if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
            const now = Date.now();
            set((state) => ({
              themeWordsCache: {
                ...state.themeWordsCache,
                [canonicalId]: { data: json.data, timestamp: now },
                [rawId]: { data: json.data, timestamp: now },
              },
            }));
            return json.data;
          }
        }
      }
    } catch (err) {
      console.warn("[VocabularyCatalogStore] Words fetch fallback:", err);
    }

    // Lazy fallback to local verified bank (only imported when needed)
    const localWords = await loadLocalWordsForTheme(canonicalId);
    if (localWords.length > 0) {
      const now = Date.now();
      set((state) => ({
        themeWordsCache: {
          ...state.themeWordsCache,
          [canonicalId]: { data: localWords, timestamp: now },
          [rawId]: { data: localWords, timestamp: now },
        },
      }));
      return localWords;
    }

    return [];
  },

  /**
   * Synchronous Theme Detail Resolution:
   * Resolves canonical ID, numeric index alias, or fallback metadata.
   */
  fetchThemeDetail: (themeId: string) => {
    if (!themeId) return null;
    const rawId = String(themeId).trim();
    const num = parseInt(rawId, 10);

    if (!isNaN(num) && num >= 1 && num <= INITIAL_BASIC_THEMES.length) {
      return INITIAL_BASIC_THEMES[num - 1];
    }

    const { basicThemes, advancedThemes } = get();
    const basicFound = basicThemes.find((t) => t.id === rawId);
    if (basicFound) return basicFound;

    const advFound = advancedThemes.find((t) => t.id === rawId);
    if (advFound) return advFound;

    return null;
  },

  // Filter Setters
  setLevelMode: (mode) =>
    set((state) => ({
      filters: { ...state.filters, levelMode: mode, displayedCount: 16, searchQuery: "" },
    })),

  setHubFilterTab: (tab) =>
    set((state) => ({
      filters: { ...state.filters, hubFilterTab: tab },
    })),

  setSelectedCategory: (cat) =>
    set((state) => ({
      filters: { ...state.filters, selectedCategory: cat },
    })),

  setSearchQuery: (query) =>
    set((state) => ({ filters: { ...state.filters, searchQuery: query } })),

  setDisplayedCount: (countOrUpdater) =>
    set((state) => ({
      filters: {
        ...state.filters,
        displayedCount:
          typeof countOrUpdater === "function"
            ? countOrUpdater(state.filters.displayedCount)
            : countOrUpdater,
      },
    })),

  setViewMode: (mode) =>
    set((state) => ({ filters: { ...state.filters, viewMode: mode } })),

  resetFilters: () =>
    set({
      filters: { ...DEFAULT_VOCABULARY_FILTERS },
    }),

  // Preserved Per-Theme Learning Sessions & Modes
  themeViewModes: {},
  themeFlashcardSessions: {},
  themeQuizSessions: {},
  themeAiCoachSessions: {},

  setThemeViewMode: (themeId, mode) =>
    set((state) => ({
      themeViewModes: { ...state.themeViewModes, [themeId]: mode },
      filters: { ...state.filters, viewMode: mode },
    })),

  setThemeFlashcardSession: (themeId, session) =>
    set((state) => ({
      themeFlashcardSessions: {
        ...state.themeFlashcardSessions,
        [themeId]: {
          ...(state.themeFlashcardSessions[themeId] || {
            currentIndex: 0,
            isWordMasked: false,
            autoPlayAudio: false,
            bookmarkedIds: [],
          }),
          ...session,
        },
      },
    })),

  setThemeQuizSession: (themeId, session) =>
    set((state) => ({
      themeQuizSessions: {
        ...state.themeQuizSessions,
        [themeId]: {
          ...(state.themeQuizSessions[themeId] || {
            quizIndex: 0,
            quizScore: 0,
            selectedAnswer: null,
            isQuizSubmitted: false,
            quizFinished: false,
          }),
          ...session,
        },
      },
    })),

  resetThemeQuizSession: (themeId) =>
    set((state) => ({
      themeQuizSessions: {
        ...state.themeQuizSessions,
        [themeId]: {
          quizIndex: 0,
          quizScore: 0,
          selectedAnswer: null,
          isQuizSubmitted: false,
          quizFinished: false,
        },
      },
    })),

  setThemeAiCoachSession: (themeId, session) =>
    set((state) => ({
      themeAiCoachSessions: {
        ...state.themeAiCoachSessions,
        [themeId]: {
          ...(state.themeAiCoachSessions[themeId] || {
            aiQuestion: "",
            aiResponse: null,
          }),
          ...session,
        },
      },
    })),

  // Preserved Review Filters & UI States
  reviewFilters: { ...DEFAULT_REVIEW_FILTERS },

  setReviewFilter: (filter) =>
    set((state) => ({
      reviewFilters: { ...state.reviewFilters, ...filter },
    })),

  resetReviewFilters: () =>
    set({
      reviewFilters: { ...DEFAULT_REVIEW_FILTERS },
    }),

  // Preserved MyVocab Filters & UI States
  myVocabFilters: { ...DEFAULT_MYVOCAB_FILTERS },

  setMyVocabFilter: (filter) =>
    set((state) => ({
      myVocabFilters: { ...state.myVocabFilters, ...filter },
    })),

  resetMyVocabFilters: () =>
    set({
      myVocabFilters: { ...DEFAULT_MYVOCAB_FILTERS },
    }),

  markVocabularyCachesStale: (_themeId?: string) => {
    void _themeId;
    set((state) => {
      const nextCats: Record<string, CachedVocabularyEntry<VocabCategorySummaryResult>> = {};
      for (const [k, entry] of Object.entries(state.categoriesByKey)) {
        nextCats[k] = { ...entry, timestamp: 0 };
      }

      const nextPages: Record<string, CachedVocabularyEntry<VocabCategoryPageResult>> = {};
      for (const [k, entry] of Object.entries(state.categoryThemesCache)) {
        if (k.includes("__cat:started") || k.includes("__lvl:started")) {
          continue;
        }
        nextPages[k] = { ...entry, timestamp: 0 };
      }

      writeSessionSwr(VOCAB_CATEGORIES_SESSION_KEY, nextCats);
      writeSessionSwr(VOCAB_CATEGORY_PAGES_SESSION_KEY, nextPages);

      return {
        categoriesByKey: nextCats,
        categoryThemesCache: nextPages,
      };
    });
  },

  // Cache Invalidation
  invalidateCache: (scope = "all") => {
    if (scope === "all" || scope === "categories" || scope === "themes") {
      for (const controller of Array.from(activeVocabControllers)) {
        try {
          controller.abort();
        } catch {}
      }
      activeVocabControllers.clear();
      inFlightVocabTasks.clear();
      syncedDbThemes.clear();
      didHydrateVocabSession = false;
      removeSessionSwr(VOCAB_CATEGORIES_SESSION_KEY);
      removeSessionSwr(VOCAB_CATEGORY_PAGES_SESSION_KEY);
    }

    set((state) => {
      if (scope === "themes") {
        return {
          requestEpoch: state.requestEpoch + 1,
          themesTimestamp: 0,
          categoryThemesCache: {},
        };
      }
      if (scope === "categories") {
        return {
          requestEpoch: state.requestEpoch + 1,
          categoriesByKey: {},
          categoryThemesCache: {},
        };
      }
      if (scope === "words") {
        return { themeWordsCache: {} };
      }
      return {
        requestEpoch: state.requestEpoch + 1,
        categoriesByKey: {},
        categoryThemesCache: {},
        themesTimestamp: 0,
        themeWordsCache: {},
      };
    });
  },

  resetUserSessions: () =>
    set({
      filters: { ...DEFAULT_VOCABULARY_FILTERS },
      themeViewModes: {},
      themeFlashcardSessions: {},
      themeQuizSessions: {},
      themeAiCoachSessions: {},
      reviewFilters: { ...DEFAULT_REVIEW_FILTERS },
      myVocabFilters: { ...DEFAULT_MYVOCAB_FILTERS },
    }),
}));

registerSessionStoreHooks("vocabularyCatalogStore", {
  onPurgeSession: () => {
    const store = useVocabularyCatalogStore.getState();
    store.invalidateCache("all");
    store.resetUserSessions();
  },
  onAccountChanged: ({ isSameAccount, isSameRealAccountF5 }) => {
    const store = useVocabularyCatalogStore.getState();
    if (!isSameAccount && !isSameRealAccountF5) {
      store.invalidateCache("all");
    }
    if (!isSameAccount) {
      store.resetUserSessions();
    }
  },
  onMarkVocabCachesStale: () => {
    useVocabularyCatalogStore.getState().markVocabularyCachesStale();
  },
});
