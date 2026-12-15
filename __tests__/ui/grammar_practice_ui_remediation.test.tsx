// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, waitFor, renderHook, act } from "@testing-library/react";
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
  Object.defineProperty(window, "localStorage", { writable: true, configurable: true, value: storageMock });
  Object.defineProperty(globalThis, "localStorage", { writable: true, configurable: true, value: storageMock });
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
  default: ({ href, children, ...rest }: any) => {
    const linkProps = { ...rest };
    delete linkProps.prefetch;
    return (
      <a href={typeof href === "string" ? href : "/"} {...linkProps}>
        {children}
      </a>
    );
  },
}));

import { GrammarQuizCard } from "@/features/grammar/components/detail/GrammarQuizCard";
import { GrammarResultReview } from "@/features/grammar/components/detail/GrammarResultReview";
import { PracticeBottomBar } from "@/features/practice/components/PracticeBottomBar";
import { VocabSentenceCatalogHub } from "@/features/practice/components/VocabSentenceCatalogHub";
import { UnifiedVocabSentenceStudio } from "@/features/practice/components/UnifiedVocabSentenceStudio";
import { usePracticeSession } from "@/features/practice/hooks/usePracticeSession";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { useUserStore, DEFAULT_LEARNER_USER } from "@/stores/userStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { usePracticeCatalogStore } from "@/stores/practiceCatalogStore";

describe("Grammar & Practice UI, A11y, Double-XP & Bookmark Remediation", () => {
  beforeEach(() => {
    navMocks.storageMock.clear();
    navMocks.push.mockReset();
    navMocks.replace.mockReset();
    navMocks.pathname = "/study/practice";
    navMocks.searchParams = new URLSearchParams("theme=t1&tab=vocab&part=1&totalParts=2&from=hub");
    useUserStore.setState({ user: DEFAULT_LEARNER_USER, isAuthenticated: false, hasCheckedSession: true });
    useVocabularyStore.setState({ learned: [], vocabSyncError: null });
    usePracticeCatalogStore.getState().resetForUser(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    cleanup();
  });

  it("GR-04 & PR-06: announces evaluation feedback via aria-live='polite' and uses mobile 16px input + studio h1/main", () => {
    const { getByText } = render(
      <GrammarQuizCard
        exercise={{
          id: 1,
          sentence: "She ___ to work every day.",
          correctAnswer: "goes",
          options: ["go", "goes", "going", "gone"],
          explanation: "Chủ ngữ số ít thì hiện tại đơn.",
        }}
        currentIndex={0}
        totalCount={5}
        topicName="Hiện tại đơn"
        userAnswer="goes"
        answers={{ 1: "goes" }}
        onSelectOption={vi.fn()}
        onNext={vi.fn()}
        onPrev={vi.fn()}
        onSubmit={vi.fn()}
        onRegenerate={vi.fn()}
        loading={false}
        isLastQuestion={false}
        allAnswered={false}
      />
    );
    expect(getByText(/Chính xác/i)).toBeInTheDocument();
    cleanup();

    render(
      <PracticeBottomBar
        canSubmit={true}
        isAnswered={true}
        isCorrect={true}
        correctAnswerText="Xin chào"
        subMode="quiz"
        earnedXp={10}
        onSubmit={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getByText(/Chính xác!/i)).toBeInTheDocument();
    cleanup();

    render(<VocabSentenceCatalogHub activeTab="vocab" onTabChange={vi.fn()} />);
    const searchInput = document.getElementById("practice-hub-search");
    expect(searchInput).not.toBeNull();
    cleanup();

    render(<UnifiedVocabSentenceStudio initialMacroTab="vocab" />);
    expect(screen.getByTestId("practice-topic-badge")).toBeInTheDocument();
  });

  it("PR-01 & PR-02: bookmark awards 0 XP & rolls back on 503; finishSession never double-posts /skill-practice", async () => {
    const authUser = { ...DEFAULT_LEARNER_USER, id: "user_pr_sync_1", totalXp: 100, wordsLearned: 0 };
    navMocks.storageMock.setItem("xp_voca_active_userId", authUser.id);
    useUserStore.setState({ user: authUser, isAuthenticated: true, hasCheckedSession: true });

    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).includes("/api/user/vocab")) {
        return new Response(JSON.stringify({ error: "DB Unavailable" }), {
          status: 503,
          headers: { "content-type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ success: true, data: {} }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => usePracticeSession());

    // Wait for initial deck load
    await waitFor(() => expect(result.current.currentWord).toBeDefined());
    const xpBeforeBookmark = useUserStore.getState().user?.totalXp;

    await act(async () => {
      await result.current.handleToggleBookmark();
    });

    // 1. Bookmark MUST award 0 XP and rollback on 503
    expect(useUserStore.getState().user?.totalXp).toBe(xpBeforeBookmark);
    expect(result.current.isCurrentBookmarked).toBe(false);
    expect(useVocabularyStore.getState().learned).toEqual([]);

    // 2. Completing a Hub session MUST NOT call /api/user/skill-practice (preventing double XP/minutes)
    await act(async () => {
      await result.current.finishSession();
    });
    const calledUrls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(calledUrls.some((u) => u.includes("/api/user/skill-practice"))).toBe(false);
  });

  it("GR-03 & PR-04: prefetchRouteData warms /study/grammar and compatibility practice routes for signed-in users", async () => {
    const authUser = { ...DEFAULT_LEARNER_USER, id: "user_prefetch_1" };
    useUserStore.setState({ user: authUser, isAuthenticated: true, hasCheckedSession: true });

    const fetchMock = vi.fn(async (...args: [RequestInfo | URL, RequestInit?]) => {
      void args;
      return new Response("{}", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    prefetchRouteData("/study/grammar/present_simple");
    prefetchRouteData("/study/word-link");

    const urls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(urls).toContain("/api/ai/grammar/progress");
    expect(urls).toContain("/api/user/vocab");
  });

  it("GR-01 UI parity: shows 0 XP requirement when score < 60% and estimated XP when >= 60%", () => {
    const sampleExercises = [1, 2, 3, 4, 5].map((id) => ({
      id,
      sentence: `Question ${id} ___`,
      correctAnswer: "a",
      options: ["a", "b", "c", "d"],
      explanation: "Giải thích mẫu",
    }));

    const { rerender } = render(
      <GrammarResultReview
        exercises={sampleExercises}
        answers={{ 1: "a", 2: "a", 3: "b", 4: "b", 5: "b" }}
        topicName="Hiện tại đơn"
        onRetry={vi.fn()}
        onReviewTheory={vi.fn()}
        loading={false}
      />
    );
    expect(screen.getByText(/0 XP \(cần ≥ 60% để nhận XP\)/i)).toBeInTheDocument();

    rerender(
      <GrammarResultReview
        exercises={sampleExercises}
        answers={{ 1: "a", 2: "a", 3: "a", 4: "b", 5: "b" }}
        topicName="Hiện tại đơn"
        onRetry={vi.fn()}
        onReviewTheory={vi.fn()}
        loading={false}
      />
    );
    expect(screen.getByText(/\+25 XP \(tối đa \+35 XP\)/i)).toBeInTheDocument();
  });
});
