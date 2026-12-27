// @vitest-environment jsdom
import "@testing-library/jest-dom";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/study/grammar",
  useSearchParams: () => new URLSearchParams(""),
}));

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: (_t, tag: string) => {
        const MotionTag = React.forwardRef(function MotionProxy(
          {
            children,
            layoutId: _layoutId,
            initial: _initial,
            animate: _animate,
            exit: _exit,
            transition: _transition,
            whileHover: _whileHover,
            whileTap: _whileTap,
            ...props
          }: any,
          ref
        ) {
          void _layoutId;
          void _initial;
          void _animate;
          void _exit;
          void _transition;
          void _whileHover;
          void _whileTap;
          return React.createElement(tag, { ...props, ref }, children);
        });
        MotionTag.displayName = `motion.${tag}`;
        return MotionTag;
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children),
  useReducedMotion: () => false,
}));

import { useGrammarCatalogStore } from "@/stores/grammarCatalogStore";
import { useGrammarProgressStore } from "@/stores/grammarProgressStore";
import { useUserStore } from "@/stores/userStore";

describe("Grammar Horizontal Carousel, Top-Down Reveal & 7-Rule SWR Cache", () => {
  const makeTestUser = (id: string, email: string) => ({
    id,
    username: id,
    fullName: id,
    email,
    level: 1,
    totalXp: 0,
    currentStreak: 0,
    longestStreak: 0,
    avatarEmoji: "🦉",
    bio: "",
    title: "Học viên",
    wordsLearned: 0,
    wordsToReview: 0,
    minutesStudied: 0,
    coins: 0,
    streakFreezes: 0,
    role: "USER" as const,
  });

  const resetStores = () => {
    sessionStorage.clear();
    useGrammarCatalogStore.getState().invalidateCache("all");
    useGrammarCatalogStore.getState().resetUserSession(null);
    useGrammarCatalogStore.setState({ hasClientHydrated: false });
    useGrammarProgressStore.getState().resetProgress();
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
  };

  const createGrammarFetchMock = async (options?: {
    deferredByCategory?: Record<string, Promise<unknown>>;
    failCategories?: Set<string>;
    failPage2Categories?: Set<string>;
    topicScores?: Record<string, number>;
    overrideByCategory?: Record<string, number>;
    onApiCall?: (url: string) => void;
  }) => {
    const {
      buildGrammarCategorySummaries,
      mergeDbAndCuratedGrammarTopics,
      filterGrammarCatalogTopics,
    } = await import("@/features/grammar/data/grammarCatalogTaxonomy");

    const progressMap = Object.fromEntries(
      Object.entries(options?.topicScores || {}).map(([id, score]) => [id, { score }])
    );
    const fullBank = mergeDbAndCuratedGrammarTopics([], progressMap);

    return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
          ? input.toString()
          : input.url;
      options?.onApiCall?.(url);

      if (url.includes("/api/grammar/categories")) {
        const cats = buildGrammarCategorySummaries(fullBank).map((c) =>
          options?.overrideByCategory?.[c.slug] !== undefined
            ? { ...c, topicsCount: options.overrideByCategory[c.slug] }
            : c
        );
        const completedCount = fullBank.filter((t) => Boolean(t.completed)).length;
        const progressList = Object.entries(progressMap).map(([topicId, v]) => ({
          topicId,
          score: v.score,
        }));
        return new Response(
          JSON.stringify({
            success: true,
            categories: cats,
            totalTopics: cats.reduce((s, c) => s + c.topicsCount, 0),
            completedCount,
            accuracy: completedCount > 0 ? 88 : 0,
            progressList,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.includes("/api/grammar/topics")) {
        const parsed = new URL(url, "http://localhost");
        const category = parsed.searchParams.get("category") || "all";
        const level = parsed.searchParams.get("level") || "all";
        const search = parsed.searchParams.get("search") || "";
        const page = Math.max(1, Number(parsed.searchParams.get("page") || "1"));
        const limit = Number(parsed.searchParams.get("limit") || "8");

        if (options?.deferredByCategory?.[category]) {
          await options.deferredByCategory[category];
        }
        if (
          options?.failCategories?.has(category) ||
          (page >= 2 && options?.failPage2Categories?.has(category))
        ) {
          return new Response(
            JSON.stringify({ success: false, error: `Simulated 500 on ${category} p${page}` }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          );
        }

        let items = filterGrammarCatalogTopics(fullBank, {
          category,
          level,
          search,
        });
        if (options?.overrideByCategory?.[category] !== undefined) {
          items = items.slice(0, options.overrideByCategory[category]);
        }

        const start = (page - 1) * limit;
        const pageItems = items.slice(start, start + limit);

        return new Response(
          JSON.stringify({
            success: true,
            category,
            level,
            total: items.length,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(items.length / limit)),
            hasMore: start + pageItems.length < items.length,
            topics: pageItems,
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
    if (typeof window !== "undefined" && typeof window.localStorage?.getItem !== "function") {
      const mem = new Map<string, string>();
      const memStorage: Storage = {
        get length() {
          return mem.size;
        },
        clear: () => mem.clear(),
        getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
        key: (idx: number) => Array.from(mem.keys())[idx] ?? null,
        removeItem: (k: string) => {
          mem.delete(k);
        },
        setItem: (k: string, v: string) => {
          mem.set(k, String(v));
        },
      };
      Object.defineProperty(window, "localStorage", { value: memStorage, configurable: true });
      Object.defineProperty(globalThis, "localStorage", { value: memStorage, configurable: true });
    }
    window.localStorage.clear();
    resetStores();
    window.history.replaceState({}, "", "/study/grammar");
    if (typeof Element !== "undefined" && !Element.prototype.scrollTo) {
      Element.prototype.scrollTo = vi.fn();
    }
    if (typeof window.matchMedia !== "function") {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: vi.fn().mockImplementation((q: string) => ({
          matches: false,
          media: q,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });
    }
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders staggered skeleton strips with ascending --d delays & carousel header placeholders", async () => {
    const { GrammarRowsSkeleton } = await import(
      "@/features/grammar/components/skeletons/GrammarRowsSkeleton"
    );
    const { container } = render(<GrammarRowsSkeleton />);
    const sec1 = container.querySelector('[data-grammar-category="basic"]') as HTMLElement;
    expect(sec1).toBeTruthy();
    const cards = sec1.querySelectorAll('[data-testid="grammar-card-skeleton"]');
    expect(cards.length).toBe(5);
    const delays = Array.from(cards).map((el) =>
      (el as HTMLElement).style.getPropertyValue("--d")
    );
    expect(delays).toEqual(["0ms", "60ms", "120ms", "180ms", "240ms"]);
    expect(cards[0].className).not.toContain("hidden sm:block");
    expect(cards[1].className).toContain("hidden sm:block");
  });

  it("renders 15-item carousels (1/4 -> 2/4), View All when > 15, horizontal lazy-load (15 -> 20), grid on <= 5, empty state, and ?category=<slug> drilldown", async () => {
    const GrammarCatalogPage = (await import("@/app/(dashboard)/study/grammar/page")).default;
    const requestedUrls: string[] = [];
    await createGrammarFetchMock({
      overrideByCategory: {
        basic: 20,
        intermediate: 4,
        advanced: 0,
      },
      onApiCall: (u) => requestedUrls.push(u),
    });

    render(<GrammarCatalogPage />);

    await waitFor(() => {
      const basicSec = document.querySelector('[data-grammar-category="basic"]') as HTMLElement;
      expect(within(basicSec).getByText("1/4")).toBeInTheDocument();
    });

    // Does NOT fetch page=2 until horizontal interaction
    expect(requestedUrls.some((u) => u.includes("category=basic") && u.includes("page=2"))).toBe(
      false
    );

    const basicSec = document.querySelector('[data-grammar-category="basic"]') as HTMLElement;
    expect(basicSec.querySelectorAll('a[href^="/study/grammar/"]').length).toBe(15);
    expect(within(basicSec).getByRole("link", { name: /Xem tất cả/i })).toHaveAttribute(
      "href",
      expect.stringContaining("category=basic")
    );

    fireEvent.click(
      within(basicSec).getByRole("button", { name: /Lướt phải Nền tảng cốt lõi/i })
    );
    expect(within(basicSec).getByText("2/4")).toBeInTheDocument();

    await waitFor(() => {
      expect(
        requestedUrls.some((u) => u.includes("category=basic") && u.includes("page=2"))
      ).toBe(true);
      expect(basicSec.querySelectorAll('a[href^="/study/grammar/"]').length).toBe(20);
    });

    const interSec = document.querySelector(
      '[data-grammar-category="intermediate"]'
    ) as HTMLElement;
    expect(within(interSec).queryByText("Xem tất cả")).toBeNull();
    expect(interSec.querySelectorAll('a[href^="/study/grammar/"]').length).toBe(4);

    const advSec = document.querySelector('[data-grammar-category="advanced"]') as HTMLElement;
    expect(within(advSec).getByText("Mục này chưa có chuyên đề phù hợp.")).toBeInTheDocument();

    fireEvent.click(within(basicSec).getByRole("link", { name: /Xem tất cả/i }));
    await waitFor(() => {
      expect(screen.getByRole("link", { name: /Tất cả chuyên đề/i })).toBeInTheDocument();
      expect(
        document.querySelectorAll('[data-grammar-grid="filtered"] a[href^="/study/grammar/"]').length
      ).toBe(20);
    });
    expect(window.location.search).toContain("category=basic");
  });

  it("isolates horizontal tail loadMore failure with Retry and restores multi-page SWR at 0ms", async () => {
    const GrammarCatalogPage = (await import("@/app/(dashboard)/study/grammar/page")).default;
    const failPage2Set = new Set(["basic"]);
    let grammarCalls = 0;

    await createGrammarFetchMock({
      failPage2Categories: failPage2Set,
      onApiCall: (u) => {
        if (u.includes("/api/grammar")) grammarCalls += 1;
      },
    });

    const first = render(<GrammarCatalogPage />);
    await waitFor(() => {
      const basicSec = document.querySelector('[data-grammar-category="basic"]') as HTMLElement;
      expect(within(basicSec).getByText("1/4")).toBeInTheDocument();
    });

    const basicSec = document.querySelector('[data-grammar-category="basic"]') as HTMLElement;
    fireEvent.click(
      within(basicSec).getByRole("button", { name: /Lướt phải Nền tảng cốt lõi/i })
    );

    await waitFor(() => {
      expect(within(basicSec).getByRole("alert")).toHaveTextContent(
        "Chưa tải thêm được chuyên đề tiếp theo."
      );
    });

    failPage2Set.clear();
    fireEvent.click(within(basicSec).getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      expect(within(basicSec).queryByRole("alert")).toBeNull();
      expect(basicSec.querySelectorAll('a[href^="/study/grammar/"]').length).toBe(20);
    });

    // Remounting preserves both page 1 and page 2 (20/20) synchronously with zero extra API calls
    const callsBeforeRemount = grammarCalls;
    first.unmount();
    const second = render(<GrammarCatalogPage />);
    const basicRemounted = document.querySelector('[data-grammar-category="basic"]') as HTMLElement;
    expect(basicRemounted.querySelectorAll('a[href^="/study/grammar/"]').length).toBe(20);
    expect(grammarCalls).toBe(callsBeforeRemount);
    second.unmount();
  });

  it("enforces strict top-down reveal order and isolates HTTP 500 error with Retry", async () => {
    const GrammarCatalogPage = (await import("@/app/(dashboard)/study/grammar/page")).default;
    let resolveBasic!: () => void;
    const basicGate = new Promise<void>((res) => {
      resolveBasic = res;
    });
    const failSet = new Set(["intermediate"]);

    await createGrammarFetchMock({
      deferredByCategory: { basic: basicGate },
      failCategories: failSet,
    });

    render(<GrammarCatalogPage />);

    await waitFor(() => {
      const s2 = document.querySelector('[data-grammar-category="intermediate"]') as HTMLElement;
      expect(s2.querySelectorAll('[data-testid="grammar-card-skeleton"]').length).toBeGreaterThan(0);
    });
    const s3Locked = document.querySelector('[data-grammar-category="advanced"]') as HTMLElement;
    expect(s3Locked.querySelectorAll('[data-testid="grammar-card-skeleton"]').length).toBeGreaterThan(0);

    resolveBasic();

    await waitFor(() => {
      const s2 = document.querySelector('[data-grammar-category="intermediate"]') as HTMLElement;
      expect(within(s2).getByRole("alert")).toBeInTheDocument();
      const s3 = document.querySelector('[data-grammar-category="advanced"]') as HTMLElement;
      expect(s3.querySelector('[data-section-layout="advanced"]')).toBeTruthy();
    });

    failSet.clear();
    const s2Err = document.querySelector('[data-grammar-category="intermediate"]') as HTMLElement;
    fireEvent.click(within(s2Err).getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      const s2 = document.querySelector('[data-grammar-category="intermediate"]') as HTMLElement;
      expect(s2.querySelector('[data-section-layout="intermediate"]')).toBeTruthy();
    });
  });

  it("enforces all 7 SWR + sessionStorage caching rules (0ms remount, F5 hydration, 5m stale + 500 preservation, auth guard, account switch abort/purge, mutation invalidation, safe storage)", async () => {
    const GrammarCatalogPage = (await import("@/app/(dashboard)/study/grammar/page")).default;
    const {
      GRAMMAR_CATEGORIES_SESSION_KEY,
      GRAMMAR_PAGES_SESSION_KEY,
      GRAMMAR_CATALOG_STALE_TIME_MS,
      buildGrammarTopicPageCacheKey,
    } = await import("@/stores/grammarCatalogStore");
    const { pickGrammarTopicCatalogCard } = await import(
      "@/features/grammar/data/grammarCatalogTaxonomy"
    );

    let catalogApiCalls = 0;
    let shouldFailBasic = false;
    await createGrammarFetchMock({
      topicScores: { present_simple: 95 },
      onApiCall: (url) => {
        if (url.includes("/api/grammar")) catalogApiCalls += 1;
      },
      failCategories: {
        has: (c: string) => shouldFailBasic && c === "basic",
      } as unknown as Set<string>,
    });

    useUserStore.setState({
      user: makeTestUser("user_alpha", "alpha@xp.dev"),
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });

    // Rule 1 & 7: Cold load fetches API & stores light cards (no explanation/examples)
    const first = render(<GrammarCatalogPage />);
    await waitFor(() => {
      expect(screen.getByText("95%")).toBeInTheDocument();
    });
    const callsAfterFirst = catalogApiCalls;
    expect(callsAfterFirst).toBeGreaterThan(0);

    const rawPages = sessionStorage.getItem(GRAMMAR_PAGES_SESSION_KEY) || "";
    expect(rawPages).toContain("present_simple");
    expect(rawPages).not.toContain('"explanation"');

    // Remount renders synchronously 0ms with 0 extra API calls
    first.unmount();
    const second = render(<GrammarCatalogPage />);
    expect(screen.getByText("95%")).toBeInTheDocument();
    expect(catalogApiCalls).toBe(callsAfterFirst);
    second.unmount();

    // Rule 2 & 4: SSR & unresolved auth F5 hydration hides cached score
    const guestKey = buildGrammarTopicPageCacheKey({
      category: "basic",
      level: "basic",
      search: "",
      limit: 15,
      userId: null,
    });
    const alphaKey = buildGrammarTopicPageCacheKey({
      category: "basic",
      level: "basic",
      search: "",
      limit: 15,
      userId: "user_alpha",
    });
    const parsedPages = JSON.parse(rawPages);
    parsedPages[guestKey] = { ...parsedPages[alphaKey], userId: null };
    sessionStorage.setItem(GRAMMAR_PAGES_SESSION_KEY, JSON.stringify(parsedPages));

    useGrammarCatalogStore.setState({
      hasClientHydrated: false,
      categoriesByKey: {},
      topicPagesCache: {},
    });
    useGrammarProgressStore.getState().resetProgress();
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: false,
      hasCheckedSession: false,
    });

    const { renderToString } = await import("react-dom/server");
    const ssrHtml = renderToString(<GrammarCatalogPage />);
    expect(ssrHtml).not.toContain("95%");
    const unresolvedMount = render(<GrammarCatalogPage />);
    expect(screen.queryByText("95%")).toBeNull();
    unresolvedMount.unmount();

    // Rule 3: Stale (> 5m) keeps cards rendered & preserves stale score on HTTP 500
    const expiredTs = Date.now() - GRAMMAR_CATALOG_STALE_TIME_MS - 60_000;
    parsedPages[alphaKey].timestamp = expiredTs;
    const rawCats = JSON.parse(sessionStorage.getItem(GRAMMAR_CATEGORIES_SESSION_KEY) || "{}");
    for (const k of Object.keys(rawCats)) rawCats[k].timestamp = expiredTs;
    sessionStorage.setItem(GRAMMAR_PAGES_SESSION_KEY, JSON.stringify(parsedPages));
    sessionStorage.setItem(GRAMMAR_CATEGORIES_SESSION_KEY, JSON.stringify(rawCats));

    useUserStore.setState({
      user: makeTestUser("user_alpha", "alpha@xp.dev"),
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
    shouldFailBasic = true;
    useGrammarCatalogStore.setState({
      hasClientHydrated: false,
      categoriesByKey: {},
      topicPagesCache: {},
    });

    const third = render(<GrammarCatalogPage />);
    await waitFor(() => {
      expect(screen.getByText("95%")).toBeInTheDocument();
    });
    expect(document.querySelector('[data-grammar-category="basic"] [role="alert"]')).toBeNull();
    third.unmount();
    shouldFailBasic = false;

    // Rule 5: Account switch Alpha -> Beta aborts requests & clears sessionStorage
    const prevEpoch = useGrammarCatalogStore.getState().requestEpoch;
    act(() => {
      useGrammarCatalogStore.getState().resetUserSession("user_alpha");
      useUserStore.getState().setUserPayload(makeTestUser("user_beta", "beta@xp.dev"));
    });
    await waitFor(() => {
      expect(useGrammarCatalogStore.getState().requestEpoch).toBeGreaterThan(prevEpoch);
      expect(sessionStorage.getItem(GRAMMAR_PAGES_SESSION_KEY)).toBeNull();
    });

    // Rule 6 & 7: markGrammarCachesStale keeps cards visible while zeroing timestamp, & broken JSON is safe
    const betaRender = render(<GrammarCatalogPage />);
    await waitFor(() => {
      const s1 = document.querySelector('[data-grammar-category="basic"]') as HTMLElement;
      expect(s1.querySelector('[data-section-layout="basic"]')).toBeTruthy();
    });
    act(() => {
      useGrammarCatalogStore.getState().markGrammarCachesStale("present_simple");
    });
    const betaSnap = useGrammarCatalogStore.getState().getCachedGrammarTopicsSnapshot({
      category: "basic",
      level: "basic",
      search: "",
      limit: 15,
      userId: "user_beta",
    });
    expect(betaSnap?.isStale).toBe(true);
    expect(betaSnap?.data.topics.length).toBeGreaterThan(0);
    betaRender.unmount();

    sessionStorage.setItem(GRAMMAR_PAGES_SESSION_KEY, "{broken");
    useGrammarCatalogStore.setState({ hasClientHydrated: false });
    expect(() => useGrammarCatalogStore.getState().hydrateGrammarSessionCaches()).not.toThrow();

    const stripped = pickGrammarTopicCatalogCard({
      id: "t1",
      name: "Test",
      nameEn: "Test En",
      icon: "📘",
      desc: "Desc",
      level: "basic",
      focus: "TOEIC",
      explanation: "huge theory body",
      examples: [{ sentence: "a" }],
    });
    expect("explanation" in (stripped as unknown as Record<string, unknown>)).toBe(false);
    expect("examples" in (stripped as unknown as Record<string, unknown>)).toBe(false);
  });
});
