// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/study/shadowing/audio",
  useSearchParams: () => new URLSearchParams("id=54"),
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

vi.mock("framer-motion", () => {
  const MOTION_KEYS = new Set([
    "initial",
    "animate",
    "exit",
    "transition",
    "layout",
    "layoutId",
    "whileHover",
    "whileTap",
  ]);
  const cache = new Map<string | symbol, React.ComponentType<Record<string, unknown>>>();
  return {
    motion: new Proxy(
      {},
      {
        get: (_target, prop) => {
          const existing = cache.get(prop);
          if (existing) return existing;
          const tag = typeof prop === "string" ? prop : "div";
          const Comp = ({
            children,
            ...rest
          }: Record<string, unknown> & { children?: React.ReactNode }) => {
            const cleanProps = Object.fromEntries(
              Object.entries(rest).filter(([k]) => !MOTION_KEYS.has(k))
            );
            return React.createElement(tag, cleanProps, children);
          };
          Comp.displayName = `MockMotion(${String(prop)})`;
          cache.set(prop, Comp);
          return Comp;
        },
      }
    ),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useReducedMotion: () => false,
  };
});

import { ShadowingStudioWorkspace } from "@/features/shadowing/components/ShadowingStudioWorkspace";
import { useUiStore } from "@/stores/uiStore";

describe("Shadowing Studio UI Streamlining & 60-30-10 Polish", () => {
  const mockLesson = {
    id: "54",
    title: "Morning Coffee Conversation",
    level: "A2",
    category: "Daily",
    transcript: [
      {
        id: 1,
        text: "Good morning at the bakery.",
        translation: "Chào buổi sáng tại tiệm bánh.",
        ipa: "/ɡʊd ˈmɔːrnɪŋ æt ðə ˈbeɪkəri/",
        startTime: 0,
        endTime: 3,
      },
    ],
  };

  function createBaseProps(overrides: Record<string, unknown> = {}) {
    return {
      currentLesson: mockLesson,
      rawIdParam: "54",
      selectedLessonId: "54",
      currentSentenceIndex: 0,
      totalSentencesCount: 1,
      sentencePlaybackTime: 0,
      setSentencePlaybackTime: vi.fn(),
      playingSentenceText: null,
      playbackSpeed: 1,
      setPlaybackSpeed: vi.fn(),
      isRecording: false,
      recordingTime: 0,
      userAudioUrl: null,
      isPlayingUserAudio: false,
      setIsPlayingUserAudio: vi.fn(),
      userAudioPlayerRef: { current: null },
      isAnalyzing: false,
      aiAnalysisResult: null,
      liveRecognizedWords: [],
      activePlaybackWordIndex: null,
      wordTrackContainerRef: { current: null },
      wordTokenRefs: { current: [] },
      mobileStudioTab: "practice" as const,
      setMobileStudioTab: vi.fn(),
      isCurrentSentenceBookmarked: false,
      handleToggleBookmark: vi.fn(),
      handleBackToListing: vi.fn(),
      onOpenReportModal: vi.fn(),
      fontSizeLevel: 0,
      handleAdjustFontSize: vi.fn(),
      autoNextSentence: true,
      setAutoNextSentence: vi.fn(),
      hideTranslation: false,
      setHideTranslation: vi.fn(),
      handleWordClick: vi.fn(),
      handlePlaySampleAudio: vi.fn(),
      handlePrevSentence: vi.fn(),
      handleNextSentence: vi.fn(),
      startRecording: vi.fn(),
      stopRecording: vi.fn(),
      handleResetCurrentSentence: vi.fn(),
      completedSentences: {},
      onSelectTranscriptSentence: vi.fn(),
      onReplayTranscriptSentence: vi.fn(),
      onResetProgress: vi.fn(),
      recommendedLessons: [],
      onSelectLesson: vi.fn(),
      onShuffleRecommendations: vi.fn(),
      onSpeakWord: vi.fn(),
      ...overrides,
    };
  }

  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo;
    if (typeof globalThis.ResizeObserver === "undefined") {
      globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
    useUiStore.setState({ theme: "light", sidebarCollapsed: true });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("1. Idle State: deduplicates translation switch, hides orphan reset icon, and keeps pills free of inner <kbd> boxes", () => {
    render(<ShadowingStudioWorkspace {...createBaseProps()} />);

    // Duplicate "Ẩn dịch" checkbox in StudioSentenceToolbar is removed in Shadowing; separate Hiện/Ẩn dịch & Xem IPA buttons sit on Action Deck
    expect(screen.queryByRole("checkbox", { name: /Ẩn dịch/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ẩn dịch/i })).toBeInTheDocument();
    const xemIpaBtn = screen.getByRole("button", { name: /Xem IPA/i });
    expect(xemIpaBtn).toBeInTheDocument();
    fireEvent.click(xemIpaBtn);
    expect(screen.getByRole("button", { name: /Ẩn IPA/i })).toBeInTheDocument();
    expect(screen.getByTestId("studio-ipa-panel")).toHaveTextContent(/\/ɡʊd ˈmɔːrnɪŋ æt ðə ˈbeɪkəri\//);

    // Orphan reset button is hidden before recording/scoring
    expect(screen.queryByRole("button", { name: /Làm lại câu này/i })).not.toBeInTheDocument();

    // Buttons have clean labels without inner <kbd> box warts; shortcuts live in StudioSentenceMetaBar
    const recBtn = screen.getByRole("button", { name: /Thu âm & Chấm điểm/i });
    const sampleBtn = screen.getByRole("button", { name: /Nghe câu mẫu/i });
    expect(recBtn.querySelector("kbd")).toBeNull();
    expect(sampleBtn.querySelector("kbd")).toBeNull();
    expect(screen.getByText("W")).toBeInTheDocument();
    expect(screen.getByText("Space")).toBeInTheDocument();
  });

  it("2. Recording State: removes washed-out button animate-pulse, formats tabular 0:04 timer, and disables sample audio", () => {
    render(<ShadowingStudioWorkspace {...createBaseProps({ isRecording: true, recordingTime: 4 })} />);

    const stopBtn = screen.getByRole("button", { name: /Dừng thu/i });
    expect(stopBtn.className).not.toContain("animate-pulse");
    expect(stopBtn).toHaveTextContent("0:04");

    const sampleBtn = screen.getByRole("button", { name: /Nghe câu mẫu/i });
    expect(sampleBtn).toBeDisabled();

    // Dispatch live mic energy event cleanly
    act(() => {
      window.dispatchEvent(new CustomEvent("xp:audio-energy", { detail: 0.28 }));
    });
  });

  it("3. Post-Recording State: renders neutral Giọng bạn Play/Pause toggle and contextual Làm lại button", () => {
    const mockPlay = vi
      .spyOn(window.HTMLMediaElement.prototype, "play")
      .mockImplementation(async () => {});
    const mockPause = vi
      .spyOn(window.HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});
    const setIsPlayingUserAudio = vi.fn();
    const audioRef = React.createRef<HTMLAudioElement>();

    const { rerender } = render(
      <ShadowingStudioWorkspace
        {...createBaseProps({
          userAudioUrl: "blob:http://localhost:3001/rec-1",
          isPlayingUserAudio: false,
          setIsPlayingUserAudio,
          userAudioPlayerRef: audioRef,
        })}
      />
    );

    const replayBtn = screen.getByRole("button", { name: /Nghe lại giọng bạn/i });
    expect(replayBtn).toHaveTextContent("Giọng bạn");
    // No mint-emerald background stain when idle
    expect(replayBtn.className).not.toContain("bg-emerald-500/10");
    // Contextual reset button appears now that recording exists
    expect(screen.getByRole("button", { name: /Làm lại câu này/i })).toBeInTheDocument();

    fireEvent.click(replayBtn);
    expect(mockPlay).toHaveBeenCalledTimes(1);
    expect(setIsPlayingUserAudio).toHaveBeenCalledWith(true);

    rerender(
      <ShadowingStudioWorkspace
        {...createBaseProps({
          userAudioUrl: "blob:http://localhost:3001/rec-1",
          isPlayingUserAudio: true,
          setIsPlayingUserAudio,
          userAudioPlayerRef: audioRef,
        })}
      />
    );

    const pauseReplayBtn = screen.getByRole("button", { name: /Tạm dừng nghe lại giọng bạn/i });
    expect(pauseReplayBtn).toHaveTextContent("Đang nghe");
    fireEvent.click(pauseReplayBtn);
    expect(mockPause).toHaveBeenCalledTimes(1);
    expect(setIsPlayingUserAudio).toHaveBeenCalledWith(false);
  });

  it("4. Analyzing State: renders Skeleton Shimmer instead of classic animate-spin spinner (Rule #1)", () => {
    render(<ShadowingStudioWorkspace {...createBaseProps({ isAnalyzing: true })} />);

    const skeletonStatus = screen.getByRole("status", { name: /AI đang chấm điểm phát âm/i });
    expect(skeletonStatus).toBeInTheDocument();
    expect(skeletonStatus.querySelector(".animate-spin")).toBeNull();
    expect(skeletonStatus.querySelectorAll('[class*="animate-shimmer"], .animate-pulse').length).toBeGreaterThan(0);
  });

  it("5. Evaluation Strip: replaces rose wall & solid red retry button with neutral coaching strip and clickable weak-word chips", () => {
    const onSpeakWord = vi.fn();
    const handleWordClick = vi.fn();

    const { rerender, container } = render(
      <ShadowingStudioWorkspace
        {...createBaseProps({
          sentenceScores: { 0: 34 },
          aiAnalysisResult: {
            overallScore: 34,
            pronunciationScore: 40,
            fluencyScore: 35,
            wordAccuracy: [
              { word: "Good", status: "perfect" },
              { word: "bakery.", status: "needs_work" },
            ],
          },
          onSpeakWord,
          handleWordClick,
        })}
      />
    );

    expect(screen.getByText("34 điểm")).toBeInTheDocument();
    expect(screen.getByText(/Chưa đạt chuẩn/i)).toBeInTheDocument();
    // Zero solid bg-rose-600 buttons when not recording (Rule #18 & #20)
    expect(container.querySelector("button.bg-rose-600")).toBeNull();

    // Clicking weak-word coaching chip speaks the word & triggers word lookup
    const weakWordChip = screen.getByRole("button", { name: /^bakery$/i });
    fireEvent.click(weakWordChip);
    expect(onSpeakWord).toHaveBeenCalledWith("bakery");
    expect(handleWordClick).toHaveBeenCalledWith("bakery");

    // Passing score >= 80
    rerender(
      <ShadowingStudioWorkspace
        {...createBaseProps({
          sentenceScores: { 0: 88 },
          aiAnalysisResult: {
            overallScore: 88,
            pronunciationScore: 90,
            fluencyScore: 86,
            wordAccuracy: [],
          },
        })}
      />
    );

    expect(screen.getByText("88 điểm")).toBeInTheDocument();
    expect(screen.getByText(/Đạt chuẩn phát âm/i)).toBeInTheDocument();
    expect(screen.getByText("+15 XP")).toBeInTheDocument();
    expect(screen.getByText("✓ 88/100")).toBeInTheDocument();
    expect(screen.getByText(/Tự động chuyển câu sau 5s/i)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Làm lại/i })).toHaveLength(1);
  });

  it("6. Zero-Speech (0 điểm) State: keeps word tokens neutral white and renders calm guidance instead of red wall", () => {
    render(
      <ShadowingStudioWorkspace
        {...createBaseProps({
          sentenceScores: { 0: 0 },
          aiAnalysisResult: {
            overallScore: 0,
            pronunciationScore: 0,
            fluencyScore: 0,
            wordAccuracy: [
              { word: "Good", status: "needs_work" },
              { word: "morning", status: "needs_work" },
              { word: "bakery.", status: "needs_work" },
            ],
          },
        })}
      />
    );

    expect(screen.getByText("0 điểm")).toBeInTheDocument();
    expect(screen.getByText(/Chưa nghe rõ/i)).toBeInTheDocument();
    expect(screen.queryByText(/Cần đọc rõ:/i)).not.toBeInTheDocument();

    // Word token stays neutral white instead of turning rose-red when 0 speech recognized
    const goodToken = screen.getByRole("button", { name: "Good" });
    expect(goodToken.className).not.toContain("border-rose-400");
  });
});
