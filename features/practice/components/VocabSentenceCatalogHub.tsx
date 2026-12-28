"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Link2,
  Puzzle,
  Compass,
  AlertCircle,
  BookMarked,
  Shuffle,
  Search,
  SearchX,
  X,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";
import { inOrder, topDown } from "@/shared/lib/topDown";
import {
  EDITORIAL_PAGE_SIZE,
  chunkEditorialPages,
} from "@/features/listening/components/EditorialMediaCatalog";
import {
  SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS,
  SMOOTH_CAROUSEL_NAV_BTN_CLASS,
  SMOOTH_CAROUSEL_SLIDE_CLASS,
  SMOOTH_CAROUSEL_TRACK_CLASS,
  useSmoothHorizontalCarousel,
} from "@/shared/hooks/useSmoothHorizontalCarousel";
import {
  ThemeCardItem,
  ThemeCardItemShimmer,
} from "@/features/vocabulary/components/shared/ThemeCardItem";
import { AiSavedPhrasesSection } from "@/features/vocabulary/components/shared/AiSavedPhrasesSection";
import { countLearnedByTheme } from "@/features/vocabulary/utils/themeProgressUtils";
import { dedupeAndFormatAiSavedItems } from "@/features/vocabulary/utils/aiSavedVocabUtils";
import {
  getDefaultVocabCategoriesForLevel,
  normalizeVocabCategorySlug,
  type VocabCategorySlug,
  type VocabCategorySummary,
  type VocabThemeCatalogItem,
} from "@/features/vocabulary/data/vocabularyCatalogTaxonomy";
import { UNIT_CURRICULUM_CONFIGS } from "@/features/roadmap/data/curatedRoadmapPathway";
import { resolveActiveRoadmapContext } from "@/features/roadmap/utils/roadmapVocabBridge";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import {
  buildVocabCategoriesSwrKey,
  useVocabularyCatalogStore,
} from "@/stores/vocabularyCatalogStore";
import { useAuthStore } from "@/stores/authStore";
import {
  PracticeMacroTab,
  countSmartDeckItems,
} from "../utils/vocabDeckResolver";
import {
  VOCAB_EDITORIAL_GRID_5,
  VocabularyThemeGridSkeleton,
} from "./skeletons/VocabularyThemeGridSkeleton";

export interface VocabSentenceCatalogHubProps {
  activeTab: PracticeMacroTab;
  onTabChange: (tab: PracticeMacroTab) => void;
  basePath?: string;
}

interface CategoryFetchState {
  status: "loading" | "success" | "error";
  items: VocabThemeCatalogItem[];
  total: number;
  loadedPage: number;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  error?: string;
}

const SECTION_BATCH_SIZE = 15;
const ALL_CATEGORY_FETCH_LIMIT = 250;
const MAX_OVERVIEW_CATEGORY_CONCURRENCY = 5;

function hasActiveUserStorageHint(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return isAuthenticatedUserId(window.localStorage?.getItem("xp_voca_active_userId"));
  } catch {
    return false;
  }
}

function createConcurrencyLimiter(maxConcurrent: number) {
  let active = 0;
  const queue: Array<() => void> = [];
  return async function runLimited<T>(task: () => Promise<T>): Promise<T> {
    if (active >= maxConcurrent) {
      await new Promise<void>((resolve) => {
        queue.push(resolve);
      });
    }
    active += 1;
    try {
      return await task();
    } finally {
      active -= 1;
      const next = queue.shift();
      if (next) next();
    }
  };
}

function isAbortError(err: unknown): boolean {
  return Boolean(
    err && typeof err === "object" && (err as { name?: string }).name === "AbortError"
  );
}

function mergeDedupeThemes(
  existing: VocabThemeCatalogItem[],
  incoming: VocabThemeCatalogItem[]
): VocabThemeCatalogItem[] {
  const seen = new Set<string>();
  const out: VocabThemeCatalogItem[] = [];
  for (const item of existing) {
    if (item?.id && !seen.has(item.id)) {
      seen.add(item.id);
      out.push(item);
    }
  }
  for (const item of incoming) {
    if (item?.id && !seen.has(item.id)) {
      seen.add(item.id);
      out.push(item);
    }
  }
  return out;
}

function readCategoryFromUrl(): VocabCategorySlug | "all" | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("category");
    if (!raw) return null;
    const norm = normalizeVocabCategorySlug(raw);
    return norm === "started" ? null : norm;
  } catch {
    return null;
  }
}

const MACRO_TABS: {
  id: PracticeMacroTab;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "vocab",
    label: "Ôn từ",
    subtitle: "Trắc nghiệm, Flashcard 3D, Gõ chính tả & Phát âm chuẩn IPA theo chủ đề",
    icon: BookOpen,
  },
  {
    id: "word-link",
    label: "Nối từ",
    subtitle: "Ghép nhanh cặp từ phản xạ song ngữ Anh – Việt dưới 2 giây mỗi từ",
    icon: Link2,
  },
  {
    id: "sentence",
    label: "Ghép câu",
    subtitle: "Sắp xếp các khối từ thành câu tiếng Anh hoàn chỉnh đúng ngữ pháp",
    icon: Puzzle,
  },
];

interface VocabCategoryCarouselDeckProps {
  categorySlug: string;
  categoryName: string;
  sectionIndex: number;
  resetKey: string;
  items: VocabThemeCatalogItem[];
  total: number;
  hasMoreOverride?: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  onTriggerLoadMore: () => void;
  onRetryLoadMore: () => void;
  headerLeft: React.ReactNode;
  showCardProgress: boolean;
  resolveDisplayedLearnedCount: (theme: VocabThemeCatalogItem) => number;
  buildThemeStudioHref: (theme: { id: string; totalVocabs?: number }) => string;
}

function VocabCategoryCarouselDeck({
  categorySlug,
  categoryName,
  sectionIndex,
  resetKey,
  items,
  total,
  hasMoreOverride,
  isLoadingMore = false,
  loadMoreError,
  onTriggerLoadMore,
  onRetryLoadMore,
  headerLeft,
  showCardProgress,
  resolveDisplayedLearnedCount,
  buildThemeStudioHref,
}: VocabCategoryCarouselDeckProps) {
  const expectedTotal = Math.max(total, items.length);
  const hasMore =
    typeof hasMoreOverride === "boolean" ? hasMoreOverride : items.length < expectedTotal;
  const effectiveTotal = hasMore ? expectedTotal : items.length;
  const usesCarousel = effectiveTotal > EDITORIAL_PAGE_SIZE;
  const pages = useMemo(
    () => chunkEditorialPages(items, EDITORIAL_PAGE_SIZE, false),
    [items]
  );
  const desktopTotalPages = Math.max(1, Math.ceil(effectiveTotal / EDITORIAL_PAGE_SIZE));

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
    totalCount: effectiveTotal,
    pagesCount: pages.length,
    desktopTotalPages,
    hasMore,
    pageSize: EDITORIAL_PAGE_SIZE,
    onTriggerLoadMore,
    enabled: usesCarousel,
    resetKey,
  });

  const pendingSlotsCount = hasMore
    ? Math.min(EDITORIAL_PAGE_SIZE, Math.max(1, expectedTotal - items.length))
    : 0;

  return (
    <>
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="flex items-center gap-2 min-w-0">{headerLeft}</div>

        {usesCarousel && totalPages > 1 && (
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="text-xs font-mono font-semibold text-muted-theme mx-0.5 tabular-nums">
              {Math.min(currentPage + 1, totalPages)}/{totalPages}
            </span>

            <button
              type="button"
              onClick={() => scrollToDirection("left")}
              disabled={!canScrollLeft}
              aria-label={`${categoryName} - trang trước`}
              className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
            </button>

            <button
              type="button"
              onClick={() => scrollToDirection("right")}
              disabled={!canScrollRight}
              aria-label={`${categoryName} - trang sau`}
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
                {pageItems.map((theme, itemIdx) => {
                  const globalIdx = pageIdx * EDITORIAL_PAGE_SIZE + itemIdx;
                  const isAppended = globalIdx >= newlyAppendedStartIndex;
                  return (
                    <div
                      key={theme.id}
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
                      <ThemeCardItem
                        theme={theme}
                        learnedCount={resolveDisplayedLearnedCount(theme)}
                        showProgress={showCardProgress}
                        href={buildThemeStudioHref(theme)}
                        cefrLabel={theme.cefrLabel}
                        imageLoading={sectionIndex < 2 && globalIdx < 5 ? "eager" : "lazy"}
                        imageFetchPriority={
                          sectionIndex < 2 && globalIdx < 3 ? "high" : "low"
                        }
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
                      <ThemeCardItemShimmer
                        delayMs={idx * 60}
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
        <div className={VOCAB_EDITORIAL_GRID_5} data-section-layout={categorySlug}>
          {items.map((theme, gridIdx) => (
            <ThemeCardItem
              key={theme.id}
              theme={theme}
              learnedCount={resolveDisplayedLearnedCount(theme)}
              showProgress={showCardProgress}
              href={buildThemeStudioHref(theme)}
              cefrLabel={theme.cefrLabel}
              imageLoading={sectionIndex < 2 && gridIdx < 5 ? "eager" : "lazy"}
              imageFetchPriority={sectionIndex < 2 && gridIdx < 3 ? "high" : "low"}
            />
          ))}
        </div>
      )}
    </>
  );
}

export function VocabSentenceCatalogHub({
  activeTab,
  onTabChange,
  basePath = "/vocabulary",
}: VocabSentenceCatalogHubProps) {
  const user = useAuthStore((s) => s.user);
  const authUserId = user?.id;
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasCheckedSession = useAuthStore((s) => s.hasCheckedSession);
  const isCheckingSession = useAuthStore((s) => s.isCheckingSession);
  const isAuthResolved =
    hasCheckedSession || (isAuthenticated && isAuthenticatedUserId(authUserId));
  const cacheUserId = isAuthResolved && isAuthenticated && isAuthenticatedUserId(authUserId)
    ? authUserId!
    : null;

  const learnedList = useVocabularyStore((s) => s.learned);
  const isVocabLoading = useVocabularyStore((s) => s.isVocabLoading);
  const loadLearnedWords = useVocabularyStore((s) => s.loadLearnedWords);
  const showHubData = topDown([isVocabLoading && learnedList.length === 0]);

  const categoriesByKey = useVocabularyCatalogStore((s) => s.categoriesByKey);
  const categoryThemesCache = useVocabularyCatalogStore((s) => s.categoryThemesCache);
  const fetchVocabCategories = useVocabularyCatalogStore((s) => s.fetchVocabCategories);
  const fetchCategoryThemes = useVocabularyCatalogStore((s) => s.fetchCategoryThemes);
  const filterTab = useVocabularyCatalogStore((s) => s.filters?.hubFilterTab ?? "all");
  const setFilterTab = useVocabularyCatalogStore((s) => s.setHubFilterTab);
  const storeSelectedCategory = useVocabularyCatalogStore(
    (s) => s.filters?.selectedCategory ?? "all"
  );
  const setStoreSelectedCategory = useVocabularyCatalogStore((s) => s.setSelectedCategory);
  const search = useVocabularyCatalogStore((s) => s.filters?.searchQuery ?? "");
  const setSearch = useVocabularyCatalogStore((s) => s.setSearchQuery);

  const [hasMounted, setHasMounted] = useState(() =>
    typeof window !== "undefined" ? useVocabularyCatalogStore.getState().hasClientHydrated : false
  );

  useEffect(() => {
    const store = useVocabularyCatalogStore.getState();
    store.hydrateVocabularySessionCaches();
    store.markClientHydrated();
    setHasMounted(true);
  }, []);

  // Load learned words ONLY after user identity is resolved
  useEffect(() => {
    if (isCheckingSession || !isAuthResolved) return;
    const targetUid = cacheUserId || "local_user";
    loadLearnedWords(targetUid);
  }, [isCheckingSession, isAuthResolved, cacheUserId, loadLearnedWords]);

  const [urlCategoryOverride, setUrlCategoryOverride] = useState<
    VocabCategorySlug | "all" | null
  >(() => (typeof window !== "undefined" ? readCategoryFromUrl() : null));
  const effectiveCategory: VocabCategorySlug | "all" | "started" =
    filterTab === "started"
      ? "started"
      : urlCategoryOverride ?? storeSelectedCategory;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const fromUrl = readCategoryFromUrl() ?? "all";
      setUrlCategoryOverride(null);
      setStoreSelectedCategory(fromUrl);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [setStoreSelectedCategory]);

  const buildCategoryHref = useCallback(
    (slug: VocabCategorySlug | "all") => {
      if (typeof window === "undefined") {
        return slug === "all" ? basePath : `${basePath}?category=${encodeURIComponent(slug)}`;
      }
      const url = new URL(window.location.href);
      if (slug === "all") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", slug);
      }
      const qs = url.searchParams.toString();
      return `${url.pathname}${qs ? `?${qs}` : ""}`;
    },
    [basePath]
  );

  const selectCategory = useCallback(
    (slug: VocabCategorySlug | "all") => {
      setUrlCategoryOverride(null);
      setStoreSelectedCategory(slug);
      if (slug !== "all" && filterTab === "started") {
        setFilterTab("all");
      }
      if (typeof window !== "undefined") {
        try {
          window.history.pushState(window.history.state, "", buildCategoryHref(slug));
        } catch {}
      }
    },
    [setStoreSelectedCategory, filterTab, setFilterTab, buildCategoryHref]
  );

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Global Hotkey: '/' or Ctrl+K focuses inline search; Esc clears
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === "Escape" && search) {
        setSearch("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [search, setSearch]);

  // Categories metadata (read from store/sessionStorage post-mount, else curated counts for zero CLS)
  const categorySummaryData = useMemo(() => {
    const key = buildVocabCategoriesSwrKey(filterTab, activeTab, cacheUserId);
    const entry = hasMounted ? categoriesByKey[key] : undefined;
    if (entry && entry.userId === cacheUserId && entry.data?.categories?.length) {
      return entry.data;
    }
    const allKey = buildVocabCategoriesSwrKey("all", activeTab, cacheUserId);
    const allEntry = hasMounted ? categoriesByKey[allKey] : undefined;
    const allCats = allEntry?.userId === cacheUserId ? allEntry.data?.categories : null;
    const filteredFallback = getDefaultVocabCategoriesForLevel(filterTab, activeTab).map((def) => {
      const matched = allCats?.find((c) => c.slug === def.slug);
      return matched || def;
    });
    return {
      categories: filteredFallback,
      totalThemes: allEntry?.data?.totalThemes ?? 219,
      startedThemesCount: allEntry?.data?.startedThemesCount ?? 0,
    };
  }, [hasMounted, categoriesByKey, filterTab, activeTab, cacheUserId]);

  const orderedCategories = useMemo<VocabCategorySummary[]>(() => {
    return [...categorySummaryData.categories].sort((a, b) => a.orderIndex - b.orderIndex);
  }, [categorySummaryData.categories]);

  const orderedCategoriesRef = useRef<VocabCategorySummary[]>(orderedCategories);
  useEffect(() => {
    orderedCategoriesRef.current = orderedCategories;
  }, [orderedCategories]);

  // Counts for Filter Tabs & Top Header
  const tabCounts = useMemo(() => {
    const allKey = buildVocabCategoriesSwrKey("all", activeTab, cacheUserId);
    const allEntry = hasMounted ? categoriesByKey[allKey] : undefined;
    const allCats =
      allEntry && allEntry.userId === cacheUserId && allEntry.data?.categories?.length
        ? allEntry.data.categories
        : getDefaultVocabCategoriesForLevel("all", activeTab);

    const basicCount = allCats
      .filter((c) => c.tier === "basic")
      .reduce((sum, c) => sum + (c.themesCount || 0), 0);
    const advCount = allCats
      .filter((c) => c.tier === "advanced")
      .reduce((sum, c) => sum + (c.themesCount || 0), 0);

    const localLearnedCounts = countLearnedByTheme(learnedList);
    const localStartedCount = Object.values(localLearnedCounts).filter((c) => c > 0).length;
    const startedCount = !isAuthResolved
      ? 0
      : Math.max(allEntry?.data?.startedThemesCount ?? 0, localStartedCount);

    return {
      categoriesTotal: allCats.length || 11,
      all: basicCount + advCount,
      basic: basicCount,
      advanced: advCount,
      started: startedCount,
    };
  }, [hasMounted, categoriesByKey, activeTab, cacheUserId, learnedList, isAuthResolved]);

  const learnedCountByTheme = useMemo(
    () => (isCheckingSession ? {} : countLearnedByTheme(learnedList)),
    [isCheckingSession, learnedList]
  );

  // Active Roadmap Step & Smart Deck Counts
  const activeRoadmapMeta = useMemo(() => {
    const skillForRoadmap =
      activeTab === "word-link"
        ? "MATCH"
        : activeTab === "sentence"
        ? "SENTENCE"
        : "VOCAB";
    const ctx = hasMounted
      ? resolveActiveRoadmapContext({ skillType: skillForRoadmap })
      : {
          themeId: UNIT_CURRICULUM_CONFIGS[0].themeId,
          unitNumber: 1,
          part: 1,
          totalParts: 2,
        };
    const unitCfg =
      UNIT_CURRICULUM_CONFIGS.find((u) => u.unitNumber === ctx.unitNumber) ||
      UNIT_CURRICULUM_CONFIGS[0];
    return {
      ...ctx,
      unitTitle: unitCfg.title,
    };
  }, [activeTab, hasMounted]);

  const smartCounts = useMemo(() => {
    if (!hasMounted || isCheckingSession) return { mistakesCount: 0, bookmarksCount: 0 };
    return countSmartDeckItems(learnedList);
  }, [learnedList, hasMounted, isCheckingSession]);

  const aiSavedItems = useMemo(
    () =>
      hasMounted && !isCheckingSession
        ? dedupeAndFormatAiSavedItems(learnedList)
        : [],
    [learnedList, hasMounted, isCheckingSession]
  );

  const filterSignature = useMemo(
    () =>
      `${activeTab}__${filterTab}__${search.trim().toLowerCase()}__${cacheUserId || "guest"}`,
    [activeTab, filterTab, search, cacheUserId]
  );

  const singleFilterSignature = useMemo(
    () => `${effectiveCategory}__${filterSignature}`,
    [effectiveCategory, filterSignature]
  );

  const readCachedOverviewMap = useCallback(
    (cats: VocabCategorySummary[]) => {
      const store = useVocabularyCatalogStore.getState();
      const map: Record<string, CategoryFetchState> = {};
      let anyHit = false;
      for (const cat of cats) {
        const snap = store.getCachedCategoryThemesSequenceSnapshot({
          category: cat.slug,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
          limit: SECTION_BATCH_SIZE,
          userId: cacheUserId,
        });
        if (snap) {
          anyHit = true;
          map[cat.slug] = {
            status: "success",
            items: snap.themes,
            total: snap.total,
            loadedPage: snap.loadedPage,
            hasMore: snap.hasMore,
          };
        }
      }
      return { map, anyHit };
    },
    [filterTab, activeTab, search, cacheUserId]
  );

  const [sectionStatesBySig, setSectionStatesBySig] = useState<
    Record<string, Record<string, CategoryFetchState>>
  >(() => {
    if (!hasMounted || effectiveCategory !== "all") return {};
    const { map, anyHit } = readCachedOverviewMap(orderedCategories);
    if (!anyHit) return {};
    const initialMap: Record<string, CategoryFetchState> = {};
    for (const cat of orderedCategories) {
      initialMap[cat.slug] = map[cat.slug] ?? {
        status: "loading",
        items: [],
        total: 0,
        loadedPage: 0,
      };
    }
    return { [filterSignature]: initialMap };
  });

  const [singleCategoryState, setSingleCategoryState] = useState<{
    signature: string;
    state: CategoryFetchState;
  } | null>(() => {
    if (!hasMounted || effectiveCategory === "all") return null;
    if (effectiveCategory === "started" && !isAuthResolved) return null;
    const snap = useVocabularyCatalogStore.getState().getCachedCategoryThemesSnapshot({
      category: effectiveCategory,
      level: filterTab,
      tab: activeTab,
      search: search.trim(),
      limit: ALL_CATEGORY_FETCH_LIMIT,
      userId: cacheUserId,
    });
    if (!snap) return null;
    return {
      signature: singleFilterSignature,
      state: {
        status: "success",
        items: snap.data.themes,
        total: snap.data.total,
        loadedPage: 1,
      },
    };
  });

  const sequenceGenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightLoadMoreRef = useRef<Set<string>>(new Set());

  const commitCategoryState = useCallback(
    (sig: string, slug: string, next: CategoryFetchState) => {
      setSectionStatesBySig((prev) => {
        const currentSigMap = prev[sig] || {};
        return {
          ...prev,
          [sig]: {
            ...currentSigMap,
            [slug]: next,
          },
        };
      });
    },
    []
  );

  // Top-down category progressive loader & SWR engine (15 items initial per category)
  useEffect(() => {
    const store = useVocabularyCatalogStore.getState();
    store.hydrateVocabularySessionCaches();

    const waitForAuthOnMount =
      effectiveCategory === "started" ||
      filterTab === "started" ||
      hasActiveUserStorageHint();
    if (isCheckingSession && !isAuthResolved && waitForAuthOnMount) {
      return;
    }

    abortControllerRef.current?.abort();
    inFlightLoadMoreRef.current.clear();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++sequenceGenRef.current;

    const isOverview = effectiveCategory === "all";
    const activeSig = isOverview ? filterSignature : singleFilterSignature;

    if (!isOverview && effectiveCategory === "started" && !isAuthResolved) {
      setSingleCategoryState({
        signature: activeSig,
        state: { status: "loading", items: [], total: 0, loadedPage: 0 },
      });
      return () => {
        controller.abort();
      };
    }

    const run = () => {
      if (signal.aborted || sequenceGenRef.current !== currentGen) return;

      const latestStore = useVocabularyCatalogStore.getState();
      const catsSnapshot = latestStore.getCachedCategoriesSnapshot("all", activeTab, cacheUserId);
      const catsForFilter = latestStore.getCachedCategoriesSnapshot(filterTab, activeTab, cacheUserId);

      if (!catsSnapshot || catsSnapshot.isStale) {
        void fetchVocabCategories({
          level: "all",
          tab: activeTab,
          userId: cacheUserId,
          forceRefresh: Boolean(catsSnapshot?.isStale),
          signal,
        }).catch(() => {});
      }
      if (filterTab !== "all" && (!catsForFilter || catsForFilter.isStale)) {
        void fetchVocabCategories({
          level: filterTab,
          tab: activeTab,
          userId: cacheUserId,
          forceRefresh: Boolean(catsForFilter?.isStale),
          signal,
        }).catch(() => {});
      }

      if (!isOverview) {
        const singleSnap = latestStore.getCachedCategoryThemesSnapshot({
          category: effectiveCategory,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
          limit: ALL_CATEGORY_FETCH_LIMIT,
          userId: cacheUserId,
        });

        if (singleSnap) {
          setSingleCategoryState({
            signature: activeSig,
            state: {
              status: "success",
              items: singleSnap.data.themes,
              total: singleSnap.data.total,
              loadedPage: 1,
            },
          });
          if (singleSnap.isFresh) return;
        } else {
          setSingleCategoryState({
            signature: activeSig,
            state: { status: "loading", items: [], total: 0, loadedPage: 0 },
          });
        }

        void fetchCategoryThemes(
          {
            category: effectiveCategory,
            level: filterTab,
            tab: activeTab,
            search: search.trim(),
            limit: ALL_CATEGORY_FETCH_LIMIT,
            userId: cacheUserId,
          },
          { forceRefresh: Boolean(singleSnap?.isStale), signal }
        ).then(
          (res) => {
            if (signal.aborted || sequenceGenRef.current !== currentGen) return;
            setSingleCategoryState({
              signature: activeSig,
              state: {
                status: "success",
                items: res.themes,
                total: res.total,
                loadedPage: 1,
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
            setSingleCategoryState({
              signature: activeSig,
              state: {
                status: "error",
                items: [],
                total: 0,
                loadedPage: 0,
                error: "Chưa tải được danh sách bài học này. Hãy thử lại.",
              },
            });
          }
        );
        return;
      }

      // Overview mode: top-down reveal of page 1 (15 items per category) via `inOrder`
      const initialCategories = getDefaultVocabCategoriesForLevel(filterTab, activeTab).map(
        (def) => {
          const fromCache = orderedCategoriesRef.current.find((c) => c.slug === def.slug);
          return fromCache || def;
        }
      );

      const snapsBySlug: Record<
        string,
        ReturnType<typeof latestStore.getCachedCategoryThemesSequenceSnapshot>
      > = {};
      const initialMap: Record<string, CategoryFetchState> = {};
      let allFresh = true;

      for (const cat of initialCategories) {
        const snap = latestStore.getCachedCategoryThemesSequenceSnapshot({
          category: cat.slug,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
          limit: SECTION_BATCH_SIZE,
          userId: cacheUserId,
        });
        snapsBySlug[cat.slug] = snap;
        if (snap) {
          initialMap[cat.slug] = {
            status: "success",
            items: snap.themes,
            total: snap.total,
            loadedPage: snap.loadedPage,
            hasMore: snap.hasMore,
          };
          if (snap.isStale) allFresh = false;
        } else {
          initialMap[cat.slug] = { status: "loading", items: [], total: 0, loadedPage: 0 };
          allFresh = false;
        }
      }

      setSectionStatesBySig((prev) => ({
        ...prev,
        [activeSig]: initialMap,
      }));

      if (allFresh) return;

      const runWithLimit = createConcurrencyLimiter(MAX_OVERVIEW_CATEGORY_CONCURRENCY);
      let previousReveal: Promise<unknown> = Promise.resolve();
      for (const cat of initialCategories) {
        const snap = snapsBySlug[cat.slug];
        if (snap?.isFresh) {
          previousReveal = inOrder(
            previousReveal,
            Promise.resolve({
              ok: true as const,
              res: { themes: snap.themes, total: snap.total, hasMore: snap.hasMore },
            })
          );
          continue;
        }

        const catPromise = runWithLimit(() => {
          if (signal.aborted || sequenceGenRef.current !== currentGen) {
            return Promise.resolve({
              ok: false as const,
              err: new DOMException("Aborted", "AbortError"),
            });
          }
          return fetchCategoryThemes(
            {
              category: cat.slug,
              level: filterTab,
              tab: activeTab,
              search: search.trim(),
              page: 1,
              limit: SECTION_BATCH_SIZE,
              userId: cacheUserId,
            },
            { forceRefresh: Boolean(snap?.isStale), signal }
          ).then(
            (res) => ({ ok: true as const, res }),
            (err) => ({ ok: false as const, err })
          );
        });

        previousReveal = inOrder(previousReveal, catPromise).then((outcome) => {
          if (signal.aborted || sequenceGenRef.current !== currentGen) return;
          if (outcome.ok) {
            setSectionStatesBySig((prev) => {
              const currentSigMap = prev[activeSig] || {};
              const prevCat = currentSigMap[cat.slug];
              const merged =
                prevCat && prevCat.loadedPage > 1 && prevCat.items.length > outcome.res.themes.length
                  ? mergeDedupeThemes(outcome.res.themes, prevCat.items)
                  : outcome.res.themes;
              const nextTotal = Math.max(outcome.res.total, merged.length);
              const nextHasMore =
                prevCat && prevCat.loadedPage > 1
                  ? prevCat.hasMore ?? merged.length < nextTotal
                  : typeof outcome.res.hasMore === "boolean"
                  ? outcome.res.hasMore
                  : outcome.res.themes.length > 0 && merged.length < nextTotal;
              return {
                ...prev,
                [activeSig]: {
                  ...currentSigMap,
                  [cat.slug]: {
                    status: "success",
                    items: merged,
                    total: nextTotal,
                    loadedPage: Math.max(1, prevCat?.loadedPage || 1),
                    hasMore: nextHasMore,
                  },
                },
              };
            });
          } else {
            if (isAbortError(outcome.err) || snap) return;
            commitCategoryState(activeSig, cat.slug, {
              status: "error",
              items: [],
              total: 0,
              loadedPage: 0,
              error: "Chưa tải được mục này. Hãy thử lại.",
            });
          }
        });
      }
    };

    if (!search.trim()) {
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
    effectiveCategory,
    filterTab,
    activeTab,
    search,
    cacheUserId,
    isAuthResolved,
    isCheckingSession,
    filterSignature,
    singleFilterSignature,
    fetchVocabCategories,
    fetchCategoryThemes,
    commitCategoryState,
  ]);

  const retryCategory = useCallback(
    (slug: VocabCategorySlug | "started") => {
      const targetSig = effectiveCategory === "all" ? filterSignature : singleFilterSignature;
      if (effectiveCategory === "all") {
        commitCategoryState(targetSig, slug, {
          status: "loading",
          items: [],
          total: 0,
          loadedPage: 0,
        });
      } else {
        setSingleCategoryState({
          signature: targetSig,
          state: { status: "loading", items: [], total: 0, loadedPage: 0 },
        });
      }

      const limit =
        effectiveCategory === "all" ? SECTION_BATCH_SIZE : ALL_CATEGORY_FETCH_LIMIT;

      void fetchCategoryThemes(
        {
          category: slug,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
          page: 1,
          limit,
          userId: cacheUserId,
        },
        { forceRefresh: true }
      ).then(
        (res) => {
          if (effectiveCategory === "all") {
            commitCategoryState(targetSig, slug, {
              status: "success",
              items: res.themes,
              total: res.total,
              loadedPage: 1,
              hasMore:
                typeof res.hasMore === "boolean"
                  ? res.hasMore
                  : res.themes.length > 0 && res.themes.length < res.total,
            });
          } else {
            setSingleCategoryState({
              signature: targetSig,
              state: {
                status: "success",
                items: res.themes,
                total: res.total,
                loadedPage: 1,
                hasMore: typeof res.hasMore === "boolean" ? res.hasMore : false,
              },
            });
          }
        },
        () => {
          if (effectiveCategory === "all") {
            commitCategoryState(targetSig, slug, {
              status: "error",
              items: [],
              total: 0,
              loadedPage: 0,
              error: "Chưa tải được mục này. Hãy thử lại.",
            });
          } else {
            setSingleCategoryState({
              signature: targetSig,
              state: {
                status: "error",
                items: [],
                total: 0,
                loadedPage: 0,
                error: "Chưa tải được danh sách bài học này. Hãy thử lại.",
              },
            });
          }
        }
      );
    },
    [
      effectiveCategory,
      filterSignature,
      singleFilterSignature,
      commitCategoryState,
      fetchCategoryThemes,
      filterTab,
      activeTab,
      search,
      cacheUserId,
    ]
  );

  // Merge store cache + local sequential states cleanly for render
  const activeOverviewStates = useMemo<Record<string, CategoryFetchState>>(() => {
    const localMap = sectionStatesBySig[filterSignature];
    const resolved: Record<string, CategoryFetchState> = {};
    for (const cat of orderedCategories) {
      if (localMap?.[cat.slug]) {
        resolved[cat.slug] = localMap[cat.slug];
        continue;
      }
      if (hasMounted) {
        const snap = useVocabularyCatalogStore.getState().getCachedCategoryThemesSequenceSnapshot({
          category: cat.slug,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
          limit: SECTION_BATCH_SIZE,
          userId: cacheUserId,
        });
        if (snap) {
          resolved[cat.slug] = {
            status: "success",
            items: snap.themes,
            total: snap.total,
            loadedPage: snap.loadedPage,
            hasMore: snap.hasMore,
          };
          continue;
        }
      }
      resolved[cat.slug] = { status: "loading", items: [], total: 0, loadedPage: 0 };
    }
    return resolved;
  }, [
    sectionStatesBySig,
    filterSignature,
    orderedCategories,
    hasMounted,
    categoryThemesCache,
    filterTab,
    activeTab,
    search,
    cacheUserId,
  ]);

  const activeOverviewStatesRef = useRef(activeOverviewStates);
  useEffect(() => {
    activeOverviewStatesRef.current = activeOverviewStates;
  }, [activeOverviewStates]);

  // Horizontal on-demand silent loader: ONLY triggered when user swipes/clicks right on a category
  const loadMoreCategoryThemes = useCallback(
    (slug: VocabCategorySlug, forceRetry = false, snapshot?: CategoryFetchState) => {
      const current = snapshot ?? activeOverviewStatesRef.current[slug];
      if (!current || current.status !== "success") return;
      if (current.hasMore === false || current.items.length >= current.total) return;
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

      void fetchCategoryThemes(
        {
          category: slug,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
          page: nextPage,
          limit: SECTION_BATCH_SIZE,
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
              const merged = mergeDedupeThemes(base.items, res.themes);
              const nextTotal = Math.max(res.total, merged.length);
              const gainedNew = merged.length > base.items.length;
              const nextHasMore =
                res.themes.length > 0 &&
                gainedNew &&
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
                    hasMore: nextHasMore,
                    loadedPage: nextPage,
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
                    loadMoreError: "Chưa tải thêm được bài học. Hãy thử lại.",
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
    [filterSignature, fetchCategoryThemes, filterTab, activeTab, search, cacheUserId]
  );

  const activeSingleState = useMemo<CategoryFetchState>(() => {
    if (singleCategoryState && singleCategoryState.signature === singleFilterSignature) {
      return singleCategoryState.state;
    }
    if (
      hasMounted &&
      effectiveCategory !== "all" &&
      !(effectiveCategory === "started" && !isAuthResolved)
    ) {
      const snap = useVocabularyCatalogStore.getState().getCachedCategoryThemesSnapshot({
        category: effectiveCategory,
        level: filterTab,
        tab: activeTab,
        search: search.trim(),
        limit: ALL_CATEGORY_FETCH_LIMIT,
        userId: cacheUserId,
      });
      if (snap) {
        return {
          status: "success",
          items: snap.data.themes,
          total: snap.data.total,
          loadedPage: 1,
        };
      }
    }
    return { status: "loading", items: [], total: 0, loadedPage: 0 };
  }, [
    singleCategoryState,
    singleFilterSignature,
    hasMounted,
    effectiveCategory,
    isAuthResolved,
    categoryThemesCache,
    filterTab,
    activeTab,
    search,
    cacheUserId,
  ]);

  const activeMacroMeta =
    MACRO_TABS.find((m) => m.id === activeTab) || MACRO_TABS[0];

  const buildThemeStudioHref = (theme: { id: string; totalVocabs?: number }) => {
    const totalParts = (theme.totalVocabs || 20) > 20 ? 2 : 1;
    const qs = new URLSearchParams();
    qs.set("theme", theme.id);
    qs.set("tab", activeTab);
    qs.set("part", "1");
    qs.set("totalParts", String(totalParts));
    qs.set("from", "hub");
    return `${basePath}?${qs.toString()}`;
  };

  const showCardProgress =
    !isCheckingSession && (isAuthResolved || learnedList.length > 0);

  const resolveDisplayedLearnedCount = useCallback(
    (theme: VocabThemeCatalogItem) => {
      if (!showCardProgress) return 0;
      const fromStore = learnedCountByTheme[theme.id] || 0;
      const fromCache = isAuthResolved ? theme.learnedCount || 0 : 0;
      return Math.max(fromStore, fromCache);
    },
    [showCardProgress, isAuthResolved, learnedCountByTheme]
  );

  const roadmapQuickHref = `${basePath}?theme=${encodeURIComponent(
    activeRoadmapMeta.themeId
  )}&unit=${activeRoadmapMeta.unitNumber}&part=${activeRoadmapMeta.part}&totalParts=${
    activeRoadmapMeta.totalParts
  }&tab=${activeTab}&from=hub`;

  const loadingFlags = useMemo(
    () =>
      orderedCategories.map((cat) => {
        const st = activeOverviewStates[cat.slug];
        return !st || st.status === "loading";
      }),
    [orderedCategories, activeOverviewStates]
  );
  const canShowSection = topDown(loadingFlags);

  const isAllSearchZero = useMemo(() => {
    if (!search.trim() || effectiveCategory !== "all") return false;
    return orderedCategories.every((cat, idx) => {
      if (!canShowSection(idx)) return false;
      const st = activeOverviewStates[cat.slug];
      return st && st.status === "success" && st.items.length === 0;
    });
  }, [search, effectiveCategory, orderedCategories, activeOverviewStates, canShowSection]);

  const staggerOffsets = useMemo(() => {
    const offsets: number[] = [];
    let running = 0;
    const isSearching = Boolean(search.trim());
    for (const cat of orderedCategories) {
      offsets.push(running);
      const expectedRows = !isSearching
        ? Math.min(Math.max(cat.themesCount || 5, 1), SECTION_BATCH_SIZE)
        : Math.min(Math.max(cat.themesCount || 5, 1), EDITORIAL_PAGE_SIZE);
      running += expectedRows > EDITORIAL_PAGE_SIZE ? EDITORIAL_PAGE_SIZE : expectedRows;
    }
    return offsets;
  }, [orderedCategories, search]);

  return (
    <div className="w-full min-h-screen bg-canvas text-main flex flex-col font-sans select-none">
      {/* 1. MOBILE TOP HEADER (Hidden on Desktop >= 1024px) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        searchProps={{
          value: search,
          onChange: (val) => setSearch(val),
          placeholder: "Tìm bài học từ vựng...",
          onClear: () => setSearch(""),
          hideDesktopInput: true,
        }}
      >
        <StudySuiteNavTabs />
      </AppTopHeader>

      {/* 2. SPACIOUS CENTERED UNBOXED EDITORIAL CATALOG */}
      <PageEntranceWrapper className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6 pb-24">
        {/* A. EDITORIAL HEADER + GROUNDED UNDERLINE MACRO TABS (0ms) */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-x-6 gap-y-3 border-b border-theme">
          <div className="min-w-0 space-y-1 pb-1 sm:pb-3.5">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
                Luyện Từ &amp; Câu
              </h1>
              <span className="text-xs font-medium text-sub tabular-nums">
                {tabCounts.categoriesTotal} chủ đề · {tabCounts.all} bài (A1–C2)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-sub">
              {activeMacroMeta.subtitle}
            </p>
          </div>

          {/* Unboxed Editorial Underline Mode Tabs anchored onto baseline hairline */}
          <div
            role="tablist"
            aria-label="Chế độ thực hành Từ & Câu"
            className="inline-flex items-center gap-5 sm:gap-6 shrink-0"
          >
            {MACRO_TABS.map((opt, idx) => {
              const isActive = activeTab === opt.id;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onTabChange(opt.id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      onTabChange(MACRO_TABS[(idx + 1) % MACRO_TABS.length].id);
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      onTabChange(
                        MACRO_TABS[
                          (idx - 1 + MACRO_TABS.length) % MACRO_TABS.length
                        ].id
                      );
                    }
                  }}
                  className={`relative pb-3 text-xs sm:text-sm cursor-pointer transition-colors flex items-center gap-1.5 select-none focus-visible:outline-none ${
                    isActive
                      ? "text-main font-extrabold"
                      : "text-sub hover:text-main font-semibold"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                      isActive ? "text-brand-text" : "text-muted-theme"
                    }`}
                  />
                  <span>{opt.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="vocabSentenceHubModeUnderline"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </header>

        {/* B. UNBOXED PRIORITY SPOTLIGHT & SMART PRACTICE LEDGER */}
        <section
          aria-label="Bộ luyện nhanh thông minh"
          className="grid grid-cols-1 lg:grid-cols-12 gap-y-5 lg:gap-y-0 pb-5 border-b border-theme"
        >
          {/* Left Column: Active AI Roadmap Spotlight + Single Primary CTA */}
          <div className="lg:col-span-5 lg:pr-8 lg:border-r lg:border-theme flex flex-col justify-between gap-3.5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text">
                <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  Lộ trình AI · Unit {activeRoadmapMeta.unitNumber} · Phần{" "}
                  {activeRoadmapMeta.part}/{activeRoadmapMeta.totalParts}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold font-display text-main leading-snug">
                {activeRoadmapMeta.unitTitle}
              </h2>
              <p className="text-xs sm:text-sm text-sub leading-relaxed">
                Tiếp tục bài đang học theo chế độ {activeMacroMeta.label.toLowerCase()} để giữ nhịp lộ trình.
              </p>
            </div>

            <div>
              <Link
                href={roadmapQuickHref}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98]"
              >
                <span>Tiếp tục Unit {activeRoadmapMeta.unitNumber}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Column: 3 Unboxed Hairline Smart Practice Rows */}
          <div className="lg:col-span-7 lg:pl-8 border-t lg:border-t-0 border-theme pt-3 lg:pt-0 divide-y divide-theme flex flex-col justify-center">
            <Link
              href={`${basePath}?deck=mistakes&tab=${activeTab}&from=hub`}
              className="group flex items-center justify-between gap-3 sm:gap-4 py-2.5 px-2.5 -mx-2.5 rounded-lg hover:bg-surface-hover/75 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-main group-hover:text-brand-text transition-colors leading-snug">
                    Từ hay sai &amp; dễ nhầm
                  </p>
                  <p className="text-xs text-sub leading-snug mt-0.5">
                    Ưu tiên lặp lại các từ bạn làm sai gần đây qua SRS
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 pl-2">
                {!showHubData(0) ? (
                  <ShimmerText aria-busy="true" className="h-3.5 w-16 rounded" />
                ) : (
                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums whitespace-nowrap">
                    {smartCounts.mistakesCount > 0 ? (
                      <>
                        {smartCounts.mistakesCount} từ
                        <span className="hidden sm:inline"> cần củng cố</span>
                      </>
                    ) : (
                      "Ôn trọng tâm"
                    )}
                  </span>
                )}
                <ChevronRight
                  className="w-4 h-4 text-muted-theme group-hover:text-main group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              </div>
            </Link>

            <Link
              href={`${basePath}?deck=bookmarks&tab=${activeTab}&from=hub`}
              className="group flex items-center justify-between gap-3 sm:gap-4 py-2.5 px-2.5 -mx-2.5 rounded-lg hover:bg-surface-hover/75 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <BookMarked className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-main group-hover:text-brand-text transition-colors leading-snug">
                    Sổ từ đã lưu của tôi
                  </p>
                  <p className="text-xs text-sub leading-snug mt-0.5">
                    Thực hành nhanh các từ vựng bạn đã đánh dấu sao
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 pl-2">
                {!showHubData(0) ? (
                  <ShimmerText aria-busy="true" className="h-3.5 w-14 rounded" />
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                    {smartCounts.bookmarksCount > 0 ? (
                      <>
                        {smartCounts.bookmarksCount} từ
                        <span className="hidden sm:inline"> đã lưu</span>
                      </>
                    ) : (
                      "Sổ tay"
                    )}
                  </span>
                )}
                <ChevronRight
                  className="w-4 h-4 text-muted-theme group-hover:text-main group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              </div>
            </Link>

            <Link
              href={`${basePath}?deck=random&tab=${activeTab}&from=hub`}
              className="group flex items-center justify-between gap-3 sm:gap-4 py-2.5 px-2.5 -mx-2.5 rounded-lg hover:bg-surface-hover/75 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
                  <Shuffle className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-main group-hover:text-brand-text transition-colors leading-snug">
                    Đề phản xạ tổng hợp
                  </p>
                  <p className="text-xs text-sub leading-snug mt-0.5">
                    Kiểm tra phản xạ ngẫu nhiên đa chủ đề A1–C1
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 pl-2">
                <span className="text-xs font-semibold text-brand-text tabular-nums whitespace-nowrap">
                  25 từ<span className="hidden sm:inline"> · A1–C1</span>
                </span>
                <ChevronRight
                  className="w-4 h-4 text-muted-theme group-hover:text-main group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              </div>
            </Link>
          </div>
        </section>

        {/* C. FILTER TABS + INLINE BORDERED SEARCH BAR */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme">
          <div
            role="tablist"
            aria-label="Lọc trình độ chủ đề"
            className="flex items-center gap-3.5 sm:gap-6 overflow-x-auto no-scrollbar min-w-0"
          >
            {(
              [
                { id: "all" as const, label: "Tất cả", suffix: "", count: tabCounts.all },
                { id: "basic" as const, label: "Cơ bản", suffix: " (A1–A2)", count: tabCounts.basic },
                { id: "advanced" as const, label: "Nâng cao", suffix: " (B1–C2)", count: tabCounts.advanced },
                { id: "started" as const, label: "Đang học", suffix: "", count: tabCounts.started },
              ] as const
            ).map((tab) => {
              const isActive = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setFilterTab(tab.id);
                    if (effectiveCategory !== "all" && effectiveCategory !== "started") {
                      selectCategory("all");
                    }
                  }}
                  className={`relative pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer select-none flex items-center gap-1 sm:gap-1.5 border-b-2 -mb-px shrink-0 ${
                    isActive
                      ? "border-brand text-main font-bold"
                      : "border-transparent text-sub hover:text-main font-semibold"
                  }`}
                >
                  <span>
                    {tab.label}
                    {tab.suffix && (
                      <>
                        {" "}
                        <span className="hidden sm:inline">{tab.suffix.trim()}</span>
                      </>
                    )}
                  </span>
                  <span
                    className={`text-[0.6875rem] tabular-nums ${
                      isActive
                        ? "text-brand-text font-bold"
                        : "text-muted-theme font-medium"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pb-2 shrink-0 w-full lg:w-80">
            <div className="relative flex items-center">
              <label htmlFor="practice-hub-search" className="sr-only">
                Tìm kiếm bài học theo chủ đề
              </label>
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-muted-theme absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                ref={searchInputRef}
                id="practice-hub-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm bài học: Siêu thị, IELTS, Du lịch..."
                className={`w-full h-9 pl-10 ${
                  search ? "pr-10" : "pr-4"
                } text-base sm:text-[0.8125rem] rounded-full bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:bg-surface focus:border-brand transition-colors [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden`}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                  title="Xóa từ khóa tìm kiếm"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-main hover:bg-surface-hover cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* D. CATEGORY CAROUSELS (TOP-DOWN 15 INITIAL + ON-DEMAND HORIZONTAL 15) OR STARTED/BOOKMARK VIEW */}
        {effectiveCategory !== "all" ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    if (filterTab === "started") setFilterTab("all");
                    selectCategory("all");
                  }}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-surface-input border border-theme hover:bg-surface text-xs font-bold text-main cursor-pointer transition-colors shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tất cả chủ đề</span>
                </button>
                <h2 className="text-base sm:text-lg font-extrabold text-main font-display tracking-tight truncate">
                  {effectiveCategory === "started"
                    ? "Bài học đang tiến hành"
                    : orderedCategories.find((c) => c.slug === effectiveCategory)?.name ||
                      "Danh sách bài học"}
                </h2>
                {activeSingleState.status === "success" && (
                  <span className="text-xs font-medium text-sub tabular-nums">
                    ({activeSingleState.total} bài)
                  </span>
                )}
              </div>
            </div>

            {activeSingleState.status === "loading" ? (
              <VocabularyThemeGridSkeleton count={10} from={0} layout="grid" />
            ) : activeSingleState.status === "error" ? (
              <div
                role="alert"
                className="py-10 px-4 rounded-xl bg-surface-input border border-theme text-center space-y-3"
              >
                <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                  {activeSingleState.error || "Chưa tải được mục này. Hãy thử lại."}
                </p>
                <button
                  type="button"
                  onClick={() => retryCategory(effectiveCategory)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-surface border border-theme hover:border-brand/50 text-xs font-bold text-main cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Thử lại</span>
                </button>
              </div>
            ) : activeSingleState.items.length === 0 ? (
              <div className="py-14 text-center space-y-3">
                <div className="w-11 h-11 rounded-full bg-surface-input border border-theme mx-auto flex items-center justify-center text-muted-theme">
                  <SearchX className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-main">
                    {effectiveCategory === "started" && !search.trim()
                      ? "Bạn chưa bắt đầu bài học nào"
                      : `Không tìm thấy bài học phù hợp với "${search}"`}
                  </p>
                  <p className="text-xs text-sub">
                    {effectiveCategory === "started" && !search.trim()
                      ? "Hãy chọn bất kỳ bài học nào ở tab Tất cả để bắt đầu luyện tập."
                      : "Hãy thử từ khóa tiếng Việt hoặc tiếng Anh khác."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilterTab("all");
                    selectCategory("all");
                  }}
                  className="h-9 px-5 rounded-full border border-theme bg-surface-input hover:bg-surface hover:border-theme-strong text-xs font-bold text-main cursor-pointer transition-colors"
                >
                  Khám phá {tabCounts.all} bài học
                </button>
              </div>
            ) : (
              <div className={VOCAB_EDITORIAL_GRID_5}>
                {activeSingleState.items.map((theme) => (
                  <ThemeCardItem
                    key={theme.id}
                    theme={theme}
                    learnedCount={resolveDisplayedLearnedCount(theme)}
                    showProgress={showCardProgress}
                    href={buildThemeStudioHref(theme)}
                    cefrLabel={theme.cefrLabel}
                  />
                ))}
              </div>
            )}
          </div>
        ) : isAllSearchZero ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-surface-input border border-theme mx-auto flex items-center justify-center text-muted-theme">
              <SearchX className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-main">
                Không tìm thấy bài học phù hợp với &ldquo;{search}&rdquo;
              </p>
              <p className="text-xs text-sub">
                Hãy thử từ khóa tiếng Việt hoặc tiếng Anh khác.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilterTab("all");
              }}
              className="h-9 px-5 rounded-full border border-theme bg-surface-input hover:bg-surface hover:border-theme-strong text-xs font-bold text-main cursor-pointer transition-colors"
            >
              Hiện lại toàn bộ {tabCounts.all} bài
            </button>
          </div>
        ) : (
          <div className="space-y-9">
            {orderedCategories.map((cat, idx) => {
              const st = activeOverviewStates[cat.slug] ?? {
                status: "loading" as const,
                items: [],
                total: 0,
                loadedPage: 0,
              };
              const isRevealed = canShowSection(idx) && st.status !== "loading";
              const isSearching = Boolean(search.trim());
              if (isSearching && isRevealed && st.status === "success" && st.items.length === 0) {
                return null;
              }
              const expectedRows = !isSearching
                ? Math.min(Math.max(cat.themesCount || 5, 1), SECTION_BATCH_SIZE)
                : Math.min(Math.max(cat.themesCount || 5, 1), EDITORIAL_PAGE_SIZE);
              const usesSkeletonCarousel = expectedRows > EDITORIAL_PAGE_SIZE;
              const fromDelay = staggerOffsets[idx] || 0;
              const displayedTotal =
                isRevealed && st.status === "success" ? st.total : cat.themesCount;
              const headerLeft = (
                <>
                  <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-brand-tint text-brand-text text-[0.6875rem] font-extrabold shrink-0">
                    {cat.cefrRange}
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-main font-display tracking-tight leading-7 truncate">
                    {cat.name}
                  </h2>
                  <span className="text-xs font-medium text-sub tabular-nums shrink-0">
                    ({displayedTotal} bài)
                  </span>
                </>
              );

              return (
                <section
                  key={cat.slug}
                  data-vocab-category={cat.slug}
                  className="space-y-3.5 border-0 bg-transparent min-w-0"
                >
                  {!isRevealed ? (
                    <>
                      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                        <div className="flex items-center gap-2 min-w-0">
                          {headerLeft}
                        </div>

                        {usesSkeletonCarousel && (
                          <div
                            className="flex items-center gap-1.5 shrink-0 opacity-40"
                            aria-hidden="true"
                          >
                            <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                              <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
                            </span>
                            <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                              <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                            </span>
                          </div>
                        )}
                      </div>

                      <VocabularyThemeGridSkeleton
                        count={expectedRows}
                        from={fromDelay}
                        layout={usesSkeletonCarousel ? "carousel" : "grid"}
                        label={`Đang tải chủ đề ${cat.name}`}
                      />
                    </>
                  ) : st.status === "error" ? (
                    <>
                      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                        <div className="flex items-center gap-2 min-w-0">
                          {headerLeft}
                        </div>
                      </div>
                      <div
                        role="alert"
                        className="rounded-xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-300">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <p className="text-xs sm:text-sm font-medium">
                            {st.error || "Chưa tải được mục này. Hãy thử lại."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => retryCategory(cat.slug)}
                          className="h-8 px-3.5 rounded-full border border-rose-300/80 dark:border-rose-800/60 bg-surface text-xs font-semibold text-main hover:border-brand/50 inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Thử lại</span>
                        </button>
                      </div>
                    </>
                  ) : st.items.length === 0 ? (
                    <>
                      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
                        <div className="flex items-center gap-2 min-w-0">
                          {headerLeft}
                        </div>
                      </div>
                      <p className="py-4 text-xs sm:text-sm text-sub">
                        Chủ đề này chưa có bài học phù hợp.
                      </p>
                    </>
                  ) : (
                    <VocabCategoryCarouselDeck
                      key={cat.slug}
                      categorySlug={cat.slug}
                      categoryName={cat.name}
                      sectionIndex={idx}
                      resetKey={`${filterTab}:${activeTab}:${search.trim()}`}
                      items={st.items}
                      total={st.total}
                      hasMoreOverride={st.hasMore}
                      isLoadingMore={st.isLoadingMore}
                      loadMoreError={st.loadMoreError}
                      onTriggerLoadMore={() => loadMoreCategoryThemes(cat.slug, false, st)}
                      onRetryLoadMore={() => loadMoreCategoryThemes(cat.slug, true, st)}
                      headerLeft={headerLeft}
                      showCardProgress={showCardProgress}
                      resolveDisplayedLearnedCount={resolveDisplayedLearnedCount}
                      buildThemeStudioHref={buildThemeStudioHref}
                    />
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* E. DEDUPLICATED AI CONVERSATION SAVED WORDS & PHRASES */}
        <AiSavedPhrasesSection items={aiSavedItems} />
      </PageEntranceWrapper>
    </div>
  );
}
