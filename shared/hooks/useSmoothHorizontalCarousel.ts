"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type React from "react";

export const SMOOTH_CAROUSEL_TRACK_CLASS =
  "flex items-start sm:items-stretch gap-4 sm:gap-5 overflow-x-auto overscroll-x-contain touch-pan-y touch-pan-x no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-1 -my-1 px-2 -mx-2 scroll-px-2 snap-x snap-mandatory";

export const SMOOTH_CAROUSEL_SLIDE_CLASS =
  "contents sm:grid sm:w-full sm:min-w-full sm:shrink-0 sm:snap-start sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 sm:gap-4 xl:gap-5 sm:[contain:layout_style]";

export const SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS =
  "w-full min-w-full shrink-0 snap-start snap-always sm:w-auto sm:min-w-0 sm:shrink sm:[snap-stop:normal] [contain:layout_style]";

export const SMOOTH_CAROUSEL_NAV_BTN_CLASS =
  "w-8 h-8 rounded-full border border-theme bg-surface text-sub lg:hover:text-brand-text lg:hover:border-brand/50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-[transform,color,border-color,opacity] duration-150 ease-out cursor-pointer shadow-2xs active:scale-95";

const TWEEN_DURATION_MS = 340;
const EDGE_EPSILON_PX = 8;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function getTrackContentWidth(el: HTMLElement): number {
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return el.clientWidth;
  }
  const style = window.getComputedStyle(el);
  const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
  return Math.max(0, el.clientWidth - padX);
}

function isReducedMotionPreferred(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface UseSmoothHorizontalCarouselOptions {
  /** Number of items currently loaded in memory for this section. */
  itemsCount: number;
  /** Total known items for this section (used for accurate page badge & horizontal prefetch). */
  totalCount: number;
  /** Number of desktop slides built from currently loaded items. */
  pagesCount: number;
  /** Total desktop slides based on `totalCount`. */
  desktopTotalPages: number;
  /** Whether additional remote pages exist to prefetch horizontally. */
  hasMore?: boolean;
  /** Items per slide on desktop (defaults to 5). */
  pageSize?: number;
  /** Triggered when approaching or clicking into unloaded horizontal tail. */
  onTriggerLoadMore?: () => void;
  /** Optional override for whether the carousel is active (defaults to `totalCount > pageSize`). */
  enabled?: boolean;
  /** Resets horizontal position & page back to slide 0 when filter criteria change without unmounting. */
  resetKey?: string | number;
}

export interface UseSmoothHorizontalCarouselResult {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  currentPage: number;
  totalPages: number;
  canScrollLeft: boolean;
  canScrollRight: boolean;
  isMobileView: boolean;
  newlyAppendedStartIndex: number;
  scrollToDirection: (direction: "left" | "right") => void;
  handleScroll: () => void;
  handleKeyDown: (e: React.KeyboardEvent) => void;
}

/**
 * Shared 60fps interruptible rAF cubic ease-out horizontal carousel controller
 * used across `/vocabulary` and `/study/listening-speaking` (Audio + Video + Editorial).
 */
export function useSmoothHorizontalCarousel({
  itemsCount,
  totalCount,
  pagesCount,
  desktopTotalPages,
  hasMore = false,
  pageSize = 5,
  onTriggerLoadMore,
  enabled,
  resetKey,
}: UseSmoothHorizontalCarouselOptions): UseSmoothHorizontalCarouselResult {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const tweenRafIdRef = useRef<number | null>(null);
  const scrollRafIdRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  const programmaticTargetPageRef = useRef(0);
  const [initialMountedCount, setInitialMountedCount] = useState(itemsCount);

  const [currentPage, setCurrentPage] = useState(0);
  const prevResetKeyRef = useRef(resetKey);
  const currentPageRef = useRef(0);
  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);
  const [scrollEdges, setScrollEdges] = useState({ left: false, right: true });
  const [isMobileView, setIsMobileView] = useState(false);

  const expectedTotal = Math.max(totalCount, itemsCount);
  const isCarouselEnabled = enabled ?? expectedTotal > pageSize;
  const totalPages = isMobileView
    ? Math.max(1, expectedTotal)
    : Math.max(1, desktopTotalPages);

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

  const maybePrefetchNextBatch = useCallback(
    (nextIndex: number, mobile: boolean) => {
      if (!hasMore || !onTriggerLoadMore) return;
      if (mobile) {
        if (nextIndex >= Math.max(1, itemsCount - 5)) {
          onTriggerLoadMore();
        }
      } else {
        const triggerThreshold = Math.max(1, pagesCount - 2);
        if (nextIndex >= triggerThreshold) {
          onTriggerLoadMore();
        }
      }
    },
    [hasMore, itemsCount, pagesCount, onTriggerLoadMore]
  );

  const maybePrefetchRef = useRef(maybePrefetchNextBatch);
  useEffect(() => {
    maybePrefetchRef.current = maybePrefetchNextBatch;
  }, [maybePrefetchNextBatch]);

  const stopActiveTween = useCallback(() => {
    if (tweenRafIdRef.current !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(tweenRafIdRef.current);
      tweenRafIdRef.current = null;
    }
    isAnimatingRef.current = false;
    const el = scrollRef.current;
    if (el) {
      el.style.scrollSnapType = "";
    }
  }, []);

  const updateScrollBounds = useCallback(() => {
    const el = scrollRef.current;
    if (!el || isAnimatingRef.current) return;
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    const maxSteps = mobile ? Math.max(1, expectedTotal) : Math.max(1, desktopTotalPages);
    const { scrollLeft, scrollWidth, clientWidth } = el;

    if (clientWidth === 0 && scrollWidth === 0) {
      const pageNow = currentPageRef.current;
      const nextLeft = pageNow > 0;
      const nextRight = pageNow < maxSteps - 1 || hasMore;
      setScrollEdges((prev) =>
        prev.left === nextLeft && prev.right === nextRight
          ? prev
          : { left: nextLeft, right: nextRight }
      );
      return;
    }

    const nextLeft = scrollLeft > EDGE_EPSILON_PX;
    const nextRight = scrollLeft + clientWidth < scrollWidth - EDGE_EPSILON_PX || hasMore;
    setScrollEdges((prev) =>
      prev.left === nextLeft && prev.right === nextRight
        ? prev
        : { left: nextLeft, right: nextRight }
    );

    if (clientWidth > 0) {
      const gap = mobile ? 16 : 20;
      const contentWidth = getTrackContentWidth(el) || clientWidth;
      const page = Math.round(scrollLeft / (contentWidth + gap));
      const clamped = Math.max(0, Math.min(maxSteps - 1, page));
      setCurrentPage((prev) => (prev === clamped ? prev : clamped));
      if (scrollLeft > EDGE_EPSILON_PX) {
        const triggerIndex =
          !mobile && pagesCount <= 3 && scrollLeft >= contentWidth * 0.25
            ? Math.max(clamped, 1)
            : clamped;
        maybePrefetchRef.current(triggerIndex, mobile);
      }
    }
  }, [expectedTotal, desktopTotalPages, hasMore, pagesCount]);

  const updateScrollBoundsRef = useRef(updateScrollBounds);
  useEffect(() => {
    updateScrollBoundsRef.current = updateScrollBounds;
  }, [updateScrollBounds]);

  useEffect(() => {
    if (prevResetKeyRef.current === resetKey) return;
    prevResetKeyRef.current = resetKey;
    stopActiveTween();
    programmaticTargetPageRef.current = 0;
    setCurrentPage(0);
    setInitialMountedCount(itemsCount);
    const el = scrollRef.current;
    if (el) {
      el.scrollTo?.({ left: 0, behavior: "auto" });
      el.scrollLeft = 0;
    }
    updateScrollBoundsRef.current();
  }, [resetKey, itemsCount, stopActiveTween]);

  const handleScroll = useCallback(() => {
    if (isAnimatingRef.current) return;
    if (typeof window === "undefined" || typeof window.requestAnimationFrame !== "function") {
      updateScrollBoundsRef.current();
      return;
    }
    if (scrollRafIdRef.current !== null) return;
    scrollRafIdRef.current = window.requestAnimationFrame(() => {
      scrollRafIdRef.current = null;
      updateScrollBoundsRef.current();
    });
  }, []);

  useEffect(() => {
    if (!isCarouselEnabled) return;
    updateScrollBounds();
    window.addEventListener("resize", updateScrollBounds);
    return () => window.removeEventListener("resize", updateScrollBounds);
  }, [isCarouselEnabled, updateScrollBounds, itemsCount]);

  useEffect(() => {
    return () => {
      stopActiveTween();
      if (scrollRafIdRef.current !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(scrollRafIdRef.current);
        scrollRafIdRef.current = null;
      }
    };
  }, [stopActiveTween]);

  const scrollToDirection = useCallback(
    (direction: "left" | "right") => {
      const el = scrollRef.current;
      if (!el) return;
      const mobile = typeof window !== "undefined" && window.innerWidth < 640;
      const maxSteps = mobile
        ? Math.max(1, expectedTotal)
        : Math.max(1, desktopTotalPages);
      const gap = mobile ? 16 : 20;
      const basePage = isAnimatingRef.current
        ? programmaticTargetPageRef.current
        : currentPage;
      const targetPage = direction === "left" ? basePage - 1 : basePage + 1;
      const clamped = Math.max(0, Math.min(maxSteps - 1, targetPage));

      programmaticTargetPageRef.current = clamped;
      setCurrentPage(clamped);
      const nextLeftEdge = clamped > 0;
      const nextRightEdge = clamped < maxSteps - 1 || hasMore;
      setScrollEdges((prev) =>
        prev.left === nextLeftEdge && prev.right === nextRightEdge
          ? prev
          : { left: nextLeftEdge, right: nextRightEdge }
      );

      if (direction === "right") {
        maybePrefetchRef.current(clamped, mobile);
      }

      const contentWidth = getTrackContentWidth(el) || el.clientWidth;
      let rawTargetLeft = clamped * (contentWidth + gap);
      if (mobile) {
        const cardEls = el.querySelectorAll<HTMLElement>("[data-carousel-item='true']");
        const firstCard = cardEls[0];
        const cardEl = cardEls[clamped];
        if (cardEl && firstCard) {
          rawTargetLeft = Math.max(0, cardEl.offsetLeft - firstCard.offsetLeft);
        }
      } else {
        const firstSlide = el.children[0] as HTMLElement | undefined;
        const slideEl = el.children[clamped] as HTMLElement | undefined;
        if (slideEl && firstSlide) {
          rawTargetLeft = Math.max(0, slideEl.offsetLeft - firstSlide.offsetLeft);
        }
      }

      const maxScrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
      const targetLeft =
        clamped === maxSteps - 1 && !hasMore
          ? maxScrollLeft
          : Math.max(0, Math.min(rawTargetLeft, maxScrollLeft));

      stopActiveTween();

      if (
        isReducedMotionPreferred() ||
        maxScrollLeft === 0 ||
        typeof window === "undefined" ||
        typeof window.requestAnimationFrame !== "function"
      ) {
        el.scrollTo?.({ left: targetLeft, behavior: "auto" });
        el.scrollLeft = targetLeft;
        updateScrollBoundsRef.current();
        return;
      }

      const startLeft = el.scrollLeft;
      const delta = targetLeft - startLeft;
      if (Math.abs(delta) < 1) {
        updateScrollBoundsRef.current();
        return;
      }

      isAnimatingRef.current = true;
      el.style.scrollSnapType = "none";

      let startTime: number | null = null;
      const onUserInterrupt = () => {
        detachInterruptListeners();
        stopActiveTween();
      };
      const attachInterruptListeners = () => {
        el.addEventListener("wheel", onUserInterrupt, { passive: true });
        el.addEventListener("touchstart", onUserInterrupt, { passive: true });
        el.addEventListener("pointerdown", onUserInterrupt, { passive: true });
      };
      const detachInterruptListeners = () => {
        el.removeEventListener("wheel", onUserInterrupt);
        el.removeEventListener("touchstart", onUserInterrupt);
        el.removeEventListener("pointerdown", onUserInterrupt);
      };

      attachInterruptListeners();

      const step = (timestamp: number) => {
        if (!isAnimatingRef.current || !scrollRef.current) {
          detachInterruptListeners();
          return;
        }
        if (startTime === null) {
          startTime = timestamp;
        }
        const elapsed = timestamp - startTime;
        const progress = Math.min(1, elapsed / TWEEN_DURATION_MS);
        const eased = easeOutCubic(progress);
        scrollRef.current.scrollLeft = startLeft + delta * eased;

        if (progress < 1) {
          tweenRafIdRef.current = window.requestAnimationFrame(step);
        } else {
          tweenRafIdRef.current = null;
          detachInterruptListeners();
          scrollRef.current.scrollLeft = targetLeft;
          scrollRef.current.style.scrollSnapType = "";
          isAnimatingRef.current = false;
          updateScrollBoundsRef.current();
        }
      };

      tweenRafIdRef.current = window.requestAnimationFrame(step);
    },
    [currentPage, desktopTotalPages, expectedTotal, hasMore, stopActiveTween]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isCarouselEnabled || totalPages <= 1) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (e.key === "ArrowRight" && scrollEdges.right) {
        e.preventDefault();
        scrollToDirection("right");
      } else if (e.key === "ArrowLeft" && scrollEdges.left) {
        e.preventDefault();
        scrollToDirection("left");
      }
    },
    [isCarouselEnabled, totalPages, scrollEdges.left, scrollEdges.right, scrollToDirection]
  );

  return {
    scrollRef,
    currentPage,
    totalPages,
    canScrollLeft: scrollEdges.left,
    canScrollRight: scrollEdges.right,
    isMobileView,
    newlyAppendedStartIndex: initialMountedCount,
    scrollToDirection,
    handleScroll,
    handleKeyDown,
  };
}
