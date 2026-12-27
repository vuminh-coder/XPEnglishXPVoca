"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  RefreshCw,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS,
  SMOOTH_CAROUSEL_NAV_BTN_CLASS,
  SMOOTH_CAROUSEL_SLIDE_CLASS,
  SMOOTH_CAROUSEL_TRACK_CLASS,
  useSmoothHorizontalCarousel,
} from "@/shared/hooks/useSmoothHorizontalCarousel";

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
    <div className={`flex flex-col select-none ${className}`}>
      <ShimmerBox className="w-full aspect-[16/10] rounded-xl" />
      <div className="pt-2.5 space-y-2">
        <ShimmerBox className="h-3 w-28 rounded-full" />
        <div className="space-y-1.5">
          <ShimmerBox className="h-3.5 w-full rounded-md" />
          <ShimmerBox className="h-3.5 w-4/5 rounded-md opacity-75" />
        </div>
        <ShimmerBox className="h-3 w-20 rounded-full opacity-75" />
        {includeActionsRow && (
          <div className="pt-0.5 flex items-center justify-between gap-2">
            <ShimmerBox className="h-3 w-16 rounded-full opacity-75" />
            <ShimmerBox className="h-3 w-14 rounded-full bg-brand/20" />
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
  titleClassName?: string;
  countLabel: string;
  isSelected?: boolean;
  isCompleted?: boolean;
  completedText?: string;
  inProgressText?: string | null;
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
  titleClassName = "",
  countLabel,
  isSelected = false,
  isCompleted = false,
  completedText = "Đã học",
  inProgressText = null,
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
        className={`relative w-full aspect-[16/10] rounded-xl overflow-hidden shrink-0 bg-surface-hover transition-all duration-300 ${
          isSelected
            ? "ring-2 ring-[var(--color-primary-ring)]"
            : "ring-1 ring-[var(--xp-border)] lg:group-hover:ring-[var(--color-primary-ring)]/55"
        }`}
      >
        {media}
      </div>

      {/* 2. OPEN EDITORIAL METADATA & TITLE DIRECTLY ON CANVAS */}
      <div className="pt-2.5 flex-1 flex flex-col justify-between gap-1.5 min-w-0">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[0.71875rem] sm:text-xs text-sub font-medium min-w-0">
            <span className="font-mono font-bold text-brand-text shrink-0">
              {levelLabel}
            </span>
            <span className="text-muted-theme/50">·</span>
            <span className="truncate">{categoryLabel}</span>
            {durationLabel && (
              <>
                <span className="text-muted-theme/50">·</span>
                <span className="font-mono tabular-nums shrink-0">{durationLabel}</span>
              </>
            )}
            {isSelected ? (
              <span className="ml-auto inline-flex items-center gap-0.5 text-brand-text font-bold shrink-0">
                <Play className="w-2.5 h-2.5 fill-current" />
                <span className="hidden sm:inline">Đang chọn</span>
              </span>
            ) : isCompleted ? (
              <span
                className="ml-auto inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold shrink-0"
                title="Đã hoàn thành"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">{completedText}</span>
              </span>
            ) : (
              inProgressText && (
                <span
                  className="ml-auto inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold shrink-0 tabular-nums"
                  title={`Đang học · ${inProgressText}`}
                >
                  <span className="hidden sm:inline">Đang học · {inProgressText}</span>
                  <span className="sm:hidden">{inProgressText}</span>
                </span>
              )
            )}
          </div>

          <HeadingTag
            className={`text-[0.84375rem] sm:text-sm font-bold font-sans line-clamp-2 leading-snug transition-colors ${
              isSelected
                ? "text-brand-text"
                : "text-main lg:group-hover:text-brand-text"
            } ${titleClassName}`}
            title={title}
          >
            {title}
          </HeadingTag>
        </div>

        <div className="text-[0.71875rem] sm:text-xs text-muted-theme font-medium tabular-nums">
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
          className="w-full flex-1 flex flex-col text-left cursor-pointer active:scale-[0.99] transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-primary-ring)] rounded-xl min-w-0"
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
      className={`group flex flex-col w-full h-full text-left bg-transparent border-0 rounded-xl cursor-pointer select-none active:scale-[0.99] transition-transform duration-150 ease-out focus-visible:outline-2 focus-visible:outline-[var(--color-primary-ring)] min-w-0 ${className}`}
    >
      {content}
    </button>
  );
}

export interface EditorialCarouselRowProps<T extends { id?: string | number }> {
  headerLeft: React.ReactNode;
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  renderPendingCard?: (index: number) => React.ReactNode;
  totalCount?: number;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  loadMoreError?: string;
  onTriggerLoadMore?: () => void;
  onRetryLoadMore?: () => void;
  onShuffle?: () => void;
  isShuffling?: boolean;
  shuffleLabel?: string;
  shuffleIconColorClass?: string;
  ariaLabelPrefix: string;
  includeActionsRowSkeleton?: boolean;
  padShortTail?: boolean;
  viewAllHref?: string;
  onViewAllClick?: () => void;
  sectionLayoutSlug?: string;
}

/**
 * Shared 5-column unboxed carousel row for Editorial & Study catalog listings.
 */
export function EditorialCarouselRow<T extends { id?: string | number }>({
  headerLeft,
  items,
  renderItem,
  renderPendingCard,
  totalCount,
  hasMore = false,
  isLoadingMore = false,
  loadMoreError,
  onTriggerLoadMore,
  onRetryLoadMore,
  onShuffle,
  isShuffling = false,
  shuffleLabel = "Đổi bài",
  shuffleIconColorClass = "text-brand-text",
  ariaLabelPrefix,
  includeActionsRowSkeleton = false,
  padShortTail = false,
  viewAllHref,
  onViewAllClick,
  sectionLayoutSlug,
}: EditorialCarouselRowProps<T>) {
  const expectedTotal = Math.max(totalCount ?? items.length, items.length);

  const pages = React.useMemo(
    () => chunkEditorialPages(items, EDITORIAL_PAGE_SIZE, padShortTail),
    [items, padShortTail]
  );

  const desktopTotalPages = Math.max(
    1,
    padShortTail ? pages.length : Math.ceil(expectedTotal / EDITORIAL_PAGE_SIZE)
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
    itemsCount: items.length,
    totalCount: expectedTotal,
    pagesCount: pages.length,
    desktopTotalPages,
    hasMore,
    pageSize: EDITORIAL_PAGE_SIZE,
    onTriggerLoadMore,
    enabled: expectedTotal > 0,
  });

  if (items.length === 0 && !isShuffling) return null;

  const pendingSlotsCount = hasMore
    ? Math.min(EDITORIAL_PAGE_SIZE, Math.max(1, expectedTotal - items.length))
    : 0;

  return (
    <div className="space-y-3.5 min-w-0">
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">{headerLeft}</div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(viewAllHref || onViewAllClick) && (
            <Link
              href={viewAllHref || "#"}
              onClick={(e) => {
                if (
                  onViewAllClick &&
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

          {onShuffle && (
            <button
              type="button"
              onClick={onShuffle}
              className="h-8 px-2.5 sm:px-3 rounded-full border border-theme bg-surface text-xs font-semibold text-sub hover:border-brand/50 hover:text-brand-text flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs active:scale-95"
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
              <span className="text-xs font-mono font-semibold text-muted-theme mx-0.5 tabular-nums">
                {Math.min(currentPage + 1, totalPages)}/{totalPages}
              </span>

              <button
                type="button"
                onClick={() => scrollToDirection("left")}
                disabled={!canScrollLeft}
                aria-label={`Lướt trái ${ariaLabelPrefix}`}
                className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
              </button>

              <button
                type="button"
                onClick={() => scrollToDirection("right")}
                disabled={!canScrollRight}
                aria-label={`Lướt phải ${ariaLabelPrefix}`}
                className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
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
        <div
          className="relative"
          data-section-layout={sectionLayoutSlug}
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
                {pageItems.map((item, itemIdx) => {
                  const globalIdx = pageIdx * EDITORIAL_PAGE_SIZE + itemIdx;
                  const isAppended =
                    Boolean(onTriggerLoadMore) && globalIdx >= newlyAppendedStartIndex;
                  return (
                    <div
                      key={`${String(item.id ?? itemIdx)}_${pageIdx}_${itemIdx}`}
                      data-carousel-item="true"
                      className={`${SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS}${
                        isAppended ? " animate-carousel-card-in" : ""
                      }`}
                      style={
                        isAppended
                          ? {
                              animationDelay: `${(itemIdx % EDITORIAL_PAGE_SIZE) * 30}ms`,
                            }
                          : undefined
                      }
                    >
                      {renderItem(item)}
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
                    {onRetryLoadMore && (
                      <button
                        type="button"
                        onClick={onRetryLoadMore}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand text-white text-xs font-bold hover:bg-brand-hover cursor-pointer shrink-0 self-start sm:self-auto transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Thử lại</span>
                      </button>
                    )}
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
                      {renderPendingCard ? (
                        renderPendingCard(idx)
                      ) : (
                        <EditorialTileSkeleton
                          includeActionsRow={includeActionsRowSkeleton}
                          className={isLoadingMore ? "opacity-100" : "opacity-80"}
                        />
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
