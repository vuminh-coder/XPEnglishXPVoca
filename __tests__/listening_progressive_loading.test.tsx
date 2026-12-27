// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, act, cleanup, fireEvent, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.hoisted(() => {
  const localMap = new Map<string, string>();
  const localStorageShim: Storage = {
    get length() {
      return localMap.size;
    },
    clear: () => localMap.clear(),
    getItem: (k: string) => localMap.get(k) ?? null,
    key: (i: number) => Array.from(localMap.keys())[i] ?? null,
    removeItem: (k: string) => {
      localMap.delete(k);
    },
    setItem: (k: string, v: string) => {
      localMap.set(k, String(v));
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    writable: true,
    configurable: true,
    value: localStorageShim,
  });
  if (typeof window !== "undefined") {
    Object.defineProperty(window, "localStorage", {
      writable: true,
      configurable: true,
      value: localStorageShim,
    });
  }
});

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

import { AudioCatalogBrowseView } from "@/features/listening/components/AudioCatalogBrowseView";
import { VideoCatalogBrowseView } from "@/features/listening/components/VideoCatalogBrowseView";
import { UnifiedListeningSpeakingHub } from "@/features/listening/components/UnifiedListeningSpeakingHub";
import {
  ListeningListingSkeleton,
  VideoListingSkeleton,
} from "@/features/listening/components/LoadingSkeletons";
import { AudioCatalogSectionsSkeleton } from "@/features/listening/components/skeletons";
import {
  ShadowingListingSkeleton,
  ShadowingVideoListingSkeleton,
} from "@/features/shadowing/components/LoadingSkeletons";
import {
  useAudioCatalogStore,
  buildAudioTopicPageCacheKey,
  buildAudioTopicsSummaryKey,
  AUDIO_CATALOG_CACHE_VERSION,
} from "@/stores/audioCatalogStore";
import {
  useVideoCatalogStore,
  buildCategoryLessonQueryKey,
  buildVideoCategoriesKey,
  VIDEO_CATALOG_CACHE_VERSION,
} from "@/stores/videoCatalogStore";
import { useUserStore } from "@/stores/userStore";
import { useListeningStore } from "@/stores/listeningStore";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { invalidateListeningLessonCaches } from "@/features/listening/utils/lessonCacheKey";
import { readSessionSwr } from "@/shared/lib/sessionSwrCache";
import { topDown } from "@/shared/lib/topDown";

describe("Listening & Video Staged Framed Skeleton & Top-Down Loading", () => {
  beforeEach(() => {
    useVideoCatalogStore.getState().invalidateCache("all");
    useAudioCatalogStore.getState().invalidateCache("all");
    useAudioCatalogStore.getState().resetFilters();
    try {
      window.history.replaceState({}, "", "/study/listening-speaking/audio");
    } catch {}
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

  const TOPICS_DICT = [
    { slug: "daily-life-conversations" as const, name: "Giao tiếp & Sinh hoạt Đời sống", orderIndex: 0, lessonsCount: 2 },
    { slug: "shopping-home-services" as const, name: "Mua sắm, Nhà ở & Dịch vụ", orderIndex: 1, lessonsCount: 2 },
    { slug: "travel-hospitality" as const, name: "Du lịch, Hàng không & Khách sạn", orderIndex: 2, lessonsCount: 2 },
    { slug: "toeic-logistics-supply-chain" as const, name: "TOEIC Kho vận & Chuỗi cung ứng", orderIndex: 3, lessonsCount: 2 },
    { slug: "workplace-hr-leadership" as const, name: "Công sở, Nhân sự & Điều hành", orderIndex: 4, lessonsCount: 2 },
    { slug: "finance-marketing-legal" as const, name: "Tài chính, Marketing & Pháp lý", orderIndex: 5, lessonsCount: 2 },
    { slug: "tech-ai-software" as const, name: "Công nghệ, AI & Kỹ thuật số", orderIndex: 6, lessonsCount: 2 },
    { slug: "health-energy-sustainability" as const, name: "Y khoa, Năng lượng & Bền vững", orderIndex: 7, lessonsCount: 2 },
  ];

  const TOPICS_SHAD = [
    { slug: "daily-life-conversations" as const, name: "Giao tiếp & Sinh hoạt Đời sống", orderIndex: 0, lessonsCount: 2 },
    { slug: "travel-hospitality" as const, name: "Du lịch, Hàng không & Khách sạn", orderIndex: 1, lessonsCount: 2 },
    { slug: "shopping-home-services" as const, name: "Mua sắm, Nhà ở & Dịch vụ", orderIndex: 2, lessonsCount: 2 },
    { slug: "workplace-hr-leadership" as const, name: "Công sở, Nhân sự & Điều hành", orderIndex: 3, lessonsCount: 2 },
    { slug: "tech-ai-software" as const, name: "Công nghệ, AI & Kỹ thuật số", orderIndex: 4, lessonsCount: 2 },
    { slug: "finance-marketing-legal" as const, name: "Tài chính, Marketing & Pháp lý", orderIndex: 5, lessonsCount: 2 },
    { slug: "health-energy-sustainability" as const, name: "Y khoa, Năng lượng & Bền vững", orderIndex: 6, lessonsCount: 2 },
    { slug: "toeic-logistics-supply-chain" as const, name: "TOEIC Kho vận & Chuỗi cung ứng", orderIndex: 7, lessonsCount: 2 },
  ];

  it("chains VideoCatalogBrowseView fetches strictly top-down (categories -> orderIndex categories sequentially) via afterAbove", async () => {
    let resolveCategories!: (value: Response) => void;
    const callOrder: string[] = [];

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/video-catalog/categories")) {
          callOrder.push("categories");
          return new Promise<Response>((resolve) => {
            resolveCategories = resolve;
          });
        }
        if (url.includes("/api/video-catalog/lessons")) {
          const parsed = new URL(url, "http://localhost");
          const catSlug = parsed.searchParams.get("category") || "all";
          callOrder.push(`lessons:${catSlug}`);
          return Promise.resolve(
            new Response(JSON.stringify({ success: true, lessons: [], total: 0 }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            })
          );
        }
        return Promise.resolve(
          new Response(JSON.stringify({ success: false }), { status: 404 })
        );
      })
    );

    render(<VideoCatalogBrowseView practiceMode="dictation" />);

    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });

    // Lessons fetch MUST NOT start until categories promise settles
    expect(callOrder).toEqual(["categories"]);

    await act(async () => {
      resolveCategories(
        new Response(
          JSON.stringify({ success: true, categories: [] }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );
      await Promise.resolve();
      await Promise.resolve();
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(callOrder).toEqual([
      "categories",
      "lessons:daily-conversations",
      "lessons:bbc-6-minute",
      "lessons:ted-ed",
      "lessons:career-tech",
      "lessons:cinema-shorts",
    ]);
  });

  it("enforces topDown render gate so lower video grid stays behind upper category loading", () => {
    const gateBothPending = topDown([true, false]);
    expect(gateBothPending(0)).toBe(false);
    expect(gateBothPending(1)).toBe(false);

    const gateCategoriesReady = topDown([false, true]);
    expect(gateCategoriesReady(0)).toBe(true);
    expect(gateCategoriesReady(1)).toBe(false);

    const gateAllReady = topDown([false, false]);
    expect(gateAllReady(0)).toBe(true);
    expect(gateAllReady(1)).toBe(true);
  });

  it("keeps UnifiedListeningSpeakingHub frame mounted while showing inner topic rows skeleton when audio topics load top-down", async () => {
    let resolveLessons!: (res: Response) => void;
    let firstTopicResolved = false;

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = typeof input === "string" ? input : input.toString();
        if (url.includes("/api/listening/categories")) {
          return Promise.resolve(
            new Response(
              JSON.stringify({
                success: true,
                topics: TOPICS_DICT,
                totalLessons: 16,
                completedCount: 0,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            )
          );
        }
        if (url.includes("/api/listening/lessons")) {
          const parsed = new URL(url, "http://localhost");
          const topic = parsed.searchParams.get("topic") || "all";
          if (topic === "daily-life-conversations" && !firstTopicResolved) {
            firstTopicResolved = true;
            return new Promise<Response>((resolve) => {
              resolveLessons = resolve;
            });
          }
          return Promise.resolve(
            new Response(
              JSON.stringify({
                success: true,
                lessons: [],
                data: [],
                total: 0,
                pagination: { total: 0, page: 1, limit: 15, totalPages: 0 },
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            )
          );
        }
        return Promise.resolve(
          new Response(JSON.stringify({ success: false }), { status: 404 })
        );
      })
    );

    const { container } = render(
      <UnifiedListeningSpeakingHub
        practiceMode="dictation"
        onPracticeModeChange={() => {}}
        lessonsList={[]}
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
        activeHubMode="audio"
        isLoadingCatalog={true}
      />
    );

    // Static title, mode switcher, search border, and topic headers mount immediately while topic rows show skeleton
    expect(screen.getByRole("heading", { name: "Luyện Nghe – Nói" })).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();

    // Resolve first and remaining topics -> inner skeleton disappears and real lesson renders
    await act(async () => {
      resolveLessons(
        new Response(
          JSON.stringify({
            success: true,
            lessons: [
              {
                id: "listen_a1_001",
                title: "Morning Coffee Routine",
                category: "daily_life",
                level: "A1",
                duration: "2:15",
                totalSentences: 1,
                sentences: [{ id: 1, text: "Good morning." }],
              },
            ],
            data: [
              {
                id: "listen_a1_001",
                title: "Morning Coffee Routine",
                category: "daily_life",
                level: "A1",
                duration: "2:15",
                totalSentences: 1,
                sentences: [{ id: 1, text: "Good morning." }],
              },
            ],
            total: 1,
            pagination: { total: 1, page: 1, limit: 15, totalPages: 1 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );
      await new Promise((r) => setTimeout(r, 40));
    });

    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
    expect(screen.getByText("Morning Coffee Routine")).toBeInTheDocument();
  });

  it("renders framed header, underline tabs, and CEFR borders immediately inside Listening & Shadowing skeletons", () => {
    const { container: listeningAudio, unmount: u1 } = render(
      <ListeningListingSkeleton />
    );
    expect(screen.getByText("Luyện Nghe – Nói")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Dictation/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByText("A1-A2")).toBeInTheDocument();
    expect(listeningAudio.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(2);
    u1();

    const { container: listeningVideo, unmount: u2 } = render(
      <VideoListingSkeleton />
    );
    expect(screen.getByText("Luyện Nghe – Nói")).toBeInTheDocument();
    expect(screen.getByText("B1")).toBeInTheDocument();
    expect(listeningVideo.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(2);
    u2();

    const { unmount: u3 } = render(<ShadowingListingSkeleton />);
    expect(screen.getByRole("tab", { name: /Shadowing/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    u3();

    const { unmount: u4 } = render(<ShadowingVideoListingSkeleton />);
    expect(screen.getByRole("tab", { name: /Shadowing/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    u4();
  });

  it("launches Audio topics in parallel via inOrder while keeping strict top-down reveal, shares cache across Dictation/Shadowing, and omits outer borders", async () => {
    const fetchCalls: string[] = [];
    let resolveFirstTopic!: (res: Response) => void;

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = typeof input === "string" ? input : input.toString();
        if (url.includes("/api/listening/categories")) {
          const parsed = new URL(url, "http://localhost");
          const m = parsed.searchParams.get("mode") || "dictation";
          fetchCalls.push(`categories:${m}`);
          const orderedTopics = (m === "shadowing" ? TOPICS_SHAD : TOPICS_DICT).map((t) => ({
            ...t,
            lessonsCount: 5,
          }));
          return Promise.resolve(
            new Response(
              JSON.stringify({
                success: true,
                topics: orderedTopics,
                totalLessons: 40,
                completedCount: 0,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            )
          );
        }
        if (url.includes("/api/listening/lessons")) {
          const parsed = new URL(url, "http://localhost");
          const topic = parsed.searchParams.get("topic") || "all";
          const tab = parsed.searchParams.get("tab") || "dictation";
          fetchCalls.push(`lessons:${tab}:${topic}`);
          if (topic === "daily-life-conversations" && tab === "dictation") {
            return new Promise<Response>((resolve) => {
              resolveFirstTopic = resolve;
            });
          }
          return Promise.resolve(
            new Response(
              JSON.stringify({
                success: true,
                lessons: [{ id: `aud_${topic}`, title: `Sample ${topic}`, level: "B1", duration: "01:30" }],
                data: [{ id: `aud_${topic}`, title: `Sample ${topic}`, level: "B1", duration: "01:30" }],
                total: 1,
                pagination: { total: 1, page: 1, limit: 15, totalPages: 1 },
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            )
          );
        }
        return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 404 }));
      })
    );

    const { container, rerender } = render(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );

    // Every unboxed Audio section must omit outer container box borders
    const sections = Array.from(container.querySelectorAll("section[data-audio-topic]"));
    expect(sections).toHaveLength(8);
    for (const sec of sections) {
      expect(sec.className).not.toMatch(/\bborder\b/);
    }

    await act(async () => {
      await new Promise((r) => setTimeout(r, 35));
    });

    // Categories + all 8 topics start concurrently, but topics 2..8 stay held behind daily-life-conversations via inOrder
    expect(fetchCalls).toEqual([
      "categories:dictation",
      ...TOPICS_DICT.map((t) => `lessons:dictation:${t.slug}`),
    ]);
    expect(screen.queryByText("Sample travel-hospitality")).toBeNull();

    await act(async () => {
      resolveFirstTopic(
        new Response(
          JSON.stringify({
            success: true,
            lessons: [{ id: "aud_daily", title: "Sample daily-life-conversations", level: "A1", duration: "01:10" }],
            data: [{ id: "aud_daily", title: "Sample daily-life-conversations", level: "A1", duration: "01:10" }],
            total: 1,
            pagination: { total: 1, page: 1, limit: 15, totalPages: 1 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(screen.getByText("Sample daily-life-conversations")).toBeInTheDocument();
    expect(screen.getByText("Sample travel-hospitality")).toBeInTheDocument();
    expect(screen.getByText("Sample tech-ai-software")).toBeInTheDocument();

    // Switching Dictation -> Shadowing uses separate `mode` cache key & reorders Shadowing topics;
    // returning Shadowing -> Dictation hits fresh cache with 0 extra requests.
    fetchCalls.length = 0;
    rerender(
      <AudioCatalogBrowseView
        practiceMode="shadowing"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });

    expect(fetchCalls.some((c) => c.startsWith("lessons:shadowing:"))).toBe(true);
    const reorderedSlugs = Array.from(
      container.querySelectorAll("section[data-audio-topic]")
    ).map((el) => el.getAttribute("data-audio-topic"));
    expect(reorderedSlugs).toEqual(TOPICS_SHAD.map((t) => t.slug));

    fetchCalls.length = 0;
    rerender(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(fetchCalls).toEqual([]);
  });

  it("isolates HTTP 500 errors per section with Retry, omits Xem tất cả, and lazy-loads +15 audio items ONLY on horizontal swipe", async () => {
    let travelFailOnce = true;
    let dailyPage2FailOnce = true;
    const calledUrls: string[] = [];

    const makeTopicBatch = (slug: string, start: number, count: number) =>
      Array.from({ length: count }, (_, idx) => ({
        id: `${slug}_${start + idx}`,
        title: `${slug} Item ${start + idx}`,
        level: "B1",
        duration: "01:40",
        totalSentences: 10,
      }));

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = typeof input === "string" ? input : input.toString();
        calledUrls.push(url);
        if (url.includes("/api/listening/categories")) {
          return Promise.resolve(
            new Response(
              JSON.stringify({
                success: true,
                topics: TOPICS_DICT.map((t) => ({
                  ...t,
                  lessonsCount:
                    t.slug === "daily-life-conversations"
                      ? 21
                      : t.slug === "travel-hospitality"
                        ? 9
                        : 2,
                })),
                totalLessons: 42,
                completedCount: 0,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            )
          );
        }
        if (url.includes("/api/listening/lessons")) {
          const parsed = new URL(url, "http://localhost");
          const topic = parsed.searchParams.get("topic") || "all";
          const page = parseInt(parsed.searchParams.get("page") || "1", 10) || 1;
          if (topic === "travel-hospitality" && travelFailOnce) {
            return Promise.resolve(
              new Response(JSON.stringify({ success: false, error: "DB boom" }), {
                status: 500,
                headers: { "Content-Type": "application/json" },
              })
            );
          }
          if (topic === "daily-life-conversations") {
            if (page === 2 && dailyPage2FailOnce) {
              return Promise.resolve(
                new Response(JSON.stringify({ success: false, error: "Page 2 fail" }), {
                  status: 500,
                  headers: { "Content-Type": "application/json" },
                })
              );
            }
            const items =
              page === 1
                ? makeTopicBatch("daily", 1, 15)
                : makeTopicBatch("daily", 16, 6);
            return Promise.resolve(
              new Response(
                JSON.stringify({
                  success: true,
                  lessons: items,
                  data: items,
                  total: 21,
                  hasMore: page === 1,
                  pagination: { total: 21, page, limit: 15, totalPages: 2, hasMore: page === 1 },
                }),
                { status: 200, headers: { "Content-Type": "application/json" } }
              )
            );
          }
          if (topic === "travel-hospitality") {
            return Promise.resolve(
              new Response(
                JSON.stringify({
                  success: true,
                  lessons: [{ id: "tr_1", title: "Hotel Check-in", level: "A2", duration: "01:40" }],
                  data: [{ id: "tr_1", title: "Hotel Check-in", level: "A2", duration: "01:40" }],
                  total: 9,
                  hasMore: false,
                  pagination: { total: 9, page: 1, limit: 15, totalPages: 1, hasMore: false },
                }),
                { status: 200, headers: { "Content-Type": "application/json" } }
              )
            );
          }
          return Promise.resolve(
            new Response(
              JSON.stringify({
                success: true,
                lessons: [{ id: `${topic}_1`, title: `${topic} Intro`, level: "B1", duration: "02:00" }],
                data: [{ id: `${topic}_1`, title: `${topic} Intro`, level: "B1", duration: "02:00" }],
                total: 2,
                hasMore: false,
                pagination: { total: 2, page: 1, limit: 15, totalPages: 1, hasMore: false },
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            )
          );
        }
        return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 404 }));
      })
    );

    const { container } = render(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );

    await act(async () => {
      await new Promise((r) => setTimeout(r, 90));
    });

    expect(screen.queryByText(/Xem tất cả/i)).toBeNull();
    expect(calledUrls.filter((u) => u.includes("page=2"))).toHaveLength(0);

    const dailySec = container.querySelector(
      'section[data-audio-topic="daily-life-conversations"]'
    ) as HTMLElement;
    const travelSec = container.querySelector(
      'section[data-audio-topic="travel-hospitality"]'
    ) as HTMLElement;
    const toeicSec = container.querySelector(
      'section[data-audio-topic="toeic-logistics-supply-chain"]'
    ) as HTMLElement;

    expect(within(dailySec).getByText("1/5")).toBeInTheDocument();
    expect(dailySec.querySelectorAll("button[type='button'] h3").length).toBe(15);
    expect(within(toeicSec).getByText("toeic-logistics-supply-chain Intro")).toBeInTheDocument();
    expect(within(travelSec).getByRole("alert")).toBeInTheDocument();

    // Retry travel section -> succeeds cleanly without "Xem tất cả"
    travelFailOnce = false;
    fireEvent.click(within(travelSec).getByRole("button", { name: /Thử lại/i }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 60));
    });
    expect(within(travelSec).queryByRole("alert")).toBeNull();
    expect(within(travelSec).getByText("Hotel Check-in")).toBeInTheDocument();
    expect(within(travelSec).queryByText(/Xem tất cả/i)).toBeNull();

    // Click next arrow on daily-life-conversations -> triggers ONLY page=2 for daily-life-conversations
    fireEvent.click(
      within(dailySec).getByRole("button", {
        name: "Giao tiếp & Sinh hoạt Đời sống - trang sau",
      })
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 60));
    });

    expect(within(dailySec).getByText("2/5")).toBeInTheDocument();
    expect(within(dailySec).getByRole("alert")).toBeInTheDocument();
    // Existing 15 cards remain mounted while page=2 alert shows
    expect(dailySec.querySelectorAll("button[type='button'] h3").length).toBe(15);
    expect(
      calledUrls.filter((u) => u.includes("page=2") && !u.includes("daily-life-conversations"))
    ).toHaveLength(0);

    // Retry horizontal page=2 -> merges items 16..21 cleanly in place
    dailyPage2FailOnce = false;
    fireEvent.click(within(dailySec).getByRole("button", { name: /Thử lại/i }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 60));
    });
    expect(within(dailySec).queryByRole("alert")).toBeNull();
    expect(dailySec.querySelectorAll("button[type='button'] h3").length).toBe(21);
    expect(within(dailySec).getByText("daily Item 21")).toBeInTheDocument();
  });

  it("aborts in-flight Audio topic chain on CEFR filter switch and renders unboxed AudioCatalogSectionsSkeleton", async () => {
    const signals: AbortSignal[] = [];

    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input.toString();
        if (init?.signal) signals.push(init.signal);
        if (url.includes("/api/listening/categories")) {
          return Promise.resolve(
            new Response(
              JSON.stringify({
                success: true,
                topics: TOPICS_DICT.map((t) => ({ ...t, lessonsCount: 3 })),
                totalLessons: 24,
                completedCount: 0,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            )
          );
        }
        if (url.includes("/api/listening/lessons")) {
          const parsed = new URL(url, "http://localhost");
          const lvl = parsed.searchParams.get("level") || "Tất cả";
          if (lvl === "Tất cả") {
            // Keep initial request pending so switching level aborts it
            return new Promise<Response>(() => {});
          }
          return Promise.resolve(
            new Response(
              JSON.stringify({
                success: true,
                lessons: [{ id: "a1_filtered", title: "Basic A1 Filter Hit", level: "A1", duration: "01:00" }],
                data: [{ id: "a1_filtered", title: "Basic A1 Filter Hit", level: "A1", duration: "01:00" }],
                total: 1,
                pagination: { total: 1, page: 1, limit: 8, totalPages: 1 },
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            )
          );
        }
        return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 404 }));
      })
    );

    render(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );

    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });

    const firstBatchCount = signals.length;
    expect(firstBatchCount).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: "A1-A2" }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 60));
    });

    expect(signals.slice(0, firstBatchCount).some((s) => s.aborted)).toBe(true);
    expect(screen.getAllByText("Basic A1 Filter Hit").length).toBeGreaterThanOrEqual(1);

    // Unboxed skeleton export check
    const { container: skContainer, unmount: skUnmount } = render(
      <AudioCatalogSectionsSkeleton practiceMode="shadowing" />
    );
    const skSections = Array.from(skContainer.querySelectorAll("section[data-audio-topic]"));
    expect(skSections).toHaveLength(8);
    for (const sec of skSections) {
      expect(sec.className).not.toMatch(/\bborder\b/);
    }
    skUnmount();
  });

  it("remounts AudioCatalogBrowseView from fresh cache at 0ms with 0 skeletons and 0 API fetches", async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/listening/categories")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              topics: TOPICS_DICT,
              totalLessons: 16,
              completedCount: 0,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      if (url.includes("/api/listening/lessons")) {
        const parsed = new URL(url, "http://localhost");
        const topic = parsed.searchParams.get("topic") || "daily-life-conversations";
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              lessons: [
                {
                  id: `aud_${topic}_1`,
                  title: `Cached Audio ${topic}`,
                  level: "B1",
                  duration: "02:00",
                },
              ],
              data: [
                {
                  id: `aud_${topic}_1`,
                  title: `Cached Audio ${topic}`,
                  level: "B1",
                  duration: "02:00",
                },
              ],
              total: 1,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 404 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = render(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );

    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(screen.getByText("Cached Audio daily-life-conversations")).toBeInTheDocument();
    expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(9);

    first.unmount();
    fetchMock.mockClear();

    const second = render(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );

    // Frame 0 on return navigation: 0 skeletons, cached cards rendered immediately
    expect(second.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(screen.getByText("Cached Audio daily-life-conversations")).toBeInTheDocument();
    expect(screen.getByText("Cached Audio tech-ai-software")).toBeInTheDocument();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(fetchMock).toHaveBeenCalledTimes(0);

    // Also simulate F5 cold store reboot while sessionStorage still holds SWR snapshot
    second.unmount();
    useAudioCatalogStore.setState({
      hasSessionHydrated: false,
      hasClientHydrated: false,
      topicSummariesByMode: {},
      topicLessonsCache: {},
    });

    const third = render(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );
    expect(third.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(screen.getByText("Cached Audio daily-life-conversations")).toBeInTheDocument();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(fetchMock).toHaveBeenCalledTimes(0);
  });

  it("remounts VideoCatalogBrowseView & restores F5 sessionStorage cache at 0ms with 0 skeletons and 0 fetches", async () => {
    const slugs = [
      "daily-conversations",
      "bbc-6-minute",
      "ted-ed",
      "career-tech",
      "cinema-shorts",
    ];
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/video-catalog/categories")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              categories: slugs.map((slug, idx) => ({
                id: `cat_${slug}`,
                slug,
                name: `Category ${slug}`,
                description: null,
                icon: null,
                orderIndex: idx,
                lessonsCount: 1,
              })),
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      if (url.includes("/api/video-catalog/lessons")) {
        const parsed = new URL(url, "http://localhost");
        const cat = parsed.searchParams.get("category") || "daily-conversations";
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              lessons: [
                {
                  id: `vid_${cat}_1`,
                  slug: `${cat}-1`,
                  title: `Cached Video ${cat}`,
                  externalId: "UF8uR6Z6KLc",
                  thumbnailUrl: "https://i.ytimg.com/vi/UF8uR6Z6KLc/mqdefault.jpg",
                  durationSeconds: 120,
                  durationFormatted: "02:00",
                  cefrLevel: "B1",
                  totalSentences: 5,
                  viewCount: 100,
                },
              ],
              total: 1,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 404 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = render(<VideoCatalogBrowseView practiceMode="dictation" />);
    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(screen.getByText("Cached Video daily-conversations")).toBeInTheDocument();
    expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(6);

    first.unmount();
    fetchMock.mockClear();

    const second = render(<VideoCatalogBrowseView practiceMode="dictation" />);
    expect(second.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(screen.getByText("Cached Video daily-conversations")).toBeInTheDocument();
    expect(screen.getByText("Cached Video cinema-shorts")).toBeInTheDocument();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(fetchMock).toHaveBeenCalledTimes(0);

    // Simulate F5 cold store reset while sessionStorage retains cached pages
    second.unmount();
    useVideoCatalogStore.setState({
      hasSessionHydrated: false,
      categoriesByMode: {},
      categoryLessonsCache: {},
    });

    const third = render(<VideoCatalogBrowseView practiceMode="dictation" />);
    expect(third.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(screen.getByText("Cached Video cinema-shorts")).toBeInTheDocument();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(fetchMock).toHaveBeenCalledTimes(0);
  });

  it("keeps stale cached Audio items visible without skeleton flash and silently refreshes in background", async () => {
    const staleTs = Date.now() - 6 * 60 * 1000;
    const topics = TOPICS_DICT.map((t) => ({ ...t, lessonsCount: 1 }));

    const seedPages: Record<string, any> = {};
    for (const t of topics) {
      const key = buildAudioTopicPageCacheKey({
        topic: t.slug,
        tab: "dictation",
        level: "Tất cả",
        search: "",
        sort: "popular",
        limit: 15,
        page: 1,
      });
      seedPages[key] = {
        timestamp: staleTs,
        userId: null,
        data: {
          lessons: [
            {
              id: `stale_${t.slug}`,
              title: `Stale Lesson ${t.slug}`,
              level: "B1",
              duration: "01:30",
            },
          ],
          total: 1,
          hasMore: false,
        },
      };
    }

    const completedKey = buildAudioTopicPageCacheKey({
      topic: "completed",
      tab: "dictation",
      level: "Tất cả",
      search: "",
      sort: "popular",
      limit: 15,
      page: 1,
    });
    const dailyKey = buildAudioTopicPageCacheKey({
      topic: "daily-life-conversations",
      tab: "dictation",
      level: "Tất cả",
      search: "",
      sort: "popular",
      limit: 15,
      page: 1,
    });

    useAudioCatalogStore.setState({
      hasSessionHydrated: true,
      topicSummariesByMode: {
        [buildAudioTopicsSummaryKey("dictation")]: {
          timestamp: staleTs,
          userId: null,
          version: AUDIO_CATALOG_CACHE_VERSION,
          data: { topics, totalLessons: 8, completedCount: 0 },
        },
      },
      topicLessonsCache: {
        ...seedPages,
        [completedKey]: seedPages[dailyKey],
      },
    });

    // Verify completed/completion invalidation marks regular topics stale (ts=0) & drops __completed__
    useAudioCatalogStore.getState().markAudioCachesStale("stale_daily-life-conversations");
    expect(useAudioCatalogStore.getState().topicLessonsCache[completedKey]).toBeUndefined();
    expect(useAudioCatalogStore.getState().topicLessonsCache[dailyKey]?.timestamp).toBe(0);
    expect(useAudioCatalogStore.getState().topicLessonsCache[dailyKey]?.data.lessons[0]?.userStatus).toBe(
      "COMPLETED"
    );

    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/listening/categories")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({ success: true, topics, totalLessons: 8, completedCount: 0 }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      if (url.includes("/api/listening/lessons")) {
        const parsed = new URL(url, "http://localhost");
        const topic = parsed.searchParams.get("topic") || "daily-life-conversations";
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              lessons: [
                {
                  id: `fresh_${topic}`,
                  title: `Fresh Revalidated ${topic}`,
                  level: "B1",
                  duration: "01:45",
                },
              ],
              data: [
                {
                  id: `fresh_${topic}`,
                  title: `Fresh Revalidated ${topic}`,
                  level: "B1",
                  duration: "01:45",
                },
              ],
              total: 1,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 404 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const view = render(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );

    // Frame 0 renders stale items without flashing aria-busy skeletons
    expect(view.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(screen.getByText("Stale Lesson daily-life-conversations")).toBeInTheDocument();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 60));
    });

    expect(screen.getByText("Fresh Revalidated daily-life-conversations")).toBeInTheDocument();
    expect(screen.getByText("Fresh Revalidated tech-ai-software")).toBeInTheDocument();
    expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(9);

    // Also verify stale background error keeps old stale items rendered (never flips to error/skeleton)
    view.unmount();
    useAudioCatalogStore.getState().markAudioCachesStale();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 500 })))
    );

    const staleErrView = render(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={[]}
        listingSearch=""
        setListingSearch={() => {}}
      />
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(staleErrView.container.querySelector('[role="alert"]')).toBeNull();
    expect(staleErrView.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(screen.getByText("Fresh Revalidated daily-life-conversations")).toBeInTheDocument();

    // Hydration flag check
    useAudioCatalogStore.getState().markClientHydrated();
    expect(useAudioCatalogStore.getState().hasClientHydrated).toBe(true);
    useAudioCatalogStore.getState().invalidateCache("all");
    expect(useAudioCatalogStore.getState().hasClientHydrated).toBe(false);
  });

  it("enforces user/mode/filter/version cache keys, hides progress when auth uncertain, strips transcripts, and isolates completedLessonIdsByMode", async () => {
    const kGuestDict = buildAudioTopicPageCacheKey({
      topic: "daily-life-conversations",
      tab: "dictation",
      level: "B1-B2",
      search: "Airport",
      sort: "shortest",
    });
    const kUserShad = buildAudioTopicPageCacheKey({
      topic: "daily-life-conversations",
      tab: "shadowing",
      level: "B1-B2",
      search: "Airport",
      sort: "shortest",
      userId: "user_alpha",
    });
    expect(kGuestDict).toContain(AUDIO_CATALOG_CACHE_VERSION);
    expect(kGuestDict).toContain("guest");
    expect(kGuestDict).toContain("audio:dictation");
    expect(kUserShad).toContain("user_alpha");
    expect(kUserShad).toContain("audio:shadowing");
    expect(kGuestDict).not.toBe(kUserShad);

    const vKeyA = buildCategoryLessonQueryKey({
      selectedCategory: "bbc-6-minute",
      selectedLevel: "B1",
      searchQuery: "work",
      sortBy: "popular",
      mode: "dictation",
      userId: "user_alpha",
    });
    const vKeyGuest = buildCategoryLessonQueryKey({
      selectedCategory: "bbc-6-minute",
      selectedLevel: "B1",
      searchQuery: "work",
      sortBy: "popular",
      mode: "shadowing",
    });
    expect(vKeyA).toContain(VIDEO_CATALOG_CACHE_VERSION);
    expect(vKeyA).toContain("user_alpha");
    expect(vKeyA).toContain("video:dictation");
    expect(vKeyGuest).toContain("guest");
    expect(vKeyGuest).toContain("video:shadowing");
    expect(vKeyA).not.toBe(vKeyGuest);

    // Corrupted JSON in sessionStorage is ignored cleanly and cleared without crashing
    window.sessionStorage.setItem("xp_swr_audio_topic_pages_v1", "{corrupted_json");
    window.sessionStorage.setItem("xp_swr_video_category_pages_v1", "[1,2,3]");
    expect(readSessionSwr("xp_swr_audio_topic_pages_v1")).toBeNull();
    expect(window.sessionStorage.getItem("xp_swr_audio_topic_pages_v1")).toBeNull();
    expect(readSessionSwr("xp_swr_video_category_pages_v1")).toBeNull();

    // Heavy transcript / segments fields returned by API MUST be stripped from stored card caches
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/listening/categories")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              topics: TOPICS_DICT.map((t, i) => ({ ...t, lessonsCount: i === 0 ? 1 : 0 })),
              totalLessons: 1,
              completedCount: 4,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      if (url.includes("/api/listening/lessons")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              lessons: [
                {
                  id: "aud_secret_1",
                  title: "Secret Lesson",
                  level: "B1",
                  duration: "02:00",
                  userStatus: "COMPLETED",
                  transcript: [{ id: "t1", text: "Should never live in sessionStorage" }],
                  vocabList: [{ word: "secret" }],
                  grammarNotes: [{ title: "note" }],
                },
              ],
              total: 1,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      if (url.includes("/api/video-catalog/lessons")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              lessons: [
                {
                  id: "vid_secret_1",
                  slug: "vid-secret-1",
                  title: "Secret Video",
                  externalId: "UF8uR6Z6KLc",
                  thumbnailUrl: "https://i.ytimg.com/vi/UF8uR6Z6KLc/mqdefault.jpg",
                  durationSeconds: 120,
                  durationFormatted: "02:00",
                  cefrLevel: "B1",
                  userStatus: "COMPLETED",
                  segments: [{ text: "Must strip video segments" }],
                  quiz: { questions: [{ q: "hidden" }] },
                },
              ],
              total: 1,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 404 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    await useAudioCatalogStore.getState().fetchAudioTopicLessons({
      topic: "daily-life-conversations",
      tab: "dictation",
      userId: "user_alpha",
    });
    await useVideoCatalogStore.getState().fetchCategoryLessons({
      category: "daily-conversations",
      tab: "dictation",
      userId: "user_alpha",
    });

    const rawAudioSession = window.sessionStorage.getItem("xp_swr_audio_topic_pages_v1") || "";
    const rawVideoSession = window.sessionStorage.getItem("xp_swr_video_category_pages_v1") || "";
    expect(rawAudioSession).not.toContain("Should never live in sessionStorage");
    expect(rawAudioSession).not.toContain("transcript");
    expect(rawAudioSession).not.toContain("vocabList");
    expect(rawVideoSession).not.toContain("Must strip video segments");
    expect(rawVideoSession).not.toContain("segments");

    // QuotaExceededError on sessionStorage.setItem never throws or breaks API loading
    const setItemSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("QuotaExceededError", "QuotaExceededError");
      });
    const quotaRes = await useAudioCatalogStore.getState().fetchAudioTopicLessons({
      topic: "toeic-logistics-supply-chain",
      tab: "dictation",
      userId: "user_alpha",
    });
    expect(quotaRes.lessons).toHaveLength(1);
    setItemSpy.mockRestore();

    // When auth identity is uncertain (isAuthResolved = false), progress badges & completedCount MUST NOT show
    useAudioCatalogStore.setState({
      topicSummariesByMode: {
        [buildAudioTopicsSummaryKey("dictation", "user_alpha")]: {
          timestamp: Date.now(),
          userId: "user_alpha",
          version: AUDIO_CATALOG_CACHE_VERSION,
          data: {
            topics: TOPICS_DICT.map((t, i) => ({ ...t, lessonsCount: i === 0 ? 1 : 0 })),
            totalLessons: 1,
            completedCount: 4,
          },
        },
      },
    });

    const hiddenProgressView = render(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={["aud_secret_1"]}
        listingSearch=""
        setListingSearch={() => {}}
        userId="user_alpha"
        isAuthResolved={false}
      />
    );
    expect(hiddenProgressView.queryByText("Đã học")).toBeNull();
    const completedTab = hiddenProgressView.getByRole("button", { name: /Đã hoàn thành/i });
    expect(completedTab.textContent).not.toContain("4");
    hiddenProgressView.rerender(
      <AudioCatalogBrowseView
        practiceMode="dictation"
        selectedLessonId={null}
        onSelectLesson={() => {}}
        completedLessonIds={["aud_secret_1"]}
        listingSearch=""
        setListingSearch={() => {}}
        userId="user_alpha"
        isAuthResolved={true}
      />
    );
    expect(hiddenProgressView.getAllByText("Đã học").length).toBeGreaterThanOrEqual(1);
    expect(completedTab.textContent).toContain("4");
    hiddenProgressView.unmount();

    // Also verify Video "Đã học" badge respects isAuthResolved & optimistic completion
    const vidSeedKey = buildCategoryLessonQueryKey({
      selectedCategory: "daily-conversations",
      selectedLevel: "Tất cả",
      searchQuery: "",
      sortBy: "popular",
      mode: "dictation",
      limit: 15,
      page: 1,
      userId: "user_alpha",
    });
    useVideoCatalogStore.setState({
      hasSessionHydrated: true,
      categoriesByMode: {
        [buildVideoCategoriesKey("dictation", "user_alpha")]: {
          timestamp: Date.now(),
          userId: "user_alpha",
          version: VIDEO_CATALOG_CACHE_VERSION,
          data: [
            { id: "c1", slug: "daily-conversations", name: "Giao tiếp & Đời sống", description: null, icon: null, orderIndex: 0, lessonsCount: 1 },
          ],
        },
      },
      categoryLessonsCache: {
        [vidSeedKey]: {
          timestamp: Date.now(),
          userId: "user_alpha",
          version: VIDEO_CATALOG_CACHE_VERSION,
          data: {
            lessons: [
              {
                id: "vid_secret_1",
                slug: "vid-secret-1",
                title: "Secret Video",
                description: null,
                externalId: "UF8uR6Z6KLc",
                thumbnailUrl: "https://i.ytimg.com/vi/UF8uR6Z6KLc/mqdefault.jpg",
                durationSeconds: 120,
                durationFormatted: "02:00",
                cefrLevel: "B1",
                supportedTypes: "BOTH",
                accent: "en-US",
                category: { id: "c1", slug: "daily-conversations", name: "Giao tiếp & Đời sống" },
                totalSentences: 5,
                viewCount: 10,
                userStatus: "COMPLETED",
              },
            ],
            total: 1,
          },
        },
      },
    });
    const vidView = render(
      <VideoCatalogBrowseView
        practiceMode="dictation"
        userId="user_alpha"
        completedLessonIds={["vid_secret_1"]}
        isAuthResolved={false}
      />
    );
    expect(vidView.queryByText("Đã học")).toBeNull();
    vidView.rerender(
      <VideoCatalogBrowseView
        practiceMode="dictation"
        userId="user_alpha"
        completedLessonIds={["vid_secret_1"]}
        isAuthResolved={true}
      />
    );
    expect(vidView.getAllByText("Đã học").length).toBeGreaterThanOrEqual(1);
    vidView.unmount();

    // Dual-mode progress isolation: finishing in Shadowing does not pollute Dictation list
    useListeningStore.getState().syncOwnerUser("user_dual_mode");
    useListeningStore.getState().markLessonCompleted("aud_shadow_1", "shadowing");
    expect(useListeningStore.getState().completedLessonIdsByMode.shadowing).toContain("aud_shadow_1");
    expect(useListeningStore.getState().completedLessonIdsByMode.dictation).not.toContain("aud_shadow_1");
  });

  it("aborts in-flight requests, clears Zustand & sessionStorage on account switch/logout, preserves same-user F5 cache, and invalidates server caches", async () => {
    // 1. Server memoryCache invalidation on lesson progress completion
    memoryCache.set("listening_lessons_paged_v2:dictation:daily-life-conversations:ALL:ALL::popular:1:15:user_A", { lessons: [], total: 1 }, 60);
    memoryCache.set("listening_topics_counts_v2:dictation:ALL::user_A", { counts: {}, totalLessons: 1, completedCount: 0 }, 60);
    memoryCache.set("video_catalog_lessons_v1:dictation:all::ALL::popular:1:15:user_A", { lessons: [], total: 1 }, 60);
    invalidateListeningLessonCaches(memoryCache, ["aud_1"], "user_A");
    expect(memoryCache.get("listening_lessons_paged_v2:dictation:daily-life-conversations:ALL:ALL::popular:1:15:user_A")).toBeNull();
    expect(memoryCache.get("listening_topics_counts_v2:dictation:ALL::user_A")).toBeNull();
    expect(memoryCache.get("video_catalog_lessons_v1:dictation:all::ALL::popular:1:15:user_A")).toBeNull();

    // 2. Account A has cached data + an in-flight slow request
    useUserStore.setState({
      user: {
        id: "user_account_A",
        email: "a@xp.test",
        username: "user_a",
        fullName: "Account A",
        bio: "",
        level: 1,
        title: "A",
        totalXp: 100,
        currentStreak: 1,
        longestStreak: 1,
        streakFreezes: 0,
        coins: 50,
        minutesStudied: 10,
        wordsLearned: 0,
        wordsToReview: 0,
      } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    let resolveLateResponse!: (res: Response) => void;
    let capturedSignal: AbortSignal | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input.toString();
        if (url.includes("/api/listening/lessons")) {
          capturedSignal = init?.signal ?? undefined;
          return new Promise<Response>((resolve) => {
            resolveLateResponse = resolve;
          });
        }
        return Promise.resolve(
          new Response(JSON.stringify({ success: true, data: {} }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          })
        );
      })
    );

    const inflightPromise = useAudioCatalogStore
      .getState()
      .fetchAudioTopicLessons({
        topic: "daily-life-conversations",
        tab: "dictation",
        userId: "user_account_A",
      })
      .catch((e) => e);

    // Seed an existing cached page for A in store & sessionStorage
    useAudioCatalogStore.setState({
      hasSessionHydrated: true,
      topicLessonsCache: {
        [buildAudioTopicPageCacheKey({ topic: "toeic-logistics-supply-chain", tab: "dictation", userId: "user_account_A" })]: {
          timestamp: Date.now(),
          userId: "user_account_A",
          version: AUDIO_CATALOG_CACHE_VERSION,
          data: { lessons: [{ id: "a_only", title: "A Only Lesson" }], total: 1 },
        },
      },
    });
    useListeningStore.getState().syncOwnerUser("user_account_A");
    useListeningStore.getState().markLessonCompleted("a_only");

    // Same-user F5 (existingUser === null while xp_voca_active_userId === "user_account_A") MUST preserve A's sessionStorage cache
    window.localStorage.setItem("xp_voca_active_userId", "user_account_A");
    window.sessionStorage.setItem(
      "xp_swr_audio_topic_pages_v1",
      JSON.stringify(useAudioCatalogStore.getState().topicLessonsCache)
    );
    useUserStore.setState({ user: null, isAuthenticated: false, hasCheckedSession: false });
    useUserStore.getState().setUserPayload({
      id: "user_account_A",
      email: "a@xp.test",
      username: "user_a",
      fullName: "Account A",
      bio: "",
      level: 1,
      title: "A",
      totalXp: 100,
      currentStreak: 1,
      longestStreak: 1,
      streakFreezes: 0,
      coins: 50,
      minutesStudied: 10,
      wordsLearned: 0,
      wordsToReview: 0,
    } as any);
    expect(window.sessionStorage.getItem("xp_swr_audio_topic_pages_v1")).toContain("a_only");

    // Switch Account A -> Account B in same tab: MUST abort in-flight request AND wipe A's Zustand + sessionStorage
    useUserStore.getState().setUserPayload({
      id: "user_account_B",
      email: "b@xp.test",
      username: "user_b",
      fullName: "Account B",
      bio: "",
      level: 1,
      title: "B",
      totalXp: 50,
      currentStreak: 1,
      longestStreak: 1,
      streakFreezes: 0,
      coins: 10,
      minutesStudied: 0,
      wordsLearned: 0,
      wordsToReview: 0,
    } as any);

    expect(capturedSignal?.aborted).toBe(true);
    expect(window.sessionStorage.getItem("xp_swr_audio_topic_pages_v1")).toBeNull();
    expect(Object.keys(useAudioCatalogStore.getState().topicLessonsCache)).toHaveLength(0);
    expect(useListeningStore.getState().completedLessonIds).toHaveLength(0);

    // Late response settling AFTER account switch MUST NOT write A's data back into store or sessionStorage
    resolveLateResponse(
      new Response(
        JSON.stringify({
          success: true,
          lessons: [{ id: "leaked_a", title: "Leaked Account A Lesson" }],
          total: 1,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    await inflightPromise;
    expect(Object.keys(useAudioCatalogStore.getState().topicLessonsCache)).toHaveLength(0);
    expect(window.sessionStorage.getItem("xp_swr_audio_topic_pages_v1")).toBeNull();
  });
});
