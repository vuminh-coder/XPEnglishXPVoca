// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const navMocks = vi.hoisted(() => {
  const store = new Map<string, string>();
  const storageMock: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
  if (typeof window !== "undefined") {
    Object.defineProperty(window, "localStorage", {
      writable: true,
      configurable: true,
      value: storageMock,
    });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
    window.scrollTo = vi.fn();
  }
  Object.defineProperty(globalThis, "localStorage", {
    writable: true,
    configurable: true,
    value: storageMock,
  });
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
  if (typeof Element !== "undefined" && !Element.prototype.scrollTo) {
    Element.prototype.scrollTo = () => {};
  }

  return {
    pathname: "/study/practice",
    searchParams: new URLSearchParams(),
    push: vi.fn(),
    replace: vi.fn(),
    storageMock,
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => navMocks.pathname,
  useSearchParams: () => navMocks.searchParams,
  useRouter: () => ({
    push: navMocks.push,
    replace: navMocks.replace,
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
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
    ...rest
  }: {
    src: string;
    alt: string;
    [key: string]: unknown;
  }) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} {...(rest as React.ImgHTMLAttributes<HTMLImageElement>)} />;
  },
}));

import Sidebar from "@/shared/components/layout/Sidebar";
import BottomNav from "@/shared/components/layout/BottomNav";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs/StudySuiteNavTabs";
import PracticePage from "@/app/(dashboard)/study/practice/page";
import VocabularyUnifiedPage from "@/app/(dashboard)/vocabulary/page";
import WordLinkClient from "@/app/(dashboard)/study/word-link/WordLinkClient";
import SentenceBuilderClient from "@/app/(dashboard)/study/sentence-builder/SentenceBuilderClient";
import { useUiStore } from "@/stores/uiStore";
import { PracticeScoreCard } from "@/features/practice/components/PracticeScoreCard";
import {
  resolveThemeDeck,
  resolveSmartDeck,
  resolveStudioReturnTarget,
} from "@/features/practice";

describe("Unified Luyện Từ & Câu Hub + 100dvh Focus Studio", () => {
  beforeEach(() => {
    navMocks.storageMock.clear();
    navMocks.push.mockReset();
    navMocks.replace.mockReset();
    navMocks.pathname = "/study/practice";
    navMocks.searchParams = new URLSearchParams();
    useUiStore.setState({
      sidebarCollapsed: false,
      hideBottomNav: false,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("1. Consolidates Sidebar & StudySuiteNavTabs into a single 'Luyện Từ & Câu' entry at /vocabulary", async () => {
    render(<Sidebar />);

    await waitFor(() => {
      expect(screen.getByText("Luyện Từ & Câu")).toBeInTheDocument();
    });
    expect(screen.queryByText("Danh sách từ")).not.toBeInTheDocument();
    expect(screen.queryByText("Nối từ")).not.toBeInTheDocument();
    expect(screen.queryByText("Ghép câu")).not.toBeInTheDocument();
    expect(screen.getByText("Luyện Từ & Câu").closest("a")).toHaveAttribute("href", "/vocabulary");

    cleanup();
    // On /study/word-link, 'Luyện Từ & Câu' is marked active (rendered as active span, not inactive link)
    navMocks.pathname = "/study/word-link";
    render(<StudySuiteNavTabs />);
    expect(screen.getByText("Luyện Từ & Câu").closest("a")).toBeNull();

    cleanup();
    // On /study/reading, 'Luyện Từ & Câu' links cleanly to /vocabulary
    navMocks.pathname = "/study/reading";
    render(<StudySuiteNavTabs />);
    const practiceTab = screen.getByText("Luyện Từ & Câu").closest("a");
    expect(practiceTab).toHaveAttribute("href", "/vocabulary");
  });

  it("2. Opens unified 11-category / 219-theme Catalog Hub on bare /vocabulary without collapsing Sidebar or hiding BottomNav", async () => {
    const [
      { onTestFinished, vi },
      { waitFor },
      { getDefaultVocabCategoriesForLevel, mergeDbAndCuratedVocabularyThemes },
      { matchThemeSearch },
      { useVocabularyCatalogStore },
    ] = await Promise.all([
      import("vitest"),
      import("@testing-library/react"),
      import("@/features/vocabulary/data/vocabularyCatalogTaxonomy"),
      import("@/features/vocabulary/utils/vietnameseSearchUtils"),
      import("@/stores/vocabularyCatalogStore"),
    ]);
    useVocabularyCatalogStore.getState().invalidateCache("all");
    useVocabularyCatalogStore.setState({ hasClientHydrated: false });
    const catalogBank = mergeDbAndCuratedVocabularyThemes([]);
    const origFetch = globalThis.fetch;
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const urlStr =
        typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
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
        return new Response(
          JSON.stringify({
            success: true,
            categories: getDefaultVocabCategoriesForLevel(level, tab),
            totalThemes: catalogBank.length,
            startedThemesCount: 0,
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
        let items = catalogBank;
        if (category !== "all" && category !== "started") {
          items = items.filter((t) => t.categorySlug === category);
        }
        if (level === "basic") items = items.filter((t) => t.tier === "basic");
        else if (level === "advanced") items = items.filter((t) => t.tier === "advanced");
        if (search) items = items.filter((t) => matchThemeSearch(t, search));
        return new Response(
          JSON.stringify({
            success: true,
            category,
            total: items.length,
            page,
            limit,
            hasMore: skip + limit < items.length,
            themes: items.slice(skip, skip + limit),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return origFetch(input, init);
    });
    onTestFinished(() => fetchSpy.mockRestore());
    navMocks.pathname = "/vocabulary";
    navMocks.searchParams = new URLSearchParams();

    render(
      <>
        <VocabularyUnifiedPage />
        <BottomNav />
      </>
    );

    expect(
      screen.getByRole("heading", { name: /Luyện Từ & Câu/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/11 chủ đề · 219 bài/i)).toBeInTheDocument();
    expect(screen.queryByText(/Xem tất cả/i)).toBeNull();

    // Verify 3 Unboxed Underline Macro Tabs
    expect(screen.getByRole("tab", { name: /Ôn từ/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    const wordLinkTab = screen.getByRole("tab", { name: /Nối từ/i });
    const sentenceTab = screen.getByRole("tab", { name: /Ghép câu/i });
    expect(wordLinkTab).toBeInTheDocument();
    expect(sentenceTab).toBeInTheDocument();

    // Verify Unboxed Priority Spotlight (Single Primary CTA) + 3 Smart Practice Ledger Rows (zero truncation)
    const quickSection = screen.getByLabelText("Bộ luyện nhanh thông minh");
    expect(quickSection).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Tiếp tục Unit 1/i })).toHaveAttribute(
      "href",
      expect.stringContaining("/vocabulary?theme=")
    );
    expect(screen.getByText(/Từ hay sai & dễ nhầm/i)).toBeInTheDocument();
    expect(screen.getByText(/Sổ từ đã lưu của tôi/i)).toBeInTheDocument();
    expect(screen.getByText(/Đề phản xạ tổng hợp/i)).toBeInTheDocument();
    expect(quickSection.innerHTML).not.toContain("truncate");
    expect(quickSection.innerHTML).not.toContain("rounded-xl bg-surface border border-theme");

    // Sidebar stays expanded & Mobile BottomNav stays visible on Catalog Hub
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);
    expect(useUiStore.getState().hideBottomNav).toBe(false);
    expect(screen.getByRole("navigation", { name: /Mobile navigation/i })).toBeInTheDocument();

    // Messenger-pill search input & clear action on Catalog Hub
    const searchInput = document.getElementById("practice-hub-search") as HTMLInputElement;
    expect(searchInput).not.toBeNull();
    expect(searchInput.className).toContain("rounded-full");
    expect(searchInput.className).toContain("bg-surface-input");
    fireEvent.change(searchInput, { target: { value: "Gia đình" } });
    const clearBtn = screen.getByRole("button", { name: "Xóa từ khóa tìm kiếm" });
    expect(clearBtn.className).toContain("rounded-full");
    fireEvent.click(clearBtn);
    expect(searchInput.value).toBe("");

    // Switching hub tab updates topic links to open directly in Nối từ on /vocabulary
    fireEvent.click(wordLinkTab);
    expect(wordLinkTab).toHaveAttribute("aria-selected", "true");
    const advancedFilterTab = screen.getByRole("tab", { name: /Nâng cao \(B1–C2\)/i });
    fireEvent.click(advancedFilterTab);

    // Advanced theme t1 ("Gia Đình & Người Thân") is now accessible for Nối từ!
    await waitFor(() => {
      const links = screen
        .getAllByRole("link")
        .filter((a) => a.getAttribute("href")?.includes("theme=t1"));
      expect(links.length).toBeGreaterThan(0);
    });
    const advThemeLinks = screen
      .getAllByRole("link")
      .filter((a) => a.getAttribute("href")?.includes("theme=t1"));
    expect(advThemeLinks.length).toBeGreaterThan(0);
    expect(advThemeLinks[0].getAttribute("href")).toContain("/vocabulary?theme=t1");
    expect(advThemeLinks[0].getAttribute("href")).toContain("tab=word-link");
    expect(advThemeLinks[0].getAttribute("href")).toContain("from=hub");
  });

  it("3. Resolves Advanced B1-C2 themes (155 topics) & Smart Decks without polluting Roadmap Unit 1", () => {
    const advDeck = resolveThemeDeck("t1", null);
    expect(advDeck.themeId).toBe("t1");
    expect(advDeck.pool.length).toBeGreaterThan(10);
    expect(advDeck.roadmapUnitNumber).toBeUndefined();
    expect(["B1", "B2", "C1", "C2"]).toContain(advDeck.levelLabel);

    const randomDeck = resolveSmartDeck("random", [], "seed_2026");
    expect(randomDeck.pool).toHaveLength(25);
    expect(randomDeck.roadmapUnitNumber).toBeUndefined();

    // Context-aware return targets point back cleanly to canonical /vocabulary
    expect(
      resolveStudioReturnTarget({ unit: null, from: "hub", theme: "t1", activeTab: "word-link" })
    ).toEqual({
      href: "/vocabulary?tab=word-link",
      label: "Chọn bài khác",
      isFromRoadmap: false,
    });

    expect(
      resolveStudioReturnTarget({ unit: 3, from: null, theme: "t_basic_family", activeTab: "vocab" })
    ).toEqual({
      href: "/roadmap?unit=3",
      label: "Tiếp tục Lộ trình",
      isFromRoadmap: true,
    });

    expect(
      resolveStudioReturnTarget({ unit: null, from: "vocab", theme: "t1", activeTab: "sentence" })
    ).toEqual({
      href: "/vocabulary?tab=sentence",
      label: "Chọn bài khác",
      isFromRoadmap: false,
    });
  });

  it("4. Opens 100dvh Studio for Hub-selected theme on /vocabulary, supports 0ms switching across 7 modes including AI Coach, and exits cleanly", async () => {
    navMocks.pathname = "/vocabulary";
    navMocks.searchParams = new URLSearchParams(
      "theme=t1&tab=vocab&part=1&totalParts=2&from=hub"
    );

    render(<VocabularyUnifiedPage />);

    // Collapses sidebar in Studio mode
    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    expect(useUiStore.getState().hideBottomNav).toBe(true);

    // Unified 7-mode underline bar is visible (6 drills + AI Coach)
    expect(screen.getByRole("tab", { name: "Trắc nghiệm" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Flashcard" })).toBeInTheDocument();
    const aiCoachBtn = screen.getByRole("tab", { name: "AI Coach" });
    expect(aiCoachBtn).toBeInTheDocument();
    const wordLinkModeBtn = screen.getByRole("tab", { name: "Nối từ" });
    const sentenceModeBtn = screen.getByRole("tab", { name: "Ghép câu" });

    // Switch 0ms in-place to AI Coach
    fireEvent.click(aiCoachBtn);
    expect(await screen.findByLabelText(/Đặt câu hỏi về chủ đề/i)).toHaveAttribute(
      "id",
      "vocab-ai-input"
    );

    // Switch 0ms in-place to Word Link
    fireEvent.click(wordLinkModeBtn);
    await waitFor(() => {
      expect(screen.getByTestId("wordlink-topic-badge")).toBeInTheDocument();
    });

    // Switch 0ms in-place to Sentence Builder
    fireEvent.click(screen.getByRole("tab", { name: "Ghép câu" }));
    await waitFor(() => {
      expect(screen.getByTestId("sentencebuilder-topic-badge")).toBeInTheDocument();
    });
    void sentenceModeBtn;

    // Exit [X] returns to /vocabulary?tab=sentence (NOT /roadmap!)
    const exitBtn = screen.getByRole("button", { name: /Thoát bài/i });
    fireEvent.click(exitBtn);
    expect(navMocks.push).toHaveBeenCalledWith("/vocabulary?tab=sentence");
  });

  it("5. Preserves 0ms direct entry & /roadmap?unit=N exit when launched from Roadmap, and redirects bare legacy routes to /vocabulary Hub", () => {
    // Bare /study/word-link redirects to unified /vocabulary Hub with tab=word-link
    navMocks.pathname = "/study/word-link";
    navMocks.searchParams = new URLSearchParams("");
    render(<WordLinkClient />);
    expect(navMocks.replace).toHaveBeenCalledWith("/vocabulary?tab=word-link");
    cleanup();

    // Bare /study/sentence-builder redirects to unified /vocabulary Hub with tab=sentence
    navMocks.pathname = "/study/sentence-builder";
    navMocks.searchParams = new URLSearchParams("");
    render(<SentenceBuilderClient />);
    expect(navMocks.replace).toHaveBeenCalledWith("/vocabulary?tab=sentence");
    cleanup();

    // Explicit Roadmap Stage 1 launch enters Studio directly and [X] returns to /roadmap?unit=4
    navMocks.pathname = "/study/practice";
    navMocks.searchParams = new URLSearchParams(
      "theme=t_basic_numbers_time&unit=4&part=1&totalParts=2&subMode=flashcard"
    );
    render(<PracticePage />);

    const roadmapExitBtn = screen.getByRole("button", { name: /Tiếp tục Lộ trình/i });
    fireEvent.click(roadmapExitBtn);
    expect(navMocks.push).toHaveBeenCalledWith("/roadmap?unit=4");
  });

  it("6. PracticeScoreCard keeps 3D Mascot above a unified Dashboard-style summary sheet with hairline metrics and single Primary CTA", () => {
    const onRestart = vi.fn();
    const onNextPart = vi.fn();
    const { container } = render(
      <PracticeScoreCard
        totalWords={15}
        totalEarnedXp={150}
        elapsedTime={69}
        formatElapsedTime={(s) =>
          `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
        }
        correctCount={15}
        currentPart={1}
        totalParts={2}
        hasNextPart={true}
        nextPartNumber={2}
        onRestartSession={onRestart}
        onNextPart={onNextPart}
      />
    );

    expect(container.querySelector('[data-testid="companion-mascot-3d"]')).not.toBeNull();
    const sheet = screen.getByTestId("practice-summary-sheet");
    expect(sheet.className).toContain("rounded-2xl");
    expect(sheet.className).toContain("bg-surface");
    expect(sheet.className).toContain("divide-y");

    expect(screen.getByText("Hoàn thành Phần 1/2")).toBeInTheDocument();
    expect(screen.getByText("15/15 từ vựng")).toBeInTheDocument();
    expect(screen.getByText("Tổng kết buổi luyện tập")).toBeInTheDocument();
    expect(screen.getByText("+150")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("01:09")).toBeInTheDocument();

    // No separate 3 pastel boxes; single hairline divide-x strip
    expect(sheet.innerHTML).not.toContain("bg-amber-50/75");
    expect(sheet.innerHTML).not.toContain("bg-emerald-50/75");

    const restartBtn = screen.getByRole("button", { name: "Luyện lại phần này" });
    const nextBtn = screen.getByRole("button", { name: "Sang Phần 2" });
    expect(nextBtn.className).toContain("bg-brand");
    expect(nextBtn.className).not.toContain("uppercase");
    expect(restartBtn.className).not.toContain("uppercase");

    fireEvent.click(restartBtn);
    fireEvent.click(nextBtn);
    expect(onRestart).toHaveBeenCalledTimes(1);
    expect(onNextPart).toHaveBeenCalledTimes(1);
  });
});
