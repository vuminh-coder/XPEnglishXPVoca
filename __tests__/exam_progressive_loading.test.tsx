// @vitest-environment jsdom
import "@testing-library/jest-dom";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/study/exam-prep",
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

import { useExamCatalogStore } from "@/stores/examCatalogStore";
import { useUserStore } from "@/stores/userStore";

describe("Exam Prep Horizontal Carousel, Top-Down Reveal & 7-Rule SWR Cache", () => {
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

  const resetStores = async () => {
    sessionStorage.clear();
    useExamCatalogStore.getState().invalidateCache("all");
    useExamCatalogStore.getState().resetUserSession(null);
    useExamCatalogStore.getState().resetFilters();
    useExamCatalogStore.setState({ hasClientHydrated: false });
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
  };

  const createExamFetchMock = async (options?: {
    deferredByCategory?: Record<string, Promise<unknown>>;
    failCategories?: Set<string>;
    failPage2Categories?: Set<string>;
    attemptScores?: Record<string, number>;
    overrideByCategory?: Record<string, number>;
    onApiCall?: (url: string) => void;
  }) => {
    const {
      getDefaultExamCategories,
      mergeDbAndCuratedExamPapers,
      filterExamCatalogCards,
    } = await import("@/features/exam-prep/data/examCatalogTaxonomy");

    const attemptStats = Object.fromEntries(
      Object.entries(options?.attemptScores || {}).map(([id, score]) => [
        id,
        { attemptsCount: 1, bestScore: score },
      ])
    );
    const fullBank = mergeDbAndCuratedExamPapers([], attemptStats);

    return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
          ? input.toString()
          : input.url;
      options?.onApiCall?.(url);

      if (url.includes("/api/exams/categories")) {
        const cats = getDefaultExamCategories().map((c) =>
          options?.overrideByCategory?.[c.slug] !== undefined
            ? { ...c, examsCount: options.overrideByCategory[c.slug] }
            : c
        );
        return new Response(
          JSON.stringify({
            success: true,
            categories: cats,
            totalExams: cats.reduce((s, c) => s + c.examsCount, 0),
            attemptedExamsCount: Object.keys(attemptStats).length,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url.includes("/api/exams")) {
        const parsed = new URL(url, "http://localhost");
        const category = parsed.searchParams.get("category") || "all";
        const type = parsed.searchParams.get("type") || "ALL";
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
            JSON.stringify({ success: false, error: `Simulated 500 for ${category} p${page}` }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          );
        }

        let items = filterExamCatalogCards(fullBank, { category, type, search });
        if (options?.overrideByCategory?.[category] !== undefined) {
          items = items.slice(0, options.overrideByCategory[category]);
        }

        const start = (page - 1) * limit;
        const pageItems = items.slice(start, start + limit);

        return new Response(
          JSON.stringify({
            success: true,
            category,
            total: items.length,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(items.length / limit)),
            hasMore: start + pageItems.length < items.length,
            exams: pageItems,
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

  beforeEach(async () => {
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
    await resetStores();
    window.history.replaceState({}, "", "/study/exam-prep");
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

  it("renders staggered skeleton strips with ascending --d delays & carousel arrow placeholders", async () => {
    const { ExamCategoryRowsSkeleton } = await import(
      "@/features/exam-prep/components/skeletons/ExamCategoryRowsSkeleton"
    );
    const { container } = render(<ExamCategoryRowsSkeleton />);
    const sec1 = container.querySelector('[data-exam-category="toeic-lr"]') as HTMLElement;
    expect(sec1).toBeTruthy();
    expect(sec1.className).toContain("border-0");
    expect(within(sec1).queryByText("TOEIC L&R")).toBeNull();
    expect(within(container).queryByText("IELTS")).toBeNull();
    expect(within(container).queryByText("SPEAKING & WRITING")).toBeNull();
    expect(container.querySelector(".lucide-headphones")).toBeInTheDocument();
    expect(container.querySelector(".lucide-graduation-cap")).toBeInTheDocument();
    expect(container.querySelector(".lucide-mic")).toBeInTheDocument();
    const cards = sec1.querySelectorAll('[data-testid="exam-card-skeleton"]');
    expect(cards.length).toBe(5);
    const delays = Array.from(cards).map((el) =>
      (el as HTMLElement).style.getPropertyValue("--d")
    );
    expect(delays).toEqual(["0ms", "60ms", "120ms", "180ms", "240ms"]);
    expect(cards[0].className).not.toContain("hidden sm:flex");
    expect(cards[1].className).toContain("hidden sm:flex");
  });

  it("renders 15-item carousels, keeps View All when > 15, lazy-loads page=2 horizontally (15 -> 16), grid on <= 5, empty state, and ?category=<slug> drilldown", async () => {
    const ExamPrepPage = (await import("@/app/(dashboard)/study/exam-prep/page")).default;
    const requestedUrls: string[] = [];
    await createExamFetchMock({
      overrideByCategory: {
        "toeic-lr": 4,
        "ielts-academic": 16,
        "speaking-writing": 0,
      },
      onApiCall: (u) => requestedUrls.push(u),
    });

    render(<ExamPrepPage />);

    await waitFor(() => {
      const ieltsSec = document.querySelector('[data-exam-category="ielts-academic"]') as HTMLElement;
      expect(within(ieltsSec).getByText("1/4")).toBeInTheDocument();
    });

    // Initial top-down fetch loads strictly page 1 (15 exams) for IELTS; NO page=2 yet
    expect(requestedUrls.some((u) => u.includes("category=ielts-academic") && u.includes("page=2"))).toBe(
      false
    );

    const toeicSec = document.querySelector('[data-exam-category="toeic-lr"]') as HTMLElement;
    expect(within(toeicSec).queryByText("Xem tất cả")).toBeNull();
    expect(within(toeicSec).getAllByRole("button", { name: /Vào thi/i })).toHaveLength(4);

    const ieltsSec = document.querySelector(
      '[data-exam-category="ielts-academic"]'
    ) as HTMLElement;
    expect(within(ieltsSec).getByRole("link", { name: /Xem tất cả/i })).toHaveAttribute(
      "href",
      expect.stringContaining("category=ielts-academic")
    );
    expect(within(ieltsSec).getAllByRole("button", { name: /Vào thi/i })).toHaveLength(15);

    // Click right chevron triggers 2D lazy-load (page=2) and appends the 16th IELTS paper
    fireEvent.click(
      within(ieltsSec).getByRole("button", { name: /Lướt phải IELTS Academic/i })
    );
    expect(within(ieltsSec).getByText("2/4")).toBeInTheDocument();

    await waitFor(() => {
      expect(
        requestedUrls.some((u) => u.includes("category=ielts-academic") && u.includes("page=2"))
      ).toBe(true);
      expect(within(ieltsSec).getAllByRole("button", { name: /Vào thi/i })).toHaveLength(16);
    });

    const swSec = document.querySelector(
      '[data-exam-category="speaking-writing"]'
    ) as HTMLElement;
    expect(within(swSec).getByText("Mục này chưa có đề thi phù hợp.")).toBeInTheDocument();

    // Click Xem tất cả opens full grid for ielts-academic with 16 items & back link
    fireEvent.click(within(ieltsSec).getByRole("link", { name: /Xem tất cả/i }));
    await waitFor(() => {
      expect(screen.getByRole("link", { name: /Tất cả bộ đề/i })).toBeInTheDocument();
      expect(screen.getAllByRole("button", { name: /Vào thi/i })).toHaveLength(16);
    });
    expect(window.location.search).toContain("category=ielts-academic");
  });

  it("isolates horizontal tail loadMore failure with Retry and restores multi-page SWR at 0ms", async () => {
    const ExamPrepPage = (await import("@/app/(dashboard)/study/exam-prep/page")).default;
    const failPage2Set = new Set(["ielts-academic"]);
    let examCalls = 0;

    await createExamFetchMock({
      failPage2Categories: failPage2Set,
      onApiCall: (u) => {
        if (u.includes("/api/exams")) examCalls += 1;
      },
    });

    const first = render(<ExamPrepPage />);
    await waitFor(() => {
      const ieltsSec = document.querySelector('[data-exam-category="ielts-academic"]') as HTMLElement;
      expect(within(ieltsSec).getByText("1/4")).toBeInTheDocument();
    });

    const ieltsSec = document.querySelector('[data-exam-category="ielts-academic"]') as HTMLElement;
    fireEvent.click(
      within(ieltsSec).getByRole("button", { name: /Lướt phải IELTS Academic/i })
    );

    await waitFor(() => {
      expect(within(ieltsSec).getByRole("alert")).toHaveTextContent(
        "Chưa tải thêm được bộ đề tiếp theo."
      );
    });

    failPage2Set.clear();
    fireEvent.click(within(ieltsSec).getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      expect(within(ieltsSec).queryByRole("alert")).toBeNull();
      expect(within(ieltsSec).getAllByRole("button", { name: /Vào thi/i })).toHaveLength(16);
    });

    // Remounting preserves both page 1 and page 2 (16/16) synchronously with zero extra API calls
    const callsBeforeRemount = examCalls;
    first.unmount();
    const second = render(<ExamPrepPage />);
    const ieltsRemounted = document.querySelector(
      '[data-exam-category="ielts-academic"]'
    ) as HTMLElement;
    expect(within(ieltsRemounted).getAllByRole("button", { name: /Vào thi/i })).toHaveLength(16);
    expect(examCalls).toBe(callsBeforeRemount);
    second.unmount();
  });

  it("enforces strict top-down reveal order and isolates HTTP 500 error with Retry", async () => {
    const ExamPrepPage = (await import("@/app/(dashboard)/study/exam-prep/page")).default;
    let resolveRow1!: () => void;
    const row1Gate = new Promise<void>((res) => {
      resolveRow1 = res;
    });
    const failSet = new Set(["ielts-academic"]);

    await createExamFetchMock({
      deferredByCategory: { "toeic-lr": row1Gate },
      failCategories: failSet,
    });

    render(<ExamPrepPage />);

    await waitFor(() => {
      const s2 = document.querySelector('[data-exam-category="ielts-academic"]') as HTMLElement;
      expect(s2.querySelectorAll('[data-testid="exam-card-skeleton"]').length).toBeGreaterThan(0);
    });
    const s3Locked = document.querySelector(
      '[data-exam-category="speaking-writing"]'
    ) as HTMLElement;
    expect(s3Locked.querySelectorAll('[data-testid="exam-card-skeleton"]').length).toBeGreaterThan(0);

    resolveRow1();

    await waitFor(() => {
      const s2 = document.querySelector('[data-exam-category="ielts-academic"]') as HTMLElement;
      expect(within(s2).getByRole("alert")).toBeInTheDocument();
      const s3 = document.querySelector(
        '[data-exam-category="speaking-writing"]'
      ) as HTMLElement;
      expect(s3.querySelector('[data-section-layout="speaking-writing"]')).toBeTruthy();
    });

    failSet.clear();
    const s2Err = document.querySelector('[data-exam-category="ielts-academic"]') as HTMLElement;
    fireEvent.click(within(s2Err).getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      const s2 = document.querySelector('[data-exam-category="ielts-academic"]') as HTMLElement;
      expect(s2.querySelector('[data-section-layout="ielts-academic"]')).toBeTruthy();
    });
  });

  it("enforces all 7 SWR + sessionStorage caching rules (0ms remount, F5 hydration, 5m stale + 500 preservation, auth guard, account switch abort/purge, mutation invalidation, safe storage)", async () => {
    const ExamPrepPage = (await import("@/app/(dashboard)/study/exam-prep/page")).default;
    const {
      EXAM_CATEGORIES_SESSION_KEY,
      EXAM_PAGES_SESSION_KEY,
      EXAM_CATALOG_STALE_TIME_MS,
      useExamCatalogStore,
      buildExamCategoryPageCacheKey,
    } = await import("@/stores/examCatalogStore");
    const { pickExamPaperCatalogCard } = await import(
      "@/features/exam-prep/data/examCatalogTaxonomy"
    );
    const { useUserStore } = await import("@/stores/userStore");

    let catalogApiCalls = 0;
    let shouldFailToeic = false;
    await createExamFetchMock({
      attemptScores: { toeic_lr_2026_01: 865 },
      onApiCall: (url) => {
        if (url.includes("/api/exams")) catalogApiCalls += 1;
      },
      failCategories: {
        has: (c: string) => shouldFailToeic && c === "toeic-lr",
      } as unknown as Set<string>,
    });

    useUserStore.setState({
      user: makeTestUser("user_alpha", "alpha@xp.dev"),
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });

    // Rule 1 & 7: Cold load fetches API & stores light cards (no questions array)
    const first = render(<ExamPrepPage />);
    await waitFor(() => {
      expect(screen.getByText("865 đ")).toBeInTheDocument();
    });
    const callsAfterFirst = catalogApiCalls;
    expect(callsAfterFirst).toBeGreaterThan(0);

    const rawPages = sessionStorage.getItem(EXAM_PAGES_SESSION_KEY) || "";
    expect(rawPages).toContain("toeic_lr_2026_01");
    expect(rawPages).not.toContain('"questions"');

    // Remount renders synchronously 0ms with 0 extra catalog API calls
    first.unmount();
    const second = render(<ExamPrepPage />);
    expect(screen.getByText("865 đ")).toBeInTheDocument();
    expect(catalogApiCalls).toBe(callsAfterFirst);
    second.unmount();

    // Rule 2 & 4: SSR render & unresolved auth F5 hydration hides cached attempt score
    const guestKey = buildExamCategoryPageCacheKey({
      category: "toeic-lr",
      type: "ALL",
      search: "",
      limit: 15,
      userId: null,
    });
    const alphaKey = buildExamCategoryPageCacheKey({
      category: "toeic-lr",
      type: "ALL",
      search: "",
      limit: 15,
      userId: "user_alpha",
    });
    const parsedPages = JSON.parse(rawPages);
    parsedPages[guestKey] = { ...parsedPages[alphaKey], userId: null };
    sessionStorage.setItem(EXAM_PAGES_SESSION_KEY, JSON.stringify(parsedPages));

    useExamCatalogStore.setState({
      hasClientHydrated: false,
      categoriesByKey: {},
      categoryExamsCache: {},
    });
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: false,
      hasCheckedSession: false,
    });

    const { renderToString } = await import("react-dom/server");
    const ssrHtml = renderToString(<ExamPrepPage />);
    expect(ssrHtml).not.toContain("865 đ");
    const unresolvedMount = render(<ExamPrepPage />);
    expect(screen.queryByText("865 đ")).toBeNull();
    unresolvedMount.unmount();

    // Rule 3: Stale (> 5m) keeps cards rendered & preserves stale data when background 500s
    const expiredTs = Date.now() - EXAM_CATALOG_STALE_TIME_MS - 60_000;
    parsedPages[alphaKey].timestamp = expiredTs;
    const rawCats = JSON.parse(sessionStorage.getItem(EXAM_CATEGORIES_SESSION_KEY) || "{}");
    for (const k of Object.keys(rawCats)) rawCats[k].timestamp = expiredTs;
    sessionStorage.setItem(EXAM_PAGES_SESSION_KEY, JSON.stringify(parsedPages));
    sessionStorage.setItem(EXAM_CATEGORIES_SESSION_KEY, JSON.stringify(rawCats));

    useUserStore.setState({
      user: makeTestUser("user_alpha", "alpha@xp.dev"),
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
    shouldFailToeic = true;
    useExamCatalogStore.setState({
      hasClientHydrated: false,
      categoriesByKey: {},
      categoryExamsCache: {},
    });

    const third = render(<ExamPrepPage />);
    await waitFor(() => {
      expect(screen.getByText("865 đ")).toBeInTheDocument();
    });
    expect(document.querySelector('[data-exam-category="toeic-lr"] [role="alert"]')).toBeNull();
    third.unmount();
    shouldFailToeic = false;

    // Rule 5: Switching accounts A -> B clears sessionStorage & aborts in-flight requests
    const prevEpoch = useExamCatalogStore.getState().requestEpoch;
    act(() => {
      useExamCatalogStore.getState().resetUserSession("user_alpha");
      useUserStore.getState().setUserPayload(makeTestUser("user_beta", "beta@xp.dev"));
    });
    await waitFor(() => {
      expect(useExamCatalogStore.getState().requestEpoch).toBeGreaterThan(prevEpoch);
      expect(sessionStorage.getItem(EXAM_PAGES_SESSION_KEY)).toBeNull();
    });

    // Rule 6 & 7: Post-submit activeMode="REPORT" still mounts Hub, markExamCachesStale keeps stale cards visible, and corrupted JSON is safe
    act(() => {
      useExamCatalogStore.getState().setLastSubmittedResult(
        {
          examId: "toeic_lr_2026_01",
          examTitle: "ETS TOEIC 2026",
          examType: "TOEIC_LR",
          totalQuestions: 10,
          answeredCount: 10,
          scaledScore: 910,
          maxScore: 990,
          accuracyPercent: 90,
          correctCount: 9,
          incorrectCount: 1,
          skippedCount: 0,
          avgTimePerQuestion: 12,
          timeSpentSeconds: 120,
          xpAwarded: 40,
          coinsAwarded: 15,
          partAnalysis: [],
          questionResults: [],
          strengths: [],
          weaknesses: [],
          recommendations: [],
        },
        null,
        "user_beta"
      );
      useExamCatalogStore.getState().markExamCachesStale("toeic_lr_2026_01");
    });
    const betaRender = render(<ExamPrepPage />);
    await waitFor(() => {
      const s1 = document.querySelector('[data-exam-category="toeic-lr"]') as HTMLElement;
      expect(s1.querySelector('[data-section-layout="toeic-lr"]')).toBeTruthy();
      expect(useExamCatalogStore.getState().activeMode).toBe("HUB");
    });
    const betaSnap = useExamCatalogStore.getState().getCachedExamCategoryPapersSnapshot({
      category: "toeic-lr",
      type: "ALL",
      search: "",
      limit: 15,
      userId: "user_beta",
    });
    expect(betaSnap?.data.exams.length).toBeGreaterThan(0);
    betaRender.unmount();

    sessionStorage.setItem(EXAM_PAGES_SESSION_KEY, "{broken");
    useExamCatalogStore.setState({ hasClientHydrated: false });
    expect(() => useExamCatalogStore.getState().hydrateExamSessionCaches()).not.toThrow();

    const stripped = pickExamPaperCatalogCard({
      id: "x1",
      title: "Sample",
      type: "TOEIC_LR",
      level: "Intermediate",
      timeLimitMinutes: 120,
      totalQuestions: 200,
      maxScore: 990,
      description: "Desc",
      categoryBadge: "TOEIC L&R",
      tags: [],
      supportedSkills: ["LISTENING", "READING"],
      questions: [{ id: "q1", explanation: "huge text" }],
    });
    expect("questions" in (stripped as unknown as Record<string, unknown>)).toBe(false);
  });
});
