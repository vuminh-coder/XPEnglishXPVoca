// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
  waitFor,
  within,
} from "@testing-library/react";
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

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/study/reading",
}));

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

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    fill: _fill,
    unoptimized: _unopt,
    sizes: _sizes,
    ...rest
  }: React.ImgHTMLAttributes<HTMLImageElement> & {
    fill?: boolean;
    unoptimized?: boolean;
    sizes?: string;
  }) => {
    void _fill;
    void _unopt;
    void _sizes;
    return <img src={typeof src === "string" ? src : ""} alt={alt || ""} {...rest} />;
  },
}));

import ReadingLoading from "@/app/(dashboard)/study/reading/loading";
import ReadingPracticeLoading from "@/app/(dashboard)/study/reading/[id]/loading";
import {
  ReadingCatalogView,
  ReadingHeaderSkeleton,
  ReadingRowsSkeleton,
  ReadingStudioWorkspaceSkeleton,
  ReadingDictionarySkeleton,
} from "@/features/reading";
import {
  useReadingCatalogStore,
  READING_CATEGORIES_SESSION_KEY,
  READING_PAGES_SESSION_KEY,
  READING_CATALOG_STALE_TIME_MS,
} from "@/stores/readingCatalogStore";
import { useUserStore } from "@/stores/userStore";

describe("Reading Staged Framed Skeleton, Top-Down Carousels & 7-Rule SWR Cache", () => {
  const makeTestUser = (id: string, email: string) => ({
    id,
    username: id,
    fullName: id,
    email,
    level: 1,
    totalXp: 0,
    currentStreak: 0,
    longestStreak: 0,
    avatarEmoji: "📘",
    bio: "",
    title: "Học viên",
    wordsLearned: 0,
    wordsToReview: 0,
    minutesStudied: 0,
    coins: 0,
    streakFreezes: 0,
    role: "USER" as const,
  });

  const resetAllStores = () => {
    sessionStorage.clear();
    localStorage.clear();
    useReadingCatalogStore.getState().invalidateCache("all");
    useReadingCatalogStore.getState().resetForUser(null);
    useReadingCatalogStore.getState().resetFilters();
    useReadingCatalogStore.setState({ hasClientHydrated: false });
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
  };

  const createReadingFetchMock = async (options?: {
    deferredByCategory?: Record<string, Promise<unknown>>;
    failCategories?: Set<string>;
    failPage2Categories?: Set<string>;
    completedIds?: string[];
    overrideByCategory?: Record<string, number>;
    onApiCall?: (url: string) => void;
  }) => {
    const {
      buildReadingPassageCards,
      buildReadingCategorySummaries,
      filterReadingCatalogPassages,
    } = await import("@/features/reading/data/readingCatalogTaxonomy");

    const completedSet = new Set(options?.completedIds || []);
    const progressMap = Object.fromEntries(
      Array.from(completedSet).map((id) => [id, { bestScore: 100, completed: true }])
    );
    const fullCards = buildReadingPassageCards(progressMap);

    return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
          ? input.toString()
          : input.url;
      options?.onApiCall?.(url);

      if (url.includes("/api/reading/categories")) {
        const cats = buildReadingCategorySummaries(fullCards).map((c) =>
          options?.overrideByCategory?.[c.slug] !== undefined
            ? { ...c, passagesCount: options.overrideByCategory[c.slug] }
            : c
        );
        return new Response(
          JSON.stringify({
            success: true,
            categories: cats,
            totalPassages: cats.reduce((s, c) => s + c.passagesCount, 0),
            completedPassageIds: Array.from(completedSet),
            completedCount: completedSet.size,
            averageScore: completedSet.size > 0 ? 100 : 0,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.includes("/api/reading/passages")) {
        const parsed = new URL(url, "http://localhost");
        const category = (parsed.searchParams.get("category") || "all") as any;
        const level = (parsed.searchParams.get("level") || "all") as any;
        const search = parsed.searchParams.get("search") || "";
        const rawPage = Number(parsed.searchParams.get("page") || "1");
        const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
        const limit = Number(parsed.searchParams.get("limit") || "15");

        if (options?.deferredByCategory?.[category]) {
          await options.deferredByCategory[category];
        }
        if (options?.failCategories?.has(category)) {
          return new Response(
            JSON.stringify({ success: false, error: `Simulated 500 on ${category}` }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          );
        }
        if (page > 1 && options?.failPage2Categories?.has(category)) {
          return new Response(
            JSON.stringify({ success: false, error: `Simulated page 2 500 on ${category}` }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          );
        }

        let items = filterReadingCatalogPassages(fullCards, {
          category,
          level,
          search,
        });
        if (options?.overrideByCategory?.[category] !== undefined) {
          items = items.slice(0, options.overrideByCategory[category]);
        }

        const offset = (page - 1) * limit;
        const paged = items.slice(offset, offset + limit);

        return new Response(
          JSON.stringify({
            success: true,
            category,
            level,
            total: items.length,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(items.length / limit)),
            hasMore: offset + paged.length < items.length,
            passages: paged,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/study/reading");
    resetAllStores();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.history.replaceState(null, "", "/study/reading");
  });

  it("keeps Reading title, bordered pills, section headings, arrow placeholders, and ascending --d delays in skeletons", () => {
    const { container } = render(<ReadingLoading />);

    expect(screen.getByRole("heading", { name: "Đọc hiểu" })).toBeInTheDocument();
    expect(screen.getByText("Tất cả bài đọc")).toBeInTheDocument();
    expect(screen.getByText("Cơ bản (A1-A2)")).toBeInTheDocument();
    expect(screen.getByText("Bài đọc cơ bản & giao tiếp")).toBeInTheDocument();
    expect(screen.getByText("Bài đọc học thuật & chuyên sâu")).toBeInTheDocument();
    expect(screen.queryByText("A1 - A2")).toBeNull();
    expect(screen.queryByText("B1 - C2")).toBeNull();
    expect(container.querySelector(".lucide-book-open")).toBeInTheDocument();
    expect(container.querySelector(".lucide-graduation-cap")).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(4);

    const strips = container.querySelectorAll(".skeleton-row");
    expect(strips.length).toBe(10); // 2 tiers x 5 tiles
    const delays = Array.from(strips).map((el) =>
      (el as HTMLElement).style.getPropertyValue("--d")
    );
    expect(delays[0]).toBe("0ms");
    expect(delays[1]).toBe("60ms");
    expect(delays[5]).toBe("300ms");

    const { container: studioContainer } = render(<ReadingPracticeLoading />);
    expect(screen.getByText("Bài đọc")).toBeInTheDocument();
    expect(screen.getByText("Câu hỏi")).toBeInTheDocument();
    expect(screen.getByText("Tra từ")).toBeInTheDocument();
    expect(screen.getByText("Quay lại")).toBeInTheDocument();
    expect(studioContainer.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(2);

    render(<ReadingHeaderSkeleton />);
    render(<ReadingRowsSkeleton />);
    render(<ReadingStudioWorkspaceSkeleton />);
    render(<ReadingDictionarySkeleton />);
  });

  it("enforces strict top-down reveal (basic before advanced) and isolates HTTP 500 with Retry", async () => {
    let releaseBasic!: () => void;
    const basicPromise = new Promise<void>((res) => {
      releaseBasic = res;
    });

    const failSet = new Set(["advanced"]);
    const fetchSpy = await createReadingFetchMock({
      deferredByCategory: { basic: basicPromise },
      failCategories: failSet,
    });

    const { container } = render(<ReadingCatalogView />);

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining("/api/reading/categories"),
        expect.anything()
      );
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining("category=basic"),
        expect.anything()
      );
    });

    // While basic is still pending, neither basic nor advanced cards should mount (no out-of-order pop-in)
    expect(
      container.querySelector('[data-reading-category="basic"] [data-section-layout="basic"]')
    ).toBeNull();
    expect(
      container.querySelector('[data-reading-category="advanced"] [data-section-layout="advanced"]')
    ).toBeNull();

    // Also test fade-in cover images on load without CLS once basic resolves
    await act(async () => {
      releaseBasic();
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        container.querySelector('[data-reading-category="basic"] [data-section-layout="basic"]')
      ).not.toBeNull();
      expect(
        container.querySelector('[data-reading-category="advanced"] [role="alert"]')
      ).not.toBeNull();
    });

    const firstImg = container.querySelector("img") as HTMLImageElement | null;
    expect(firstImg).not.toBeNull();
    expect(firstImg!.getAttribute("decoding")).toBe("async");
    expect(firstImg!.getAttribute("loading")).toBeNull();
    expect(firstImg!.className).toContain("opacity-0");
    fireEvent.load(firstImg!);
    expect(firstImg!.className).toContain("opacity-100");

    // Recover failed advanced section in-place via Retry without breaking basic
    failSet.clear();
    const advWrap = container.querySelector('[data-reading-category="advanced"]') as HTMLElement;
    fireEvent.click(within(advWrap).getByRole("button", { name: /Thử lại/i }));

    await waitFor(() => {
      expect(
        container.querySelector('[data-reading-category="advanced"] [data-section-layout="advanced"]')
      ).not.toBeNull();
    });

    fetchSpy.mockRestore();
  });

  it("loads 15 initial items top-down with smooth 60fps carousel, lazy-loads page 2 ONLY on swipe, isolates page 2 errors, and preserves Xem tất cả when >15", async () => {
    const passageApiUrls: string[] = [];
    const failPage2 = new Set<string>(["advanced"]);
    const fetchSpy = await createReadingFetchMock({
      failPage2Categories: failPage2,
      onApiCall: (url) => {
        if (url.includes("/api/reading/passages")) {
          passageApiUrls.push(url);
        }
      },
    });

    const { container } = render(<ReadingCatalogView />);

    await waitFor(() => {
      expect(
        container.querySelector('[data-section-layout="basic"]')
      ).not.toBeNull();
      expect(
        container.querySelector('[data-section-layout="advanced"]')
      ).not.toBeNull();
    });

    const basicSec = container.querySelector('[data-reading-category="basic"]') as HTMLElement;
    const advSec = container.querySelector('[data-reading-category="advanced"]') as HTMLElement;

    // basic (total=11 <= 15): loads all 11 upfront (1/3 slides) and hides Xem tất cả
    expect(
      within(basicSec)
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href")?.startsWith("/study/reading/")).length
    ).toBe(11);
    expect(within(basicSec).getByText("1/3")).toBeInTheDocument();
    expect(within(basicSec).queryByRole("link", { name: "Xem tất cả" })).toBeNull();

    // advanced (total=29 > 15): loads 15 initially (1/6 slides) and preserves Xem tất cả link
    expect(
      within(advSec)
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href")?.startsWith("/study/reading/")).length
    ).toBe(15);
    expect(within(advSec).getByText("1/6")).toBeInTheDocument();
    const viewAllAdv = within(advSec).getByRole("link", { name: "Xem tất cả" });
    expect(viewAllAdv).toHaveAttribute("href", "/study/reading?category=advanced");

    // Uses compositor-friendly smooth carousel track (overscroll-x-contain, zero scroll-smooth)
    const advTrack = advSec.querySelector('[aria-roledescription="carousel"] > div') as HTMLElement;
    expect(advTrack.className).toContain("overscroll-x-contain");
    expect(advTrack.className).not.toContain("scroll-smooth");

    // No page=2 fetch occurs until the user swipes/clicks right on advanced
    expect(passageApiUrls.some((u) => u.includes("page=2"))).toBe(false);

    // Click right arrow toward trailing unloaded page -> triggers page=2, isolates HTTP 500 error while keeping 15 items
    const advNextBtn = within(advSec).getByRole("button", { name: "Lướt sang phải" });
    fireEvent.click(advNextBtn);
    fireEvent.click(advNextBtn);

    await waitFor(() => {
      expect(within(advSec).getByRole("alert")).toHaveTextContent(
        /Chưa tải thêm được bài đọc/i
      );
    });
    expect(
      within(advSec)
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href")?.startsWith("/study/reading/")).length
    ).toBe(15);

    // Recover page=2 via Retry button -> appends remaining 14 items (total 29) with animate-carousel-card-in
    failPage2.clear();
    const pendingSlide = advSec.querySelector('[data-carousel-pending="true"]') as HTMLElement;
    fireEvent.click(within(pendingSlide).getByRole("button", { name: /Thử lại/i }));

    await waitFor(() => {
      expect(
        within(advSec)
          .getAllByRole("link")
          .filter((a) => a.getAttribute("href")?.startsWith("/study/reading/")).length
      ).toBe(29);
    });
    const advCards = advSec.querySelectorAll('[data-carousel-item="true"]');
    expect(advCards).toHaveLength(29);
    expect(advCards[15]?.className).toContain("animate-carousel-card-in");
    expect(advCards[0]?.className).not.toContain("animate-carousel-card-in");

    // Existing Xem tất cả UI link still drills down to ?category=advanced full grid
    fireEvent.click(viewAllAdv);
    await waitFor(() => {
      const grid = container.querySelector('[data-reading-grid="filtered"]') as HTMLElement;
      expect(grid).not.toBeNull();
      expect(within(grid).getAllByRole("link")).toHaveLength(29);
      expect(window.location.search).toContain("category=advanced");
    });

    fetchSpy.mockRestore();
  });

  it("enforces all 7 SWR + sessionStorage rules (0ms remount, F5, 5m stale + 500 preservation, auth gate, account switch, completion stale, light storage)", async () => {
    useUserStore.setState({
      user: makeTestUser("user_r_alpha", "alpha@xp.dev"),
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });
    localStorage.setItem("xp_voca_active_userId", "user_r_alpha");

    let apiCallCount = 0;
    let shouldFailNext = false;
    const fetchSpy = await createReadingFetchMock({
      completedIds: ["r1"],
      onApiCall: (url) => {
        if (url.includes("/api/reading/")) apiCallCount += 1;
      },
    });
    const origImpl = fetchSpy.getMockImplementation()!;
    fetchSpy.mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      if (shouldFailNext && url.includes("/api/reading/passages")) {
        return new Response(JSON.stringify({ success: false }), { status: 500 });
      }
      return origImpl(input, init);
    });

    // 1. Cold mount loads categories + 2 sections & strips heavy body fields from sessionStorage
    const view1 = render(<ReadingCatalogView />);
    await waitFor(() => {
      expect(screen.getByText(/1\/40 bài đã đọc/i)).toBeInTheDocument();
      expect(
        view1.container.querySelector('[data-section-layout="advanced"]')
      ).not.toBeNull();
    });
    const coldCalls = apiCallCount;
    expect(coldCalls).toBe(3);

    const rawPages = sessionStorage.getItem(READING_PAGES_SESSION_KEY) || "";
    expect(rawPages).toContain("r1");
    expect(rawPages).not.toContain('"passage"');
    expect(rawPages).not.toContain('"translation"');
    expect(rawPages).not.toContain('"questions"');

    // Horizontal swipe loads page=2 for advanced (15 + 14 = 29), then remount & F5 restore full 29 items at 0ms
    const advSec1 = view1.container.querySelector('[data-reading-category="advanced"]') as HTMLElement;
    const advNext1 = within(advSec1).getByRole("button", { name: "Lướt sang phải" });
    fireEvent.click(advNext1);
    fireEvent.click(advNext1);
    await waitFor(() => {
      const links = within(advSec1)
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href")?.startsWith("/study/reading/"));
      expect(links).toHaveLength(29);
    });
    const callsAfterHorizontal = apiCallCount;
    expect(callsAfterHorizontal).toBe(coldCalls + 1);

    // 2. Return navigation remount hits fresh multi-page cache with 0 API calls
    view1.unmount();
    const view2 = render(<ReadingCatalogView />);
    await waitFor(() => {
      expect(screen.getByText(/1\/40 bài đã đọc/i)).toBeInTheDocument();
      const advLinks = within(
        view2.container.querySelector('[data-reading-category="advanced"]') as HTMLElement
      )
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href")?.startsWith("/study/reading/"));
      expect(advLinks).toHaveLength(29);
    });
    expect(apiCallCount).toBe(callsAfterHorizontal);

    // 3. F5 simulated (RAM cleared, sessionStorage retained) hydrates full multi-page cache with 0 API calls
    view2.unmount();
    useReadingCatalogStore.setState({
      hasClientHydrated: false,
      categoriesByKey: {},
      passagePagesCache: {},
    });
    const view3 = render(<ReadingCatalogView />);
    await waitFor(() => {
      expect(screen.getByText(/1\/40 bài đã đọc/i)).toBeInTheDocument();
      expect(
        view3.container.querySelector('[data-section-layout="basic"]')
      ).not.toBeNull();
      const advLinksF5 = within(
        view3.container.querySelector('[data-reading-category="advanced"]') as HTMLElement
      )
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href")?.startsWith("/study/reading/"));
      expect(advLinksF5).toHaveLength(29);
    });
    expect(apiCallCount).toBe(callsAfterHorizontal);

    // 4. Stale (>5m) + background 500 preserves visible cached passages without error alert
    view3.unmount();
    const expiredTs = Date.now() - (READING_CATALOG_STALE_TIME_MS + 60_000);
    const catsMap = JSON.parse(sessionStorage.getItem(READING_CATEGORIES_SESSION_KEY) || "{}");
    const pagesMap = JSON.parse(sessionStorage.getItem(READING_PAGES_SESSION_KEY) || "{}");
    for (const k of Object.keys(catsMap)) catsMap[k].timestamp = expiredTs;
    for (const k of Object.keys(pagesMap)) pagesMap[k].timestamp = expiredTs;
    sessionStorage.setItem(READING_CATEGORIES_SESSION_KEY, JSON.stringify(catsMap));
    sessionStorage.setItem(READING_PAGES_SESSION_KEY, JSON.stringify(pagesMap));
    useReadingCatalogStore.setState({ categoriesByKey: catsMap, passagePagesCache: pagesMap });

    shouldFailNext = true;
    const view4 = render(<ReadingCatalogView />);
    await waitFor(() => {
      expect(apiCallCount).toBeGreaterThan(coldCalls);
    });
    expect(
      view4.container.querySelector('[data-section-layout="basic"]')
    ).not.toBeNull();
    expect(
      view4.container.querySelector('[data-reading-category="basic"] [role="alert"]')
    ).toBeNull();
    shouldFailNext = false;

    // 5. Completing passage marks SWR cache stale -> remount revalidates
    useReadingCatalogStore.getState().markPassageCompleted("r2");
    view4.unmount();
    const callsBeforeSubmitReturn = apiCallCount;
    const view5 = render(<ReadingCatalogView />);
    await waitFor(() => {
      expect(apiCallCount).toBeGreaterThan(callsBeforeSubmitReturn);
    });
    view5.unmount();

    // 6. Pending auth never leaks cached completion counters
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: true,
    });
    const pendingView = render(<ReadingCatalogView />);
    expect(screen.queryByText("Đã đọc")).toBeNull();
    expect(screen.queryByText(/1\/40 bài đã đọc/i)).toBeNull();
    pendingView.unmount();

    // 7. Account switch Alpha -> Beta purges Alpha sessionStorage caches & leaks 0 badges
    useUserStore.setState({
      user: makeTestUser("user_r_beta", "beta@xp.dev"),
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });
    useReadingCatalogStore.getState().invalidateCache("all");
    useReadingCatalogStore.getState().resetForUser("user_r_beta");
    expect(sessionStorage.getItem(READING_CATEGORIES_SESSION_KEY)).toBeNull();
    expect(sessionStorage.getItem(READING_PAGES_SESSION_KEY)).toBeNull();

    // Tolerate throwing sessionStorage safely (private browsing / QuotaExceededError)
    const setItemSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });
    const safeView = render(<ReadingCatalogView />);
    await waitFor(() => {
      expect(
        safeView.container.querySelector('[data-section-layout="basic"]')
      ).not.toBeNull();
    });
    setItemSpy.mockRestore();
    safeView.unmount();
    fetchSpy.mockRestore();
  });
});
