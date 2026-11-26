"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type React from "react";

export interface UseSmartHorizontalWordTrackOptions {
  /** Scrollable flex-nowrap track element (`overflow-x-auto`). */
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** Item wrapper refs matching each word token by index. */
  itemRefs: React.RefObject<ReadonlyArray<HTMLElement | null>>;
  /** Index of the active target word (`-1` when none). */
  activeIndex: number;
  /** Unique key representing the active sentence; changes trigger an instant reset to x=0. */
  resetKey: string | number;
  /** Non-sentence layout dependencies that alter pill widths (fontSizeLevel, sidebarCollapsed, etc.). */
  layoutDeps?: ReadonlyArray<unknown>;
  /** Fraction from the left edge where the active token is anchored (default 0.30 = 70% lookahead). */
  anchorRatio?: number;
  /** Safe-zone horizontal inset in px before snap-back activates (default 28px). */
  safeZonePadding?: number;
}

export interface ScrollActiveOptions {
  behavior?: ScrollBehavior;
  /** When true, only scrolls if the active word sits outside the comfortable visible safe-zone. */
  onlyIfOutOfSafeZone?: boolean;
}

export interface UseSmartHorizontalWordTrackResult {
  scrollActiveIntoView: (options?: ScrollActiveOptions) => void;
  resetScrollToStart: (behavior?: ScrollBehavior) => void;
  handleTrackScroll: () => void;
  edgeMaskStyle: React.CSSProperties;
  canScrollLeft: boolean;
  canScrollRight: boolean;
}

const EDGE_SCROLL_THRESHOLD = 4;

function prefersReducedMotionNow(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Computes masked horizontal edges & single-row smart lookahead scrolling
 * strictly scoped to `container.scrollTo({ left })` so `window.scrollY` stays at 0px.
 */
export function useSmartHorizontalWordTrack({
  containerRef,
  itemRefs,
  activeIndex,
  resetKey,
  layoutDeps = [],
  anchorRatio = 0.3,
  safeZonePadding = 28,
}: UseSmartHorizontalWordTrackOptions): UseSmartHorizontalWordTrackResult {
  const [scrollEdges, setScrollEdges] = useState({
    canScrollLeft: false,
    canScrollRight: false,
  });

  const rafIdRef = useRef<number | null>(null);
  const lastResetKeyRef = useRef<string | number>(resetKey);
  const activeIndexRef = useRef<number>(activeIndex);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const evaluateEdges = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const overflow = container.scrollWidth - container.clientWidth;
    const nextLeft = container.scrollLeft > EDGE_SCROLL_THRESHOLD;
    const nextRight =
      overflow > EDGE_SCROLL_THRESHOLD &&
      overflow - container.scrollLeft > EDGE_SCROLL_THRESHOLD;

    setScrollEdges((prev) =>
      prev.canScrollLeft === nextLeft && prev.canScrollRight === nextRight
        ? prev
        : { canScrollLeft: nextLeft, canScrollRight: nextRight }
    );
  }, [containerRef]);

  const computeTargetGeometry = useCallback(
    (index: number) => {
      const container = containerRef.current;
      const targetEl = index >= 0 ? itemRefs.current?.[index] : null;
      if (!container || !targetEl) return null;

      const containerRect = container.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const containerWidth = container.clientWidth || containerRect.width;
      const currentScrollLeft = container.scrollLeft;

      // Fallback to offsetLeft/offsetWidth when bounding rect has zero dimensions (e.g., unit tests).
      const useOffsetFallback = targetRect.width === 0 && targetEl.offsetWidth > 0;
      const wordLeft = useOffsetFallback
        ? targetEl.offsetLeft
        : targetRect.left - containerRect.left + currentScrollLeft;
      const wordWidth = useOffsetFallback ? targetEl.offsetWidth : targetRect.width;

      return {
        container,
        containerWidth,
        currentScrollLeft,
        wordLeft,
        wordWidth,
        maxScrollLeft: Math.max(0, container.scrollWidth - containerWidth),
      };
    },
    [containerRef, itemRefs]
  );

  const performScrollToIndex = useCallback(
    (index: number, options?: ScrollActiveOptions) => {
      const geom = computeTargetGeometry(index);
      if (!geom) return;

      const {
        container,
        containerWidth,
        currentScrollLeft,
        wordLeft,
        wordWidth,
        maxScrollLeft,
      } = geom;

      if (options?.onlyIfOutOfSafeZone) {
        if (containerWidth <= 0 || wordWidth <= 0 || maxScrollLeft <= 0) {
          return;
        }
        const effectivePad = Math.min(
          safeZonePadding,
          Math.max(4, (containerWidth - wordWidth) / 4)
        );
        const leftInset = currentScrollLeft > EDGE_SCROLL_THRESHOLD ? effectivePad : 4;
        const rightInset =
          maxScrollLeft - currentScrollLeft > EDGE_SCROLL_THRESHOLD ? effectivePad : 4;
        const wordRight = wordLeft + wordWidth;

        const isComfortablyVisible =
          wordLeft >= currentScrollLeft + leftInset &&
          wordRight <= currentScrollLeft + containerWidth - rightInset;

        if (isComfortablyVisible) {
          return;
        }
      }

      const resolvedAnchor =
        containerWidth > 0
          ? Math.min(containerWidth * anchorRatio, Math.max(0, containerWidth - wordWidth - 16))
          : 0;
      const clampedTarget = Math.max(
        0,
        Math.min(maxScrollLeft, wordLeft - Math.max(0, resolvedAnchor))
      );

      // Avoid canceling an ongoing smooth scroll or re-scrolling to virtually identical coordinates.
      if (maxScrollLeft > 0 && Math.abs(clampedTarget - currentScrollLeft) < 1.5) {
        return;
      }

      const resolvedBehavior: ScrollBehavior =
        options?.behavior ?? (prefersReducedMotionNow() ? "auto" : "smooth");

      container.scrollTo({
        left: clampedTarget,
        behavior: resolvedBehavior,
      });
    },
    [anchorRatio, computeTargetGeometry, safeZonePadding]
  );

  const scrollActiveIntoView = useCallback(
    (options?: ScrollActiveOptions) => {
      performScrollToIndex(activeIndexRef.current, options);
    },
    [performScrollToIndex]
  );

  const resetScrollToStart = useCallback(
    (behavior: ScrollBehavior = "auto") => {
      const container = containerRef.current;
      if (!container) return;
      container.scrollTo({ left: 0, behavior });
      evaluateEdges();
    },
    [containerRef, evaluateEdges]
  );

  // Unified coordinate orchestration: instant reset on sentence switch, smart lookahead on word step.
  useEffect(() => {
    const isSentenceSwitch = lastResetKeyRef.current !== resetKey;
    lastResetKeyRef.current = resetKey;

    if (isSentenceSwitch) {
      resetScrollToStart("auto");
    } else if (activeIndex >= 0) {
      performScrollToIndex(activeIndex);
    }

    evaluateEdges();

    if (rafIdRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    if (typeof requestAnimationFrame === "function") {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        if (!isSentenceSwitch && activeIndexRef.current >= 0) {
          performScrollToIndex(activeIndexRef.current);
        }
        evaluateEdges();
      });
    }

    return () => {
      if (rafIdRef.current !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [activeIndex, resetKey, resetScrollToStart, performScrollToIndex, evaluateEdges]);

  const layoutSignature = layoutDeps.map((dep) => String(dep ?? "")).join("|");

  // Re-evaluate edge mask & gently re-center when font size, sidebar state, or token list shifts.
  useEffect(() => {
    if (typeof requestAnimationFrame !== "function") {
      evaluateEdges();
      return;
    }
    const id = requestAnimationFrame(() => {
      if (activeIndexRef.current >= 0) {
        performScrollToIndex(activeIndexRef.current, {
          behavior: "auto",
          onlyIfOutOfSafeZone: true,
        });
      }
      evaluateEdges();
    });
    return () => cancelAnimationFrame(id);
  }, [layoutSignature, evaluateEdges, performScrollToIndex]);

  // Keep edge masks and safe-zone alignment accurate across viewport or sidebar resizes.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    let resizeRaf: number | null = null;
    const observer = new ResizeObserver(() => {
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        if (activeIndexRef.current >= 0) {
          performScrollToIndex(activeIndexRef.current, {
            behavior: "auto",
            onlyIfOutOfSafeZone: true,
          });
        }
        evaluateEdges();
      });
    });

    observer.observe(container);
    return () => {
      observer.disconnect();
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
    };
  }, [containerRef, evaluateEdges, performScrollToIndex]);

  // Translate vertical mouse-wheel scrolling into smooth horizontal scrolling only when track overflows.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (maxScrollLeft <= EDGE_SCROLL_THRESHOLD) return;

      // Let native horizontal gestures (trackpad/Shift+wheel producing deltaX) pass naturally.
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || e.deltaY === 0) return;

      const atLeft = container.scrollLeft <= 1;
      const atRight = container.scrollLeft >= maxScrollLeft - 1;
      if ((e.deltaY < 0 && atLeft) || (e.deltaY > 0 && atRight)) {
        return;
      }

      e.preventDefault();
      const nextLeft = Math.max(0, Math.min(maxScrollLeft, container.scrollLeft + e.deltaY));
      container.scrollLeft = nextLeft;
      evaluateEdges();
    };

    container.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleNativeWheel);
    };
  }, [containerRef, evaluateEdges]);

  const edgeMaskStyle = useMemo<React.CSSProperties>(() => {
    const { canScrollLeft, canScrollRight } = scrollEdges;
    let mask: string | undefined;

    if (canScrollLeft && canScrollRight) {
      mask = "linear-gradient(to right, transparent 0px, black 22px, black calc(100% - 22px), transparent 100%)";
    } else if (canScrollRight) {
      mask = "linear-gradient(to right, black 0px, black calc(100% - 24px), transparent 100%)";
    } else if (canScrollLeft) {
      mask = "linear-gradient(to right, transparent 0px, black 24px, black 100%)";
    }

    if (!mask) return {};
    return {
      maskImage: mask,
      WebkitMaskImage: mask,
    };
  }, [scrollEdges]);

  return {
    scrollActiveIntoView,
    resetScrollToStart,
    handleTrackScroll: evaluateEdges,
    edgeMaskStyle,
    canScrollLeft: scrollEdges.canScrollLeft,
    canScrollRight: scrollEdges.canScrollRight,
  };
}
