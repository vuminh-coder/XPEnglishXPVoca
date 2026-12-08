// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const p2UiMocks = vi.hoisted(() => {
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
    searchParams: new URLSearchParams("id=listen_p2_ui_01&mode=dictation"),
    push: vi.fn(),
    replace: vi.fn(),
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: p2UiMocks.push,
    replace: p2UiMocks.replace,
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => p2UiMocks.pathname,
  useSearchParams: () => p2UiMocks.searchParams,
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
    MotionConfig: ({ children }: { children: React.ReactNode }) => <>{children}</>,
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

import DashboardLayout from "@/app/(dashboard)/layout";
import { ListeningSpeakingPageContent } from "@/features/listening/components/ListeningSpeakingPageContent";
import { StudioWordDictionarySection } from "@/features/listening/components/StudioWordDictionarySection";
import { StudioHelperPanels } from "@/features/listening/components/StudioHelperPanels";
import { VideoCatalogBrowseView } from "@/features/listening/components/VideoCatalogBrowseView";
import { VideoCinemaFrame } from "@/features/listening/components/VideoCinemaFrame";
import { ShadowingEvaluationStrip } from "@/features/shadowing/components/ShadowingEvaluationStrip";
import { SrtImportModal } from "@/features/myvideo/components/modals/SrtImportModal";
import { XpSubExtractorModal } from "@/features/myvideo/components/modals/XpSubExtractorModal";
import { ToastContainer } from "@/shared/components/ui/Toast";
import { useNotificationStore } from "@/stores/notificationStore";
import { useListeningStore } from "@/stores/listeningStore";
import { useUiStore } from "@/stores/uiStore";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import {
  buildLessonQueryKey,
  useVideoCatalogStore,
  type VideoCatalogLessonItem,
} from "@/stores/videoCatalogStore";
import type { YouTubeVideoItem } from "@/stores/videoStore";

describe("LS Stage 8 PR-P2 UI, CLS, SM-2 & A11y Regression", () => {
  const sampleLesson = {
    id: "listen_p2_ui_01",
    title: "Morning Briefing",
    level: "B1",
    category: "Business",
    accent: "en-US",
    transcript: [
      {
        id: "s1",
        text: "Hello world.",
        translation: "Xin chào thế giới.",
        ipa: "/həˈloʊ wɜːrld/",
        startTime: 0,
        endTime: 2,
      },
      {
        id: "s2",
        text: "Thank you.",
        translation: "Cảm ơn bạn.",
        ipa: "/θæŋk juː/",
        startTime: 2,
        endTime: 4,
      },
    ],
  };

  let vocabPosts: Array<Record<string, unknown>> = [];

  beforeEach(() => {
    p2UiMocks.local.clear();
    p2UiMocks.pathname = "/study/listening-speaking/audio";
    p2UiMocks.searchParams = new URLSearchParams("id=listen_p2_ui_01&mode=dictation");
    vocabPosts = [];

    Object.defineProperty(window, "localStorage", {
      writable: true,
      configurable: true,
      value: p2UiMocks.localStorageMock,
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
      } as unknown as typeof ResizeObserver;
    }
    Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo;
    window.scrollTo = vi.fn();

    useUiStore.setState({ sidebarCollapsed: false, hideBottomNav: false });
    useListeningStore.setState({
      ownerUserId: null,
      activePracticeMode: "dictation",
      activeMode: "dictation",
      currentLessonId: "",
      completedLessonIds: [],
    });
    useNotificationStore.setState({ toasts: [] });
    useVocabularyStore.setState({ learned: [] });
    useUserStore.setState({
      user: { ...DEFAULT_LEARNER_USER, id: "user_p2_ls13", totalXp: 120 },
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/api/user/vocab") && init?.method === "POST") {
          vocabPosts.push(JSON.parse(String(init.body || "{}")));
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true }),
          });
        }
        if (url.includes("/api/listening/lessons/listen_p2_ui_01")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: sampleLesson }),
          });
        }
        if (url.includes("/api/listening/lessons")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: [sampleLesson] }),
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
  });

  it("LS-13: StudioWordDictionarySection saves words into SM-2 Notebook & syncs /api/user/vocab", async () => {
    render(
      <StudioWordDictionarySection
        selectedWord={{
          word: "ambitious",
          ipa: "/æmˈbɪʃəs/",
          pos: "Tính từ",
          meaning: "đầy tham vọng",
          detailMeaning: "having a strong desire for success",
          example: "She is ambitious.",
        }}
        isLoading={false}
        onClose={vi.fn()}
        onSpeak={vi.fn()}
      />
    );

    const saveBtn = screen.getByRole("button", { name: /Lưu từ/i });
    expect(saveBtn.className).toContain("h-11");
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Đã lưu/i })).toBeDisabled();
    });

    expect(
      useVocabularyStore
        .getState()
        .learned.some((item) => item.word === "ambitious" && item.isFavorite)
    ).toBe(true);
    expect(localStorage.getItem("xp_voca_learned_user_p2_ls13")).toContain("ambitious");
    expect(
      useNotificationStore
        .getState()
        .toasts.some((t) => t.title.includes("Sổ tay từ vựng (SM-2)"))
    ).toBe(true);
    expect(vocabPosts.some((p) => p.word === "ambitious")).toBe(true);
  });

  it("LS-20: Studio renders <h1> landmark, aria-live evaluation strips, 44px mobile touch targets & zero height-0 helper collapse", async () => {
    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    const h1 = await screen.findByRole("heading", { level: 1, name: /Morning Briefing/i });
    expect(h1).toBeInTheDocument();

    const input = await screen.findByPlaceholderText("Điền câu đã nghe...");
    fireEvent.change(input, { target: { value: "Hello world" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      const liveRegions = document.querySelectorAll('[role="status"][aria-live="polite"]');
      expect(liveRegions.length).toBeGreaterThan(0);
    });
    cleanup();

    const { container: evalContainer } = render(
      <ShadowingEvaluationStrip
        isAnalyzing={false}
        isRecording={false}
        score={68}
        aiAnalysisResult={{
          overallScore: 68,
          fluencyScore: 70,
          pronunciationScore: 66,
          completenessScore: 80,
          feedback: "Chú ý phát âm rõ hơn",
          wordAccuracy: [{ word: "ambitious", score: 62, status: "needs_work" }],
        }}
        onRetryRecord={vi.fn()}
        onPracticeWord={vi.fn()}
      />
    );
    const liveStrip = evalContainer.querySelector('[role="status"][aria-live="polite"]');
    expect(liveStrip).not.toBeNull();
    const weakWordBtn = screen.getByRole("button", { name: "ambitious" });
    expect(weakWordBtn.className).toContain("min-h-[2.75rem]");
    cleanup();

    const { container: helperContainer } = render(
      <StudioHelperPanels
        translation="Xin chào thế giới"
        ipa="/həˈloʊ wɜːrld/"
        showTranslation={true}
        showIpa={true}
      />
    );
    expect(screen.getByText(/Xin chào thế giới/i)).toBeInTheDocument();
    expect(screen.getByText(/\/həˈloʊ wɜːrld\//i)).toBeInTheDocument();
    const copyBtn = screen.getByRole("button", { name: /Sao chép/i });
    expect(copyBtn.className).toContain("min-h-[2.75rem]");
    expect(helperContainer.innerHTML).not.toContain("height: 0");
  });

  it("LS-20: DashboardLayout sets studio-workspace-active & studio-sidebar-collapsed synchronously on initial render (0 CLS), locks CSS transition, & positions Toast cleanly", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const mainCss = fs.readFileSync(
      path.resolve(__dirname, "../../app/styles/layout/main-content.css"),
      "utf8"
    );
    expect(mainCss).toContain(".main-content.studio-workspace-active");
    expect(mainCss).toContain("transition: none !important;");

    const { container } = render(
      <DashboardLayout>
        <div data-testid="studio-child">Active Studio</div>
      </DashboardLayout>
    );

    const main = container.querySelector("#app-content");
    const sidebar = container.querySelector("aside");
    expect(main).not.toBeNull();
    expect(main?.className).toContain("studio-workspace-active");
    expect(main?.className).toContain("sidebar-collapsed");
    expect(sidebar?.className).toContain("studio-sidebar-collapsed");
    cleanup();

    useNotificationStore.setState({
      toasts: [{ id: "t1", type: "success", title: "Saved!", duration: 0 }],
    });
    const { container: toastContainer } = render(<ToastContainer />);
    const region = toastContainer.querySelector('[aria-live="polite"]');
    expect(region?.className).toContain("sm:bottom-5");
    expect(region?.className).not.toContain("sm:top-4");
  });

  it("LS-20 (Rule #1): VideoCinemaFrame, SrtImportModal, XpSubExtractorModal contain zero animate-spin spinners", () => {
    const mockVideo: YouTubeVideoItem = {
      id: "dQw4w9WgXcQ",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      title: "Demo Video",
      authorName: "XP Studio",
      thumbnailUrl: "",
      duration: "02:00",
      category: "Business",
      level: "Medium",
      savedAt: "2026-12-01T00:00:00.000Z",
      progressPercent: 0,
      isFavorite: false,
      subtitles: [],
    };

    const { container: c1 } = render(
      <VideoCinemaFrame
        sourceUrlOrId="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        title="Demo Video"
      />
    );
    expect(c1.querySelector('[role="status"]')).not.toBeNull();
    expect(c1.querySelectorAll(".animate-spin").length).toBe(0);
    cleanup();

    const { container: c2 } = render(
      <SrtImportModal
        isOpen={true}
        onClose={vi.fn()}
        activeVideo={mockVideo}
        onImportSuccess={vi.fn()}
        addToast={vi.fn()}
      />
    );
    expect(c2.querySelectorAll(".animate-spin").length).toBe(0);
    cleanup();

    const { container: c3 } = render(
      <XpSubExtractorModal
        isOpen={true}
        onClose={vi.fn()}
        activeVideo={mockVideo}
        onInjectSubtitles={vi.fn()}
        addToast={vi.fn()}
      />
    );
    expect(c3.querySelectorAll(".animate-spin").length).toBe(0);
  });

  it("LS-01..03 (Rules #7 & #14): VideoCatalogBrowseView uses sr-only search label, role=group segmented sort controls (no <select>), and 'Xem thêm' disclosure", async () => {
    const items: VideoCatalogLessonItem[] = Array.from({ length: 14 }, (_, i) => ({
      id: `vid_p2_${i + 1}`,
      slug: `video-p2-${i + 1}`,
      title: `Business Talk #${i + 1}`,
      description: `Talk description ${i + 1}`,
      externalId: `ext_${i + 1}`,
      thumbnailUrl: "https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg",
      durationSeconds: 180 + i * 10,
      durationFormatted: "03:00",
      cefrLevel: "B1",
      supportedTypes: "BOTH",
      accent: "en-US",
      category: { id: "cat_bus", slug: "business", name: "Kinh doanh" },
      totalSentences: 10,
      viewCount: 100 - i,
      hasFullData: true,
    }));

    const categories = [
      { id: "cat_bus", slug: "business", name: "Kinh doanh", description: null, icon: null, lessonsCount: 14 },
    ];
    (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/video-catalog/categories")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, categories }),
          });
        }
        if (url.includes("/api/video-catalog/lessons")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, lessons: items }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({ success: true, data: [] }),
        });
      }
    );

    const filteredKey = buildLessonQueryKey({
      selectedCategory: "all",
      selectedLevel: "B1",
      searchQuery: "",
      sortBy: "popular",
      mode: "dictation",
    });

    useVideoCatalogStore.setState({
      categories,
      categoriesTimestamp: Date.now(),
      isCategoriesLoading: false,
      lessonsCache: {
        [filteredKey]: { data: items, timestamp: Date.now() },
      },
      isLessonsLoading: false,
    });

    const { container } = render(
      <VideoCatalogBrowseView practiceMode="dictation" onSelectVideoLesson={vi.fn()} />
    );

    expect(screen.getByLabelText(/Tìm video/i)).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /Sắp xếp video/i })).toBeInTheDocument();
    expect(container.querySelectorAll("select").length).toBe(0);

    fireEvent.click(screen.getByRole("button", { name: "B1" }));

    const expandBtn = await screen.findByRole("button", { name: /Xem thêm \(4 video\)/i });
    expect(screen.queryByText("Business Talk #14")).not.toBeInTheDocument();
    fireEvent.click(expandBtn);
    expect(screen.getByText("Business Talk #14")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Thu gọn danh sách/i })).toBeInTheDocument();
  });
});
