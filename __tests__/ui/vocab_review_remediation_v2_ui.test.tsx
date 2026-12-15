/**
 * @vitest-environment jsdom
 */
import React from "react";
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, renderHook, act, cleanup } from "@testing-library/react";

import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useVocabularyCatalogStore } from "@/stores/vocabularyCatalogStore";
import { useUserStore } from "@/stores/userStore";
import {
  useVocabularyQuiz,
  resetVocabularyQuizXpGuards,
} from "@/features/vocabulary/hooks/useVocabularyQuiz";
import { useVocabularyAiCoach } from "@/features/vocabulary/hooks/useVocabularyAiCoach";
import { FlashcardStudioPane } from "@/features/vocabulary/components/theme-detail/FlashcardStudioPane";
import { getSemanticThemeIcon } from "@/features/vocabulary/utils/themeSemanticIcons";
import { ReviewWorkspace } from "@/features/review/components/ReviewWorkspace";
import MyVocabularyPage from "@/app/(dashboard)/myvocab/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/review",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/shared/components/layout/AppTopHeader", () => ({
  AppTopHeader: ({ children, rightDesktopContent }: any) => (
    <header data-testid="mock-top-header">
      {children}
      {rightDesktopContent}
    </header>
  ),
}));

vi.mock("@/shared/components/layout/nav-tabs", () => ({
  VocabSuiteNavTabs: () => <nav data-testid="mock-vocab-tabs" />,
}));

vi.mock("@/shared/components/feedback/PageEntranceAnimation", () => ({
  PageEntranceWrapper: ({ children, className }: any) => (
    <div className={className}>{children}</div>
  ),
  MotionItem: ({ children, className }: any) => <div className={className}>{children}</div>,
}));

vi.mock("@/shared/utils/mobileAudio", () => ({
  safeSpeakText: vi.fn(),
  stopTTS: vi.fn(),
}));

vi.mock("@/features/listening/utils/dictationEngine", () => ({
  playSyntheticAudioFeedback: vi.fn(),
}));

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", { value: mockStorage, configurable: true });
  Object.defineProperty(globalThis, "localStorage", { value: mockStorage, configurable: true });
}

describe("Vocabulary & Review Round-2 UI Remediation Tests (VR2-02, VR2-03, VR2-05..VR2-07)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    installMemoryLocalStorage();
    localStorage.clear();
    useVocabularyStore.getState().resetForUser(null);
    useVocabularyCatalogStore.getState().resetUserSessions();
    useUserStore.setState({ user: null, isAuthenticated: false, hasCheckedSession: true });
    resetVocabularyQuizXpGuards();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("VR2-02: useVocabularyQuiz persists daily XP guard across F5 reload (in-memory clear)", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }))
    );
    useUserStore.setState({
      user: { id: "user_quiz_reload", email: "q@test.com", username: "q", fullName: "Q" } as any,
      isAuthenticated: true,
    });
    const awardXpMock = vi.fn();
    const vocabs = [
      { id: "v1", word: "alpha", definitionVn: "An pha" },
      { id: "v2", word: "beta", definitionVn: "Be ta" },
    ];

    const firstMount = renderHook(() =>
      useVocabularyQuiz({
        themeId: "t_reload_test",
        vocabs,
        practiceWord: vi.fn(),
        awardXp: awardXpMock,
        showToastMsg: vi.fn(),
      })
    );

    const opt0 = firstMount.result.current.quizOptions.indexOf("An pha");
    act(() => firstMount.result.current.handleAnswerQuiz(opt0));
    act(() => firstMount.result.current.handleNextQuizQuestion());
    const opt1 = firstMount.result.current.quizOptions.indexOf("Be ta");
    act(() => firstMount.result.current.handleAnswerQuiz(opt1));
    act(() => firstMount.result.current.handleNextQuizQuestion());
    expect(awardXpMock).toHaveBeenCalledTimes(1);

    // Simulate full browser F5 reload (in-memory caches wiped, localStorage preserved)
    firstMount.unmount();
    resetVocabularyQuizXpGuards();
    useVocabularyCatalogStore.getState().resetThemeQuizSession("t_reload_test");

    const afterReload = renderHook(() =>
      useVocabularyQuiz({
        themeId: "t_reload_test",
        vocabs,
        practiceWord: vi.fn(),
        awardXp: awardXpMock,
        showToastMsg: vi.fn(),
      })
    );

    const r0 = afterReload.result.current.quizOptions.indexOf("An pha");
    act(() => afterReload.result.current.handleAnswerQuiz(r0));
    act(() => afterReload.result.current.handleNextQuizQuestion());
    const r1 = afterReload.result.current.quizOptions.indexOf("Be ta");
    act(() => afterReload.result.current.handleAnswerQuiz(r1));
    act(() => afterReload.result.current.handleNextQuizQuestion());
    expect(awardXpMock).toHaveBeenCalledTimes(1);
  });

  it("VR2-03: toggleFavorite and practiceWord rollback state, wordsLearned, and localStorage on 503", async () => {
    const authUser = {
      id: "user_rollback_1",
      email: "r@test.com",
      username: "r",
      fullName: "R",
      wordsLearned: 1,
    } as any;
    const initialLearned = [
      {
        userId: "user_rollback_1",
        vocabId: "v_keep",
        proficiency: 2,
        isLearned: true,
        isFavorite: false,
        lastPracticed: "2026-12-10T00:00:00.000Z",
        nextReview: "2026-12-12T00:00:00.000Z",
      },
    ];
    useUserStore.setState({ user: authUser, isAuthenticated: true });
    useVocabularyStore.setState({ learned: initialLearned });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "DB down" }), { status: 503 }))
    );

    act(() => {
      useVocabularyStore.getState().toggleFavorite("v_new_fav");
    });
    expect(useVocabularyStore.getState().learned.some((l) => l.vocabId === "v_new_fav")).toBe(true);
    expect(useUserStore.getState().user?.wordsLearned).toBe(2);

    await waitFor(() => {
      expect(useVocabularyStore.getState().vocabSyncError).toContain("503");
    });
    expect(useVocabularyStore.getState().learned.some((l) => l.vocabId === "v_new_fav")).toBe(false);
    expect(useUserStore.getState().user?.wordsLearned).toBe(1);
    const savedRaw = JSON.parse(localStorage.getItem("xp_voca_learned_user_rollback_1") || "[]");
    expect(savedRaw).toHaveLength(1);

    act(() => {
      useVocabularyStore.getState().practiceWord("v_keep", true);
    });
    expect(useVocabularyStore.getState().learned[0].proficiency).toBe(3);

    await waitFor(() => {
      expect(useVocabularyStore.getState().learned[0].proficiency).toBe(2);
    });
    expect(useVocabularyStore.getState().vocabSyncError).toContain("503");
  });

  it("VR2-03: useVocabularyAiCoach surfaces explicit HTTP 401/429 messages", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "Rate limit" }), { status: 429 }))
    );
    const { result } = renderHook(() =>
      useVocabularyAiCoach({ themeId: "t_ai", themeName: "Công nghệ" })
    );
    await act(async () => {
      await result.current.handleAiAsk("Giải thích API");
    });
    expect(result.current.aiResponse).toContain("429");
  });

  it("VR2-05 & VR2-06: themeSemanticIcons outputs semantic classes only; FlashcardStudioPane lightbox supports role=dialog and Escape", () => {
    const icon = getSemanticThemeIcon({ id: "t_cntt", name: "Công nghệ thông tin" });
    expect(icon.props.className).toContain("text-brand-text");
    expect(icon.props.className).not.toMatch(/text-(sky|rose|emerald|indigo|purple|pink|orange|teal|cyan|blue)-\d/);

    render(
      <FlashcardStudioPane
        activeVocab={{
          id: "v_light_1",
          word: "algorithm",
          pos: "noun",
          phonetic: "/ˈæl.ɡə.rɪ.ðəm/",
          definitionVn: "Thuật toán",
          examples: ["An efficient algorithm saves memory."],
        }}
        currentIndex={0}
        totalVocabs={1}
        isFlipped={false}
        setIsFlipped={vi.fn()}
        isWordMasked={false}
        setIsWordMasked={vi.fn()}
        isFavorite={false}
        onToggleFavorite={vi.fn()}
        onSpeak={vi.fn()}
        onMarkLearned={vi.fn()}
        onPrev={vi.fn()}
        onNext={vi.fn()}
        onShuffle={vi.fn()}
      />
    );

    const zoomBtn = screen.getByRole("button", { name: "Phóng to ảnh minh họa" });
    fireEvent.click(zoomBtn);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("VR2-06 & VR2-07: ReviewWorkspace provides aria-live status region and >=44px mobile header CTA", () => {
    useVocabularyStore.setState({
      learned: [
        {
          userId: "local_user",
          vocabId: "v_rev_ui",
          word: "resilient",
          phonetic: "/rɪˈzɪl.jənt/",
          definitionVn: "kiên cường",
          pos: "adj",
          proficiency: 2,
          isFavorite: false,
          lastPracticed: "2026-12-01T00:00:00.000Z",
          nextReview: "2026-12-02T00:00:00.000Z",
        } as any,
      ],
    });

    render(<ReviewWorkspace />);
    const topCta = screen.getByRole("link", { name: /Bắt Đầu Ôn Tập/i });
    expect(topCta.className).toContain("h-11");
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
  });

  it("VR2-02 & VR2-06: MyVocabularyPage announces SRS update in polite live region and blocks reload/mastered XP farming", async () => {
    const awardXpSpy = vi.fn();
    useUserStore.setState({
      user: {
        id: "local_user",
        email: "g@test.com",
        username: "g",
        fullName: "Guest",
      } as any,
      isAuthenticated: false,
      awardXp: awardXpSpy,
    });
    useVocabularyStore.setState({
      learned: [
        {
          userId: "local_user",
          vocabId: "v_myv_due",
          word: "resilient",
          phonetic: "/rɪˈzɪl.jənt/",
          definitionVn: "kiên cường",
          pos: "adj",
          proficiency: 2,
          isFavorite: true,
          lastPracticed: "2026-12-10T00:00:00.000Z",
          nextReview: "2026-12-11T00:00:00.000Z",
        } as any,
        {
          userId: "local_user",
          vocabId: "v_myv_mastered",
          word: "fluent",
          phonetic: "/ˈfluː.ənt/",
          definitionVn: "trôi chảy",
          pos: "adj",
          proficiency: 5,
          isFavorite: true,
          lastPracticed: "2026-12-10T00:00:00.000Z",
          nextReview: "2026-12-20T00:00:00.000Z",
        } as any,
      ],
    });

    const firstView = render(<MyVocabularyPage />);
    const topCta = screen.getByRole("link", { name: /Luyện Tập Ngay/i });
    expect(topCta.className).toContain("h-11");

    const totButtons = screen.getAllByRole("button", { name: "Tốt" });
    await act(async () => {
      fireEvent.click(totButtons[0]);
    });

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain("resilient");
    });
    expect(awardXpSpy).toHaveBeenCalledTimes(1);

    // Mastered word (proficiency=5) must NOT grant +5 XP
    await act(async () => {
      fireEvent.click(totButtons[1]);
    });
    expect(awardXpSpy).toHaveBeenCalledTimes(1);

    // Simulate reload: unmount + clear RAM guard while localStorage still holds the learned & reward claim
    firstView.unmount();
    resetVocabularyQuizXpGuards();

    render(<MyVocabularyPage />);
    const totReloaded = screen.getAllByRole("button", { name: "Tốt" });
    await act(async () => {
      fireEvent.click(totReloaded[0]);
    });
    expect(awardXpSpy).toHaveBeenCalledTimes(1);
  });
});
