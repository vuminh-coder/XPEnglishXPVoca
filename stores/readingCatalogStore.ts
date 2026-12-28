import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import {
  READING_PASSAGES_DATA,
  findReadingPassageById,
  ReadingPassage,
} from "@/features/reading/data/readingMockData";
import {
  ReadingCategorySummary,
  ReadingFilterLevel,
  ReadingPassageCatalogCard,
  normalizeReadingCategorySlug,
  normalizeReadingFilterLevel,
  pickReadingPassageCatalogCard,
} from "@/features/reading/data/readingCatalogTaxonomy";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";

export type ReadingCategoryTab = ReadingFilterLevel;

export const READING_CATALOG_CACHE_VERSION = "v1";
export const READING_CATALOG_STALE_TIME_MS = 5 * 60 * 1000;
export const READING_CATEGORIES_SESSION_KEY = "xp_swr_reading_categories_v1";
export const READING_PAGES_SESSION_KEY = "xp_swr_reading_pages_v1";

export interface CachedReadingEntry<T> {
  data: T;
  timestamp: number;
  userId?: string | null;
  version?: string;
}

export interface ReadingCacheSnapshot<T> {
  data: T;
  timestamp: number;
  isStale: boolean;
  isFresh: boolean;
}

export interface ReadingMultiPageCacheSnapshot {
  items: ReadingPassageCatalogCard[];
  total: number;
  loadedPage: number;
  hasMore: boolean;
  isStale: boolean;
  isFresh: boolean;
}

export function mergeDedupeReadingPassages(
  existing: ReadingPassageCatalogCard[],
  incoming: ReadingPassageCatalogCard[]
): ReadingPassageCatalogCard[] {
  if (incoming.length === 0) return existing;
  const byId = new Map<string, ReadingPassageCatalogCard>();
  for (const item of existing) {
    byId.set(item.id, item);
  }
  for (const item of incoming) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values());
}

export interface ReadingCategorySummaryResult {
  categories: ReadingCategorySummary[];
  totalPassages: number;
  completedPassageIds: string[];
  completedCount: number;
  averageScore: number;
}

export interface ReadingPassagesPageResult {
  category: string;
  level: string;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
  passages: ReadingPassageCatalogCard[];
}

export interface ReadingPassagePageQueryParams {
  category?: string;
  level?: string;
  search?: string;
  page?: number;
  limit?: number;
  userId?: string | null;
}

export function isReadingEntryStale(
  timestamp: number,
  maxAgeMs = READING_CATALOG_STALE_TIME_MS
): boolean {
  if (!timestamp || !Number.isFinite(timestamp)) return true;
  return Date.now() - timestamp > maxAgeMs;
}

function getEffectiveReadingUserScope(userId?: string | null): string | null {
  return isAuthenticatedUserId(userId) ? userId!.trim() : null;
}

export function buildReadingCategoriesSwrKey(userId?: string | null): string {
  const userScope = getEffectiveReadingUserScope(userId) || "guest";
  return `${READING_CATALOG_CACHE_VERSION}__${userScope}__reading_cats`;
}

export function buildReadingPassagePageCacheKey(
  params: ReadingPassagePageQueryParams
): string {
  const userScope = getEffectiveReadingUserScope(params.userId) || "guest";
  const normCategory = normalizeReadingCategorySlug(params.category);
  const normLevel = normalizeReadingFilterLevel(params.level);
  const normSearch = (params.search || "").trim().toLowerCase();
  const normPage = params.page && params.page > 0 ? params.page : 1;
  const normLimit = params.limit && params.limit > 0 ? params.limit : 8;
  return `${READING_CATALOG_CACHE_VERSION}__${userScope}__reading__cat:${normCategory}__lvl:${normLevel}__q:${normSearch}__p:${normPage}__l:${normLimit}`;
}

/**
 * Resolves a contiguous chain of cached horizontal pages (`page = 1, 2, ...`)
 * so returning to `/study/reading` or refreshing keeps already-loaded slides at 0ms.
 */
export function resolveCachedReadingPagesChain(
  passagePagesCache: Record<string, CachedReadingEntry<ReadingPassagesPageResult>>,
  params: Omit<ReadingPassagePageQueryParams, "page">
): ReadingMultiPageCacheSnapshot | null {
  const effectiveUserId = getEffectiveReadingUserScope(params.userId);
  const limit = params.limit && params.limit > 0 ? params.limit : 8;
  const page1Key = buildReadingPassagePageCacheKey({
    ...params,
    page: 1,
    limit,
    userId: effectiveUserId,
  });
  const firstEntry = passagePagesCache[page1Key];
  if (
    !firstEntry ||
    (firstEntry.userId ?? null) !== effectiveUserId ||
    !Array.isArray(firstEntry.data?.passages)
  ) {
    return null;
  }

  let items = mergeDedupeReadingPassages([], firstEntry.data.passages);
  let total = Math.max(firstEntry.data.total ?? 0, items.length);
  let loadedPage = 1;
  let hasMore = Boolean(firstEntry.data.hasMore) && items.length < total;
  let anyStale = isReadingEntryStale(firstEntry.timestamp);

  while (hasMore) {
    const nextPage = loadedPage + 1;
    const nextKey = buildReadingPassagePageCacheKey({
      ...params,
      page: nextPage,
      limit,
      userId: effectiveUserId,
    });
    const nextEntry = passagePagesCache[nextKey];
    if (
      !nextEntry ||
      (nextEntry.userId ?? null) !== effectiveUserId ||
      !Array.isArray(nextEntry.data?.passages) ||
      nextEntry.data.passages.length === 0
    ) {
      break;
    }
    if (isReadingEntryStale(nextEntry.timestamp)) {
      anyStale = true;
    }
    items = mergeDedupeReadingPassages(items, nextEntry.data.passages);
    total = Math.max(total, nextEntry.data.total ?? 0, items.length);
    loadedPage = nextPage;
    hasMore = items.length < total && Boolean(nextEntry.data.hasMore);
  }

  return {
    items,
    total,
    loadedPage,
    hasMore,
    isStale: anyStale,
    isFresh: !anyStale,
  };
}

function createReadingAbortError(): Error {
  const err = new Error("Aborted");
  err.name = "AbortError";
  return err;
}

const activeReadingControllers = new Set<AbortController>();
let didHydrateReadingSession = false;

function registerReadingEpochController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeReadingControllers.add(controller);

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
      activeReadingControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

function abortActiveReadingControllers(): void {
  for (const controller of Array.from(activeReadingControllers)) {
    try {
      controller.abort();
    } catch {}
  }
  activeReadingControllers.clear();
}

function isValidReadingCategoriesEntry(
  val: unknown
): val is CachedReadingEntry<ReadingCategorySummaryResult> & {
  userId: string | null;
  version: string;
} {
  if (!val || typeof val !== "object" || Array.isArray(val)) return false;
  const entry = val as Record<string, unknown>;
  if (
    typeof entry.timestamp !== "number" ||
    entry.version !== READING_CATALOG_CACHE_VERSION
  ) {
    return false;
  }
  const data = entry.data as Record<string, unknown> | undefined;
  return Boolean(data && typeof data === "object" && Array.isArray(data.categories));
}

function isValidReadingPageEntry(
  val: unknown
): val is CachedReadingEntry<ReadingPassagesPageResult> & {
  userId: string | null;
  version: string;
} {
  if (!val || typeof val !== "object" || Array.isArray(val)) return false;
  const entry = val as Record<string, unknown>;
  if (
    typeof entry.timestamp !== "number" ||
    entry.version !== READING_CATALOG_CACHE_VERSION
  ) {
    return false;
  }
  const data = entry.data as Record<string, unknown> | undefined;
  return Boolean(
    data &&
      typeof data === "object" &&
      Array.isArray(data.passages) &&
      typeof data.total === "number"
  );
}

function sanitizeHydratedReadingCategories(
  rawMap: Record<string, unknown> | null
): Record<string, CachedReadingEntry<ReadingCategorySummaryResult>> {
  if (!rawMap) return {};
  const next: Record<string, CachedReadingEntry<ReadingCategorySummaryResult>> = {};
  for (const [key, entry] of Object.entries(rawMap)) {
    if (
      key.startsWith(`${READING_CATALOG_CACHE_VERSION}__`) &&
      isValidReadingCategoriesEntry(entry)
    ) {
      next[key] = entry;
    }
  }
  return next;
}

function sanitizeHydratedReadingPages(
  rawMap: Record<string, unknown> | null
): Record<string, CachedReadingEntry<ReadingPassagesPageResult>> {
  if (!rawMap) return {};
  const next: Record<string, CachedReadingEntry<ReadingPassagesPageResult>> = {};
  for (const [key, entry] of Object.entries(rawMap)) {
    if (
      key.startsWith(`${READING_CATALOG_CACHE_VERSION}__`) &&
      isValidReadingPageEntry(entry)
    ) {
      next[key] = {
        ...entry,
        data: {
          ...entry.data,
          passages: entry.data.passages.map((item, idx) =>
            pickReadingPassageCatalogCard(item, idx)
          ),
        },
      };
    }
  }
  return trimSessionSwrMap(next, 48);
}

export interface ReadingCatalogFilters {
  listingSearch: string;
  activeCategoryTab: ReadingCategoryTab;
  shuffleSeedBasic: number;
  shuffleSeedIntermediate: number;
  shuffleSeedAdvanced: number;
  scrollPosition: number;
}

interface ReadingCatalogStoreState {
  // Hydration & SWR epoch state (starts neutral on SSR/initial render)
  hasClientHydrated: boolean;
  requestEpoch: number;
  categoriesByKey: Record<string, CachedReadingEntry<ReadingCategorySummaryResult>>;
  passagePagesCache: Record<string, CachedReadingEntry<ReadingPassagesPageResult>>;

  // Passages Catalog Cache (kept for backwards compatibility)
  passages: ReadingPassage[];
  passagesTimestamp: number;
  isPassagesLoading: boolean;
  passagesError: string | null;

  // Single Passage Detail Cache (keyed by passageId, e.g. "r1", "1", "r40")
  passageDetailCache: Record<string, CachedReadingEntry<ReadingPassage>>;
  isLoadingDetail: boolean;
  isProgressLoading: boolean;

  // User Completed Passages & Stats (scoped by ownerUserId)
  ownerUserId: string | null;
  completedPassageIds: string[];
  readingStats: {
    totalPassagesRead: number;
    totalWordsRead: number;
    averageScore: number;
  } | null;

  // Preserved Filter States (Survives route changes and back/forward navigation)
  filters: ReadingCatalogFilters;

  // 7-rule SWR + sessionStorage APIs
  hydrateReadingSessionCaches: () => void;
  markClientHydrated: () => void;
  getCachedReadingCategoriesSnapshot: (
    userId?: string | null
  ) => ReadingCacheSnapshot<ReadingCategorySummaryResult> | null;
  getCachedReadingPassagesSnapshot: (
    params: ReadingPassagePageQueryParams
  ) => ReadingCacheSnapshot<ReadingPassagesPageResult> | null;
  fetchReadingCategories: (options?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<ReadingCategorySummaryResult>;
  fetchReadingCategoryPassages: (
    params: ReadingPassagePageQueryParams,
    options?: { forceRefresh?: boolean; signal?: AbortSignal }
  ) => Promise<ReadingPassagesPageResult>;
  markReadingCachesStale: (passageId?: string) => void;

  // Backwards-compatible SWR Actions
  fetchPassages: (options?: { forceRefresh?: boolean }) => Promise<ReadingPassage[]>;
  fetchPassageDetail: (
    passageId: string,
    options?: { forceRefresh?: boolean }
  ) => Promise<ReadingPassage | null>;
  fetchReadingProgress: (options?: { forceRefresh?: boolean }) => Promise<string[]>;
  markPassageCompleted: (passageId: string) => void;
  resetForUser: (nextUserId?: string | null) => void;

  // Filter Setters
  setListingSearch: (query: string) => void;
  setActiveCategoryTab: (tab: ReadingCategoryTab) => void;
  setShuffleSeedBasic: (seed: number | ((prev: number) => number)) => void;
  setShuffleSeedIntermediate: (seed: number | ((prev: number) => number)) => void;
  setShuffleSeedAdvanced: (seed: number | ((prev: number) => number)) => void;
  setScrollPosition: (pos: number) => void;
  resetFilters: () => void;

  // Cache Invalidation
  invalidateCache: (
    scope?: "all" | "passages" | "detail" | "progress" | "categories" | "pages"
  ) => void;
}

function getActiveReadingOwnerId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    if (typeof window.localStorage?.getItem === "function") {
      return window.localStorage.getItem("xp_voca_active_userId")?.trim() || null;
    }
  } catch {}
  return null;
}

function resolveStorageUid(userId?: string | null): string {
  if (typeof userId === "string" && userId.trim()) {
    return userId.trim();
  }
  return getActiveReadingOwnerId() || "local_user";
}

function getReadingCompletedKey(userId?: string | null): string {
  return `xp_reading_completed_passages_${resolveStorageUid(userId)}`;
}

function getInitialCompletedPassages(userId?: string | null): string[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = localStorage.getItem(getReadingCompletedKey(userId));
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function clearReadingLocalKeysForUser(userId?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    const targetUid =
      typeof userId === "string" && userId.trim() ? userId.trim() : null;
    if (targetUid) {
      localStorage.removeItem(`xp_reading_completed_passages_${targetUid}`);
      localStorage.removeItem(`xp_voca_custom_notebook_${targetUid}`);
    }
  } catch {}
}

const DEFAULT_READING_FILTERS: ReadingCatalogFilters = {
  listingSearch: "",
  activeCategoryTab: "all",
  shuffleSeedBasic: 0,
  shuffleSeedIntermediate: 0,
  shuffleSeedAdvanced: 0,
  scrollPosition: 0,
};

export const useReadingCatalogStore = create<ReadingCatalogStoreState>((set, get) => ({
  hasClientHydrated: false,
  requestEpoch: 0,
  categoriesByKey: {},
  passagePagesCache: {},

  passages: READING_PASSAGES_DATA,
  passagesTimestamp: Date.now(),
  isPassagesLoading: false,
  passagesError: null,

  passageDetailCache: {},
  isLoadingDetail: false,
  isProgressLoading: false,

  ownerUserId: null,
  completedPassageIds: [],
  readingStats: null,

  filters: { ...DEFAULT_READING_FILTERS },

  hydrateReadingSessionCaches: () => {
    if (typeof window === "undefined") return;
    if (didHydrateReadingSession && get().hasClientHydrated) return;
    didHydrateReadingSession = true;

    const rawCats = readSessionSwr<Record<string, unknown>>(
      READING_CATEGORIES_SESSION_KEY
    );
    const rawPages = readSessionSwr<Record<string, unknown>>(
      READING_PAGES_SESSION_KEY
    );
    const nextCats = sanitizeHydratedReadingCategories(rawCats);
    const nextPages = sanitizeHydratedReadingPages(rawPages);

    if (Object.keys(nextCats).length > 0 || Object.keys(nextPages).length > 0) {
      set((state) => ({
        categoriesByKey: { ...nextCats, ...state.categoriesByKey },
        passagePagesCache: trimSessionSwrMap(
          { ...nextPages, ...state.passagePagesCache },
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

  getCachedReadingCategoriesSnapshot: (userId = null) => {
    const effectiveUserId = getEffectiveReadingUserScope(userId);
    const key = buildReadingCategoriesSwrKey(effectiveUserId);
    const entry = get().categoriesByKey[key];
    if (
      !entry ||
      (entry.userId ?? null) !== effectiveUserId ||
      !Array.isArray(entry.data?.categories)
    ) {
      return null;
    }
    const isStale = isReadingEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale,
      isFresh: !isStale,
    };
  },

  getCachedReadingPassagesSnapshot: (params) => {
    const effectiveUserId = getEffectiveReadingUserScope(params.userId);
    const key = buildReadingPassagePageCacheKey({
      ...params,
      userId: effectiveUserId,
    });
    const entry = get().passagePagesCache[key];
    if (
      !entry ||
      (entry.userId ?? null) !== effectiveUserId ||
      !Array.isArray(entry.data?.passages)
    ) {
      return null;
    }
    const isStale = isReadingEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale,
      isFresh: !isStale,
    };
  },

  fetchReadingCategories: async (options = {}) => {
    get().hydrateReadingSessionCaches();
    const {
      userId = null,
      forceRefresh = false,
      signal: externalSignal,
    } = options;
    if (externalSignal?.aborted) {
      throw createReadingAbortError();
    }

    const effectiveUserId = getEffectiveReadingUserScope(userId);
    const cacheKey = buildReadingCategoriesSwrKey(effectiveUserId);
    const cached = get().categoriesByKey[cacheKey];

    if (
      cached &&
      (cached.userId ?? null) === effectiveUserId &&
      cached.data?.categories?.length > 0 &&
      !isReadingEntryStale(cached.timestamp) &&
      !forceRefresh
    ) {
      return cached.data;
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerReadingEpochController(externalSignal);

    try {
      const res = await fetch("/api/reading/categories", {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createReadingAbortError();
      }
      if (!res.ok) {
        throw new Error(`Reading categories API returned status ${res.status}`);
      }
      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createReadingAbortError();
      }
      if (!json?.success || !Array.isArray(json.categories)) {
        throw new Error(json?.error || "Invalid reading categories payload");
      }

      const sortedCategories: ReadingCategorySummary[] = [...json.categories].sort(
        (a: ReadingCategorySummary, b: ReadingCategorySummary) =>
          (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
      );
      const completedPassageIds: string[] = Array.isArray(json.completedPassageIds)
        ? json.completedPassageIds.filter(
            (id: unknown): id is string => typeof id === "string"
          )
        : [];

      const summary: ReadingCategorySummaryResult = {
        categories: sortedCategories,
        totalPassages:
          typeof json.totalPassages === "number"
            ? json.totalPassages
            : sortedCategories.reduce((s, c) => s + (c.passagesCount || 0), 0),
        completedPassageIds,
        completedCount:
          typeof json.completedCount === "number"
            ? json.completedCount
            : completedPassageIds.length,
        averageScore:
          typeof json.averageScore === "number" ? json.averageScore : 0,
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
              version: READING_CATALOG_CACHE_VERSION,
            },
          },
          16
        );
        writeSessionSwr(READING_CATEGORIES_SESSION_KEY, nextCategories);

        if (effectiveUserId) {
          try {
            localStorage.setItem(
              getReadingCompletedKey(effectiveUserId),
              JSON.stringify(completedPassageIds)
            );
          } catch {}
        }

        return {
          categoriesByKey: nextCategories,
          ...(effectiveUserId
            ? {
                ownerUserId: effectiveUserId,
                completedPassageIds,
              }
            : {}),
        };
      });

      return summary;
    } finally {
      cleanup();
    }
  },

  fetchReadingCategoryPassages: async (params, options = {}) => {
    get().hydrateReadingSessionCaches();
    const { forceRefresh = false, signal: externalSignal } = options;
    if (externalSignal?.aborted) {
      throw createReadingAbortError();
    }

    const effectiveUserId = getEffectiveReadingUserScope(params.userId);
    const cacheKey = buildReadingPassagePageCacheKey({
      ...params,
      userId: effectiveUserId,
    });
    const cached = get().passagePagesCache[cacheKey];

    if (
      cached &&
      (cached.userId ?? null) === effectiveUserId &&
      !isReadingEntryStale(cached.timestamp) &&
      !forceRefresh
    ) {
      return cached.data;
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerReadingEpochController(externalSignal);

    try {
      const qs = new URLSearchParams();
      const normCategory = normalizeReadingCategorySlug(params.category);
      const normLevel = normalizeReadingFilterLevel(params.level);
      qs.set("category", normCategory);
      qs.set("level", normLevel);
      if (params.search && params.search.trim()) {
        qs.set("search", params.search.trim());
      }
      if (params.page && params.page > 0) qs.set("page", String(params.page));
      if (params.limit && params.limit > 0) qs.set("limit", String(params.limit));

      const res = await fetch(`/api/reading/passages?${qs.toString()}`, {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createReadingAbortError();
      }
      if (!res.ok) {
        throw new Error(`Reading passages API returned status ${res.status}`);
      }
      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createReadingAbortError();
      }
      const rawPassages = Array.isArray(json?.passages) ? json.passages : null;
      if (!json?.success || !rawPassages) {
        throw new Error(json?.error || "Invalid reading passages payload");
      }

      const passages = rawPassages.map((p: any, idx: number) =>
        pickReadingPassageCatalogCard(p, idx)
      );
      const limit = params.limit && params.limit > 0 ? params.limit : 8;
      const page = params.page && params.page > 0 ? params.page : 1;
      const total = typeof json.total === "number" ? json.total : passages.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const payload: ReadingPassagesPageResult = {
        category: normCategory,
        level: normLevel,
        total,
        page,
        limit,
        totalPages,
        hasMore: page * limit < total,
        passages,
      };

      const now = Date.now();
      set((state) => {
        if (startEpoch !== state.requestEpoch || signal.aborted) return {};
        const nextPages = trimSessionSwrMap(
          {
            ...state.passagePagesCache,
            [cacheKey]: {
              data: payload,
              timestamp: now,
              userId: effectiveUserId,
              version: READING_CATALOG_CACHE_VERSION,
            },
          },
          48
        );
        writeSessionSwr(READING_PAGES_SESSION_KEY, nextPages);
        return { passagePagesCache: nextPages };
      });

      return payload;
    } finally {
      cleanup();
    }
  },

  markReadingCachesStale: (_passageId?: string) => {
    void _passageId;
    set((state) => {
      const nextCats: Record<string, CachedReadingEntry<ReadingCategorySummaryResult>> =
        {};
      for (const [k, entry] of Object.entries(state.categoriesByKey)) {
        nextCats[k] = { ...entry, timestamp: 0 };
      }
      const nextPages: Record<string, CachedReadingEntry<ReadingPassagesPageResult>> = {};
      for (const [k, entry] of Object.entries(state.passagePagesCache)) {
        nextPages[k] = { ...entry, timestamp: 0 };
      }
      writeSessionSwr(READING_CATEGORIES_SESSION_KEY, nextCats);
      writeSessionSwr(READING_PAGES_SESSION_KEY, nextPages);
      return {
        categoriesByKey: nextCats,
        passagePagesCache: nextPages,
      };
    });
  },

  /**
   * Backwards-compatible Reading Passages Fetch:
   */
  fetchPassages: async (options = {}) => {
    const { forceRefresh = false } = options;
    const { passages, passagesTimestamp } = get();

    const hasCache = passages.length > 0;
    const stale = isReadingEntryStale(passagesTimestamp);

    if (hasCache && !stale && !forceRefresh) {
      return passages;
    }

    try {
      set({ passagesTimestamp: Date.now() });
      return passages.length > 0 ? passages : READING_PASSAGES_DATA;
    } catch (err: any) {
      console.warn("[ReadingCatalogStore] Fetch passages fallback:", err);
      return READING_PASSAGES_DATA;
    }
  },

  /**
   * SWR Reading Passage Detail Fetch:
   * Resolves canonical IDs ("r1", "1", "R1", "passage_r1").
   */
  fetchPassageDetail: async (passageId: string, options = {}) => {
    if (!passageId) return null;
    const { forceRefresh = false } = options;
    const cleanId = String(passageId).trim().toLowerCase();
    const canonical = cleanId.startsWith("r") ? cleanId : `r${cleanId}`;

    const cachedEntry =
      get().passageDetailCache[cleanId] || get().passageDetailCache[canonical];
    const hasCache = Boolean(cachedEntry && cachedEntry.data);
    const stale = cachedEntry ? isReadingEntryStale(cachedEntry.timestamp) : true;

    if (hasCache && !stale && !forceRefresh) {
      return cachedEntry!.data;
    }

    const found = findReadingPassageById(cleanId) ?? findReadingPassageById(canonical);

    if (found) {
      set((state) => ({
        passageDetailCache: {
          ...state.passageDetailCache,
          [found.id]: { data: found, timestamp: Date.now() },
          [cleanId]: { data: found, timestamp: Date.now() },
          [canonical]: { data: found, timestamp: Date.now() },
        },
      }));
      return found;
    }

    return hasCache ? cachedEntry!.data : null;
  },

  /**
   * Fetch User Reading Progress.
   * For authenticated users, uses server `completedPassages` as source of truth
   * scoped to `data.userId` to avoid cross-account cache bleed.
   */
  fetchReadingProgress: async (options = {}) => {
    void options.forceRefresh;
    const prevState = get();
    set({ isProgressLoading: true });

    try {
      const res = await fetch("/api/reading/progress", {
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        const data = await res.json();
        const serverPassages = data.stats?.completedPassages;
        if (data.success && Array.isArray(serverPassages)) {
          const serverUserId =
            typeof data.userId === "string" && data.userId.trim()
              ? data.userId.trim()
              : null;
          const isAuthenticatedServerUser =
            data.isGuest === false && Boolean(serverUserId);

          if (isAuthenticatedServerUser && serverUserId) {
            if (prevState.ownerUserId && prevState.ownerUserId !== serverUserId) {
              clearReadingLocalKeysForUser(prevState.ownerUserId);
            }
            const authoritativeIds = Array.from(new Set<string>(serverPassages));
            set({
              ownerUserId: serverUserId,
              completedPassageIds: authoritativeIds,
              readingStats: {
                totalPassagesRead: data.stats.totalPassagesRead ?? authoritativeIds.length,
                totalWordsRead: data.stats.totalWordsRead ?? 0,
                averageScore: data.stats.averageScore ?? 0,
              },
            });

            try {
              localStorage.setItem(
                getReadingCompletedKey(serverUserId),
                JSON.stringify(authoritativeIds)
              );
            } catch {}

            return authoritativeIds;
          }

          const mergedIds = Array.from(
            new Set<string>([...prevState.completedPassageIds, ...serverPassages])
          );
          set({
            completedPassageIds: mergedIds,
            readingStats: {
              totalPassagesRead: data.stats.totalPassagesRead ?? mergedIds.length,
              totalWordsRead: data.stats.totalWordsRead ?? 0,
              averageScore: data.stats.averageScore ?? 0,
            },
          });

          try {
            localStorage.setItem(
              getReadingCompletedKey(prevState.ownerUserId),
              JSON.stringify(mergedIds)
            );
          } catch {}

          return mergedIds;
        }
      }
    } catch (err) {
      console.warn("[ReadingCatalogStore] fetchReadingProgress fallback:", err);
    } finally {
      set({ isProgressLoading: false });
    }

    return prevState.completedPassageIds;
  },

  markPassageCompleted: (passageId: string) => {
    if (!passageId) return;
    set((state) => {
      const next = Array.from(new Set([...state.completedPassageIds, passageId]));
      try {
        localStorage.setItem(
          getReadingCompletedKey(state.ownerUserId),
          JSON.stringify(next)
        );
      } catch {}
      return { completedPassageIds: next };
    });
    get().markReadingCachesStale(passageId);
  },

  resetForUser: (nextUserId = null) => {
    const cleanNext =
      typeof nextUserId === "string" && nextUserId.trim() ? nextUserId.trim() : null;
    const normalizedScope = getEffectiveReadingUserScope(cleanNext);
    const prevOwner = get().ownerUserId;
    const prevNormalizedScope = getEffectiveReadingUserScope(prevOwner);

    if (prevOwner && prevOwner !== cleanNext) {
      clearReadingLocalKeysForUser(prevOwner);
    }
    if (!cleanNext) {
      clearReadingLocalKeysForUser("local_user");
    }

    const isAccountSwitch = Boolean(
      !normalizedScope ||
        (prevNormalizedScope && prevNormalizedScope !== normalizedScope)
    );

    if (isAccountSwitch) {
      abortActiveReadingControllers();
      didHydrateReadingSession = false;
      removeSessionSwr(READING_CATEGORIES_SESSION_KEY);
      removeSessionSwr(READING_PAGES_SESSION_KEY);
    }

    set((state) => ({
      ownerUserId: cleanNext,
      completedPassageIds: cleanNext ? getInitialCompletedPassages(cleanNext) : [],
      readingStats: null,
      filters: { ...DEFAULT_READING_FILTERS },
      ...(isAccountSwitch
        ? {
            requestEpoch: state.requestEpoch + 1,
            categoriesByKey: {},
            passagePagesCache: {},
          }
        : {}),
    }));
  },

  setListingSearch: (query: string) => {
    set((state) => ({
      filters: {
        ...state.filters,
        listingSearch: query,
      },
    }));
  },

  setActiveCategoryTab: (tab: ReadingCategoryTab) => {
    set((state) => ({
      filters: {
        ...state.filters,
        activeCategoryTab: tab,
      },
    }));
  },

  setShuffleSeedBasic: (seed) => {
    set((state) => ({
      filters: {
        ...state.filters,
        shuffleSeedBasic:
          typeof seed === "function" ? seed(state.filters.shuffleSeedBasic) : seed,
      },
    }));
  },

  setShuffleSeedIntermediate: (seed) => {
    set((state) => ({
      filters: {
        ...state.filters,
        shuffleSeedIntermediate:
          typeof seed === "function"
            ? seed(state.filters.shuffleSeedIntermediate)
            : seed,
      },
    }));
  },

  setShuffleSeedAdvanced: (seed) => {
    set((state) => ({
      filters: {
        ...state.filters,
        shuffleSeedAdvanced:
          typeof seed === "function" ? seed(state.filters.shuffleSeedAdvanced) : seed,
      },
    }));
  },

  setScrollPosition: (pos: number) => {
    set((state) => ({
      filters: {
        ...state.filters,
        scrollPosition: pos,
      },
    }));
  },

  resetFilters: () => {
    set({
      filters: { ...DEFAULT_READING_FILTERS },
    });
  },

  invalidateCache: (scope = "all") => {
    if (scope === "all") {
      abortActiveReadingControllers();
      didHydrateReadingSession = false;
      removeSessionSwr(READING_CATEGORIES_SESSION_KEY);
      removeSessionSwr(READING_PAGES_SESSION_KEY);
      set((state) => ({
        requestEpoch: state.requestEpoch + 1,
        categoriesByKey: {},
        passagePagesCache: {},
        passagesTimestamp: 0,
        passageDetailCache: {},
        readingStats: null,
      }));
      return;
    }
    if (scope === "categories") {
      removeSessionSwr(READING_CATEGORIES_SESSION_KEY);
      set({ categoriesByKey: {} });
      return;
    }
    if (scope === "pages") {
      removeSessionSwr(READING_PAGES_SESSION_KEY);
      set({ passagePagesCache: {} });
      return;
    }
    if (scope === "passages") {
      set({ passagesTimestamp: 0 });
    }
    if (scope === "detail") {
      set({ passageDetailCache: {} });
    }
    if (scope === "progress") {
      set({ readingStats: null });
    }
  },
}));

registerSessionStoreHooks("readingCatalogStore", {
  onPurgeSession: () => {
    const store = useReadingCatalogStore.getState();
    store.invalidateCache("all");
    store.resetForUser(null);
  },
  onAccountChanged: ({ nextUserId, isSameAccount, isSameRealAccountF5 }) => {
    const store = useReadingCatalogStore.getState();
    if (!isSameAccount && !isSameRealAccountF5) {
      store.invalidateCache("all");
    }
    if (!isSameAccount) {
      store.resetForUser(nextUserId);
      if (typeof window !== "undefined") {
        void store.fetchReadingProgress({ forceRefresh: true }).catch(() => {});
      }
    }
  },
});
