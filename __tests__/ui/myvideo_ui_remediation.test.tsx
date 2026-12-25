// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  render,
  renderHook,
  screen,
  fireEvent,
  cleanup,
  act,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const storageMocks = vi.hoisted(() => {
  const createMem = (): Storage => {
    const map = new Map<string, string>();
    return {
      get length() {
        return map.size;
      },
      clear: () => map.clear(),
      getItem: (k: string) => map.get(k) ?? null,
      key: (idx: number) => Array.from(map.keys())[idx] ?? null,
      removeItem: (k: string) => {
        map.delete(k);
      },
      setItem: (k: string, v: string) => {
        map.set(k, String(v));
      },
    };
  };
  const ls = createMem();
  const ss = createMem();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    writable: true,
    value: ls,
  });
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: ls,
  });
  Object.defineProperty(window, "sessionStorage", {
    configurable: true,
    writable: true,
    value: ss,
  });
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    writable: true,
    value: ss,
  });
  return { ls, ss };
});

vi.mock("framer-motion", () => ({
  MotionConfig: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        const Comp = ({
          children,
          ...rest
        }: {
          children?: React.ReactNode;
          [k: string]: unknown;
        }) => {
          const {
            initial,
            animate,
            exit,
            transition,
            whileTap,
            whileHover,
            layoutId,
            ...domProps
          } = rest;
          void initial;
          void animate;
          void exit;
          void transition;
          void whileTap;
          void whileHover;
          void layoutId;
          return React.createElement(prop, domProps, children);
        };
        return Comp;
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/shared/utils/ttsEngine", () => ({
  speakLessonText: vi.fn(),
}));

import {
  DEFAULT_LEARNER_USER,
  useUserStore,
} from "@/stores/userStore";
import {
  PRESET_YOUTUBE_VIDEOS,
  YouTubeVideoItem,
  clearUserMyVideoLocalStorage,
  getMyVideosStorageKey,
  useVideoStore,
} from "@/stores/videoStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { batchSaveFlashcardsToNotebook } from "@/features/myvideo/services/videoAiStudySetService";
import { useWordLookup } from "@/features/myvideo/hooks/useWordLookup";
import { useVideoStudySet } from "@/features/myvideo/hooks/useVideoStudySet";
import { WordLookupCard } from "@/features/myvideo/components/shared/WordLookupCard";
import { DictationTabPane } from "@/features/myvideo/components/study-dock/DictationTabPane";
import { SrtImportModal } from "@/features/myvideo/components/modals/SrtImportModal";
import { SubtitleExportModal } from "@/features/myvideo/components/modals/SubtitleExportModal";
import { XpSubExtractorModal } from "@/features/myvideo/components/modals/XpSubExtractorModal";
import type { SubtitleExtractionResult } from "@/features/listening/services/youtubeSubtitleService";

const DEMO_VIDEO: YouTubeVideoItem = {
  id: "dQw4w9WgXcQ",
  youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  title: "Daily Negotiation Demo",
  authorName: "XP Studio",
  thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
  duration: "03:00",
  category: "Business",
  level: "Medium",
  savedAt: "2026-12-15T00:00:00.000Z",
  progressPercent: 20,
  isFavorite: false,
  subtitles: [
    {
      id: "sub_1",
      startTime: 1,
      endTime: 4,
      textEn: "We negotiate every contract carefully.",
      textVn: "Chúng tôi đàm phán mọi hợp đồng cẩn thận.",
      dictationWord: "negotiate",
    },
    {
      id: "sub_2",
      startTime: 5,
      endTime: 8,
      textEn: "Clear communication builds mutual trust.",
      textVn: "Giao tiếp rõ ràng tạo dựng niềm tin lẫn nhau.",
      dictationWord: "communication",
    },
  ],
};

function makeAuthUser(id: string, name: string) {
  return {
    ...DEFAULT_LEARNER_USER,
    id,
    email: `${id}@xpenglish.test`,
    username: id,
    fullName: name,
    wordsLearned: 5,
  };
}

describe("MyVideo MV-02, MV-03 & MV-04 Client Anti-Cheat, Rollback, Isolation & A11y", () => {
  beforeEach(() => {
    cleanup();
    storageMocks.ls.clear();
    storageMocks.ss.clear();
    vi.clearAllMocks();
    useVocabularyStore.getState().resetForUser();
    useNotificationStore.setState({ toasts: [] });
    useVideoStore.getState().resetForUser(null);
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: true,
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("MV-02: batchSaveFlashcardsToNotebook awards 0 XP and rolls back optimistic saves when /api/user/vocab fails with 503", async () => {
    const authUser = makeAuthUser("user_mv_rollback_1", "Learner One");
    useUserStore.setState({ user: authUser, isAuthenticated: true });

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).includes("/api/user/vocab")) {
        return new Response(JSON.stringify({ error: "DB down" }), { status: 503 });
      }
      return new Response("{}", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const awardXpSpy = vi.fn();
    const res = batchSaveFlashcardsToNotebook(
      [
        {
          id: "fc_1",
          word: "resilient",
          phonetic: "/rɪˈzɪljənt/",
          pos: "adj",
          definitionVn: "kiên cường",
          contextSentence: "Teams stay resilient under pressure.",
          contextTranslation: "Các nhóm luôn kiên cường dưới áp lực.",
        },
      ],
      authUser.id,
      awardXpSpy
    );

    expect(res.savedCount).toBe(1);
    expect(res.totalXpAwarded).toBe(0);
    expect(awardXpSpy).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(useVocabularyStore.getState().learned).toHaveLength(0);
    });
    expect(
      JSON.parse(storageMocks.ls.getItem(`xp_voca_learned_${authUser.id}`) || "[]")
    ).toEqual([]);
    expect(
      JSON.parse(storageMocks.ls.getItem(`xp_voca_custom_notebook_${authUser.id}`) || "[]")
    ).toEqual([]);
    expect(useUserStore.getState().user?.wordsLearned).toBe(5);
    expect(
      useNotificationStore.getState().toasts.some((t) => t.type === "error")
    ).toBe(true);
  });

  it("MV-02 & MV-03: useWordLookup passes AbortSignal to external dictionary/translate fetches and rolls back notebook save on 503 with 0 XP", async () => {
    const authUser = makeAuthUser("user_mv_lookup_1", "Lookup User");
    useUserStore.setState({ user: authUser, isAuthenticated: true });

    const signalsSeen: AbortSignal[] = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (init?.signal) {
        signalsSeen.push(init.signal);
      }
      if (url.includes("dictionaryapi.dev")) {
        return new Response(
          JSON.stringify([
            {
              phonetic: "/ˈkærət/",
              meanings: [
                {
                  partOfSpeech: "noun",
                  definitions: [
                    { definition: "An orange root vegetable.", example: "Eat a carrot." },
                  ],
                },
              ],
            },
          ]),
          { status: 200 }
        );
      }
      if (url.includes("translate.googleapis.com")) {
        return new Response(JSON.stringify([[["củ cà rốt", "carrot"]]]), { status: 200 });
      }
      if (url.includes("/api/user/vocab")) {
        return new Response(JSON.stringify({ error: "Service unavailable" }), { status: 503 });
      }
      return new Response("{}", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const awardXpSpy = vi.fn();
    const { result } = renderHook(() =>
      useWordLookup({
        user: authUser,
        awardXp: awardXpSpy,
        addToast: vi.fn(),
      })
    );

    await act(async () => {
      await result.current.handleWordClick("zephyrinefoo");
    });

    expect(signalsSeen.length).toBeGreaterThanOrEqual(2);
    expect(signalsSeen.every((s) => s instanceof AbortSignal)).toBe(true);
    expect(result.current.wordLookupData?.word).toBe("ZEPHYRINEFOO");

    await act(async () => {
      await result.current.handleSaveWordToNotebook();
    });

    expect(awardXpSpy).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(useVocabularyStore.getState().learned).toHaveLength(0);
    });
    expect(useUserStore.getState().user?.wordsLearned).toBe(5);
  });

  it("MV-02: useVideoStudySet requires >= 60% score to award quiz XP and prevents replay XP farming", async () => {
    const authUser = makeAuthUser("user_mv_quiz_1", "Quiz User");
    useUserStore.setState({ user: authUser, isAuthenticated: true });

    const mockStudySet = {
      flashcards: [],
      quizzes: [
        {
          id: "q1",
          question: "Q1?",
          options: ["A", "B", "C", "D"],
          correctAnswerIndex: 0,
          explanation: "A",
        },
        {
          id: "q2",
          question: "Q2?",
          options: ["A", "B", "C", "D"],
          correctAnswerIndex: 1,
          explanation: "B",
        },
        {
          id: "q3",
          question: "Q3?",
          options: ["A", "B", "C", "D"],
          correctAnswerIndex: 2,
          explanation: "C",
        },
      ],
      summary: { en: "Summary EN", vn: "Tóm tắt VN" },
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes("/api/youtube/study-set")) {
          return new Response(JSON.stringify(mockStudySet), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      })
    );

    const awardXpSpy = vi.fn();
    const { result } = renderHook(() =>
      useVideoStudySet({
        activeVideo: DEMO_VIDEO,
        user: authUser,
        awardXp: awardXpSpy,
        addToast: vi.fn(),
      })
    );

    await act(async () => {
      await result.current.handleGenerateStudySet();
    });

    // Fail (< 60%): 1 / 3 correct -> 0 XP
    act(() => {
      result.current.handleSelectQuizAnswer("q1", 0);
      result.current.handleSelectQuizAnswer("q2", 0);
      result.current.handleSelectQuizAnswer("q3", 0);
    });
    act(() => {
      result.current.handleSubmitQuiz();
    });
    expect(result.current.quizScore).toEqual({ correct: 1, total: 3, xp: 0 });
    expect(awardXpSpy).not.toHaveBeenCalled();

    // Retry and pass (2 / 3 = 67% >= 60%) -> awards XP once
    act(() => {
      result.current.handleRetryQuiz();
    });
    act(() => {
      result.current.handleSelectQuizAnswer("q1", 0);
      result.current.handleSelectQuizAnswer("q2", 1);
      result.current.handleSelectQuizAnswer("q3", 0);
    });
    act(() => {
      result.current.handleSubmitQuiz();
    });
    expect(result.current.quizScore?.xp).toBe(10);
    expect(awardXpSpy).toHaveBeenCalledTimes(1);

    // Second pass on same video -> 0 replay XP
    act(() => {
      result.current.handleRetryQuiz();
    });
    act(() => {
      result.current.handleSelectQuizAnswer("q1", 0);
      result.current.handleSelectQuizAnswer("q2", 1);
      result.current.handleSelectQuizAnswer("q3", 2);
    });
    act(() => {
      result.current.handleSubmitQuiz();
    });
    expect(result.current.quizScore?.xp).toBe(0);
    expect(awardXpSpy).toHaveBeenCalledTimes(1);
  });

  it("MV-03: resets useVideoStore & clears MyVideo localStorage/sessionStorage on account switch and logout, surfaces sync errors, and prefetches /api/myvideo", async () => {
    const fetchSpy = vi.fn(async (_input: RequestInfo | URL) => {
      void _input;
      return new Response("{}", { status: 503 });
    });
    vi.stubGlobal("fetch", fetchSpy);

    const userA = makeAuthUser("user_switch_a", "User A");
    const userB = makeAuthUser("user_switch_b", "User B");

    act(() => {
      useUserStore.getState().setUserPayload(userA);
      useVideoStore.getState().resetForUser(userA.id);
      storageMocks.ls.setItem(getMyVideosStorageKey(userA.id), JSON.stringify([DEMO_VIDEO]));
      storageMocks.ls.setItem(`xp_voca_my_videos_deleted_${userA.id}`, JSON.stringify(["old"]));
      storageMocks.ss.setItem(`xp_video_study_set_${DEMO_VIDEO.id}_${userA.id}`, "{}");
      useVideoStore.getState().addVideo({ ...DEMO_VIDEO, id: "vid_custom_a" });
    });

    await waitFor(() => {
      expect(
        useNotificationStore.getState().toasts.some((t) => t.type === "warning")
      ).toBe(true);
    });

    // Switch account A -> B cleans A's storage and resets store
    act(() => {
      useUserStore.getState().setUserPayload(userB);
    });

    expect(storageMocks.ls.getItem(getMyVideosStorageKey(userA.id))).toBeNull();
    expect(storageMocks.ls.getItem(`xp_voca_my_videos_deleted_${userA.id}`)).toBeNull();
    expect(storageMocks.ss.getItem(`xp_video_study_set_${DEMO_VIDEO.id}_${userA.id}`)).toBeNull();
    expect(useVideoStore.getState().activeUserId).toBe(userB.id);
    expect(useVideoStore.getState().savedVideos).toEqual(PRESET_YOUTUBE_VIDEOS);

    // Prefetch /myvideo warms /api/myvideo when authenticated
    storageMocks.ls.setItem(`xp_voca_my_videos_${userB.id}`, "[]");
    prefetchRouteData("/myvideo");
    expect(
      fetchSpy.mock.calls.some((args) => String(args[0]) === "/api/myvideo")
    ).toBe(true);

    // Explicit clearUserMyVideoLocalStorage helper + logout() resets back to guest
    clearUserMyVideoLocalStorage(userB.id);
    expect(storageMocks.ls.getItem(getMyVideosStorageKey(userB.id))).toBeNull();

    await act(async () => {
      await useUserStore.getState().logout();
    });
    expect(useVideoStore.getState().activeUserId).toBe("guest");
    expect(useVideoStore.getState().savedVideos).toEqual(PRESET_YOUTUBE_VIDEOS);
  });

  it("MV-04: WordLookupCard, DictationTabPane, and Modals render cleanly and invoke actions on restored 67384e50 UI", async () => {
    const onSaveWord = vi.fn();
    const onCloseLookup = vi.fn();
    render(
      <WordLookupCard
        wordLookupData={{
          word: "negotiate",
          phonetic: "/nɪˈɡoʊʃieɪt/",
          pos: "verb",
          definitionVn: "đàm phán",
        }}
        onSpeakWord={vi.fn()}
        onSaveWord={onSaveWord}
        onClose={onCloseLookup}
      />
    );
    const saveBtn = screen.getByRole("button", { name: /Lưu từ/i });
    fireEvent.click(saveBtn);
    expect(onSaveWord).toHaveBeenCalledTimes(1);
    const closeLookupBtn = screen.getByRole("button", { name: /Đóng tra từ/i });
    fireEvent.click(closeLookupBtn);
    expect(onCloseLookup).toHaveBeenCalledTimes(1);
    cleanup();

    render(
      <DictationTabPane
        activeVideo={DEMO_VIDEO}
        currentSubIndex={0}
        setCurrentSubIndex={vi.fn()}
        activeSubIndex={0}
        dictationInput="negotiate"
        setDictationInput={vi.fn()}
        dictationAnswered={true}
        dictationCorrect={true}
        showHint={true}
        setShowHint={vi.fn()}
        handleCheckDictation={vi.fn()}
        handleNextDictation={vi.fn()}
        isRecording={false}
        waveformBars={[30, 60, 40]}
        shadowingScore={92}
        toggleShadowingRecord={vi.fn()}
        handleSeekTo={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: "Câu trước" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Câu tiếp" })).toBeInTheDocument();
    const answeredInput = screen.getByLabelText("Điền từ còn thiếu:");
    expect(answeredInput.parentElement?.className || "").toContain("rounded-full");
    expect(screen.getByText(/Chính xác! Bắt âm rất chuẩn\./i)).toBeInTheDocument();
    cleanup();

    const setDictInputSpy = vi.fn();
    render(
      <DictationTabPane
        activeVideo={DEMO_VIDEO}
        currentSubIndex={0}
        setCurrentSubIndex={vi.fn()}
        activeSubIndex={0}
        dictationInput="nego"
        setDictationInput={setDictInputSpy}
        dictationAnswered={false}
        dictationCorrect={null}
        showHint={false}
        setShowHint={vi.fn()}
        handleCheckDictation={vi.fn()}
        handleNextDictation={vi.fn()}
        isRecording={false}
        waveformBars={[30, 60, 40]}
        shadowingScore={null}
        toggleShadowingRecord={vi.fn()}
        handleSeekTo={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Xóa từ đã nhập" }));
    expect(setDictInputSpy).toHaveBeenCalledWith("");
    cleanup();

    const onCloseSrt = vi.fn();
    render(
      <SrtImportModal
        isOpen={true}
        onClose={onCloseSrt}
        activeVideo={DEMO_VIDEO}
        onImportSuccess={vi.fn()}
        addToast={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /Hủy Bỏ/i }));
    expect(onCloseSrt).toHaveBeenCalledTimes(1);
    cleanup();

    const onCloseExport = vi.fn();
    const mockExportResult: SubtitleExtractionResult = {
      json: [
        {
          id: 1,
          start: "00:00:01,000",
          end: "00:00:04,000",
          duration: 3,
          startSeconds: 1,
          english: "Hello world.",
          vietnamese: "Xin chào thế giới.",
          dictationWord: "world",
        },
      ],
      srtBilingual: "1\n00:00:01,000 --> 00:00:04,000\nHello world.",
      webvttBilingual: "WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nHello world.",
      stats: {
        totalDurationStr: "00:04",
        totalSubtitlesCount: 1,
        totalEnglishSentences: 1,
        totalEnglishWords: 2,
        totalCharactersCount: 12,
        translationSuccessRate: "100%",
        suspiciousSubtitlesCount: 0,
        manualCheckRequiredCount: 0,
      },
      errorReport: [],
    };
    render(
      <SubtitleExportModal
        isOpen={true}
        onClose={onCloseExport}
        activeSubtitleResult={mockExportResult}
        videoTitle="Demo Title"
        addToast={vi.fn()}
      />
    );
    expect(screen.getByText(/DỮ LIỆU \.JSON CẤU TRÚC/i)).toBeInTheDocument();
    cleanup();

    const onCloseXpSub = vi.fn();
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ success: false }), { status: 404 })));
    render(
      <XpSubExtractorModal
        isOpen={true}
        onClose={onCloseXpSub}
        activeVideo={DEMO_VIDEO}
        onInjectSubtitles={vi.fn()}
        addToast={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /^Đóng$/i }));
    expect(onCloseXpSub).toHaveBeenCalledTimes(1);
  });
});
