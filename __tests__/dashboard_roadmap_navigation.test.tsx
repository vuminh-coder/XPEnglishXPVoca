// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, renderHook, waitFor, act } from "@testing-library/react";
import { useActiveRoadmapMission } from "@/features/dashboard/hooks/useActiveRoadmapMission";
import { DashboardMissionDeck } from "@/features/dashboard/components/DashboardMissionDeck";
import { syncRoadmapSessionProgress, CURATED_ROADMAP_STEPS } from "@/features/roadmap";
import { usePracticeSession } from "@/features/practice/hooks/usePracticeSession";
import { usePracticeCatalogStore } from "@/stores/practiceCatalogStore";
import { useAuthStore } from "@/stores/authStore";
import { useRoadmapCatalogStore } from "@/stores/roadmapCatalogStore";

let mockSearchParamsValue = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParamsValue,
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

vi.mock("@/features/games/utils/gameAudio", () => ({
  gameAudio: {
    playTap: vi.fn(),
    playCorrectDing: vi.fn(),
    playWrongBuzzer: vi.fn(),
    playVictoryFanfare: vi.fn(),
    playComboStreak: vi.fn(),
    isMuted: () => false,
    toggleMute: () => false,
  },
}));

const createMemoryStorage = (): Storage => {
  let store: Record<string, string> = {};
  return {
    getItem: (k: string) => (k in store ? store[k] : null),
    setItem: (k: string, v: string) => {
      store[k] = String(v);
    },
    removeItem: (k: string) => {
      delete store[k];
    },
    clear: () => {
      store = {};
    },
    key: (i: number) => Object.keys(store)[i] ?? null,
    get length() {
      return Object.keys(store).length;
    },
  };
};

describe("Dashboard 'Bắt đầu ngay' -> Roadmap Stage -> Study Studio Continuity", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
    vi.stubGlobal("sessionStorage", createMemoryStorage());
    useRoadmapCatalogStore.getState().invalidateCache("all");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          persisted: false,
          data: { completedStepIds: [], stepSessions: {}, checkpointScores: {} },
        }),
      })
    );
    mockSearchParamsValue = new URLSearchParams();
    useAuthStore.setState({ user: null });
    usePracticeCatalogStore.getState().restartSession();
  });

  it("1. Guest & auth fallback tasks and legacy StudyPlan strings never hijack Unit 1 Stage 1 route", () => {
    const legacyTasks = [
      null,
      "Luyện nghe chép Dictation 10 phút & nâng cao vốn từ",
      "Luyện nghe chép Dictation 10 phút & ôn tập từ vựng",
      "Ngày 1: Học 15 từ vựng chủ đề Công sở",
    ];

    legacyTasks.forEach((task) => {
      const { result } = renderHook(() =>
        useActiveRoadmapMission(undefined, true, 0, task)
      );

      expect(result.current.effectiveCustomTask).toBeNull();
      expect(result.current.activeRoadmapMission).toMatchObject({
        unitNumber: 1,
        stageInUnit: 1,
        currentPart: 1,
        totalParts: 2,
        practiceUrl:
          "/study/practice?theme=t_basic_greetings&unit=1&part=1&totalParts=2&subMode=flashcard",
      });
      expect(result.current.studyPlanTargetUrl).toBe(
        "/study/practice?theme=t_basic_greetings&unit=1&part=1&totalParts=2&subMode=flashcard"
      );

      const { unmount } = render(
        <DashboardMissionDeck
          currentTask={result.current.effectiveCustomTask}
          remainingWords={10}
          isLoadingPlan={false}
          studyPlanTargetUrl={result.current.studyPlanTargetUrl}
          activeRoadmapMission={result.current.activeRoadmapMission}
        />
      );

      const ctaLink = screen.getByRole("link", { name: /Học bài hôm nay/i });
      expect(ctaLink.getAttribute("href")).toBe(
        "/study/practice?theme=t_basic_greetings&unit=1&part=1&totalParts=2&subMode=flashcard"
      );
      expect(screen.getByText("Bài 1, chặng 1/6")).toBeTruthy();
      const missionHeading = screen.getByRole("heading", { level: 2 }).textContent || "";
      expect(missionHeading).toContain("Từ Vựng Cốt Lõi: Chào Hỏi & Giao Tiếp Lịch Sự");
      expect(missionHeading).not.toContain("(Phần 1/2)");
      const progressLabel = screen.getByText(/Tiến độ hôm nay:/i).closest("span");
      expect(progressLabel?.textContent?.replace(/\s+/g, " ").trim()).toBe(
        "Phần 1/2 · Tiến độ hôm nay: 0/10 từ"
      );
      unmount();
    });
  });

  it("2. Advances through all 6 Stages (Part 1->2, Word Link, Sentence Builder, Dictation, Reading, Checkpoint -> Unit 2)", async () => {
    useAuthStore.setState({ user: { id: "user_real_123" } as never });
    const { result } = renderHook(() =>
      useActiveRoadmapMission("user_real_123", true, 0, null)
    );
    await waitFor(() => {
      expect(result.current.activeRoadmapMission?.unitNumber).toBe(1);
    });

    // Stage 1 Part 1
    expect(result.current.studyPlanTargetUrl).toBe(
      "/study/practice?theme=t_basic_greetings&unit=1&part=1&totalParts=2&subMode=flashcard"
    );

    // Finish Stage 1 Part 1 -> should jump to Stage 1 Part 2
    act(() => {
      syncRoadmapSessionProgress({
        themeId: "t_basic_greetings",
        unitNumber: 1,
        skillType: "VOCAB",
        completedPart: 1,
        totalParts: 2,
      });
    });
    expect(result.current.activeRoadmapMission?.stageInUnit).toBe(1);
    expect(result.current.activeRoadmapMission?.currentPart).toBe(2);
    expect(result.current.studyPlanTargetUrl).toBe(
      "/study/practice?theme=t_basic_greetings&unit=1&part=2&totalParts=2&subMode=flashcard"
    );

    // Finish Stage 1 Part 2 -> should advance to Stage 2 Word Link Part 1
    act(() => {
      syncRoadmapSessionProgress({
        themeId: "t_basic_greetings",
        unitNumber: 1,
        skillType: "VOCAB",
        completedPart: 2,
        totalParts: 2,
      });
    });
    expect(result.current.activeRoadmapMission?.stageInUnit).toBe(2);
    expect(result.current.studyPlanTargetUrl).toBe(
      "/study/word-link?theme=t_basic_greetings&unit=1&part=1&totalParts=2"
    );

    // Finish Stage 2 Part 1 & 2 -> Stage 3 Sentence Builder
    act(() => {
      syncRoadmapSessionProgress({
        themeId: "t_basic_greetings",
        unitNumber: 1,
        skillType: "MATCH",
        completedPart: 2,
        totalParts: 2,
      });
    });
    expect(result.current.activeRoadmapMission?.stageInUnit).toBe(3);
    expect(result.current.studyPlanTargetUrl).toBe(
      "/study/sentence-builder?theme=t_basic_greetings&unit=1&part=1&totalParts=2"
    );

    // Finish Stage 3 -> Stage 4 Dictation (direct canonical audio route)
    act(() => {
      syncRoadmapSessionProgress({
        themeId: "t_basic_greetings",
        unitNumber: 1,
        skillType: "SENTENCE",
        completedPart: 2,
        totalParts: 2,
      });
    });
    expect(result.current.activeRoadmapMission?.stageInUnit).toBe(4);
    expect(result.current.studyPlanTargetUrl).toBe(
      "/study/listening-speaking/audio?id=listen_rm_u1_greetings&mode=dictation&theme=t_basic_greetings&unit=1"
    );

    // Finish Stage 4 -> Stage 5 Reading (Unit 1 is odd)
    act(() => {
      syncRoadmapSessionProgress({
        themeId: "t_basic_greetings",
        unitNumber: 1,
        skillType: "LISTENING",
        completedPart: 1,
        totalParts: 1,
      });
    });
    expect(result.current.activeRoadmapMission?.stageInUnit).toBe(5);
    expect(result.current.studyPlanTargetUrl).toBe(
      "/study/reading/r41?theme=t_basic_greetings&unit=1"
    );

    // Finish Stage 5 -> Stage 6 Checkpoint
    act(() => {
      syncRoadmapSessionProgress({
        themeId: "t_basic_greetings",
        unitNumber: 1,
        skillType: "STORY",
        completedPart: 1,
        totalParts: 1,
      });
    });
    expect(result.current.activeRoadmapMission?.stageInUnit).toBe(6);
    expect(result.current.studyPlanTargetUrl).toBe(
      "/study/practice?mode=checkpoint&theme=t_basic_greetings&unit=1&part=1&totalParts=1"
    );

    // Pass Stage 6 Checkpoint (>= 70%) -> unlocks Unit 2 Stage 1 Part 1
    act(() => {
      syncRoadmapSessionProgress({
        themeId: "t_basic_greetings",
        unitNumber: 1,
        skillType: "CHECKPOINT",
        completedPart: 1,
        totalParts: 1,
        checkpointScore: 90,
        checkpointPassed: true,
      });
    });
    expect(result.current.activeRoadmapMission?.unitNumber).toBe(2);
    expect(result.current.activeRoadmapMission?.stageInUnit).toBe(1);
    expect(result.current.studyPlanTargetUrl).toBe(
      "/study/practice?theme=t_basic_introductions&unit=2&part=1&totalParts=2&subMode=flashcard"
    );
  });

  it("3. Hydrates multi-device RoadmapProgress from PostgreSQL /api/roadmap/progress onto Dashboard", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          persisted: true,
          data: {
            completedStepIds: ["step-1", "step-2", "step-3", "step-4", "step-5", "step-6"],
            stepSessions: { "step-7": 1 },
            checkpointScores: { "1": 85 },
          },
        }),
      })
    );

    const { result } = renderHook(() =>
      useActiveRoadmapMission("user_pg_456", true, 0, null)
    );

    await waitFor(() => {
      expect(result.current.activeRoadmapMission?.unitNumber).toBe(2);
      expect(result.current.activeRoadmapMission?.stageInUnit).toBe(1);
      expect(result.current.activeRoadmapMission?.currentPart).toBe(2);
    });

    expect(result.current.studyPlanTargetUrl).toBe(
      "/study/practice?theme=t_basic_introductions&unit=2&part=2&totalParts=2&subMode=flashcard"
    );
  });

  it("4. Routes Unit 12 UUID Video Dictation directly to /video with &clipLimit=12", () => {
    const unit12Listening = CURATED_ROADMAP_STEPS.find(
      (s) => s.unitNumber === 12 && s.skillType === "LISTENING"
    );
    expect(unit12Listening?.practicePath).toBe(
      "/study/listening-speaking/video?id=575d216f-b275-468e-8a41-c3b26c0ac1ea&mode=dictation&theme=t_basic_animals&unit=12&clipLimit=12"
    );
  });

  it("5. Re-entering /study/practice after completing an earlier stage resets stale isCompleted, currentIndex & subMode synchronously", async () => {
    // Simulate completed previous session leftover in global Zustand store
    usePracticeCatalogStore.setState({
      isCompleted: true,
      currentIndex: 9,
      elapsedTime: 185,
      subMode: "quiz",
    });

    mockSearchParamsValue = new URLSearchParams(
      "theme=t_basic_greetings&unit=1&part=2&totalParts=2&subMode=flashcard"
    );

    const { result } = renderHook(() => usePracticeSession());

    // Zero frame-0 flash of stale ScoreCard or Quiz subMode
    expect(result.current.isCompleted).toBe(false);
    expect(result.current.currentIndex).toBe(0);
    expect(result.current.elapsedTime).toBe(0);
    expect(result.current.subMode).toBe("flashcard");
    expect(result.current.currentPart).toBe(2);
    expect(result.current.totalParts).toBe(2);

    await waitFor(() => {
      expect(usePracticeCatalogStore.getState().isCompleted).toBe(false);
      expect(usePracticeCatalogStore.getState().currentIndex).toBe(0);
    });

    // Entering Stage 6 Checkpoint must force quiz and never inherit flashcard or completed flag
    usePracticeCatalogStore.setState({
      isCompleted: true,
      currentIndex: 5,
      subMode: "flashcard",
    });
    mockSearchParamsValue = new URLSearchParams(
      "mode=checkpoint&theme=t_basic_greetings&unit=1&part=1&totalParts=1"
    );

    const { result: cpResult } = renderHook(() => usePracticeSession());
    expect(cpResult.current.isCheckpoint).toBe(true);
    expect(cpResult.current.subMode).toBe("quiz");
    expect(cpResult.current.isCompleted).toBe(false);
    expect(cpResult.current.currentIndex).toBe(0);

    await waitFor(() => {
      expect(usePracticeCatalogStore.getState().isCompleted).toBe(false);
    });
  });
});
