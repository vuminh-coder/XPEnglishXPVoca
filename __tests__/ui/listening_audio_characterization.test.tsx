// @vitest-environment jsdom
import React, { Profiler } from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const charMocks = vi.hoisted(() => {
  const local = new Map<string, string>();
  const session = new Map<string, string>();
  const makeStorage = (map: Map<string, string>): Storage => ({
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => map.get(k) ?? null,
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    removeItem: (k: string) => {
      map.delete(k);
    },
    setItem: (k: string, v: string) => {
      map.set(k, String(v));
    },
  });
  const localStorageMock = makeStorage(local);
  const sessionStorageMock = makeStorage(session);

  if (typeof window !== "undefined") {
    Object.defineProperty(window, "localStorage", {
      writable: true,
      configurable: true,
      value: localStorageMock,
    });
    Object.defineProperty(window, "sessionStorage", {
      writable: true,
      configurable: true,
      value: sessionStorageMock,
    });
  }
  Object.defineProperty(globalThis, "localStorage", {
    writable: true,
    configurable: true,
    value: localStorageMock,
  });
  Object.defineProperty(globalThis, "sessionStorage", {
    writable: true,
    configurable: true,
    value: sessionStorageMock,
  });

  return {
    pathname: "/study/listening-speaking/audio",
    searchParams: new URLSearchParams("id=listen_001&mode=dictation"),
    push: vi.fn(),
    replace: vi.fn(),
    speakLessonText: vi.fn(),
    stopTTS: vi.fn(),
    prefetchAudioSentence: vi.fn(),
    local,
    session,
    localStorageMock,
    sessionStorageMock,
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => charMocks.pathname,
  useSearchParams: () => charMocks.searchParams,
  useRouter: () => ({
    push: charMocks.push,
    replace: charMocks.replace,
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    prefetch: _p,
    ...rest
  }: {
    href: string | { pathname?: string };
    children: React.ReactNode;
    prefetch?: boolean;
    [key: string]: unknown;
  }) => {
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
    "whileTap",
    "whileHover",
    "layoutId",
    "layout",
    "variants",
  ]);
  const cache = new Map<string | symbol, React.ComponentType<Record<string, unknown>>>();
  return {
    motion: new Proxy(
      {},
      {
        get: (_target, prop) => {
          if (cache.has(prop)) return cache.get(prop)!;
          const tag = typeof prop === "string" ? prop : "div";
          const Comp = React.forwardRef<
            HTMLElement,
            Record<string, unknown> & { children?: React.ReactNode }
          >(function MockMotion({ children, ...rest }, ref) {
            const clean = Object.fromEntries(
              Object.entries(rest).filter(([k]) => !MOTION_KEYS.has(k))
            );
            return React.createElement(tag, { ...clean, ref }, children as React.ReactNode);
          });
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

vi.mock("@/shared/utils/ttsEngine", () => ({
  speakLessonText: charMocks.speakLessonText,
  stopTTS: charMocks.stopTTS,
  prefetchAudioSentence: charMocks.prefetchAudioSentence,
}));

import { ListeningSpeakingPageContent } from "@/features/listening/components/ListeningSpeakingPageContent";
import { DictationWorkspace } from "@/features/listening/components/DictationWorkspace";
import { UnifiedListeningSpeakingStudio } from "@/features/listening/components/UnifiedListeningSpeakingStudio";
import { useNotificationStore } from "@/stores/notificationStore";
import { useListeningStore } from "@/stores/listeningStore";
import { useUiStore } from "@/stores/uiStore";

describe("Phase 1 Characterization: Audio Studio (Shadowing & Dictation) & Profiler Baseline", () => {
  const sampleLesson = {
    id: "listen_001",
    title: "Office Relocation Announcement",
    level: "Intermediate",
    category: "Business",
    accent: "en-US",
    transcript: [
      {
        id: "seg_1",
        text: "Attention all employees at Friday briefing.",
        translation: "Xin chú ý toàn thể nhân viên tại buổi họp Thứ Sáu.",
        ipa: "əˈtenʃən ɔːl ɪmˈplɔɪiːz æt ˈfraɪdeɪ ˈbriːfɪŋ",
        startTime: 0,
        endTime: 4,
      },
      {
        id: "seg_2",
        text: "Please pack your personal belongings carefully.",
        translation: "Vui lòng đóng gói đồ dùng cá nhân cẩn thận.",
        ipa: "pliːz pæk jʊr ˈpɜːrsənəl bɪˈlɔːŋɪŋz ˈkerfəli",
        startTime: 4,
        endTime: 8,
      },
    ],
  };

  beforeEach(() => {
    charMocks.local.clear();
    charMocks.session.clear();
    Object.defineProperty(window, "localStorage", {
      writable: true,
      configurable: true,
      value: charMocks.localStorageMock,
    });
    Object.defineProperty(window, "sessionStorage", {
      writable: true,
      configurable: true,
      value: charMocks.sessionStorageMock,
    });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((q: string) => ({
        matches: false,
        media: q,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    if (typeof globalThis.ResizeObserver === "undefined") {
      globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as any;
    }
    Element.prototype.scrollTo = vi.fn() as any;
    window.scrollTo = vi.fn();

    charMocks.pathname = "/study/listening-speaking/audio";
    charMocks.searchParams = new URLSearchParams("id=listen_001&mode=dictation");
    charMocks.push.mockReset();
    charMocks.replace.mockReset();
    charMocks.speakLessonText.mockReset();
    charMocks.stopTTS.mockReset();

    useUiStore.setState({ sidebarCollapsed: true, hideBottomNav: false });
    useListeningStore.setState({
      activePracticeMode: "dictation",
      activeMode: "dictation",
      currentLessonId: "",
      completedLessonIds: [],
    });
    useNotificationStore.setState({ toasts: [] });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/listening/lessons/listen_001")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: sampleLesson }),
          });
        }
        if (url.includes("/api/listening/lessons/does_not_exist_999")) {
          return Promise.resolve({
            ok: false,
            status: 404,
            json: async () => ({ success: false }),
          });
        }
        if (url.includes("/api/listening/evaluate-speech")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: {
                overallScore: 88,
                pronunciationScore: 88,
                fluencyScore: 86,
                completenessScore: 90,
                speedWpm: 120,
                wordAccuracy: [
                  { word: "Attention", status: "perfect", score: 95 },
                  { word: "all", status: "good", score: 72 },
                  { word: "employees", status: "needs_work", score: 42 },
                ],
              },
            }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({ success: true, data: [] }),
        });
      })
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("1. Hub vs Studio route contract: ?mode=shadowing without ?id renders Hub; ?id=listen_001 renders Studio + document.title", async () => {
    charMocks.searchParams = new URLSearchParams("mode=shadowing");
    window.history.replaceState({}, "", "/study/listening-speaking/audio?mode=shadowing");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );
    expect(
      await screen.findByRole("heading", { level: 1, name: /Luyện Nghe – Nói/i })
    ).toBeInTheDocument();
    expect(document.title).toBe("Luyện Nghe – Nói (Shadowing) | XP English");
    cleanup();

    charMocks.searchParams = new URLSearchParams("id=listen_001&mode=shadowing");
    window.history.replaceState({}, "", "/study/listening-speaking/audio?id=listen_001&mode=shadowing");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );
    expect(
      await screen.findByRole("button", { name: /Thu âm & Chấm điểm/i })
    ).toBeInTheDocument();
    expect(document.title).toBe(
      "Office Relocation Announcement (Shadowing) - Luyện Nghe – Nói | XP English"
    );
  });

  it("2. Invalid lesson id renders fallback error screen with back CTA", async () => {
    charMocks.searchParams = new URLSearchParams("id=does_not_exist_999&mode=dictation");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );
    expect(
      await screen.findByRole("heading", { name: /Không tìm thấy bài học yêu cầu/i })
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /Quay lại kho Luyện Nghe – Nói/i })
    );
    expect(charMocks.push).toHaveBeenCalledWith(
      "/study/listening-speaking/audio?mode=dictation"
    );
  });

  it("3. Dictation baseline controls: speed pills, merge +1 toggle, proper noun chip, token reveal, and helper tabs", async () => {
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );
    const input = (await screen.findByRole("textbox")) as HTMLInputElement;
    expect(input).toHaveAttribute("autocomplete", "off");
    expect(input).toHaveAttribute("autocorrect", "off");
    expect(input).toHaveAttribute("autocapitalize", "none");
    expect(input).toHaveAttribute("spellcheck", "false");
    expect(input).toHaveAttribute("lang", "en");
    const wordBox = screen.getByTestId("dictation-word-box");
    expect(wordBox.querySelector('[lang="en"]')).not.toBeNull();

    // Speed buttons expose aria-pressed
    const speed075 = screen.getByRole("button", { name: "0.75x" });
    fireEvent.click(speed075);
    expect(speed075).toHaveAttribute("aria-pressed", "true");

    // +1 merge combines sentence 1 and sentence 2 cleanly (note key changes remount DictationWorkspace)
    const mergeBtn = screen.getByRole("button", { name: /Ghép câu kế tiếp/i });
    fireEvent.click(mergeBtn);
    expect(screen.getByRole("button", { name: /Tách câu đơn/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Tách câu đơn/i }));

    // Re-query input after key-based remount, then verify Hướng A non-spoiler proper noun behavior:
    // "Friday" must NOT leak at word 0; it appears only after advancing cursor to word #5 ("Friday")
    const activeInput = screen.getByRole("textbox") as HTMLInputElement;
    expect(screen.queryByRole("button", { name: "Friday" })).not.toBeInTheDocument();

    fireEvent.change(activeInput, { target: { value: "Attention all employees at" } });
    fireEvent.keyDown(activeInput, { key: "Enter" });

    const properChip = screen.getByRole("button", { name: "Friday" });
    fireEvent.click(properChip);
    expect(activeInput.value).toBe("Friday");

    // Clear, verify translation & IPA start hidden by default in Dictation and toggle independently via separate buttons
    fireEvent.click(screen.getByRole("button", { name: /Xóa nội dung/i }));
    expect(activeInput.value).toBe("");

    fireEvent.click(screen.getByRole("button", { name: /Hiện dịch/i }));
    expect(charMocks.localStorageMock.getItem("xp_listening_hide_trans")).toBe("false");
    expect(screen.getByTestId("studio-translation-panel")).toHaveTextContent(
      /Xin chú ý toàn thể nhân viên tại buổi họp Thứ Sáu\./i
    );

    fireEvent.click(screen.getByRole("button", { name: /Xem IPA/i }));
    expect(charMocks.localStorageMock.getItem("xp_listening_show_ipa")).toBe("true");
    expect(screen.getByTestId("studio-ipa-panel")).toHaveTextContent(/\/əˈtenʃən/i);
    // Translation panel stays visible alongside IPA panel (independent toggles)
    expect(screen.getByTestId("studio-translation-panel")).toBeInTheDocument();

    // Auto-next switch persists to localStorage
    const autoNextSwitch = screen.getByRole("switch", { name: /Tự động tiếp/i });
    fireEvent.click(autoNextSwitch);
    expect(charMocks.localStorageMock.getItem("xp_listening_auto_next")).toBe("false");
  });

  it("4. Shadowing unsupported/blocked mic errors produce explicit user toasts without crashing studio", async () => {
    charMocks.searchParams = new URLSearchParams("id=listen_001&mode=shadowing");

    // Case A: Unsupported navigator.mediaDevices.getUserMedia
    vi.stubGlobal("navigator", {
      ...window.navigator,
      mediaDevices: undefined,
    });
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );
    const recBtn = await screen.findByRole("button", { name: /Thu âm & Chấm điểm/i });
    expect(document.querySelector('[lang="en"]')).not.toBeNull();
    fireEvent.click(recBtn);
    await waitFor(() => {
      const toasts = useNotificationStore.getState().toasts;
      expect(toasts.some((t) => t.title.includes("Thiết bị không hỗ trợ Micro"))).toBe(true);
    });
    cleanup();

    // Case B: Permission denied (NotAllowedError)
    useNotificationStore.setState({ toasts: [] });
    vi.stubGlobal("navigator", {
      ...window.navigator,
      mediaDevices: {
        getUserMedia: vi.fn().mockRejectedValue(new DOMException("Denied", "NotAllowedError")),
      },
    });
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );
    fireEvent.click(await screen.findByRole("button", { name: /Thu âm & Chấm điểm/i }));
    await waitFor(() => {
      const toasts = useNotificationStore.getState().toasts;
      expect(toasts.some((t) => t.title.includes("Không thể truy cập Micro"))).toBe(true);
    });
  });

  it("5. React Profiler typing latency baseline for DictationWorkspace (20 keystrokes)", () => {
    const workspaceRenders: Array<{ phase: string; actualDuration: number }> = [];
    const studioRenders: Array<{ phase: string; actualDuration: number }> = [];

    const onWorkspaceRender: React.ProfilerOnRenderCallback = (_id, phase, actualDuration) => {
      workspaceRenders.push({ phase, actualDuration });
    };
    const onStudioRender: React.ProfilerOnRenderCallback = (_id, phase, actualDuration) => {
      studioRenders.push({ phase, actualDuration });
    };

    const longSentence =
      "Welcome everyone to our demonstration of the Smart Farm Precision Irrigation System this Friday afternoon.";

    render(
      <Profiler id="studio-shell" onRender={onStudioRender}>
        <UnifiedListeningSpeakingStudio
          practiceMode="dictation"
          onPracticeModeChange={vi.fn()}
          currentLesson={{
            ...sampleLesson,
            transcript: [{ id: 1, text: longSentence, translation: "Xin chào.", ipa: "", startTime: 0, endTime: 7 }],
          }}
          lessonsList={[sampleLesson]}
          selectedLessonId="listen_001"
          currentSentenceIndex={0}
          totalSentencesCount={1}
          sentencePlaybackTime={0}
          setSentencePlaybackTime={vi.fn()}
          playingSentenceText={null}
          setPlayingSentenceText={vi.fn()}
          playbackSpeed={1}
          onSpeedChange={vi.fn()}
          currentVolume={1}
          setCurrentVolume={vi.fn()}
          currentAccent="en-US"
          onAccentChange={vi.fn()}
          mediaDisplayMode="audio"
          onMediaDisplayModeChange={vi.fn()}
          isMergedWithNext={false}
          onToggleMergeNext={vi.fn()}
          mobileStudioTab="practice"
          setMobileStudioTab={vi.fn()}
          isCurrentSentenceBookmarked={false}
          onToggleBookmark={vi.fn()}
          onOpenReportModal={vi.fn()}
          fontSizeLevel={0}
          onAdjustFontSize={vi.fn()}
          autoNextSentence={true}
          setAutoNextSentence={vi.fn()}
          hideTranslation={false}
          setHideTranslation={vi.fn()}
          elapsedTime={0}
          onElapsedTimeTick={vi.fn()}
          onBackToListing={vi.fn()}
          onSelectLesson={vi.fn()}
          onShuffleRecommendations={vi.fn()}
          onTogglePlayCurrentSentence={vi.fn()}
          onPrevSentence={vi.fn()}
          onNextSentence={vi.fn()}
          onSelectTranscriptSentence={vi.fn()}
          onReplayTranscriptSentence={vi.fn()}
          onResetProgress={vi.fn()}
          activeCompletedSentences={{}}
          secondaryCompletedSentences={{}}
          completedLessonIds={[]}
          onDictationSentenceCompleted={vi.fn()}
          onDictationWordMatched={vi.fn()}
          isRecording={false}
          recordingTime={0}
          userAudioUrl={null}
          isPlayingUserAudio={false}
          setIsPlayingUserAudio={vi.fn()}
          userAudioPlayerRef={{ current: null }}
          isAnalyzing={false}
          aiAnalysisResult={null}
          activePlaybackWordIndex={null}
          wordTrackContainerRef={{ current: null }}
          wordTokenRefs={{ current: [] }}
          onStartRecording={vi.fn()}
          onStopRecording={vi.fn()}
          onResetShadowingSentence={vi.fn()}
          onWordClick={vi.fn()}
          recommendedLessons={[]}
        />
      </Profiler>
    );

    cleanup();
    workspaceRenders.length = 0;
    studioRenders.length = 0;

    render(
      <Profiler id="studio-wrapper" onRender={onStudioRender}>
        <Profiler id="dictation-workspace" onRender={onWorkspaceRender}>
          <DictationWorkspace
            sentenceText={longSentence}
            sentenceId={0}
            lessonId="listen_001"
            sentenceIndex={0}
          />
        </Profiler>
      </Profiler>
    );

    const mountRenders = workspaceRenders.length;
    workspaceRenders.length = 0;
    studioRenders.length = 0;

    const input = screen.getByRole("textbox") as HTMLInputElement;
    const keystrokes = "demonstrationabcdefg".split("");
    let typed = "";
    for (const ch of keystrokes) {
      typed += ch;
      act(() => {
        fireEvent.change(input, { target: { value: typed } });
      });
    }

    const updateCount = workspaceRenders.length;
    const totalMs = workspaceRenders.reduce((sum, r) => sum + r.actualDuration, 0);
    const avgMs = totalMs / Math.max(1, updateCount);
    const maxMs = Math.max(...workspaceRenders.map((r) => r.actualDuration));

    // eslint-disable-next-line no-console
    console.info(
      `[PROFILER_BASELINE] mountRenders=${mountRenders} keystrokes=${keystrokes.length} workspaceUpdates=${updateCount} rendersPerKeystroke=${(
        updateCount / keystrokes.length
      ).toFixed(2)} totalMs=${totalMs.toFixed(
        2
      )} avgMs=${avgMs.toFixed(3)} maxMs=${maxMs.toFixed(3)}`
    );

    expect(updateCount).toBeGreaterThanOrEqual(keystrokes.length);
    expect(updateCount).toBeLessThanOrEqual(keystrokes.length + 2);
  });
});
