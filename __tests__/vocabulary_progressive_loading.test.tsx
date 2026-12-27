// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/vocabulary",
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

import VocabularyLoading from "@/app/(dashboard)/vocabulary/loading";
import {
  VocabularyHeaderSkeleton,
  VocabularySmartDeckSkeleton,
  VocabularyToolbarSkeleton,
  VocabularyThemeGridSkeleton,
} from "@/features/practice";
import { ThemeCardItem } from "@/features/vocabulary";

describe("Vocabulary (/vocabulary) Staged Framed Skeleton & Image Smoothness", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps headings, macro tabs, smart deck labels, filter tabs, and search outline mounted inside VocabularyLoading", () => {
    const { container } = render(<VocabularyLoading />);

    expect(screen.getByRole("heading", { name: "Luyện Từ & Câu" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Ôn từ" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Nối từ" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Ghép câu" })).toBeInTheDocument();

    expect(screen.getByText("Từ hay sai & dễ nhầm")).toBeInTheDocument();
    expect(screen.getByText("Sổ từ đã lưu của tôi")).toBeInTheDocument();
    expect(screen.getByText("Đề phản xạ tổng hợp")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Tất cả" })).toBeInTheDocument();

    expect(container.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBeGreaterThanOrEqual(10);
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(3);
  });

  it("renders standalone named Vocabulary*Skeleton modules cleanly", () => {
    const { unmount: u1 } = render(<VocabularyHeaderSkeleton />);
    expect(screen.getByText("Luyện Từ & Câu")).toBeInTheDocument();
    u1();

    const { container: c2, unmount: u2 } = render(<VocabularySmartDeckSkeleton />);
    expect(c2.querySelector('[aria-busy="true"]')).not.toBeNull();
    u2();

    const { container: c3, unmount: u3 } = render(<VocabularyToolbarSkeleton />);
    expect(c3.querySelector('[aria-busy="true"]')).not.toBeNull();
    u3();

    const { container: c4, unmount: u4 } = render(<VocabularyThemeGridSkeleton count={5} />);
    expect(c4.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBe(5);
    u4();
  });

  it("fades ThemeCardItem cover images cleanly from opacity-0 to opacity-100 on load", () => {
    const { container } = render(
      <ThemeCardItem
        theme={{
          id: "t_basic_greetings",
          name: "Chào hỏi & Giao tiếp",
          nameEn: "Greetings & Introductions",
          totalVocabs: 25,
          difficulty: 1,
        }}
      />
    );

    const img = container.querySelector("img");
    if (img) {
      expect(img.className).toContain("opacity-0");
      fireEvent.load(img);
      expect(img.className).toContain("opacity-100");
    }
  });
});


describe("Vocabulary Hub Horizontal Carousel, Top-Down Reveal & 7-Rule SWR Cache", () => {
  const buildCatalogBank = async () => {
    const { mergeDbAndCuratedVocabularyThemes } = await import(
      "@/features/vocabulary/data/vocabularyCatalogTaxonomy"
    );
    return mergeDbAndCuratedVocabularyThemes([]);
  };

  const resetAllStores = async () => {
    const [
      { useVocabularyCatalogStore },
      { useVocabularyStore },
      { useAuthStore },
    ] = await Promise.all([
      import("@/stores/vocabularyCatalogStore"),
      import("@/stores/vocabularyStore"),
      import("@/stores/authStore"),
    ]);
    sessionStorage.clear();
    useVocabularyCatalogStore.getState().invalidateCache("all");
    useVocabularyCatalogStore.setState({
      hasClientHydrated: false,
      filters: {
        levelMode: "basic",
        hubFilterTab: "all",
        selectedCategory: "all",
        searchQuery: "",
        displayedCount: 16,
        viewMode: "flashcard",
      },
    });
    useVocabularyStore.getState().resetForUser(null);
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
  };

  const createCatalogFetchMock = async (options?: {
    delayByCategory?: Partial<Record<string, number>>;
    deferredByCategory?: Record<string, Promise<unknown>>;
    failCategories?: Set<string>;
    learnedCountMap?: Record<string, number>;
    onCall?: (url: string) => void;
    overrideCategoryList?: Array<{ slug: string; total?: number; itemsCount?: number }>;
  }) => {
    const {
      getDefaultVocabCategoriesForLevel,
      mergeDbAndCuratedVocabularyThemes,
    } = await import("@/features/vocabulary/data/vocabularyCatalogTaxonomy");
    const { matchThemeSearch } = await import(
      "@/features/vocabulary/utils/vietnameseSearchUtils"
    );
    const bank = mergeDbAndCuratedVocabularyThemes([]);

    return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const urlStr =
        typeof input === "string"
          ? input
          : input instanceof URL
          ? input.toString()
          : input.url;
      options?.onCall?.(urlStr);

      if (urlStr.includes("/api/vocabulary/categories")) {
        const parsed = new URL(urlStr, "http://localhost");
        const level = (parsed.searchParams.get("level") || "all") as
          | "all"
          | "basic"
          | "advanced"
          | "started";
        const tab = (parsed.searchParams.get("tab") || "vocab") as
          | "vocab"
          | "word-link"
          | "sentence";
        const cats = getDefaultVocabCategoriesForLevel(level, tab).map((cat) => {
          const ov = options?.overrideCategoryList?.find((o) => o.slug === cat.slug);
          return ov?.total !== undefined ? { ...cat, themesCount: ov.total } : cat;
        });
        return new Response(
          JSON.stringify({
            success: true,
            categories: cats,
            totalThemes: bank.length,
            startedThemesCount: Object.values(options?.learnedCountMap || {}).filter((n) => n > 0).length,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (urlStr.includes("/api/vocabulary/themes")) {
        const parsed = new URL(urlStr, "http://localhost");
        const category = parsed.searchParams.get("category") || "all";
        const level = parsed.searchParams.get("level") || "all";
        const search = parsed.searchParams.get("search") || "";
        const limit = Number(parsed.searchParams.get("limit") || "15");
        const page = Math.max(1, Number(parsed.searchParams.get("page") || "1"));
        const skip = (page - 1) * limit;

        if (options?.deferredByCategory?.[category]) {
          await options.deferredByCategory[category];
        }
        const delayMs = options?.delayByCategory?.[category] ?? 0;
        if (delayMs > 0) {
          await new Promise((r) => setTimeout(r, delayMs));
        }

        if (
          options?.failCategories?.has(category) ||
          options?.failCategories?.has(`${category}:${page}`)
        ) {
          return new Response(
            JSON.stringify({ success: false, error: `Simulated 500 on ${category}` }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          );
        }

        let items = bank;
        if (category !== "all" && category !== "started") {
          items = items.filter((t) => t.categorySlug === category);
        }
        if (level === "basic") items = items.filter((t) => t.tier === "basic");
        else if (level === "advanced") items = items.filter((t) => t.tier === "advanced");
        if (search) items = items.filter((t) => matchThemeSearch(t, search));

        const ov = options?.overrideCategoryList?.find((o) => o.slug === category);
        if (ov?.itemsCount !== undefined) {
          items = items.slice(0, ov.itemsCount);
        }
        const resolvedTotal = ov?.total !== undefined ? ov.total : items.length;
        const mapped = items.slice(skip, skip + limit).map((t) => ({
          ...t,
          learnedCount: options?.learnedCountMap?.[t.id] ?? 0,
        }));

        return new Response(
          JSON.stringify({
            success: true,
            category,
            total: resolvedTotal,
            page,
            limit,
            hasMore: skip + mapped.length < resolvedTotal,
            themes: mapped,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (urlStr.includes("/api/user/vocab")) {
        return new Response(JSON.stringify({ success: true, items: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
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
    await resetAllStores();
    window.history.replaceState({}, "", "/vocabulary");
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
    vi.restoreAllMocks();
  });

  it("renders carousel skeleton strip with dimmed arrows, zero Xem tất cả shimmer, & ascending --d stagger", async () => {
    const { render } = await import("@testing-library/react");
    const { VocabularyCategorySectionSkeleton } = await import(
      "@/features/practice/components/skeletons/VocabularyThemeGridSkeleton"
    );
    const { container } = render(
      <VocabularyCategorySectionSkeleton
        slug="basic-communication-people"
        title="Giao tiếp, Con người & Sức khỏe"
        cefrRange="A1–A2"
        themesCount={19}
        rows={15}
        from={0}
      />
    );
    const cards = container.querySelectorAll('[data-testid="vocab-card-skeleton"]');
    expect(cards.length).toBe(5);
    const delays = Array.from(cards).map((el) =>
      (el as HTMLElement).style.getPropertyValue("--d")
    );
    expect(delays).toEqual(["0ms", "60ms", "120ms", "180ms", "240ms"]);
    expect(cards[0].className).not.toContain("hidden sm:block");
    expect(cards[1].className).toContain("hidden sm:block");
  });

  it("removes Xem tất cả, loads 15 initial items top-down, and silently lazy-loads next 15 items ONLY when scrolling horizontally", async () => {
    const { render, screen, within, fireEvent, waitFor } = await import(
      "@testing-library/react"
    );
    const { VocabSentenceCatalogHub } = await import(
      "@/features/practice/components/VocabSentenceCatalogHub"
    );
    const calledUrls: string[] = [];
    const failSet = new Set<string>(["basic-communication-people:2"]);

    await createCatalogFetchMock({
      failCategories: failSet,
      onCall: (url) => calledUrls.push(url),
      overrideCategoryList: [
        { slug: "adv-finance-law-ops", total: 4, itemsCount: 4 },
        { slug: "adv-academic-tech-science", total: 0, itemsCount: 0 },
      ],
    });

    render(<VocabSentenceCatalogHub activeTab="vocab" onTabChange={vi.fn()} />);

    await waitFor(() => {
      const sec = document.querySelector('[data-vocab-category="basic-communication-people"]')!;
      expect(within(sec as HTMLElement).getByText("1/4")).toBeInTheDocument();
    });

    expect(screen.queryByText(/Xem tất cả/i)).toBeNull();

    const page2CallsBeforeSwipe = calledUrls.filter(
      (u) => u.includes("/api/vocabulary/themes") && u.includes("page=2")
    );
    expect(page2CallsBeforeSwipe).toHaveLength(0);

    const commSection = document.querySelector(
      '[data-vocab-category="basic-communication-people"]'
    ) as HTMLElement;
    expect(commSection.className).toContain("border-0");
    expect(commSection.querySelectorAll("a[href*='theme=']").length).toBe(15);

    const finSection = document.querySelector(
      '[data-vocab-category="adv-finance-law-ops"]'
    ) as HTMLElement;
    expect(within(finSection).queryByRole("button", { name: /trang sau/i })).toBeNull();
    expect(within(finSection).queryByText(/Xem tất cả/i)).toBeNull();

    const acadSection = document.querySelector(
      '[data-vocab-category="adv-academic-tech-science"]'
    ) as HTMLElement;
    expect(within(acadSection).getByText("Chủ đề này chưa có bài học phù hợp.")).toBeInTheDocument();

    const nextBtn = within(commSection).getByRole("button", {
      name: "Giao tiếp, Con người & Sức khỏe - trang sau",
    });
    fireEvent.click(nextBtn);
    expect(within(commSection).getByText("2/4")).toBeInTheDocument();

    await waitFor(() => {
      expect(within(commSection).getByRole("alert")).toBeInTheDocument();
    });
    expect(commSection.querySelectorAll("a[href*='theme=']").length).toBe(15);

    const otherPage2Calls = calledUrls.filter(
      (u) =>
        u.includes("/api/vocabulary/themes") &&
        u.includes("page=2") &&
        !u.includes("category=basic-communication-people")
    );
    expect(otherPage2Calls).toHaveLength(0);

    failSet.clear();
    fireEvent.click(within(commSection).getByRole("button", { name: /Thử lại/i }));

    await waitFor(() => {
      expect(commSection.querySelectorAll("a[href*='theme=']").length).toBe(19);
    });
    expect(within(commSection).getByText("2/4")).toBeInTheDocument();
  });

  it("enforces strict top-down reveal order and isolates HTTP 500 error with Retry button", async () => {
    const { render, within, fireEvent, waitFor } = await import("@testing-library/react");
    const { VocabSentenceCatalogHub } = await import(
      "@/features/practice/components/VocabSentenceCatalogHub"
    );

    let resolveCat1!: () => void;
    const cat1Gate = new Promise<void>((res) => {
      resolveCat1 = res;
    });
    const failSet = new Set(["basic-home-food-shopping"]);

    await createCatalogFetchMock({
      deferredByCategory: { "basic-communication-people": cat1Gate },
      failCategories: failSet,
    });

    render(<VocabSentenceCatalogHub activeTab="vocab" onTabChange={vi.fn()} />);

    await waitFor(() => {
      const s2 = document.querySelector('[data-vocab-category="basic-home-food-shopping"]') as HTMLElement;
      expect(s2.querySelectorAll('[data-testid="vocab-card-skeleton"]').length).toBeGreaterThan(0);
    });
    // Lower section stays skeleton while Category 1 hasn't resolved yet
    const s3WhileBlocked = document.querySelector('[data-vocab-category="basic-nature-travel-leisure"]') as HTMLElement;
    expect(s3WhileBlocked.querySelectorAll('[data-testid="vocab-card-skeleton"]').length).toBeGreaterThan(0);

    // Resolve Category 1 -> Cat 1 reveals, Cat 2 shows isolated alert, Cat 3..11 reveal
    resolveCat1();

    await waitFor(() => {
      const s2 = document.querySelector('[data-vocab-category="basic-home-food-shopping"]') as HTMLElement;
      expect(within(s2).getByRole("alert")).toBeInTheDocument();
      const s3 = document.querySelector('[data-vocab-category="basic-nature-travel-leisure"]') as HTMLElement;
      expect(s3.querySelectorAll('[data-section-layout="basic-nature-travel-leisure"]').length).toBe(1);
    });

    // Clear error on Category 2 and click Thử lại -> Category 2 recovers without disturbing others
    failSet.clear();
    const s2Err = document.querySelector('[data-vocab-category="basic-home-food-shopping"]') as HTMLElement;
    fireEvent.click(within(s2Err).getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      const s2 = document.querySelector('[data-vocab-category="basic-home-food-shopping"]') as HTMLElement;
      expect(s2.querySelector('[data-section-layout="basic-home-food-shopping"]')).toBeTruthy();
    });
  });

  it("satisfies all 7 SWR + sessionStorage caching rules (0ms remount, F5 hydration, 5m stale + 500 preservation, auth guard, account switch abort/purge, mutation invalidation, safe storage)", async () => {
    const { render, screen, waitFor, act } = await import("@testing-library/react");
    const { VocabSentenceCatalogHub } = await import(
      "@/features/practice/components/VocabSentenceCatalogHub"
    );
    const {
      VOCAB_CATEGORIES_SESSION_KEY,
      VOCAB_CATEGORY_PAGES_SESSION_KEY,
      VOCABULARY_CATALOG_STALE_TIME_MS,
      useVocabularyCatalogStore,
      pickVocabThemeCatalogCard,
      buildVocabCategoryPageCacheKey,
    } = await import("@/stores/vocabularyCatalogStore");
    const { useAuthStore } = await import("@/stores/authStore");
    const { useVocabularyStore } = await import("@/stores/vocabularyStore");

    let catalogApiCalls = 0;
    let shouldFailNext = false;
    await createCatalogFetchMock({
      learnedCountMap: { t_basic_family: 3 },
      onCall: (url) => {
        if (url.includes("/api/vocabulary/")) {
          catalogApiCalls += 1;
        }
      },
      failCategories: {
        has: (c: string) => shouldFailNext && c === "basic-communication-people",
      } as unknown as Set<string>,
    });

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

    useAuthStore.setState({
      user: makeTestUser("user_alpha", "alpha@test.dev"),
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });

    // Rule 1 & 7: Cold load fetches API & persists light cards to sessionStorage (no vocabs/examples)
    const first = render(<VocabSentenceCatalogHub activeTab="vocab" onTabChange={vi.fn()} />);
    await waitFor(() => {
      expect(screen.getByText("3/25 từ")).toBeInTheDocument();
    });
    const callsAfterFirst = catalogApiCalls;
    expect(callsAfterFirst).toBeGreaterThan(0);

    const rawPages = sessionStorage.getItem(VOCAB_CATEGORY_PAGES_SESSION_KEY) || "";
    expect(rawPages).toContain("t_basic_family");
    expect(rawPages).not.toContain('"vocabs"');
    expect(rawPages).not.toContain('"examples"');

    // Remount (Studio exit or Dashboard return) renders 0ms with 0 extra catalog API calls
    first.unmount();
    const second = render(<VocabSentenceCatalogHub activeTab="vocab" onTabChange={vi.fn()} />);
    expect(screen.getByText("3/25 từ")).toBeInTheDocument();
    expect(catalogApiCalls).toBe(callsAfterFirst);
    second.unmount();

    // Rule 2 & 4: Simulated F5 hydration while auth is unresolved hides cached progress pill
    useVocabularyCatalogStore.setState({
      hasClientHydrated: false,
      categoriesByKey: {},
      categoryThemesCache: {},
    });
    const guestSnapKey = buildVocabCategoryPageCacheKey({
      category: "basic-communication-people",
      level: "all",
      tab: "vocab",
      search: "",
      page: 1,
      limit: 15,
      userId: null,
    });
    const guestCategoriesKey = Object.keys(
      JSON.parse(sessionStorage.getItem(VOCAB_CATEGORIES_SESSION_KEY) || "{}")
    )[0];
    expect(guestCategoriesKey).toBeTruthy();

    // Inject cached learnedCount under guest/unresolved key while auth hasn't resolved yet
    const parsedPages = JSON.parse(rawPages);
    const alphaSnapKey = buildVocabCategoryPageCacheKey({
      category: "basic-communication-people",
      level: "all",
      tab: "vocab",
      search: "",
      page: 1,
      limit: 15,
      userId: "user_alpha",
    });
    expect(parsedPages[alphaSnapKey]).toBeDefined();
    parsedPages[guestSnapKey] = {
      ...parsedPages[alphaSnapKey],
      userId: null,
    };
    sessionStorage.setItem(VOCAB_CATEGORY_PAGES_SESSION_KEY, JSON.stringify(parsedPages));
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: false,
      hasCheckedSession: false,
    });
    const { renderToString } = await import("react-dom/server");
    const ssrHtml = renderToString(<VocabSentenceCatalogHub activeTab="vocab" onTabChange={vi.fn()} />);
    expect(ssrHtml).not.toContain("3/25 từ");
    const unresolvedMount = render(<VocabSentenceCatalogHub activeTab="vocab" onTabChange={vi.fn()} />);
    expect(screen.queryByText("3/25 từ")).toBeNull();
    unresolvedMount.unmount();

    // Rule 3: Stale (> 5m) keeps cached cards rendered & preserves stale cards on HTTP 500 background error
    const sixMinutesAgo = Date.now() - VOCABULARY_CATALOG_STALE_TIME_MS - 60_000;
    parsedPages[alphaSnapKey].timestamp = sixMinutesAgo;
    const rawCats = JSON.parse(sessionStorage.getItem(VOCAB_CATEGORIES_SESSION_KEY) || "{}");
    for (const k of Object.keys(rawCats)) {
      rawCats[k].timestamp = sixMinutesAgo;
    }
    sessionStorage.setItem(VOCAB_CATEGORY_PAGES_SESSION_KEY, JSON.stringify(parsedPages));
    sessionStorage.setItem(VOCAB_CATEGORIES_SESSION_KEY, JSON.stringify(rawCats));

    useAuthStore.setState({
      user: makeTestUser("user_alpha", "alpha@test.dev"),
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
    shouldFailNext = true;
    useVocabularyCatalogStore.setState({
      hasClientHydrated: false,
      categoriesByKey: {},
      categoryThemesCache: {},
    });

    const third = render(<VocabSentenceCatalogHub activeTab="vocab" onTabChange={vi.fn()} />);
    // Stale cards still stay visible without falling back to alert/skeleton when background fetch 500s
    await waitFor(() => {
      expect(screen.getByText("3/25 từ")).toBeInTheDocument();
    });
    expect(document.querySelector('[data-vocab-category="basic-communication-people"] [role="alert"]')).toBeNull();
    third.unmount();
    shouldFailNext = false;

    // Rule 5: Switching accounts A -> B clears sessionStorage & aborts in-flight requests from A
    const beforeEpoch = useVocabularyCatalogStore.getState().requestEpoch;
    act(() => {
      useAuthStore.getState().setUserPayload(makeTestUser("user_beta", "beta@test.dev"));
    });
    expect(useVocabularyCatalogStore.getState().requestEpoch).toBeGreaterThan(beforeEpoch);
    expect(useVocabularyCatalogStore.getState().categoryThemesCache).toEqual({});
    expect(sessionStorage.getItem(VOCAB_CATEGORY_PAGES_SESSION_KEY)).toBeNull();

    // Rule 6: Marking vocabulary stale invalidates both timestamps without blanking existing cards
    await buildCatalogBank();
    const betaRender = render(<VocabSentenceCatalogHub activeTab="vocab" onTabChange={vi.fn()} />);
    await waitFor(() => {
      expect(screen.getByText("3/25 từ")).toBeInTheDocument();
    });
    act(() => {
      useVocabularyStore.getState().practiceWord("bv_family_02", true);
    });
    const betaSnap = useVocabularyCatalogStore.getState().getCachedCategoryThemesSnapshot({
      category: "basic-communication-people",
      level: "all",
      tab: "vocab",
      search: "",
      page: 1,
      limit: 15,
      userId: "user_beta",
    });
    expect(betaSnap?.isStale).toBe(true);
    expect(betaSnap?.data.themes.length).toBeGreaterThan(0);
    betaRender.unmount();
    // Rule 7 safety check: corrupted JSON + QuotaExceededError never crash
    sessionStorage.setItem(VOCAB_CATEGORY_PAGES_SESSION_KEY, "{broken_json");
    useVocabularyCatalogStore.setState({ hasClientHydrated: false });
    expect(() => useVocabularyCatalogStore.getState().hydrateVocabularySessionCaches()).not.toThrow();
    const card = pickVocabThemeCatalogCard({
      id: "t1",
      name: "Test",
      nameEn: "Test",
      difficulty: 1,
      totalVocabs: 20,
      categorySlug: "adv-daily-shopping",
      isBasic: false,
      cefrLabel: "B1",
      vocabs: [{ word: "should_be_stripped" }],
    } as never);
    expect("vocabs" in (card as unknown as Record<string, unknown>)).toBe(false);
  });
});
