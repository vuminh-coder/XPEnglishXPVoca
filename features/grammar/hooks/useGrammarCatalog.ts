"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { inOrder, topDown } from "@/shared/lib/topDown";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { useUserStore } from "@/stores/userStore";
import {
  useGrammarProgressStore,
  GrammarFilterLevel,
} from "@/stores/grammarProgressStore";
import {
  buildGrammarCategoriesSwrKey,
  buildGrammarTopicPageCacheKey,
  mergeDedupeGrammarTopics,
  resolveCachedGrammarPagesChain,
  useGrammarCatalogStore,
} from "@/stores/grammarCatalogStore";
import {
  GRAMMAR_SECTION_PAGE_SIZE,
  GrammarCategorySlug,
  GrammarCategorySummary,
  GrammarTopicCatalogCard,
  getDefaultGrammarCategories,
  normalizeGrammarCategorySlug,
} from "../data/grammarCatalogTaxonomy";
import { GRAMMAR_TOPICS } from "../data/grammarTopics";
import type { GrammarCategoryFetchState } from "../components/catalog/GrammarTopicGrid";

export type { GrammarFilterLevel };

const ALL_GRAMMAR_CATEGORY_LIMIT = 100;

function readGrammarCategoryFromUrl(): GrammarFilterLevel | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("category");
    if (!raw) return null;
    const norm = normalizeGrammarCategorySlug(raw);
    return norm === "all" ? null : norm;
  } catch {
    return null;
  }
}

function isAbortError(err: unknown): boolean {
  return (
    Boolean(err) &&
    typeof err === "object" &&
    ((err as { name?: string }).name === "AbortError" ||
      String((err as { message?: string }).message || "")
        .toLowerCase()
        .includes("abort"))
  );
}

export function useGrammarCatalog() {
  const { user, isAuthenticated, isCheckingSession, hasCheckedSession } =
    useUserStore();
  const isAuthenticatedUser = Boolean(
    isAuthenticated && isAuthenticatedUserId(user?.id)
  );
  const isAuthResolved = hasCheckedSession || isAuthenticatedUser;
  const cacheUserId = isAuthResolved && isAuthenticatedUser ? user!.id!.trim() : null;
  const showCardProgress = !isCheckingSession && isAuthResolved;

  const storeActiveLevel = useGrammarProgressStore(
    (s) => s.catalogFilters.activeLevel
  );
  const setStoreActiveLevel = useGrammarProgressStore((s) => s.setActiveLevel);
  const searchQuery = useGrammarProgressStore(
    (s) => s.catalogFilters.searchQuery
  );
  const setSearchQuery = useGrammarProgressStore((s) => s.setSearchQuery);

  const {
    completedTopicIds,
    inProgressTopicIds,
    quizScores,
    getTopicStatus: getProgressStoreStatus,
    getCompletedCount,
    getAverageAccuracy,
  } = useGrammarProgressStore();

  const {
    hasClientHydrated,
    categoriesByKey,
    topicPagesCache,
    fetchGrammarCategories,
    fetchGrammarCategoryTopics,
    markGrammarCachesStale,
  } = useGrammarCatalogStore();

  const hasMounted = typeof window !== "undefined" ? hasClientHydrated : false;
  const [urlCategoryOverride, setUrlCategoryOverride] =
    useState<GrammarFilterLevel | null>(() =>
      typeof window !== "undefined" ? readGrammarCategoryFromUrl() : null
    );
  const [manualRefreshTick, setManualRefreshTick] = useState(0);

  useEffect(() => {
    const store = useGrammarCatalogStore.getState();
    store.hydrateGrammarSessionCaches();
    store.markClientHydrated();
  }, []);

  const activeLevel: GrammarFilterLevel = urlCategoryOverride ?? storeActiveLevel;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const fromUrl = readGrammarCategoryFromUrl() ?? "all";
      setUrlCategoryOverride(null);
      setStoreActiveLevel(fromUrl);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [setStoreActiveLevel]);

  const buildCategoryHref = useCallback((slug: GrammarFilterLevel) => {
    if (typeof window === "undefined") {
      return slug === "all"
        ? "/study/grammar"
        : `/study/grammar?category=${encodeURIComponent(slug)}`;
    }
    const url = new URL(window.location.href);
    if (slug === "all") {
      url.searchParams.delete("category");
    } else {
      url.searchParams.set("category", slug);
    }
    const qs = url.searchParams.toString();
    return `${url.pathname}${qs ? `?${qs}` : ""}`;
  }, []);

  const pushCategoryUrl = useCallback(
    (slug: GrammarFilterLevel) => {
      if (typeof window === "undefined") return;
      try {
        window.history.pushState(window.history.state, "", buildCategoryHref(slug));
      } catch {}
    },
    [buildCategoryHref]
  );

  const handleSelectLevelTab = useCallback(
    (level: GrammarFilterLevel) => {
      setUrlCategoryOverride(null);
      setStoreActiveLevel(level);
      pushCategoryUrl(level);
    },
    [setStoreActiveLevel, pushCategoryUrl]
  );

  const selectCategoryView = useCallback(
    (slug: GrammarCategorySlug) => {
      setUrlCategoryOverride(null);
      setStoreActiveLevel(slug);
      pushCategoryUrl(slug);
    },
    [setStoreActiveLevel, pushCategoryUrl]
  );

  const isDefaultCarouselMode =
    activeLevel === "all" && searchQuery.trim() === "";

  const categorySummaryData = useMemo(() => {
    const key = buildGrammarCategoriesSwrKey(cacheUserId);
    const entry = hasMounted ? categoriesByKey[key] : undefined;
    if (entry && entry.userId === cacheUserId && entry.data?.categories?.length) {
      return entry.data;
    }
    const defs = getDefaultGrammarCategories();
    return {
      categories: defs,
      totalTopics: defs.reduce((s, c) => s + c.topicsCount, 0),
      completedCount: 0,
      accuracy: 0,
      progressList: [] as Array<{ topicId: string; score: number }>,
    };
  }, [hasMounted, categoriesByKey, cacheUserId]);

  const orderedCategories = useMemo<GrammarCategorySummary[]>(
    () =>
      [...categorySummaryData.categories].sort(
        (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
      ),
    [categorySummaryData.categories]
  );

  const overviewSignature = useMemo(
    () => `grammar_overview__${cacheUserId || "guest"}`,
    [cacheUserId]
  );

  const singleFilterSignature = useMemo(
    () =>
      `grammar_single__${activeLevel}__${searchQuery.trim().toLowerCase()}__${cacheUserId || "guest"}`,
    [activeLevel, searchQuery, cacheUserId]
  );

  const [sectionStatesBySig, setSectionStatesBySig] = useState<
    Record<string, Record<string, GrammarCategoryFetchState>>
  >({});
  const [singleViewStateBySig, setSingleViewStateBySig] = useState<{
    signature: string;
    state: GrammarCategoryFetchState;
  } | null>(null);

  const sequenceGenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightLoadMoreRef = useRef<Set<string>>(new Set());
  const lastManualTickRef = useRef(0);

  const commitSectionState = useCallback(
    (sig: string, slug: string, next: GrammarCategoryFetchState) => {
      setSectionStatesBySig((prev) => ({
        ...prev,
        [sig]: {
          ...(prev[sig] || {}),
          [slug]: next,
        },
      }));
    },
    []
  );

  // Strict top-down SWR + inOrder sequential reveal loader
  useEffect(() => {
    const store = useGrammarCatalogStore.getState();
    store.hydrateGrammarSessionCaches();

    // Inspect both render-closure auth and live Zustand state so deferred effects never fetch with a stale "guest" scope
    const liveAuth = useUserStore.getState();
    const liveResolved =
      liveAuth.hasCheckedSession ||
      Boolean(liveAuth.isAuthenticated && isAuthenticatedUserId(liveAuth.user?.id));
    const liveCacheUserId =
      liveResolved && liveAuth.isAuthenticated && isAuthenticatedUserId(liveAuth.user?.id)
        ? liveAuth.user!.id!
        : null;
    if (
      (isCheckingSession && !isAuthResolved) ||
      (liveAuth.isCheckingSession && !liveResolved) ||
      liveCacheUserId !== cacheUserId ||
      liveResolved !== isAuthResolved
    ) {
      return;
    }
    const storedUid =
      typeof window !== "undefined"
        ? window.localStorage?.getItem("xp_voca_active_userId")
        : null;
    if (!isAuthResolved && storedUid && isAuthenticatedUserId(storedUid)) {
      return;
    }

    const forceTriggered = manualRefreshTick > lastManualTickRef.current;
    lastManualTickRef.current = manualRefreshTick;

    abortControllerRef.current?.abort();
    inFlightLoadMoreRef.current.clear();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++sequenceGenRef.current;

    const run = () => {
      if (signal.aborted || sequenceGenRef.current !== currentGen) return;

      const latestStore = useGrammarCatalogStore.getState();
      const catsSnapshot = latestStore.getCachedGrammarCategoriesSnapshot(cacheUserId);
      if (!catsSnapshot || catsSnapshot.isStale || forceTriggered) {
        void fetchGrammarCategories({
          userId: cacheUserId,
          forceRefresh: Boolean(catsSnapshot?.isStale || forceTriggered),
          signal,
        }).catch(() => {});
      }

      if (!isDefaultCarouselMode) {
        const singleSnap = latestStore.getCachedGrammarTopicsSnapshot({
          category: activeLevel,
          level: activeLevel,
          search: searchQuery.trim(),
          limit: ALL_GRAMMAR_CATEGORY_LIMIT,
          userId: cacheUserId,
        });

        if (singleSnap && !forceTriggered) {
          setSingleViewStateBySig({
            signature: singleFilterSignature,
            state: {
              status: "success",
              items: singleSnap.data.topics,
              total: singleSnap.data.total,
              loadedPage: 1,
              hasMore: false,
            },
          });
          if (singleSnap.isFresh) return;
        } else if (!singleSnap) {
          setSingleViewStateBySig({
            signature: singleFilterSignature,
            state: {
              status: "loading",
              items: [],
              total: 0,
              loadedPage: 0,
              hasMore: false,
            },
          });
        }

        void fetchGrammarCategoryTopics(
          {
            category: activeLevel,
            level: activeLevel,
            search: searchQuery.trim(),
            limit: ALL_GRAMMAR_CATEGORY_LIMIT,
            userId: cacheUserId,
          },
          { forceRefresh: Boolean(singleSnap?.isStale || forceTriggered), signal }
        ).then(
          (res) => {
            if (signal.aborted || sequenceGenRef.current !== currentGen) return;
            setSingleViewStateBySig({
              signature: singleFilterSignature,
              state: {
                status: "success",
                items: res.topics,
                total: res.total,
                loadedPage: 1,
                hasMore: false,
              },
            });
          },
          (err) => {
            if (
              signal.aborted ||
              isAbortError(err) ||
              sequenceGenRef.current !== currentGen
            ) {
              return;
            }
            if (singleSnap) return;
            setSingleViewStateBySig({
              signature: singleFilterSignature,
              state: {
                status: "error",
                items: [],
                total: 0,
                loadedPage: 0,
                hasMore: false,
                error: "Chưa tải được danh sách chuyên đề này. Hãy thử lại.",
              },
            });
          }
        );
        return;
      }

      const categoriesToLoad = catsSnapshot?.data?.categories?.length
        ? [...catsSnapshot.data.categories].sort(
            (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
          )
        : getDefaultGrammarCategories();

      const chainsBySlug: Record<
        string,
        ReturnType<typeof resolveCachedGrammarPagesChain>
      > = {};
      const initialMap: Record<string, GrammarCategoryFetchState> = {};
      let allFresh = !forceTriggered;

      for (const cat of categoriesToLoad) {
        const chain = resolveCachedGrammarPagesChain(latestStore.topicPagesCache, {
          category: cat.slug,
          level: cat.slug,
          search: "",
          limit: GRAMMAR_SECTION_PAGE_SIZE,
          userId: cacheUserId,
        });
        chainsBySlug[cat.slug] = chain;
        if (chain) {
          initialMap[cat.slug] = {
            status: "success",
            items: chain.items,
            total: chain.total,
            loadedPage: chain.loadedPage,
            hasMore: chain.hasMore,
          };
          if (chain.isStale) allFresh = false;
        } else {
          initialMap[cat.slug] = {
            status: "loading",
            items: [],
            total: 0,
            loadedPage: 0,
            hasMore: false,
          };
          allFresh = false;
        }
      }

      setSectionStatesBySig((prev) => ({
        ...prev,
        [overviewSignature]: initialMap,
      }));

      if (allFresh) return;

      let previousReveal: Promise<unknown> = Promise.resolve();
      for (const cat of categoriesToLoad) {
        const chain = chainsBySlug[cat.slug];
        if (chain?.isFresh && !forceTriggered) {
          previousReveal = inOrder(previousReveal, Promise.resolve());
          continue;
        }

        const catPromise = fetchGrammarCategoryTopics(
          {
            category: cat.slug,
            level: cat.slug,
            search: "",
            page: 1,
            limit: GRAMMAR_SECTION_PAGE_SIZE,
            userId: cacheUserId,
          },
          { forceRefresh: Boolean(chain?.isStale || forceTriggered), signal }
        ).then(
          (res) => ({ ok: true as const, res }),
          (err) => ({ ok: false as const, err })
        );

        previousReveal = inOrder(previousReveal, catPromise).then((outcome) => {
          if (signal.aborted || sequenceGenRef.current !== currentGen) return;
          if (outcome.ok) {
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[overviewSignature] || {};
              const existing = currentSigMap[cat.slug];
              if (
                existing &&
                existing.status === "success" &&
                !forceTriggered &&
                existing.loadedPage > 1 &&
                existing.items.length > outcome.res.topics.length
              ) {
                const merged = mergeDedupeGrammarTopics(
                  existing.items,
                  outcome.res.topics
                );
                const nextTotal = Math.max(outcome.res.total, merged.length);
                return {
                  ...prev,
                  [overviewSignature]: {
                    ...currentSigMap,
                    [cat.slug]: {
                      ...existing,
                      items: merged,
                      total: nextTotal,
                      hasMore: merged.length < nextTotal && Boolean(existing.hasMore),
                    },
                  },
                };
              }
              const items = outcome.res.topics;
              const nextTotal = Math.max(outcome.res.total, items.length);
              const nextHasMore =
                Boolean(outcome.res.hasMore) && items.length < nextTotal;
              return {
                ...prev,
                [overviewSignature]: {
                  ...currentSigMap,
                  [cat.slug]: {
                    status: "success",
                    items,
                    total: nextTotal,
                    loadedPage: 1,
                    hasMore: nextHasMore,
                  },
                },
              };
            });
          } else {
            if (isAbortError(outcome.err) || chain) return;
            commitSectionState(overviewSignature, cat.slug, {
              status: "error",
              items: [],
              total: 0,
              loadedPage: 0,
              hasMore: false,
              error: "Chưa tải được mục chuyên đề này. Hãy thử lại.",
            });
          }
        });
      }
    };

    if (!searchQuery.trim()) {
      run();
      return () => {
        controller.abort();
      };
    }

    const timer = setTimeout(run, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    isDefaultCarouselMode,
    activeLevel,
    searchQuery,
    cacheUserId,
    isAuthResolved,
    isCheckingSession,
    overviewSignature,
    singleFilterSignature,
    manualRefreshTick,
    fetchGrammarCategories,
    fetchGrammarCategoryTopics,
    commitSectionState,
  ]);

  const retryCategory = useCallback(
    (slug: GrammarCategorySlug) => {
      commitSectionState(overviewSignature, slug, {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 0,
        hasMore: false,
      });

      void fetchGrammarCategoryTopics(
        {
          category: slug,
          level: slug,
          search: "",
          page: 1,
          limit: GRAMMAR_SECTION_PAGE_SIZE,
          userId: cacheUserId,
        },
        { forceRefresh: true }
      ).then(
        (res) => {
          const items = res.topics;
          const nextTotal = Math.max(res.total, items.length);
          commitSectionState(overviewSignature, slug, {
            status: "success",
            items,
            total: nextTotal,
            loadedPage: 1,
            hasMore: Boolean(res.hasMore) && items.length < nextTotal,
          });
        },
        () => {
          commitSectionState(overviewSignature, slug, {
            status: "error",
            items: [],
            total: 0,
            loadedPage: 0,
            hasMore: false,
            error: "Chưa tải được mục chuyên đề này. Hãy thử lại.",
          });
        }
      );
    },
    [overviewSignature, commitSectionState, fetchGrammarCategoryTopics, cacheUserId]
  );

  const retrySingleView = useCallback(() => {
    setSingleViewStateBySig({
      signature: singleFilterSignature,
      state: {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 0,
        hasMore: false,
      },
    });

    void fetchGrammarCategoryTopics(
      {
        category: activeLevel,
        level: activeLevel,
        search: searchQuery.trim(),
        limit: ALL_GRAMMAR_CATEGORY_LIMIT,
        userId: cacheUserId,
      },
      { forceRefresh: true }
    ).then(
      (res) => {
        setSingleViewStateBySig({
          signature: singleFilterSignature,
          state: {
            status: "success",
            items: res.topics,
            total: res.total,
            loadedPage: 1,
            hasMore: false,
          },
        });
      },
      () => {
        setSingleViewStateBySig({
          signature: singleFilterSignature,
          state: {
            status: "error",
            items: [],
            total: 0,
            loadedPage: 0,
            hasMore: false,
            error: "Chưa tải được danh sách chuyên đề này. Hãy thử lại.",
          },
        });
      }
    );
  }, [
    activeLevel,
    searchQuery,
    cacheUserId,
    singleFilterSignature,
    fetchGrammarCategoryTopics,
  ]);

  const activeOverviewStates = useMemo<Record<string, GrammarCategoryFetchState>>(() => {
    const localMap = sectionStatesBySig[overviewSignature];
    const resolved: Record<string, GrammarCategoryFetchState> = {};
    const expectedScope = cacheUserId?.trim() || null;

    for (const cat of orderedCategories) {
      if (localMap?.[cat.slug]) {
        resolved[cat.slug] = localMap[cat.slug];
        continue;
      }
      if (hasMounted) {
        const chain = resolveCachedGrammarPagesChain(topicPagesCache, {
          category: cat.slug,
          level: cat.slug,
          search: "",
          limit: GRAMMAR_SECTION_PAGE_SIZE,
          userId: expectedScope,
        });
        if (chain) {
          resolved[cat.slug] = {
            status: "success",
            items: chain.items,
            total: chain.total,
            loadedPage: chain.loadedPage,
            hasMore: chain.hasMore,
          };
          continue;
        }
      }
      resolved[cat.slug] = {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 0,
        hasMore: false,
      };
    }
    return resolved;
  }, [
    sectionStatesBySig,
    overviewSignature,
    orderedCategories,
    hasMounted,
    cacheUserId,
    topicPagesCache,
  ]);

  const activeOverviewStatesRef = useRef(activeOverviewStates);
  useEffect(() => {
    activeOverviewStatesRef.current = activeOverviewStates;
  }, [activeOverviewStates]);

  // Horizontal on-demand silent loader: ONLY triggered when user swipes/clicks right on a grammar shelf
  const loadMoreGrammarCategory = useCallback(
    (
      slug: GrammarCategorySlug,
      forceRetry = false,
      snapshot?: GrammarCategoryFetchState
    ) => {
      const current = snapshot ?? activeOverviewStatesRef.current[slug];
      if (!current || current.status !== "success") return;
      if (!current.hasMore || current.items.length >= current.total) return;
      if (current.isLoadingMore) return;
      if (current.loadMoreError && !forceRetry) return;

      const nextPage = Math.max(1, current.loadedPage || 1) + 1;
      const sigSnapshot = overviewSignature;
      const genSnapshot = sequenceGenRef.current;
      const flightKey = `${sigSnapshot}__${slug}__p:${nextPage}`;
      if (inFlightLoadMoreRef.current.has(flightKey)) return;

      inFlightLoadMoreRef.current.add(flightKey);
      const signal = abortControllerRef.current?.signal;

      setSectionStatesBySig((prev) => {
        const currentSigMap = prev[sigSnapshot] || {};
        const base = currentSigMap[slug] || current;
        return {
          ...prev,
          [sigSnapshot]: {
            ...currentSigMap,
            [slug]: {
              ...base,
              isLoadingMore: true,
              loadMoreError: undefined,
            },
          },
        };
      });

      void fetchGrammarCategoryTopics(
        {
          category: slug,
          level: slug,
          search: "",
          page: nextPage,
          limit: GRAMMAR_SECTION_PAGE_SIZE,
          userId: cacheUserId,
        },
        { forceRefresh: forceRetry, signal }
      )
        .then(
          (res) => {
            if (signal?.aborted || sequenceGenRef.current !== genSnapshot) return;
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[sigSnapshot] || {};
              const base = currentSigMap[slug] || current;
              const merged = mergeDedupeGrammarTopics(base.items, res.topics);
              const nextTotal = Math.max(res.total, merged.length);
              const nextHasMore =
                merged.length < nextTotal &&
                res.topics.length > 0 &&
                Boolean(res.hasMore);
              return {
                ...prev,
                [sigSnapshot]: {
                  ...currentSigMap,
                  [slug]: {
                    ...base,
                    status: "success",
                    items: merged,
                    total: nextTotal,
                    loadedPage: nextPage,
                    hasMore: nextHasMore,
                    isLoadingMore: false,
                    loadMoreError: undefined,
                  },
                },
              };
            });
          },
          (err) => {
            if (
              signal?.aborted ||
              isAbortError(err) ||
              sequenceGenRef.current !== genSnapshot
            ) {
              return;
            }
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[sigSnapshot] || {};
              const base = currentSigMap[slug] || current;
              return {
                ...prev,
                [sigSnapshot]: {
                  ...currentSigMap,
                  [slug]: {
                    ...base,
                    isLoadingMore: false,
                    loadMoreError: "Chưa tải thêm được chuyên đề tiếp theo.",
                  },
                },
              };
            });
          }
        )
        .finally(() => {
          inFlightLoadMoreRef.current.delete(flightKey);
        });
    },
    [overviewSignature, fetchGrammarCategoryTopics, cacheUserId]
  );

  const activeSingleState = useMemo<GrammarCategoryFetchState>(() => {
    if (
      singleViewStateBySig &&
      singleViewStateBySig.signature === singleFilterSignature
    ) {
      return singleViewStateBySig.state;
    }
    if (hasMounted && !isDefaultCarouselMode) {
      const expectedScope = cacheUserId?.trim() || null;
      const snap =
        topicPagesCache[
          buildGrammarTopicPageCacheKey({
            category: activeLevel,
            level: activeLevel,
            search: searchQuery.trim(),
            limit: ALL_GRAMMAR_CATEGORY_LIMIT,
            userId: expectedScope,
          })
        ];
      if (snap && snap.userId === expectedScope && Array.isArray(snap.data?.topics)) {
        return {
          status: "success",
          items: snap.data.topics,
          total: snap.data.total,
          loadedPage: 1,
          hasMore: false,
        };
      }
    }
    return {
      status: "loading",
      items: [],
      total: 0,
      loadedPage: 0,
      hasMore: false,
    };
  }, [
    singleViewStateBySig,
    singleFilterSignature,
    hasMounted,
    isDefaultCarouselMode,
    activeLevel,
    searchQuery,
    cacheUserId,
    topicPagesCache,
  ]);

  const loadingFlags = useMemo(
    () =>
      orderedCategories.map((cat) => {
        const st = activeOverviewStates[cat.slug];
        return !st || st.status === "loading";
      }),
    [orderedCategories, activeOverviewStates]
  );
  const canShowSection = topDown(loadingFlags);

  const staggerOffsets = useMemo(() => {
    const offsets: number[] = [];
    let running = 0;
    for (const cat of orderedCategories) {
      offsets.push(running);
      const count = Math.min(Math.max(cat.topicsCount || 5, 1), GRAMMAR_SECTION_PAGE_SIZE);
      running += count > 5 ? 5 : count;
    }
    return offsets;
  }, [orderedCategories]);

  // Fast topic status map merged from catalog payload + local grammarProgressStore
  const serverTopicStatusMap = useMemo(() => {
    const map: Record<string, { completed: boolean; inProgress: boolean; score?: number }> =
      {};
    if (!showCardProgress) return map;

    for (const cat of orderedCategories) {
      const items = activeOverviewStates[cat.slug]?.items || [];
      for (const item of items) {
        if (item.completed || item.inProgress || typeof item.score === "number") {
          map[item.id] = {
            completed: Boolean(item.completed),
            inProgress: Boolean(item.inProgress),
            score: item.score,
          };
        }
      }
    }
    for (const item of activeSingleState.items) {
      if (item.completed || item.inProgress || typeof item.score === "number") {
        map[item.id] = {
          completed: Boolean(item.completed),
          inProgress: Boolean(item.inProgress),
          score: item.score,
        };
      }
    }
    return map;
  }, [showCardProgress, orderedCategories, activeOverviewStates, activeSingleState.items]);

  const getTopicStatus = useCallback(
    (topicId: string) => {
      if (!showCardProgress) {
        return { completed: false, inProgress: false, score: undefined };
      }
      const srv = serverTopicStatusMap[topicId];
      const storeStatus = getProgressStoreStatus(topicId);
      const storeScore = quizScores[topicId]?.percent;
      const completed =
        Boolean(srv?.completed) || storeStatus === "completed";
      const inProgress =
        !completed &&
        (Boolean(srv?.inProgress) || storeStatus === "in_progress");
      const score =
        typeof srv?.score === "number" && typeof storeScore === "number"
          ? Math.max(srv.score, storeScore)
          : srv?.score ?? storeScore;
      return { completed, inProgress, score };
    },
    [showCardProgress, serverTopicStatusMap, getProgressStoreStatus, quizScores]
  );

  const counts = useMemo(() => {
    const bySlug = new Map(orderedCategories.map((c) => [c.slug, c.topicsCount]));
    const serverDone = showCardProgress ? categorySummaryData.completedCount : 0;
    const localDone = showCardProgress ? completedTopicIds.length : 0;
    return {
      all: categorySummaryData.totalTopics || GRAMMAR_TOPICS.length,
      basic: bySlug.get("basic") ?? 20,
      intermediate: bySlug.get("intermediate") ?? 20,
      advanced: bySlug.get("advanced") ?? 20,
      completed: Math.max(serverDone, localDone),
    };
  }, [orderedCategories, categorySummaryData, showCardProgress, completedTopicIds.length]);

  const stats = useMemo(() => {
    const completed = showCardProgress
      ? Math.max(categorySummaryData.completedCount, getCompletedCount())
      : 0;
    const total = categorySummaryData.totalTopics || GRAMMAR_TOPICS.length;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const accuracy = showCardProgress
      ? Math.max(categorySummaryData.accuracy, getAverageAccuracy())
      : 0;
    return { total, completed, progressPercent, accuracy };
  }, [
    showCardProgress,
    categorySummaryData.completedCount,
    categorySummaryData.totalTopics,
    categorySummaryData.accuracy,
    getCompletedCount,
    getAverageAccuracy,
  ]);

  const isHeaderStatsLoading = useMemo(() => {
    if (!hasMounted || !showCardProgress) return true;
    return loadingFlags.length > 0 && loadingFlags[0];
  }, [hasMounted, showCardProgress, loadingFlags]);

  const nextRecommendedTopic = useMemo<GrammarTopicCatalogCard>(() => {
    const allKnown = [
      ...(activeOverviewStates.basic?.items || []),
      ...(activeOverviewStates.intermediate?.items || []),
      ...(activeOverviewStates.advanced?.items || []),
    ];
    const pool: GrammarTopicCatalogCard[] =
      allKnown.length > 0
        ? allKnown
        : GRAMMAR_TOPICS.map((t, i) => ({ ...t, orderIndex: i }));

    const inProgress = pool.find((t) =>
      inProgressTopicIds.includes(t.id) || getTopicStatus(t.id).inProgress
    );
    if (inProgress) return inProgress;

    const unstarted = pool.find(
      (t) =>
        !completedTopicIds.includes(t.id) &&
        !inProgressTopicIds.includes(t.id) &&
        !getTopicStatus(t.id).completed
    );
    if (unstarted) return unstarted;

    return pool[0];
  }, [
    activeOverviewStates.basic?.items,
    activeOverviewStates.intermediate?.items,
    activeOverviewStates.advanced?.items,
    inProgressTopicIds,
    completedTopicIds,
    getTopicStatus,
  ]);

  const refreshCatalog = useCallback(() => {
    markGrammarCachesStale();
    setManualRefreshTick((n) => n + 1);
  }, [markGrammarCachesStale]);

  return {
    hasMounted,
    showCardProgress,
    isHeaderStatsLoading,
    activeLevel,
    setActiveLevel: handleSelectLevelTab,
    selectCategoryView,
    buildCategoryHref,
    searchQuery,
    setSearchQuery,
    counts,
    stats,
    orderedCategories,
    overviewStates: activeOverviewStates,
    canShowSection,
    staggerOffsets,
    retryCategory,
    loadMoreGrammarCategory,
    singleViewState: activeSingleState,
    retrySingleView,
    getTopicStatus,
    handleSelectLevelTab,
    nextRecommendedTopic,
    refreshCatalog,
  };
}
