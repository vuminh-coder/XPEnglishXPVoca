// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const group3Mocks = vi.hoisted(() => {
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
    local,
    session,
    localStorageMock,
    sessionStorageMock,
    pathname: "/study/listening-speaking/audio",
    searchParams: new URLSearchParams("id=listen_001&mode=dictation"),
    push: vi.fn(),
    replace: vi.fn(),
    speakLessonText: vi.fn(),
    stopTTS: vi.fn(),
    prefetchAudioSentence: vi.fn(),
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: group3Mocks.push,
    replace: group3Mocks.replace,
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => group3Mocks.pathname,
  useSearchParams: () => group3Mocks.searchParams,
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
  speakLessonText: group3Mocks.speakLessonText,
  stopTTS: group3Mocks.stopTTS,
  prefetchAudioSentence: group3Mocks.prefetchAudioSentence,
}));

import { ListeningSpeakingPageContent } from "@/features/listening/components/ListeningSpeakingPageContent";
import { UnifiedCompletionScreen } from "@/features/listening/components/UnifiedCompletionScreen";
import { InteractiveTranscriptSidebar } from "@/features/listening/components/InteractiveTranscriptSidebar";
import { useNotificationStore } from "@/stores/notificationStore";
import { useListeningStore } from "@/stores/listeningStore";
import { useUiStore } from "@/stores/uiStore";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";

describe("Phase 1.5 Group 3: Honest XP & Metrics (No Fake Defaults)", () => {
  const twoSentenceLesson = {
    id: "listen_001",
    title: "Office Relocation Announcement",
    level: "Intermediate",
    category: "Business",
    accent: "en-US",
    transcript: [
      {
        id: "seg_1",
        text: "Attention all employees.",
        translation: "Xin chú ý toàn thể nhân viên.",
        vietnamese: "Xin chú ý toàn thể nhân viên.",
        ipa: "əˈtenʃən ɔːl ɪmˈplɔɪiːz",
        startTime: 0,
        endTime: 3,
      },
      {
        id: "seg_2",
        text: "Please pack carefully.",
        translation: "Vui lòng đóng gói cẩn thận.",
        vietnamese: "Vui lòng đóng gói cẩn thận.",
        ipa: "pliːz pæk ˈkerfəli",
        startTime: 3,
        endTime: 6,
      },
    ],
  };

  let progressPostBodies: Array<Record<string, unknown>> = [];

  beforeEach(() => {
    group3Mocks.local.clear();
    group3Mocks.session.clear();
    Object.defineProperty(window, "localStorage", {
      writable: true,
      configurable: true,
      value: group3Mocks.localStorageMock,
    });
    Object.defineProperty(window, "sessionStorage", {
      writable: true,
      configurable: true,
      value: group3Mocks.sessionStorageMock,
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
      activePracticeMode: "dictation",
      activeMode: "dictation",
      currentLessonId: "",
      completedLessonIds: [],
    });
    useNotificationStore.setState({ toasts: [] });
    useUserStore.setState({
      user: { ...DEFAULT_LEARNER_USER, totalXp: 150 },
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    progressPostBodies = [];
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/api/listening/lessons/listen_001")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: twoSentenceLesson }),
          });
        }
        if (url.includes("/api/listening/progress") && init?.method === "POST") {
          try {
            progressPostBodies.push(JSON.parse(String(init.body || "{}")));
          } catch {
            // ignore parse failure in mock
          }
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true }),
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

  it("1. UnifiedCompletionScreen displays real counts, 0 XP, and empty-practice copy instead of fake 96%/+50 XP", () => {
    const { rerender } = render(
      <UnifiedCompletionScreen
        practiceMode="shadowing"
        currentLesson={{ id: "listen_001", title: "Morning Coffee", level: "A1" }}
        lessonsList={[]}
        totalSentencesCount={6}
        completedCount={0}
        xpEarned={0}
        elapsedTime={42}
        accuracy={null}
        onRestart={vi.fn()}
        onSwitchPracticeMode={vi.fn()}
        onSelectLesson={vi.fn()}
        onBackToListing={vi.fn()}
        formatElapsedTime={(s) => `00:${String(s).padStart(2, "0")}`}
      />
    );

    expect(screen.getByText("0 XP")).toBeInTheDocument();
    expect(screen.getByText("0/6")).toBeInTheDocument();
    expect(screen.getByText("Đã luyện 0/6 câu")).toBeInTheDocument();
    expect(screen.getByText("Chưa thu câu nào")).toBeInTheDocument();
    expect(screen.queryByText("96%")).not.toBeInTheDocument();
    expect(screen.queryByText("+50 XP")).not.toBeInTheDocument();
    expect(screen.queryByText("6/6")).not.toBeInTheDocument();

    rerender(
      <UnifiedCompletionScreen
        practiceMode="dictation"
        currentLesson={{ id: "listen_001", title: "Morning Coffee", level: "A1" }}
        lessonsList={[]}
        totalSentencesCount={6}
        completedCount={2}
        xpEarned={50}
        elapsedTime={65}
        accuracy={82}
        onRestart={vi.fn()}
        onSwitchPracticeMode={vi.fn()}
        onSelectLesson={vi.fn()}
        onBackToListing={vi.fn()}
        formatElapsedTime={() => "01:05"}
      />
    );

    expect(screen.getByText("+50 XP")).toBeInTheDocument();
    expect(screen.getByText("2/6")).toBeInTheDocument();
    expect(screen.getByText("Đã gõ 2/6 câu")).toBeInTheDocument();
    expect(screen.getByText("82%")).toBeInTheDocument();
  });

  it("2. Dictation reveal-all ('Hiện tất cả' / Alt+A) awards 0 XP and shows 'Đã mở đáp án câu'", async () => {
    group3Mocks.searchParams = new URLSearchParams("id=listen_001&mode=dictation");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    const revealBtn = await screen.findByRole("button", { name: /Hiện tất cả/i });
    const xpBefore = useUserStore.getState().user?.totalXp;

    fireEvent.click(revealBtn);

    expect(await screen.findByText(/0 XP \(không cộng khi xem đáp án\)/i)).toBeInTheDocument();
    expect(screen.queryByText(/\+20 XP/i)).not.toBeInTheDocument();
    expect(useUserStore.getState().user?.totalXp).toBe(xpBefore);

    const toasts = useNotificationStore.getState().toasts;
    expect(toasts.some((t) => t.title.includes("Đã mở đáp án câu"))).toBe(true);
    expect(toasts.some((t) => t.title.includes("+20 XP"))).toBe(false);
  });

  it("3. Shadowing skipping through all sentences with 0 spoken refuses COMPLETED DB write and shows honest 0 XP / 0/2", async () => {
    group3Mocks.searchParams = new URLSearchParams("id=listen_001&mode=shadowing");
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    const nextButtonsStep1 = await screen.findAllByRole("button", {
      name: "Câu tiếp theo",
    });
    const xpBefore = useUserStore.getState().user?.totalXp;
    fireEvent.click(nextButtonsStep1[0]);

    await waitFor(() => {
      expect(screen.getByText(/Câu 2\/2/i)).toBeInTheDocument();
    });

    // On the last sentence of Shadowing, pressing Enter invokes handleNextSentence to finish lesson
    fireEvent.keyDown(window, { key: "Enter" });

    await waitFor(() => {
      expect(screen.getByText("Chưa thu câu nào")).toBeInTheDocument();
    });
    expect(screen.getByText("0 XP")).toBeInTheDocument();
    expect(screen.getByText("0/2")).toBeInTheDocument();
    expect(screen.getByText("Đã luyện 0/2 câu")).toBeInTheDocument();
    expect(screen.queryByText("96%")).not.toBeInTheDocument();
    expect(screen.queryByText("+50 XP")).not.toBeInTheDocument();
    expect(useUserStore.getState().user?.totalXp).toBe(xpBefore);
    expect(progressPostBodies.some((body) => body.status === "COMPLETED")).toBe(false);
  });

  it("4. InteractiveTranscriptSidebar omits fabricated 'Mới' labels on transcript and recommendations", () => {
    render(
      <InteractiveTranscriptSidebar
        practiceMode="dictation"
        transcript={[
          {
            id: 1,
            text: "First line here.",
            translation: "Dòng một.",
            vietnamese: "Dòng một.",
            startTime: 0,
            endTime: 2,
          },
          {
            id: 2,
            text: "Second line here.",
            translation: "Dòng hai.",
            vietnamese: "Dòng hai.",
            startTime: 2,
            endTime: 4,
          },
        ]}
        currentIndex={0}
        completedSentences={{}}
        secondaryCompletedSentences={{}}
        onSelectSentence={vi.fn()}
        onReplaySentence={vi.fn()}
        onResetProgress={vi.fn()}
        recommendedLessons={[
          { id: "rec_1", title: "Airport Check-in", level: "A2", transcript: [{ text: "One" }] },
          { id: "rec_2", title: "Hotel Booking", level: "B1", transcript: [{ text: "Two" }] },
        ]}
        completedLessonIds={[]}
        onSelectLesson={vi.fn()}
        onShuffleRecommendations={vi.fn()}
      />
    );

    expect(screen.queryByText(/·\s*Mới/)).not.toBeInTheDocument();
    expect(screen.queryByText("Mới")).not.toBeInTheDocument();
  });
});
