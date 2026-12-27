import { create } from "zustand";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import {
  CachedMultiPageChainResult,
  mergeDedupeById,
  readSessionSwr,
  removeSessionSwr,
  resolveCachedMultiPageChain,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";
import {
  GrammarCategorySummary,
  GrammarTopicCatalogCard,
  aggregateGrammarProgressMap,
  normalizeGrammarCategorySlug,
  pickGrammarTopicCatalogCard,
} from "@/features/grammar/data/grammarCatalogTaxonomy";
import { useGrammarProgressStore } from "./grammarProgressStore";

export const GRAMMAR_CATALOG_CACHE_VERSION = "v1";
export const GRAMMAR_CATALOG_STALE_TIME_MS = 300_000;
export const GRAMMAR_CATEGORIES_SESSION_KEY = "xp_swr_grammar_categories_v1";
export const GRAMMAR_PAGES_SESSION_KEY = "xp_swr_grammar_pages_v1";

export interface GrammarCategorySummaryResult {
  categories: GrammarCategorySummary[];
  totalTopics: number;
  completedCount: number;
  accuracy: number;
  progressList: Array<{ topicId: string; score: number }>;
}

export interface GrammarTopicsPageResult {
  category: string;
  level: string;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
  topics: GrammarTopicCatalogCard[];
}

export interface GrammarTopicPageQueryParams {
  category?: string;
  level?: string;
  search?: string;
  page?: number;
  limit?: number;
  userId?: string | null;
}

export interface CachedGrammarEntry<T> {
  data: T;
  timestamp: number;
  userId: string | null;
  version: string;
}

export interface GrammarCacheSnapshot<T> {
  data: T;
  timestamp: number;
  isStale: boolean;
  isFresh: boolean;
}

export function isGrammarEntryStale(
  timestamp: number,
  maxAgeMs = GRAMMAR_CATALOG_STALE_TIME_MS
): boolean {
  if (!timestamp || !Number.isFinite(timestamp)) return true;
  return Date.now() - timestamp > maxAgeMs;
}

function getEffectiveGrammarUserScope(userId?: string | null): string | null {
  return isAuthenticatedUserId(userId) ? userId!.trim() : null;
}

export function buildGrammarCategoriesSwrKey(userId?: string | null): string {
  const userScope = getEffectiveGrammarUserScope(userId) || "guest";
  return `${GRAMMAR_CATALOG_CACHE_VERSION}__${userScope}__grammar_cats`;
}

export function buildGrammarTopicPageCacheKey(
  params: GrammarTopicPageQueryParams
): string {
  const userScope = getEffectiveGrammarUserScope(params.userId) || "guest";
  const normCategory = normalizeGrammarCategorySlug(params.category);
  const normLevel = normalizeGrammarCategorySlug(params.level);
  const normSearch = (params.search || "").trim().toLowerCase();
  const normPage = params.page && params.page > 0 ? params.page : 1;
  const normLimit = params.limit && params.limit > 0 ? params.limit : 8;
  return `${GRAMMAR_CATALOG_CACHE_VERSION}__${userScope}__grammar__cat:${normCategory}__lvl:${normLevel}__q:${normSearch}__p:${normPage}__l:${normLimit}`;
}

export function resolveCachedGrammarPagesChain(
  topicPagesCache: Record<string, CachedGrammarEntry<GrammarTopicsPageResult>>,
  params: Omit<GrammarTopicPageQueryParams, "page">
): CachedMultiPageChainResult<GrammarTopicCatalogCard> | null {
  const effectiveUserId = getEffectiveGrammarUserScope(params.userId);
  const limit = params.limit && params.limit > 0 ? params.limit : 8;
  return resolveCachedMultiPageChain({
    cacheMap: topicPagesCache,
    expectedUserId: effectiveUserId,
    buildKeyForPage: (page) =>
      buildGrammarTopicPageCacheKey({
        ...params,
        page,
        limit,
        userId: effectiveUserId,
      }),
    extractItems: (data) => data.topics,
    extractTotal: (data) => data.total,
    extractHasMore: (data, count, total) =>
      Boolean(data.hasMore) && count < total,
    isStale: isGrammarEntryStale,
  });
}

export { mergeDedupeById as mergeDedupeGrammarTopics };

function createGrammarAbortError(): Error {
  const err = new Error("Aborted");
  err.name = "AbortError";
  return err;
}

const activeGrammarControllers = new Set<AbortController>();
let didHydrateGrammarSession = false;

function registerGrammarEpochController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeGrammarControllers.add(controller);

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
      activeGrammarControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

function abortActiveGrammarControllers(): void {
  for (const controller of Array.from(activeGrammarControllers)) {
    try {
      controller.abort();
    } catch {}
  }
  activeGrammarControllers.clear();
}

function isValidGrammarCategoriesEntry(
  val: unknown
): val is CachedGrammarEntry<GrammarCategorySummaryResult> {
  if (!val || typeof val !== "object") return false;
  const entry = val as Record<string, unknown>;
  if (
    typeof entry.timestamp !== "number" ||
    entry.version !== GRAMMAR_CATALOG_CACHE_VERSION
  ) {
    return false;
  }
  const data = entry.data as Record<string, unknown> | undefined;
  return Boolean(data && typeof data === "object" && Array.isArray(data.categories));
}

function isValidGrammarPageEntry(
  val: unknown
): val is CachedGrammarEntry<GrammarTopicsPageResult> {
  if (!val || typeof val !== "object") return false;
  const entry = val as Record<string, unknown>;
  if (
    typeof entry.timestamp !== "number" ||
    entry.version !== GRAMMAR_CATALOG_CACHE_VERSION
  ) {
    return false;
  }
  const data = entry.data as Record<string, unknown> | undefined;
  return Boolean(
    data &&
      typeof data === "object" &&
      Array.isArray(data.topics) &&
      typeof data.total === "number"
  );
}

function sanitizeHydratedGrammarCategories(
  rawMap: Record<string, unknown> | null
): Record<string, CachedGrammarEntry<GrammarCategorySummaryResult>> {
  if (!rawMap) return {};
  const next: Record<string, CachedGrammarEntry<GrammarCategorySummaryResult>> = {};
  for (const [key, entry] of Object.entries(rawMap)) {
    if (
      key.startsWith(`${GRAMMAR_CATALOG_CACHE_VERSION}__`) &&
      isValidGrammarCategoriesEntry(entry)
    ) {
      next[key] = entry;
    }
  }
  return next;
}

function sanitizeHydratedGrammarPages(
  rawMap: Record<string, unknown> | null
): Record<string, CachedGrammarEntry<GrammarTopicsPageResult>> {
  if (!rawMap) return {};
  const next: Record<string, CachedGrammarEntry<GrammarTopicsPageResult>> = {};
  for (const [key, entry] of Object.entries(rawMap)) {
    if (
      key.startsWith(`${GRAMMAR_CATALOG_CACHE_VERSION}__`) &&
      isValidGrammarPageEntry(entry)
    ) {
      next[key] = {
        ...entry,
        data: {
          ...entry.data,
          topics: entry.data.topics.map(pickGrammarTopicCatalogCard),
        },
      };
    }
  }
  return trimSessionSwrMap(next, 48);
}

export interface GrammarCatalogStoreState {
  hasClientHydrated: boolean;
  requestEpoch: number;
  ownerUserId: string | null;
  categoriesByKey: Record<string, CachedGrammarEntry<GrammarCategorySummaryResult>>;
  topicPagesCache: Record<string, CachedGrammarEntry<GrammarTopicsPageResult>>;

  hydrateGrammarSessionCaches: () => void;
  markClientHydrated: () => void;

  getCachedGrammarCategoriesSnapshot: (
    userId?: string | null
  ) => GrammarCacheSnapshot<GrammarCategorySummaryResult> | null;
  getCachedGrammarTopicsSnapshot: (
    params: GrammarTopicPageQueryParams
  ) => GrammarCacheSnapshot<GrammarTopicsPageResult> | null;

  fetchGrammarCategories: (options?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<GrammarCategorySummaryResult>;
  fetchGrammarCategoryTopics: (
    params: GrammarTopicPageQueryParams,
    options?: { forceRefresh?: boolean; signal?: AbortSignal }
  ) => Promise<GrammarTopicsPageResult>;

  markGrammarCachesStale: (topicId?: string) => void;
  resetUserSession: (nextUserId?: string | null) => void;
  invalidateCache: (scope?: "all" | "categories" | "pages") => void;
}

export const useGrammarCatalogStore = create<GrammarCatalogStoreState>((set, get) => ({
  hasClientHydrated: false,
  requestEpoch: 0,
  ownerUserId: null,
  categoriesByKey: {},
  topicPagesCache: {},

  hydrateGrammarSessionCaches: () => {
    if (typeof window === "undefined") return;
    if (didHydrateGrammarSession && get().hasClientHydrated) return;

    const rawCats = readSessionSwr<Record<string, unknown>>(GRAMMAR_CATEGORIES_SESSION_KEY);
    const rawPages = readSessionSwr<Record<string, unknown>>(GRAMMAR_PAGES_SESSION_KEY);
    const cats = sanitizeHydratedGrammarCategories(rawCats);
    const pages = sanitizeHydratedGrammarPages(rawPages);

    didHydrateGrammarSession = true;
    if (Object.keys(cats).length === 0 && Object.keys(pages).length === 0) return;

    set((state) => ({
      categoriesByKey: { ...cats, ...state.categoriesByKey },
      topicPagesCache: trimSessionSwrMap({ ...pages, ...state.topicPagesCache }, 48),
    }));
  },

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  getCachedGrammarCategoriesSnapshot: (userId = null) => {
    const effectiveUserId = getEffectiveGrammarUserScope(userId);
    const key = buildGrammarCategoriesSwrKey(effectiveUserId);
    const entry = get().categoriesByKey[key];
    if (
      !entry ||
      entry.userId !== effectiveUserId ||
      !Array.isArray(entry.data?.categories) ||
      entry.data.categories.length === 0
    ) {
      return null;
    }
    const isStale = isGrammarEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale,
      isFresh: !isStale,
    };
  },

  getCachedGrammarTopicsSnapshot: (params) => {
    const effectiveUserId = getEffectiveGrammarUserScope(params.userId);
    const key = buildGrammarTopicPageCacheKey({
      ...params,
      userId: effectiveUserId,
    });
    const entry = get().topicPagesCache[key];
    if (
      !entry ||
      entry.userId !== effectiveUserId ||
      !Array.isArray(entry.data?.topics)
    ) {
      return null;
    }
    const isStale = isGrammarEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale,
      isFresh: !isStale,
    };
  },

  fetchGrammarCategories: async (options = {}) => {
    get().hydrateGrammarSessionCaches();
    const {
      userId = null,
      forceRefresh = false,
      signal: externalSignal,
    } = options;
    if (externalSignal?.aborted) {
      throw createGrammarAbortError();
    }

    const effectiveUserId = getEffectiveGrammarUserScope(userId);
    const cacheKey = buildGrammarCategoriesSwrKey(effectiveUserId);
    const cached = get().categoriesByKey[cacheKey];

    if (
      cached &&
      cached.userId === effectiveUserId &&
      cached.data?.categories?.length > 0 &&
      !isGrammarEntryStale(cached.timestamp) &&
      !forceRefresh
    ) {
      return cached.data;
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerGrammarEpochController(externalSignal);

    try {
      const res = await fetch("/api/grammar/categories", {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createGrammarAbortError();
      }
      if (!res.ok) {
        throw new Error(`Grammar categories API returned status ${res.status}`);
      }
      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createGrammarAbortError();
      }
      if (!json?.success || !Array.isArray(json.categories)) {
        throw new Error(json?.error || "Invalid grammar categories payload");
      }

      const sortedCategories: GrammarCategorySummary[] = [...json.categories].sort(
        (a: GrammarCategorySummary, b: GrammarCategorySummary) =>
          (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
      );

      const rawProgressList: Array<{ topicId: string; score: number }> = Array.isArray(
        json.progressList
      )
        ? json.progressList
            .filter(
              (item: unknown): item is { topicId: string; score: number } =>
                Boolean(
                  item &&
                    typeof item === "object" &&
                    typeof (item as { topicId?: unknown }).topicId === "string"
                )
            )
            .map((item: { topicId: string; score: unknown }) => ({
              topicId: item.topicId,
              score: typeof item.score === "number" ? item.score : 0,
            }))
        : [];

      const summary: GrammarCategorySummaryResult = {
        categories: sortedCategories,
        totalTopics:
          typeof json.totalTopics === "number"
            ? json.totalTopics
            : sortedCategories.reduce((acc, c) => acc + (c.topicsCount || 0), 0),
        completedCount:
          typeof json.completedCount === "number" ? json.completedCount : 0,
        accuracy: typeof json.accuracy === "number" ? json.accuracy : 0,
        progressList: rawProgressList,
      };

      if (effectiveUserId && rawProgressList.length > 0) {
        try {
          useGrammarProgressStore
            .getState()
            .hydrateFromServer(rawProgressList, effectiveUserId);
        } catch {}
      }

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
              version: GRAMMAR_CATALOG_CACHE_VERSION,
            },
          },
          12
        );
        writeSessionSwr(GRAMMAR_CATEGORIES_SESSION_KEY, nextCategories);
        return {
          ownerUserId: effectiveUserId,
          categoriesByKey: nextCategories,
        };
      });

      return summary;
    } finally {
      cleanup();
    }
  },

  fetchGrammarCategoryTopics: async (params, options = {}) => {
    get().hydrateGrammarSessionCaches();
    const { forceRefresh = false, signal: externalSignal } = options;
    if (externalSignal?.aborted) {
      throw createGrammarAbortError();
    }

    const effectiveUserId = getEffectiveGrammarUserScope(params.userId);
    const cacheKey = buildGrammarTopicPageCacheKey({
      ...params,
      userId: effectiveUserId,
    });
    const existing = get().topicPagesCache[cacheKey];

    if (
      existing &&
      existing.userId === effectiveUserId &&
      !isGrammarEntryStale(existing.timestamp) &&
      !forceRefresh
    ) {
      return existing.data;
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerGrammarEpochController(externalSignal);

    try {
      const qs = new URLSearchParams();
      if (params.category && params.category !== "all") {
        qs.set("category", params.category);
      }
      if (params.level && params.level !== "all") {
        qs.set("level", params.level);
      }
      if (params.search?.trim()) qs.set("search", params.search.trim());
      qs.set("page", String(params.page && params.page > 0 ? params.page : 1));
      qs.set("limit", String(params.limit && params.limit > 0 ? params.limit : 8));

      const res = await fetch(`/api/grammar/topics?${qs.toString()}`, {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createGrammarAbortError();
      }
      if (!res.ok) {
        throw new Error(`Grammar topics API returned status ${res.status}`);
      }
      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createGrammarAbortError();
      }
      if (!json?.success || !Array.isArray(json.topics)) {
        throw new Error(json?.error || "Invalid grammar topics payload");
      }

      const compactTopics = json.topics.map((item: Record<string, unknown>) =>
        pickGrammarTopicCatalogCard(item)
      );

      if (effectiveUserId) {
        const progressEntries = compactTopics
          .filter(
            (t: GrammarTopicCatalogCard) =>
              typeof t.score === "number" || Boolean(t.completed)
          )
          .map((t: GrammarTopicCatalogCard) => ({
            topicId: t.id,
            score: typeof t.score === "number" ? t.score : t.completed ? 100 : 0,
          }));
        if (progressEntries.length > 0) {
          try {
            const agg = aggregateGrammarProgressMap(progressEntries);
            useGrammarProgressStore.getState().hydrateFromServer(
              Object.entries(agg).map(([topicId, v]) => ({
                topicId,
                score: v.score,
              })),
              effectiveUserId
            );
          } catch {}
        }
      }

      const payload: GrammarTopicsPageResult = {
        category: json.category || params.category || "all",
        level: json.level || params.level || "all",
        total: typeof json.total === "number" ? json.total : compactTopics.length,
        page: typeof json.page === "number" ? json.page : params.page || 1,
        limit: typeof json.limit === "number" ? json.limit : params.limit || 8,
        totalPages: typeof json.totalPages === "number" ? json.totalPages : 1,
        hasMore: Boolean(json.hasMore),
        topics: compactTopics,
      };

      const now = Date.now();
      set((state) => {
        if (startEpoch !== state.requestEpoch || signal.aborted) return {};
        const nextPages = trimSessionSwrMap(
          {
            ...state.topicPagesCache,
            [cacheKey]: {
              data: payload,
              timestamp: now,
              userId: effectiveUserId,
              version: GRAMMAR_CATALOG_CACHE_VERSION,
            },
          },
          48
        );
        writeSessionSwr(GRAMMAR_PAGES_SESSION_KEY, nextPages);
        return {
          ownerUserId: effectiveUserId,
          topicPagesCache: nextPages,
        };
      });

      return payload;
    } finally {
      cleanup();
    }
  },

  markGrammarCachesStale: (_topicId?: string) => {
    void _topicId;
    set((state) => {
      const nextCats: Record<string, CachedGrammarEntry<GrammarCategorySummaryResult>> = {};
      for (const [k, entry] of Object.entries(state.categoriesByKey)) {
        nextCats[k] = { ...entry, timestamp: 0 };
      }
      const nextPages: Record<string, CachedGrammarEntry<GrammarTopicsPageResult>> = {};
      for (const [k, entry] of Object.entries(state.topicPagesCache)) {
        nextPages[k] = { ...entry, timestamp: 0 };
      }
      writeSessionSwr(GRAMMAR_CATEGORIES_SESSION_KEY, nextCats);
      writeSessionSwr(GRAMMAR_PAGES_SESSION_KEY, nextPages);
      return {
        categoriesByKey: nextCats,
        topicPagesCache: nextPages,
      };
    });
  },

  resetUserSession: (nextUserId = null) => {
    const normalizedNext = getEffectiveGrammarUserScope(nextUserId);
    const prevOwner = get().ownerUserId;
    const isAccountSwitch = Boolean(
      !normalizedNext || (prevOwner && prevOwner !== normalizedNext)
    );
    if (isAccountSwitch) {
      abortActiveGrammarControllers();
      didHydrateGrammarSession = false;
      removeSessionSwr(GRAMMAR_CATEGORIES_SESSION_KEY);
      removeSessionSwr(GRAMMAR_PAGES_SESSION_KEY);
    }

    set((state) => ({
      ownerUserId: normalizedNext,
      ...(isAccountSwitch
        ? {
            requestEpoch: state.requestEpoch + 1,
            categoriesByKey: {},
            topicPagesCache: {},
          }
        : {}),
    }));
  },

  invalidateCache: (scope = "all") => {
    if (scope === "all") {
      abortActiveGrammarControllers();
      didHydrateGrammarSession = false;
      removeSessionSwr(GRAMMAR_CATEGORIES_SESSION_KEY);
      removeSessionSwr(GRAMMAR_PAGES_SESSION_KEY);
      set((state) => ({
        requestEpoch: state.requestEpoch + 1,
        categoriesByKey: {},
        topicPagesCache: {},
      }));
      return;
    }
    if (scope === "categories") {
      removeSessionSwr(GRAMMAR_CATEGORIES_SESSION_KEY);
      set({ categoriesByKey: {} });
      return;
    }
    if (scope === "pages") {
      removeSessionSwr(GRAMMAR_PAGES_SESSION_KEY);
      set({ topicPagesCache: {} });
    }
  },
}));
