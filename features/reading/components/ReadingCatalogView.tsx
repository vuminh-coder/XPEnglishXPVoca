"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { afterAbove } from "@/shared/lib/topDown";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Check,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import {
  READING_PASSAGES_DATA,
  ReadingPassage,
} from "@/features/reading/data/readingMockData";
import {
  useReadingCatalogStore,
  type ReadingCategoryTab,
} from "@/stores/readingCatalogStore";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Module-scope constants
const BASIC_LEVELS = new Set(["Easy", "Beginner", "A1", "A2"]);
const ADVANCED_LEVELS = new Set(["Hard", "Advanced", "C1", "C2"]);
const CARDS_PER_SECTION = 5;

const CATEGORY_LABELS_VI: Record<string, string> = {
  Workplace: "Công sở",
  Business: "Kinh doanh",
  Travel: "Du lịch",
  "Daily Life": "Đời sống",
  Lifestyle: "Lối sống",
  Science: "Khoa học",
  Technology: "Công nghệ",
  Health: "Sức khỏe",
  Education: "Giáo dục",
  Environment: "Môi trường",
  Culture: "Văn hóa",
  Psychology: "Tâm lý học",
  Economics: "Kinh tế",
  History: "Lịch sử",
  Art: "Nghệ thuật",
  Architecture: "Kiến trúc",
  Exploration: "Khám phá",
};

export function formatReadingCategoryVi(category?: string): string {
  if (!category) return "Đời sống";
  return CATEGORY_LABELS_VI[category] || category;
}

function PassageCardCover({
  src,
  alt,
}: {
  src?: string;
  alt: string;
  icon?: string;
}) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (!src || hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-canvas-subtle select-none">
        <div className="w-11 h-11 rounded-2xl bg-surface/80 backdrop-blur-sm border border-theme flex items-center justify-center shadow-2xs">
          <BookOpen className="w-5 h-5 text-brand-text" />
        </div>
      </div>
    );
  }

  return (
    <>
      {!isLoaded && (
        <ShimmerBox className="absolute inset-0 w-full h-full rounded-none pointer-events-none" />
      )}
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
        onLoad={() => setIsLoaded(true)}
        className={`object-cover lg:group-hover:scale-105 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        onError={() => setHasError(true)}
      />
    </>
  );
}

export function ReadingCatalogView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawIdFromUrl = searchParams.get("id") || searchParams.get("lessonId");

  // Redirect legacy ?id= queries to dedicated route
  useEffect(() => {
    if (rawIdFromUrl) {
      router.replace(`/study/reading/${rawIdFromUrl}`);
    }
  }, [rawIdFromUrl, router]);

  // SWR & Zustand In-Memory Store Integration (0ms Frame-0 Hydration)
  const listingSearch = useReadingCatalogStore((s) => s.filters.listingSearch);
  const setListingSearch = useReadingCatalogStore((s) => s.setListingSearch);
  const activeCategoryTab = useReadingCatalogStore((s) => s.filters.activeCategoryTab);
  const setActiveCategoryTab = useReadingCatalogStore((s) => s.setActiveCategoryTab);
  const shuffleSeedBasic = useReadingCatalogStore((s) => s.filters.shuffleSeedBasic);
  const shuffleSeedAdvanced = useReadingCatalogStore((s) => s.filters.shuffleSeedAdvanced);
  const completedPassageIds = useReadingCatalogStore((s) => s.completedPassageIds);
  const fetchPassages = useReadingCatalogStore((s) => s.fetchPassages);
  const fetchReadingProgress = useReadingCatalogStore((s) => s.fetchReadingProgress);

  // Strict top-down SWR hydration: passages catalog settles before progress metadata
  useEffect(() => {
    void afterAbove(fetchPassages(), () => fetchReadingProgress());
  }, [fetchPassages, fetchReadingProgress]);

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

  // 1. Basic Pool (Strict A1 - A2)
  const basicPool = React.useMemo(() => {
    const easy = READING_PASSAGES_DATA.filter((p) => BASIC_LEVELS.has(p.level || ""));
    return easy.length > 0 ? easy : READING_PASSAGES_DATA.slice(0, 12);
  }, []);

  // 2. Advanced Pool (B1 - C2)
  const advancedPool = React.useMemo(() => {
    const mid = READING_PASSAGES_DATA.filter(
      (p) => p.level === "Intermediate" || p.level === "B1" || p.level === "B2"
    );
    const hard = READING_PASSAGES_DATA.filter((p) => ADVANCED_LEVELS.has(p.level || ""));
    const combined = [...mid, ...hard];
    return combined.length > 0 ? combined : READING_PASSAGES_DATA.slice(12);
  }, []);

  // Deterministic seed-based ordering for the full horizontal carousel (4 cards per view)
  const orderedBasicPassages = React.useMemo(() => {
    if (basicPool.length === 0) return [];
    const offset = (shuffleSeedBasic * CARDS_PER_SECTION) % basicPool.length;
    return [...basicPool.slice(offset), ...basicPool.slice(0, offset)];
  }, [basicPool, shuffleSeedBasic]);

  const orderedAdvancedPassages = React.useMemo(() => {
    if (advancedPool.length === 0) return [];
    const offset = (shuffleSeedAdvanced * CARDS_PER_SECTION) % advancedPool.length;
    return [...advancedPool.slice(offset), ...advancedPool.slice(0, offset)];
  }, [advancedPool, shuffleSeedAdvanced]);

  // Tab Filtered Passages
  const tabFilteredPassages = React.useMemo(() => {
    if (activeCategoryTab === "all") return null;
    if (activeCategoryTab === "basic") {
      return READING_PASSAGES_DATA.filter((p) => BASIC_LEVELS.has(p.level || ""));
    }
    if (activeCategoryTab === "intermediate") {
      return READING_PASSAGES_DATA.filter(
        (p) => p.level === "Intermediate" || p.level === "B1" || p.level === "B2"
      );
    }
    if (activeCategoryTab === "advanced") {
      return READING_PASSAGES_DATA.filter((p) => ADVANCED_LEVELS.has(p.level || ""));
    }
    if (activeCategoryTab === "completed") {
      return READING_PASSAGES_DATA.filter((p) => completedPassageIds.includes(p.id));
    }
    return null;
  }, [activeCategoryTab, completedPassageIds]);

  // Search Filtered Passages
  const searchFilteredPassages = React.useMemo(() => {
    if (!listingSearch.trim()) return null;
    const q = listingSearch.toLowerCase();
    return READING_PASSAGES_DATA.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        formatReadingCategoryVi(p.category).toLowerCase().includes(q) ||
        (p.level && p.level.toLowerCase().includes(q))
    );
  }, [listingSearch]);

  const categoryTabs: { id: ReadingCategoryTab; label: string }[] = [
    { id: "all", label: "Tất cả bài đọc" },
    { id: "basic", label: "Cơ bản (A1-A2)" },
    { id: "intermediate", label: "Trung cấp (B1-B2)" },
    { id: "advanced", label: "Nâng cao (C1-C2)" },
    { id: "completed", label: "Đã hoàn thành" },
  ];

  const renderPassageCard = (passage: ReadingPassage, extraClassName = "") => {
    const isCompleted = completedPassageIds.includes(passage.id);

    return (
      <Link
        key={passage.id}
        href={`/study/reading/${passage.id}`}
        prefetch={false}
        className={`group flex flex-col bg-transparent border-0 rounded-xl cursor-pointer select-none active:scale-[0.99] transition-opacity duration-200 ${extraClassName}`}
      >
        {/* 1. CLEAN UNBOXED LANDSCAPE PHOTO (No outer card container) */}
        <div
          data-testid="reading-card-thumb"
          className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shrink-0 bg-surface-hover ring-1 ring-slate-900/[0.06] dark:ring-white/[0.08] lg:group-hover:ring-brand/40 transition-all duration-300"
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
            <div className="flex items-center gap-1.5 text-[0.71875rem] sm:text-xs text-sub font-medium min-w-0">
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
              className="text-[0.84375rem] sm:text-sm font-bold font-sans line-clamp-2 leading-snug transition-colors text-main lg:group-hover:text-brand-text"
              title={passage.title}
            >
              {passage.title}
            </h3>
          </div>

          <div className="text-[0.71875rem] sm:text-xs text-muted-theme font-medium tabular-nums">
            {passage.wordCount || 150} từ · {passage.questions?.length || 5} câu hỏi
          </div>
        </div>
      </Link>
    );
  };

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
            <span className="text-xs font-medium text-sub tabular-nums">
              {completedPassageIds.length}/{READING_PASSAGES_DATA.length} bài đã đọc
            </span>
          </div>
        </div>

        {/* CATEGORY FILTER PILLS + DESKTOP INLINE SEARCH */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="relative max-w-full min-w-0 flex-1 lg:flex-initial">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pr-6 sm:pr-0 hide-scrollbar [mask-image:linear-gradient(to_right,black_0%,black_calc(100%-24px),transparent_100%)] sm:[mask-image:none]">
              {categoryTabs.map((tab) => {
                const isActive = activeCategoryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategoryTab(tab.id)}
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

        {/* CASE A: SEARCH RESULTS */}
        {searchFilteredPassages ? (
          <div key="search-results" className="space-y-5 animate-section-reveal">
            <div className="flex items-center justify-between pb-2.5 border-b border-theme">
              <h2 className="text-base sm:text-lg font-bold text-main font-display">
                Kết quả tìm kiếm cho: &ldquo;{listingSearch}&rdquo; ({searchFilteredPassages.length} bài)
              </h2>
            </div>
            {searchFilteredPassages.length === 0 ? (
              <ReadingEmptyState
                message="Không tìm thấy bài đọc nào phù hợp"
                hint="Hãy thử tìm với từ khóa khác hoặc xóa bộ lọc tìm kiếm"
                actionLabel="Xóa từ khóa tìm kiếm"
                onAction={() => setListingSearch("")}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
                {searchFilteredPassages.map((p) => renderPassageCard(p))}
              </div>
            )}
          </div>
        ) : tabFilteredPassages ? (
          /* CASE B: TAB FILTERED VIEW (Basic, Intermediate, Advanced, Completed) */
          <div key={`tab-${activeCategoryTab}`} className="space-y-5 animate-section-reveal">
            <div className="flex items-center justify-between pb-2.5 border-b border-theme">
              <h2 className="text-base sm:text-lg font-bold text-main font-display">
                {categoryTabs.find((t) => t.id === activeCategoryTab)?.label} ({tabFilteredPassages.length} bài)
              </h2>
            </div>
            {tabFilteredPassages.length === 0 ? (
              <ReadingEmptyState
                message="Chưa có bài đọc nào trong danh mục này"
                hint="Bạn có thể bắt đầu ngay với các bài đọc cơ bản hoặc xem toàn bộ thư viện"
                actionLabel="Khám phá tất cả bài đọc"
                onAction={() => setActiveCategoryTab("all")}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
                {tabFilteredPassages.map((p) => renderPassageCard(p))}
              </div>
            )}
          </div>
        ) : (
          /* CASE C: DEFAULT AIRY 5-PER-ROW HORIZONTAL CAROUSEL */
          <div className="space-y-6 sm:space-y-7">
            {/* HÀNG 1: BÀI ĐỌC CƠ BẢN (A1 - A2) */}
            <HorizontalReadingRow
              badgeText="A1 - A2"
              badgeVariant="blue"
              title="Bài đọc cơ bản & giao tiếp"
              passages={orderedBasicPassages}
              renderCard={renderPassageCard}
            />

            {/* HÀNG 2: BÀI ĐỌC NÂNG CAO (B1 - C2) */}
            <HorizontalReadingRow
              badgeText="B1 - C2"
              badgeVariant="indigo"
              title="Bài đọc học thuật & chuyên sâu"
              passages={orderedAdvancedPassages}
              renderCard={renderPassageCard}
            />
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

function ReadingEmptyState({ message, hint, actionLabel, onAction }: ReadingEmptyStateProps) {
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
  passages: ReadingPassage[];
  renderCard: (passage: ReadingPassage, extraClassName?: string) => React.ReactNode;
}

function HorizontalReadingRow({
  badgeText,
  badgeVariant,
  title,
  passages,
  renderCard,
}: HorizontalReadingRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);

  // Group passages into pages of 5 unboxed tiles (1 row x 5 columns on Desktop)
  const slides = React.useMemo(() => {
    const chunks: ReadingPassage[][] = [];
    for (let i = 0; i < passages.length; i += CARDS_PER_SECTION) {
      chunks.push(passages.slice(i, i + CARDS_PER_SECTION));
    }
    return chunks;
  }, [passages]);

  const totalPages = isMobileView ? passages.length : slides.length;

  useIsomorphicLayoutEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const syncMobile = () => setIsMobileView(mq.matches);
    syncMobile();
    mq.addEventListener("change", syncMobile);
    return () => {
      mq.removeEventListener("change", syncMobile);
    };
  }, []);

  const updateScrollBounds = useCallback(() => {
    if (!scrollRef.current) return;
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);
    if (!isProgrammaticScrollRef.current && clientWidth > 0) {
      const gap = mobile ? 16 : 20;
      const maxSteps = mobile ? passages.length : slides.length;
      const page = Math.round(scrollLeft / (clientWidth + gap));
      setCurrentPage(Math.max(0, Math.min(maxSteps - 1, page)));
    }
  }, [passages.length, slides.length]);

  useEffect(() => {
    updateScrollBounds();
    window.addEventListener("resize", updateScrollBounds);
    return () => window.removeEventListener("resize", updateScrollBounds);
  }, [updateScrollBounds, passages]);

  const scrollToDirection = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    const maxSteps = mobile ? passages.length : slides.length;
    const gap = mobile ? 16 : 20;
    const targetPage = direction === "left" ? currentPage - 1 : currentPage + 1;
    const clamped = Math.max(0, Math.min(maxSteps - 1, targetPage));
    setCurrentPage(clamped);
    setCanScrollLeft(clamped > 0);
    setCanScrollRight(clamped < maxSteps - 1);
    isProgrammaticScrollRef.current = true;

    let targetLeft = clamped * (scrollRef.current.clientWidth + gap);
    if (mobile) {
      const cards = scrollRef.current.querySelectorAll("a");
      const cardEl = cards[clamped] as HTMLElement | undefined;
      if (cardEl) targetLeft = cardEl.offsetLeft;
    } else {
      const slideEl = scrollRef.current.children[clamped] as HTMLElement | undefined;
      if (slideEl) targetLeft = slideEl.offsetLeft;
    }

    scrollRef.current.scrollTo({
      left: targetLeft,
      behavior: "smooth",
    });
    window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      updateScrollBounds();
    }, 450);
  };

  if (passages.length === 0) return null;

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

        {/* Horizontal Carousel Navigation Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs font-mono font-semibold text-muted-theme mr-1 tabular-nums">
            {currentPage + 1}/{totalPages}
          </span>

          <button
            type="button"
            onClick={() => scrollToDirection("left")}
            disabled={!canScrollLeft}
            className="w-8 h-8 rounded-full border border-theme bg-surface text-sub lg:hover:text-brand-text lg:hover:border-brand/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
            title="Lướt sang trái"
            aria-label="Lướt sang trái"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
          </button>

          <button
            type="button"
            onClick={() => scrollToDirection("right")}
            disabled={!canScrollRight}
            className="w-8 h-8 rounded-full border border-theme bg-surface text-sub lg:hover:text-brand-text lg:hover:border-brand/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
            title="Lướt sang phải"
            aria-label="Lướt sang phải"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* Horizontal Slide Strip: 5 unboxed cover-image items per row on Desktop (lg:grid-cols-5), 1 full item per swipe on Mobile */}
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={updateScrollBounds}
          className="flex items-start sm:items-stretch gap-4 sm:gap-5 overflow-x-auto scroll-smooth no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-2 -my-2 snap-x snap-mandatory"
        >
          {slides.map((slidePassages, slideIdx) => (
            <div
              key={slideIdx}
              className="contents sm:grid sm:w-full sm:min-w-full sm:shrink-0 sm:snap-start sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 sm:gap-4 xl:gap-5"
            >
              {slidePassages.map((passage) =>
                renderCard(
                  passage,
                  "w-full min-w-full sm:w-auto sm:min-w-0 shrink-0 snap-start sm:snap-align-none"
                )
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
