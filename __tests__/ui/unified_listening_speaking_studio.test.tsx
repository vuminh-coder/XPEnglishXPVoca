// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
  within,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const navMocks = vi.hoisted(() => {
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
  if (typeof window !== "undefined") {
    Object.defineProperty(window, "localStorage", {
      writable: true,
      configurable: true,
      value: storageMock,
    });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }
  Object.defineProperty(globalThis, "localStorage", {
    writable: true,
    configurable: true,
    value: storageMock,
  });
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as any;
  }
  if (typeof Element !== "undefined" && !Element.prototype.scrollTo) {
    Element.prototype.scrollTo = () => {};
  }

  return {
    pathname: "/study/listening-speaking/audio",
    searchParams: new URLSearchParams(),
    push: vi.fn(),
    replace: vi.fn(),
    storageMock,
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => navMocks.pathname,
  useSearchParams: () => navMocks.searchParams,
  useRouter: () => ({
    push: navMocks.push,
    replace: navMocks.replace,
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

vi.mock("@/shared/utils/ttsEngine", () => ({
  speakLessonText: vi.fn(),
  stopTTS: vi.fn(),
  prefetchAudioSentence: vi.fn(),
}));

import Sidebar from "@/shared/components/layout/Sidebar";
import BottomNav from "@/shared/components/layout/BottomNav";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs/StudySuiteNavTabs";
import { VideoSuiteNavTabs } from "@/shared/components/layout/nav-tabs/VideoSuiteNavTabs";
import {
  ListeningSpeakingPageContent,
  UnifiedCompletionScreen,
} from "@/features/listening";
import { useListeningStore } from "@/stores/listeningStore";
import { useAudioCatalogStore } from "@/stores/audioCatalogStore";

describe("Unified Luyện Nghe – Nói (Dictation + Shadowing) Architecture", () => {
  beforeEach(() => {
    navMocks.pathname = "/study/listening-speaking/audio";
    navMocks.searchParams = new URLSearchParams();
    navMocks.push.mockReset();
    navMocks.replace.mockReset();
    localStorage.clear();

    useListeningStore.setState({
      activePracticeMode: "dictation",
      activeMode: "dictation",
      currentLessonId: "",
      completedLessonIds: [],
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/listening/lessons/")) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: {
                id: "custom_studio_test_lesson",
                title: "Morning Coffee Conversation",
                level: "A1",
                category: "Daily Conversations",
                duration: "03:00",
                accent: "en-US",
                transcript: [
                  {
                    id: 1,
                    text: "Good morning how are you today.",
                    translation: "Chào buổi sáng hôm nay bạn thế nào.",
                    ipa: "ɡʊd ˈmɔːrnɪŋ haʊ ɑːr juː təˈdeɪ",
                    startTime: 0,
                    endTime: 4,
                  },
                  {
                    id: 2,
                    text: "I would like a cup of coffee please.",
                    translation: "Cho tôi một tách cà phê nhé.",
                    ipa: "aɪ wʊd laɪk ə kʌp əv ˈkɒfi pliːz",
                    startTime: 4,
                    endTime: 8,
                  },
                  {
                    id: 3,
                    text: "Have a wonderful day ahead.",
                    translation: "Chúc bạn một ngày tuyệt vời phía trước.",
                    ipa: "hæv ə ˈwʌndərfəl deɪ əˈhed",
                    startTime: 8,
                    endTime: 12,
                  },
                ],
                userProgress: {
                  status: "IN_PROGRESS",
                  completedSentences: [0, 1],
                  inlineAiScores: {
                    "0": 94,
                    __dictationDone: [0, 1],
                    __shadowingDone: [0],
                  },
                },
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
    vi.unstubAllGlobals();
  });

  it("1. Consolidates Sidebar, BottomNav, StudySuiteNavTabs & VideoSuiteNavTabs under 'Luyện Nghe – Nói'", async () => {
    render(<Sidebar />);

    const unifiedLink = await screen.findByRole("link", {
      name: /Luyện Nghe – Nói/i,
    });
    expect(unifiedLink).toHaveAttribute("href", "/study/listening-speaking");
    expect(screen.queryByRole("link", { name: /^Dictation$/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /^Shadowing$/i })).toBeNull();
    cleanup();

    // BottomNav shows Nghe – Nói on listing and hides inside active Studio (?id=...)
    navMocks.pathname = "/dashboard";
    render(<BottomNav />);
    const mobileTab = screen.getByRole("link", { name: "Nghe – Nói" });
    expect(mobileTab).toHaveAttribute("href", "/study/listening-speaking");
    cleanup();

    navMocks.pathname = "/study/listening-speaking/audio";
    navMocks.searchParams = new URLSearchParams("id=1&mode=dictation");
    render(<BottomNav />);
    await waitFor(() => {
      expect(
        screen.queryByRole("navigation", { name: /Mobile navigation/i })
      ).toBeNull();
    });
    cleanup();

    // StudySuiteNavTabs renders all 4 permanent study pillars
    navMocks.pathname = "/study/reading";
    navMocks.searchParams = new URLSearchParams();
    render(<StudySuiteNavTabs />);
    expect(
      screen.getByRole("link", { name: /Luyện Nghe – Nói/i })
    ).toHaveAttribute("href", "/study/listening-speaking/audio");
    expect(screen.getByText("Đọc hiểu")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Luyện Từ & Câu/i })
    ).toHaveAttribute("href", "/vocabulary");
    expect(screen.getByRole("link", { name: /Thi thử đề/i })).toHaveAttribute(
      "href",
      "/study/exam-prep"
    );
    cleanup();

    // VideoSuiteNavTabs renders 3 clean tabs
    navMocks.pathname = "/myvideo";
    render(<VideoSuiteNavTabs />);
    expect(screen.getByText("Video của tôi")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Luyện Nghe – Nói/i })
    ).toHaveAttribute("href", "/study/listening-speaking/video");
    expect(screen.getByRole("link", { name: /Luyện Từ & Câu/i })).toHaveAttribute(
      "href",
      "/vocabulary"
    );
  });

  it("2. Renders UnifiedListeningSpeakingHub with Video-style Audio filters, 0 create-lesson CTA, and 0ms Dictation | Shadowing switch", async () => {
    window.scrollTo = vi.fn();
    useAudioCatalogStore.getState().resetFilters();
    useAudioCatalogStore.setState({
      isAudioLessonsLoading: false,
    });
    window.history.replaceState({}, "", "/study/listening-speaking/audio");

    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    const heading = await screen.findByRole("heading", {
      level: 1,
      name: /Luyện Nghe – Nói/i,
    });
    expect(heading).toBeInTheDocument();

    // Create-lesson ("Tạo bài" / "Tạo bài AI") CTA and inline form must be removed
    expect(screen.queryByRole("button", { name: /Tạo bài/i })).toBeNull();

    // Video-style toolbar Row 1: Search, segmented CEFR selector, Sort selector
    expect(screen.getByLabelText(/Tìm bài audio/i)).toBeInTheDocument();
    const levelGroup = screen.getByRole("group", {
      name: /Lọc theo trình độ CEFR/i,
    });
    expect(levelGroup.className).toContain("bg-canvas-subtle");
    expect(screen.getByRole("button", { name: "A1-A2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "B1-B2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "C1-C2" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Sắp xếp bài audio/i)).toBeInTheDocument();

    // Video-style toolbar Row 2: Single-row horizontal scroll topic tabs + solid brand active tab
    const topicTablist = screen.getByRole("tablist", {
      name: /Chủ đề bài audio/i,
    });
    expect(topicTablist.className).toContain("flex-nowrap");
    expect(topicTablist.className).toContain("overflow-x-auto");
    expect(topicTablist.className).not.toContain("flex-wrap");
    const topicButtons = Array.from(topicTablist.querySelectorAll("button"));
    expect(topicButtons[0].className).toContain("bg-brand");
    expect(topicButtons[0].className).toContain("text-white");
    const completedTab = screen.getByRole("button", { name: /Đã hoàn thành/i });
    expect(completedTab.className).not.toContain("border-theme");

    // Verify all 8 balanced Audio topics appear cleanly (real curated topic counts 16..24, >= 16 and <= 30)
    const expectedBalancedTopics = [
      "Giao tiếp & Sinh hoạt Đời sống",
      "Mua sắm, Nhà ở & Dịch vụ",
      "Du lịch, Hàng không & Khách sạn",
      "TOEIC Kho vận & Chuỗi cung ứng",
      "Công sở, Nhân sự & Điều hành",
      "Tài chính, Marketing & Pháp lý",
      "Công nghệ, AI & Kỹ thuật số",
      "Y khoa, Năng lượng & Bền vững",
    ];
    const topicScope = within(topicTablist);
    for (const topicName of expectedBalancedTopics) {
      const btn = topicScope.getByRole("button", { name: new RegExp(topicName, "i") });
      const countMatch = btn.textContent?.match(/(\d+)\s*$/);
      const countVal = countMatch ? Number(countMatch[1]) : 0;
      expect(countVal).toBeGreaterThanOrEqual(16);
      expect(countVal).toBeLessThanOrEqual(30);
    }

    const dictationTab = screen.getByRole("tab", { name: /Dictation/i });
    const shadowingTab = screen.getByRole("tab", { name: /Shadowing/i });
    expect(dictationTab).toHaveAttribute("aria-selected", "true");
    expect(shadowingTab).toHaveAttribute("aria-selected", "false");

    // Click Shadowing -> 0ms state update + URL ?mode=shadowing sync
    fireEvent.click(shadowingTab);
    expect(shadowingTab).toHaveAttribute("aria-selected", "true");
    expect(dictationTab).toHaveAttribute("aria-selected", "false");
    expect(useListeningStore.getState().activePracticeMode).toBe("shadowing");
    expect(window.location.search).toContain("mode=shadowing");

    // Selecting CEFR level reveals Reset ("Đặt lại") control and clicking it resets filter
    fireEvent.click(screen.getByRole("button", { name: "A1-A2" }));
    const resetBtn = screen.getByRole("button", { name: "Đặt lại" });
    expect(resetBtn).toBeInTheDocument();
    fireEvent.click(resetBtn);
    expect(screen.queryByRole("button", { name: "Đặt lại" })).toBeNull();
  });

  it("3. Switches Dictation <-> Shadowing in-place (0ms) inside active Studio while preserving sentence index and separating progress", async () => {
    window.scrollTo = vi.fn();
    navMocks.pathname = "/study/listening-speaking/audio";
    navMocks.searchParams = new URLSearchParams("id=custom_studio_test_lesson&mode=dictation");
    window.history.replaceState(
      {},
      "",
      "/study/listening-speaking/audio?id=custom_studio_test_lesson&mode=dictation"
    );

    render(
      <ListeningSpeakingPageContent
        basePath="/study/listening-speaking/audio"
        initialMode="audio"
      />
    );

    // Wait for Studio Dictation workspace to mount
    const dictationInput = await screen.findByPlaceholderText(
      /Điền câu đã nghe/i
    );
    expect(dictationInput).toBeInTheDocument();
    expect(screen.getAllByText(/Câu 1\/3/i).length).toBeGreaterThan(0);

    // StudioTopHeader must NOT render duplicate ThemePopoverButton or /profile Avatar link
    expect(screen.queryByRole("button", { name: /Đổi giao diện/i })).toBeNull();
    expect(screen.queryByTitle("Hồ sơ cá nhân")).toBeNull();

    // Verify dual-mode progress hydrated for Dictation: 2/3 sentences completed
    await waitFor(() => {
      expect(screen.getByText("2/3")).toBeInTheDocument();
    });

    // Advance to Sentence 2
    const nextSentenceBtn = screen.getAllByTitle(/Câu tiếp theo/i)[0];
    fireEvent.click(nextSentenceBtn);
    await waitFor(() => {
      expect(screen.getAllByText(/Câu 2\/3/i).length).toBeGreaterThan(0);
    });

    // Switch to Shadowing mode via StudioTopHeader tab (accessible on both mobile & desktop)
    const modeTablist = screen.getByRole("tablist", {
      name: /Chọn chế độ luyện tập/i,
    });
    expect(modeTablist.className).not.toContain("hidden");

    const shadowingStudioTab = screen.getAllByRole("tab", {
      name: /Shadowing/i,
    })[0];
    fireEvent.click(shadowingStudioTab);

    // Sentence index MUST stay on Câu 2/3, Dictation input unmounts, Shadowing deck mounts, and progress reflects __shadowingDone (1/3)!
    expect(screen.getAllByText(/Câu 2\/3/i).length).toBeGreaterThan(0);
    expect(screen.queryByPlaceholderText(/Điền câu đã nghe/i)).toBeNull();
    expect(
      screen.getByText(/Bấm vào từ để tra từ điển & nghe phát âm chuẩn/i)
    ).toBeInTheDocument();
    expect(screen.getByText("1/3")).toBeInTheDocument();
    expect(window.location.search).toContain("mode=shadowing");
    expect(window.location.search).toContain("id=custom_studio_test_lesson");

    // Switch back to Dictation -> stays on Câu 2/3 and restores 2/3 Dictation progress
    const dictationStudioTab = screen.getAllByRole("tab", {
      name: /Dictation/i,
    })[0];
    fireEvent.click(dictationStudioTab);
    expect(screen.getAllByText(/Câu 2\/3/i).length).toBeGreaterThan(0);
    expect(
      await screen.findByPlaceholderText(/Điền câu đã nghe/i)
    ).toBeInTheDocument();
    expect(screen.getByText("2/3")).toBeInTheDocument();
  });

  it("4. Enforces single Primary CTA (Rule #18) and 0ms cross-mode switch on UnifiedCompletionScreen", () => {
    const onSwitchMode = vi.fn();
    const { container, rerender } = render(
      <UnifiedCompletionScreen
        practiceMode="dictation"
        currentLesson={{
          id: "listen_001",
          title: "Morning Coffee",
          level: "A1",
        }}
        lessonsList={[
          { id: "listen_001", title: "Morning Coffee", level: "A1" },
          { id: "listen_002", title: "Airport Check-in", level: "A2" },
        ]}
        totalSentencesCount={5}
        elapsedTime={85}
        accuracy={98}
        onRestart={vi.fn()}
        onSwitchPracticeMode={onSwitchMode}
        onSelectLesson={vi.fn()}
        onBackToListing={vi.fn()}
        formatElapsedTime={(s) => `01:${String(s % 60).padStart(2, "0")}`}
      />
    );

    const crossBtn = screen.getByRole("button", {
      name: /Luyện tiếp Shadowing/i,
    });
    fireEvent.click(crossBtn);
    expect(onSwitchMode).toHaveBeenCalledWith("shadowing");

    // Count solid bg-brand CTA buttons in the action bar (Rule #18: max 1 primary button)
    const primaryButtons = Array.from(
      container.querySelectorAll("button, a")
    ).filter((el) => el.className.split(/\s+/).includes("bg-brand"));
    expect(primaryButtons.length).toBe(1);

    rerender(
      <UnifiedCompletionScreen
        practiceMode="shadowing"
        currentLesson={{
          id: "listen_001",
          title: "Morning Coffee",
          level: "A1",
        }}
        lessonsList={[
          { id: "listen_001", title: "Morning Coffee", level: "A1" },
          { id: "listen_002", title: "Airport Check-in", level: "A2" },
        ]}
        totalSentencesCount={5}
        elapsedTime={85}
        accuracy={92}
        onRestart={vi.fn()}
        onSwitchPracticeMode={onSwitchMode}
        onSelectLesson={vi.fn()}
        onBackToListing={vi.fn()}
        formatElapsedTime={(s) => `01:${String(s % 60).padStart(2, "0")}`}
      />
    );

    const switchToDictationBtn = screen.getByRole("button", {
      name: /Chuyển sang Dictation bài này/i,
    });
    fireEvent.click(switchToDictationBtn);
    expect(onSwitchMode).toHaveBeenCalledWith("dictation");
  });
});
