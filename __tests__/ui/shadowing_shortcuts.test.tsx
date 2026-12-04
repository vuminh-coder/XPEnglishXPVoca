// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPathname, mockSearchParams, mockRouterPush } = vi.hoisted(() => ({
  mockPathname: vi.fn(() => "/study/shadowing/audio"),
  mockSearchParams: vi.fn(() => new URLSearchParams("id=listen_a1_01")),
  mockRouterPush: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => mockPathname(),
  useSearchParams: () => mockSearchParams(),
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
            initial: _i,
            animate: _a,
            exit: _e,
            transition: _t,
            layout: _ly,
            layoutId: _l,
            whileHover: _wh,
            whileTap: _wt,
            ...rest
          }: Record<string, unknown> & { children?: React.ReactNode }) =>
            React.createElement(tag, rest, children);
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

import { StudioTopHeader } from "@/features/listening/components/StudioTopHeader";
import { ShadowingStudioWorkspace } from "@/features/shadowing/components/ShadowingStudioWorkspace";
import { ListeningSpeakingPageContent } from "@/features/listening/components/ListeningSpeakingPageContent";
import { useUiStore } from "@/stores/uiStore";

describe("Shadowing Studio Keyboard Shortcuts (Space = Play/Pause, W = Record/Stop)", () => {
  const mockLessonAudio = {
    id: "listen_a1_01",
    title: "Ordering at the Bakery",
    level: "A1",
    category: "Daily",
    transcript: [
      { id: 1, text: "Hello there friend.", translation: "Xin chào bạn.", startTime: 0, endTime: 3 },
      { id: 2, text: "Nice to meet you.", translation: "Rất vui được gặp bạn.", startTime: 3, endTime: 6 },
    ],
  };

  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo;
    if (typeof globalThis.ResizeObserver === "undefined") {
      globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
    useUiStore.setState({ theme: "light", sidebarCollapsed: false });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders W shortcut on Thu âm & Dừng thu buttons and Space on Nghe câu mẫu", () => {
    const startRecording = vi.fn();
    const stopRecording = vi.fn();

    const baseProps = {
      currentLesson: mockLessonAudio,
      rawIdParam: "listen_a1_01",
      selectedLessonId: "listen_a1_01",
      currentSentenceIndex: 0,
      totalSentencesCount: 2,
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
      autoNextSentence: false,
      setAutoNextSentence: vi.fn(),
      hideTranslation: false,
      setHideTranslation: vi.fn(),
      handleWordClick: vi.fn(),
      handlePlaySampleAudio: vi.fn(),
      handlePrevSentence: vi.fn(),
      handleNextSentence: vi.fn(),
      startRecording,
      stopRecording,
      handleResetCurrentSentence: vi.fn(),
      completedSentences: {},
      onSelectTranscriptSentence: vi.fn(),
      onReplayTranscriptSentence: vi.fn(),
      onResetProgress: vi.fn(),
      recommendedLessons: [],
      onSelectLesson: vi.fn(),
      onShuffleRecommendations: vi.fn(),
    };

    const { rerender } = render(<ShadowingStudioWorkspace {...baseProps} />);
    const recBtn = screen.getByRole("button", { name: /Thu âm & Chấm điểm/i });
    expect(recBtn).toHaveAttribute("title", expect.stringContaining("W"));
    expect(recBtn.textContent).not.toContain("Alt+S");
    // Top meta bar displays W and Space shortcuts cleanly outside button pills
    expect(screen.getByText("W")).toBeInTheDocument();
    expect(screen.getByText("Space")).toBeInTheDocument();

    const sampleBtn = screen.getByRole("button", { name: /Nghe câu mẫu/i });
    expect(sampleBtn).toHaveAttribute("title", expect.stringContaining("Space"));

    rerender(<ShadowingStudioWorkspace {...baseProps} isRecording={true} recordingTime={3} />);
    const stopBtn = screen.getByRole("button", { name: /Dừng thu/i });
    expect(stopBtn).toHaveAttribute("title", expect.stringContaining("W"));
  });

  it("displays Space and W shortcuts inside portaled StudioTopHeader shadowing dialog and closes on Escape", () => {
    const { container } = render(
      <StudioTopHeader
        title="Ordering at the Bakery"
        level="A1"
        currentMode="shadowing"
        lessonQueryId="listen_a1_01"
        onBack={vi.fn()}
      />
    );

    const kbdBtn = screen.getByTitle(/Phím tắt luyện tập/i);
    fireEvent.click(kbdBtn);

    const dialog = screen.getByRole("dialog", { name: /Bảng Phím Tắt Luyện Tập Studio/i });
    expect(dialog).toBeInTheDocument();
    // Portaled outside the sticky h-14 backdrop-blur header so fixed inset-0 is never clipped
    expect(container.contains(dialog)).toBe(false);
    expect(screen.getByText(/Bật \/ Dừng thu âm & chấm điểm AI/i)).toBeInTheDocument();
    expect(screen.getByText(/Phát \/ Tạm dừng âm thanh hoặc video mẫu/i)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape", code: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("handles Space (Play/Pause) and W (Start/Stop recording) in ShadowingPageContent video studio without triggering focused buttons or leaking into inputs", async () => {
    mockPathname.mockReturnValue("/study/shadowing/video");
    mockSearchParams.mockReturnValue(new URLSearchParams("id=mov_sit_01"));

    const getUserMediaSpy = vi.fn(async () => ({
      getTracks: () => [{ stop: vi.fn() }],
    }));
    vi.stubGlobal("navigator", {
      ...window.navigator,
      mediaDevices: { getUserMedia: getUserMediaSpy },
    });
    vi.stubGlobal(
      "MediaRecorder",
      class MockMediaRecorder {
        state = "inactive";
        ondataavailable: ((e: unknown) => void) | null = null;
        onstop: (() => void) | null = null;
        start() {
          this.state = "recording";
        }
        stop() {
          this.state = "inactive";
          this.onstop?.();
        }
      }
    );

    const { container } = render(
      <ListeningSpeakingPageContent
        initialMode="video"
        defaultPracticeMode="shadowing"
        basePath="/study/shadowing/video"
      />
    );

    const recBtn = await screen.findByRole("button", { name: /Thu âm & Chấm điểm/i });
    expect(recBtn).toBeInTheDocument();

    // Word track must render single-row flex-nowrap overflow-x-auto (zero flex-wrap fallback)
    expect(container.querySelector(".flex-nowrap.overflow-x-auto")).not.toBeNull();
    expect(container.querySelector(".flex-wrap.overflow-y-auto")).toBeNull();

    // Press Space while focus is on another button -> toggles video play state cleanly
    const bookmarkBtn = screen.getAllByRole("button", { name: /Lưu/i })[0];
    bookmarkBtn?.focus();

    fireEvent.keyDown(window, { key: " ", code: "Space" });
    await waitFor(() => {
      expect(screen.getByTitle(/Tạm dừng video/i)).toBeInTheDocument();
    });

    fireEvent.keyDown(window, { key: " ", code: "Space" });
    await waitFor(() => {
      expect(screen.getAllByTitle(/Phát video/i).length).toBeGreaterThan(0);
    });

    // Standalone Control, Ctrl+R, Cmd+R, Shift+ArrowLeft, Alt+ArrowRight must never be hijacked
    for (const evtInit of [
      { key: "Control", code: "ControlLeft", ctrlKey: true },
      { key: "r", code: "KeyR", ctrlKey: true },
      { key: "r", code: "KeyR", metaKey: true },
      { key: "ArrowLeft", code: "ArrowLeft", shiftKey: true },
      { key: "ArrowRight", code: "ArrowRight", altKey: true },
    ]) {
      const evt = new KeyboardEvent("keydown", {
        ...evtInit,
        bubbles: true,
        cancelable: true,
      });
      window.dispatchEvent(evt);
      expect(evt.defaultPrevented).toBe(false);
    }
    expect(screen.queryByTitle(/Tạm dừng video/i)).toBeNull();

    // Press W -> starts recording (and ignores W when typing inside inputs/dialogs)
    const tempInput = document.createElement("input");
    document.body.appendChild(tempInput);
    tempInput.focus();
    fireEvent.keyDown(window, { key: "w", code: "KeyW" });
    expect(getUserMediaSpy).not.toHaveBeenCalled();
    tempInput.remove();

    fireEvent.keyDown(window, { key: "w", code: "KeyW" });
    await waitFor(() => {
      expect(getUserMediaSpy).toHaveBeenCalledTimes(1);
    });
  });
});
