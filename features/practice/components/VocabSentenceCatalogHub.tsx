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
  ThemeCardItem,
  AiSavedPhrasesSection,
  countLearnedByTheme,
  dedupeAndFormatAiSavedItems,
  getDefaultVocabCategoriesForLevel,
  normalizeVocabCategorySlug,
  type VocabCategorySlug,
  type VocabCategorySummary,
  type VocabThemeCatalogItem,
} from "@/features/vocabulary";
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
  error?: string;
}

const SECTION_PAGE_SIZE = 8;
const ALL_CATEGORY_FETCH_LIMIT = 250;

function isAbortError(err: unknown): boolean {
  return Boolean(
    err && typeof err === "object" && (err as { name?: string }).name === "AbortError"
  );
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
  items: VocabThemeCatalogItem[];
  total: number;
  viewAllHref: string;
  onViewAllClick: () => void;
  headerLeft: React.ReactNode;
  showCardProgress: boolean;
  resolveDisplayedLearnedCount: (theme: VocabThemeCatalogItem) => number;
  buildThemeStudioHref: (theme: { id: string; totalVocabs?: number }) => string;
}

function VocabCategoryCarouselDeck({
  categorySlug,
  categoryName,
  items,
  total,
  viewAllHref,
  onViewAllClick,
  headerLeft,
  showCardProgress,
  resolveDisplayedLearnedCount,
  buildThemeStudioHref,
}: VocabCategoryCarouselDeckProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);

  const visibleItems = useMemo(
    () => items.slice(0, SECTION_PAGE_SIZE),
    [items]
  );
  const usesCarousel = visibleItems.length > EDITORIAL_PAGE_SIZE;
  const pages = useMemo(
    () => chunkEditorialPages(visibleItems, EDITORIAL_PAGE_SIZE, false),
    [visibleItems]
  );
  const totalPages = isMobileView ? visibleItems.length : pages.length;

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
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
      const maxSteps = mobile ? visibleItems.length : pages.length;
      const page = Math.round(scrollLeft / (clientWidth + gap));
      setCurrentPage(Math.max(0, Math.min(maxSteps - 1, page)));
    }
  }, [visibleItems.length, pages.length]);

  useEffect(() => {
    updateScrollBounds();
    window.addEventListener("resize", updateScrollBounds);
    return () => window.removeEventListener("resize", updateScrollBounds);
  }, [updateScrollBounds, visibleItems]);

  const scrollToDirection = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    const maxSteps = mobile ? visibleItems.length : pages.length;
    const gap = mobile ? 16 : 20;
    const targetPage = direction === "left" ? currentPage - 1 : currentPage + 1;
    const clamped = Math.max(0, Math.min(maxSteps - 1, targetPage));
    setCurrentPage(clamped);
    setCanScrollLeft(clamped > 0);
    setCanScrollRight(clamped < maxSteps - 1);
    isProgrammaticScrollRef.current = true;

    let targetLeft = clamped * (el.clientWidth + gap);
    if (mobile) {
      const cardEl =
        el.querySelectorAll<HTMLElement>("[data-carousel-item='true']")[clamped];
      if (cardEl) targetLeft = cardEl.offsetLeft;
    } else {
      const slideEl = el.children[clamped] as HTMLElement | undefined;
      if (slideEl) targetLeft = slideEl.offsetLeft;
    }

    el.scrollTo?.({ left: targetLeft, behavior: "smooth" });
    window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      updateScrollBounds();
    }, 450);
  };

  const showViewAll = total > SECTION_PAGE_SIZE;

  return (
    <>
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="flex items-center gap-2 min-w-0">{headerLeft}</div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {showViewAll && (
            <Link
              href={viewAllHref}
              onClick={(e) => {
                if (
                  !e.metaKey &&
                  !e.ctrlKey &&
                  !e.shiftKey &&
                  !e.altKey &&
                  e.button === 0
                ) {
                  e.preventDefault();
                  onViewAllClick();
                }
              }}
              className="text-xs font-bold text-brand-text hover:underline whitespace-nowrap inline-flex items-center gap-1 px-2 py-1 rounded-full hover:bg-brand-tint/60 transition-colors"
            >
              <span>Xem tất cả</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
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
                aria-label={`${categoryName} - trang trước`}
                className="w-8 h-8 rounded-full border border-theme bg-surface text-sub hover:border-brand/50 hover:text-brand-text flex items-center justify-center cursor-pointer transition-colors disabled:opacity-35 disabled:cursor-not-allowed shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
              </button>

              <button
                type="button"
                onClick={() => scrollToDirection("right")}
                disabled={!canScrollRight}
                aria-label={`${categoryName} - trang sau`}
                className="w-8 h-8 rounded-full border border-theme bg-surface text-sub hover:border-brand/50 hover:text-brand-text flex items-center justify-center cursor-pointer transition-colors disabled:opacity-35 disabled:cursor-not-allowed shadow-2xs"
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
                {pageItems.map((theme) => (
                  <div
                    key={theme.id}
                    data-carousel-item="true"
                    className="w-full min-w-full shrink-0 snap-start sm:w-auto sm:min-w-0 sm:shrink"
                  >
                    <ThemeCardItem
                      theme={theme}
                      learnedCount={resolveDisplayedLearnedCount(theme)}
                      showProgress={showCardProgress}
                      href={buildThemeStudioHref(theme)}
                      cefrLabel={theme.cefrLabel}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className={VOCAB_EDITORIAL_GRID_5} data-section-layout={categorySlug}>
          {visibleItems.map((theme) => (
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

  // Load learned words ONLY after user identity is resolved (never probe local_user while checking session)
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
      totalThemes: allEntry?.data?.totalThemes ?? 215,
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

  // Counts for Filter Tabs
  const tabCounts = useMemo(() => {
    const allKey = buildVocabCategoriesSwrKey("all", activeTab, cacheUserId);
    const allEntry = hasMounted ? categoriesByKey[allKey] : undefined;
    const allCats =
      allEntry && allEntry.userId === cacheUserId && allEntry.data?.categories?.length
        ? allEntry.data.categories
        : getDefaultVocabCategoriesForLevel("all", activeTab);

    const basicCount =
      allCats.find((c) => c.slug === "basic-daily")?.themesCount ?? 60;
    const advCount = allCats
      .filter((c) => c.slug !== "basic-daily")
      .reduce((sum, c) => sum + (c.themesCount || 0), 0);

    const localLearnedCounts = countLearnedByTheme(learnedList);
    const localStartedCount = Object.values(localLearnedCounts).filter((c) => c > 0).length;
    const startedCount = !isAuthResolved
      ? 0
      : Math.max(allEntry?.data?.startedThemesCount ?? 0, localStartedCount);

    return {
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

  // Active Roadmap Step & Smart Deck Counts (hydrated safely on client)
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
        const snap = store.getCachedCategoryThemesSnapshot({
          category: cat.slug,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
          limit: SECTION_PAGE_SIZE,
          userId: cacheUserId,
        });
        if (snap) {
          anyHit = true;
          map[cat.slug] = {
            status: "success",
            items: snap.data.themes,
            total: snap.data.total,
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
      initialMap[cat.slug] = map[cat.slug] ?? { status: "loading", items: [], total: 0 };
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
      },
    };
  });

  const sequenceGenRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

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

  // Top-down category progressive loader & SWR engine
  useEffect(() => {
    const store = useVocabularyCatalogStore.getState();
    store.hydrateVocabularySessionCaches();

    if (isCheckingSession && !isAuthResolved) {
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const { signal } = controller;
    const currentGen = ++sequenceGenRef.current;

    const isOverview = effectiveCategory === "all";
    const activeSig = isOverview ? filterSignature : singleFilterSignature;

    if (!isOverview && effectiveCategory === "started" && !isAuthResolved) {
      setSingleCategoryState({
        signature: activeSig,
        state: { status: "loading", items: [], total: 0 },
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
            },
          });
          if (singleSnap.isFresh) return;
        } else {
          setSingleCategoryState({
            signature: activeSig,
            state: { status: "loading", items: [], total: 0 },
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
                error: "Chưa tải được danh sách chủ đề này. Hãy thử lại.",
              },
            });
          }
        );
        return;
      }

      // Overview mode: 5 categories (or 1 / 4 filtered by level), top-down reveal via `inOrder`
      const initialCategories = getDefaultVocabCategoriesForLevel(filterTab, activeTab).map(
        (def) => {
          const fromCache = orderedCategoriesRef.current.find((c) => c.slug === def.slug);
          return fromCache || def;
        }
      );

      const snapsBySlug: Record<
        string,
        ReturnType<typeof latestStore.getCachedCategoryThemesSnapshot>
      > = {};
      const initialMap: Record<string, CategoryFetchState> = {};
      let allFresh = true;

      for (const cat of initialCategories) {
        const snap = latestStore.getCachedCategoryThemesSnapshot({
          category: cat.slug,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
          limit: SECTION_PAGE_SIZE,
          userId: cacheUserId,
        });
        snapsBySlug[cat.slug] = snap;
        if (snap) {
          initialMap[cat.slug] = {
            status: "success",
            items: snap.data.themes,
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

      if (allFresh) return;

      let previousReveal: Promise<unknown> = Promise.resolve();
      for (const cat of initialCategories) {
        const snap = snapsBySlug[cat.slug];
        if (snap?.isFresh) {
          previousReveal = inOrder(
            previousReveal,
            Promise.resolve({ ok: true as const, res: snap.data })
          );
          continue;
        }

        const catPromise = fetchCategoryThemes(
          {
            category: cat.slug,
            level: filterTab,
            tab: activeTab,
            search: search.trim(),
            limit: SECTION_PAGE_SIZE,
            userId: cacheUserId,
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
              items: outcome.res.themes,
              total: outcome.res.total,
            });
          } else {
            if (isAbortError(outcome.err) || snap) return;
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
        commitCategoryState(targetSig, slug, { status: "loading", items: [], total: 0 });
      } else {
        setSingleCategoryState({
          signature: targetSig,
          state: { status: "loading", items: [], total: 0 },
        });
      }

      const limit =
        effectiveCategory === "all" ? SECTION_PAGE_SIZE : ALL_CATEGORY_FETCH_LIMIT;

      void fetchCategoryThemes(
        {
          category: slug,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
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
            });
          } else {
            setSingleCategoryState({
              signature: targetSig,
              state: { status: "success", items: res.themes, total: res.total },
            });
          }
        },
        () => {
          if (effectiveCategory === "all") {
            commitCategoryState(targetSig, slug, {
              status: "error",
              items: [],
              total: 0,
              error: "Chưa tải được mục này. Hãy thử lại.",
            });
          } else {
            setSingleCategoryState({
              signature: targetSig,
              state: {
                status: "error",
                items: [],
                total: 0,
                error: "Chưa tải được danh sách chủ đề này. Hãy thử lại.",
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
        const snap = useVocabularyCatalogStore.getState().getCachedCategoryThemesSnapshot({
          category: cat.slug,
          level: filterTab,
          tab: activeTab,
          search: search.trim(),
          limit: SECTION_PAGE_SIZE,
          userId: cacheUserId,
        });
        if (snap) {
          resolved[cat.slug] = {
            status: "success",
            items: snap.data.themes,
            total: snap.data.total,
          };
          continue;
        }
      }
      resolved[cat.slug] = { status: "loading", items: [], total: 0 };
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
        };
      }
    }
    return { status: "loading", items: [], total: 0 };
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
        ? Math.min(Math.max(cat.themesCount || 5, 1), SECTION_PAGE_SIZE)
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
          placeholder: "Tìm chủ đề từ vựng...",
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
                {tabCounts.all} chủ đề (A1–C2)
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
                placeholder="Tìm chủ đề: Du lịch, Công nghệ, IELTS..."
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

        {/* D. CATEGORY SECTIONS (TOP-DOWN, UNBOXED, MAX 8/SECTION + VIEW ALL) OR SINGLE CATEGORY */}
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
                  <span>Tất cả mục</span>
                </button>
                <h2 className="text-base sm:text-lg font-extrabold text-main font-display tracking-tight truncate">
                  {effectiveCategory === "started"
                    ? "Chủ đề đang học"
                    : orderedCategories.find((c) => c.slug === effectiveCategory)?.name ||
                      "Danh sách chủ đề"}
                </h2>
                {activeSingleState.status === "success" && (
                  <span className="text-xs font-medium text-sub tabular-nums">
                    ({activeSingleState.total} chủ đề)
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
                      ? "Bạn chưa bắt đầu chủ đề nào"
                      : `Không tìm thấy chủ đề phù hợp với "${search}"`}
                  </p>
                  <p className="text-xs text-sub">
                    {effectiveCategory === "started" && !search.trim()
                      ? "Hãy chọn bất kỳ chủ đề nào ở tab Tất cả để bắt đầu luyện tập."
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
                  Xem tất cả {tabCounts.all} chủ đề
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
                Không tìm thấy chủ đề phù hợp với &ldquo;{search}&rdquo;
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
              Xem tất cả {tabCounts.all} chủ đề
            </button>
          </div>
        ) : (
          <div className="space-y-9">
            {orderedCategories.map((cat, idx) => {
              const st = activeOverviewStates[cat.slug] ?? {
                status: "loading" as const,
                items: [],
                total: 0,
              };
              const isRevealed = canShowSection(idx) && st.status !== "loading";
              const isSearching = Boolean(search.trim());
              if (isSearching && isRevealed && st.status === "success" && st.items.length === 0) {
                return null;
              }
              const expectedRows = !isSearching
                ? Math.min(Math.max(cat.themesCount || 5, 1), SECTION_PAGE_SIZE)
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
                    ({displayedTotal} chủ đề)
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
                        label={`Đang tải mục ${cat.name}`}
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
                        Mục này chưa có chủ đề phù hợp.
                      </p>
                    </>
                  ) : (
                    <VocabCategoryCarouselDeck
                      key={`${cat.slug}-${st.items.length}`}
                      categorySlug={cat.slug}
                      categoryName={cat.name}
                      items={st.items}
                      total={st.total}
                      viewAllHref={buildCategoryHref(cat.slug)}
                      onViewAllClick={() => selectCategory(cat.slug)}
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
