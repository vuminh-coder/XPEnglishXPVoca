// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPathname, mockSearchParams, mockParams } = vi.hoisted(() => ({
  mockPathname: vi.fn(() => "/dashboard"),
  mockSearchParams: vi.fn(() => new URLSearchParams("")),
  mockParams: vi.fn(() => ({ id: "present_simple" })),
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
  useParams: () => mockParams(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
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
    "drag",
    "dragMomentum",
    "onDrag",
    "onDragStart",
    "onDragEnd",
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
    useReducedMotion: () => false,
    useMotionValue: (initial: number) => ({ get: () => initial, set: vi.fn() }),
    useSpring: (val: unknown) => val,
  };
});

vi.mock("@/shared/utils/prefetchEngine", () => ({
  prefetchRouteData: vi.fn(),
}));

vi.mock("@/shared/utils/ttsEngine", () => ({
  speakLessonText: vi.fn(),
  stopTTS: vi.fn(),
}));

import NotFoundPage from "@/app/not-found";
import { Button } from "@/shared/components/ui/Button";
import BottomNav from "@/shared/components/layout/BottomNav";
import Sidebar from "@/shared/components/layout/Sidebar";
import SettingsPage from "@/app/(dashboard)/settings/page";
import { AiConversationTopBar } from "@/features/ai/conversation/components/AiConversationTopBar";
import { AiConversationInputDock } from "@/features/ai/conversation/components/AiConversationInputDock";
import { AiConversationInspectorDock } from "@/features/ai/conversation/components/AiConversationInspectorDock";
import { AiConversationChatStream } from "@/features/ai/conversation/components/AiConversationChatStream";
import { DEFAULT_FREE_TALK_TOPIC, aiTopics } from "@/features/ai/conversation/data/aiTopics";
import { ReadingCatalogView, ReadingPracticeStudio, READING_PASSAGES_DATA } from "@/features/reading";
import { StudioWordDictionarySection } from "@/features/listening/components/StudioWordDictionarySection";
import { useDeepWordLookup } from "@/shared/hooks/useDeepWordLookup";
import { ListeningListingView } from "@/features/listening/components/ListeningListingView";
import { VideoCatalogBrowseView } from "@/features/listening/components/VideoCatalogBrowseView";
import { ShadowingListingView } from "@/features/shadowing/components/ShadowingListingView";
import PracticePage from "@/app/(dashboard)/study/practice/page";
import ExamPrepPage from "@/app/(dashboard)/study/exam-prep/page";
import MyVideoPage from "@/app/(dashboard)/myvideo/page";
import WordLinkClient from "@/app/(dashboard)/study/word-link/WordLinkClient";
import SentenceBuilderClient from "@/app/(dashboard)/study/sentence-builder/SentenceBuilderClient";
import {
  PracticeBottomBar,
  PracticeCompanionSpeech,
  PracticeQuizArena,
  PracticeSpeakingArena,
  PracticeWritingArena,
} from "@/features/practice";
import { useReadingCatalogStore } from "@/stores/readingCatalogStore";
import { useAudioCatalogStore } from "@/stores/audioCatalogStore";
import { useExamCatalogStore } from "@/stores/examCatalogStore";
import { useVideoStore } from "@/stores/videoStore";
import { useUserStore } from "@/stores/userStore";
import { useUiStore } from "@/stores/uiStore";
import { useGrammarProgressStore } from "@/stores/grammarProgressStore";
import { CommunityHub, CommunityLeaderboardView, ActiveFriendsList, SeasonRankCard, GroupListGrid } from "@/features/community";
import GrammarCatalogPage from "@/app/(dashboard)/study/grammar/page";
import GrammarTopicDetailPage from "@/app/(dashboard)/study/grammar/[id]/page";
import FloatingAiChatbot from "@/features/ai/components/FloatingAiChatbot/FloatingAiChatbot";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import VocabularyThemesClientList from "@/app/(dashboard)/vocabulary/VocabularyThemesClientList";
import ThemeDetailPage from "@/app/(dashboard)/vocabulary/[id]/page";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useVocabularyCatalogStore } from "@/stores/vocabularyCatalogStore";
import { useAuthStore } from "@/stores/authStore";

describe("Core UI Components & Navigation (DOM)", () => {
  beforeEach(() => {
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
    Object.defineProperty(window, "localStorage", { writable: true, value: storageMock });
    Object.defineProperty(globalThis, "localStorage", { writable: true, value: storageMock });

    mockPathname.mockReturnValue("/dashboard");
    mockSearchParams.mockReturnValue(new URLSearchParams(""));
    document.documentElement.removeAttribute("data-theme");
    useUiStore.setState({
      theme: "light",
      sidebarOpen: false,
      sidebarCollapsed: false,
      hideBottomNav: false,
    });
    useUserStore.setState({
      user: {
        id: "user_ui_1",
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

    Object.defineProperty(window, "matchMedia", {
      writable: true,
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
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders branded NotFoundPage (404) with Royal Blue CTA linking to /dashboard", () => {
    render(<NotFoundPage />);
    expect(screen.getByText(/Lỗi 404/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Không tìm thấy trang này/i })).toBeInTheDocument();

    const homeLink = screen.getByRole("link", { name: /Về Bảng Điều Khiển/i });
    expect(homeLink).toHaveAttribute("href", "/dashboard");
    expect(homeLink.className).toContain("bg-brand");

    const lsLink = screen.getByRole("link", { name: /Luyện Nghe – Nói/i });
    expect(lsLink).toHaveAttribute("href", "/study/listening-speaking");
  });

  it("Button uses rounded-xl, Royal Blue focus ring, disables during isLoading, and fires onClick when ready", () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Xác nhận</Button>);

    const btn = screen.getByRole("button", { name: /Xác nhận/i });
    expect(btn.className).toContain("rounded-xl");
    expect(btn.className).toContain("focus-visible:ring-brand");
    expect(btn).not.toBeDisabled();

    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button isLoading onClick={onClick}>
        Đang xử lý
      </Button>
    );
    expect(screen.getByRole("button", { name: /Đang xử lý/i })).toBeDisabled();
  });

  it("BottomNav removes fake Cộng đồng badge and hides cleanly on studio lesson query routes", async () => {
    mockPathname.mockReturnValue("/dashboard");
    render(<BottomNav />);

    expect(screen.getByRole("navigation", { name: /Mobile navigation/i })).toBeInTheDocument();
    const aiLink = screen.getByRole("link", { name: "Hội thoại AI" });
    expect(aiLink).toHaveAttribute("href", "/ai/conversation");
    const communityLink = screen.getByRole("link", { name: "Cộng đồng" });
    expect(communityLink).toHaveAttribute("href", "/community");
    expect(communityLink.textContent).toBe("");

    cleanup();
    mockPathname.mockReturnValue("/study/dictation");
    mockSearchParams.mockReturnValue(new URLSearchParams("id=lesson-1"));
    render(<BottomNav />);

    await waitFor(() => {
      expect(screen.queryByRole("navigation", { name: /Mobile navigation/i })).not.toBeInTheDocument();
    });
  });

  it("Sidebar shows unified 'Hội thoại AI' for /ai/conversation with gradient AI text (no pill badge), hides 'Luyện nói', and enforces RBAC", async () => {
    render(<Sidebar />);

    const convLink = await screen.findByRole("link", { name: /Hội thoại AI/i });
    expect(convLink).toHaveAttribute("href", "/ai/conversation");
    expect(convLink).toHaveTextContent("Hội thoại AI");
    // No separate pill badge ("AI") inside the Hội thoại AI link
    expect(convLink.querySelector(".rounded-full")).toBeNull();

    const roadmapLink = await screen.findByRole("link", { name: /Lộ trình AI/i });
    expect(roadmapLink).toHaveAttribute("href", "/roadmap");
    expect(roadmapLink).toHaveTextContent("Lộ trình AI");
    // Match Hội thoại AI styling: gradient AI typography with no rounded-full pill badge
    expect(roadmapLink.querySelector(".rounded-full")).toBeNull();
    expect(roadmapLink.querySelector(".bg-clip-text.text-transparent")).not.toBeNull();
    expect(screen.queryByText("Luyện nói")).not.toBeInTheDocument();
    expect(screen.queryByText("Luyện viết")).not.toBeInTheDocument();
    const brandContainer = screen.getAllByText(/XP Voca/i)[0].closest("div");
    expect(brandContainer?.className).toContain("leading-snug");
    expect(brandContainer?.className).not.toContain("truncate");
    expect(brandContainer?.className).not.toContain("leading-none");

    const collapseBtn = screen.getByRole("button", { name: /Thu gọn thanh bên/i });
    expect(collapseBtn.className).toContain("bg-transparent");
    expect(collapseBtn.className).not.toContain("hover:bg-slate");

    // Collapsing sidebar renders the X logo without rounded-* corner clipping or py-[0.5px] squeeze
    fireEvent.click(collapseBtn);
    const collapsedLogoImg = await screen.findByAltText("XP Logo");
    expect(collapsedLogoImg.className).not.toMatch(/\brounded-/);
    expect(collapsedLogoImg.className).toContain("object-contain");
    expect(collapsedLogoImg.closest("a")?.className).toContain("overflow-visible");
    expect(collapsedLogoImg.closest("a")?.className).not.toContain("py-[0.5px]");

    const userCard = screen.getByRole("button", { name: /Nguyễn Minh Anh/i });
    fireEvent.click(userCard);

    await waitFor(() => {
      expect(screen.getByRole("link", { name: /Kiểm tra trình độ/i })).toHaveAttribute(
        "href",
        "/onboarding"
      );
    });
    expect(screen.queryByRole("link", { name: /Quản trị Admin/i })).not.toBeInTheDocument();

    cleanup();
    useUserStore.setState({
      user: {
        id: "admin_ui_1",
        username: "admin01",
        email: "admin@xpenglish.vn",
        fullName: "Quản trị viên",
        role: "ADMIN",
        xp: 900,
        level: 5,
        streak: 10,
        coins: 500,
      } as never,
    });

    render(<Sidebar />);
    const adminCard = await screen.findByRole("button", { name: /Quản trị viên/i });
    fireEvent.click(adminCard);

    const adminLink = await screen.findByRole("link", { name: /Quản trị Admin/i });
    expect(adminLink).toHaveAttribute("href", "/admin");
    expect(screen.getByRole("link", { name: /Kiểm tra trình độ/i })).toHaveAttribute(
      "href",
      "/onboarding"
    );
  });

  it("SettingsPage toggles global dark theme in useUiStore and links back to /onboarding", async () => {
    render(<SettingsPage />);

    const onboardingLink = await screen.findByRole("link", {
      name: /Làm lại bài kiểm tra đầu vào/i,
    });
    expect(onboardingLink).toHaveAttribute("href", "/onboarding");

    const toggleDarkBtn = screen.getByRole("switch", {
      name: /Chuyển đổi giao diện sáng\/tối/i,
    });
    fireEvent.click(toggleDarkBtn);

    expect(useUiStore.getState().theme).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("AiConversationTopBar exposes unboxed inline Topic search and direct voice/difficulty cycling without Thay đổi button", () => {
    const onSelectTopic = vi.fn();
    const onSelectCustomTopic = vi.fn();
    const onCyclePersona = vi.fn();
    const onCycleDifficulty = vi.fn();

    render(
      <AiConversationTopBar
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        allTopics={aiTopics}
        currentPersona={{
          id: "native_friend",
          name: "Alex",
          roleTitle: "American Friendly Coach",
          avatarEmoji: "🇺🇸",
          accent: "en-US",
          countryCode: "US",
          countryName: "Hoa Kỳ",
          flag: "🇺🇸",
          speakerIndex: 1,
          description: "",
          tonePrompt: "",
        }}
        currentDifficulty="Beginner"
        onSelectTopic={onSelectTopic}
        onSelectCustomTopic={onSelectCustomTopic}
        onCyclePersona={onCyclePersona}
        onCycleDifficulty={onCycleDifficulty}
      />
    );

    const topicInput = screen.getByLabelText(/Chủ đề:/i) as HTMLInputElement;
    expect(topicInput).toBeInTheDocument();
    expect(topicInput.value).toBe(DEFAULT_FREE_TALK_TOPIC.name);
    expect(screen.queryByRole("button", { name: /Thay đổi/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Alex/i }));
    expect(onCyclePersona).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Dễ/i }));
    expect(onCycleDifficulty).toHaveBeenCalledTimes(1);

    fireEvent.focus(topicInput);
    expect(topicInput.value).toBe("");
    // Must not render any floating popup menu when focused
    expect(screen.queryByText(/Gợi ý chủ đề/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Hoặc thử tình huống mới/i)).not.toBeInTheDocument();

    fireEvent.change(topicInput, { target: { value: "Du lịch Đà Lạt" } });
    fireEvent.keyDown(topicInput, { key: "Enter" });

    expect(onSelectCustomTopic).toHaveBeenCalledWith("Du lịch Đà Lạt");
  });

  it("Clicking suggested phrases in InputDock or InspectorDock inserts into input without auto-sending", () => {
    const onSendMessage = vi.fn();
    const setInputText = vi.fn();
    const onInsertPhrase = vi.fn();

    render(
      <>
        <AiConversationInputDock
          inputText=""
          setInputText={setInputText}
          spokenText=""
          isRecording={false}
          recordingTime={0}
          isSpeaking={false}
          isAiTyping={false}
          currentSuggestions={{
            words: [{ word: "itinerary", meaning: "lịch trình" }],
            phrases: ["I'd love to tell you about..."],
          }}
          onMicrophoneToggle={vi.fn()}
          onResetSpeech={vi.fn()}
          onSendMessage={onSendMessage}
        />
        <AiConversationInspectorDock
          currentTopic={DEFAULT_FREE_TALK_TOPIC}
          completedGoalIds={[]}
          completedGoalsCount={0}
          currentSuggestions={{
            words: [{ word: "itinerary", meaning: "lịch trình" }],
            phrases: ["One of my dream destinations is..."],
          }}
          onWordClick={vi.fn()}
          onInsertPhrase={onInsertPhrase}
          onSendMessage={onSendMessage}
        />
      </>
    );

    expect(screen.getByText("Click để chèn")).toBeInTheDocument();
    expect(screen.queryByText("Click để gửi")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /I'd love to tell you about\.\.\./i }));
    expect(onSendMessage).not.toHaveBeenCalled();
    expect(setInputText).toHaveBeenCalledWith("I'd love to tell you about ");

    fireEvent.click(screen.getByRole("button", { name: /One of my dream destinations is\.\.\./i }));
    expect(onSendMessage).not.toHaveBeenCalled();
    expect(onInsertPhrase).toHaveBeenCalledWith("One of my dream destinations is...");
  });

  it("AiConversationChatStream collapses natural sentence analysis by default and expands on click, while auto-opening errors", () => {
    const { container } = render(
      <AiConversationChatStream
        messages={[
          {
            id: "a1",
            role: "ai",
            text: "Hello! What do you like doing in your free time?",
          },
          {
            id: "u1",
            role: "user",
            text: "What kind of music do you like?",
            sentenceAnalysis: {
              focusTopic: "Hỏi sở thích âm nhạc",
              quality: "natural",
              feedback: "Câu hỏi tự nhiên, đúng ngữ pháp.",
            },
          },
          {
            id: "u2",
            role: "user",
            text: "I go to Hanoi yesterday.",
            sentenceAnalysis: {
              focusTopic: "Kể chuyến đi Hà Nội hôm qua",
              quality: "has_error",
              feedback: "Cần chia quá khứ đơn 'went'.",
            },
            grammarCorrection: {
              hasError: true,
              original: "I go to Hanoi yesterday.",
              corrected: "I went to Hanoi yesterday.",
              explanation: "Dùng quá khứ đơn 'went' với 'yesterday'.",
            },
          },
        ]}
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        isAiTyping={false}
        soundEnabled={true}
        onToggleSound={vi.fn()}
        showTranslations={{}}
        onToggleTranslation={vi.fn()}
        onWordClick={vi.fn()}
        onSpeakText={vi.fn()}
        user={null}
        chatBottomRef={{ current: null }}
      />
    );

    // u1 ("natural") collapsed initially: summary status line visible, detail feedback hidden
    const naturalToggle = screen.getByRole("button", { name: /Tự nhiên.*Hỏi sở thích âm nhạc/i });
    expect(naturalToggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Câu hỏi tự nhiên, đúng ngữ pháp.")).not.toBeInTheDocument();

    // u2 ("has_error") auto-expanded immediately
    const errToggle = screen.getByRole("button", {
      name: /Cần sửa lỗi.*Kể chuyến đi Hà Nội hôm qua/i,
    });
    expect(errToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("I went to Hanoi yesterday.")).toBeInTheDocument();

    // Click u1 toggle -> expands analysis details
    fireEvent.click(naturalToggle);
    expect(naturalToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Câu hỏi tự nhiên, đúng ngữ pháp.")).toBeInTheDocument();

    // AI avatar uses unboxed gradient sparkle SVG sized proportionally (w-9 h-9) instead of bordered Bot icon circle
    const aiAvatar = screen.getByTestId("ai-sparkle-avatar");
    expect(aiAvatar.className).not.toContain("border");
    expect(aiAvatar.className).not.toContain("rounded-full");
    expect(aiAvatar.querySelector("svg")?.getAttribute("class")).toContain("w-9 h-9");
    expect(container.querySelector(".lucide-bot")).toBeNull();
  });

  it("ReadingCatalogView exposes h1 heading, strict A1-A2 basic carousel, clean cards without boilerplate pills, and CTA in empty completed tab", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ completedIds: [] }),
    } as Response);
    useReadingCatalogStore.getState().resetFilters();
    useReadingCatalogStore.setState({ completedPassageIds: [] });

    render(<ReadingCatalogView />);

    expect(screen.getByRole("heading", { level: 1, name: "Đọc hiểu" })).toBeInTheDocument();
    expect(screen.getByText(/0\/40 bài đã đọc/i)).toBeInTheDocument();
    expect(screen.queryByText("Đọc bài")).not.toBeInTheDocument();

    // First section heading ("A1 - A2") groups 5 unboxed cover-image items per row (11 A1-A2 passages / 5 per page = 3)
    expect(screen.getByText("1/3")).toBeInTheDocument();
    const firstCardThumb = screen.getAllByTestId("reading-card-thumb")[0];
    expect(firstCardThumb.className).toContain("aspect-[16/10]");
    expect(firstCardThumb.className).not.toContain("w-[64px]");
    const firstCardLink = firstCardThumb.closest("a");
    expect(firstCardLink?.className).toContain("bg-transparent");
    expect(firstCardLink?.className).toContain("border-0");
    expect(firstCardLink?.className).not.toContain("border-slate-200");
    expect(firstCardLink?.parentElement?.className).toContain("lg:grid-cols-5");

    // Completed empty state exposes recovery CTA
    fireEvent.click(screen.getByRole("button", { name: "Đã hoàn thành" }));
    expect(screen.getByRole("button", { name: /Khám phá tất cả bài đọc/i })).toBeInTheDocument();
    fetchSpy.mockRestore();
  });

  it("ReadingPracticeStudio restores sidebar state, allows text selection, filters dictionary placeholder, and preserves Rule 18 primary CTA", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
    } as Response);
    useUiStore.setState({ sidebarCollapsed: false });

    const { unmount } = render(
      <ReadingPracticeStudio passage={READING_PASSAGES_DATA[0]} allPassages={READING_PASSAGES_DATA} />
    );

    // Collapses sidebar while reading, restores to false when leaving
    expect(useUiStore.getState().sidebarCollapsed).toBe(true);

    // Right panel renders as slim edge-docked inspector rail (mirrors /ai/conversation) and reading sheet balances width at max-w-3xl
    const rightPanel = screen.getByTestId("reading-right-panel");
    expect(rightPanel.className).toContain("lg:border-l");
    expect(rightPanel.className).toContain("lg:w-[320px]");
    const passageSheet = screen.getByTestId("reading-passage-sheet");
    expect(passageSheet.className).toContain("max-w-3xl");
    expect(passageSheet.className).not.toContain("max-w-[65ch]");

    const q1Pill = screen.getByRole("button", { name: "Câu 1" });
    expect(q1Pill.className.split(/\s+/)).not.toContain("bg-brand");
    const submitBtn = screen.getByRole("button", { name: /Nộp bài/i });
    expect(submitBtn.className).toContain("bg-brand");

    // Clicking "reduced" (inflected stem) or "maintenance" extracts real passage sentences instead of Vietnamese boilerplate
    const reducedTokens = screen.getAllByText("reduced");
    fireEvent.click(reducedTokens[0]);
    await waitFor(() => {
      expect(screen.getByText(/operate on a reduced schedule/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Gốc từ "reduce"/i)).not.toBeInTheDocument();

    const maintenanceTokens = screen.getAllByText("maintenance");
    fireEvent.click(maintenanceTokens[0]);
    await waitFor(() => {
      expect(screen.getByText(/Regular maintenance work on the heating system/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Bấm biểu tượng loa/i)).not.toBeInTheDocument();

    unmount();
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);
    fetchSpy.mockRestore();
  });

  it("ListeningListingView, ShadowingListingView, and VideoCatalogBrowseView render unboxed 5-column landscape tiles", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
    } as Response);
    useAudioCatalogStore.getState().resetFilters();

    const sampleBasicLessons = Array.from({ length: 6 }, (_, i) => ({
      id: `lesson_basic_${i + 1}`,
      title: `Lesson Topic ${i + 1}`,
      category: "Daily Life",
      level: "A1",
      duration: "3 min",
      totalSentences: 10,
    }));

    const { unmount: unmountListening } = render(
      <ListeningListingView
        lessonsList={sampleBasicLessons}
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
        newLevel="A1"
        setNewLevel={vi.fn()}
        isExtractingYoutube={false}
        isCreatingLesson={false}
        handleCreateArticle={vi.fn(async () => {})}
        handleShuffleBasic={vi.fn()}
        handleShuffleAdvanced={vi.fn()}
        isShufflingBasic={false}
        isShufflingAdvanced={false}
        displayedBasicLessons={sampleBasicLessons}
        displayedAdvancedLessons={[]}
        activeHubMode="audio"
        basePath="/study/dictation/audio"
      />
    );

    // 6 lessons paginated at 5 per row -> 1/2 (without redundant "Đổi bài" button or boxed pill level)
    expect(screen.getByText("1/2")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Đổi bài/i })).toBeNull();
    const listeningLevelLabel = screen.getByText("A1 - A2");
    expect(listeningLevelLabel.className).not.toContain("rounded-full");
    expect(listeningLevelLabel.className).not.toContain("bg-blue-50");
    expect(screen.queryByText("Luyện nghe")).not.toBeInTheDocument();
    const listeningThumb = screen.getAllByTestId("editorial-card-thumb")[0];
    expect(listeningThumb.className).toContain("aspect-[16/10]");
    const listeningBtn = listeningThumb.closest("button");
    expect(listeningBtn?.className).toContain("bg-transparent");
    expect(listeningBtn?.className).toContain("border-0");
    expect(listeningBtn?.parentElement?.parentElement?.className).toContain("lg:grid-cols-5");
    unmountListening();

    const { unmount: unmountShadowing } = render(
      <ShadowingListingView
        lessonsList={sampleBasicLessons}
        completedLessonIds={[]}
        selectedLessonId={null}
        listingSearch=""
        setListingSearch={vi.fn()}
        onSelectLesson={vi.fn()}
        onOpenExplorerModal={vi.fn()}
        displayedBasicLessons={sampleBasicLessons}
        displayedAdvancedLessons={[]}
        handleShuffleBasic={vi.fn()}
        handleShuffleAdvanced={vi.fn()}
        activeHubMode="audio"
        basePath="/study/shadowing/audio"
      />
    );

    expect(screen.getByText("1/2")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Đổi bài/i })).toBeNull();
    const shadowingLevelLabel = screen.getByText("A1 - A2");
    expect(shadowingLevelLabel.className).not.toContain("rounded-full");
    expect(shadowingLevelLabel.className).not.toContain("bg-blue-50");
    expect(screen.queryByText("Luyện nói")).not.toBeInTheDocument();
    const shadowingThumb = screen.getAllByTestId("editorial-card-thumb")[0];
    expect(shadowingThumb.className).toContain("aspect-[16/10]");
    const shadowingBtn = shadowingThumb.closest("button");
    expect(shadowingBtn?.className).toContain("bg-transparent");
    expect(shadowingBtn?.parentElement?.parentElement?.className).toContain("lg:grid-cols-5");
    unmountShadowing();

    const { container: videoContainer } = render(<VideoCatalogBrowseView practiceMode="dictation" />);
    expect(videoContainer.querySelectorAll("a button").length).toBe(0);
    expect(videoContainer.querySelectorAll("button a").length).toBe(0);
    const videoThumb = screen.getAllByTestId("editorial-card-thumb")[0];
    expect(videoThumb.className).toContain("aspect-[16/10]");
    const videoArticle = videoThumb.closest("article");
    expect(videoArticle?.className).toContain("bg-transparent");
    expect(videoArticle?.className).toContain("border-0");
    expect(videoArticle?.parentElement?.parentElement?.className).toContain("lg:grid-cols-5");
    expect(screen.getAllByText("Đọc hiểu AI").length).toBeGreaterThan(0);
    expect(screen.queryAllByText("Học Ngay")).toHaveLength(0);

    fetchSpy.mockRestore();
  });

  it("Practice Studio auto-collapses sidebar, avoids writing audio spoilers, enforces boxed input, unboxes idle speaking, and anchors full-bleed bottom bar", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
    } as Response);

    mockSearchParams.mockReturnValue(new URLSearchParams("theme=t_basic_greetings&from=hub"));
    useUiStore.setState({ sidebarCollapsed: false, hideBottomNav: false });
    const { unmount: unmountPractice } = render(<PracticePage />);
    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    expect(screen.getByTestId("practice-topic-badge")).toBeInTheDocument();
    const bottomBar = screen.getByTestId("practice-bottom-bar");
    expect(bottomBar.className).toContain("w-full");
    expect(bottomBar.className).not.toContain("-mx-4");
    unmountPractice();
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);

    const sampleWord = {
      id: "w_hello",
      word: "hello",
      meaning: "xin chào",
      ipa: "/həˈləʊ/",
      type: "interjection",
      level: "A1",
      topic: "Chào hỏi & Giao tiếp",
      example: "Hello, nice to meet you.",
      exampleVi: "Xin chào, rất vui được gặp bạn.",
    };

    // Writing prompt suppresses audio before answering + shows POS hint, reveals audio once answered, and renders unboxed prompt without speech bubble border
    const { container: speechContainer, rerender: rerenderSpeech, unmount: unmountSpeech } = render(
      <PracticeCompanionSpeech currentWord={sampleWord} subMode="writing" isAnswered={false} />
    );
    expect(screen.queryByLabelText("Nghe phát âm chuẩn")).not.toBeInTheDocument();
    expect(screen.getByText("Thán từ")).toBeInTheDocument();
    expect(speechContainer.innerHTML).not.toContain("border-2");
    rerenderSpeech(<PracticeCompanionSpeech currentWord={sampleWord} subMode="writing" isAnswered={true} isCorrect={true} />);
    expect(screen.getByLabelText("Nghe phát âm chuẩn")).toBeInTheDocument();
    unmountSpeech();

    // Quiz options and timer render flat & unboxed (zero 3D border-b-[5px] bricks or pill borders)
    const { unmount: unmountQuiz } = render(
      <PracticeQuizArena
        currentWord={sampleWord}
        quizOptions={[
          { id: "o1", text: "buổi tối", isCorrect: false },
          { id: "o2", text: "xin chào", isCorrect: true },
        ]}
        qSelectedOpt={null}
        qIsAnswered={false}
        questionTimeLeft={28}
        onSelectOption={vi.fn()}
      />
    );
    const quizOptionBtn = screen.getByRole("button", { name: /A\.\s*buổi tối/i });
    expect(quizOptionBtn.className).toContain("border-theme");
    expect(quizOptionBtn.className).not.toContain("border-b-[5px]");
    expect(quizOptionBtn.className).not.toContain("border-2");
    expect(screen.getByRole("timer").className).not.toContain("rounded-full");
    unmountQuiz();

    // Writing input uses complete box border (Rule 15), not dashed underline
    const inputRef = { current: null };
    const { unmount: unmountWriting } = render(
      <PracticeWritingArena
        currentWord={sampleWord}
        writingInputRef={inputRef}
        wInput=""
        setWInput={vi.fn()}
        wIsAnswered={false}
        wIsCorrect={false}
        wShowHint={false}
        setWShowHint={vi.fn()}
        questionTimeLeft={28}
        onCheckWriting={vi.fn()}
      />
    );
    const input = screen.getByLabelText("Nhập từ tiếng Anh");
    expect(input.className).toContain("border-2");
    expect(input.className).toContain("rounded-2xl");
    expect(input.className).not.toContain("border-dashed");
    unmountWriting();

    // Speaking removes static gray bordered container before recording/error
    const { rerender: rerenderSpeak, unmount: unmountSpeak } = render(
      <PracticeSpeakingArena
        currentWord={sampleWord}
        isListening={false}
        transcript=""
        accuracy={0}
        isCorrect={false}
        isAnswered={false}
        speechError={null}
        questionTimeLeft={25}
        onStartSpeaking={vi.fn()}
      />
    );
    expect(screen.getByRole("status").className).not.toContain("border-slate-200");
    rerenderSpeak(
      <PracticeSpeakingArena
        currentWord={sampleWord}
        isListening={false}
        transcript="hello"
        accuracy={100}
        isCorrect={true}
        isAnswered={true}
        speechError={null}
        questionTimeLeft={25}
        onStartSpeaking={vi.fn()}
      />
    );
    expect(screen.getByRole("status").className).toContain("border-theme");
    unmountSpeak();

    // Flashcard controls live directly inside full-bleed PracticeBottomBar
    render(
      <PracticeBottomBar
        canSubmit={false}
        isAnswered={false}
        isCorrect={false}
        correctAnswerText="xin chào"
        subMode="flashcard"
        fIsFlipped={true}
        onFlipCard={vi.fn()}
        onRateFlashcard={vi.fn()}
        onSubmit={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: /1\. Cần ôn lại/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /2\. Đã nhớ/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /3\. Thuộc lòng/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /1\. Cần ôn lại/i }).className).not.toContain("border-b-[4px]");

    fetchSpy.mockRestore();
  });

  it("Word Link Studio auto-collapses sidebar, removes boxed speech & 3D ledges, applies flat 1px borders, and updates paired progress", () => {
    mockSearchParams.mockReturnValue(new URLSearchParams("theme=t_basic_greetings&unit=1&part=1"));
    useUiStore.setState({ sidebarCollapsed: false, hideBottomNav: false });
    const { container, unmount } = render(<WordLinkClient />);

    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    expect(useUiStore.getState().hideBottomNav).toBe(true);
    expect(screen.getByTestId("wordlink-topic-badge")).toBeInTheDocument();

    const bottomBar = screen.getByTestId("wordlink-bottom-bar");
    expect(bottomBar.className).toContain("w-full");

    // Companion strip must not use speech-bubble borders or dashed word underlines
    expect(container.innerHTML).not.toContain("border-dashed");
    expect(container.innerHTML).not.toContain("border-b-4");
    expect(container.innerHTML).not.toContain("border-2");

    // Column headers & flat 1px-bordered pair tiles
    expect(screen.getByText("Tiếng Anh")).toBeInTheDocument();
    expect(screen.getByText("Tiếng Việt")).toBeInTheDocument();
    const leftBtn = container.querySelector('button[data-pair-id="p0"][data-side="left"]');
    const rightBtn = container.querySelector('button[data-pair-id="p0"][data-side="right"]');
    expect(leftBtn).not.toBeNull();
    expect(rightBtn).not.toBeNull();
    expect(leftBtn!.className).toContain("border-theme");
    expect(leftBtn!.className).toContain("min-h-[56px]");
    expect(leftBtn!.innerHTML).toContain("items-baseline");
    expect(rightBtn!.innerHTML).toContain("leading-snug");
    expect(rightBtn!.innerHTML).not.toContain("leading-none");
    expect(rightBtn!.innerHTML).not.toContain("truncate");

    // Click left English tile -> companion shows Vietnamese prompt; click matching right tile -> matched count increments
    fireEvent.click(leftBtn!);
    expect(leftBtn!.className).toContain("border-brand");
    expect(screen.getByText("Chọn nghĩa tiếng Việt cho:")).toBeInTheDocument();

    fireEvent.click(rightBtn!);
    expect(screen.getByText("1 / 4 cặp")).toBeInTheDocument();

    unmount();
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);
    expect(useUiStore.getState().hideBottomNav).toBe(false);
  });

  it("Sentence Builder Studio auto-collapses sidebar, unboxes prompt without dashed word underlines, uses flat 1px chips, and anchors full-bleed bottom bar", () => {
    mockSearchParams.mockReturnValue(new URLSearchParams("theme=t_basic_greetings&unit=1&part=1"));
    useUiStore.setState({ sidebarCollapsed: false, hideBottomNav: false });
    const { container, unmount } = render(<SentenceBuilderClient />);

    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    expect(useUiStore.getState().hideBottomNav).toBe(true);
    expect(screen.getByTestId("sentencebuilder-topic-badge")).toBeInTheDocument();

    const bottomBar = screen.getByTestId("sentencebuilder-bottom-bar");
    expect(bottomBar.className).toContain("w-full");
    expect(bottomBar.className).not.toContain("-mx-4");

    // Zero 3D ledges, zero boxed speech bubble borders, and zero dashed underlines on the Vietnamese prompt
    expect(container.innerHTML).not.toContain("border-b-4");
    expect(container.innerHTML).not.toContain("border-2");
    expect(container.innerHTML).not.toContain("border-dashed");

    // Prompt displays clean Vietnamese sentence without clipping + Kiểm tra starts disabled
    expect(screen.getByText(/Dịch câu này sang tiếng Anh:/i)).toBeInTheDocument();
    const checkBtn = screen.getByRole("button", { name: /Kiểm tra/i });
    expect(checkBtn).toBeDisabled();

    // Selecting any word bank token places it on the ruled lines, enables Kiểm tra, and shows Xóa hết
    const chipButtons = Array.from(container.querySelectorAll("button")).filter((btn) =>
      btn.className.includes("border-slate-200/90")
    );
    expect(chipButtons.length).toBeGreaterThan(2);
    fireEvent.click(chipButtons[0]);

    expect(checkBtn).not.toBeDisabled();
    expect(screen.getByRole("button", { name: /Xóa hết/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Xóa hết/i }));
    expect(checkBtn).toBeDisabled();

    // Re-select and submit -> reveals feedback & flat Tiếp tục button
    const refreshedChips = Array.from(container.querySelectorAll("button")).filter((btn) =>
      btn.className.includes("border-slate-200/90")
    );
    fireEvent.click(refreshedChips[0]);
    fireEvent.click(screen.getByRole("button", { name: /Kiểm tra/i }));
    expect(screen.getByRole("button", { name: /Tiếp tục|Xem kết quả/i })).toBeInTheDocument();

    unmount();
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);
    expect(useUiStore.getState().hideBottomNav).toBe(false);
  });

  it("Exam Prep Hub & Focus Workspace use flat 2D styling without 3D ledges, hide bottom nav in test mode, and disambiguate Submit CTA", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, papers: [] }),
    } as Response);

    useExamCatalogStore.getState().quitExamToHub();
    useUiStore.setState({ sidebarCollapsed: false, hideBottomNav: false });
    mockPathname.mockReturnValue("/study/exam-prep");

    const { container, unmount } = render(<ExamPrepPage />);

    // Outer Hub hides AppTopHeader on Desktop (lg:hidden), groups papers into 3 topic carousels (5 cards per row), zero 3D ledges
    expect(await screen.findByText(/Tất cả bộ đề/i)).toBeInTheDocument();
    const mobileOnlyCreateBtn = screen.getByRole("button", { name: /^Tạo AI$/i });
    const hubTopHeader = mobileOnlyCreateBtn.closest('div[class*="sticky"]');
    expect(hubTopHeader?.className).toContain("lg:hidden");
    expect(screen.getByRole("heading", { name: /Thi thử đề chuẩn/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Tạo Đề Mới AI/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /ETS TOEIC Nghe & Đọc/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /IELTS Academic & General Full Test/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Luyện Nói & Viết AI Chuẩn Quốc Tế/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Lướt phải ETS TOEIC Nghe & Đọc/i })).toBeInTheDocument();
    expect(container.innerHTML).toContain("lg:grid-cols-5");
    expect(container.innerHTML).not.toContain("border-b-[3px]");
    expect(container.innerHTML).not.toContain("border-b-[2px]");

    // Enter first exam -> switches into Focus Workspace (collapses sidebar + hides mobile bottom nav)
    const enterButtons = screen.getAllByRole("button", { name: /Vào thi/i });
    expect(enterButtons.length).toBeGreaterThan(0);
    fireEvent.click(enterButtons[0]);

    expect(await screen.findByText(/Phiếu Trả Lời/i)).toBeInTheDocument();
    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    expect(useUiStore.getState().hideBottomNav).toBe(true);
    expect(container.innerHTML).not.toContain("border-b-[3px]");
    expect(container.innerHTML).not.toContain("leading-none");
    expect(container.innerHTML).not.toContain("scale-[1.04]");
    // Dedicated flush 1-column Answer Dock on desktop (matching /study/reading/[id])
    const answerDock = screen.getByTestId("exam-answer-sheet-dock");
    expect(answerDock.tagName.toLowerCase()).toBe("aside");
    expect(answerDock.className).toContain("lg:border-l");
    expect(
      Array.from(answerDock.querySelectorAll("button")).some((b) =>
        /^(Trước|Tiếp|Nộp bài)/i.test(b.textContent?.trim() ?? "")
      )
    ).toBe(false);

    // Select an MCQ answer option -> renders crisp flat tonal border selection and increments answered count
    const optionButtons = Array.from(container.querySelectorAll("button")).filter((btn) =>
      btn.querySelector("span")?.textContent?.trim() === "A"
    );
    expect(optionButtons.length).toBeGreaterThan(0);
    fireEvent.click(optionButtons[0]);
    expect(optionButtons[0].className).toContain("bg-brand-tint");
    expect(optionButtons[0].className).toContain("border-brand");
    expect(screen.getByText(/Phiếu Trả Lời \(1\/\d+\)/i)).toBeInTheDocument();

    // Workspace primary Submit CTA ("Nộp bài (X/Y)") sits directly beneath Flag & Next in Left panel, opening Confirm Modal
    const workspaceSubmitBtn = screen.getByTestId("workspace-submit-btn");
    expect(workspaceSubmitBtn).toHaveTextContent(/Nộp bài \(1\/\d+\)/i);
    fireEvent.click(workspaceSubmitBtn);

    expect(await screen.findByRole("button", { name: /Xác nhận nộp bài/i })).toBeInTheDocument();
    const quitButtons = screen.getAllByRole("button", { name: /Thoát bài thi/i });
    fireEvent.click(quitButtons[quitButtons.length - 1]);

    await waitFor(() => {
      expect(useUiStore.getState().sidebarCollapsed).toBe(false);
      expect(useUiStore.getState().hideBottomNav).toBe(false);
    });

    unmount();
    useExamCatalogStore.getState().quitExamToHub();
    fetchSpy.mockRestore();
  });

  it("MyVideo Page renders inline H1, single-row unboxed YouTube import bar, underline dock tabs, and 5-column unboxed editorial tiles", async () => {
    useVideoStore.getState().resetSession();
    mockPathname.mockReturnValue("/myvideo");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, vocab: [] }),
    } as Response);

    const { container, unmount } = render(<MyVideoPage />);

    // Desktop inline H1 heading + accessible external labels on URL & Search inputs (Rule 6)
    expect(await screen.findByRole("heading", { name: /^Video của tôi$/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Đường dẫn video YouTube cần học/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tìm kiếm video bài học/i)).toBeInTheDocument();

    // Zero shadow-md card bloat, zero nested interactive buttons, unboxed YouTube import controls, unboxed aside dock, 5-column unboxed editorial grid
    expect(container.innerHTML).not.toContain("shadow-md");
    expect(container.querySelectorAll("button button").length).toBe(0);
    const difficultyGroup = screen.getByRole("group", { name: /Mức độ bài học/i });
    expect(difficultyGroup.className).not.toContain("bg-slate-100");
    const speedGroup = screen.getByRole("group", { name: /Tốc độ phát video/i });
    expect(speedGroup.className).not.toContain("bg-slate-100");
    expect(speedGroup.className).not.toContain("rounded-full");
    expect(container.querySelector("aside")?.className || "").toContain("lg:border-l");
    expect(container.innerHTML).toContain("lg:grid-cols-5");
    expect(screen.getAllByTestId("editorial-card-thumb").length).toBeGreaterThan(0);

    // Switch Study Dock to "Chép Chính Tả" -> opens unboxed Dictation prompt, sentence navigation & input
    const dictationTabBtn = screen.getByRole("button", { name: /Chép Chính Tả/i });
    fireEvent.click(dictationTabBtn);
    expect(await screen.findByLabelText(/Điền từ còn thiếu/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Câu tiếp/i })).toBeInTheDocument();

    unmount();
    useVideoStore.getState().resetSession();
    fetchSpy.mockRestore();
  });

  it("StudioWordDictionarySection + useDeepWordLookup render unboxed inline lookup without nested boxes or placeholder spam", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        word: "bakery",
        ipa: "/ˈbeɪ.kə.ri/",
        pos: "Danh từ",
        meaning: "Tiệm bánh",
        englishDef: "A place where bread and cakes are made or sold.",
        example: "I bought fresh bread at the bakery.",
      }),
    } as Response);
    const speakSpy = vi.fn();

    function Harness() {
      const { selectedWord, isWordLookupLoading, lookupWord, clearWordLookup } = useDeepWordLookup();
      return (
        <div>
          <button type="button" onClick={() => lookupWord("Bakery", "We went to the bakery.")}>
            Tra tu Bakery
          </button>
          <StudioWordDictionarySection
            selectedWord={selectedWord}
            isLoading={isWordLookupLoading}
            onClose={clearWordLookup}
            onSpeak={speakSpy}
          />
        </div>
      );
    }

    const { container, unmount } = render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /Tra tu Bakery/i }));

    expect(await screen.findByText("Tiệm bánh")).toBeInTheDocument();
    expect(screen.getByText("/ˈbeɪ.kə.ri/")).toBeInTheDocument();
    expect(screen.getByText("· Danh từ")).toBeInTheDocument();
    expect(screen.getByText(/I bought fresh bread at the bakery\./i)).toBeInTheDocument();
    expect(screen.queryByText(/Bấm biểu tượng loa/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Từ vựng theo ngữ cảnh hội thoại/i)).not.toBeInTheDocument();
    expect(container.innerHTML).not.toContain("shadow-2xl");
    expect(container.innerHTML).not.toContain("bg-blue-600");

    fireEvent.click(screen.getByRole("button", { name: /Phát âm/i }));
    expect(speakSpy).toHaveBeenCalledWith("Bakery");

    fireEvent.click(screen.getByRole("button", { name: /Đóng tra từ/i }));
    await waitFor(() => {
      expect(screen.queryByText("Tiệm bánh")).not.toBeInTheDocument();
    });

    unmount();
    fetchSpy.mockRestore();
  });

  it("CommunityHub & CommunityLeaderboardView enforce Unboxed Editorial layout, search across Top 1-3, dynamic period/criterion labels, and zero 3D ledges", async () => {
    mockPathname.mockReturnValue("/community/leaderboard");
    useUserStore.setState({
      user: {
        id: "local_user",
        username: "learner",
        fullName: "Học viên XP Voca",
        totalXp: 150,
        minutesStudied: 15,
        level: 1,
        currentStreak: 0,
      } as never,
    });
    const leaderboardRows = [
      { id: "u1", fullName: "Trần Bảo Anh", username: "baoanh", xp: 1450, minutesStudied: 95, level: 9, streak: 12 },
      { id: "u2", fullName: "Lê Minh Khoa", username: "minhkhoa", xp: 980, minutesStudied: 140, level: 7, streak: 6 },
      { id: "u3", fullName: "Phạm Thu Hà", username: "thuha", xp: 620, minutesStudied: 55, level: 5, streak: 4 },
      { id: "auth_user", fullName: "Minh Học Viên", username: "minh", xp: 300, minutesStudied: 35, level: 4, streak: 8 },
    ];

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/leaderboard")) {
        return { ok: true, json: async () => ({ success: true, data: leaderboardRows }) } as Response;
      }
      if (url.includes("/api/season")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              season: { id: "2026-11", name: "Mùa 11 · 2026", daysRemaining: 8, isEnded: false },
              tiers: [
                { id: "bronze", name: "Đồng", minXp: 0, rewardCoins: 20 },
                { id: "silver", name: "Bạc", minXp: 500, rewardCoins: 50 },
                { id: "gold", name: "Vàng", minXp: 1500, rewardCoins: 100 },
                { id: "platinum", name: "Bạch Kim", minXp: 3500, rewardCoins: 200 },
                { id: "diamond", name: "Kim Cương", minXp: 7000, rewardCoins: 400 },
              ],
              me: null,
            },
          }),
        } as Response;
      }
      return { ok: true, json: async () => ({ success: true, data: [] }) } as Response;
    });

    const { container, unmount } = render(<CommunityHub initialTab="LEADERBOARD" />);

    expect(await screen.findByRole("heading", { name: /Bảng Xếp Hạng Học Viên/i })).toBeInTheDocument();
    // All 4 underline navigation tabs stay visible on every breakpoint (not hidden on mobile)
    const tablist = screen.getByRole("tablist", { name: /Điều hướng Cộng đồng XP English/i });
    expect(tablist).toHaveTextContent("Bảng Tin");
    expect(tablist).toHaveTextContent("Xếp Hạng");
    expect(tablist).toHaveTextContent("Bạn Bè");
    expect(tablist).toHaveTextContent("Nhóm Học");
    expect(container.innerHTML).not.toContain("border-b-[3px]");
    expect(container.innerHTML).not.toContain("1,240+");

    // Guest default user sees sign-in prompt instead of fake rank #2
    expect(await screen.findByText(/Đăng nhập để lưu hạng/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Trần Bảo Anh/i).length).toBeGreaterThan(0);

    // Search matches Top #1 champion instead of slicing away Top 3
    const searchInput = screen.getByLabelText(/Tìm học viên/i);
    fireEvent.change(searchInput, { target: { value: "Trần Bảo Anh" } });
    expect(await screen.findByText(/Kết quả tìm kiếm \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Trần Bảo Anh/i)).toBeInTheDocument();

    unmount();

    // Authenticated view: period + criterion dynamically update status labels
    const { unmount: unmountAuthed } = render(
      <CommunityLeaderboardView
        user={{ id: "auth_user", fullName: "Minh Học Viên", totalXp: 300, minutesStudied: 35, currentStreak: 8 }}
      />
    );
    expect(await screen.findByText("Hạng tuần này")).toBeInTheDocument();
    expect(screen.getByText("XP tuần này")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Mọi thời đại/i }));
    fireEvent.click(screen.getByRole("tab", { name: /Thời gian học/i }));

    await waitFor(() => {
      expect(screen.getByText("Hạng mọi thời đại")).toBeInTheDocument();
      expect(screen.getByText("Tổng phút học")).toBeInTheDocument();
    });

    // Zero 401 friend fetches fired on leaderboard
    expect(fetchSpy.mock.calls.some(([u]) => String(u).includes("/api/friends"))).toBe(false);

    unmountAuthed();
    fetchSpy.mockRestore();
  });

  it("ActiveFriendsList uses inline confirm/cancel instead of blocking window.confirm", () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    const onRemoveFriend = vi.fn();

    render(
      <ActiveFriendsList
        friends={[{ id: "fr-1", fullName: "Nguyễn Lan", level: 6, xp: 450 }]}
        loading={false}
        onRemoveFriend={onRemoveFriend}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Hủy kết bạn với Nguyễn Lan/i }));
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(onRemoveFriend).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Xác nhận/i }));
    expect(onRemoveFriend).toHaveBeenCalledWith("fr-1");

    confirmSpy.mockRestore();
  });

  it("SeasonRankCard (authenticated) and GroupListGrid render unboxed Editorial ladder/directory without 5-card box grids or stacked pills", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          season: { id: "2026-11", name: "Mùa 11/2026", daysLeft: 9 },
          tiers: [
            { id: "bronze", name: "Đồng", minXp: 0, rewardCoins: 20 },
            { id: "silver", name: "Bạc", minXp: 300, rewardCoins: 50 },
            { id: "gold", name: "Vàng", minXp: 1000, rewardCoins: 100 },
            { id: "platinum", name: "Bạch Kim", minXp: 2500, rewardCoins: 200 },
            { id: "diamond", name: "Kim Cương", minXp: 5000, rewardCoins: 400 },
          ],
          me: {
            xp: 1549,
            rank: 1,
            progress: {
              tier: { id: "gold", name: "Vàng", minXp: 1000, rewardCoins: 100 },
              nextTier: { id: "platinum", name: "Bạch Kim", minXp: 2500, rewardCoins: 200 },
              xpToNext: 951,
              percent: 37,
            },
            previousSeason: {
              season: { id: "2026-10", name: "Mùa 10/2026", daysLeft: 0 },
              xp: 3100,
              tier: { id: "platinum", name: "Bạch Kim", minXp: 2500, rewardCoins: 400 },
              rewardCoins: 400,
              claimed: false,
              claimable: true,
            },
          },
        },
      }),
    } as Response);

    const { container: seasonContainer, unmount: unmountSeason } = render(<SeasonRankCard />);
    expect(await screen.findByText("Hạng Vàng")).toBeInTheDocument();
    expect(screen.getByText("· Hiện tại")).toBeInTheDocument();
    expect(screen.getByText(/Nhận 400 Coins thưởng/i)).toBeInTheDocument();
    expect(seasonContainer.innerHTML).not.toContain("grid-cols-5");
    expect(seasonContainer.innerHTML).not.toContain("-top-2");
    expect(seasonContainer.innerHTML).not.toContain("border-b-[3px]");
    unmountSeason();

    const { container: groupContainer, unmount: unmountGroups } = render(
      <GroupListGrid
        groups={[
          { id: "g1", name: "Daily English Chat", description: "Practice speaking", memberCount: 3, tag: "Cộng đồng", joined: false },
          { id: "g2", name: "IELTS Warriors", description: "Band 7.0+", memberCount: 5, tag: "IELTS", joined: true },
        ]}
        loading={false}
        onJoinGroup={vi.fn()}
        onOpenDetail={vi.fn()}
      />
    );
    expect(screen.getByText("Daily English Chat")).toBeInTheDocument();
    expect(screen.getByText("IELTS Warriors")).toBeInTheDocument();
    expect(groupContainer.innerHTML).toContain("divide-y");
    expect(groupContainer.innerHTML).not.toContain("sm:grid-cols-2");
    unmountGroups();
    fetchSpy.mockRestore();
  });

  it("GrammarCatalogPage renders Unboxed Editorial 5-column layout, all 5 underline filter tabs, #grammar-search-input, and zero repeated card CTA buttons", async () => {
    mockPathname.mockReturnValue("/study/grammar");
    useGrammarProgressStore.setState({
      completedTopicIds: [],
      inProgressTopicIds: [],
      quizScores: {},
      aiChatSessions: {},
      exerciseSessions: {},
      syncedUserId: "user_ui_1",
    });

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, progress: [] }),
    } as Response);

    const { container, unmount } = render(<GrammarCatalogPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Cẩm Nang Ngữ Pháp/i })
    ).toBeInTheDocument();

    // All 5 filter tabs rendered & accessible
    const tabAll = screen.getByRole("tab", { name: /Tất cả/i });
    const tabBasic = screen.getByRole("tab", { name: /Nền tảng 500\+/i });
    const tabInter = screen.getByRole("tab", { name: /Bứt phá 750\+/i });
    const tabAdv = screen.getByRole("tab", { name: /Chinh phục 900\+/i });
    const tabDone = screen.getByRole("tab", { name: /Đã thuộc/i });
    expect(tabAll).toHaveAttribute("aria-selected", "true");
    expect(tabBasic).toBeInTheDocument();
    expect(tabInter).toBeInTheDocument();
    expect(tabAdv).toBeInTheDocument();
    expect(tabDone).toBeInTheDocument();

    // Bordered accessible search input
    const searchInput = screen.getByLabelText(/Tìm chủ điểm ngữ pháp/i);
    expect(searchInput).toHaveAttribute("id", "grammar-search-input");

    // Unboxed 5-column tiles & zero repeated [Học Ngay →] buttons / 3D ledges / floating +35 XP badges
    expect(container.innerHTML).toContain("lg:grid-cols-5");
    expect(screen.queryAllByText(/Học Ngay/i)).toHaveLength(0);
    expect(container.innerHTML).not.toContain("border-b-[3px]");
    expect(screen.queryByText(/\+35 XP/i)).not.toBeInTheDocument();

    // Switch to "Đã thuộc" tab -> empty state with CTA to explore basic topics
    fireEvent.click(tabDone);
    await waitFor(() => {
      expect(
        screen.getByText(/Chưa có chủ điểm nào được đánh dấu đã thuộc/i)
      ).toBeInTheDocument();
    });

    // Search filters directly without requiring modal/Cmd+K
    fireEvent.click(tabAll);
    fireEvent.change(searchInput, { target: { value: "Inversion" } });
    await waitFor(() => {
      expect(screen.getByText(/Kết quả cho “Inversion”/i)).toBeInTheDocument();
      expect(screen.getByText(/Đảo ngữ với Trạng từ phủ định/i)).toBeInTheDocument();
    });

    unmount();
    fetchSpy.mockRestore();
  });

  it("GrammarTopicDetailPage renders Unboxed 8/12 + 4/12 studio, always-visible underline tabs, 1..5 quiz jump dots, and prevents double-XP API calls", async () => {
    mockPathname.mockReturnValue("/study/grammar/present_simple");
    mockParams.mockReturnValue({ id: "present_simple" });
    useGrammarProgressStore.setState({
      completedTopicIds: [],
      inProgressTopicIds: [],
      quizScores: {},
      aiChatSessions: {},
      exerciseSessions: {},
      syncedUserId: "user_ui_1",
    });

    const sampleExercises = [
      {
        id: 1,
        sentence: "She ___ to the office every morning.",
        options: ["go", "goes", "going", "gone"],
        correctAnswer: "goes",
        explanation: "Chủ ngữ ngôi 3 số ít chia động từ -s/-es.",
        difficulty: "easy",
      },
      {
        id: 2,
        sentence: "Water ___ at 100 degrees Celsius.",
        options: ["boil", "boils", "boiling", "boiled"],
        correctAnswer: "boils",
        explanation: "Sự thật hiển nhiên dùng hiện tại đơn.",
        difficulty: "easy",
      },
      {
        id: 3,
        sentence: "The train ___ at 8:00 AM tomorrow.",
        options: ["leave", "leaves", "leaving", "left"],
        correctAnswer: "leaves",
        explanation: "Lịch trình cố định chia hiện tại đơn.",
        difficulty: "medium",
      },
      {
        id: 4,
        sentence: "He rarely ___ fast food.",
        options: ["eat", "eats", "eating", "ate"],
        correctAnswer: "eats",
        explanation: "Trạng từ tần suất rarely chia thì hiện tại đơn.",
        difficulty: "medium",
      },
      {
        id: 5,
        sentence: "Do they ___ English every day?",
        options: ["study", "studies", "studying", "studied"],
        correctAnswer: "study",
        explanation: "Sau trợ động từ Do dùng động từ nguyên mẫu.",
        difficulty: "hard",
      },
    ];

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/api/ai/grammar/progress")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            guest: false,
            xpEarned: 35,
            profile: { id: "user_ui_1", totalXp: 155, minutesStudied: 15, level: 2, currentStreak: 3 },
          }),
        } as Response;
      }
      if (url.includes("/api/ai/grammar")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            exercises: sampleExercises,
          }),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({ success: true }),
      } as Response;
    });

    const { container, unmount } = render(<GrammarTopicDetailPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Thì Hiện tại đơn/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Lý thuyết trọng tâm/i })).toBeInTheDocument();
    const practiceTab = screen.getByRole("tab", { name: /Luyện tập trắc nghiệm/i });
    expect(practiceTab).toBeInTheDocument();

    // 8/12 + 4/12 hairline split, enlarged unboxed hero icon, unboxed Bài tiếp header link (no ambience dock), 4-point diamond AI avatar, zero 3D ledges
    const heroIconWrapper = screen.getByTestId("grammar-hero-icon");
    const heroSvg = heroIconWrapper.querySelector("svg");
    expect(heroIconWrapper.className).not.toContain("bg-slate-100");
    expect(heroSvg?.getAttribute("class") || "").toContain("w-9");
    expect(
      screen.queryByRole("button", { name: /Cài đặt âm thanh nền tập trung/i })
    ).not.toBeInTheDocument();
    const nextTopicLink = screen.getByRole("link", { name: /Bài tiếp: Thì Hiện tại tiếp diễn/i });
    expect(nextTopicLink.className).toContain("text-sub");
    expect(nextTopicLink.className).not.toContain("bg-[#f5f7fa]");
    expect(container.innerHTML).toContain("lg:col-span-8");
    expect(container.innerHTML).toContain("lg:col-span-4");
    expect(container.innerHTML).not.toContain("border-b-[3px]");
    expect(screen.getByTestId("ai-sparkle-avatar")).toBeInTheDocument();
    expect(screen.getByLabelText(/Đặt câu hỏi ngữ pháp/i)).toHaveAttribute(
      "id",
      "grammar-ai-input"
    );

    // Switch to Practice -> 5 exercises render with 1..5 jump buttons and soft feedback (zero bg-emerald-500 slabs)
    fireEvent.click(practiceTab);

    expect(
      await screen.findByText(/She ___ to the office every morning\./i)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đi tới câu 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đi tới câu 5" })).toBeInTheDocument();

    // Answer all 5 questions quickly via next
    const answersToPick = ["goes", "boils", "leaves", "eats", "study"];
    for (let i = 0; i < answersToPick.length; i++) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`^[A-D]\\s*${answersToPick[i]}$`) }));
      expect(container.innerHTML).not.toContain("bg-emerald-500 text-white");
      if (i < answersToPick.length - 1) {
        fireEvent.click(screen.getByRole("button", { name: /Câu tiếp theo/i }));
      }
    }

    const submitBtn = screen.getByRole("button", { name: /Nộp bài & chấm điểm/i });
    expect(submitBtn).not.toBeDisabled();
    fireEvent.click(submitBtn);

    expect(await screen.findByText("100%")).toBeInTheDocument();

    // Authoritative single progress endpoint called — NO duplicate /api/user/activity-award POST!
    const calledUrls = fetchSpy.mock.calls.map((c) => {
      const target = c[0];
      return typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
    });
    expect(calledUrls.some((u) => u.includes("/api/ai/grammar/progress"))).toBe(true);
    expect(calledUrls.some((u) => u.includes("/api/user/activity-award"))).toBe(false);

    unmount();
    fetchSpy.mockRestore();
  });

  it("FloatingAiChatbot uses 4-point diamond avatar, hides FAB when open, removes duplicate quick-command chips, and renders full quest labels", async () => {
    mockPathname.mockReturnValue("/study/grammar");
    useAiChatbotStore.setState({
      isOpen: false,
      isDismissed: false,
      nudge: null,
      dbData: {
        user: { level: 14, currentStreak: 4, xp: 1549 },
        dailyQuests: [
          {
            id: "q1",
            title: "Học 5 từ vựng mới",
            xpReward: 15,
            isCompleted: false,
            link: "/study/practice",
          },
          {
            id: "q2",
            title: "Luyện nghe Dictation 1 bài",
            xpReward: 25,
            isCompleted: false,
            link: "/study/dictation",
          },
          {
            id: "q3",
            title: "Luyện ngữ pháp hoặc Reading",
            xpReward: 20,
            isCompleted: false,
            link: "/study/grammar",
          },
        ],
      } as never,
    });

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ success: false }),
    } as Response);

    const { container, unmount } = render(<FloatingAiChatbot />);
    const fabBtn = await screen.findByRole("button", {
      name: /Mở trợ lý học tập XP Mentor/i,
    });
    expect(screen.getAllByTestId("ai-sparkle-avatar").length).toBeGreaterThanOrEqual(1);
    expect(fabBtn.className).not.toContain("opacity-0");

    fireEvent.click(fabBtn);

    await waitFor(() => {
      expect(fabBtn.className).toContain("opacity-0");
    });

    expect(screen.getByText("Học 5 từ vựng mới")).toBeInTheDocument();
    expect(screen.getByText("Luyện nghe Dictation 1 bài")).toBeInTheDocument();
    expect(screen.getByText("Luyện ngữ pháp hoặc Reading")).toBeInTheDocument();
    expect(container.innerHTML).toContain("divide-y");
    // No duplicate "Lộ trình hôm nay" pill inside welcome bubble + bottom dock
    expect(screen.getAllByRole("button", { name: /Lộ trình hôm nay/i })).toHaveLength(1);

    unmount();
    fetchSpy.mockRestore();
  });

  it("VocabularyThemesClientList renders 5-column Unboxed Editorial tiles, #vocabulary-search-input, accurate bv_* progress, and zero repeated CTA buttons", async () => {
    mockPathname.mockReturnValue("/vocabulary");
    useVocabularyCatalogStore.getState().resetFilters();
    useVocabularyStore.setState({
      learned: [
        {
          userId: "user_ui_1",
          vocabId: "bv_family_01",
          proficiency: 2,
          isLearned: true,
          lastPracticed: "2026-11-22T00:00:00Z",
          nextReview: null,
          isFavorite: false,
        } as never,
      ],
    });

    const { container, unmount } = render(
      <VocabularyThemesClientList
        initialBasicThemes={[
          {
            id: "t_basic_family",
            name: "Gia đình & Người thân",
            nameEn: "Family & Relatives",
            totalVocabs: 25,
            difficulty: 1,
          },
          {
            id: "t_basic_food",
            name: "Ăn uống & Thực phẩm",
            nameEn: "Food & Drinks",
            totalVocabs: 25,
            difficulty: 1,
          },
        ]}
        initialAdvancedThemes={[
          {
            id: "t10",
            name: "Trí tuệ nhân tạo",
            nameEn: "Artificial Intelligence",
            totalVocabs: 35,
            difficulty: 3,
          },
        ]}
      />
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /Kho Từ Vựng Theo Chủ Đề/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Cơ bản \(A1–A2\)/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tab", { name: /Nâng cao \(B1–C2\)/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Đang học/i })).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Tìm chủ đề từ vựng/i);
    expect(searchInput).toHaveAttribute("id", "vocabulary-search-input");

    // Accurate bv_family_01 progress on t_basic_family (even though ID doesn't include themeId)
    expect(screen.getByText("1/25 từ")).toBeInTheDocument();
    expect(container.innerHTML).toContain("lg:grid-cols-5");
    expect(screen.queryAllByText(/Khám phá/i)).toHaveLength(0);
    expect(container.innerHTML).not.toContain("border-b-[3px]");

    // Searching term only present in Advanced triggers cross-level discovery banner
    fireEvent.change(searchInput, { target: { value: "Artificial" } });
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Chuyển sang 155 Nâng cao/i })
      ).toBeInTheDocument();
    });

    // Clear search and verify "Đang học" shows only practiced theme
    fireEvent.change(searchInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("tab", { name: /Đang học/i }));
    await waitFor(() => {
      expect(screen.getByText("Gia đình & Người thân")).toBeInTheDocument();
      expect(screen.queryByText("Ăn uống & Thực phẩm")).not.toBeInTheDocument();
    });

    unmount();
  });

  it("ThemeDetailPage (/vocabulary/[id]) renders unboxed Editorial shell, visible underline tabs, guarded XP rewards, and anti-farming Quiz + AI Coach", async () => {
    mockPathname.mockReturnValue("/vocabulary/t_basic_introductions");
    useVocabularyCatalogStore.setState({
      themeViewModes: {},
      themeFlashcardSessions: {},
      themeQuizSessions: {},
      themeAiCoachSessions: {},
    });
    useVocabularyStore.setState({ learned: [] });

    const awardXpSpy = vi.fn();
    const originalAwardXp = useAuthStore.getState().awardXp;
    useAuthStore.setState({ awardXp: awardXpSpy });

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ success: false }),
    } as Response);

    const resolvedParams = Object.assign(
      Promise.resolve({ id: "t_basic_introductions" }),
      {
        status: "fulfilled" as const,
        value: { id: "t_basic_introductions" },
      }
    );

    const { container, unmount } = render(
      <React.Suspense fallback={<div>loading...</div>}>
        <ThemeDetailPage params={resolvedParams} />
      </React.Suspense>
    );

    expect(
      await screen.findByRole("heading", { level: 1 })
    ).toBeInTheDocument();

    // Unboxed enlarged hero icon (no background card) + all 4 always-visible underline tabs
    const heroIconBox = screen.getByTestId("vocab-hero-icon");
    expect(heroIconBox.className).not.toContain("bg-slate-100");
    expect(heroIconBox.querySelector("svg")?.getAttribute("class") || "").toContain("w-9");

    const flashcardTab = screen.getByRole("tab", { name: /Flashcard/i });
    const listTab = screen.getByRole("tab", { name: /Danh sách/i });
    const quizTab = screen.getByRole("tab", { name: /Kiểm tra/i });
    const aiTab = screen.getByRole("tab", { name: /AI Coach/i });
    expect(flashcardTab.parentElement?.className || "").not.toContain("hidden sm:");
    expect(listTab).toBeInTheDocument();
    expect(quizTab).toBeInTheDocument();
    expect(aiTab).toBeInTheDocument();

    // Zero 3D ledges, horizontal header alignment, Bài tiếp link, and zero header XP farming CTA
    expect(container.querySelector("header")?.innerHTML || "").toContain("lg:flex-row");
    expect(screen.getByRole("link", { name: /Bài tiếp:/i })).toBeInTheDocument();
    expect(container.innerHTML).not.toContain("border-b-[3px]");
    expect(screen.queryByText(/Luyện Ngay \+15 XP/i)).not.toBeInTheDocument();

    // Marking active flashcard awards XP once, clicking already-learned word does NOT double-award XP
    const markBtn = screen.getByRole("button", { name: /Đánh dấu đã thuộc/i });
    fireEvent.click(markBtn);
    expect(awardXpSpy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Đã thuộc từ này/i }));
    expect(awardXpSpy).toHaveBeenCalledTimes(1);

    // Switch to List tab -> accessible bordered #vocab-list-search + divide-y rows
    fireEvent.click(listTab);
    const listSearch = await screen.findByLabelText(/Tìm từ vựng trong chủ đề/i);
    expect(listSearch).toHaveAttribute("id", "vocab-list-search");
    expect(container.innerHTML).toContain("divide-y");

    // Switch to Quiz tab -> balanced 8/12 + 4/12 layout, answer Q1, move next, go back -> answer remains locked (anti-farming)
    fireEvent.click(quizTab);
    expect(await screen.findByText(/Chọn nghĩa tiếng Việt đúng cho từ sau/i)).toBeInTheDocument();
    expect(screen.getByText(/Tiến độ bài kiểm tra/i)).toBeInTheDocument();
    expect(container.innerHTML).toContain("lg:col-span-8");
    expect(container.innerHTML).toContain("lg:col-span-4");
    const quizOptionA = screen.getByRole("button", { name: /^A\s+/i });
    fireEvent.click(quizOptionA);
    expect(quizOptionA).toBeDisabled();
    expect(quizOptionA.className).not.toContain("bg-emerald-500");

    fireEvent.click(screen.getByRole("button", { name: /Câu tiếp theo/i }));
    fireEvent.click(screen.getByRole("button", { name: /Câu trước/i }));
    expect(screen.getByRole("button", { name: /tôi, mình, tớ/i })).toBeDisabled();

    // Switch to AI Coach tab -> shared 4-point diamond avatar, labeled #vocab-ai-input, right word bank, zero (+10 XP) bribe
    fireEvent.click(aiTab);
    expect(screen.getByTestId("ai-sparkle-avatar")).toBeInTheDocument();
    expect(screen.getByText(/Hỏi sâu theo từ/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Đặt câu hỏi về chủ đề/i)).toHaveAttribute(
      "id",
      "vocab-ai-input"
    );
    expect(screen.getByRole("button", { name: /Hỏi AI Tutor/i })).toBeInTheDocument();
    expect(screen.queryByText(/\+10 XP/i)).not.toBeInTheDocument();

    useAuthStore.setState({ awardXp: originalAwardXp });
    unmount();
    fetchSpy.mockRestore();
  });
});
