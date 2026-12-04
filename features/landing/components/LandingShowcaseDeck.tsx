"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Layers } from "lucide-react";
import { DEFAULT_THEME_ID, isValidThemeId, type ThemeId } from "@/stores/uiStore";

export interface ShowcasePageSlide {
  id: string;
  imageAlt: string;
}

export const POPULAR_PAGE_SLIDES: ShowcasePageSlide[] = [
  {
    id: "dashboard",
    imageAlt: "Ảnh chụp màn hình trang Dashboard XP English",
  },
  {
    id: "listening-video",
    imageAlt: "Ảnh chụp màn hình phòng luyện Nghe – Nói Video trên XP English",
  },
  {
    id: "reading",
    imageAlt: "Ảnh chụp màn hình Kho Bài Đọc Hiểu XP English",
  },
  {
    id: "analytics",
    imageAlt: "Ảnh chụp màn hình Thống Kê Học Tập XP English",
  },
  {
    id: "vocabulary",
    imageAlt: "Ảnh chụp màn hình Kho Từ Vựng Theo Chủ Đề XP English",
  },
  {
    id: "ai-conversation",
    imageAlt: "Ảnh chụp màn hình Hội Thoại AI 1-1 XP English",
  },
  {
    id: "exam-prep",
    imageAlt: "Ảnh chụp màn hình Phòng Thi Thử Đề Chuẩn XP English",
  },
];

export function getShowcasePreviewSrc(slideId: string, themeId: ThemeId): string {
  return `/images/landing/previews/${themeId}/${slideId}.webp`;
}

const TOSS_OUT_MS = 185;
const PULL_BACK_MS = 165;
const AUTO_CYCLE_MS = 5500;
const WHEEL_LOCK_MS = 340;
const SWIPE_DISTANCE_PX = 48;
const SWIPE_VELOCITY_PX = 260;

type DeckMotionState =
  | { cardIdx: number; kind: "tossOut"; direction: 1 | -1 }
  | { cardIdx: number; kind: "pullBack"; direction: -1 };

function subscribeToDocumentTheme(callback: () => void) {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme-id", "data-theme"],
  });
  return () => observer.disconnect();
}

function getActiveDocumentThemeId(): ThemeId {
  if (typeof document === "undefined") return DEFAULT_THEME_ID;
  const rawThemeId = document.documentElement.getAttribute("data-theme-id");
  if (isValidThemeId(rawThemeId)) {
    return rawThemeId;
  }
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "blue-dark"
    : DEFAULT_THEME_ID;
}

function getSlotVisuals(
  slot: number,
  motionStateForCard: DeckMotionState | null
) {
  if (motionStateForCard?.kind === "tossOut") {
    return {
      x: motionStateForCard.direction * 340,
      y: -10,
      scale: 0.94,
      rotate: motionStateForCard.direction * 5,
      opacity: 0.14,
    };
  }
  if (motionStateForCard?.kind === "pullBack") {
    return {
      x: -280,
      y: -12,
      scale: 0.94,
      rotate: -4,
      opacity: 0.8,
    };
  }
  if (slot === 0) {
    return { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 };
  }
  if (slot === 1) {
    return { x: 0, y: -11, scale: 0.96, rotate: 0, opacity: 1 };
  }
  if (slot === 2) {
    return { x: 0, y: -21, scale: 0.92, rotate: 0, opacity: 0.95 };
  }
  if (slot === 3) {
    return { x: 0, y: -30, scale: 0.88, rotate: 0, opacity: 0.86 };
  }
  return { x: 0, y: -36, scale: 0.84, rotate: 0, opacity: 0 };
}

export function LandingShowcaseDeck({
  slides = POPULAR_PAGE_SLIDES,
}: {
  slides?: ShowcasePageSlide[];
}) {
  const total = slides.length;
  const shouldReduceMotion = Boolean(useReducedMotion());
  const activeThemeId = useSyncExternalStore(
    subscribeToDocumentTheme,
    getActiveDocumentThemeId,
    () => DEFAULT_THEME_ID
  );

  const [queue, setQueue] = useState<number[]>(() =>
    Array.from({ length: total }, (_, i) => i)
  );
  const [motionState, setMotionState] = useState<DeckMotionState | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWheelAtRef = useRef<number>(0);
  const wasDraggedRef = useRef<boolean>(false);

  const clearPendingMotion = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingMotion();
  }, [clearPendingMotion]);

  const flushActiveTransition = useCallback(
    (activeMotion: DeckMotionState | null) => {
      if (!activeMotion) return;
      clearPendingMotion();
      setMotionState(null);
      if (activeMotion.kind === "tossOut") {
        setQueue((prev) => [...prev.slice(1), prev[0]]);
      } else {
        setQueue((prev) => [prev[prev.length - 1], ...prev.slice(0, -1)]);
      }
    },
    [clearPendingMotion]
  );

  /**
   * Đưa ảnh đầu tiên xuống cuối chồng thẻ: vung thoát hẳn qua biên rồi mới hạ zIndex thu về đáy.
   */
  const cycleFrontToBack = useCallback(
    (direction: 1 | -1 = 1) => {
      if (total <= 1) return;

      if (motionState) {
        flushActiveTransition(motionState);
        return;
      }

      if (shouldReduceMotion) {
        setQueue((prev) => [...prev.slice(1), prev[0]]);
        return;
      }

      const outgoingIdx = queue[0];
      setMotionState({ cardIdx: outgoingIdx, kind: "tossOut", direction });

      timerRef.current = setTimeout(() => {
        setMotionState(null);
        setQueue((prev) => [...prev.slice(1), prev[0]]);
        timerRef.current = null;
      }, TOSS_OUT_MS);
    },
    [total, motionState, flushActiveTransition, shouldReduceMotion, queue]
  );

  /**
   * Đưa ảnh cuối chồng thẻ lên đầu: kéo lách sang trái từ phía sau rồi đặt lên đỉnh.
   */
  const bringBackToFront = useCallback(() => {
    if (total <= 1) return;

    if (motionState) {
      flushActiveTransition(motionState);
      return;
    }

    if (shouldReduceMotion) {
      setQueue((prev) => [prev[prev.length - 1], ...prev.slice(0, -1)]);
      return;
    }

    const incomingIdx = queue[queue.length - 1];
    setMotionState({ cardIdx: incomingIdx, kind: "pullBack", direction: -1 });

    timerRef.current = setTimeout(() => {
      setMotionState(null);
      setQueue((prev) => [prev[prev.length - 1], ...prev.slice(0, -1)]);
      timerRef.current = null;
    }, PULL_BACK_MS);
  }, [total, motionState, flushActiveTransition, shouldReduceMotion, queue]);

  /**
   * Xoay vòng chồng thẻ để slide mục tiêu lên đầu mà không làm xáo trộn thứ tự tương đối.
   */
  const focusSlide = useCallback(
    (targetIdx: number) => {
      if (targetIdx < 0 || targetIdx >= total) return;
      clearPendingMotion();
      setMotionState(null);
      setQueue((prev) => {
        const pos = prev.indexOf(targetIdx);
        if (pos <= 0) return prev;
        return [...prev.slice(pos), ...prev.slice(0, pos)];
      });
    },
    [total, clearPendingMotion]
  );

  // Auto-cycle smoothly when idle
  useEffect(() => {
    if (shouldReduceMotion || isPaused || total <= 1) return;
    const timer = setInterval(() => {
      cycleFrontToBack(1);
    }, AUTO_CYCLE_MS);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, isPaused, total, cycleFrontToBack]);

  // Display index updates at frame 0 when transition starts so dot/counter stay crisp
  const effectiveQueue =
    motionState?.kind === "tossOut"
      ? [...queue.slice(1), queue[0]]
      : motionState?.kind === "pullBack"
        ? [queue[queue.length - 1], ...queue.slice(0, -1)]
        : queue;
  const activeSlideIdx = effectiveQueue[0];
  const activeSlide = slides[activeSlideIdx] ?? slides[0];

  const handleFrontDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsPaused(false);
    const shouldCycle =
      Math.abs(info.offset.x) > SWIPE_DISTANCE_PX ||
      Math.abs(info.velocity.x) > SWIPE_VELOCITY_PX;
    if (shouldCycle) {
      cycleFrontToBack(info.offset.x >= 0 ? 1 : -1);
    }
    setTimeout(() => {
      wasDraggedRef.current = false;
    }, 0);
  };

  const handleDeckWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const isHorizontalGesture =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 16;
    if (!isHorizontalGesture) return;

    e.preventDefault();
    const now = Date.now();
    if (now - lastWheelAtRef.current < WHEEL_LOCK_MS) return;
    lastWheelAtRef.current = now;
    setIsPaused(true);
    cycleFrontToBack(e.deltaX > 0 ? -1 : 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      cycleFrontToBack(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      bringBackToFront();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Ảnh chụp các trang phổ biến trên XP English"
      tabIndex={0}
      data-testid="landing-showcase-deck"
      data-active-page={activeSlide.id}
      data-preview-theme={activeThemeId}
      data-stack-order={effectiveQueue.map((i) => slides[i].id).join(",")}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onWheel={handleDeckWheel}
      onKeyDown={handleKeyDown}
      className="w-full max-w-[700px] lg:max-w-none mx-auto select-none space-y-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-3xl"
    >
      {/* Stacked Screenshot Cards Stage */}
      <div className="relative w-full pt-8 sm:pt-9 px-0.5 sm:px-2 overflow-x-clip">
        {/* Aspect spacer locking 0px CLS */}
        <div
          className="w-full rounded-2xl border-2 border-transparent overflow-hidden invisible pointer-events-none"
          aria-hidden="true"
        >
          <div className="aspect-[1440/912] w-full" />
        </div>

        {/* Stack Layers */}
        {slides.map((slide, idx) => {
          const queuePos = queue.indexOf(idx);
          const isTossingOut =
            motionState?.kind === "tossOut" && motionState.cardIdx === idx;
          const isPullingBack =
            motionState?.kind === "pullBack" && motionState.cardIdx === idx;

          const visualSlot = isTossingOut
            ? 0
            : motionState?.kind === "tossOut"
              ? Math.max(0, queuePos - 1)
              : queuePos;

          const isFrontCard = !isTossingOut && !isPullingBack && visualSlot === 0;
          const isVisibleLayer = visualSlot <= 3 || isTossingOut || isPullingBack;
          const cardMotion = isTossingOut || isPullingBack ? motionState : null;
          const target = getSlotVisuals(visualSlot, cardMotion);

          const zIndex = isTossingOut
            ? total + 4
            : isPullingBack
              ? 1
              : total - visualSlot;

          return (
            <motion.div
              key={slide.id}
              data-testid={`showcase-card-${slide.id}`}
              data-stack-slot={visualSlot}
              role={isFrontCard ? "button" : undefined}
              tabIndex={isFrontCard ? 0 : undefined}
              aria-label={
                isFrontCard
                  ? `${slide.imageAlt}. Kéo hoặc nhấn để chuyển xuống cuối chồng thẻ`
                  : undefined
              }
              aria-hidden={!isFrontCard}
              style={{
                zIndex,
                transformOrigin: "top center",
                pointerEvents: isFrontCard ? "auto" : "none",
              }}
              initial={false}
              animate={target}
              transition={
                isTossingOut || isPullingBack
                  ? { duration: 0.175, ease: [0.32, 0.72, 0, 1] }
                  : { type: "spring", stiffness: 320, damping: 28, mass: 0.85 }
              }
              drag={isFrontCard && !shouldReduceMotion ? "x" : false}
              dragConstraints={{ left: -180, right: 180 }}
              dragElastic={0.45}
              onDragStart={() => {
                setIsPaused(true);
                wasDraggedRef.current = false;
              }}
              onDrag={(_e, info) => {
                if (Math.abs(info.offset.x) > 8) {
                  wasDraggedRef.current = true;
                }
              }}
              onDragEnd={handleFrontDragEnd}
              whileDrag={{ scale: 0.985 }}
              onClick={() => {
                if (!isFrontCard || wasDraggedRef.current) return;
                cycleFrontToBack(1);
              }}
              onKeyDown={(e) => {
                if (!isFrontCard) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  cycleFrontToBack(1);
                }
              }}
              className={`absolute inset-x-0.5 sm:inset-x-2 top-8 sm:top-9 rounded-2xl overflow-hidden border-2 bg-canvas-subtle transition-shadow will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                isFrontCard
                  ? "showcase-deck-card-front shadow-[0_18px_40px_-14px_rgba(15,23,42,0.13)] dark:shadow-[0_22px_48px_-12px_rgba(0,0,0,0.55)] cursor-grab active:cursor-grabbing"
                  : isVisibleLayer
                    ? "showcase-deck-card-back shadow-[0_6px_18px_-8px_rgba(15,23,42,0.08)] dark:shadow-[0_10px_24px_-8px_rgba(0,0,0,0.4)]"
                    : "border-transparent shadow-none"
              }`}
            >
              {/* Pure Screenshot Viewport (Full-bleed inside thick mode-colored border) */}
              <div className="relative aspect-[1440/912] w-full bg-canvas-subtle">
                <Image
                  src={getShowcasePreviewSrc(slide.id, activeThemeId)}
                  alt={slide.imageAlt}
                  width={1440}
                  height={912}
                  unoptimized
                  priority={visualSlot <= 1}
                  loading="eager"
                  decoding="sync"
                  draggable={false}
                  className="block w-full h-full object-cover object-top select-none pointer-events-none"
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Minimal Centered Navigation Controls + Quiet Hint */}
      <div className="px-1 sm:px-2 flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap">
        <button
          type="button"
          onClick={bringBackToFront}
          aria-label="Ảnh trước đó"
          title="Ảnh trước đó"
          className="w-9 h-9 sm:w-8 sm:h-8 rounded-full border border-theme bg-surface hover:bg-surface-hover text-main inline-flex items-center justify-center transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1" aria-label="Chọn ảnh màn hình">
          {slides.map((slide, idx) => {
            const isActive = idx === activeSlideIdx;
            return (
              <button
                key={slide.id}
                type="button"
                aria-current={isActive ? "step" : undefined}
                aria-label={slide.imageAlt}
                onClick={() => focusSlide(idx)}
                className="min-w-[1.25rem] min-h-[2.25rem] sm:min-w-0 sm:min-h-0 flex items-center justify-center px-0.5 cursor-pointer"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${
                    isActive
                      ? "w-5 bg-brand"
                      : "w-1.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <span
          data-testid="landing-showcase-counter"
          className="text-xs font-sans font-semibold text-main tabular-nums inline-flex items-center gap-1"
        >
          <Layers className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
          {activeSlideIdx + 1}/{total}
        </span>

        <button
          type="button"
          onClick={() => cycleFrontToBack(1)}
          aria-label="Lướt ảnh tiếp theo"
          title="Lướt ảnh đầu xuống cuối"
          className="w-9 h-9 sm:w-8 sm:h-8 rounded-full border border-theme bg-surface hover:bg-surface-hover text-main inline-flex items-center justify-center transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <span className="hidden sm:inline text-xs font-medium text-muted-theme pl-1">
          Kéo hoặc bấm để lướt
        </span>
      </div>
    </div>
  );
}
