"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Check, Play, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";

export const EDITORIAL_PAGE_SIZE = 5;

export const EDITORIAL_GRID_5_CLASS =
  "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6";

/**
 * Group lessons into pages of 5 items per desktop row.
 * Optionally pads the final chunk when `padShortTail` is enabled and pool >= pageSize.
 */
export function chunkEditorialPages<T extends { id?: string | number }>(
  items: T[],
  pageSize = EDITORIAL_PAGE_SIZE,
  padShortTail = false
): T[][] {
  if (!items || items.length === 0) return [];
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += pageSize) {
    let chunk = items.slice(i, i + pageSize);
    if (padShortTail && chunk.length < pageSize && items.length >= pageSize) {
      const needed = pageSize - chunk.length;
      const extras = items
        .filter((item) => !chunk.some((c) => c.id === item.id))
        .slice(0, needed);
      chunk = [...chunk, ...extras];
    }
    pages.push(chunk);
  }
  return pages;
}

/**
 * Unboxed 5-column shimmer matching Reading/Dictation/Shadowing editorial tiles.
 * Pure static JSX (SSR renderToString safe).
 */
export function EditorialTileSkeleton({
  className = "",
  includeActionsRow = false,
}: {
  className?: string;
  includeActionsRow?: boolean;
}) {
  return (
    <div className={`flex flex-col select-none animate-pulse ${className}`}>
      <div className="w-full aspect-[16/10] rounded-xl bg-slate-200/80 dark:bg-slate-800" />
      <div className="pt-2.5 space-y-2">
        <div className="h-3 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-1.5">
          <div className="h-3.5 w-full rounded-md bg-slate-200 dark:bg-slate-800" />
          <div className="h-3.5 w-4/5 rounded-md bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="h-3 w-20 rounded-full bg-slate-100 dark:bg-slate-800" />
        {includeActionsRow && (
          <div className="pt-0.5 flex items-center justify-between gap-2">
            <div className="h-3 w-16 rounded-full bg-slate-100 dark:bg-slate-800" />
            <div className="h-3 w-14 rounded-full bg-blue-500/20 dark:bg-sky-500/20" />
          </div>
        )}
      </div>
    </div>
  );
}

export interface EditorialMediaTileProps {
  media: React.ReactNode;
  levelLabel: string;
  categoryLabel: string;
  durationLabel?: string;
  title: string;
  countLabel: string;
  isSelected?: boolean;
  isCompleted?: boolean;
  completedText?: string;
  onSelect: () => void;
  titleAs?: "h3" | "h4";
  footerActions?: React.ReactNode;
  className?: string;
}

/**
 * Unboxed landscape-image editorial lesson tile (5 columns on Desktop, zero outer border/box).
 */
export function EditorialMediaTile({
  media,
  levelLabel,
  categoryLabel,
  durationLabel,
  title,
  countLabel,
  isSelected = false,
  isCompleted = false,
  completedText = "Đã học",
  onSelect,
  titleAs = "h3",
  footerActions,
  className = "",
}: EditorialMediaTileProps) {
  const HeadingTag = titleAs;

  const content = (
    <>
      {/* 1. CLEAN UNBOXED LANDSCAPE PHOTO */}
      <div
        data-testid="editorial-card-thumb"
        className={`relative w-full aspect-[16/10] rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 transition-all duration-300 ${
          isSelected
            ? "ring-2 ring-[#0059bb] dark:ring-sky-400"
            : "ring-1 ring-slate-900/[0.06] dark:ring-white/[0.08] lg:group-hover:ring-[#0059bb]/40 dark:lg:group-hover:ring-sky-400/40"
        }`}
      >
        {media}
      </div>

      {/* 2. OPEN EDITORIAL METADATA & TITLE DIRECTLY ON CANVAS */}
      <div className="pt-2.5 flex-1 flex flex-col justify-between gap-1.5 min-w-0">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11.5px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium min-w-0">
            <span className="font-mono font-bold text-[#0059bb] dark:text-sky-400 shrink-0">
              {levelLabel}
            </span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span className="truncate">{categoryLabel}</span>
            {durationLabel && (
              <>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="font-mono tabular-nums shrink-0">{durationLabel}</span>
              </>
            )}
            {isSelected ? (
              <span className="ml-auto inline-flex items-center gap-0.5 text-[#0059bb] dark:text-sky-400 font-bold shrink-0">
                <Play className="w-2.5 h-2.5 fill-current" />
                <span className="hidden sm:inline">Đang chọn</span>
              </span>
            ) : (
              isCompleted && (
                <span
                  className="ml-auto inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold shrink-0"
                  title="Đã hoàn thành"
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span className="hidden sm:inline">{completedText}</span>
                </span>
              )
            )}
          </div>

          <HeadingTag
            className={`text-[13.5px] sm:text-sm font-bold font-sans line-clamp-2 leading-snug transition-colors ${
              isSelected
                ? "text-[#0059bb] dark:text-sky-400"
                : "text-slate-900 dark:text-white lg:group-hover:text-[#0059bb] dark:lg:group-hover:text-sky-400"
            }`}
            title={title}
          >
            {title}
          </HeadingTag>
        </div>

        <div className="text-[11.5px] sm:text-xs text-slate-400 dark:text-slate-500 font-medium tabular-nums">
          {countLabel}
        </div>
      </div>
    </>
  );

  // When extra actions (<Link> / <button>) sit below, keep outer <article> so interactive tags never nest
  if (footerActions) {
    return (
      <article
        className={`group flex flex-col w-full h-full bg-transparent border-0 rounded-xl select-none min-w-0 ${className}`}
      >
        <button
          type="button"
          onClick={onSelect}
          className="w-full flex-1 flex flex-col text-left cursor-pointer active:scale-[0.99] transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-[#0059bb] rounded-xl min-w-0"
        >
          {content}
        </button>
        <div className="pt-1 flex items-center justify-between gap-2 min-w-0">
          {footerActions}
        </div>
      </article>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex flex-col w-full h-full text-left bg-transparent border-0 rounded-xl cursor-pointer select-none active:scale-[0.99] transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-[#0059bb] min-w-0 ${className}`}
    >
      {content}
    </button>
  );
}

export interface EditorialCarouselRowProps<T extends { id?: string | number }> {
  headerLeft: React.ReactNode;
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  onShuffle?: () => void;
  isShuffling?: boolean;
  shuffleLabel?: string;
  shuffleIconColorClass?: string;
  ariaLabelPrefix: string;
  includeActionsRowSkeleton?: boolean;
  padShortTail?: boolean;
}

/**
 * Shared 5-column unboxed carousel row for Dictation & Shadowing lesson listings.
 */
export function EditorialCarouselRow<T extends { id?: string | number }>({
  headerLeft,
  items,
  renderItem,
  onShuffle,
  isShuffling = false,
  shuffleLabel = "Đổi bài",
  shuffleIconColorClass = "text-[#0059bb] dark:text-sky-400",
  ariaLabelPrefix,
  includeActionsRowSkeleton = false,
  padShortTail = false,
}: EditorialCarouselRowProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isMobileView, setIsMobileView] = useState(false);

  const pages = React.useMemo(
    () => chunkEditorialPages(items, EDITORIAL_PAGE_SIZE, padShortTail),
    [items, padShortTail]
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
    updateScrollBounds();
    window.addEventListener("resize", updateScrollBounds);
    return () => window.removeEventListener("resize", updateScrollBounds);
  }, [updateScrollBounds, items]);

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

  if (items.length === 0 && !isShuffling) return null;

  return (
    <section className="space-y-3.5 min-w-0">
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">{headerLeft}</div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onShuffle && (
            <button
              type="button"
              onClick={onShuffle}
              className="h-8 px-2.5 sm:px-3 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#0059bb]/50 hover:text-[#0059bb] dark:hover:text-sky-400 flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs active:scale-95"
              title="Đổi bài ngẫu nhiên"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${shuffleIconColorClass} ${
                  isShuffling ? "animate-spin" : ""
                }`}
              />
              <span className="hidden sm:inline">{shuffleLabel}</span>
            </button>
          )}

          {totalPages > 1 && (
            <>
              <span className="text-xs font-mono font-semibold text-slate-400 dark:text-slate-500 mx-0.5 tabular-nums">
                {Math.min(currentPage + 1, totalPages)}/{totalPages}
              </span>

              <button
                type="button"
                onClick={() => scrollToDirection("left")}
                disabled={!canScrollLeft}
                aria-label={`Lướt trái ${ariaLabelPrefix}`}
                className="w-8 h-8 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 lg:hover:text-[#0059bb] dark:lg:hover:text-sky-400 lg:hover:border-[#0059bb]/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
              </button>

              <button
                type="button"
                onClick={() => scrollToDirection("right")}
                disabled={!canScrollRight}
                aria-label={`Lướt phải ${ariaLabelPrefix}`}
                className="w-8 h-8 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 lg:hover:text-[#0059bb] dark:lg:hover:text-sky-400 lg:hover:border-[#0059bb]/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95"
              >
                <ChevronRight className="w-4 h-4 stroke-[2.2]" />
              </button>
            </>
          )}
        </div>
      </div>

      {isShuffling ? (
        <div className={EDITORIAL_GRID_5_CLASS}>
          {Array.from({ length: EDITORIAL_PAGE_SIZE }, (_, i) => (
            <EditorialTileSkeleton
              key={i}
              includeActionsRow={includeActionsRowSkeleton}
              className={i > 0 ? "hidden sm:flex" : ""}
            />
          ))}
        </div>
      ) : (
        <div className="relative">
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
                {pageItems.map((item, itemIdx) => (
                  <div
                    key={`${String(item.id ?? itemIdx)}_${itemIdx}`}
                    data-carousel-item="true"
                    className="w-full min-w-full shrink-0 snap-start sm:w-auto sm:min-w-0 sm:shrink"
                  >
                    {renderItem(item)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
