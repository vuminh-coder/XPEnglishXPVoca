// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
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

describe("Clean Curated Video Catalog (Data + UI Separation)", () => {
  beforeEach(() => {
    useVideoCatalogStore.getState().invalidateCache("all");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ success: false }), { status: 500 }))
    );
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

  it("renders unique cards without duplicates in Dictation mode and hides Shadowing-only clips", () => {
    const { container } = render(<VideoCatalogBrowseView practiceMode="dictation" />);

    expect(screen.getByText(/500 Days of Summer/i)).toBeInTheDocument();
    expect(screen.getAllByText("Đọc hiểu AI").length).toBeGreaterThan(0);
    expect(screen.queryAllByText("Học Ngay")).toHaveLength(0);
    expect(screen.queryByText(/Thêm Video YouTube/i)).toBeNull();
    expect(screen.queryByText(/Đề xuất video/i)).toBeNull();
    expect(screen.queryByLabelText(/Làm mới danh sách video/i)).toBeNull();
    expect(
      screen.getByPlaceholderText(/Tìm video theo chủ đề, phim, diễn giả/i)
    ).toBeInTheDocument();
    const b2Btn = screen.getByRole("button", { name: "B2" });
    expect(b2Btn).toBeInTheDocument();

    // Must not nest interactive links/buttons
    expect(container.querySelectorAll("a button, button a").length).toBe(0);

    // Every rendered article card must represent a unique lesson (no cross-section duplication)
    const headings = Array.from(container.querySelectorAll("article h3")).map((h) =>
      h.textContent?.trim()
    );
    expect(headings.length).toBe(getCuratedLessonsForMode("dictation").length);
    expect(new Set(headings).size).toBe(headings.length);

    // Shadowing-only clip must not pollute Dictation list
    expect(screen.queryByText(/Anton Ego/i)).toBeNull();

    // Conditional reset control only appears when filters are active, and restores all clips
    expect(screen.queryByRole("button", { name: /Đặt lại/i })).toBeNull();
    fireEvent.click(b2Btn);
    const resetBtn = screen.getByRole("button", { name: /Đặt lại/i });
    expect(resetBtn).toBeInTheDocument();
    fireEvent.click(resetBtn);
    expect(container.querySelectorAll("article h3").length).toBe(
      getCuratedLessonsForMode("dictation").length
    );
  });

  it("prioritizes Cinema Shorts first in Shadowing mode and exposes Shadowing-only clips", () => {
    const { container } = render(<VideoCatalogBrowseView practiceMode="shadowing" />);

    const sectionTitles = Array.from(container.querySelectorAll("section h2")).map((h) =>
      h.textContent?.trim()
    );
    expect(sectionTitles[0]).toBe("Điện ảnh & Sitcom");

    const headings = Array.from(container.querySelectorAll("article h3")).map((h) =>
      h.textContent?.trim()
    );
    expect(new Set(headings).size).toBe(headings.length);
    expect(screen.getByText(/Steve Jobs/i)).toBeInTheDocument();
  });

  it("shows thumbnail shimmer before image load and reveals image smoothly on load", () => {
    const { container } = render(<VideoCatalogBrowseView practiceMode="dictation" />);
    const firstImg = container.querySelector("article img") as HTMLImageElement | null;
    expect(firstImg).not.toBeNull();
    expect(firstImg!.className).toContain("opacity-0");

    fireEvent.load(firstImg!);
    expect(firstImg!.className).toContain("opacity-100");
  });

  it("renders matching underline tabs and max-w-[1440px] skeletons for both Dictation & Shadowing", () => {
    render(<StudyMediaHubTabs branch="dictation" activeMode="video" />);
    expect(screen.getByRole("link", { name: /Kho Video Tuyển Chọn/i })).toHaveAttribute(
      "aria-current",
      "page"
    );

    const { container: dictSk } = render(<VideoListingSkeleton />);
    const { container: shadSk } = render(<ShadowingVideoListingSkeleton />);
    expect(dictSk.querySelector(".max-w-\\[1440px\\]")).not.toBeNull();
    expect(shadSk.querySelector(".max-w-\\[1440px\\]")).not.toBeNull();
  });
});
