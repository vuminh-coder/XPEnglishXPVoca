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
  VideoCatalogLessonItem,
  VideoCatalogCategory,
} from "@/stores/videoCatalogStore";
import { useAuthStore } from "@/stores/authStore";
import { getCuratedCategoriesForMode } from "@/features/listening/data/curatedVideoCatalog";
import {
  EditorialMediaTile,
  EDITORIAL_GRID_5_CLASS,
  EDITORIAL_PAGE_SIZE,
  chunkEditorialPages,
} from "./EditorialMediaCatalog";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const SECTION_PAGE_SIZE = 8;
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
  error?: string;
}

function readCategoryFromUrl(): string {
  if (typeof window === "undefined") return "all";
  try {
    return new URLSearchParams(window.location.search).get("category") || "all";
  } catch {
    return "all";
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
          className={`w-full h-full object-cover transition-all duration-300 lg:group-hover:scale-[1.03] ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-slate-950/0 lg:group-hover:bg-slate-950/20 transition-colors duration-200 flex items-center justify-center"
      >
        <div className="w-10 h-10 rounded-full bg-surface/95 text-brand-text shadow-md flex items-center justify-center opacity-0 scale-90 lg:group-hover:opacity-100 lg:group-hover:scale-100 transition-all duration-200">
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
  viewAllHref?: string;
  onViewAllClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  practiceMode: "dictation" | "shadowing";
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
  isLessonCompleted?: (lesson: VideoCatalogLessonItem) => boolean;
  headerLeft: React.ReactNode;
}

const CategorySectionCarouselDeck: React.FC<CategorySectionCarouselDeckProps> = ({
  categorySlug,
  categoryName,
  items,
  total,
  viewAllHref,
  onViewAllClick,
  practiceMode,
  onSelectVideoLesson,
  isLessonCompleted,
  headerLeft,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);

  const usesCarousel = items.length > EDITORIAL_PAGE_SIZE;
  const pages = useMemo(
    () => (usesCarousel ? chunkEditorialPages(items, EDITORIAL_PAGE_SIZE, false) : []),
    [items, usesCarousel]
  );
  const totalPages = isMobileView ? items.length : pages.length;

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const syncMobile = () => setIsMobileView(mq.matches);
    const raf = window.requestAnimationFrame(syncMobile);
    mq.addEventListener("change", syncMobile);
    return () => {
      window.cancelAnimationFrame(raf);
      mq.removeEventListener("change", syncMobile);
    };
  }, []);

  const updateScrollBounds = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);
    if (!isProgrammaticScrollRef.current && clientWidth > 0) {
      const gap = mobile ? 16 : 20;
      const maxSteps = mobile ? items.length : pages.length;
      const page = Math.round(scrollLeft / (clientWidth + gap));
      setCurrentPage(Math.max(0, Math.min(maxSteps - 1, page)));
    }
  }, [items.length, pages.length]);

  useEffect(() => {
    if (!usesCarousel) return;
    updateScrollBounds();
    window.addEventListener("resize", updateScrollBounds);
    return () => window.removeEventListener("resize", updateScrollBounds);
  }, [updateScrollBounds, usesCarousel]);

  const scrollToDirection = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    const maxSteps = mobile ? items.length : pages.length;
    const gap = mobile ? 16 : 20;
    const targetPage = direction === "left" ? currentPage - 1 : currentPage + 1;
    const clamped = Math.max(0, Math.min(maxSteps - 1, targetPage));
    setCurrentPage(clamped);
    setCanScrollLeft(clamped > 0);
    setCanScrollRight(clamped < maxSteps - 1);
    isProgrammaticScrollRef.current = true;

    let targetLeft = clamped * (el.clientWidth + gap);
    if (mobile) {
      const cardEl = el.querySelectorAll<HTMLElement>("[data-carousel-item='true']")[clamped];
      if (cardEl) targetLeft = cardEl.offsetLeft;
    } else {
      const slideEl = el.children[clamped] as HTMLElement | undefined;
      if (slideEl) targetLeft = slideEl.offsetLeft;
    }

    el.scrollTo({ left: targetLeft, behavior: "smooth" });
    window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      updateScrollBounds();
    }, 450);
  };

  return (
    <>
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="flex items-center gap-2 min-w-0">{headerLeft}</div>

        <div className="flex items-center gap-1.5 shrink-0">
          {viewAllHref && total > SECTION_PAGE_SIZE && (
            <Link
              href={viewAllHref}
              onClick={onViewAllClick}
              aria-label={`Xem tất cả ${categoryName} (${total} bài)`}
              className="h-8 px-3 rounded-full text-xs font-semibold text-brand-text hover:bg-brand-tint inline-flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              <span>Xem tất cả</span>
            </Link>
          )}

          {usesCarousel && totalPages > 1 && (
            <>
              <span className="text-xs font-mono font-semibold text-muted-theme mx-0.5 tabular-nums">
                {Math.min(currentPage + 1, totalPages)}/{totalPages}
              </span>

              <button
                type="button"
                onClick={() => scrollToDirection("left")}
                disabled={!canScrollLeft}
                aria-label={`Lướt trái ${categoryName}`}
                className="w-8 h-8 rounded-full border border-theme bg-surface text-sub lg:hover:text-brand-text lg:hover:border-brand/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
              </button>

              <button
                type="button"
                onClick={() => scrollToDirection("right")}
                disabled={!canScrollRight}
                aria-label={`Lướt phải ${categoryName}`}
                className="w-8 h-8 rounded-full border border-theme bg-surface text-sub lg:hover:text-brand-text lg:hover:border-brand/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
              >
                <ChevronRight className="w-4 h-4 stroke-[2.2]" />
              </button>
            </>
          )}
        </div>
      </div>

      {usesCarousel ? (
        <div className="relative" data-section-layout={categorySlug}>
          <div
            ref={scrollRef}
            onScroll={updateScrollBounds}
            className="flex items-start sm:items-stretch gap-4 sm:gap-5 overflow-x-auto scroll-smooth no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-1 -my-1 snap-x snap-mandatory"
          >
            {pages.map((pageItems, pageIdx) => (
              <div
                key={pageIdx}
                className="contents sm:grid sm:w-full sm:min-w-full sm:shrink-0 sm:snap-start sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 sm:gap-4 xl:gap-5"
              >
                {pageItems.map((video) => (
                  <div
                    key={video.id}
                    data-carousel-item="true"
                    className="w-full min-w-full shrink-0 snap-start sm:w-auto sm:min-w-0 sm:shrink"
                  >
                    <VideoCardItem
                      lesson={video}
                      practiceMode={practiceMode}
                      isCompleted={Boolean(isLessonCompleted?.(video))}
                      onSelectVideoLesson={onSelectVideoLesson}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={EDITORIAL_GRID_5_CLASS} data-section-layout={categorySlug}>
          {items.map((video) => (
            <VideoCardItem
              key={video.id}
              lesson={video}
              practiceMode={practiceMode}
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

  const [selectedCategory, setSelectedCategory] = useState<string>(() => readCategoryFromUrl());
  const [selectedLevel, setSelectedLevel] = useState<string>("Tất cả");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("popular");

  // Sync URL `?category=<slug>` on browser Back/Forward
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      setSelectedCategory(readCategoryFromUrl());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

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
      setSelectedCategory(slug);
      if (typeof window !== "undefined") {
        try {
          window.history.pushState(window.history.state, "", buildCategoryHref(slug));
        } catch {}
      }
    },
    [buildCategoryHref]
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
        const snap = store.getCachedCategoryLessonsSnapshot({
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
            items: snap.data.lessons,
            total: snap.data.total,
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
      initialMap[cat.slug] = map[cat.slug] ?? { status: "loading", items: [], total: 0 };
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
      },
    };
  });

  const sequenceGenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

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
            },
          });
          if (singleSnap.isFresh && catSnapshotIsFresh) {
            return;
          }
        } else {
          setSingleCategoryState({
            signature: activeSig,
            state: { status: "loading", items: [], total: 0 },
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
                error: "Chưa tải được danh sách video của mục này. Hãy thử lại.",
              },
            });
          }
        );
        return;
      }

      const snapsBySlug: Record<
        string,
        ReturnType<typeof latestStore.getCachedCategoryLessonsSnapshot>
      > = {};
      const initialMap: Record<string, CategoryFetchState> = {};
      let allFresh = catSnapshotIsFresh;

      for (const cat of sortedCats) {
        const snap = latestStore.getCachedCategoryLessonsSnapshot({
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
            items: snap.data.lessons,
            total: snap.data.total,
          };
          if (snap.isStale) allFresh = false;
        } else {
          initialMap[cat.slug] = { status: "loading", items: [], total: 0 };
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
            Promise.resolve({ ok: true as const, res: snap.data })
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
            commitCategoryState(activeSig, cat.slug, {
              status: "success",
              items: outcome.res.lessons,
              total: outcome.res.total,
            });
          } else {
            if (isAbortError(outcome.err) || signal.aborted || snap) return;
            commitCategoryState(activeSig, cat.slug, {
              status: "error",
              items: [],
              total: 0,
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
        commitCategoryState(sig, slug, { status: "loading", items: [], total: 0 });
      } else {
        setSingleCategoryState({
          signature: sig,
          state: { status: "loading", items: [], total: 0 },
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
            limit: isAll ? SECTION_PAGE_SIZE : ALL_CATEGORY_FETCH_LIMIT,
            userId,
          },
          { forceRefresh: true, signal }
        );
        if (signal?.aborted || sequenceGenRef.current !== currentGen) return;
        const nextState: CategoryFetchState = {
          status: "success",
          items: res.lessons,
          total: res.total,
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
        };
      }
    }
    return { status: "loading", items: [], total: 0 };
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
              const viewAllHref = buildCategoryHref(category.slug);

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
                      key={`${category.slug}-${catState.items.length}`}
                      categorySlug={category.slug}
                      categoryName={category.name}
                      items={catState.items}
                      total={catState.total}
                      viewAllHref={viewAllHref}
                      onViewAllClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                          e.preventDefault();
                          selectCategory(category.slug);
                        }
                      }}
                      practiceMode={practiceMode}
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
  isCompleted?: boolean;
  onSelectVideoLesson?: (lesson: VideoCatalogLessonItem) => void;
  className?: string;
}> = ({ lesson, practiceMode = "dictation", isCompleted = false, onSelectVideoLesson, className = "" }) => {
  const sentencesCount = lesson.totalSentences ?? 0;
  const modeLabel = practiceMode === "shadowing" ? "Nhại âm" : "Nghe chép";
  const countLabel =
    sentencesCount > 0 ? `${sentencesCount} câu · ${modeLabel}` : modeLabel;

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
