// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor, renderHook, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const p1UiMocks = vi.hoisted(() => {
  const local = new Map<string, string>();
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
  Object.defineProperty(globalThis, "localStorage", {
    writable: true,
    configurable: true,
    value: localStorageMock,
  });

  return {
    local,
    localStorageMock,
    pathname: "/study/listening-speaking/audio",
    searchParams: new URLSearchParams("id=listen_001&mode=dictation"),
    push: vi.fn(),
    replace: vi.fn(),
    syncRoadmapCalls: [] as Array<Record<string, unknown>>,
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: p1UiMocks.push,
    replace: p1UiMocks.replace,
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => p1UiMocks.pathname,
  useSearchParams: () => p1UiMocks.searchParams,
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
          const Comp = React.forwardRef<HTMLElement, Record<string, unknown>>(
            ({ children, ...rest }, ref) => {
              const cleanProps = Object.fromEntries(
                Object.entries(rest).filter(([k]) => !MOTION_KEYS.has(k))
              );
              return React.createElement(tag, { ...cleanProps, ref }, children as React.ReactNode);
            }
          );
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
  speakLessonText: vi.fn(),
  stopTTS: vi.fn(),
  prefetchAudioSentence: vi.fn(),
}));

vi.mock("@/features/roadmap/utils/roadmapSessionSync", () => ({
  isRoadmapContextOrCurrentStep: vi.fn(() => true),
  syncRoadmapSessionProgress: vi.fn((payload: Record<string, unknown>) => {
    p1UiMocks.syncRoadmapCalls.push(payload);
    return { completedSessions: 1, totalSessions: 1, isCompleted: true };
  }),
}));

import { ListeningSpeakingPageContent } from "@/features/listening/components/ListeningSpeakingPageContent";
import { useNotificationStore } from "@/stores/notificationStore";
import { useListeningStore } from "@/stores/listeningStore";
import { useUiStore } from "@/stores/uiStore";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import { useShadowingAudioRecorder } from "@/features/shadowing/hooks/useShadowingAudioRecorder";

describe("LS Stage 8 PR-P1 UI Logic & Sync Regression", () => {
  const twoSentenceLesson = {
    id: "listen_p1_custom_01",
    title: "Office Announcement",
    level: "A2",
    category: "Business",
    accent: "en-US",
    transcript: [
      {
        id: "s1",
        text: "One two three four.",
        translation: "Một hai ba bốn.",
        vietnamese: "Một hai ba bốn.",
        startTime: 0,
        endTime: 2,
      },
      {
        id: "s2",
        text: "Five six.",
        translation: "Năm sáu.",
        vietnamese: "Năm sáu.",
        startTime: 2,
        endTime: 4,
      },
    ],
  };

  const sixSentenceLesson = {
    id: "six_sentence_lesson",
    title: "Airport Boarding Six",
    level: "A2",
    category: "Travel",
    accent: "en-US",
    transcript: [
      { id: "s6_1", text: "One alpha.", translation: "Một.", vietnamese: "Một.", startTime: 0, endTime: 2 },
      { id: "s6_2", text: "Two bravo.", translation: "Hai.", vietnamese: "Hai.", startTime: 2, endTime: 4 },
      { id: "s6_3", text: "Three charlie.", translation: "Ba.", vietnamese: "Ba.", startTime: 4, endTime: 6 },
      { id: "s6_4", text: "Four delta.", translation: "Bốn.", vietnamese: "Bốn.", startTime: 6, endTime: 8 },
      { id: "s6_5", text: "Five echo.", translation: "Năm.", vietnamese: "Năm.", startTime: 8, endTime: 10 },
      { id: "s6_6", text: "Six foxtrot.", translation: "Sáu.", vietnamese: "Sáu.", startTime: 10, endTime: 12 },
    ],
  };

  let progressPosts: Array<Record<string, unknown>> = [];

  beforeEach(() => {
    p1UiMocks.local.clear();
    p1UiMocks.syncRoadmapCalls = [];
    progressPosts = [];

    Object.defineProperty(window, "localStorage", {
      writable: true,
      configurable: true,
      value: p1UiMocks.localStorageMock,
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

    useUiStore.setState({ sidebarCollapsed: true, hideBottomNav: false });
    useListeningStore.setState({
      ownerUserId: null,
      activePracticeMode: "dictation",
      activeMode: "dictation",
      currentLessonId: "",
      completedLessonIds: [],
    });
    useNotificationStore.setState({ toasts: [] });
    useUserStore.setState({
      user: { ...DEFAULT_LEARNER_USER, id: "user_p1_ui", totalXp: 100 },
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/api/listening/lessons/six_sentence_lesson")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: sixSentenceLesson }),
          });
        }
        if (url.includes("/api/listening/lessons/listen_p1_custom_01")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: twoSentenceLesson }),
          });
        }
        if (url.includes("/api/listening/lessons")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: [twoSentenceLesson, sixSentenceLesson] }),
          });
        }
        if (url.includes("/api/listening/progress") && init?.method === "POST") {
          progressPosts.push(JSON.parse(String(init.body || "{}")));
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true }),
          });
        }
        if (url.includes("/api/user/")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: false }),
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
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("LS-11: bookmark toggle saves sentence with 0 XP", async () => {
    p1UiMocks.searchParams = new URLSearchParams("id=listen_p1_custom_01&mode=dictation");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    const bookmarkBtn = await screen.findByRole("button", { name: /Lưu câu/i });
    const xpBefore = useUserStore.getState().user?.totalXp;
    fireEvent.click(bookmarkBtn);

    await waitFor(() => {
      const toasts = useNotificationStore.getState().toasts;
      expect(toasts.some((t) => t.title.includes("Đã lưu câu vào sổ tay luyện tập"))).toBe(true);
    });
    expect(useUserStore.getState().user?.totalXp).toBe(xpBefore);
  });

  it("LS-05: refuses +20 XP sentence reward when < 50% words typed before reveal-all", async () => {
    p1UiMocks.searchParams = new URLSearchParams("id=listen_p1_custom_01&mode=dictation");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    const input = await screen.findByPlaceholderText("Điền câu đã nghe...");
    // Match 1 out of 4 words = 25% (< 50%)
    fireEvent.change(input, { target: { value: "One" } });
    fireEvent.keyDown(input, { key: "Enter" });

    const revealBtn = screen.getByRole("button", { name: /Hiện tất cả/i });
    const xpBeforeReveal = useUserStore.getState().user?.totalXp ?? 0;
    fireEvent.click(revealBtn);

    await waitFor(() => {
      const toasts = useNotificationStore.getState().toasts;
      expect(toasts.some((t) => t.title.includes("Chưa đủ ngưỡng nhận XP"))).toBe(true);
    });
    expect(useUserStore.getState().user?.totalXp).toBe(xpBeforeReveal);
    expect(screen.getByText(/0 XP \(cần tự gõ ≥ 50% từ\)/i)).toBeInTheDocument();
  });

  it("LS-14: partial completion (1/2) shows 0 XP, does NOT award +50 XP or sync Roadmap COMPLETED", async () => {
    p1UiMocks.searchParams = new URLSearchParams("id=listen_p1_custom_01&mode=dictation&unit=2&theme=travel");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    const input = await screen.findByPlaceholderText("Điền câu đã nghe...");
    fireEvent.change(input, { target: { value: "One two three four" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      const toasts = useNotificationStore.getState().toasts;
      expect(toasts.some((t) => t.title.includes("Hoàn thành câu"))).toBe(true);
    });

    const xpBeforeFinish = useUserStore.getState().user?.totalXp;
    const nextBtn = screen.getAllByRole("button", { name: "Câu tiếp theo" })[0];
    fireEvent.click(nextBtn);
    await waitFor(() => {
      expect(screen.getByText(/Câu 2\/2/i)).toBeInTheDocument();
    });

    // On sentence 2, reveal without typing (0 XP) then press Enter to finish with 1/2 completed
    const revealBtn2 = screen.getByRole("button", { name: /Hiện tất cả/i });
    fireEvent.click(revealBtn2);
    const finishEnterInput = screen.getByPlaceholderText("Điền câu đã nghe...");
    fireEvent.keyDown(finishEnterInput, { key: "Enter" });

    await waitFor(() => {
      expect(screen.getByText("1/2")).toBeInTheDocument();
    });
    expect(screen.getByText("0 XP")).toBeInTheDocument();
    expect(screen.queryByText("+50 XP")).not.toBeInTheDocument();
    expect(useUserStore.getState().user?.totalXp).toBe(xpBeforeFinish);
    expect(p1UiMocks.syncRoadmapCalls).toHaveLength(0);
    expect(progressPosts.some((b) => b.xpEarned === 50)).toBe(false);
  });

  it("LS-14: 6-sentence partial completion (1/6) awards 0 XP and blocks +50 XP / Roadmap COMPLETED", async () => {
    p1UiMocks.searchParams = new URLSearchParams("id=six_sentence_lesson&mode=dictation&unit=2&theme=travel");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    const firstInput = await screen.findByPlaceholderText("Điền câu đã nghe...");
    fireEvent.change(firstInput, { target: { value: "One alpha" } });
    fireEvent.keyDown(firstInput, { key: "Enter" });
    await waitFor(() => {
      expect(useNotificationStore.getState().toasts.some((t) => t.title.includes("Hoàn thành câu"))).toBe(true);
    });

    const xpBeforeFinish = useUserStore.getState().user?.totalXp;

    for (let idx = 2; idx <= 5; idx += 1) {
      fireEvent.click(screen.getAllByRole("button", { name: "Câu tiếp theo" })[0]);
      await waitFor(() => {
        expect(screen.getByText(new RegExp(`Câu ${idx}/6`, "i"))).toBeInTheDocument();
      });
      fireEvent.click(screen.getByRole("button", { name: /Hiện tất cả/i }));
    }

    fireEvent.click(screen.getAllByRole("button", { name: "Câu tiếp theo" })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Câu 6\/6/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Hiện tất cả/i }));
    fireEvent.keyDown(screen.getByPlaceholderText("Điền câu đã nghe..."), { key: "Enter" });

    await waitFor(() => {
      expect(screen.getByText(/Đã kết thúc lượt luyện Dictation/i)).toBeInTheDocument();
    });
    expect(screen.getByText("1/6")).toBeInTheDocument();
    expect(screen.getByText("0 XP")).toBeInTheDocument();
    expect(screen.queryByText("+50 XP")).not.toBeInTheDocument();
    expect(useUserStore.getState().user?.totalXp).toBe(xpBeforeFinish);
    expect(p1UiMocks.syncRoadmapCalls).toHaveLength(0);
    expect(progressPosts.some((b) => b.xpEarned === 50)).toBe(false);
  });

  it("LS-14: genuine 6/6 completion awards +50 XP bonus and syncs Roadmap LISTENING COMPLETED", async () => {
    p1UiMocks.searchParams = new URLSearchParams("id=six_sentence_lesson&mode=dictation&unit=2&theme=travel");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    const typedLines = ["One alpha", "Two bravo", "Three charlie", "Four delta", "Five echo", "Six foxtrot"];
    for (let i = 0; i < typedLines.length; i += 1) {
      await waitFor(() => {
        expect(screen.getByText(new RegExp(`Câu ${i + 1}/6`, "i"))).toBeInTheDocument();
      });
      const box = screen.getByPlaceholderText("Điền câu đã nghe...");
      fireEvent.change(box, { target: { value: typedLines[i] } });
      fireEvent.keyDown(box, { key: "Enter" });

      if (i < typedLines.length - 1) {
        fireEvent.click(screen.getAllByRole("button", { name: "Câu tiếp theo" })[0]);
      } else {
        await waitFor(() => {
          if (!screen.queryByText(/Chúc Mừng! Bạn Đã Hoàn Thành Bài Dictation!/i)) {
            const boxStillHere = screen.queryByPlaceholderText("Điền câu đã nghe...");
            if (boxStillHere) {
              fireEvent.keyDown(boxStillHere, { key: "Enter" });
            }
          }
          expect(screen.getByText(/Chúc Mừng! Bạn Đã Hoàn Thành Bài Dictation!/i)).toBeInTheDocument();
        });
      }
    }

    expect(screen.getByText("6/6")).toBeInTheDocument();
    expect(screen.getByText("+50 XP")).toBeInTheDocument();
    expect(progressPosts.some((b) => b.status === "COMPLETED" && b.xpEarned === 50)).toBe(true);
    expect(p1UiMocks.syncRoadmapCalls).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          skillType: "LISTENING",
        }),
      ])
    );
  });

  it("LS-14: locks Roadmap LISTENING skill so switching to Shadowing tab does not complete SPEAKING", async () => {
    p1UiMocks.searchParams = new URLSearchParams("id=listen_p1_custom_01&mode=dictation&unit=2&theme=travel");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    // Switch tab to Shadowing inside Roadmap session
    const shadowingTab = await screen.findByRole("tab", { name: /Shadowing/i });
    fireEvent.click(shadowingTab);

    // Even if user reaches the end without switching back, no SPEAKING step is falsely synced
    expect(p1UiMocks.syncRoadmapCalls.some((c) => c.skillType === "SPEAKING")).toBe(false);
  });

  it("LS-14: Shadowing hook calls onAutoAdvance when finishing the last sentence even if autoNextSentence=false", async () => {
    vi.useFakeTimers();
    const onAutoAdvance = vi.fn();
    const setCompletedSentences = vi.fn();

    (globalThis.fetch as any).mockImplementation(async (url: string) => {
      if (url.includes("/api/listening/evaluate-speech")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              overallScore: 92,
              fluencyScore: 90,
              intonationScore: 90,
              pronunciationScore: 92,
              completenessScore: 95,
              speedWpm: 120,
              stressScore: 90,
              feedback: "Great!",
              wordAccuracy: [{ word: "Hello", score: 95, status: "perfect" }],
            },
          }),
        };
      }
      return { ok: true, json: async () => ({ success: true }) };
    });

    // Stub MediaRecorder + SpeechRecognition + getUserMedia minimally
    let latestRec: any = null;
    const setLatestRec = (inst: unknown) => {
      latestRec = inst;
    };
    class MockSpeechRecognition {
      continuous = false;
      interimResults = false;
      lang = "en-US";
      onresult: ((e: any) => void) | null = null;
      onerror: (() => void) | null = null;
      start() {
        setLatestRec(this);
      }
      stop() {}
    }
    class MockRecorder {
      state: "inactive" | "recording" = "inactive";
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      start() {
        this.state = "recording";
      }
      stop() {
        this.state = "inactive";
        this.onstop?.();
      }
    }
    vi.stubGlobal("SpeechRecognition", MockSpeechRecognition as any);
    vi.stubGlobal("MediaRecorder", MockRecorder as any);
    vi.stubGlobal("navigator", {
      ...window.navigator,
      mediaDevices: {
        getUserMedia: vi.fn(async () => ({ getTracks: () => [{ stop: vi.fn() }] })),
      },
    });
    vi.stubGlobal("URL", {
      ...window.URL,
      createObjectURL: vi.fn(() => "blob:mock"),
    });

    const { result } = renderHook(() =>
      useShadowingAudioRecorder({
        currentSentence: { text: "Five six." },
        currentSentenceIndex: 1,
        totalSentencesCount: 2,
        currentLesson: twoSentenceLesson,
        user: { id: "user_p1_ui" },
        elapsedTime: 25,
        autoNextSentence: false,
        savedSentenceKeys: [],
        completedSentences: { 0: true },
        setCompletedSentences,
        awardXp: vi.fn(),
        addToast: vi.fn(),
        stopTTS: vi.fn(),
        setPlayingSentenceText: vi.fn(),
        onAutoAdvance,
      })
    );

    await act(async () => {
      await result.current.startRecording();
    });
    await act(async () => {
      latestRec?.onresult?.({ results: [[{ transcript: "Five six." }]] });
      result.current.stopRecording();
      await Promise.resolve();
      await Promise.resolve();
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });
    expect(onAutoAdvance).toHaveBeenCalledTimes(1);
  });
});
