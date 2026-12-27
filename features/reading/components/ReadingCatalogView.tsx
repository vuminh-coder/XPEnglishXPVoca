"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Check,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  READING_PASSAGES_DATA,
  ReadingPassage,
} from "@/features/reading/data/readingMockData";
import {
  ReadingCategorySlug,
  ReadingCategorySummary,
  ReadingPassageCatalogCard,
  formatReadingCategoryVi,
  getDefaultReadingCategories,
  normalizeReadingCategorySlug,
  pickReadingPassageCatalogCard,
} from "@/features/reading/data/readingCatalogTaxonomy";
import {
  useReadingCatalogStore,
  buildReadingCategoriesSwrKey,
  buildReadingPassagePageCacheKey,
  mergeDedupeReadingPassages,
  resolveCachedReadingPagesChain,
  type ReadingCategoryTab,
} from "@/stores/readingCatalogStore";
import { useUserStore } from "@/stores/userStore";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { afterAbove, inOrder, topDown } from "@/shared/lib/topDown";
import {
  useSmoothHorizontalCarousel,
  SMOOTH_CAROUSEL_TRACK_CLASS,
  SMOOTH_CAROUSEL_SLIDE_CLASS,
  SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS,
  SMOOTH_CAROUSEL_NAV_BTN_CLASS,
} from "@/shared/hooks/useSmoothHorizontalCarousel";
import { ReadingCardShimmer, ReadingSectionCardsSkeleton } from "./skeletons";

const CARDS_PER_SECTION = 5;
const SECTION_PAGE_SIZE = 15;
const ALL_CATEGORY_LIMIT = 50;

export { formatReadingCategoryVi };

interface ReadingCategoryFetchState {
  status: "loading" | "success" | "error";
  items: ReadingPassageCatalogCard[];
  total: number;
  loadedPage: number;
  hasMore: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  error?: string;
}

function isAbortError(err: unknown): boolean {
  return Boolean(
    err && typeof err === "object" && (err as { name?: string }).name === "AbortError"
  );
}

function readReadingCategoryFromUrl(): "all" | ReadingCategorySlug | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("category");
    if (!raw) return null;
    return normalizeReadingCategorySlug(raw);
  } catch {
    return null;
  }
}

function PassageCardCover({
  src,
  alt,
  icon,
}: {
  src?: string;
  alt: string;
  icon?: string;
}) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (!src || hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-canvas-subtle text-4xl">
        <span>{icon || "📘"}</span>
      </div>
    );
  }

  return (
    <>
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-slate-200/75 dark:bg-slate-800/75 animate-pulse motion-reduce:animate-none"
        />
      )}
      <img
        src={src}
        alt={alt}
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover object-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover:scale-[1.03] ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}

export function ReadingCatalogView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawIdFromUrl = searchParams?.get("id") || searchParams?.get("lessonId");

  useEffect(() => {
    if (rawIdFromUrl) {
      router.replace(`/study/reading/${rawIdFromUrl}`);
    }
  }, [rawIdFromUrl, router]);

  const { user, isAuthenticated, hasCheckedSession, isCheckingSession } =
    useUserStore();
  const isAuthResolved =
    hasCheckedSession || (isAuthenticated && isAuthenticatedUserId(user?.id));
  const cacheUserId =
    isAuthResolved && isAuthenticated && isAuthenticatedUserId(user?.id)
      ? user!.id!
      : null;
  const showCardProgress = !isCheckingSession && isAuthResolved;

  const {
    hasClientHydrated,
    categoriesByKey,
    passagePagesCache,
    completedPassageIds,
    filters,
    setListingSearch,
    setActiveCategoryTab: setStoreActiveCategoryTab,
    fetchReadingCategories,
    fetchReadingCategoryPassages,
  } = useReadingCatalogStore();

  const { listingSearch, activeCategoryTab, shuffleSeedBasic, shuffleSeedAdvanced } =
    filters;
  const hasMounted = typeof window !== "undefined" ? hasClientHydrated : false;

  const [urlCategoryOverride, setUrlCategoryOverride] = useState<
    "all" | ReadingCategorySlug | null
  >(() => (typeof window !== "undefined" ? readReadingCategoryFromUrl() : null));

  useEffect(() => {
    const store = useReadingCatalogStore.getState();
    store.hydrateReadingSessionCaches();
    store.markClientHydrated();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const fromUrl = readReadingCategoryFromUrl();
      setUrlCategoryOverride(fromUrl ?? "all");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const buildCategoryHref = useCallback((slug: "all" | ReadingCategorySlug) => {
    if (typeof window === "undefined") {
      return slug === "all"
        ? "/study/reading"
        : `/study/reading?category=${encodeURIComponent(slug)}`;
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
    (slug: "all" | ReadingCategorySlug) => {
      if (typeof window === "undefined") return;
      try {
        window.history.pushState(window.history.state, "", buildCategoryHref(slug));
      } catch {}
    },
    [buildCategoryHref]
  );

  const selectedCategorySlug: "all" | ReadingCategorySlug =
    urlCategoryOverride ?? "all";

  const handleSelectTopTab = useCallback(
    (tab: ReadingCategoryTab) => {
      setUrlCategoryOverride("all");
      setStoreActiveCategoryTab(tab);
      pushCategoryUrl("all");
    },
    [setStoreActiveCategoryTab, pushCategoryUrl]
  );

  const selectCategoryView = useCallback(
    (slug: ReadingCategorySlug) => {
      setStoreActiveCategoryTab("all");
      setUrlCategoryOverride(slug);
      pushCategoryUrl(slug);
    },
    [setStoreActiveCategoryTab, pushCategoryUrl]
  );

  const isDefaultCarouselMode =
    selectedCategorySlug === "all" &&
    activeCategoryTab === "all" &&
    listingSearch.trim() === "";

  const categorySummaryData = useMemo(() => {
    const key = buildReadingCategoriesSwrKey(cacheUserId);
    const entry = hasMounted ? categoriesByKey[key] : undefined;
    if (entry && (entry.userId ?? null) === cacheUserId && entry.data?.categories?.length) {
      return entry.data;
    }
    const defs = getDefaultReadingCategories();
    return {
      categories: defs,
      totalPassages: defs.reduce((s, c) => s + c.passagesCount, 0),
      completedPassageIds: [] as string[],
      completedCount: 0,
      averageScore: 0,
    };
  }, [hasMounted, categoriesByKey, cacheUserId]);

  const orderedCategories = useMemo<ReadingCategorySummary[]>(
    () =>
      [...categorySummaryData.categories].sort(
        (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
      ),
    [categorySummaryData.categories]
  );

  const overviewSignature = useMemo(
    () => `reading_overview__${cacheUserId || "guest"}`,
    [cacheUserId]
  );

  const singleFilterSignature = useMemo(
    () =>
      `reading_single__${selectedCategorySlug}__${activeCategoryTab}__${listingSearch.trim().toLowerCase()}__${cacheUserId || "guest"}`,
    [selectedCategorySlug, activeCategoryTab, listingSearch, cacheUserId]
  );

  const [sectionStatesBySig, setSectionStatesBySig] = useState<
    Record<string, Record<string, ReadingCategoryFetchState>>
  >({});
  const [singleViewStateBySig, setSingleViewStateBySig] = useState<{
    signature: string;
    state: ReadingCategoryFetchState;
  } | null>(null);

  const sequenceGenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightLoadMoreRef = useRef<Set<string>>(new Set());

  const commitSectionState = useCallback(
    (sig: string, slug: string, next: ReadingCategoryFetchState) => {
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
    const store = useReadingCatalogStore.getState();
    store.hydrateReadingSessionCaches();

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

    abortControllerRef.current?.abort();
    inFlightLoadMoreRef.current.clear();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++sequenceGenRef.current;

    const run = () => {
      if (signal.aborted || sequenceGenRef.current !== currentGen) return;

      const latestStore = useReadingCatalogStore.getState();
      const catsSnapshot = latestStore.getCachedReadingCategoriesSnapshot(cacheUserId);

      const loadCategoriesThenSections = (
        catsToUse: ReadingCategorySummary[],
        catsAreFresh: boolean
      ) => {
        if (signal.aborted || sequenceGenRef.current !== currentGen) return;

        if (!isDefaultCarouselMode) {
          const singleSnap = latestStore.getCachedReadingPassagesSnapshot({
            category: selectedCategorySlug,
            level: activeCategoryTab,
            search: listingSearch.trim(),
            limit: ALL_CATEGORY_LIMIT,
            userId: cacheUserId,
          });

          if (singleSnap) {
            setSingleViewStateBySig({
              signature: singleFilterSignature,
              state: {
                status: "success",
                items: singleSnap.data.passages,
                total: singleSnap.data.total,
                loadedPage: 1,
                hasMore: false,
              },
            });
            if (singleSnap.isFresh && catsAreFresh) return;
          } else {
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

          void fetchReadingCategoryPassages(
            {
              category: selectedCategorySlug,
              level: activeCategoryTab,
              search: listingSearch.trim(),
              limit: ALL_CATEGORY_LIMIT,
              userId: cacheUserId,
            },
            { forceRefresh: Boolean(singleSnap?.isStale), signal }
          ).then(
            (res) => {
              if (signal.aborted || sequenceGenRef.current !== currentGen) return;
              setSingleViewStateBySig({
                signature: singleFilterSignature,
                state: {
                  status: "success",
                  items: res.passages,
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
                  error: "Chưa tải được danh sách bài đọc này. Hãy thử lại.",
                },
              });
            }
          );
          return;
        }

        const chainsBySlug: Record<
          string,
          ReturnType<typeof resolveCachedReadingPagesChain>
        > = {};
        const initialMap: Record<string, ReadingCategoryFetchState> = {};
        let allFresh = catsAreFresh;

        for (const cat of catsToUse) {
          const chain = resolveCachedReadingPagesChain(latestStore.passagePagesCache, {
            category: cat.slug,
            level: "all",
            search: "",
            limit: SECTION_PAGE_SIZE,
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
        for (const cat of catsToUse) {
          const chain = chainsBySlug[cat.slug];
          if (chain?.isFresh) {
            previousReveal = inOrder(
              previousReveal,
              Promise.resolve({ ok: true as const, res: null })
            );
            continue;
          }

          const catPromise = fetchReadingCategoryPassages(
            {
              category: cat.slug,
              level: "all",
              search: "",
              page: 1,
              limit: SECTION_PAGE_SIZE,
              userId: cacheUserId,
            },
            { forceRefresh: Boolean(chain?.isStale), signal }
          ).then(
            (res) => ({ ok: true as const, res }),
            (err) => ({ ok: false as const, err })
          );

          previousReveal = inOrder(previousReveal, catPromise).then((outcome) => {
            if (signal.aborted || sequenceGenRef.current !== currentGen) return;
            if (outcome.ok) {
              if (!outcome.res) return;
              const page1 = outcome.res;
              setSectionStatesBySig((prev) => {
                const currentSigMap = prev[overviewSignature] || {};
                const prevSec = currentSigMap[cat.slug];
                const prevItems =
                  prevSec && prevSec.items.length > page1.passages.length
                    ? prevSec.items.slice(page1.passages.length)
                    : chain && chain.items.length > page1.passages.length
                    ? chain.items.slice(page1.passages.length)
                    : [];
                const merged = mergeDedupeReadingPassages(page1.passages, prevItems);
                const nextTotal = Math.max(page1.total, merged.length);
                const nextHasMore =
                  merged.length < nextTotal &&
                  (prevItems.length > 0 ? true : page1.hasMore);
                return {
                  ...prev,
                  [overviewSignature]: {
                    ...currentSigMap,
                    [cat.slug]: {
                      status: "success",
                      items: merged,
                      total: nextTotal,
                      loadedPage: Math.max(
                        1,
                        prevSec?.loadedPage || chain?.loadedPage || 1
                      ),
                      hasMore: nextHasMore,
                      isLoadingMore: prevSec?.isLoadingMore,
                      loadMoreError: prevSec?.loadMoreError,
                    },
                  },
                };
              });
            } else {
              if (isAbortError(outcome.err) || signal.aborted || chain) return;
              commitSectionState(overviewSignature, cat.slug, {
                status: "error",
                items: [],
                total: 0,
                loadedPage: 0,
                hasMore: false,
                error: "Chưa tải được mục bài đọc này. Hãy thử lại.",
              });
            }
          });
        }
      };

      const defaultCats = getDefaultReadingCategories();
      if (catsSnapshot) {
        const sortedCachedCats = [...catsSnapshot.data.categories].sort(
          (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
        );
        if (catsSnapshot.isStale) {
          void fetchReadingCategories({
            userId: cacheUserId,
            forceRefresh: true,
            signal,
          }).catch(() => sortedCachedCats);
        }
        loadCategoriesThenSections(sortedCachedCats, catsSnapshot.isFresh);
        return;
      }

      // Cold miss: await categories first via `afterAbove`, then chain category sections top-down
      const categoriesPromise = fetchReadingCategories({
        userId: cacheUserId,
        signal,
      })
        .then((res) =>
          [...res.categories].sort(
            (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
          )
        )
        .catch(() => defaultCats);

      void afterAbove(categoriesPromise, async () => {
        if (signal.aborted || sequenceGenRef.current !== currentGen) return;
        const resolvedCategories = await categoriesPromise.catch(() => defaultCats);
        if (signal.aborted || sequenceGenRef.current !== currentGen) return;
        loadCategoriesThenSections(resolvedCategories, true);
      });
    };

    if (!listingSearch.trim()) {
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
    selectedCategorySlug,
    activeCategoryTab,
    listingSearch,
    cacheUserId,
    isAuthResolved,
    isCheckingSession,
    overviewSignature,
    singleFilterSignature,
    fetchReadingCategories,
    fetchReadingCategoryPassages,
    commitSectionState,
  ]);

  const retryCategory = useCallback(
    (slug: ReadingCategorySlug) => {
      commitSectionState(overviewSignature, slug, {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 0,
        hasMore: false,
      });

      void fetchReadingCategoryPassages(
        {
          category: slug,
          level: "all",
          search: "",
          page: 1,
          limit: SECTION_PAGE_SIZE,
          userId: cacheUserId,
        },
        { forceRefresh: true }
      ).then(
        (res) => {
          commitSectionState(overviewSignature, slug, {
            status: "success",
            items: res.passages,
            total: res.total,
            loadedPage: 1,
            hasMore: Boolean(res.hasMore && res.passages.length < res.total),
          });
        },
        () => {
          commitSectionState(overviewSignature, slug, {
            status: "error",
            items: [],
            total: 0,
            loadedPage: 0,
            hasMore: false,
            error: "Chưa tải được mục bài đọc này. Hãy thử lại.",
          });
        }
      );
    },
    [overviewSignature, commitSectionState, fetchReadingCategoryPassages, cacheUserId]
  );

  const retrySingleView = useCallback(() => {
    setSingleViewStateBySig({
      signature: singleFilterSignature,
      state: { status: "loading", items: [], total: 0, loadedPage: 0, hasMore: false },
    });

    void fetchReadingCategoryPassages(
      {
        category: selectedCategorySlug,
        level: activeCategoryTab,
        search: listingSearch.trim(),
        limit: ALL_CATEGORY_LIMIT,
        userId: cacheUserId,
      },
      { forceRefresh: true }
    ).then(
      (res) => {
        setSingleViewStateBySig({
          signature: singleFilterSignature,
          state: {
            status: "success",
            items: res.passages,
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
            error: "Chưa tải được danh sách bài đọc này. Hãy thử lại.",
          },
        });
      }
    );
  }, [
    selectedCategorySlug,
    activeCategoryTab,
    listingSearch,
    cacheUserId,
    singleFilterSignature,
    fetchReadingCategoryPassages,
  ]);

  const activeOverviewStates = useMemo<Record<string, ReadingCategoryFetchState>>(() => {
    const localMap = sectionStatesBySig[overviewSignature];
    const resolved: Record<string, ReadingCategoryFetchState> = {};
    const expectedScope = cacheUserId?.trim() || null;

    for (const cat of orderedCategories) {
      if (localMap?.[cat.slug]) {
        resolved[cat.slug] = localMap[cat.slug];
        continue;
      }
      if (hasMounted) {
        const chain = resolveCachedReadingPagesChain(passagePagesCache, {
          category: cat.slug,
          level: "all",
          search: "",
          limit: SECTION_PAGE_SIZE,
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
    passagePagesCache,
  ]);

  const activeOverviewStatesRef = useRef(activeOverviewStates);
  useEffect(() => {
    activeOverviewStatesRef.current = activeOverviewStates;
  }, [activeOverviewStates]);

  // Horizontal on-demand silent loader: ONLY triggered when user swipes/clicks right on a reading shelf
  const loadMoreReadingCategory = useCallback(
    (
      slug: ReadingCategorySlug,
      forceRetry = false,
      snapshot?: ReadingCategoryFetchState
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

      void fetchReadingCategoryPassages(
        {
          category: slug,
          level: "all",
          search: "",
          page: nextPage,
          limit: SECTION_PAGE_SIZE,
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
              const merged = mergeDedupeReadingPassages(base.items, res.passages);
              const nextTotal = Math.max(res.total, merged.length);
              const nextHasMore =
                merged.length < nextTotal &&
                res.passages.length > 0 &&
                (typeof res.hasMore === "boolean"
                  ? res.hasMore
                  : merged.length < nextTotal);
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
                    loadMoreError: "Chưa tải thêm được bài đọc. Hãy thử lại.",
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
    [overviewSignature, cacheUserId, fetchReadingCategoryPassages]
  );

  const activeSingleState = useMemo<ReadingCategoryFetchState>(() => {
    if (
      singleViewStateBySig &&
      singleViewStateBySig.signature === singleFilterSignature
    ) {
      return singleViewStateBySig.state;
    }
    if (hasMounted && !isDefaultCarouselMode) {
      const expectedScope = cacheUserId?.trim() || null;
      const snap =
        passagePagesCache[
          buildReadingPassagePageCacheKey({
            category: selectedCategorySlug,
            level: activeCategoryTab,
            search: listingSearch.trim(),
            limit: ALL_CATEGORY_LIMIT,
            userId: expectedScope,
          })
        ];
      if (
        snap &&
        (snap.userId ?? null) === expectedScope &&
        Array.isArray(snap.data?.passages)
      ) {
        return {
          status: "success",
          items: snap.data.passages,
          total: snap.data.total,
          loadedPage: 1,
          hasMore: false,
        };
      }
    }
    return { status: "loading", items: [], total: 0, loadedPage: 0, hasMore: false };
  }, [
    singleViewStateBySig,
    singleFilterSignature,
    hasMounted,
    isDefaultCarouselMode,
    selectedCategorySlug,
    activeCategoryTab,
    listingSearch,
    cacheUserId,
    passagePagesCache,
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

  const mergedCompletedSet = useMemo(() => {
    if (!showCardProgress) return new Set<string>();
    return new Set<string>([
      ...(categorySummaryData.completedPassageIds || []),
      ...(completedPassageIds || []),
    ]);
  }, [showCardProgress, categorySummaryData.completedPassageIds, completedPassageIds]);

  const totalPassagesCount =
    categorySummaryData.totalPassages || READING_PASSAGES_DATA.length;
  const completedCountDisplay = showCardProgress
    ? Math.max(categorySummaryData.completedCount || 0, mergedCompletedSet.size)
    : 0;

  const isHeaderStatsLoading = useMemo(() => {
    if (!hasMounted || !showCardProgress) return true;
    if (isDefaultCarouselMode) {
      return loadingFlags.length > 0 && loadingFlags[0];
    }
    return activeSingleState.status === "loading";
  }, [
    hasMounted,
    showCardProgress,
    isDefaultCarouselMode,
    loadingFlags,
    activeSingleState.status,
  ]);

  // Support optional deterministic shuffle seeds while preserving top-down cached order by default
  const applySeedOffset = useCallback(
    (items: ReadingPassageCatalogCard[], slug: ReadingCategorySlug) => {
      if (items.length === 0) return items;
      const seed = slug === "basic" ? shuffleSeedBasic : shuffleSeedAdvanced;
      if (!seed) return items;
      const offset = (seed * CARDS_PER_SECTION) % items.length;
      return [...items.slice(offset), ...items.slice(0, offset)];
    },
    [shuffleSeedBasic, shuffleSeedAdvanced]
  );

  // When on "completed" tab, also reflect any client-side local completions on top of server list
  const resolvedSingleItems = useMemo(() => {
    if (activeCategoryTab !== "completed") {
      return activeSingleState.items;
    }
    if (!showCardProgress) return [];
    const byId = new Map<string, ReadingPassageCatalogCard>();
    for (const item of activeSingleState.items) {
      byId.set(item.id, item);
    }
    for (let i = 0; i < READING_PASSAGES_DATA.length; i++) {
      const p = READING_PASSAGES_DATA[i];
      if (mergedCompletedSet.has(p.id) && !byId.has(p.id)) {
        const card = pickReadingPassageCatalogCard(p, i);
        card.completed = true;
        byId.set(p.id, card);
      }
    }
    const allCompleted = Array.from(byId.values());
    const q = listingSearch.trim().toLowerCase();
    if (!q) return allCompleted;
    return allCompleted.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        formatReadingCategoryVi(c.category).toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q)
    );
  }, [
    activeCategoryTab,
    activeSingleState.items,
    showCardProgress,
    mergedCompletedSet,
    listingSearch,
  ]);

  const getLevelLabel = (level?: string): string => {
    const map: Record<string, string> = {
      Easy: "A1-A2",
      Beginner: "A1",
      A1: "A1",
      A2: "A2",
      Intermediate: "B1-B2",
      B1: "B1",
      B2: "B2",
      Hard: "C1-C2",
      Advanced: "C1",
      C1: "C1",
      C2: "C2",
    };
    return map[level || ""] || level || "A1";
  };

  const categoryTabs: { id: ReadingCategoryTab; label: string }[] = [
    { id: "all", label: "Tất cả bài đọc" },
    { id: "basic", label: "Cơ bản (A1-A2)" },
    { id: "intermediate", label: "Trung cấp (B1-B2)" },
    { id: "advanced", label: "Nâng cao (C1-C2)" },
    { id: "completed", label: "Đã hoàn thành" },
  ];

  const renderPassageCard = (
    passage: ReadingPassage | ReadingPassageCatalogCard,
    extraClassName = ""
  ) => {
    const anyP = passage as ReadingPassageCatalogCard & Partial<ReadingPassage>;
    const isCompleted =
      showCardProgress &&
      (Boolean(anyP.completed) || mergedCompletedSet.has(passage.id));
    const qCount =
      typeof anyP.questionsCount === "number"
        ? anyP.questionsCount
        : Array.isArray(anyP.questions)
        ? anyP.questions.length
        : 5;

    return (
      <Link
        key={passage.id}
        href={`/study/reading/${passage.id}`}
        prefetch={false}
        className={`group flex flex-col bg-transparent border-0 rounded-xl cursor-pointer select-none active:scale-[0.99] transition-[transform,opacity] duration-200 ease-out ${extraClassName}`}
      >
        {/* 1. CLEAN UNBOXED LANDSCAPE PHOTO (No outer card container) */}
        <div
          data-testid="reading-card-thumb"
          className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shrink-0 bg-surface-hover ring-1 ring-slate-900/[0.06] dark:ring-white/[0.08] lg:group-hover:ring-brand/40 transition-shadow duration-200"
        >
          <PassageCardCover
            src={passage.coverImage}
            alt={passage.title}
            icon={passage.icon}
          />
        </div>

        {/* 2. OPEN EDITORIAL METADATA & TITLE DIRECTLY ON CANVAS */}
        <div className="pt-2.5 flex-1 flex flex-col justify-between gap-1.5 min-w-0">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 h-4 text-[0.71875rem] sm:text-xs leading-4 text-sub font-medium min-w-0">
              <span className="font-mono font-bold text-brand-text shrink-0">
                {getLevelLabel(passage.level)}
              </span>
              <span className="text-muted-theme">·</span>
              <span className="truncate">{formatReadingCategoryVi(passage.category)}</span>
              <span className="text-muted-theme">·</span>
              <span className="font-mono tabular-nums shrink-0">
                {passage.duration || "4 min"}
              </span>
              {isCompleted && (
                <span
                  className="ml-auto inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold shrink-0"
                  title="Đã hoàn thành"
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span className="hidden sm:inline">Đã đọc</span>
                </span>
              )}
            </div>

            <h3
              className="text-[0.84375rem] sm:text-sm font-bold font-sans line-clamp-2 leading-snug min-h-[2.75em] transition-colors text-main lg:group-hover:text-brand-text"
              title={passage.title}
            >
              {passage.title}
            </h3>
          </div>

          <div className="h-4 text-[0.71875rem] sm:text-xs leading-4 text-muted-theme font-medium tabular-nums">
            {passage.wordCount || 150} từ · {qCount} câu hỏi
          </div>
        </div>
      </Link>
    );
  };

  const selectedCategoryMeta =
    selectedCategorySlug !== "all"
      ? orderedCategories.find((c) => c.slug === selectedCategorySlug)
      : undefined;

  const singleSectionHeading = listingSearch.trim()
    ? `Kết quả tìm kiếm cho: “${listingSearch}” (${resolvedSingleItems.length} bài)`
    : selectedCategoryMeta
    ? `${selectedCategoryMeta.title} (${resolvedSingleItems.length} bài)`
    : `${categoryTabs.find((t) => t.id === activeCategoryTab)?.label} (${resolvedSingleItems.length} bài)`;

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 sm:pb-14">
      {/* 1. MOBILE-ONLY TOP HEADER (Hidden on Desktop lg:hidden, Preserved on Mobile) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        hideMobileSearch={false}
        searchProps={{
          value: listingSearch,
          onChange: setListingSearch,
          placeholder: "Tìm bài đọc, chủ đề...",
          onClear: () => setListingSearch(""),
        }}
      >
        <StudySuiteNavTabs />
      </AppTopHeader>

      {/* 2. SPACIOUS CENTERED READING CATALOG WORKSPACE */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-3.5 sm:pt-4 lg:pt-6 pb-8 space-y-4 sm:space-y-5">
        {/* COMPACT PAGE H1 & READING PROGRESS COUNTER */}
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
              Đọc hiểu
            </h1>
            {isHeaderStatsLoading ? (
              <span aria-busy="true" className="inline-flex items-center">
                <ShimmerBox className="h-4 w-24 rounded-full opacity-75" />
              </span>
            ) : (
              <span className="text-xs font-medium text-sub tabular-nums">
                {completedCountDisplay}/{totalPassagesCount} bài đã đọc
              </span>
            )}
          </div>
        </div>

        {/* CATEGORY FILTER PILLS + DESKTOP INLINE SEARCH */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="relative max-w-full min-w-0 flex-1 lg:flex-initial">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pr-6 sm:pr-0 hide-scrollbar [mask-image:linear-gradient(to_right,black_0%,black_calc(100%-24px),transparent_100%)] sm:[mask-image:none]">
              {categoryTabs.map((tab) => {
                const isActive =
                  selectedCategorySlug === "all" && activeCategoryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTopTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer select-none ${
                      isActive
                        ? "bg-brand text-white shadow-xs"
                        : "bg-surface border border-theme text-sub hover:border-brand/50 hover:text-brand-text"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop Search Box (Since AppTopHeader is hidden on Desktop) */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <div className="relative w-64 xl:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-theme pointer-events-none" />
              <input
                type="text"
                value={listingSearch}
                onChange={(e) => setListingSearch(e.target.value)}
                placeholder="Tìm bài đọc, chủ đề..."
                className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm font-medium rounded-full bg-surface border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-all shadow-2xs"
              />
              {listingSearch && (
                <button
                  type="button"
                  onClick={() => setListingSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-muted-theme hover:text-main cursor-pointer"
                  title="Xóa tìm kiếm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {!isDefaultCarouselMode ? (
          <div
            key={`filtered-${selectedCategorySlug}-${activeCategoryTab}-${listingSearch.trim()}`}
            className="space-y-5 animate-section-reveal"
          >
            <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-theme">
              <h2 className="text-base sm:text-lg font-bold text-main font-display">
                {activeSingleState.status === "loading"
                  ? selectedCategoryMeta?.title ||
                    categoryTabs.find((t) => t.id === activeCategoryTab)?.label ||
                    "Đang tải..."
                  : singleSectionHeading}
              </h2>
              {selectedCategorySlug !== "all" && !listingSearch.trim() && (
                <Link
                  href={buildCategoryHref("all")}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectTopTab("all");
                  }}
                  className="text-xs font-semibold text-brand-text hover:underline shrink-0"
                >
                  Tất cả bài đọc
                </Link>
              )}
            </div>

            {activeSingleState.status === "loading" ? (
              <ReadingSectionCardsSkeleton rows={5} from={0} />
            ) : activeSingleState.status === "error" ? (
              <div
                role="alert"
                className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-main">
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    {activeSingleState.error ||
                      "Chưa tải được danh sách bài đọc này. Hãy thử lại."}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={retrySingleView}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand text-white text-xs font-bold hover:bg-brand-hover cursor-pointer shrink-0 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Thử lại</span>
                </button>
              </div>
            ) : resolvedSingleItems.length === 0 ? (
              listingSearch.trim() ? (
                <ReadingEmptyState
                  message="Không tìm thấy bài đọc nào phù hợp"
                  hint="Hãy thử tìm với từ khóa khác hoặc xóa bộ lọc tìm kiếm"
                  actionLabel="Xóa từ khóa tìm kiếm"
                  onAction={() => setListingSearch("")}
                />
              ) : (
                <ReadingEmptyState
                  message="Chưa có bài đọc nào trong danh mục này"
                  hint="Bạn có thể bắt đầu ngay với các bài đọc cơ bản hoặc xem toàn bộ thư viện"
                  actionLabel="Khám phá tất cả bài đọc"
                  onAction={() => handleSelectTopTab("all")}
                />
              )
            ) : (
              <div
                data-reading-grid="filtered"
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6"
              >
                {resolvedSingleItems.map((p) => renderPassageCard(p))}
              </div>
            )}
          </div>
        ) : (
          /* DEFAULT AIRY 5-PER-ROW HORIZONTAL CAROUSEL (Top-down progressive reveal) */
          <div className="space-y-6 sm:space-y-7">
            {orderedCategories.map((cat, idx) => {
              const secState = activeOverviewStates[cat.slug] ?? {
                status: "loading" as const,
                items: [],
                total: 0,
                loadedPage: 0,
                hasMore: false,
              };
              const isRevealed =
                canShowSection(idx) && secState.status !== "loading";
              const sectionPassages = applySeedOffset(secState.items, cat.slug);
              const sectionTotal =
                Math.max(secState.total || 0, sectionPassages.length) ||
                cat.passagesCount ||
                0;
              const sectionHasMore = Boolean(
                secState.hasMore && secState.items.length < sectionTotal
              );
              const viewAllHref =
                isRevealed &&
                secState.status === "success" &&
                sectionTotal > SECTION_PAGE_SIZE
                  ? buildCategoryHref(cat.slug)
                  : undefined;

              return (
                <div
                  key={cat.slug}
                  data-reading-category={cat.slug}
                  className="min-w-0"
                >
                  {!isRevealed ? (
                    <section className="space-y-3 min-w-0">
                      <div className="flex items-center justify-between gap-2 sm:gap-4">
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs whitespace-nowrap shrink-0 border ${
                              cat.badgeVariant === "blue"
                                ? "bg-brand-tint text-brand-text border-brand-subtle"
                                : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/60"
                            }`}
                          >
                            {cat.badge}
                          </span>
                          <h2 className="text-[0.9375rem] sm:text-lg font-bold text-main font-display tracking-tight truncate">
                            {cat.title}
                          </h2>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span aria-busy="true" className="mr-1 inline-flex">
                            <ShimmerBox className="h-3.5 w-8 rounded" />
                          </span>
                          <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub opacity-40 flex items-center justify-center shadow-2xs">
                            <ChevronLeft className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                          </span>
                          <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub opacity-40 flex items-center justify-center shadow-2xs">
                            <ChevronRight className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                          </span>
                        </div>
                      </div>

                      <ReadingSectionCardsSkeleton
                        rows={5}
                        from={idx * CARDS_PER_SECTION}
                      />
                    </section>
                  ) : secState.status === "error" ? (
                    <section className="space-y-3 min-w-0">
                      <div className="flex items-center justify-between gap-2 sm:gap-4">
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs whitespace-nowrap shrink-0 border ${
                              cat.badgeVariant === "blue"
                                ? "bg-brand-tint text-brand-text border-brand-subtle"
                                : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/60"
                            }`}
                          >
                            {cat.badge}
                          </span>
                          <h2 className="text-[0.9375rem] sm:text-lg font-bold text-main font-display tracking-tight truncate">
                            {cat.title}
                          </h2>
                        </div>
                      </div>
                      <div
                        role="alert"
                        className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-4 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-main">
                          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                          <span>
                            {secState.error ||
                              "Chưa tải được mục bài đọc này. Hãy thử lại."}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => retryCategory(cat.slug)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand text-white text-xs font-bold hover:bg-brand-hover cursor-pointer shrink-0 transition-colors"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Thử lại</span>
                        </button>
                      </div>
                    </section>
                  ) : sectionPassages.length === 0 ? (
                    <section className="space-y-3 min-w-0">
                      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs whitespace-nowrap shrink-0 border ${
                            cat.badgeVariant === "blue"
                              ? "bg-brand-tint text-brand-text border-brand-subtle"
                              : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/60"
                          }`}
                        >
                          {cat.badge}
                        </span>
                        <h2 className="text-[0.9375rem] sm:text-lg font-bold text-main font-display tracking-tight truncate">
                          {cat.title}
                        </h2>
                      </div>
                      <p className="text-xs text-sub py-4">
                        Mục này chưa có bài đọc nào.
                      </p>
                    </section>
                  ) : (
                    <div
                      data-section-layout={cat.slug}
                      className="animate-section-reveal"
                    >
                      <HorizontalReadingRow
                        badgeText={cat.badge}
                        badgeVariant={cat.badgeVariant}
                        title={cat.title}
                        passages={sectionPassages}
                        totalCount={sectionTotal}
                        hasMore={sectionHasMore}
                        isLoadingMore={secState.isLoadingMore}
                        loadMoreError={secState.loadMoreError}
                        onTriggerLoadMore={() =>
                          loadMoreReadingCategory(cat.slug, false, secState)
                        }
                        onRetryLoadMore={() =>
                          loadMoreReadingCategory(cat.slug, true, secState)
                        }
                        renderCard={renderPassageCard}
                        viewAllHref={viewAllHref}
                        onViewAll={
                          viewAllHref
                            ? () => selectCategoryView(cat.slug)
                            : undefined
                        }
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface ReadingEmptyStateProps {
  message: string;
  hint: string;
  actionLabel: string;
  onAction: () => void;
}

function ReadingEmptyState({
  message,
  hint,
  actionLabel,
  onAction,
}: ReadingEmptyStateProps) {
  return (
    <div className="py-16 text-center space-y-3 text-sub">
      <div className="w-11 h-11 rounded-2xl bg-surface-hover flex items-center justify-center mx-auto text-brand-text">
        <BookOpen className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <p className="font-semibold text-sm text-main">{message}</p>
        <p className="text-xs">{hint}</p>
      </div>
      <button
        type="button"
        onClick={onAction}
        className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-brand-tint text-brand-text text-xs font-bold hover:bg-brand hover:text-white cursor-pointer transition-colors"
      >
        {actionLabel}
      </button>
    </div>
  );
}

interface HorizontalReadingRowProps {
  badgeText: string;
  badgeVariant: "blue" | "indigo";
  title: string;
  passages: ReadingPassageCatalogCard[];
  totalCount: number;
  hasMore: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  onTriggerLoadMore: () => void;
  onRetryLoadMore: () => void;
  renderCard: (
    passage: ReadingPassageCatalogCard,
    extraClassName?: string
  ) => React.ReactNode;
  viewAllHref?: string;
  onViewAll?: () => void;
}

function HorizontalReadingRow({
  badgeText,
  badgeVariant,
  title,
  passages,
  totalCount,
  hasMore,
  isLoadingMore = false,
  loadMoreError,
  onTriggerLoadMore,
  onRetryLoadMore,
  renderCard,
  viewAllHref,
  onViewAll,
}: HorizontalReadingRowProps) {
  const slides = useMemo(() => {
    const chunks: ReadingPassageCatalogCard[][] = [];
    for (let i = 0; i < passages.length; i += CARDS_PER_SECTION) {
      chunks.push(passages.slice(i, i + CARDS_PER_SECTION));
    }
    return chunks;
  }, [passages]);

  const expectedTotal = Math.max(totalCount, passages.length);
  const desktopTotalPages = Math.max(
    1,
    Math.ceil(expectedTotal / CARDS_PER_SECTION)
  );

  const {
    scrollRef,
    currentPage,
    totalPages,
    canScrollLeft,
    canScrollRight,
    newlyAppendedStartIndex,
    scrollToDirection,
    handleScroll,
    handleKeyDown,
  } = useSmoothHorizontalCarousel({
    itemsCount: passages.length,
    totalCount: expectedTotal,
    pagesCount: slides.length,
    desktopTotalPages,
    hasMore,
    pageSize: CARDS_PER_SECTION,
    onTriggerLoadMore,
    enabled: expectedTotal > 0,
  });

  if (passages.length === 0) return null;

  const pendingSlotsCount = hasMore
    ? Math.min(CARDS_PER_SECTION, Math.max(1, expectedTotal - passages.length))
    : 0;

  return (
    <section className="space-y-3 min-w-0">
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <span
            className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs whitespace-nowrap shrink-0 border ${
              badgeVariant === "blue"
                ? "bg-brand-tint text-brand-text border-brand-subtle"
                : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/60"
            }`}
          >
            {badgeText}
          </span>
          <h2 className="text-[0.9375rem] sm:text-lg font-bold text-main font-display tracking-tight truncate">
            {title}
          </h2>
        </div>

        {/* Horizontal Carousel Navigation Controls + Optional View All */}
        <div className="flex items-center gap-1.5 shrink-0">
          {viewAllHref && (
            <Link
              href={viewAllHref}
              onClick={(e) => {
                if (onViewAll) {
                  e.preventDefault();
                  onViewAll();
                }
              }}
              className="text-xs font-semibold text-brand-text hover:underline mr-1.5 whitespace-nowrap"
            >
              Xem tất cả
            </Link>
          )}
          <span className="text-xs font-mono font-semibold text-muted-theme mr-1 tabular-nums">
            {Math.min(currentPage + 1, totalPages)}/{totalPages}
          </span>

          <button
            type="button"
            onClick={() => scrollToDirection("left")}
            disabled={!canScrollLeft}
            className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
            title="Lướt sang trái"
            aria-label="Lướt sang trái"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
          </button>

          <button
            type="button"
            onClick={() => scrollToDirection("right")}
            disabled={!canScrollRight}
            className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
            title="Lướt sang phải"
            aria-label="Lướt sang phải"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* Horizontal Slide Strip: 5 unboxed cover-image items per row on Desktop (lg:grid-cols-5), 1 full item per swipe on Mobile */}
      <div
        className="relative flow-root"
        aria-roledescription="carousel"
        onKeyDown={handleKeyDown}
      >
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className={SMOOTH_CAROUSEL_TRACK_CLASS}
        >
          {slides.map((slidePassages, slideIdx) => (
            <div key={slideIdx} className={SMOOTH_CAROUSEL_SLIDE_CLASS}>
              {slidePassages.map((passage, itemIdx) => {
                const globalIdx = slideIdx * CARDS_PER_SECTION + itemIdx;
                const isAppended = globalIdx >= newlyAppendedStartIndex;
                return (
                  <div
                    key={passage.id}
                    data-carousel-item="true"
                    className={`${SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS}${
                      isAppended ? " animate-carousel-card-in" : ""
                    }`}
                    style={
                      isAppended
                        ? { animationDelay: `${(itemIdx % CARDS_PER_SECTION) * 30}ms` }
                        : undefined
                    }
                  >
                    {renderCard(passage)}
                  </div>
                );
              })}
            </div>
          ))}

          {hasMore && (
            <div data-carousel-pending="true" className={SMOOTH_CAROUSEL_SLIDE_CLASS}>
              {loadMoreError ? (
                <div
                  data-carousel-item="true"
                  role="alert"
                  className="w-full min-w-full shrink-0 snap-start sm:col-span-full rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm text-main">
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{loadMoreError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onRetryLoadMore}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand text-white text-xs font-bold hover:bg-brand-hover cursor-pointer shrink-0 self-start sm:self-auto transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Thử lại</span>
                  </button>
                </div>
              ) : (
                Array.from({ length: pendingSlotsCount }, (_, idx) => (
                  <div
                    key={`pending-${idx}`}
                    data-carousel-item="true"
                    className={`${SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS}${
                      idx > 0 ? " hidden sm:block" : ""
                    }`}
                  >
                    <ReadingCardShimmer
                      className={isLoadingMore ? "opacity-100" : "opacity-80"}
                    />
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
