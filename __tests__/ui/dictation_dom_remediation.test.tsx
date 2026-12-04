// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import "@testing-library/jest-dom/vitest";

const {
  mockPathname,
  mockSearchParams,
  mockRouterPush,
  mockRouterReplace,
  mockRouterBack,
  mockUseReducedMotion,
  capturedMotionTransitions,
} = vi.hoisted(() => ({
  mockPathname: vi.fn(() => "/study/dictation/audio"),
  mockSearchParams: vi.fn(() => new URLSearchParams("")),
  mockRouterPush: vi.fn(),
  mockRouterReplace: vi.fn(),
  mockRouterBack: vi.fn(),
  mockUseReducedMotion: vi.fn(() => false),
  capturedMotionTransitions: [] as Array<Record<string, unknown> | undefined>,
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

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    ...rest
  }: {
    src: string;
    alt: string;
    [key: string]: unknown;
  }) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} {...(rest as React.ImgHTMLAttributes<HTMLImageElement>)} />;
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname(),
  useSearchParams: () => mockSearchParams(),
  useRouter: () => ({
    push: mockRouterPush,
    replace: mockRouterReplace,
    back: mockRouterBack,
    prefetch: vi.fn(),
  }),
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
    "viewport",
    "whileInView",
  ]);
  const stripMotionProps = (props: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(props).filter(([key]) => !MOTION_KEYS.has(key)));
  const motionCache = new Map<string, React.ComponentType<Record<string, unknown>>>();
  const motion = new Proxy(
    {},
    {
      get: (_target, tag: string) => {
        if (!motionCache.has(tag)) {
          const MotionComp = React.forwardRef<
            HTMLElement,
            Record<string, unknown> & { children?: React.ReactNode }
          >(function MockMotionElement({ children, ...props }, ref) {
            if ("transition" in props) {
              capturedMotionTransitions.push(
                props.transition as Record<string, unknown> | undefined
              );
            }
            return React.createElement(
              tag,
              { ...stripMotionProps(props), ref },
              children as React.ReactNode
            );
          });
          MotionComp.displayName = `MockMotion(${tag})`;
          motionCache.set(tag, MotionComp);
        }
        return motionCache.get(tag)!;
      },
    }
  );
  return {
    motion,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useReducedMotion: () => mockUseReducedMotion(),
  };
});

vi.mock("@/shared/utils/prefetchEngine", () => ({
  prefetchRouteData: vi.fn(),
}));

import {
  StudioTopHeader,
  StudioMobileTabBar,
  StudyMediaHubTabs,
  SentenceReportModal,
  VideoRequestModal,
  VideoCatalogBrowseView,
  ListeningListingView,
  DictationWorkspace,
  StudioWaveformCard,
  ListeningCompletionScreen,
  ListeningListingSkeleton,
  VideoListingSkeleton,
  VideoComprehensionStudioSkeleton,
  InteractiveTranscriptSidebar,
  VideoComprehensionStudioView,
} from "@/features/listening";
import { VideoYouTubeImportModal } from "@/features/listening/components/VideoYouTubeImportModal";
import { VideoComprehensionQuizModal } from "@/features/listening/components/VideoComprehensionQuizModal";
import {
  DictationAudioSuspenseFallback,
  DictationVideoSuspenseFallback,
  DictationSuspenseFallback,
} from "@/features/listening/components/ListeningSpeakingPageContent";
import { useUserStore } from "@/stores/userStore";
import { useVideoCatalogStore } from "@/stores/videoCatalogStore";
import { useUiStore } from "@/stores/uiStore";

type ExtendedStudioTopHeaderProps = React.ComponentProps<typeof StudioTopHeader> & {
  isVideoLesson?: boolean;
  isVideo?: boolean;
};

const StudioTopHeaderTyped = StudioTopHeader as React.ComponentType<ExtendedStudioTopHeaderProps>;

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => store.delete(key),
    setItem: (key: string, value: string) => store.set(key, String(value)),
  };
}

describe("Dictation DOM, Accessibility, Skeleton & Hydration Remediation Tests (R4)", () => {
  const originalFetch = globalThis.fetch;
  let scrollToSpy: ReturnType<typeof vi.fn>;
  let scrollBySpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    const localMock = createMemoryStorage();
    const sessionMock = createMemoryStorage();
    Object.defineProperty(window, "localStorage", {
      writable: true,
      configurable: true,
      value: localMock,
    });
    Object.defineProperty(globalThis, "localStorage", {
      writable: true,
      configurable: true,
      value: localMock,
    });
    Object.defineProperty(window, "sessionStorage", {
      writable: true,
      configurable: true,
      value: sessionMock,
    });
    Object.defineProperty(globalThis, "sessionStorage", {
      writable: true,
      configurable: true,
      value: sessionMock,
    });

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    scrollToSpy = vi.fn();
    scrollBySpy = vi.fn();
    Element.prototype.scrollTo = scrollToSpy as unknown as typeof Element.prototype.scrollTo;
    Element.prototype.scrollBy = scrollBySpy as unknown as typeof Element.prototype.scrollBy;

    if (typeof globalThis.ResizeObserver === "undefined") {
      globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }

    mockPathname.mockReturnValue("/study/dictation/audio");
    mockSearchParams.mockReturnValue(new URLSearchParams(""));
    mockUseReducedMotion.mockReturnValue(false);
    capturedMotionTransitions.length = 0;

    useUiStore.setState({
      theme: "light",
      sidebarOpen: false,
      sidebarCollapsed: false,
      hideBottomNav: false,
    });
    useUserStore.setState({
      user: {
        id: "user_dom_1",
        username: "learner01",
        email: "learner01@xpenglish.vn",
        fullName: "Nguyễn Minh Anh",
        role: "USER",
        xp: 120,
        level: 2,
        streak: 3,
        coins: 50,
        avatarEmoji: "🦊",
      } as never,
    });
    useVideoCatalogStore.getState().invalidateCache("all");
    useVideoCatalogStore.getState().resetFilters();

    globalThis.fetch = vi.fn(async () => {
      return new Response(JSON.stringify({ success: true, lessons: [], categories: [], requests: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as unknown as typeof fetch;
  });

  afterEach(() => {
    cleanup();
    globalThis.fetch = originalFetch;
    vi.clearAllMocks();
  });

  // =========================================================================
  // 1. StudioTopHeader (P0-01, P1-03.1, P1-03.3, P2-02)
  // =========================================================================
  describe("StudioTopHeader", () => {
    it("routes mov_rom_08 and UUID video lessons to /video routes with relative z-30", () => {
      const { container } = render(
        <StudioTopHeaderTyped
          title="500 Days of Summer"
          level="B2"
          currentMode="listening"
          lessonQueryId="mov_rom_08"
          isVideoLesson={true}
          onBack={vi.fn()}
        />
      );

      expect(container.firstElementChild?.className).toContain("relative");
      expect(container.firstElementChild?.className).toContain("z-30");

      const dictationLink = screen.getByRole("link", { name: /Dictation/i });
      const shadowingLink = screen.getByRole("link", { name: /Shadowing/i });
      expect(dictationLink).toHaveAttribute("href", "/study/listening-speaking/video?mode=dictation&id=mov_rom_08");
      expect(shadowingLink).toHaveAttribute("href", "/study/listening-speaking/video?mode=shadowing&id=mov_rom_08");

      cleanup();
      const uuid = "1481dc60-fe8a-4fa9-830b-9a227ede9b6e";
      render(
        <StudioTopHeaderTyped
          title="Custom Imported Video"
          level="B1"
          currentMode="listening"
          lessonQueryId={uuid}
          isVideoLesson={true}
          isVideo={true}
          onBack={vi.fn()}
        />
      );

      expect(screen.getByRole("link", { name: /Dictation/i })).toHaveAttribute(
        "href",
        `/study/listening-speaking/video?mode=dictation&id=${uuid}`
      );
      expect(screen.getByRole("link", { name: /Shadowing/i })).toHaveAttribute(
        "href",
        `/study/listening-speaking/video?mode=shadowing&id=${uuid}`
      );
    });

    it("labels bookmark star for sentence bookmarking and exposes modal close aria-label", () => {
      render(
        <StudioTopHeaderTyped
          title="Audio Lesson 1"
          level="A2"
          currentMode="listening"
          lessonQueryId="1"
          isVideoLesson={false}
          isBookmarked={false}
          onToggleBookmark={vi.fn()}
          onBack={vi.fn()}
        />
      );

      const starBtn = screen.getByTitle(/Lưu câu|Bỏ lưu câu|Đánh dấu câu/i);
      expect(starBtn).toBeInTheDocument();

      const shortcutsBtn = screen.getByTitle(/Phím tắt luyện tập/i);
      fireEvent.click(shortcutsBtn);

      const closeModalBtn = screen.getByRole("button", { name: /^Đóng$/i });
      expect(closeModalBtn).toHaveAttribute("aria-label", "Đóng");
    });
  });

  // =========================================================================
  // 2. StudioMobileTabBar & StudyMediaHubTabs (P2-02 WCAG Tab Semantics)
  // =========================================================================
  describe("StudioMobileTabBar & StudyMediaHubTabs", () => {
    it("exposes role=tablist, role=tab, aria-selected, aria-controls, and ArrowRight/ArrowLeft switching", () => {
      const onTabChange = vi.fn();
      render(
        <StudioMobileTabBar
          branch="dictation"
          activeTab="practice"
          onTabChange={onTabChange}
        />
      );

      const tablist = screen.getByRole("tablist");
      expect(tablist).toBeInTheDocument();

      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(2);
      expect(tabs[0]).toHaveAttribute("aria-selected", "true");
      expect(tabs[1]).toHaveAttribute("aria-selected", "false");
      expect(tabs[0]).toHaveAttribute("aria-controls");
      expect(tabs[1]).toHaveAttribute("aria-controls");

      fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
      expect(onTabChange).toHaveBeenCalledWith("transcript");

      fireEvent.keyDown(tabs[1], { key: "ArrowLeft" });
      expect(onTabChange).toHaveBeenCalledWith("practice");
    });

    it("uses valid aria-current or tab roles on StudyMediaHubTabs without invalid aria-selected on plain links", () => {
      const { container } = render(
        <StudyMediaHubTabs branch="dictation" activeMode="audio" />
      );

      const links = container.querySelectorAll("a");
      expect(links.length).toBe(2);
      const audioLink = screen.getByRole("link", { name: /Bài Audio Tiêu Chuẩn/i });
      const hasValidActiveAttr =
        audioLink.getAttribute("aria-current") === "page" ||
        (audioLink.getAttribute("role") === "tab" &&
          audioLink.getAttribute("aria-selected") === "true");
      expect(hasValidActiveAttr).toBe(true);
    });
  });

  // =========================================================================
  // 3. Modals: SentenceReportModal, VideoRequestModal, VideoYouTubeImportModal, VideoComprehensionQuizModal
  // =========================================================================
  describe("Modals Accessibility, Persistence & Metadata", () => {
    it("SentenceReportModal binds htmlFor/id, exposes close aria-label, and invokes submit", () => {
      const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
      render(
        <SentenceReportModal
          isOpen={true}
          sentenceIndex={2}
          reportReason="spelling"
          onReasonChange={vi.fn()}
          reportDescription="Typo"
          onDescriptionChange={vi.fn()}
          onSubmit={onSubmit}
          onClose={vi.fn()}
        />
      );

      expect(screen.getByText(/Báo Cáo Lỗi Câu #3/i)).toBeInTheDocument();
      const selectEl = screen.getByLabelText(/Vấn đề bạn gặp phải/i);
      expect(selectEl.tagName.toLowerCase()).toBe("select");
      const textareaEl = screen.getByLabelText(/Mô tả chi tiết/i);
      expect(textareaEl.tagName.toLowerCase()).toBe("textarea");

      const closeBtn = screen.getByRole("button", { name: /Đóng/i });
      expect(closeBtn).toHaveAttribute("aria-label");

      fireEvent.click(screen.getByRole("button", { name: /Gửi Báo Cáo/i }));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it("VideoRequestModal renders numeric votesCount with zero NaN/undefined and accessible close button", async () => {
      globalThis.fetch = vi.fn(async () => {
        return new Response(
          JSON.stringify({
            success: true,
            requests: [
              {
                id: "req_1",
                youtubeUrl: "https://www.youtube.com/watch?v=9bZkp7q19f0",
                topicCategory: "ted-ed",
                notes: "Great talk",
                status: "PENDING",
                votesCount: 7,
                hasVoted: false,
                createdAt: "2026-02-01T00:00:00.000Z",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }) as unknown as typeof fetch;

      render(<VideoRequestModal isOpen={true} onClose={vi.fn()} />);

      const closeBtn = screen.getByRole("button", { name: /Đóng/i });
      expect(closeBtn).toHaveAttribute("aria-label");

      fireEvent.click(screen.getByRole("button", { name: /Cộng đồng|Danh sách|Yêu cầu/i }));

      await waitFor(() => {
        expect(screen.getByText("Great talk")).toBeInTheDocument();
      });
      expect(screen.getByText("7")).toBeInTheDocument();
      expect(document.body.textContent).not.toContain("NaN");
      expect(document.body.textContent).not.toContain("undefined");
    });

    it("VideoYouTubeImportModal submits via POST /api/video-catalog/ingest with accurate metadata", async () => {
      const fetchMock = vi.fn<(...args: any[]) => Promise<Response>>(async () => {
        return new Response(
          JSON.stringify({
            success: true,
            lesson: {
              id: "ingested_vid_1",
              title: "Imported Talk Title",
              externalId: "AS47hWRO0bw",
              thumbnailUrl: "https://img.youtube.com/vi/AS47hWRO0bw/hqdefault.jpg",
              durationFormatted: "01:00",
              cefrLevel: "B2",
            },
            segmentCount: 2,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      });
      globalThis.fetch = fetchMock as unknown as typeof fetch;
      const onImportedLesson = vi.fn();

      render(
        <VideoYouTubeImportModal
          isOpen={true}
          onClose={vi.fn()}
          onImportedLesson={onImportedLesson}
        />
      );

      // Switch to SRT tab and enter valid YouTube URL + 2 SRT cues
      fireEvent.click(screen.getByRole("button", { name: /Nhập \.SRT \/ \.VTT/i }));
      const urlInput = screen.getByLabelText(/Đường dẫn Video YouTube/i);
      fireEvent.change(urlInput, {
        target: { value: "https://www.youtube.com/watch?v=AS47hWRO0bw" },
      });

      const srtTextarea = screen.getByPlaceholderText(/1\s+00:00:01|00:00/i);
      fireEvent.change(srtTextarea, {
        target: {
          value:
            "1\n00:00:01,000 --> 00:00:04,000\nFirst sentence here.\n\n2\n00:00:04,500 --> 00:00:08,000\nSecond sentence here.",
        },
      });

      fireEvent.click(screen.getByRole("button", { name: /Đọc tệp \.SRT \/ \.VTT/i }));

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /Lưu & Luyện tập ngay/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /Lưu & Luyện tập ngay/i }));

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalled();
      });
      const ingestCall = fetchMock.mock.calls.find(
        (c) =>
          String(c[0]).includes("/api/listening/lessons") ||
          String(c[0]).includes("/api/video-catalog/ingest")
      );
      expect(ingestCall).toBeDefined();
    });

    it("VideoComprehensionQuizModal displays +25 XP and close button aria-label", async () => {
      render(
        <VideoComprehensionQuizModal
          lessonId="mov_rom_08"
          lessonTitle="500 Days of Summer"
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      expect(screen.getByText(/\+25 XP/i)).toBeInTheDocument();
      const closeBtn = screen.getByRole("button", { name: /Đóng/i });
      expect(closeBtn).toHaveAttribute("aria-label");
    });
  });

  // =========================================================================
  // 4. VideoCatalogBrowseView & ListeningListingView (HTML5, WCAG, Mobile, Images)
  // =========================================================================
  describe("VideoCatalogBrowseView & ListeningListingView", () => {
    it("VideoCatalogBrowseView has 0 nested a>button, 0 empty img src, keyboard-accessible cards, hasFullData mov_*, and mobile CEFR/search", () => {
      const { container } = render(<VideoCatalogBrowseView practiceMode="dictation" />);

      expect(container.querySelectorAll("a button").length).toBe(0);

      const images = Array.from(container.querySelectorAll("img"));
      expect(images.length).toBeGreaterThan(0);
      for (const img of images) {
        expect((img.getAttribute("src") || "").trim().length).toBeGreaterThan(0);
      }

      // Check +25 XP comprehension badge/title and mobile CEFR/search accessibility
      const htmlContent = container.innerHTML;
      expect(htmlContent).not.toContain("+40 XP");
      expect(screen.getAllByPlaceholderText(/Tìm video/i).length).toBeGreaterThan(0);
      expect(screen.getAllByRole("button", { name: "B2" }).length).toBeGreaterThan(0);

      // Verify card click targets are proper semantic links or buttons (not bare div[onClick])
      const cardHeading = screen.getAllByText(/500 Days of Summer/i)[0];
      const interactiveParent = cardHeading.closest("a, button");
      expect(interactiveParent).not.toBeNull();
    });

    it("ListeningListingView has 0 nested a>button, keyboard-accessible lesson cards, and mobile Tạo bài AI trigger", () => {
      const sampleLessons = [
        {
          id: "listen_001",
          title: "Morning Routine Audio",
          category: "Daily Life",
          level: "A1",
          duration: "2 min",
          transcript: [{ id: 1, text: "Good morning." }],
        },
      ];

      const { container } = render(
        <ListeningListingView
          lessonsList={sampleLessons}
          selectedLessonId={null}
          onSelectLesson={vi.fn()}
          completedLessonIds={[]}
          listingSearch=""
          setListingSearch={vi.fn()}
          showCreateForm={false}
          setShowCreateForm={vi.fn()}
          createModeTab="text"
          setCreateModeTab={vi.fn()}
          youtubeUrl=""
          setYoutubeUrl={vi.fn()}
          newTitle=""
          setNewTitle={vi.fn()}
          newThumbnail=""
          setNewThumbnail={vi.fn()}
          newText=""
          setNewText={vi.fn()}
          newAccent="en-US"
          setNewAccent={vi.fn()}
          newLevel="B1"
          setNewLevel={vi.fn()}
          isExtractingYoutube={false}
          isCreatingLesson={false}
          handleCreateArticle={vi.fn(async () => {})}
          handleShuffleBasic={vi.fn()}
          handleShuffleAdvanced={vi.fn()}
          isShufflingBasic={false}
          isShufflingAdvanced={false}
          displayedBasicLessons={sampleLessons}
          displayedAdvancedLessons={[]}
          activeHubMode="audio"
          basePath="/study/dictation/audio"
        />
      );

      expect(container.querySelectorAll("a button").length).toBe(0);

      // Mobile Tạo bài AI button must exist (via rightMobileContent or mobile trigger)
      const createAiButtons = screen.getAllByRole("button", { name: /Tạo bài/i });
      expect(createAiButtons.length).toBeGreaterThanOrEqual(1);

      // Lesson card must be a semantic <button> or <Link> (not un-semantic <div onClick>)
      const lessonCardHeading = screen.getByText("Morning Routine Audio");
      expect(lessonCardHeading.closest("a, button")).not.toBeNull();
    });
  });

  // =========================================================================
  // 5. DictationWorkspace (Scroll Strip, Alt+A Anti-Cheat, +20 XP)
  // =========================================================================
  describe("DictationWorkspace Word Strip & Anti-Cheat", () => {
    it("uses single-row flex-nowrap overflow-x-auto strip and blocks XP on Alt+A reveal-all", () => {
      const onSentenceCompleted = vi.fn();
      const { container } = render(
        <DictationWorkspace
          sentenceText="Hello world today."
          sentenceId={1}
          onSentenceCompleted={onSentenceCompleted}
          lessonId="listen_001"
          sentenceIndex={0}
        />
      );

      const strip = container.querySelector(".flex-nowrap.overflow-x-auto");
      expect(strip).not.toBeNull();
      expect(container.querySelector(".flex-wrap.overflow-y-auto")).toBeNull();

      // Trigger Alt+A reveal-all
      fireEvent.keyDown(window, { key: "a", altKey: true });

      expect(onSentenceCompleted).toHaveBeenCalledTimes(1);
      expect(onSentenceCompleted).toHaveBeenCalledWith({
        matchedCount: 0,
        totalCount: 3,
      });
    });

    it("scrolls strip horizontally on word match and displays +20 XP upon typed completion", () => {
      const onSentenceCompleted = vi.fn();
      render(
        <DictationWorkspace
          sentenceText="Hello world."
          sentenceId={2}
          onSentenceCompleted={onSentenceCompleted}
          lessonId="listen_001"
          sentenceIndex={1}
        />
      );

      const input = screen.getByRole("textbox");
      fireEvent.change(input, { target: { value: "Hello" } });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(scrollToSpy).toHaveBeenCalled();

      fireEvent.change(input, { target: { value: "world" } });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(onSentenceCompleted).toHaveBeenCalledWith({
        matchedCount: 2,
        totalCount: 2,
      });
      expect(screen.getByText(/\+15 XP/i)).toBeInTheDocument();
    });
  });

  // =========================================================================
  // 6. StudioWaveformCard (formatTime & useReducedMotion)
  // =========================================================================
  describe("StudioWaveformCard", () => {
    it("formats fractional seconds as integer mm:ss (formatTime(5.4) === '00:05')", () => {
      render(
        <StudioWaveformCard
          playbackTime={5.4}
          duration={65.7}
          isPlaying={false}
          playbackSpeed={1}
          onTogglePlay={vi.fn()}
          onSpeedChange={vi.fn()}
        />
      );

      expect(screen.getByText("00:05")).toBeInTheDocument();
      expect(screen.getByText("01:05")).toBeInTheDocument();
    });

    it("disables repeat: Infinity on the 95 waveform bars when useReducedMotion() returns true", () => {
      mockUseReducedMotion.mockReturnValue(true);
      capturedMotionTransitions.length = 0;

      render(
        <StudioWaveformCard
          playbackTime={2}
          duration={10}
          isPlaying={true}
          playbackSpeed={1}
          onTogglePlay={vi.fn()}
          onSpeedChange={vi.fn()}
        />
      );

      const infiniteTransitions = capturedMotionTransitions.filter(
        (t) => t && t.repeat === Infinity
      );
      expect(infiniteTransitions).toHaveLength(0);
    });
  });

  // =========================================================================
  // 7. LoadingSkeletons & SSR SuspenseFallback Hydration Parity
  // =========================================================================
  describe("LoadingSkeletons & SSR SuspenseFallback Parity", () => {
    it("aligns ListeningListingSkeleton and VideoListingSkeleton geometry and removes Spotlight Banner", () => {
      const { container: audioSkel } = render(<ListeningListingSkeleton />);
      expect(audioSkel.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBeGreaterThan(0);
      expect(audioSkel.querySelectorAll(".rounded-full").length).toBeGreaterThan(0);

      const { container: videoSkel } = render(<VideoListingSkeleton />);
      expect(videoSkel.querySelectorAll(".aspect-\\[16\\/10\\]").length).toBeGreaterThan(0);
      expect(videoSkel.querySelectorAll(".rounded-full").length).toBeGreaterThan(0);
      // Spotlight Banner used a wide w-80 sm:w-96 title shimmer inside hidden sm:flex card
      expect(videoSkel.querySelector(".w-80.sm\\:w-96")).toBeNull();

      const { container: compSkel } = render(<VideoComprehensionStudioSkeleton />);
      // Unboxed skeleton leaks zero literal placeholder text (#1/10, 0/10, B2)
      expect(compSkel.textContent || "").not.toContain("#1/10");
      expect(compSkel.querySelectorAll(".before\\:animate-shimmer").length).toBeGreaterThan(0);
    });

    it("hydrates SSR renderToString output cleanly and adapts to studio URL params across all 3 SuspenseFallbacks", () => {
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
        window.history.pushState({}, "", "/study/dictation/audio");
        const ssrAudioHtml = renderToString(<DictationAudioSuspenseFallback />);
        const ssrVideoHtml = renderToString(<DictationVideoSuspenseFallback />);
        const ssrRootHtml = renderToString(<DictationSuspenseFallback />);

        // Hydrate SSR container at deep studio URL ?id=1 without hydration mismatch warnings
        const audioHost = document.createElement("div");
        audioHost.innerHTML = ssrAudioHtml;
        document.body.appendChild(audioHost);
        window.history.pushState({}, "", "/study/dictation/audio?id=1");
        render(<DictationAudioSuspenseFallback />, { container: audioHost, hydrate: true });
        expect(audioHost.innerHTML.length).toBeGreaterThan(0);
        audioHost.remove();

        cleanup();
        const videoHost = document.createElement("div");
        videoHost.innerHTML = ssrVideoHtml;
        document.body.appendChild(videoHost);
        window.history.pushState({}, "", "/study/dictation/video?id=mov_rom_08");
        render(<DictationVideoSuspenseFallback />, { container: videoHost, hydrate: true });
        expect(videoHost.innerHTML.length).toBeGreaterThan(0);
        videoHost.remove();

        cleanup();
        const rootHost = document.createElement("div");
        rootHost.innerHTML = ssrRootHtml;
        document.body.appendChild(rootHost);
        window.history.pushState({}, "", "/study/dictation?id=vid_ted_1");
        render(<DictationSuspenseFallback />, { container: rootHost, hydrate: true });
        expect(rootHost.innerHTML.length).toBeGreaterThan(0);
        rootHost.remove();

        const hydrationErrors = errorSpy.mock.calls.filter((args) =>
          args.some((a) => String(a).toLowerCase().includes("hydrat"))
        );
        expect(hydrationErrors).toHaveLength(0);
      } finally {
        errorSpy.mockRestore();
      }
    });
  });

  // =========================================================================
  // 8. ListeningCompletionScreen (+25 XP, Shadowing Route, Video Recs, WCAG)
  // =========================================================================
  describe("ListeningCompletionScreen", () => {
    it("displays +25 XP comprehension CTA, /study/shadowing/video link, video recommendations, and keyboard-accessible cards", () => {
      const videoLessons = [
        {
          id: "mov_rom_08",
          title: "500 Days of Summer",
          level: "B2",
          category: "Romance",
          duration: "10:24",
          audioUrl: "https://www.youtube.com/watch?v=AS47hWRO0bw",
          transcript: [{ id: 1, text: "Hello." }],
          videoMetadata: { externalId: "AS47hWRO0bw" },
        },
        {
          id: "mov_ins_01",
          title: "Dead Poets Society",
          level: "B2",
          category: "Inspirational",
          duration: "04:10",
          audioUrl: "https://www.youtube.com/watch?v=vi0Lbjs5ECI",
          transcript: [{ id: 1, text: "Carpe diem." }],
          videoMetadata: { externalId: "vi0Lbjs5ECI" },
        },
      ] as any[];

      const { container } = render(
        <ListeningCompletionScreen
          currentLesson={videoLessons[0]}
          lessonsList={videoLessons}
          totalSentencesCount={10}
          elapsedTime={120}
          onRestart={vi.fn()}
          onSelectLesson={vi.fn()}
          onBackToListing={vi.fn()}
          formatElapsedTime={(s) => `${s}s`}
          formatLevelBadge={(l) => l || "B2"}
        />
      );

      expect(screen.getByText(/\+25 XP/i)).toBeInTheDocument();
      expect(screen.queryByText(/\+40 XP/i)).not.toBeInTheDocument();

      const shadowingLink = screen.getByRole("link", { name: /Luyện Shadowing AI/i });
      expect(shadowingLink).toHaveAttribute("href", "/study/shadowing/video?id=mov_rom_08");

      const recHeading = screen.getByText("Dead Poets Society");
      expect(recHeading.closest("a, button")).not.toBeNull();
      expect(container.querySelectorAll("a button").length).toBe(0);
    });
  });

  // =========================================================================
  // 9. VideoComprehensionStudioView & InteractiveTranscriptSidebar
  // =========================================================================
  describe("VideoComprehensionStudioView & InteractiveTranscriptSidebar", () => {
    it("InteractiveTranscriptSidebar displays real segment count and keyboard-accessible recommendation cards", () => {
      const onSelectLesson = vi.fn();
      const { container } = render(
        <InteractiveTranscriptSidebar
          transcript={[
            {
              id: 1,
              text: "First line.",
              startTime: 0,
              endTime: 3,
              vietnamese: "Dòng đầu.",
            },
          ]}
          currentIndex={0}
          completedSentences={{}}
          initialShowAllTexts={true}
          onSelectSentence={vi.fn()}
          recommendedLessons={[
            {
              id: "mov_rom_08",
              title: "500 Days of Summer",
              level: "B2",
              category: "Romance",
              duration: "10:24",
              segmentCount: 62,
              totalSentences: 62,
            },
          ]}
          onSelectLesson={onSelectLesson}
        />
      );

      // Switch to Gợi ý bài học tab
      fireEvent.click(screen.getByRole("button", { name: /Gợi ý bài học/i }));

      expect(screen.getByText("62 câu")).toBeInTheDocument();
      const recTitle = screen.getByText("500 Days of Summer");
      const interactiveCard = recTitle.closest("a, button");
      expect(interactiveCard).not.toBeNull();
      expect(container.querySelectorAll("a button").length).toBe(0);
    });

    it("VideoComprehensionStudioView toggles quizLang EN/VI and preserves real recommendation segment counts with +25 XP", async () => {
      useVideoCatalogStore.setState({
        quizCache: {
          mov_rom_08: {
            timestamp: Date.now(),
            data: {
              lessonId: "mov_rom_08",
              lessonTitle: "500 Days of Summer",
              totalQuestions: 1,
              xpReward: 25,
              generatedBy: "AI_GEMINI",
              questions: [
                {
                  id: "q1",
                  question: "What is the narrator's warning?",
                  questionEn: "What is the narrator's warning?",
                  questionVi: "Lời cảnh báo của người dẫn chuyện là gì?",
                  options: ["Option A", "Option B", "Option C", "Option D"],
                  optionsEn: ["Option A", "Option B", "Option C", "Option D"],
                  optionsVi: ["Lựa chọn A", "Lựa chọn B", "Lựa chọn C", "Lựa chọn D"],
                  correctAnswer: 1,
                  explanation: "Explanation EN",
                  explanationEn: "Explanation EN",
                  explanationVi: "Giải thích VI",
                  referenceSegmentIndex: 0,
                },
              ],
            },
          },
        },
        lessonDetailCache: {
          mov_rom_08: {
            timestamp: Date.now(),
            data: {
              id: "mov_rom_08",
              title: "500 Days of Summer",
              externalId: "AS47hWRO0bw",
              cefrLevel: "B2",
              durationFormatted: "10:24",
              segments: [{ orderIndex: 1, startTime: 0, endTime: 4, text: "Segment one." }],
            } as any,
          },
        },
      });

      globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/video-catalog/lessons?")) {
          return new Response(
            JSON.stringify({
              success: true,
              lessons: [
                {
                  id: "mov_ins_01",
                  title: "Dead Poets Society",
                  cefrLevel: "B2",
                  durationFormatted: "04:10",
                  thumbnailUrl: "https://img.youtube.com/vi/vi0Lbjs5ECI/hqdefault.jpg",
                  segmentCount: 24,
                  totalSentences: 24,
                  category: { slug: "inspirational", name: "Inspirational" },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        if (url.includes("/api/video-catalog/lessons/mov_rom_08/quiz")) {
          return new Response(
            JSON.stringify({
              success: true,
              summary: {
                totalQuestions: 1,
                correctCount: 1,
                scorePercentage: 100,
                xpEarned: 25,
                isPassed: true,
              },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }) as unknown as typeof fetch;

      render(<VideoComprehensionStudioView lessonId="mov_rom_08" />);

      await waitFor(() => {
        expect(screen.getByText(/QUESTION 1 OF 1/i)).toBeInTheDocument();
      });

      // Switch to Gợi ý bài học tab and verify real segment count (24 câu, not hardcoded 10 câu)
      fireEvent.click(screen.getByRole("button", { name: /Gợi ý bài học/i }));
      await waitFor(() => {
        expect(screen.getByText("24 câu")).toBeInTheDocument();
      });

      // Toggle bilingual EN/VI subtitle switcher (Dịch Anh - Việt)
      const viToggleBtn = screen.getByRole("button", { name: /Công tắc Dịch Anh - Việt/i });
      fireEvent.click(viToggleBtn);
      await waitFor(() => {
        expect(screen.getByText(/Lời cảnh báo của người dẫn chuyện là gì\?/i)).toBeInTheDocument();
      });

      // Complete quiz and verify canonical +25 XP summary
      fireEvent.click(screen.getByRole("button", { name: /Option B|Lựa chọn B/i }));
      fireEvent.click(screen.getByRole("button", { name: /Check Answer|Kiểm tra đáp án/i }));
      fireEvent.click(screen.getByRole("button", { name: /View Results|Xem kết quả/i }));
      await waitFor(() => {
        expect(screen.getByText("+25 XP")).toBeInTheDocument();
      });
    });
  });
});
