// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, fireEvent, cleanup, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const motionPrefs = { reduced: false };

import {
  SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS,
  SMOOTH_CAROUSEL_NAV_BTN_CLASS,
  SMOOTH_CAROUSEL_SLIDE_CLASS,
  SMOOTH_CAROUSEL_TRACK_CLASS,
  useSmoothHorizontalCarousel,
} from "@/shared/hooks/useSmoothHorizontalCarousel";
import { ThemeCardItem } from "@/features/vocabulary";
import { LessonCoverImage } from "@/shared/components/feedback/LessonCoverImage";

function Harness({
  itemsCount = 15,
  totalCount = 30,
  onTriggerLoadMore,
}: {
  itemsCount?: number;
  totalCount?: number;
  onTriggerLoadMore?: () => void;
}) {
  const pagesCount = Math.ceil(itemsCount / 5);
  const desktopTotalPages = Math.ceil(totalCount / 5);
  const {
    scrollRef,
    currentPage,
    totalPages,
    canScrollLeft,
    canScrollRight,
    scrollToDirection,
    handleScroll,
    handleKeyDown,
  } = useSmoothHorizontalCarousel({
    itemsCount,
    totalCount,
    pagesCount,
    desktopTotalPages,
    hasMore: itemsCount < totalCount,
    pageSize: 5,
    onTriggerLoadMore,
  });

  return (
    <div
      data-testid="carousel-wrapper"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <span data-testid="page-indicator">
        {currentPage + 1}/{totalPages}
      </span>
      <button
        type="button"
        onClick={() => scrollToDirection("left")}
        disabled={!canScrollLeft}
        className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
      >
        Prev
      </button>
      <button
        type="button"
        onClick={() => scrollToDirection("right")}
        disabled={!canScrollRight}
        className={SMOOTH_CAROUSEL_NAV_BTN_CLASS}
      >
        Next
      </button>
      <div
        ref={scrollRef}
        data-testid="carousel-track"
        onScroll={handleScroll}
        className={SMOOTH_CAROUSEL_TRACK_CLASS}
      >
        {Array.from({ length: pagesCount }, (_, idx) => (
          <div key={idx} className={SMOOTH_CAROUSEL_SLIDE_CLASS}>
            <div data-carousel-item="true" className={SMOOTH_CAROUSEL_CARD_WRAPPER_CLASS}>
              Slide {idx + 1}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

describe("useSmoothHorizontalCarousel & 60fps Card Media Optimizations", () => {
  let rafQueue: Array<{ id: number; cb: FrameRequestCallback }>;
  let nextRafId: number;
  let origRaf: typeof window.requestAnimationFrame;
  let origCancelRaf: typeof window.cancelAnimationFrame;

  beforeEach(() => {
    motionPrefs.reduced = false;
    rafQueue = [];
    nextRafId = 1;
    origRaf = window.requestAnimationFrame;
    origCancelRaf = window.cancelAnimationFrame;

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: vi.fn((query: string) => ({
        matches: query.includes("prefers-reduced-motion") ? motionPrefs.reduced : false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      })),
    });

    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn((cb: FrameRequestCallback) => {
        const id = nextRafId++;
        rafQueue.push({ id, cb });
        return id;
      })
    );
    vi.stubGlobal(
      "cancelAnimationFrame",
      vi.fn((id: number) => {
        rafQueue = rafQueue.filter((item) => item.id !== id);
      })
    );
    Object.defineProperty(window, "requestAnimationFrame", {
      writable: true,
      configurable: true,
      value: globalThis.requestAnimationFrame,
    });
    Object.defineProperty(window, "cancelAnimationFrame", {
      writable: true,
      configurable: true,
      value: globalThis.cancelAnimationFrame,
    });
  });

  afterEach(() => {
    cleanup();
    window.requestAnimationFrame = origRaf;
    window.cancelAnimationFrame = origCancelRaf;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function setupMockGeometry(track: HTMLElement) {
    Object.defineProperty(track, "clientWidth", { value: 1000, configurable: true });
    Object.defineProperty(track, "scrollWidth", { value: 3000, configurable: true });
    let scrollLeftVal = 0;
    Object.defineProperty(track, "scrollLeft", {
      get: () => scrollLeftVal,
      set: (v: number) => {
        scrollLeftVal = v;
      },
      configurable: true,
    });
    Array.from(track.children).forEach((child, idx) => {
      Object.defineProperty(child, "offsetLeft", {
        value: idx * 1020,
        configurable: true,
      });
    });
  }

  function flushFramesAt(timestamps: number[]) {
    for (const ts of timestamps) {
      const current = [...rafQueue];
      rafQueue = [];
      for (const item of current) {
        item.cb(ts);
      }
    }
  }

  it("tweens horizontally with rAF cubic ease-out, disables CSS snap during animation, and supports rapid double-click retargeting", () => {
    const { getByTestId, getByRole } = render(<Harness />);
    const track = getByTestId("carousel-track");
    setupMockGeometry(track);

    // Flush initial matchMedia sync rAF
    act(() => {
      flushFramesAt([0]);
    });

    // Click Next once -> starts tween from 0 -> 1020, disables scrollSnapType mid-tween
    act(() => {
      fireEvent.click(getByRole("button", { name: "Next" }));
    });
    expect(getByTestId("page-indicator")).toHaveTextContent("2/6");
    expect(track.style.scrollSnapType).toBe("none");

    // Step halfway (~170ms): scrollLeft advances along cubic ease-out without hitting target yet
    act(() => {
      flushFramesAt([100, 270]);
    });
    const midScroll = track.scrollLeft;
    expect(midScroll).toBeGreaterThan(500);
    expect(midScroll).toBeLessThan(1020);
    expect(track.style.scrollSnapType).toBe("none");

    // Click Next AGAIN mid-tween -> retargets smoothly from midScroll -> 2000 (maxScrollLeft) without jumping back!
    act(() => {
      fireEvent.click(getByRole("button", { name: "Next" }));
    });
    expect(getByTestId("page-indicator")).toHaveTextContent("3/6");

    // Complete 2nd tween (+360ms): lands at 2000 and restores scrollSnapType
    act(() => {
      flushFramesAt([300, 680]);
    });
    expect(track.scrollLeft).toBe(2000);
    expect(track.style.scrollSnapType).toBe("");
  });

  it("cancels active rAF tween immediately if user interrupts with wheel or touch", () => {
    const { getByTestId, getByRole } = render(<Harness />);
    const track = getByTestId("carousel-track");
    setupMockGeometry(track);

    act(() => {
      flushFramesAt([0]);
      fireEvent.click(getByRole("button", { name: "Next" }));
      flushFramesAt([100, 220]);
    });
    const interruptedAt = track.scrollLeft;
    expect(interruptedAt).toBeGreaterThan(0);
    expect(track.style.scrollSnapType).toBe("none");

    act(() => {
      fireEvent.wheel(track, { deltaX: 40 });
    });
    expect(track.style.scrollSnapType).toBe("");

    // Even if more time passes, tween does not overwrite user's scrollLeft
    act(() => {
      flushFramesAt([600]);
    });
    expect(track.scrollLeft).toBe(interruptedAt);
  });

  it("jumps immediately without tweening when prefers-reduced-motion is active & supports Arrow keys", () => {
    motionPrefs.reduced = true;
    const { getByTestId } = render(<Harness />);
    const track = getByTestId("carousel-track");
    const wrapper = getByTestId("carousel-wrapper");
    setupMockGeometry(track);

    const scrollToSpy = vi.fn();
    track.scrollTo = scrollToSpy;

    act(() => {
      flushFramesAt([0]);
      fireEvent.keyDown(wrapper, { key: "ArrowRight" });
    });

    expect(getByTestId("page-indicator")).toHaveTextContent("2/6");
    expect(track.scrollLeft).toBe(1020);
    expect(track.style.scrollSnapType).toBe("");
    expect(scrollToSpy).toHaveBeenCalledWith({ left: 1020, behavior: "auto" });
  });

  it("uses compositor-only classes, overscroll-x-contain, horizontal ring gutter, async image decoding, and drops scroll-smooth conflicts", () => {
    expect(SMOOTH_CAROUSEL_TRACK_CLASS).toContain("overscroll-x-contain");
    expect(SMOOTH_CAROUSEL_TRACK_CLASS).toContain("px-2");
    expect(SMOOTH_CAROUSEL_TRACK_CLASS).toContain("-mx-2");
    expect(SMOOTH_CAROUSEL_TRACK_CLASS).toContain("scroll-px-2");
    expect(SMOOTH_CAROUSEL_TRACK_CLASS).not.toContain("scroll-smooth");

    const { container: vocabContainer } = render(
      <ThemeCardItem
        theme={{
          id: "t_basic_greetings",
          name: "Chào hỏi",
          nameEn: "Greetings",
          totalVocabs: 20,
          difficulty: 1,
        }}
      />
    );
    const vocabImg = vocabContainer.querySelector("img");
    if (vocabImg) {
      expect(vocabImg.getAttribute("decoding")).toBe("async");
      expect(vocabImg.getAttribute("loading")).toBeNull();
    }

    const { container: coverContainer } = render(
      <LessonCoverImage
        lesson={{ id: "listen_001", title: "Coffee Routine", category: "Daily" }}
        showBadge={false}
      />
    );
    const coverImg = coverContainer.querySelector("img");
    if (coverImg) {
      expect(coverImg.getAttribute("decoding")).toBe("async");
      expect(coverImg.className).not.toContain("duration-700");
      expect(coverImg.className).not.toContain("transition-all");
    }
  });
});
