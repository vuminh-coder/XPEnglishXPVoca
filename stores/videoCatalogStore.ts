import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import {
  CURATED_VIDEO_CATEGORIES,
  findVideoLessonByKey,
  getCuratedCategoriesForMode,
  getCuratedLessonsForMode,
} from "@/features/listening/data/curatedVideoCatalog";
import type { ClientVideoQuizData } from "@/features/listening/data/types";
import { isAuthenticatedUserId, isSameLessonId } from "@/features/listening/utils/lessonIdHelper";
import {
  readSessionSwr,
  writeSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
} from "@/shared/lib/sessionSwrCache";

export const VIDEO_CATALOG_CACHE_VERSION = "v2";
export const DEFAULT_VIDEO_SECTION_LIMIT = 15;
export const VIDEO_CATEGORIES_SESSION_KEY = "xp_swr_video_categories_v1";
export const VIDEO_CATEGORY_PAGES_SESSION_KEY = "xp_swr_video_category_pages_v1";

const activeVideoControllers = new Set<AbortController>();

function registerVideoEpochController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeVideoControllers.add(controller);
  const onAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onAbort, { once: true });
    }
  }
  return {
    signal: controller.signal,
    cleanup: () => {
      activeVideoControllers.delete(controller);
      externalSignal?.removeEventListener("abort", onAbort);
    },
  };
}

function abortAllInFlightVideoRequests(): void {
  const list = Array.from(activeVideoControllers);
  activeVideoControllers.clear();
  for (const ctrl of list) {
    try {
      ctrl.abort();
    } catch {}
  }
}

/**
 * Strips heavy detail fields (`segments`, `transcript`, `quiz`, `questions`, `words`)
 * so only card-rendering fields live in SWR memory / sessionStorage.
 */
export function pickVideoCatalogCard(lesson: any): VideoCatalogLessonItem {
  if (!lesson || typeof lesson !== "object") return lesson;
  const totalSentences =
    typeof lesson.totalSentences === "number"
      ? lesson.totalSentences
      : Array.isArray(lesson.segments)
        ? lesson.segments.length
        : typeof lesson.segmentCount === "number"
          ? lesson.segmentCount
          : 0;

  return {
    id: lesson.id,
    slug: lesson.slug || lesson.id,
    title: lesson.title,
    description: lesson.description ?? null,
    externalId: lesson.externalId || "",
    thumbnailUrl: lesson.thumbnailUrl || "",
    durationSeconds: typeof lesson.durationSeconds === "number" ? lesson.durationSeconds : 0,
    durationFormatted: lesson.durationFormatted || "00:00",
    cefrLevel: lesson.cefrLevel || "B1",
    supportedTypes: lesson.supportedTypes || "BOTH",
    accent: lesson.accent ?? null,
    category: lesson.category
      ? {
          id: lesson.category.id,
          slug: lesson.category.slug,
          name: lesson.category.name,
          ...(typeof lesson.category.orderIndex === "number"
            ? { orderIndex: lesson.category.orderIndex }
            : {}),
        }
      : null,
    totalSentences,
    viewCount: typeof lesson.viewCount === "number" ? lesson.viewCount : 0,
    ...(lesson.hasFullData !== undefined ? { hasFullData: Boolean(lesson.hasFullData) } : {}),
    ...(lesson.userStatus ? { userStatus: lesson.userStatus } : {}),
    ...(typeof lesson.completedSentencesCount === "number"
      ? { completedSentencesCount: lesson.completedSentencesCount }
      : {}),
  };
}

export interface VideoCatalogCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  orderIndex?: number;
  lessonsCount?: number;
}

export interface VideoCatalogLessonItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  externalId: string;
  thumbnailUrl: string;
  durationSeconds: number;
  durationFormatted: string;
  cefrLevel: string;
  supportedTypes: string;
  accent: string | null;
  category: {
    id: string;
    slug: string;
    name: string;
    orderIndex?: number;
  } | null;
  totalSentences: number;
  viewCount: number;
  hasFullData?: boolean;
  userStatus?: string;
  completedSentencesCount?: number;
}

export type VideoCatalogMode = "all" | "dictation" | "shadowing";

export interface VideoCatalogFilters {
  selectedCategory: string;
  selectedLevel: string;
  searchQuery: string;
  sortBy: string;
  mode?: VideoCatalogMode;
  userId?: string;
  version?: string;
}

export interface CachedEntry<T> {
  data: T;
  timestamp: number;
}

export interface CategoryLessonsPageResult {
  lessons: VideoCatalogLessonItem[];
  total: number;
  hasMore?: boolean;
}

/** Default cache stale time: 5 minutes */
export const VIDEO_CATALOG_STALE_TIME_MS = 5 * 60 * 1000;

export function buildLessonQueryKey(filters: VideoCatalogFilters): string {
  const cat = filters.selectedCategory || "all";
  const lvl = filters.selectedLevel || "Tất cả";
  const q = (filters.searchQuery || "").trim().toLowerCase();
  const sort = filters.sortBy || "popular";
  let baseKey = `${cat}__${lvl}__${q}__${sort}`;
  if (filters.mode && filters.mode !== "all") {
    baseKey = `${baseKey}__${filters.mode}`;
  }
  if (filters.userId !== undefined || filters.version !== undefined) {
    const effectiveUserId = isAuthenticatedUserId(filters.userId)
      ? String(filters.userId).trim()
      : null;
    const ver = filters.version || VIDEO_CATALOG_CACHE_VERSION;
    return `${ver}__${effectiveUserId || "guest"}__${baseKey}`;
  }
  return baseKey;
}

export function buildVideoCategoriesKey(
  mode: VideoCatalogMode = "all",
  userId?: string | null
): string {
  const effectiveUserId = isAuthenticatedUserId(userId) ? String(userId).trim() : null;
  return `${VIDEO_CATALOG_CACHE_VERSION}__${effectiveUserId || "guest"}__video:${mode}`;
}

export function buildCategoryLessonQueryKey(
  filters: VideoCatalogFilters & { limit?: number; page?: number; userId?: string }
): string {
  const cat = filters.selectedCategory || "all";
  const lvl = filters.selectedLevel || "Tất cả";
  const q = (filters.searchQuery || "").trim().toLowerCase();
  const sort = filters.sortBy || "popular";
  const mode = filters.mode || "all";
  const page = filters.page && filters.page > 0 ? filters.page : 1;
  const limit =
    filters.limit && filters.limit > 0 ? filters.limit : DEFAULT_VIDEO_SECTION_LIMIT;
  const effectiveUserId = isAuthenticatedUserId(filters.userId)
    ? String(filters.userId).trim()
    : null;
  return `${VIDEO_CATALOG_CACHE_VERSION}__${effectiveUserId || "guest"}__video:${mode}__${cat}__${lvl}__${q}__${sort}__p=${page}__l=${limit}`;
}

function sanitizeHydratedVideoCategoriesMap(
  raw: Record<string, any> | null
): Record<
  string,
  CachedEntry<VideoCatalogCategory[]> & { userId?: string | null; version?: string }
> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<
    string,
    CachedEntry<VideoCatalogCategory[]> & { userId?: string | null; version?: string }
  > = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (
      entry &&
      typeof entry === "object" &&
      typeof entry.timestamp === "number" &&
      Number.isFinite(entry.timestamp) &&
      entry.version === VIDEO_CATALOG_CACHE_VERSION &&
      Array.isArray(entry.data)
    ) {
      clean[k] = entry;
    }
  }
  return clean;
}

function sanitizeHydratedVideoPagesMap(
  raw: Record<string, any> | null
): Record<
  string,
  CachedEntry<CategoryLessonsPageResult> & { userId?: string | null; version?: string }
> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<
    string,
    CachedEntry<CategoryLessonsPageResult> & { userId?: string | null; version?: string }
  > = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (
      entry &&
      typeof entry === "object" &&
      typeof entry.timestamp === "number" &&
      Number.isFinite(entry.timestamp) &&
      entry.version === VIDEO_CATALOG_CACHE_VERSION &&
      entry.data &&
      Array.isArray(entry.data.lessons)
    ) {
      clean[k] = {
        ...entry,
        data: {
          lessons: entry.data.lessons.map(pickVideoCatalogCard),
          total: typeof entry.data.total === "number" ? entry.data.total : entry.data.lessons.length,
          hasMore:
            typeof entry.data.hasMore === "boolean"
              ? entry.data.hasMore
              : entry.data.lessons.length <
                (typeof entry.data.total === "number" ? entry.data.total : entry.data.lessons.length),
        },
      };
    }
  }
  return clean;
}

export function isEntryStale(timestamp: number, maxAgeMs = VIDEO_CATALOG_STALE_TIME_MS): boolean {
  if (!timestamp) return true;
  return Date.now() - timestamp > maxAgeMs;
}

function createAbortError(): Error {
  const err = new Error("Request aborted");
  err.name = "AbortError";
  return err;
}

interface VideoCatalogStoreState {
  // Categories
  categories: VideoCatalogCategory[];
  categoriesByMode: Record<
    string,
    CachedEntry<VideoCatalogCategory[]> & { userId?: string | null; version?: string }
  >;
  categoriesTimestamp: number;
  isCategoriesLoading: boolean;
  categoriesError: string | null;

  // Lessons Cache by QueryKey
  lessonsCache: Record<string, CachedEntry<VideoCatalogLessonItem[]>>;
  categoryLessonsCache: Record<
    string,
    CachedEntry<CategoryLessonsPageResult> & { userId?: string | null; version?: string }
  >;
  requestEpoch: number;
  hasSessionHydrated: boolean;
  isLessonsLoading: boolean;
  lessonsError: string | null;

  // Lesson Detail & Quiz Cache by LessonId
  lessonDetailCache: Record<string, CachedEntry<any>>;
  quizCache: Record<string, CachedEntry<ClientVideoQuizData>>;

  // Preserved Filter States (Survives page navigation & unmount)
  filters: VideoCatalogFilters;
  scrollPosition: number;

  // SWR Data Fetching Actions
  hydrateVideoSessionCaches: () => void;
  getCachedCategoriesSnapshot: (
    mode?: VideoCatalogMode,
    userId?: string
  ) => { data: VideoCatalogCategory[]; isFresh: boolean; isStale: boolean } | null;
  getCachedCategoryLessonsSnapshot: (params: {
    category: string;
    tab?: VideoCatalogMode;
    level?: string;
    search?: string;
    sort?: string;
    limit?: number;
    page?: number;
    userId?: string;
  }) => { data: CategoryLessonsPageResult; isFresh: boolean; isStale: boolean } | null;
  getCachedCategoryLessonsSequenceSnapshot: (params: {
    category: string;
    tab?: VideoCatalogMode;
    level?: string;
    search?: string;
    sort?: string;
    limit?: number;
    userId?: string;
  }) => {
    lessons: VideoCatalogLessonItem[];
    total: number;
    hasMore: boolean;
    loadedPage: number;
    isFresh: boolean;
    isStale: boolean;
  } | null;
  markVideoCachesStale: (completedLessonId?: string, completedMode?: VideoCatalogMode) => void;
  fetchCategories: (options?: {
    forceRefresh?: boolean;
    mode?: VideoCatalogMode;
    userId?: string;
    signal?: AbortSignal;
  }) => Promise<VideoCatalogCategory[]>;
  fetchLessons: (
    overrideFilters?: Partial<VideoCatalogFilters>,
    options?: { forceRefresh?: boolean; signal?: AbortSignal }
  ) => Promise<VideoCatalogLessonItem[]>;
  fetchCategoryLessons: (
    params: {
      category: string;
      tab?: VideoCatalogMode;
      level?: string;
      search?: string;
      sort?: string;
      limit?: number;
      page?: number;
      userId?: string;
    },
    options?: { forceRefresh?: boolean; signal?: AbortSignal }
  ) => Promise<CategoryLessonsPageResult & { fromCache: boolean }>;
  fetchLessonDetail: (lessonId: string, options?: { forceRefresh?: boolean }) => Promise<any>;
  fetchQuiz: (lessonId: string, options?: { forceRefresh?: boolean }) => Promise<ClientVideoQuizData | null>;

  // Filter setters
  setFilter: <K extends keyof VideoCatalogFilters>(key: K, value: VideoCatalogFilters[K]) => void;
  setFilters: (newFilters: Partial<VideoCatalogFilters>) => void;
  setVideoCategory: (category: string) => void;
  setVideoLevel: (level: string) => void;
  setVideoSearchQuery: (query: string) => void;
  setVideoSortBy: (sort: string) => void;
  resetFilters: () => void;
  setScrollPosition: (pos: number) => void;

  // Cache Management
  getCurrentLessons: () => VideoCatalogLessonItem[];
  invalidateCache: (scope?: "all" | "categories" | "lessons" | "detail" | "quiz") => void;
}

const DEFAULT_FILTERS: VideoCatalogFilters = {
  selectedCategory: "all",
  selectedLevel: "Tất cả",
  searchQuery: "",
  sortBy: "popular",
};

function mapMockCategoryToStoreItem(c: (typeof CURATED_VIDEO_CATEGORIES)[number]): VideoCatalogCategory {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description || null,
    icon: c.icon || null,
    orderIndex: c.orderIndex,
    lessonsCount: c.lessonsCount || 0,
  };
}

function normalizeCategoriesWithOrder(items: VideoCatalogCategory[]): VideoCatalogCategory[] {
  return items
    .map((cat, idx) => ({
      ...cat,
      orderIndex: typeof cat.orderIndex === "number" ? cat.orderIndex : idx,
      lessonsCount:
        typeof cat.lessonsCount === "number"
          ? cat.lessonsCount
          : typeof (cat as VideoCatalogCategory & { lessonCount?: number }).lessonCount === "number"
            ? (cat as VideoCatalogCategory & { lessonCount?: number }).lessonCount
            : 0,
    }))
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
}

export const useVideoCatalogStore = create<VideoCatalogStoreState>((set, get) => ({
  // Categories initial state sorted strictly by orderIndex
  categories: CURATED_VIDEO_CATEGORIES.map(mapMockCategoryToStoreItem),
  categoriesByMode: {},
  categoriesTimestamp: 0,
  isCategoriesLoading: false,
  categoriesError: null,

  // Lessons Cache initial state
  lessonsCache: {},
  categoryLessonsCache: {},
  requestEpoch: 0,
  hasSessionHydrated: false,
  isLessonsLoading: false,
  lessonsError: null,

  // Detail & Quiz cache
  lessonDetailCache: {},
  quizCache: {},

  // Preserved filters
  filters: { ...DEFAULT_FILTERS },
  scrollPosition: 0,

  hydrateVideoSessionCaches: () => {
    if (typeof window === "undefined" || get().hasSessionHydrated) return;

    const storedCats = sanitizeHydratedVideoCategoriesMap(
      readSessionSwr<Record<string, any>>(VIDEO_CATEGORIES_SESSION_KEY)
    );
    const storedPages = sanitizeHydratedVideoPagesMap(
      readSessionSwr<Record<string, any>>(VIDEO_CATEGORY_PAGES_SESSION_KEY)
    );

    set((state) => ({
      hasSessionHydrated: true,
      categoriesByMode: {
        ...storedCats,
        ...state.categoriesByMode,
      },
      categoryLessonsCache: {
        ...storedPages,
        ...state.categoryLessonsCache,
      },
    }));
  },

  getCachedCategoriesSnapshot: (mode, userId) => {
    const state = get();
    let byMode = state.categoriesByMode;
    if (!state.hasSessionHydrated && typeof window !== "undefined") {
      const storedCats = sanitizeHydratedVideoCategoriesMap(
        readSessionSwr<Record<string, any>>(VIDEO_CATEGORIES_SESSION_KEY)
      );
      if (Object.keys(storedCats).length > 0) {
        byMode = { ...storedCats, ...byMode };
      }
    }

    const effectiveUserId = isAuthenticatedUserId(userId) ? String(userId).trim() : null;
    if (mode === "dictation" || mode === "shadowing") {
      const key = buildVideoCategoriesKey(mode, effectiveUserId);
      const entry = byMode?.[key];
      if (!entry || !Array.isArray(entry.data) || entry.data.length === 0) return null;
      const fresh = !isEntryStale(entry.timestamp);
      return { data: entry.data, isFresh: fresh, isStale: !fresh };
    }
    const { categories, categoriesTimestamp } = state;
    if (!categories || categories.length === 0 || !categoriesTimestamp) return null;
    const fresh = !isEntryStale(categoriesTimestamp);
    return { data: categories, isFresh: fresh, isStale: !fresh };
  },

  getCachedCategoryLessonsSnapshot: (params) => {
    const state = get();
    let pagesMap = state.categoryLessonsCache;
    if (!state.hasSessionHydrated && typeof window !== "undefined") {
      const storedPages = sanitizeHydratedVideoPagesMap(
        readSessionSwr<Record<string, any>>(VIDEO_CATEGORY_PAGES_SESSION_KEY)
      );
      if (Object.keys(storedPages).length > 0) {
        pagesMap = { ...storedPages, ...pagesMap };
      }
    }

    const effectiveUserId = isAuthenticatedUserId(params.userId)
      ? String(params.userId).trim()
      : null;
    const cacheKey = buildCategoryLessonQueryKey({
      selectedCategory: params.category,
      selectedLevel: params.level || "Tất cả",
      searchQuery: params.search || "",
      sortBy: params.sort || "popular",
      mode: params.tab || "all",
      limit: params.limit ?? DEFAULT_VIDEO_SECTION_LIMIT,
      page: params.page ?? 1,
      userId: effectiveUserId || undefined,
    });
    const cached = pagesMap[cacheKey];
    if (!cached || (cached.userId ?? null) !== effectiveUserId) return null;
    const fresh = !isEntryStale(cached.timestamp);
    return {
      data: cached.data,
      isFresh: fresh,
      isStale: !fresh,
    };
  },

  getCachedCategoryLessonsSequenceSnapshot: (params) => {
    const limit =
      params.limit && params.limit > 0 ? params.limit : DEFAULT_VIDEO_SECTION_LIMIT;
    const first = get().getCachedCategoryLessonsSnapshot({ ...params, page: 1, limit });
    if (!first) return null;

    const merged: VideoCatalogLessonItem[] = [];
    const seen = new Set<string>();
    for (const item of first.data.lessons) {
      const id = item?.id ? String(item.id) : "";
      if (id && !seen.has(id)) {
        seen.add(id);
        merged.push(item);
      }
    }

    let loadedPage = 1;
    let isStale = first.isStale;
    let total = first.data.total;
    let lastPageHasMore =
      typeof first.data.hasMore === "boolean"
        ? first.data.hasMore
        : merged.length < total;

    for (let nextPage = 2; nextPage <= 20; nextPage++) {
      if (merged.length >= total) {
        lastPageHasMore = false;
        break;
      }
      const nextSnap = get().getCachedCategoryLessonsSnapshot({
        ...params,
        page: nextPage,
        limit,
      });
      if (!nextSnap || nextSnap.data.lessons.length === 0) break;
      for (const item of nextSnap.data.lessons) {
        const id = item?.id ? String(item.id) : "";
        if (id && !seen.has(id)) {
          seen.add(id);
          merged.push(item);
        }
      }
      loadedPage = nextPage;
      total = Math.max(total, nextSnap.data.total);
      lastPageHasMore =
        typeof nextSnap.data.hasMore === "boolean"
          ? nextSnap.data.hasMore
          : merged.length < total;
      if (nextSnap.isStale) isStale = true;
    }

    const hasMore = merged.length < total && lastPageHasMore;
    return {
      lessons: merged,
      total,
      hasMore,
      loadedPage,
      isStale,
      isFresh: !isStale,
    };
  },

  markVideoCachesStale: (completedLessonId, completedMode) => {
    const modeToken =
      completedMode === "dictation" || completedMode === "shadowing"
        ? `__video:${completedMode}__`
        : null;
    set((state) => {
      const nextByMode: typeof state.categoriesByMode = {};
      for (const [k, entry] of Object.entries(state.categoriesByMode)) {
        if (!entry) continue;
        if (
          completedMode &&
          completedMode !== "all" &&
          !k.endsWith(`__video:${completedMode}`)
        ) {
          nextByMode[k] = entry;
          continue;
        }
        nextByMode[k] = { ...entry, timestamp: 0 };
      }

      const nextPages: typeof state.categoryLessonsCache = {};
      for (const [k, entry] of Object.entries(state.categoryLessonsCache)) {
        if (!entry) continue;
        if (modeToken && !k.includes(modeToken) && !k.includes("__video:all__")) {
          nextPages[k] = entry;
          continue;
        }
        const updatedLessons = completedLessonId
          ? entry.data.lessons.map((item) =>
              isSameLessonId(item?.id, completedLessonId) ||
              isSameLessonId(item?.slug, completedLessonId) ||
              isSameLessonId(item?.externalId, completedLessonId)
                ? { ...item, userStatus: "COMPLETED" }
                : item
            )
          : entry.data.lessons;
        nextPages[k] = {
          ...entry,
          timestamp: 0,
          data: {
            ...entry.data,
            lessons: updatedLessons,
          },
        };
      }

      const nextLessonsCache: typeof state.lessonsCache = {};
      for (const [k, entry] of Object.entries(state.lessonsCache)) {
        if (!entry) continue;
        nextLessonsCache[k] = {
          ...entry,
          timestamp: 0,
          data: completedLessonId
            ? entry.data.map((item) =>
                isSameLessonId(item?.id, completedLessonId)
                  ? { ...item, userStatus: "COMPLETED" }
                  : item
              )
            : entry.data,
        };
      }

      const trimmedPages = trimSessionSwrMap(nextPages, 96);
      writeSessionSwr(VIDEO_CATEGORIES_SESSION_KEY, nextByMode);
      writeSessionSwr(VIDEO_CATEGORY_PAGES_SESSION_KEY, trimmedPages);

      return {
        categoriesTimestamp: 0,
        categoriesByMode: nextByMode,
        categoryLessonsCache: trimmedPages,
        lessonsCache: nextLessonsCache,
      };
    });
  },

  /**
   * SWR Categories Fetch:
   * Preserves orderIndex sorting and avoids committing stale aborted results.
   */
  fetchCategories: async (options = {}) => {
    get().hydrateVideoSessionCaches();
    const { forceRefresh = false, mode, userId, signal: externalSignal } = options;
    const isScopedMode = mode === "dictation" || mode === "shadowing";
    const effectiveUserId = isAuthenticatedUserId(userId) ? String(userId).trim() : null;

    if (externalSignal?.aborted) {
      throw createAbortError();
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerVideoEpochController(externalSignal);

    try {
      if (isScopedMode) {
        const scopedKey = buildVideoCategoriesKey(mode, effectiveUserId);
        const scopedEntry = get().categoriesByMode?.[scopedKey];
        const hasScopedCache = Boolean(scopedEntry && scopedEntry.data.length > 0);
        const scopedStale = scopedEntry ? isEntryStale(scopedEntry.timestamp) : true;

        if (hasScopedCache && !scopedStale && !forceRefresh) {
          return scopedEntry!.data;
        }

        if (!hasScopedCache) {
          set({ isCategoriesLoading: true, categoriesError: null });
        }

        try {
          const res = await fetch(`/api/video-catalog/categories?mode=${mode}`, { signal });
          if (signal.aborted || startEpoch !== get().requestEpoch) {
            throw createAbortError();
          }
          if (res.ok) {
            const data = await res.json();
            if (signal.aborted || startEpoch !== get().requestEpoch) {
              throw createAbortError();
            }
            if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
              const ordered = normalizeCategoriesWithOrder(data.categories);
              set((state) => {
                if (startEpoch !== state.requestEpoch || signal.aborted) return {};
                const nextCategoriesByMode = {
                  ...state.categoriesByMode,
                  [scopedKey]: {
                    data: ordered,
                    timestamp: Date.now(),
                    userId: effectiveUserId,
                    version: VIDEO_CATALOG_CACHE_VERSION,
                  },
                };
                writeSessionSwr(VIDEO_CATEGORIES_SESSION_KEY, nextCategoriesByMode);
                return {
                  categories: ordered,
                  categoriesByMode: nextCategoriesByMode,
                  isCategoriesLoading: false,
                  categoriesError: null,
                };
              });
              return ordered;
            }
          }
          throw new Error(`Categories API returned status ${res.status}`);
        } catch (err: any) {
          if (signal.aborted || err?.name === "AbortError" || startEpoch !== get().requestEpoch) {
            set({ isCategoriesLoading: false });
            throw err?.name === "AbortError" ? err : createAbortError();
          }
          console.warn("[VideoCatalogStore] Failed to load mode categories from API, falling back to curated:", err?.message);
          if (!hasScopedCache) {
            const fallback = getCuratedCategoriesForMode(mode).map(mapMockCategoryToStoreItem);
            set((state) => {
              if (startEpoch !== state.requestEpoch) return { isCategoriesLoading: false };
              return {
                categories: fallback,
                categoriesByMode: {
                  ...state.categoriesByMode,
                  [scopedKey]: {
                    data: fallback,
                    timestamp: Date.now(),
                    userId: effectiveUserId,
                    version: VIDEO_CATALOG_CACHE_VERSION,
                  },
                },
                isCategoriesLoading: false,
                categoriesError: err?.message || "Failed to load categories",
              };
            });
            return fallback;
          }
          set({ isCategoriesLoading: false });
          return scopedEntry!.data;
        }
      }

      const { categories, categoriesTimestamp } = get();
      const hasCache = categories.length > 0;
      const stale = isEntryStale(categoriesTimestamp);

      if (hasCache && !stale && !forceRefresh) {
        return categories;
      }

      if (!hasCache) {
        set({ isCategoriesLoading: true, categoriesError: null });
      }

      try {
        const res = await fetch("/api/video-catalog/categories", { signal });
        if (signal.aborted || startEpoch !== get().requestEpoch) {
          throw createAbortError();
        }
        if (res.ok) {
          const data = await res.json();
          if (signal.aborted || startEpoch !== get().requestEpoch) {
            throw createAbortError();
          }
          if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
            const ordered = normalizeCategoriesWithOrder(data.categories);
            set((state) => {
              if (startEpoch !== state.requestEpoch || signal.aborted) return { isCategoriesLoading: false };
              return {
                categories: ordered,
                categoriesTimestamp: Date.now(),
                isCategoriesLoading: false,
                categoriesError: null,
              };
            });
            return ordered;
          }
        }
        throw new Error(`Categories API returned status ${res.status}`);
      } catch (err: any) {
        if (signal.aborted || err?.name === "AbortError" || startEpoch !== get().requestEpoch) {
          set({ isCategoriesLoading: false });
          throw err?.name === "AbortError" ? err : createAbortError();
        }
        console.warn("[VideoCatalogStore] Failed to load categories from API, falling back to curated:", err?.message);
        if (!hasCache) {
          const fallback = CURATED_VIDEO_CATEGORIES.map(mapMockCategoryToStoreItem);
          set((state) => {
            if (startEpoch !== state.requestEpoch) return { isCategoriesLoading: false };
            return {
              categories: fallback,
              categoriesTimestamp: Date.now(),
              isCategoriesLoading: false,
              categoriesError: err?.message || "Failed to load categories",
            };
          });
          return fallback;
        }
        set({ isCategoriesLoading: false });
        return categories;
      }
    } finally {
      cleanup();
    }
  },

  /**
   * SWR Per-Category Lessons Fetch (`take 15` + `total`, AbortSignal safe).
   * Throws on API/network failure so caller isolates errors per section without overwriting sibling sections.
   */
  fetchCategoryLessons: async (params, options = {}) => {
    get().hydrateVideoSessionCaches();
    const { forceRefresh = false, signal: externalSignal } = options;
    const {
      category,
      tab = "all",
      level = "Tất cả",
      search = "",
      sort = "popular",
      limit = DEFAULT_VIDEO_SECTION_LIMIT,
      page = 1,
      userId,
    } = params;

    if (externalSignal?.aborted) {
      throw createAbortError();
    }

    const effectiveUserId = isAuthenticatedUserId(userId) ? String(userId).trim() : null;
    const cacheKey = buildCategoryLessonQueryKey({
      selectedCategory: category,
      selectedLevel: level,
      searchQuery: search,
      sortBy: sort,
      mode: tab,
      limit,
      page,
      userId: effectiveUserId || undefined,
    });
    const cachedEntry = get().categoryLessonsCache[cacheKey];
    const hasFreshCache = Boolean(
      cachedEntry &&
        (cachedEntry.userId ?? null) === effectiveUserId &&
        !isEntryStale(cachedEntry.timestamp)
    );

    if (hasFreshCache && !forceRefresh) {
      const cachedTotal = cachedEntry!.data.total;
      const cachedHasMore =
        typeof cachedEntry!.data.hasMore === "boolean"
          ? cachedEntry!.data.hasMore
          : (page - 1) * limit + cachedEntry!.data.lessons.length < cachedTotal;
      return {
        lessons: cachedEntry!.data.lessons,
        total: cachedTotal,
        hasMore: cachedHasMore,
        fromCache: true,
      };
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerVideoEpochController(externalSignal);

    try {
      const query = new URLSearchParams();
      query.set("category", category);
      if (tab && tab !== "all") {
        query.set("tab", tab);
      }
      if (level && level !== "Tất cả") {
        query.set("level", level);
      }
      if (search.trim()) {
        query.set("search", search.trim());
      }
      query.set("sort", sort || "popular");
      query.set("limit", String(limit));
      if (page > 1) {
        query.set("page", String(page));
      }

      const res = await fetch(`/api/video-catalog/lessons?${query.toString()}`, { signal });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createAbortError();
      }

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createAbortError();
      }

      if (!res.ok || !data?.success || !Array.isArray(data?.lessons)) {
        throw new Error(data?.error || `Lessons API returned status ${res.status}`);
      }

      const total =
        typeof data.total === "number"
          ? data.total
          : typeof data.pagination?.total === "number"
            ? data.pagination.total
            : data.lessons.length;

      const sanitizedLessons = data.lessons.map(pickVideoCatalogCard);
      const hasMore =
        typeof data.hasMore === "boolean"
          ? data.hasMore
          : typeof data.pagination?.hasMore === "boolean"
            ? data.pagination.hasMore
            : (page - 1) * limit + sanitizedLessons.length < total;

      const payload: CategoryLessonsPageResult = {
        lessons: sanitizedLessons,
        total,
        hasMore,
      };

      set((state) => {
        if (startEpoch !== state.requestEpoch || signal.aborted) return {};
        const nextPages = trimSessionSwrMap(
          {
            ...state.categoryLessonsCache,
            [cacheKey]: {
              data: payload,
              timestamp: Date.now(),
              userId: effectiveUserId,
              version: VIDEO_CATALOG_CACHE_VERSION,
            },
          },
          96
        );
        writeSessionSwr(VIDEO_CATEGORY_PAGES_SESSION_KEY, nextPages);
        return {
          categoryLessonsCache: nextPages,
          lessonsError: null,
        };
      });

      return {
        ...payload,
        fromCache: false,
      };
    } finally {
      cleanup();
    }
  },

  /**
   * SWR Lessons Fetch with QueryKey-based caching (kept backward-compatible for existing callers/tests).
   */
  fetchLessons: async (overrideFilters = {}, options = {}) => {
    const { forceRefresh = false, signal } = options;
    const currentFilters = { ...get().filters, ...overrideFilters };
    const queryKey = buildLessonQueryKey(currentFilters);
    const cachedEntry = get().lessonsCache[queryKey];

    const hasCache = Boolean(cachedEntry && Array.isArray(cachedEntry.data) && cachedEntry.data.length > 0);
    const stale = cachedEntry ? isEntryStale(cachedEntry.timestamp) : true;

    if (hasCache && !stale && !forceRefresh) {
      return cachedEntry!.data;
    }

    if (!hasCache) {
      set({ isLessonsLoading: true, lessonsError: null });
    }

    try {
      const params = new URLSearchParams();
      if (currentFilters.selectedCategory !== "all") {
        params.append("category", currentFilters.selectedCategory);
      }
      if (currentFilters.selectedLevel !== "Tất cả") {
        params.append("level", currentFilters.selectedLevel);
      }
      if (currentFilters.searchQuery.trim()) {
        params.append("search", currentFilters.searchQuery.trim());
      }
      if (currentFilters.mode && currentFilters.mode !== "all") {
        params.append("tab", currentFilters.mode);
        params.append("mode", currentFilters.mode);
      }
      params.append("sort", currentFilters.sortBy || "popular");
      params.append("limit", "150");

      const res = await fetch(`/api/video-catalog/lessons?${params.toString()}`, { signal });
      if (signal?.aborted) {
        throw createAbortError();
      }
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.lessons)) {
          const cleanList = data.lessons.map(pickVideoCatalogCard);
          set((state) => ({
            lessonsCache: {
              ...state.lessonsCache,
              [queryKey]: {
                data: cleanList,
                timestamp: Date.now(),
              },
            },
            isLessonsLoading: false,
            lessonsError: null,
          }));
          return cleanList;
        }
      }
      throw new Error(`Lessons API returned status ${res.status}`);
    } catch (err: any) {
      if (signal?.aborted || err?.name === "AbortError") {
        set({ isLessonsLoading: false });
        throw err;
      }
      console.warn("[VideoCatalogStore] Failed to load lessons from API, falling back to curated:", err?.message);

      if (!hasCache) {
        let fallback = [...getCuratedLessonsForMode(currentFilters.mode || "all")];
        if (currentFilters.selectedCategory !== "all") {
          fallback = fallback.filter(
            (v) => v.categorySlug === currentFilters.selectedCategory || v.categoryId === currentFilters.selectedCategory
          );
        }
        if (currentFilters.selectedLevel !== "Tất cả") {
          fallback = fallback.filter((v) => v.cefrLevel === currentFilters.selectedLevel);
        }
        if (currentFilters.searchQuery.trim()) {
          const q = currentFilters.searchQuery.trim().toLowerCase();
          fallback = fallback.filter(
            (v) => v.title.toLowerCase().includes(q) || (v.description && v.description.toLowerCase().includes(q))
          );
        }
        const mappedFallback: VideoCatalogLessonItem[] = fallback.map((v) => ({
          id: v.id,
          slug: v.slug,
          title: v.title,
          description: v.description,
          externalId: v.externalId,
          thumbnailUrl: v.thumbnailUrl,
          durationSeconds: v.durationSeconds,
          durationFormatted: v.durationFormatted,
          cefrLevel: v.cefrLevel,
          supportedTypes: v.supportedTypes,
          accent: v.accent || null,
          category: {
            id: v.categoryId,
            slug: v.categorySlug,
            name: v.categoryName,
          },
          totalSentences:
            Array.isArray(v.segments) && v.segments.length > 0
              ? v.segments.length
              : typeof (v as { totalSentences?: number }).totalSentences === "number"
                ? (v as { totalSentences?: number }).totalSentences!
                : 0,
          viewCount: v.viewCount,
        }));

        set((state) => ({
          lessonsCache: {
            ...state.lessonsCache,
            [queryKey]: {
              data: mappedFallback,
              timestamp: Date.now(),
            },
          },
          isLessonsLoading: false,
          lessonsError: err?.message || "Failed to load lessons",
        }));
        return mappedFallback;
      }

      set({ isLessonsLoading: false });
      return cachedEntry!.data;
    }
  },

  /**
   * SWR Video Detail Fetch by lessonId
   */
  fetchLessonDetail: async (lessonId: string, options = {}) => {
    if (!lessonId) return null;
    const { forceRefresh = false } = options;
    const cachedEntry = get().lessonDetailCache[lessonId];
    const hasCache = Boolean(cachedEntry && cachedEntry.data);
    const stale = cachedEntry ? isEntryStale(cachedEntry.timestamp) : true;

    if (hasCache && !stale && !forceRefresh) {
      return cachedEntry!.data;
    }

    try {
      const res = await fetch(`/api/video-catalog/lessons/${lessonId}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.lesson) {
          set((state) => ({
            lessonDetailCache: {
              ...state.lessonDetailCache,
              [lessonId]: {
                data: json.lesson,
                timestamp: Date.now(),
              },
            },
          }));
          return json.lesson;
        }
      }
    } catch (err) {
      console.warn("[VideoCatalogStore] Failed to fetch lesson detail from API:", err);
    }

    const mock = findVideoLessonByKey(lessonId);
    if (mock) {
      const fallbackDetail = {
        id: mock.id,
        slug: mock.slug,
        title: mock.title,
        description: mock.description,
        externalId: mock.externalId,
        thumbnailUrl: mock.thumbnailUrl,
        durationSeconds: mock.durationSeconds,
        durationFormatted: mock.durationFormatted,
        cefrLevel: mock.cefrLevel,
        category: { name: mock.categoryName },
        segments: mock.segments,
      };
      set((state) => ({
        lessonDetailCache: {
          ...state.lessonDetailCache,
          [lessonId]: {
            data: fallbackDetail,
            timestamp: Date.now(),
          },
        },
      }));
      return fallbackDetail;
    }

    return hasCache ? cachedEntry!.data : null;
  },

  /**
   * SWR Video Comprehension Quiz Fetch by lessonId
   */
  fetchQuiz: async (lessonId: string, options = {}) => {
    if (!lessonId) return null;
    const { forceRefresh = false } = options;
    const cachedEntry = get().quizCache[lessonId];
    const hasCache = Boolean(cachedEntry && cachedEntry.data);
    const stale = cachedEntry ? isEntryStale(cachedEntry.timestamp) : true;

    if (hasCache && !stale && !forceRefresh) {
      return cachedEntry!.data;
    }

    let authError: Error | null = null;
    try {
      const res = await fetch(`/api/video-catalog/lessons/${encodeURIComponent(lessonId)}/quiz`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.quiz) {
          set((state) => ({
            quizCache: {
              ...state.quizCache,
              [lessonId]: {
                data: json.quiz,
                timestamp: Date.now(),
              },
            },
          }));
          return json.quiz;
        }
      } else if (res.status === 401 || res.status === 403) {
        const errJson = await res.json().catch(() => null);
        authError = new Error(
          errJson?.error || "Vui lòng đăng nhập để làm bài đọc hiểu video."
        );
      }
    } catch (err) {
      console.warn("[VideoCatalogStore] Failed to fetch quiz from API:", err);
    }

    if (authError) {
      throw authError;
    }

    const mock = findVideoLessonByKey(lessonId);
    if (mock?.quiz) {
      const sanitizedMock = {
        ...mock.quiz,
        questions: mock.quiz.questions.map(
          ({
            correctAnswer: _correctAnswer,
            explanation: _explanation,
            explanationEn: _explanationEn,
            explanationVi: _explanationVi,
            ...publicQuestion
          }) => publicQuestion
        ),
      };
      set((state) => ({
        quizCache: {
          ...state.quizCache,
          [lessonId]: {
            data: sanitizedMock,
            timestamp: Date.now(),
          },
        },
      }));
      return sanitizedMock;
    }

    return hasCache ? cachedEntry!.data : null;
  },

  getCurrentLessons: () => {
    const key = buildLessonQueryKey(get().filters);
    return get().lessonsCache[key]?.data || [];
  },

  setFilter: (key, value) => {
    set((state) => ({
      filters: {
        ...state.filters,
        [key]: value,
      },
    }));
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: {
        ...state.filters,
        ...newFilters,
      },
    }));
  },

  setVideoCategory: (category) => {
    set((state) => ({
      filters: {
        ...state.filters,
        selectedCategory: category,
      },
    }));
  },

  setVideoLevel: (level) => {
    set((state) => ({
      filters: {
        ...state.filters,
        selectedLevel: level,
      },
    }));
  },

  setVideoSearchQuery: (query) => {
    set((state) => ({
      filters: {
        ...state.filters,
        searchQuery: query,
      },
    }));
  },

  setVideoSortBy: (sort) => {
    set((state) => ({
      filters: {
        ...state.filters,
        sortBy: sort,
      },
    }));
  },

  resetFilters: () => {
    set({ filters: { ...DEFAULT_FILTERS } });
  },

  setScrollPosition: (pos) => {
    set({ scrollPosition: pos });
  },

  invalidateCache: (scope = "all") => {
    if (scope === "all" || scope === "categories" || scope === "lessons") {
      abortAllInFlightVideoRequests();
    }
    if (scope === "all") {
      removeSessionSwr(VIDEO_CATEGORIES_SESSION_KEY);
      removeSessionSwr(VIDEO_CATEGORY_PAGES_SESSION_KEY);
      set((state) => ({
        requestEpoch: state.requestEpoch + 1,
        categories: [],
        categoriesByMode: {},
        categoriesTimestamp: 0,
        lessonsCache: {},
        categoryLessonsCache: {},
        lessonDetailCache: {},
        quizCache: {},
        hasSessionHydrated: false,
      }));
    } else if (scope === "categories") {
      removeSessionSwr(VIDEO_CATEGORIES_SESSION_KEY);
      set((state) => ({
        requestEpoch: state.requestEpoch + 1,
        categories: [],
        categoriesByMode: {},
        categoriesTimestamp: 0,
      }));
    } else if (scope === "lessons") {
      removeSessionSwr(VIDEO_CATEGORY_PAGES_SESSION_KEY);
      set((state) => ({
        requestEpoch: state.requestEpoch + 1,
        lessonsCache: {},
        categoryLessonsCache: {},
        hasSessionHydrated: false,
      }));
    } else if (scope === "detail") {
      set({ lessonDetailCache: {} });
    } else if (scope === "quiz") {
      set({ quizCache: {} });
    }
  },
}));

registerSessionStoreHooks("videoCatalogStore", {
  onPurgeSession: () => {
    useVideoCatalogStore.getState().invalidateCache("all");
  },
  onAccountChanged: ({ isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && !isSameRealAccountF5) {
      useVideoCatalogStore.getState().invalidateCache("all");
    }
  },
});
