// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor, act, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    prefetch,
    ...rest
  }: {
    href: string | { pathname?: string };
    children: React.ReactNode;
    prefetch?: boolean;
    [key: string]: unknown;
  }) => {
    void prefetch;
    const resolved = typeof href === "string" ? href : href?.pathname || "/";
    return (
      <a href={resolved} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  },
}));

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: (_target, prop) => {
        const tag = typeof prop === "string" ? prop : "div";
        return ({
          children,
          initial: _i,
          animate: _a,
          exit: _e,
          transition: _t,
          layoutId: _l,
          whileHover: _wh,
          whileTap: _wt,
          ...rest
        }: Record<string, unknown> & { children?: React.ReactNode }) =>
          React.createElement(tag, rest, children);
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import {
  CURATED_VIDEO_CATEGORIES,
  CURATED_VIDEO_LESSONS,
  findVideoLessonByKey,
  getCuratedCategoriesForMode,
  getCuratedLessonsForMode,
} from "@/features/listening/data/curatedVideoCatalog";
import { VideoCatalogBrowseView } from "@/features/listening/components/VideoCatalogBrowseView";
import { StudyMediaHubTabs } from "@/features/listening/components/StudyMediaHubTabs";
import { VideoListingSkeleton } from "@/features/listening/components/LoadingSkeletons";
import { ShadowingVideoListingSkeleton } from "@/features/shadowing/components/LoadingSkeletons";
import { useVideoCatalogStore, buildLessonQueryKey } from "@/stores/videoCatalogStore";

function createMockCuratedFetch(options?: {
  failCategorySlug?: string;
  delayCategorySlug?: string;
  onSignalAbort?: () => void;
}) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), "http://localhost:3000");

    if (init?.signal) {
      if (init.signal.aborted) {
        const abortErr = new Error("Aborted");
        abortErr.name = "AbortError";
        throw abortErr;
      }
      init.signal.addEventListener("abort", () => {
        options?.onSignalAbort?.();
      });
    }

    if (url.pathname === "/api/video-catalog/categories") {
      const mode = (url.searchParams.get("mode") || "all") as "all" | "dictation" | "shadowing";
      const cats = getCuratedCategoriesForMode(mode).map((c) => ({
        ...c,
        lessonCount: c.lessonsCount,
      }));
      return new Response(JSON.stringify({ success: true, categories: cats }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url.pathname === "/api/video-catalog/lessons") {
      const category = url.searchParams.get("category") || "all";
      const tab = (url.searchParams.get("tab") || url.searchParams.get("mode") || "all") as
        | "all"
        | "dictation"
        | "shadowing";
      const level = url.searchParams.get("level") || "";
      const search = (url.searchParams.get("search") || "").trim().toLowerCase();
      const sort = url.searchParams.get("sort") || "popular";
      const page = parseInt(url.searchParams.get("page") || "1", 10) || 1;
      const limit = parseInt(url.searchParams.get("limit") || "15", 10) || 15;

      if (options?.failCategorySlug && category === options.failCategorySlug) {
        return new Response(JSON.stringify({ success: false, error: "Simulated section error" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (options?.delayCategorySlug && category === options.delayCategorySlug) {
        await new Promise((r) => setTimeout(r, 120));
        if (init?.signal?.aborted) {
          const abortErr = new Error("Aborted");
          abortErr.name = "AbortError";
          throw abortErr;
        }
      }

      let pool = [...getCuratedLessonsForMode(tab)];
      if (category !== "all") {
        pool = pool.filter((l) => l.categorySlug === category || l.categoryId === category);
      }
      if (level && level !== "Tất cả") {
        pool = pool.filter((l) => l.cefrLevel === level.toUpperCase());
      }
      if (search) {
        pool = pool.filter(
          (l) =>
            l.title.toLowerCase().includes(search) ||
            l.description.toLowerCase().includes(search) ||
            l.categoryName.toLowerCase().includes(search)
        );
      }
      if (sort === "shortest") {
        pool.sort((a, b) => a.durationSeconds - b.durationSeconds);
      } else if (sort === "title_asc") {
        pool.sort((a, b) => a.title.localeCompare(b.title));
      } else {
        pool.sort((a, b) => b.viewCount - a.viewCount);
      }

      const total = pool.length;
      const startIdx = (page - 1) * limit;
      const sliced = pool.slice(startIdx, startIdx + limit).map((l) => ({
        id: l.id,
        slug: l.slug,
        title: l.title,
        description: l.description,
        externalId: l.externalId,
        thumbnailUrl: l.thumbnailUrl,
        durationSeconds: l.durationSeconds,
        durationFormatted: l.durationFormatted,
        cefrLevel: l.cefrLevel,
        supportedTypes: l.supportedTypes,
        accent: l.accent,
        category: {
          id: l.categoryId,
          slug: l.categorySlug,
          name: l.categoryName,
        },
        totalSentences: l.segments.length,
        viewCount: l.viewCount,
      }));

      return new Response(
        JSON.stringify({
          success: true,
          lessons: sliced,
          total,
          hasMore: startIdx + sliced.length < total,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    return new Response(JSON.stringify({ success: false }), { status: 404 });
  });
}

describe("Clean Curated Video Catalog (Top-Down Sequential & 15+15 Horizontal Lazy Load)", () => {
  beforeEach(() => {
    useVideoCatalogStore.getState().invalidateCache("all");
    useVideoCatalogStore.getState().resetFilters();
    window.history.replaceState(null, "", "/study/listening-speaking/video");
    vi.stubGlobal("fetch", createMockCuratedFetch());
    if (typeof globalThis.ResizeObserver === "undefined") {
      globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("curated dataset has 5 clean categories and 40 unique verified <= 20m YouTube lessons", () => {
    expect(CURATED_VIDEO_CATEGORIES.map((c) => c.slug)).toEqual([
      "daily-conversations",
      "bbc-6-minute",
      "ted-ed",
      "career-tech",
      "cinema-shorts",
    ]);
    expect(CURATED_VIDEO_LESSONS).toHaveLength(40);

    const ids = new Set(CURATED_VIDEO_LESSONS.map((l) => l.id));
    const slugs = new Set(CURATED_VIDEO_LESSONS.map((l) => l.slug));
    const externalIds = new Set(CURATED_VIDEO_LESSONS.map((l) => l.externalId));

    expect(ids.size).toBe(40);
    expect(slugs.size).toBe(40);
    expect(externalIds.size).toBe(40);

    for (const lesson of CURATED_VIDEO_LESSONS) {
      expect(lesson.externalId).toMatch(/^[a-zA-Z0-9_-]{11}$/);
      expect(lesson.durationSeconds).toBeLessThanOrEqual(1200);
      expect(lesson.segments.length).toBeGreaterThan(0);
    }

    expect(findVideoLessonByKey("mov_rom_08")?.title).toContain("500 Days of Summer");
    expect(findVideoLessonByKey("steve-jobs-stanford-commencement")?.externalId).toBe(
      "UF8uR6Z6KLc"
    );
  });

  it("separates Dictation and Shadowing pools and keeps category counts consistent", () => {
    const dictLessons = getCuratedLessonsForMode("dictation");
    const shadLessons = getCuratedLessonsForMode("shadowing");

    expect(dictLessons.length).toBeGreaterThan(0);
    expect(shadLessons.length).toBeGreaterThan(0);

    expect(dictLessons.every((l) => l.supportedTypes === "DICTATION" || l.supportedTypes === "BOTH")).toBe(true);
    expect(shadLessons.every((l) => l.supportedTypes === "SHADOWING" || l.supportedTypes === "BOTH")).toBe(true);

    const dictCats = getCuratedCategoriesForMode("dictation");
    const shadCats = getCuratedCategoriesForMode("shadowing");
    expect(dictCats).toHaveLength(5);
    expect(shadCats).toHaveLength(5);

    expect(dictCats.reduce((acc, c) => acc + (c.lessonsCount || 0), 0)).toBe(dictLessons.length);
    expect(shadCats.reduce((acc, c) => acc + (c.lessonsCount || 0), 0)).toBe(shadLessons.length);

    expect(
      buildLessonQueryKey({
        selectedCategory: "all",
        selectedLevel: "Tất cả",
        searchQuery: "",
        sortBy: "popular",
      })
    ).toBe("all__Tất cả____popular");
    expect(
      buildLessonQueryKey({
        selectedCategory: "all",
        selectedLevel: "Tất cả",
        searchQuery: "",
        sortBy: "popular",
        mode: "shadowing",
      })
    ).toBe("all__Tất cả____popular__shadowing");
  });

  it("renders all 5 framed category headings immediately, then loads sequentially in Dictation mode", async () => {
    const { container } = render(<VideoCatalogBrowseView practiceMode="dictation" />);

    // Frame 0: All 5 bordered category headings visible immediately while inner cards shimmer
    const sectionTitles = Array.from(container.querySelectorAll("section[data-video-category] h2")).map(
      (h) => h.textContent?.trim()
    );
    expect(sectionTitles).toEqual([
      "Giao tiếp & Đời sống",
      "BBC 6 Minute English",
      "TED-Ed & Diễn thuyết",
      "Công việc & Học thuật",
      "Điện ảnh & Sitcom",
    ]);

    await waitFor(() => {
      expect(screen.getByText(/500 Days of Summer/i)).toBeInTheDocument();
      expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(0);
    });

    expect(screen.getAllByText("Đọc hiểu AI").length).toBeGreaterThan(0);
    expect(screen.queryAllByText("Học Ngay")).toHaveLength(0);
    expect(container.querySelectorAll("a button, button a").length).toBe(0);

    // Every rendered article card must represent a unique lesson (21 Dictation cards, max 8 per section)
    const headings = Array.from(container.querySelectorAll("article h3")).map((h) =>
      h.textContent?.trim()
    );
    expect(headings.length).toBe(getCuratedLessonsForMode("dictation").length);
    expect(new Set(headings).size).toBe(headings.length);
    expect(screen.queryByText(/Anton Ego/i)).toBeNull();
    // Dictation sections all have total <= 8 so "Xem tất cả" should stay hidden
    expect(screen.queryByText("Xem tất cả")).toBeNull();

    // Conditional reset control filters & restores cleanly
    expect(screen.queryByRole("button", { name: /Đặt lại/i })).toBeNull();
    const b2Btn = screen.getByRole("button", { name: "B2" });
    fireEvent.click(b2Btn);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Đặt lại/i })).toBeInTheDocument();
      expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(0);
    });

    fireEvent.click(screen.getByRole("button", { name: /Đặt lại/i }));
    await waitFor(() => {
      expect(container.querySelectorAll("article h3").length).toBe(
        getCuratedLessonsForMode("dictation").length
      );
    });
  });

  it("loads Shadowing top-down with 15 items in cinema-shorts, zero Xem tất cả, and lazy-loads item #16 on horizontal swipe", async () => {
    const calledUrls: string[] = [];
    const baseFetch = createMockCuratedFetch();
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        calledUrls.push(String(input));
        return baseFetch(input, init);
      })
    );

    const { container } = render(<VideoCatalogBrowseView practiceMode="shadowing" />);

    await waitFor(() => {
      expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(0);
      const cinemaSec = container.querySelector('section[data-video-category="cinema-shorts"]');
      expect(cinemaSec?.querySelectorAll("article").length).toBe(15);
    });

    const sectionTitles = Array.from(container.querySelectorAll("section[data-video-category] h2")).map(
      (h) => h.textContent?.trim()
    );
    expect(sectionTitles).toEqual([
      "Giao tiếp & Đời sống",
      "BBC 6 Minute English",
      "TED-Ed & Diễn thuyết",
      "Công việc & Học thuật",
      "Điện ảnh & Sitcom",
    ]);

    expect(screen.queryByText(/Xem tất cả/i)).toBeNull();
    expect(calledUrls.filter((u) => u.includes("page=2"))).toHaveLength(0);

    const cinemaSec = container.querySelector('section[data-video-category="cinema-shorts"]') as HTMLElement;
    expect(within(cinemaSec).getByText("1/4")).toBeInTheDocument();

    // Advance 1/4 -> 2/4 silently triggers page=2&limit=15 to prefetch item #16
    fireEvent.click(within(cinemaSec).getByRole("button", { name: "Lướt phải Điện ảnh & Sitcom" }));
    expect(within(cinemaSec).getByText("2/4")).toBeInTheDocument();

    await waitFor(() => {
      expect(cinemaSec.querySelectorAll("article").length).toBe(16);
    });
    expect(calledUrls.some((u) => u.includes("category=cinema-shorts") && u.includes("page=2"))).toBe(
      true
    );
  });

  it("isolates errors to the failing category so sibling categories still load top-down", async () => {
    vi.stubGlobal("fetch", createMockCuratedFetch({ failCategorySlug: "bbc-6-minute" }));

    const { container } = render(<VideoCatalogBrowseView practiceMode="dictation" />);

    await waitFor(() => {
      const bbcSec = container.querySelector('section[data-video-category="bbc-6-minute"]');
      expect(bbcSec?.querySelector('[role="alert"]')).not.toBeNull();
      // Upper section (daily-conversations) & lower sections (ted-ed..cinema-shorts) still render data
      const dailySec = container.querySelector('section[data-video-category="daily-conversations"]');
      const cinemaSec = container.querySelector('section[data-video-category="cinema-shorts"]');
      expect(dailySec?.querySelectorAll("article").length).toBe(6);
      expect(cinemaSec?.querySelectorAll("article").length).toBe(2);
    });
  });

  it("aborts in-flight sequential chain immediately when user changes filter or tab", async () => {
    const abortMock = vi.fn();
    vi.stubGlobal(
      "fetch",
      createMockCuratedFetch({ delayCategorySlug: "daily-conversations", onSignalAbort: abortMock })
    );

    render(<VideoCatalogBrowseView practiceMode="dictation" />);

    await act(async () => {
      await new Promise((r) => setTimeout(r, 25));
    });

    // Switch CEFR level mid-flight while daily-conversations is still delayed
    fireEvent.click(screen.getByRole("button", { name: "B2" }));

    expect(abortMock).toHaveBeenCalled();
  });

  it("renders 5 category headers & max-w-[1440px] skeletons for both Dictation & Shadowing", () => {
    render(<StudyMediaHubTabs branch="dictation" activeMode="video" />);
    expect(screen.getByRole("link", { name: /Kho Video Tuyển Chọn/i })).toHaveAttribute(
      "aria-current",
      "page"
    );

    const { container: dictSk } = render(<VideoListingSkeleton />);
    const { container: shadSk } = render(<ShadowingVideoListingSkeleton />);
    expect(dictSk.querySelector(".max-w-\\[1440px\\]")).not.toBeNull();
    expect(shadSk.querySelector(".max-w-\\[1440px\\]")).not.toBeNull();
    expect(dictSk.querySelectorAll("section[data-video-category]").length).toBe(5);
    expect(shadSk.querySelectorAll("section[data-video-category]").length).toBe(5);
  });
});
