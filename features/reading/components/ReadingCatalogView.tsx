"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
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

  if (!src || hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-500/10 via-indigo-500/10 to-slate-200 dark:from-slate-800 dark:to-slate-900 select-none">
        <div className="w-11 h-11 rounded-2xl bg-white/40 dark:bg-slate-800/60 backdrop-blur-sm border border-white/40 dark:border-slate-700/50 flex items-center justify-center shadow-2xs">
          <BookOpen className="w-5 h-5 text-[#0059bb] dark:text-sky-400" />
        </div>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
      className="object-cover lg:group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]"
      onError={() => setHasError(true)}
    />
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
  const fetchReadingProgress = useReadingCatalogStore((s) => s.fetchReadingProgress);

  // Background SWR Progress Sync (Non-blocking)
  useEffect(() => {
    fetchReadingProgress();
  }, [fetchReadingProgress]);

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
          className="relative w-full aspect-[16/10] rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-900/[0.06] dark:ring-white/[0.08] lg:group-hover:ring-[#0059bb]/40 dark:lg:group-hover:ring-sky-400/40 transition-all duration-300"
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
            <div className="flex items-center gap-1.5 text-[11.5px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium min-w-0">
              <span className="font-mono font-bold text-[#0059bb] dark:text-sky-400 shrink-0">
                {getLevelLabel(passage.level)}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="truncate">{formatReadingCategoryVi(passage.category)}</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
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
              className="text-[13.5px] sm:text-sm font-bold font-sans line-clamp-2 leading-snug transition-colors text-slate-900 dark:text-white lg:group-hover:text-[#0059bb] dark:lg:group-hover:text-sky-400"
              title={passage.title}
            >
              {passage.title}
            </h3>
          </div>

          <div className="text-[11.5px] sm:text-xs text-slate-400 dark:text-slate-500 font-medium tabular-nums">
            {passage.wordCount || 150} từ · {passage.questions?.length || 5} câu hỏi
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div className="w-full min-h-screen bg-[#fffefb] dark:bg-slate-950 flex flex-col font-sans select-none pb-24 sm:pb-14">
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
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display tracking-tight">
              Đọc hiểu
            </h1>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {completedPassageIds.length}/{READING_PASSAGES_DATA.length} bài đã đọc
            </span>
          </div>
        </div>

        {/* CATEGORY FILTER PILLS + DESKTOP INLINE SEARCH */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="relative max-w-full min-w-0 flex-1 lg:flex-initial">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pr-6 sm:pr-0 hide-scrollbar">
              {categoryTabs.map((tab) => {
                const isActive = activeCategoryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveCategoryTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer select-none ${
                      isActive
                        ? "bg-[#0059bb] text-white shadow-xs"
                        : "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#0059bb]/50 hover:text-[#0059bb] dark:hover:text-sky-400"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none sm:hidden absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#fffefb] dark:from-slate-950 to-transparent"
            />
          </div>

          {/* Desktop Search Box (Since AppTopHeader is hidden on Desktop) */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <div className="relative w-64 xl:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={listingSearch}
                onChange={(e) => setListingSearch(e.target.value)}
                placeholder="Tìm bài đọc, chủ đề..."
                className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm font-medium rounded-full bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] focus:ring-2 focus:ring-[#0059bb]/15 transition-all shadow-2xs"
              />
              {listingSearch && (
                <button
                  type="button"
                  onClick={() => setListingSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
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
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display">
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
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display">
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
    <div className="py-16 text-center space-y-3 text-slate-500 dark:text-slate-400">
      <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto text-[#0059bb] dark:text-sky-400">
        <BookOpen className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">{message}</p>
        <p className="text-xs">{hint}</p>
      </div>
      <button
        type="button"
        onClick={onAction}
        className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-300 text-xs font-bold hover:bg-blue-100/80 dark:hover:bg-blue-900/60 cursor-pointer transition-colors"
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
                ? "bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-400 border-blue-200/70 dark:border-blue-800/60"
                : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/60"
            }`}
          >
            {badgeText}
          </span>
          <h2 className="text-[15px] sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight truncate">
            {title}
          </h2>
        </div>

        {/* Horizontal Carousel Navigation Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs font-mono font-semibold text-slate-400 dark:text-slate-500 mr-1 tabular-nums">
            {currentPage + 1}/{totalPages}
          </span>

          <button
            type="button"
            onClick={() => scrollToDirection("left")}
            disabled={!canScrollLeft}
            className="w-8 h-8 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 lg:hover:text-[#0059bb] dark:lg:hover:text-sky-400 lg:hover:border-[#0059bb]/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
            title="Lướt sang trái"
            aria-label="Lướt sang trái"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
          </button>

          <button
            type="button"
            onClick={() => scrollToDirection("right")}
            disabled={!canScrollRight}
            className="w-8 h-8 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 lg:hover:text-[#0059bb] dark:lg:hover:text-sky-400 lg:hover:border-[#0059bb]/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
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
