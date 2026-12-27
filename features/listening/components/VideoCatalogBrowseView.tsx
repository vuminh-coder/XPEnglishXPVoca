"use client";

import { afterAbove, inOrder, topDown } from "@/shared/lib/topDown";
import {
  VideoCategorySectionSkeleton,
} from "./skeletons";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  BookOpen,
  Play,
  SlidersHorizontal,
  X,
  Film,
  Video,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";
import { VideoCategoryIcon } from "./VideoCategoryIcon";
import {
  useVideoCatalogStore,
  buildVideoCategoriesKey,
  DEFAULT_VIDEO_SECTION_LIMIT,
  VideoCatalogLessonItem,
  VideoCatalogCategory,
} from "@/stores/videoCatalogStore";
import { useAuthStore } from "@/stores/authStore";
import { getCuratedCategoriesForMode } from "@/features/listening/data/curatedVideoCatalog";
import {
  SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS,
  SMOOTH_CAROUSEL_NAV_BTN_CLASS,
  SMOOTH_CAROUSEL_SLIDE_CLASS,
  SMOOTH_CAROUSEL_TRACK_CLASS,
  useSmoothHorizontalCarousel,
} from "@/shared/hooks/useSmoothHorizontalCarousel";
import {
  EditorialMediaTile,
  EditorialTileSkeleton,
  EDITORIAL_GRID_5_CLASS,
  EDITORIAL_PAGE_SIZE,
  chunkEditorialPages,
} from "./EditorialMediaCatalog";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const SECTION_PAGE_SIZE = DEFAULT_VIDEO_SECTION_LIMIT;
const ALL_CATEGORY_FETCH_LIMIT = 300;

export interface VideoCatalogBrowseViewProps {
  practiceMode?: "dictation" | "shadowing";
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
  userId?: string;
  completedLessonIds?: string[];
  isAuthResolved?: boolean;
}

const CEFR_LEVELS = ["Tất cả", "A2", "B1", "B2", "C1"] as const;

const SORT_OPTIONS = [
  { id: "popular", label: "Phổ biến nhất" },
  { id: "shortest", label: "Ngắn gọn nhất" },
  { id: "title_asc", label: "Tên A → Z" },
] as const;

interface CategoryFetchState {
  status: "loading" | "success" | "error";
  items: VideoCatalogLessonItem[];
  total: number;
  loadedPage: number;
  hasMore: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  error?: string;
}

function mergeDedupeVideos(
  existing: VideoCatalogLessonItem[],
  incoming: VideoCatalogLessonItem[]
): VideoCatalogLessonItem[] {
  const seen = new Set<string>();
  const merged: VideoCatalogLessonItem[] = [];
  for (const item of existing) {
    const id = item?.id ? String(item.id) : "";
    if (id && !seen.has(id)) {
      seen.add(id);
      merged.push(item);
    }
  }
  for (const item of incoming) {
    const id = item?.id ? String(item.id) : "";
    if (id && !seen.has(id)) {
      seen.add(id);
      merged.push(item);
    }
  }
  return merged;
}

function readCategoryFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return new URLSearchParams(window.location.search).get("category") || null;
  } catch {
    return null;
  }
}

function isAbortError(err: unknown): boolean {
  return Boolean(err && typeof err === "object" && (err as { name?: string }).name === "AbortError");
}

/**
 * Clean 16:10 Video Thumbnail with animated shimmer placeholder while loading
 * and reliable fallback handling so cards never flash blank white/gray boxes.
 */
const VideoThumbnail: React.FC<{
  externalId: string;
  fallbackUrl?: string | null;
  title: string;
}> = ({ externalId, fallbackUrl, title }) => {
  const isYtId = YT_ID_RE.test((externalId || "").trim());
  const primarySrc = isYtId
    ? `https://i.ytimg.com/vi/${externalId.trim()}/mqdefault.jpg`
    : fallbackUrl || "";
  const secondarySrc = isYtId
    ? `https://i.ytimg.com/vi/${externalId.trim()}/hqdefault.jpg`
    : "";

  const [src, setSrc] = useState<string>(primarySrc);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [hasFailed, setHasFailed] = useState<boolean>(!primarySrc);
  const [trackedPrimary, setTrackedPrimary] = useState<string>(primarySrc);
  const imgRef = useRef<HTMLImageElement | null>(null);

  if (trackedPrimary !== primarySrc) {
    setTrackedPrimary(primarySrc);
    setSrc(primarySrc);
    setHasFailed(!primarySrc);
    setIsLoaded(false);
  }

  useEffect(() => {
    if (
      primarySrc &&
      imgRef.current &&
      imgRef.current.complete &&
      imgRef.current.naturalWidth > 0
    ) {
      const raf = window.requestAnimationFrame(() => setIsLoaded(true));
      return () => window.cancelAnimationFrame(raf);
    }
  }, [primarySrc]);

  const handleImageError = () => {
    if (secondarySrc && src !== secondarySrc) {
      setSrc(secondarySrc);
      return;
    }
    setHasFailed(true);
    setIsLoaded(true);
  };

  return (
    <div className="relative w-full h-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
      {!isLoaded && !hasFailed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-slate-200/80 dark:bg-slate-800 before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/50 dark:before:via-white/10 before:to-transparent"
        />
      )}

      {hasFailed ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-canvas-subtle px-3 text-center">
          <Film className="w-6 h-6 text-brand-text opacity-60" />
          <span className="text-[0.6875rem] font-semibold text-sub line-clamp-1">
            {title}
          </span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={title}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={handleImageError}
          className={`w-full h-full object-cover transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover:scale-[1.03] ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-slate-950/0 lg:group-hover:bg-slate-950/20 transition-colors duration-200 flex items-center justify-center"
      >
        <div className="w-10 h-10 rounded-full bg-surface/95 text-brand-text shadow-md flex items-center justify-center opacity-0 scale-90 lg:group-hover:opacity-100 lg:group-hover:scale-100 transition-[transform,opacity] duration-200 ease-out">
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </div>
      </div>
    </div>
  );
};

interface CategorySectionCarouselDeckProps {
  categorySlug: string;
  categoryName: string;
  items: VideoCatalogLessonItem[];
  total: number;
  hasMore: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  onTriggerLoadMore: () => void;
  onRetryLoadMore: () => void;
  practiceMode: "dictation" | "shadowing";
  isAuthResolved: boolean;
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
  isLessonCompleted?: (lesson: VideoCatalogLessonItem) => boolean;
  headerLeft: React.ReactNode;
}

const CategorySectionCarouselDeck: React.FC<CategorySectionCarouselDeckProps> = ({
  categorySlug,
  categoryName,
  items,
  total,
  hasMore: propHasMore,
  isLoadingMore = false,
  loadMoreError,
  onTriggerLoadMore,
  onRetryLoadMore,
  practiceMode,
  isAuthResolved,
  onSelectVideoLesson,
  isLessonCompleted,
  headerLeft,
}) => {
  const expectedTotal = Math.max(total, items.length);
  const hasMore = propHasMore && items.length < expectedTotal;
  const usesCarousel = expectedTotal > EDITORIAL_PAGE_SIZE;
  const pages = useMemo(
    () => (usesCarousel ? chunkEditorialPages(items, EDITORIAL_PAGE_SIZE, false) : []),
    [items, usesCarousel]
  );
  const desktopTotalPages = Math.max(1, Math.ceil(expectedTotal / EDITORIAL_PAGE_SIZE));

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
    itemsCount: items.length,
    totalCount: expectedTotal,
    pagesCount: pages.length,
    desktopTotalPages,
    hasMore,
    pageSize: EDITORIAL_PAGE_SIZE,
    onTriggerLoadMore,
    enabled: usesCarousel,
  });

  const pendingSlotsCount = hasMore
    ? Math.min(EDITORIAL_PAGE_SIZE, Math.max(1, expectedTotal - items.length))
    : 0;

  return (
    <>
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="flex items-center gap-2 min-w-0">{headerLeft}</div>

        {usesCarousel && totalPages > 1 && (
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-mono font-semibold text-muted-theme mx-0.5 tabular-nums">
              {Math.min(currentPage + 1, totalPages)}/{totalPages}
            </span>

            <button
              type="button"
              onClick={() => scrollToDirection("left")}
              disabled={!canScrollLeft}
              aria-label={`Lướt trái ${categoryName}`}
              className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
            </button>

            <button
              type="button"
              onClick={() => scrollToDirection("right")}
              disabled={!canScrollRight}
              aria-label={`Lướt phải ${categoryName}`}
              className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
            >
              <ChevronRight className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>
        )}
      </div>

      {usesCarousel ? (
        <div
          className="relative"
          data-section-layout={categorySlug}
          aria-roledescription="carousel"
          onKeyDown={handleKeyDown}
        >
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className={SMOOTH_CAROUSEL_TRACK_CLASS}
          >
            {pages.map((pageItems, pageIdx) => (
              <div key={pageIdx} className={SMOOTH_CAROUSEL_SLIDE_CLASS}>
                {pageItems.map((video, itemIdx) => {
                  const globalIdx = pageIdx * EDITORIAL_PAGE_SIZE + itemIdx;
                  const isAppended = globalIdx >= newlyAppendedStartIndex;
                  return (
                    <div
                      key={video.id}
                      data-carousel-item="true"
                      className={`${SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS}${
                        isAppended ? " animate-carousel-card-in" : ""
                      }`}
                      style={
                        isAppended
                          ? { animationDelay: `${(itemIdx % EDITORIAL_PAGE_SIZE) * 30}ms` }
                          : undefined
                      }
                    >
                      <VideoCardItem
                        lesson={video}
                        practiceMode={practiceMode}
                        isAuthResolved={isAuthResolved}
                        isCompleted={Boolean(isLessonCompleted?.(video))}
                        onSelectVideoLesson={onSelectVideoLesson}
                      />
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
                    className="w-full min-w-full shrink-0 snap-start sm:col-span-full rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <p className="text-xs sm:text-sm font-medium">{loadMoreError}</p>
                    </div>
                    <button
                      type="button"
                      onClick={onRetryLoadMore}
                      className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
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
                      <EditorialTileSkeleton
                        includeActionsRow={true}
                        className={isLoadingMore ? "opacity-100" : "opacity-80"}
                      />
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className={EDITORIAL_GRID_5_CLASS} data-section-layout={categorySlug}>
          {items.map((video) => (
            <VideoCardItem
              key={video.id}
              lesson={video}
              practiceMode={practiceMode}
              isAuthResolved={isAuthResolved}
              isCompleted={Boolean(isLessonCompleted?.(video))}
              onSelectVideoLesson={onSelectVideoLesson}
            />
          ))}
        </div>
      )}
    </>
  );
};

export const VideoCatalogBrowseView: React.FC<VideoCatalogBrowseViewProps> = ({
  practiceMode = "dictation",
  onSelectVideoLesson,
  userId,
  completedLessonIds = [],
  isAuthResolved = true,
}) => {
  const isCheckingSession = useAuthStore((s) => s.isCheckingSession);
  const {
    categoriesByMode,
    fetchCategories,
    fetchCategoryLessons,
  } = useVideoCatalogStore();

  const storeCategory = useVideoCatalogStore((s) => s.filters.selectedCategory ?? "all");
  const setStoreCategory = useVideoCatalogStore((s) => s.setVideoCategory);
  const selectedLevel = useVideoCatalogStore((s) => s.filters.selectedLevel ?? "Tất cả");
  const setSelectedLevel = useVideoCatalogStore((s) => s.setVideoLevel);
  const searchQuery = useVideoCatalogStore((s) => s.filters.searchQuery ?? "");
  const setSearchQuery = useVideoCatalogStore((s) => s.setVideoSearchQuery);
  const sortBy = useVideoCatalogStore((s) => s.filters.sortBy ?? "popular");
  const setSortBy = useVideoCatalogStore((s) => s.setVideoSortBy);

  const [urlCategoryOverride, setUrlCategoryOverride] = useState<string | null>(() =>
    readCategoryFromUrl()
  );
  const selectedCategory = urlCategoryOverride ?? storeCategory;

  // Sync URL `?category=<slug>` on browser Back/Forward
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const fromUrl = readCategoryFromUrl() || "all";
      setUrlCategoryOverride(null);
      setStoreCategory(fromUrl);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [setStoreCategory]);

  const buildCategoryHref = useCallback((slug: string) => {
    if (typeof window === "undefined") {
      return slug === "all"
        ? "/study/listening-speaking/video"
        : `/study/listening-speaking/video?category=${encodeURIComponent(slug)}`;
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

  const selectCategory = useCallback(
    (slug: string) => {
      setUrlCategoryOverride(null);
      setStoreCategory(slug);
      if (typeof window !== "undefined") {
        try {
          window.history.pushState(window.history.state, "", buildCategoryHref(slug));
        } catch {}
      }
    },
    [setStoreCategory, buildCategoryHref]
  );

  // Categories ordered strictly by `orderIndex` (matching `video_categories` table: 0..4)
  const orderedCategories = useMemo<VideoCatalogCategory[]>(() => {
    const modeKey = buildVideoCategoriesKey(practiceMode, userId);
    const fromStore = categoriesByMode?.[modeKey]?.data;
    const fromSnapshot =
      fromStore && fromStore.length > 0
        ? fromStore
        : useVideoCatalogStore
            .getState()
            .getCachedCategoriesSnapshot(practiceMode, userId)?.data;
    const rawList =
      fromSnapshot && fromSnapshot.length > 0
        ? fromSnapshot
        : getCuratedCategoriesForMode(practiceMode).map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            description: c.description || null,
            icon: c.icon || null,
            orderIndex: c.orderIndex,
            lessonsCount: c.lessonsCount || 0,
          }));

    return [...rawList].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  }, [categoriesByMode, practiceMode, userId]);

  const orderedCategoriesRef = useRef<VideoCatalogCategory[]>(orderedCategories);
  useEffect(() => {
    orderedCategoriesRef.current = orderedCategories;
  }, [orderedCategories]);

  const effectiveSelectedCategory = useMemo(() => {
    if (selectedCategory === "all") return "all";
    if (
      orderedCategories.length > 0 &&
      !orderedCategories.some(
        (c) => c.slug === selectedCategory || c.id === selectedCategory
      )
    ) {
      return "all";
    }
    return selectedCategory;
  }, [orderedCategories, selectedCategory]);

  const filterSignature = useMemo(
    () =>
      `${practiceMode}__${selectedLevel}__${searchQuery.trim().toLowerCase()}__${sortBy}__${userId || "guest"}`,
    [practiceMode, selectedLevel, searchQuery, sortBy, userId]
  );

  const singleFilterSignature = useMemo(
    () => `${effectiveSelectedCategory}__${filterSignature}`,
    [effectiveSelectedCategory, filterSignature]
  );

  const readCachedVideoOverviewMap = useCallback(
    (catsList: VideoCatalogCategory[]) => {
      const store = useVideoCatalogStore.getState();
      const map: Record<string, CategoryFetchState> = {};
      let anyHit = false;
      for (const cat of catsList) {
        const snap = store.getCachedCategoryLessonsSequenceSnapshot({
          category: cat.slug,
          tab: practiceMode,
          level: selectedLevel,
          search: searchQuery.trim(),
          sort: sortBy,
          limit: SECTION_PAGE_SIZE,
          userId,
        });
        if (snap) {
          anyHit = true;
          map[cat.slug] = {
            status: "success",
            items: snap.lessons,
            total: snap.total,
            loadedPage: snap.loadedPage,
            hasMore: snap.hasMore,
          };
        }
      }
      return { map, anyHit };
    },
    [practiceMode, selectedLevel, searchQuery, sortBy, userId]
  );

  // Per-(filterSignature, categorySlug) state initialized synchronously from SWR/sessionStorage cache
  const [sectionStatesBySig, setSectionStatesBySig] = useState<
    Record<string, Record<string, CategoryFetchState>>
  >(() => {
    if (effectiveSelectedCategory !== "all") return {};
    const { map, anyHit } = readCachedVideoOverviewMap(orderedCategories);
    if (!anyHit) return {};
    const initialMap: Record<string, CategoryFetchState> = {};
    for (const cat of orderedCategories) {
      initialMap[cat.slug] = map[cat.slug] ?? {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 1,
        hasMore: false,
      };
    }
    return { [filterSignature]: initialMap };
  });

  const [singleCategoryState, setSingleCategoryState] = useState<{
    signature: string;
    state: CategoryFetchState;
  } | null>(() => {
    if (effectiveSelectedCategory === "all") return null;
    const snap = useVideoCatalogStore.getState().getCachedCategoryLessonsSnapshot({
      category: effectiveSelectedCategory,
      tab: practiceMode,
      level: selectedLevel,
      search: searchQuery.trim(),
      sort: sortBy,
      limit: ALL_CATEGORY_FETCH_LIMIT,
      userId,
    });
    if (!snap) return null;
    return {
      signature: singleFilterSignature,
      state: {
        status: "success",
        items: snap.data.lessons,
        total: snap.data.total,
        loadedPage: 1,
        hasMore: false,
      },
    };
  });

  const sequenceGenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightLoadMoreRef = useRef<Set<string>>(new Set());

  // Helper to update a single category's state safely for the active signature
  const commitCategoryState = useCallback(
    (sig: string, slug: string, next: CategoryFetchState) => {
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

  // SWR + top-down reveal loader (`categories` -> category 0..4):
  // - Fresh cache (<5m): renders 0ms with 0 network requests.
  // - Stale cache (>=5m): keeps cached cards visible (no skeleton flash) and refreshes silently.
  // - Cold miss: waits for categories via `afterAbove` then commits top-down via `inOrder`.
  useEffect(() => {
    const store = useVideoCatalogStore.getState();
    store.hydrateVideoSessionCaches();

    if (isCheckingSession && !isAuthResolved) {
      return;
    }

    abortControllerRef.current?.abort();
    inFlightLoadMoreRef.current.clear();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++sequenceGenRef.current;

    const isAllCategories = effectiveSelectedCategory === "all";
    const activeSig = isAllCategories ? filterSignature : singleFilterSignature;

    const processCategories = (
      sortedCats: VideoCatalogCategory[],
      catSnapshotIsFresh: boolean
    ) => {
      if (signal.aborted || sequenceGenRef.current !== currentGen) return;

      const latestStore = useVideoCatalogStore.getState();

      if (!isAllCategories) {
        const targetCat =
          sortedCats.find(
            (c) => c.slug === effectiveSelectedCategory || c.id === effectiveSelectedCategory
          )?.slug || effectiveSelectedCategory;

        const singleSnap = latestStore.getCachedCategoryLessonsSnapshot({
          category: targetCat,
          tab: practiceMode,
          level: selectedLevel,
          search: searchQuery.trim(),
          sort: sortBy,
          limit: ALL_CATEGORY_FETCH_LIMIT,
          userId,
        });

        if (singleSnap) {
          setSingleCategoryState({
            signature: activeSig,
            state: {
              status: "success",
              items: singleSnap.data.lessons,
              total: singleSnap.data.total,
              loadedPage: 1,
              hasMore: false,
            },
          });
          if (singleSnap.isFresh && catSnapshotIsFresh) {
            return;
          }
        } else {
          setSingleCategoryState({
            signature: activeSig,
            state: {
              status: "loading",
              items: [],
              total: 0,
              loadedPage: 1,
              hasMore: false,
            },
          });
        }

        void fetchCategoryLessons(
          {
            category: targetCat,
            tab: practiceMode,
            level: selectedLevel,
            search: searchQuery.trim(),
            sort: sortBy,
            limit: ALL_CATEGORY_FETCH_LIMIT,
            userId,
          },
          { forceRefresh: Boolean(singleSnap?.isStale), signal }
        ).then(
          (res) => {
            if (signal.aborted || sequenceGenRef.current !== currentGen) return;
            setSingleCategoryState({
              signature: activeSig,
              state: {
                status: "success",
                items: res.lessons,
                total: res.total,
                loadedPage: 1,
                hasMore: false,
              },
            });
          },
          (err) => {
            if (signal.aborted || isAbortError(err) || sequenceGenRef.current !== currentGen) {
              return;
            }
            if (singleSnap) return;
            setSingleCategoryState({
              signature: activeSig,
              state: {
                status: "error",
                items: [],
                total: 0,
                loadedPage: 1,
                hasMore: false,
                error: "Chưa tải được danh sách video của mục này. Hãy thử lại.",
              },
            });
          }
        );
        return;
      }

      const snapsBySlug: Record<
        string,
        ReturnType<typeof latestStore.getCachedCategoryLessonsSequenceSnapshot>
      > = {};
      const initialMap: Record<string, CategoryFetchState> = {};
      let allFresh = catSnapshotIsFresh;

      for (const cat of sortedCats) {
        const snap = latestStore.getCachedCategoryLessonsSequenceSnapshot({
          category: cat.slug,
          tab: practiceMode,
          level: selectedLevel,
          search: searchQuery.trim(),
          sort: sortBy,
          limit: SECTION_PAGE_SIZE,
          userId,
        });
        snapsBySlug[cat.slug] = snap;
        if (snap) {
          initialMap[cat.slug] = {
            status: "success",
            items: snap.lessons,
            total: snap.total,
            loadedPage: snap.loadedPage,
            hasMore: snap.hasMore,
          };
          if (snap.isStale) allFresh = false;
        } else {
          initialMap[cat.slug] = {
            status: "loading",
            items: [],
            total: 0,
            loadedPage: 1,
            hasMore: false,
          };
          allFresh = false;
        }
      }

      setSectionStatesBySig((prev) => ({
        ...prev,
        [activeSig]: initialMap,
      }));

      if (allFresh) {
        return;
      }

      let previousReveal: Promise<unknown> = Promise.resolve();
      for (const cat of sortedCats) {
        const snap = snapsBySlug[cat.slug];
        if (snap?.isFresh) {
          previousReveal = inOrder(
            previousReveal,
            Promise.resolve({ ok: true as const, res: snap })
          );
          continue;
        }

        const catPromise = fetchCategoryLessons(
          {
            category: cat.slug,
            tab: practiceMode,
            level: selectedLevel,
            search: searchQuery.trim(),
            sort: sortBy,
            page: 1,
            limit: SECTION_PAGE_SIZE,
            userId,
          },
          { forceRefresh: Boolean(snap?.isStale), signal }
        ).then(
          (res) => ({ ok: true as const, res }),
          (err) => ({ ok: false as const, err })
        );

        previousReveal = inOrder(previousReveal, catPromise).then((outcome) => {
          if (signal.aborted || sequenceGenRef.current !== currentGen) return;
          if (outcome.ok) {
            setSectionStatesBySig((prev) => {
              const prevSigMap = prev[activeSig] || {};
              const prevCat = prevSigMap[cat.slug];
              const keepLoadedTail =
                prevCat &&
                prevCat.status === "success" &&
                prevCat.items.length > SECTION_PAGE_SIZE;
              const merged = keepLoadedTail
                ? mergeDedupeVideos(outcome.res.lessons, prevCat.items)
                : outcome.res.lessons;
              const nextTotal = Math.max(outcome.res.total, merged.length);
              const nextHasMore =
                merged.length < nextTotal &&
                (typeof outcome.res.hasMore === "boolean"
                  ? outcome.res.hasMore
                  : merged.length < nextTotal);
              return {
                ...prev,
                [activeSig]: {
                  ...prevSigMap,
                  [cat.slug]: {
                    status: "success",
                    items: merged,
                    total: nextTotal,
                    loadedPage: keepLoadedTail ? prevCat.loadedPage : 1,
                    hasMore: nextHasMore,
                  },
                },
              };
            });
          } else {
            if (isAbortError(outcome.err) || signal.aborted || snap) return;
            commitCategoryState(activeSig, cat.slug, {
              status: "error",
              items: [],
              total: 0,
              loadedPage: 1,
              hasMore: false,
              error: "Chưa tải được mục này. Hãy thử lại.",
            });
          }
        });
      }
    };

    const run = () => {
      if (signal.aborted || sequenceGenRef.current !== currentGen) return;

      const latestStore = useVideoCatalogStore.getState();
      const catSnap = latestStore.getCachedCategoriesSnapshot(practiceMode, userId);
      const fallbackCats = orderedCategoriesRef.current;

      if (catSnap) {
        const sortedCachedCats = [...catSnap.data].sort(
          (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
        );
        if (catSnap.isStale) {
          void fetchCategories({ mode: practiceMode, userId, forceRefresh: true, signal }).catch(
            () => sortedCachedCats
          );
        }
        processCategories(sortedCachedCats, catSnap.isFresh);
        return;
      }

      // Cold miss: ensure categories settle first via `afterAbove`, then chain lessons top-down
      const categoriesPromise = fetchCategories({ mode: practiceMode, userId, signal }).catch(
        () => fallbackCats
      );

      void afterAbove(categoriesPromise, async () => {
        if (signal.aborted || sequenceGenRef.current !== currentGen) return;

        const resolvedCategories = await categoriesPromise.catch(() => fallbackCats);
        const sortedCats = [
          ...(resolvedCategories?.length ? resolvedCategories : fallbackCats),
        ].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));

        processCategories(sortedCats, true);
      });
    };

    const searchDelayMs = searchQuery.trim() ? 180 : 0;
    const timer = setTimeout(run, searchDelayMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    effectiveSelectedCategory,
    practiceMode,
    selectedLevel,
    searchQuery,
    sortBy,
    userId,
    isAuthResolved,
    isCheckingSession,
    filterSignature,
    singleFilterSignature,
    fetchCategories,
    fetchCategoryLessons,
    commitCategoryState,
  ]);

  // Retry a single failed section without discarding sibling categories
  const handleRetryCategory = useCallback(
    async (slug: string) => {
      const controller = abortControllerRef.current;
      const signal = controller?.signal;
      const currentGen = sequenceGenRef.current;
      const isAll = effectiveSelectedCategory === "all";
      const sig = isAll ? filterSignature : singleFilterSignature;

      if (isAll) {
        commitCategoryState(sig, slug, {
          status: "loading",
          items: [],
          total: 0,
          loadedPage: 1,
          hasMore: false,
        });
      } else {
        setSingleCategoryState({
          signature: sig,
          state: {
            status: "loading",
            items: [],
            total: 0,
            loadedPage: 1,
            hasMore: false,
          },
        });
      }

      try {
        const res = await fetchCategoryLessons(
          {
            category: slug,
            tab: practiceMode,
            level: selectedLevel,
            search: searchQuery.trim(),
            sort: sortBy,
            page: 1,
            limit: isAll ? SECTION_PAGE_SIZE : ALL_CATEGORY_FETCH_LIMIT,
            userId,
          },
          { forceRefresh: true, signal }
        );
        if (signal?.aborted || sequenceGenRef.current !== currentGen) return;
        const nextHasMore =
          isAll &&
          res.lessons.length < res.total &&
          (typeof res.hasMore === "boolean" ? res.hasMore : res.lessons.length < res.total);
        const nextState: CategoryFetchState = {
          status: "success",
          items: res.lessons,
          total: res.total,
          loadedPage: 1,
          hasMore: nextHasMore,
        };
        if (isAll) {
          commitCategoryState(sig, slug, nextState);
        } else {
          setSingleCategoryState({ signature: sig, state: nextState });
        }
      } catch (err) {
        if (signal?.aborted || isAbortError(err) || sequenceGenRef.current !== currentGen) {
          return;
        }
        const errState: CategoryFetchState = {
          status: "error",
          items: [],
          total: 0,
          loadedPage: 1,
          hasMore: false,
          error: "Chưa tải được mục này. Hãy thử lại.",
        };
        if (isAll) {
          commitCategoryState(sig, slug, errState);
        } else {
          setSingleCategoryState({ signature: sig, state: errState });
        }
      }
    },
    [
      effectiveSelectedCategory,
      filterSignature,
      singleFilterSignature,
      practiceMode,
      selectedLevel,
      searchQuery,
      sortBy,
      userId,
      fetchCategoryLessons,
      commitCategoryState,
    ]
  );

  const completedIdSet = useMemo(
    () => new Set(completedLessonIds.map(String)),
    [completedLessonIds]
  );

  const isVideoLessonCompleted = useCallback(
    (lesson: VideoCatalogLessonItem) =>
      Boolean(
        isAuthResolved &&
          (lesson?.userStatus === "COMPLETED" ||
            completedIdSet.has(String(lesson?.id)) ||
            (lesson?.slug && completedIdSet.has(String(lesson.slug))))
      ),
    [isAuthResolved, completedIdSet]
  );

  const hasActiveFilters =
    effectiveSelectedCategory !== "all" ||
    selectedLevel !== "Tất cả" ||
    searchQuery.trim() !== "" ||
    sortBy !== "popular";

  const currentStatesMap = useMemo(() => {
    const existing = sectionStatesBySig[filterSignature];
    if (existing) return existing;
    const { map } = readCachedVideoOverviewMap(orderedCategories);
    return map;
  }, [sectionStatesBySig, filterSignature, readCachedVideoOverviewMap, orderedCategories]);

  const currentStatesMapRef = useRef(currentStatesMap);
  useEffect(() => {
    currentStatesMapRef.current = currentStatesMap;
  }, [currentStatesMap]);

  // Horizontal on-demand silent loader: ONLY triggered when user swipes/clicks right on a video category
  const loadMoreVideoCategory = useCallback(
    (slug: string, forceRetry = false, snapshot?: CategoryFetchState) => {
      const current = snapshot ?? currentStatesMapRef.current[slug];
      if (!current || current.status !== "success") return;
      if (!current.hasMore || current.items.length >= current.total) return;
      if (current.isLoadingMore) return;
      if (current.loadMoreError && !forceRetry) return;

      const nextPage = Math.max(1, current.loadedPage || 1) + 1;
      const sigSnapshot = filterSignature;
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

      void fetchCategoryLessons(
        {
          category: slug,
          tab: practiceMode,
          level: selectedLevel,
          search: searchQuery.trim(),
          sort: sortBy,
          page: nextPage,
          limit: SECTION_PAGE_SIZE,
          userId,
        },
        { forceRefresh: forceRetry, signal }
      )
        .then(
          (res) => {
            if (signal?.aborted || sequenceGenRef.current !== genSnapshot) return;
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[sigSnapshot] || {};
              const base = currentSigMap[slug] || current;
              const merged = mergeDedupeVideos(base.items, res.lessons);
              const nextTotal = Math.max(res.total, merged.length);
              const nextHasMore =
                merged.length < nextTotal &&
                res.lessons.length > 0 &&
                (typeof res.hasMore === "boolean" ? res.hasMore : merged.length < nextTotal);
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
            if (signal?.aborted || isAbortError(err) || sequenceGenRef.current !== genSnapshot) {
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
                    loadMoreError: "Chưa tải thêm được video. Hãy thử lại.",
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
    [filterSignature, practiceMode, selectedLevel, searchQuery, sortBy, userId, fetchCategoryLessons]
  );

  const loadingFlags = useMemo(
    () =>
      orderedCategories.map((cat) => {
        const st = currentStatesMap[cat.slug];
        return !st || st.status === "loading";
      }),
    [orderedCategories, currentStatesMap]
  );
  const canShowSection = topDown(loadingFlags);

  const totalCategoryLessonCount = useMemo(() => {
    const fromLoaded = orderedCategories.reduce((sum, c) => {
      const st = currentStatesMap[c.slug];
      if (st?.status === "success") return sum + st.total;
      return sum + (c.lessonsCount || 0);
    }, 0);
    return fromLoaded;
  }, [orderedCategories, currentStatesMap]);

  const selectedCategoryObj = orderedCategories.find(
    (c) => c.slug === effectiveSelectedCategory || c.id === effectiveSelectedCategory
  );

  const activeSingleState: CategoryFetchState = useMemo(() => {
    if (singleCategoryState?.signature === singleFilterSignature) {
      return singleCategoryState.state;
    }
    if (effectiveSelectedCategory !== "all") {
      const snap = useVideoCatalogStore.getState().getCachedCategoryLessonsSnapshot({
        category: effectiveSelectedCategory,
        tab: practiceMode,
        level: selectedLevel,
        search: searchQuery.trim(),
        sort: sortBy,
        limit: ALL_CATEGORY_FETCH_LIMIT,
        userId,
      });
      if (snap) {
        return {
          status: "success",
          items: snap.data.lessons,
          total: snap.data.total,
          loadedPage: 1,
          hasMore: false,
        };
      }
    }
    return { status: "loading", items: [], total: 0, loadedPage: 1, hasMore: false };
  }, [
    singleCategoryState,
    singleFilterSignature,
    effectiveSelectedCategory,
    practiceMode,
    selectedLevel,
    searchQuery,
    sortBy,
    userId,
  ]);

  // Compute staggered delay offsets across the 5 category skeletons (0, 2, 4, 6, 8 -> 0..720ms)
  const staggerOffsets = useMemo(
    () => orderedCategories.map((_, idx) => idx * 2),
    [orderedCategories]
  );

  return (
    <div className="space-y-6 select-none font-sans">
      {/* 1. CLEAN SEARCH & FILTERS TOOLBAR + UNIFIED CATEGORY TABS */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="relative flex-1 md:max-w-md min-w-0 flex items-center">
            <Search className="w-4 h-4 text-muted-theme absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm video theo chủ đề, phim, diễn giả..."
              aria-label="Tìm video theo chủ đề, phim, diễn giả"
              className={`w-full h-9 pl-10 ${
                searchQuery ? "pr-10" : "pr-4"
              } rounded-full bg-surface-input border border-theme text-base sm:text-[0.8125rem] text-main placeholder:text-muted-theme focus:outline-none focus:bg-surface focus:border-brand transition-colors`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <div
              role="group"
              aria-label="Lọc theo trình độ CEFR"
              className="inline-flex items-center gap-0.5 h-9 bg-canvas-subtle p-1 rounded-full border border-theme shrink-0"
            >
              {CEFR_LEVELS.map((lvl) => {
                const isActive = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={`h-7 px-3 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center ${
                      isActive
                        ? "bg-surface text-brand-text shadow-2xs"
                        : "text-sub hover:text-main"
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-theme bg-surface-input hover:bg-surface focus-within:bg-surface focus-within:border-brand text-xs text-sub transition-colors shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-muted-theme shrink-0" />
              <select
                aria-label="Sắp xếp video"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent font-semibold text-xs text-main focus:outline-none cursor-pointer pr-1"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    className="bg-[var(--color-surface)] text-[var(--color-text-primary)]"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  selectCategory("all");
                  setSelectedLevel("Tất cả");
                  setSearchQuery("");
                  setSortBy("popular");
                }}
                className="h-9 px-3 rounded-full text-xs font-semibold text-brand-text hover:bg-brand-tint transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Đặt lại
              </button>
            )}
          </div>
        </div>

        {/* ROW 2: Category Tabs ordered strictly by `orderIndex` */}
        <div
          role="tablist"
          aria-label="Chủ đề video"
          className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar scroll-smooth min-w-0"
        >
          <button
            type="button"
            onClick={() => selectCategory("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              effectiveSelectedCategory === "all"
                ? "bg-brand text-white"
                : "text-sub hover:bg-surface-hover hover:text-main"
            }`}
          >
            <span>Tất cả</span>
            <span
              className={`font-mono text-[0.6875rem] tabular-nums ${
                effectiveSelectedCategory === "all" ? "text-white/80" : "text-muted-theme"
              }`}
            >
              {totalCategoryLessonCount}
            </span>
          </button>

          {orderedCategories.map((cat) => {
            const isActive =
              effectiveSelectedCategory === cat.slug || effectiveSelectedCategory === cat.id;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => selectCategory(cat.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-brand text-white font-bold"
                    : "text-sub hover:bg-surface-hover hover:text-main"
                }`}
              >
                <VideoCategoryIcon
                  slug={cat.slug}
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? "text-white" : "text-muted-theme"
                  }`}
                />
                <span>{cat.name}</span>
                {typeof cat.lessonsCount === "number" && (
                  <span
                    className={`font-mono text-[0.6875rem] tabular-nums ${
                      isActive ? "text-white/80" : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {cat.lessonsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. VIDEO CATALOG SECTIONS — Unboxed Headers Visible Immediately, Top-Down Sequential Reveal */}
      <AnimatePresence initial={false} mode="wait">
        {effectiveSelectedCategory === "all" ? (
          <div key={`video-sections-${practiceMode}`} className="space-y-9">
            {orderedCategories.map((category, idx) => {
              const catState = currentStatesMap[category.slug];
              const isRevealed = canShowSection(idx) && Boolean(catState) && catState.status !== "loading";
              const expectedRows =
                selectedLevel === "Tất cả" && !searchQuery.trim()
                  ? Math.min(Math.max(category.lessonsCount || 4, 1), SECTION_PAGE_SIZE)
                  : Math.min(Math.max(category.lessonsCount || 4, 1), EDITORIAL_PAGE_SIZE);

              const headerLeft = (
                <>
                  <VideoCategoryIcon
                    slug={category.slug}
                    className="w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-brand-text shrink-0"
                  />
                  <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                    {category.name}
                  </h2>
                  {isRevealed && catState?.status === "success" ? (
                    <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums shrink-0">
                      ({catState.total})
                    </span>
                  ) : (
                    <ShimmerBox className="h-3.5 w-8 rounded shrink-0" />
                  )}
                </>
              );

              return (
                <section
                  key={category.slug}
                  data-video-category={category.slug}
                  className="space-y-3.5 min-w-0"
                >
                  {!isRevealed ? (
                    <>
                      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                        <div className="flex items-center gap-2 min-w-0">{headerLeft}</div>
                        {expectedRows > EDITORIAL_PAGE_SIZE && (
                          <div className="flex items-center gap-1.5 shrink-0 opacity-40" aria-hidden="true">
                            <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                              <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
                            </span>
                            <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                              <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                            </span>
                          </div>
                        )}
                      </div>
                      <VideoCategorySectionSkeleton
                        rows={expectedRows}
                        from={staggerOffsets[idx] || 0}
                      />
                    </>
                  ) : catState?.status === "error" ? (
                    <>
                      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                        <div className="flex items-center gap-2 min-w-0">{headerLeft}</div>
                      </div>
                      <div
                        role="alert"
                        className="rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <p className="text-xs sm:text-sm font-medium">
                            {catState.error || "Chưa tải được mục này. Hãy thử lại."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleRetryCategory(category.slug)}
                          className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Thử lại</span>
                        </button>
                      </div>
                    </>
                  ) : catState?.items.length === 0 ? (
                    <>
                      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                        <div className="flex items-center gap-2 min-w-0">{headerLeft}</div>
                      </div>
                      <p className="py-6 text-xs sm:text-sm text-sub text-center">
                        Mục này chưa có video phù hợp bộ lọc hiện tại.
                      </p>
                    </>
                  ) : (
                    <CategorySectionCarouselDeck
                      key={`${category.slug}-${filterSignature}`}
                      categorySlug={category.slug}
                      categoryName={category.name}
                      items={catState.items}
                      total={catState.total}
                      hasMore={catState.hasMore}
                      isLoadingMore={catState.isLoadingMore}
                      loadMoreError={catState.loadMoreError}
                      onTriggerLoadMore={() => loadMoreVideoCategory(category.slug, false, catState)}
                      onRetryLoadMore={() => loadMoreVideoCategory(category.slug, true, catState)}
                      practiceMode={practiceMode}
                      isAuthResolved={isAuthResolved}
                      isLessonCompleted={isVideoLessonCompleted}
                      onSelectVideoLesson={onSelectVideoLesson}
                      headerLeft={headerLeft}
                    />
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <motion.section
            key={`video-single-${effectiveSelectedCategory}-${practiceMode}-${selectedLevel}-${sortBy}`}
            data-video-category={effectiveSelectedCategory}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="space-y-4 min-w-0"
          >
            <div className="flex items-center justify-between gap-3 flex-wrap min-h-8">
              <div className="flex items-center gap-2 min-w-0">
                {selectedCategoryObj && (
                  <VideoCategoryIcon
                    slug={selectedCategoryObj.slug}
                    className="w-4 h-4 text-brand-text shrink-0"
                  />
                )}
                <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                  {selectedCategoryObj ? selectedCategoryObj.name : "Danh sách video"}
                </h2>
                {activeSingleState.status === "success" ? (
                  <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums shrink-0">
                    ({activeSingleState.total})
                  </span>
                ) : (
                  <ShimmerBox className="h-3.5 w-8 rounded shrink-0" />
                )}
              </div>

              <Link
                href={buildCategoryHref("all")}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    selectCategory("all");
                  }
                }}
                className="h-8 px-3 rounded-full border border-theme bg-surface text-xs font-semibold text-sub hover:text-brand-text hover:border-brand/50 inline-flex items-center gap-1.5 transition-colors shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Tất cả chủ đề</span>
              </Link>
            </div>

            {activeSingleState.status === "loading" ? (
              <VideoCategorySectionSkeleton
                rows={Math.min(Math.max(selectedCategoryObj?.lessonsCount || 5, 1), 5)}
                from={0}
              />
            ) : activeSingleState.status === "error" ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <p className="text-xs sm:text-sm font-medium">
                    {activeSingleState.error || "Chưa tải được mục này. Hãy thử lại."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRetryCategory(effectiveSelectedCategory)}
                  className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Thử lại</span>
                </button>
              </div>
            ) : activeSingleState.items.length === 0 ? (
              <div className="py-12 px-4 text-center space-y-3">
                <Video className="w-8 h-8 text-muted-theme mx-auto opacity-50" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-main">
                    Không tìm thấy video phù hợp bộ lọc hiện tại
                  </p>
                  <p className="text-xs text-sub">
                    Hãy xóa bộ lọc hoặc quay lại toàn bộ danh mục video.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    selectCategory("all");
                    setSelectedLevel("Tất cả");
                    setSearchQuery("");
                    setSortBy("popular");
                  }}
                  className="px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Xem toàn bộ video
                </button>
              </div>
            ) : (
              <div className={EDITORIAL_GRID_5_CLASS}>
                {activeSingleState.items.map((video) => (
                  <VideoCardItem
                    key={video.id}
                    lesson={video}
                    practiceMode={practiceMode}
                    isAuthResolved={isAuthResolved}
                    isCompleted={isVideoLessonCompleted(video)}
                    onSelectVideoLesson={onSelectVideoLesson}
                  />
                ))}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};

const VideoCardItem: React.FC<{
  lesson: VideoCatalogLessonItem;
  practiceMode?: "dictation" | "shadowing";
  isAuthResolved?: boolean;
  isCompleted?: boolean;
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
  className?: string;
}> = ({
  lesson,
  practiceMode = "dictation",
  isAuthResolved = true,
  isCompleted = false,
  onSelectVideoLesson,
  className = "",
}) => {
  const sentencesCount = lesson.totalSentences ?? 0;
  const modeLabel = practiceMode === "shadowing" ? "Nhại âm" : "Nghe chép";
  const countLabel =
    sentencesCount > 0 ? `${sentencesCount} câu · ${modeLabel}` : modeLabel;
  const completedCount =
    typeof lesson?.completedSentencesCount === "number"
      ? lesson.completedSentencesCount
      : 0;
  const inProgressText =
    isAuthResolved && !isCompleted && completedCount > 0 && sentencesCount > 0
      ? `${Math.min(completedCount, sentencesCount)}/${sentencesCount}`
      : null;

  return (
    <EditorialMediaTile
      media={
        <VideoThumbnail
          externalId={lesson.externalId}
          fallbackUrl={lesson.thumbnailUrl}
          title={lesson.title}
        />
      }
      levelLabel={lesson.cefrLevel || "B1"}
      categoryLabel={lesson.category?.name || "Video"}
      durationLabel={lesson.durationFormatted}
      title={lesson.title}
      titleClassName="min-h-[2.75em]"
      titleAs="h3"
      countLabel={countLabel}
      isCompleted={isCompleted}
      inProgressText={inProgressText}
      onSelect={() => onSelectVideoLesson?.(lesson)}
      className={className}
      footerActions={
        <Link
          href={`/study/listening-speaking/video/comprehension/${lesson.id}`}
          title="Làm bài Đọc hiểu AI +25 XP"
          className="inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-violet-600 dark:text-violet-400 hover:underline py-0.5 shrink-0"
        >
          <BookOpen className="w-3 h-3 shrink-0" />
          <span>Đọc hiểu AI</span>
        </Link>
      }
    />
  );
};
