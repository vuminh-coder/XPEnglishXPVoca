// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const navMocks = vi.hoisted(() => {
  const createMemoryStorage = (): Storage => {
    const store = new Map<string, string>();
    return {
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
  };

  const localStore = createMemoryStorage();
  const sessionStore = createMemoryStorage();
  Object.defineProperty(window, "localStorage", {
    writable: true,
    configurable: true,
    value: localStore,
  });
  Object.defineProperty(globalThis, "localStorage", {
    writable: true,
    configurable: true,
    value: localStore,
  });
  Object.defineProperty(window, "sessionStorage", {
    writable: true,
    configurable: true,
    value: sessionStore,
  });
  Object.defineProperty(globalThis, "sessionStorage", {
    writable: true,
    configurable: true,
    value: sessionStore,
  });
  if (typeof Element !== "undefined" && !Element.prototype.scrollTo) {
    Element.prototype.scrollTo = () => {};
  }

  return {
    pathname: "/vocabulary/result",
    searchParams: new URLSearchParams(),
    push: vi.fn(),
    replace: vi.fn(),
    localStore,
    sessionStore,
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
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => {
    const cleanProps = { ...rest } as Record<string, unknown>;
    delete cleanProps.prefetch;
    return (
      <a href={typeof href === "string" ? href : "/"} {...cleanProps}>
        {children}
      </a>
    );
  },
}));

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        return ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => {
          const Tag = (["div", "section", "button", "span", "header"].includes(prop)
            ? prop
            : "div") as keyof React.JSX.IntrinsicElements;
          return React.createElement(Tag, props, children);
        };
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useReducedMotion: () => true,
}));

vi.mock("@/shared/components/feedback", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/shared/components/feedback")>();
  return {
    ...actual,
    CompanionMascot3D: ({ characterId }: { characterId: string }) => (
      <div data-testid="companion-mascot-3d" data-character={characterId} />
    ),
    UserAvatar: ({ name }: { name?: string }) => (
      <div data-testid="user-avatar">{name || "User"}</div>
    ),
  };
});

import VocabularyResultPage from "@/app/(dashboard)/vocabulary/result/page";
import BottomNav from "@/shared/components/layout/BottomNav";
import { UnifiedVocabSentenceStudio } from "@/features/practice/components/UnifiedVocabSentenceStudio";
import {
  PRACTICE_RESULT_SESSION_KEY,
  buildPracticeContextKey,
  savePracticeResultSnapshot,
  type PracticeResultSnapshot,
} from "@/features/practice/utils/practiceResultStorage";
import { usePracticeCatalogStore } from "@/stores/practiceCatalogStore";
import { useUiStore } from "@/stores/uiStore";
import { useUserStore, DEFAULT_LEARNER_USER } from "@/stores/userStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";

describe("/vocabulary/result child subpage & studio handoff", () => {
  beforeEach(() => {
    navMocks.localStore.clear();
    navMocks.sessionStore.clear();
    navMocks.push.mockReset();
    navMocks.replace.mockReset();
    navMocks.pathname = "/vocabulary/result";
    navMocks.searchParams = new URLSearchParams();
    useUiStore.setState({ hideBottomNav: true, sidebarCollapsed: true });
    useUserStore.setState({
      user: DEFAULT_LEARNER_USER,
      isAuthenticated: false,
      hasCheckedSession: true,
    });
    useVocabularyStore.setState({ learned: [], vocabSyncError: null });
    usePracticeCatalogStore.getState().resetForUser(null);
  });

  afterEach(() => {
    cleanup();
  });

  it("renders PracticeScoreCard on /vocabulary/result from sessionStorage snapshot and navigates cleanly on Restart & Next Part", async () => {
    const query = "theme=t_basic_greetings&tab=vocab&part=1&totalParts=2&from=hub";
    navMocks.searchParams = new URLSearchParams(query);

    const snapshot: PracticeResultSnapshot = {
      version: 1,
      createdAt: Date.now(),
      contextKey: buildPracticeContextKey({
        theme: "t_basic_greetings",
        part: 1,
      }),
      themeId: "t_basic_greetings",
      tab: "vocab",
      from: "hub",
      topicLabel: "Chào Hỏi & Giao Tiếp Lịch Sự",
      levelLabel: "A1",
      totalWords: 15,
      correctCount: 15,
      totalEarnedXp: 150,
      elapsedTime: 69,
      currentPart: 1,
      totalParts: 2,
      hasNextPart: true,
      nextPartNumber: 2,
      isCheckpoint: false,
      isCheckpointPassed: false,
      characterIdx: 0,
      studioUrl: `/vocabulary?${query}`,
      nextPartUrl:
        "/vocabulary?theme=t_basic_greetings&tab=vocab&part=2&totalParts=2&from=hub",
      roadmapReturnUrl: "/vocabulary?tab=vocab",
      returnLabel: "Quay lại Kho Từ Vựng",
    };
    savePracticeResultSnapshot(snapshot);

    render(<VocabularyResultPage />);

    await waitFor(() => {
      expect(screen.getByText("Tổng Kết Buổi Luyện Tập!")).toBeInTheDocument();
    });

    // Restores standard chrome on /vocabulary/result
    expect(useUiStore.getState().hideBottomNav).toBe(false);
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);

    // Unboxed metrics & mascot preserved
    expect(screen.getByTestId("companion-mascot-3d")).toBeInTheDocument();
    expect(screen.getByTestId("practice-score-metrics")).toBeInTheDocument();
    expect(screen.getByText("+150")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("01:09")).toBeInTheDocument();
    expect(
      screen.getAllByText(/A1 · Chào Hỏi & Giao Tiếp Lịch Sự · Phần 1\/2/i).length
    ).toBeGreaterThan(0);

    // Back link points to Kho Từ Vựng
    expect(
      screen.getByRole("link", { name: /Quay lại Kho Từ Vựng/i })
    ).toHaveAttribute("href", "/vocabulary?tab=vocab");

    // Next Part & Retry actions reset completed state and route back to /vocabulary studio
    fireEvent.click(screen.getByRole("button", { name: /Sang Phần 2/i }));
    expect(navMocks.push).toHaveBeenCalledWith(
      "/vocabulary?theme=t_basic_greetings&tab=vocab&part=2&totalParts=2&from=hub"
    );

    fireEvent.click(screen.getByRole("button", { name: /Luyện lại phần này/i }));
    expect(navMocks.push).toHaveBeenCalledWith(`/vocabulary?${query}`);
  });

  it("reconstructs result metadata from URL query params when sessionStorage is empty, and shows empty-state recovery CTA when bare", async () => {
    navMocks.searchParams = new URLSearchParams(
      "theme=t_basic_greetings&tab=vocab&part=1&totalParts=2&from=hub"
    );

    render(<VocabularyResultPage />);

    await waitFor(() => {
      expect(screen.getByText("Tổng Kết Buổi Luyện Tập!")).toBeInTheDocument();
    });
    expect(screen.getByText("Hoàn thành Phần 1/2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Sang Phần 2/i }));
    expect(navMocks.push).toHaveBeenCalledWith(
      "/vocabulary?theme=t_basic_greetings&tab=vocab&part=2&totalParts=2&from=hub"
    );

    cleanup();
    navMocks.searchParams = new URLSearchParams();
    render(<VocabularyResultPage />);

    await waitFor(() => {
      expect(screen.getByText("Chưa có dữ liệu tổng kết")).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /Mở Kho Từ Vựng/i })).toHaveAttribute(
      "href",
      "/vocabulary"
    );
  });

  it("redirects UnifiedVocabSentenceStudio to /vocabulary/result and persists snapshot when session finishes", async () => {
    navMocks.pathname = "/vocabulary";
    navMocks.searchParams = new URLSearchParams(
      "theme=t_basic_greetings&tab=vocab&part=1&totalParts=2&from=hub"
    );

    render(<UnifiedVocabSentenceStudio initialMacroTab="vocab" />);

    await waitFor(() => {
      expect(screen.getByTestId("practice-topic-badge")).toBeInTheDocument();
    });

    act(() => {
      usePracticeCatalogStore.setState({
        isCompleted: true,
        totalEarnedXp: 120,
        elapsedTime: 55,
      });
    });

    await waitFor(() => {
      expect(navMocks.replace).toHaveBeenCalledTimes(1);
    });

    const targetUrl = navMocks.replace.mock.calls[0]?.[0] as string;
    expect(targetUrl).toMatch(/^\/vocabulary\/result\?/);
    expect(targetUrl).toContain("theme=t_basic_greetings");
    expect(targetUrl).toContain("part=1");
    expect(targetUrl).toContain("totalParts=2");
    expect(targetUrl).toContain("total=15");
    expect(targetUrl).toContain("xp=0");
    expect(targetUrl).toContain("time=55");

    const rawSnapshot = navMocks.sessionStore.getItem(PRACTICE_RESULT_SESSION_KEY);
    expect(rawSnapshot).not.toBeNull();
    const parsed = JSON.parse(rawSnapshot!) as PracticeResultSnapshot;
    expect(parsed.totalWords).toBe(15);
    expect(parsed.totalEarnedXp).toBe(0);
    expect(parsed.elapsedTime).toBe(55);
    expect(parsed.studioUrl).toBe(
      "/vocabulary?theme=t_basic_greetings&tab=vocab&part=1&totalParts=2&from=hub"
    );
    expect(screen.getByTestId("practice-result-skeleton")).toBeInTheDocument();
  });

  it("keeps BottomNav visible on /vocabulary/result?theme=... while hiding it during active /vocabulary?theme=... studio", async () => {
    useUiStore.setState({ hideBottomNav: false, sidebarCollapsed: false });

    navMocks.pathname = "/vocabulary/result";
    navMocks.searchParams = new URLSearchParams(
      "theme=t_basic_greetings&tab=vocab&part=1&totalParts=2&from=hub"
    );

    render(<BottomNav />);
    await waitFor(() => {
      expect(
        screen.getByRole("navigation", { name: "Mobile navigation" })
      ).toBeInTheDocument();
    });

    cleanup();
    navMocks.pathname = "/vocabulary";
    navMocks.searchParams = new URLSearchParams(
      "theme=t_basic_greetings&tab=vocab&part=1&totalParts=2&from=hub"
    );
    render(<BottomNav />);
    await waitFor(() => {
      expect(
        screen.queryByRole("navigation", { name: "Mobile navigation" })
      ).not.toBeInTheDocument();
    });
  });
});
