// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, renderHook, act, cleanup } from "@testing-library/react";
import { DashboardHeroGreeting } from "@/features/dashboard/components/DashboardHeroGreeting";
import { DashboardMissionDeck } from "@/features/dashboard/components/DashboardMissionDeck";
import { DashboardSkillChartCard } from "@/features/dashboard/components/DashboardSkillChartCard";
import { DashboardLeaderboardCard } from "@/features/dashboard/components/DashboardLeaderboardCard";
import { DashboardDailyQuestsCard } from "@/features/dashboard/components/DashboardDailyQuestsCard";
import { DashboardAiTutorWidget } from "@/features/dashboard/components/DashboardAiTutorWidget";
import { DashboardQuickActionsGrid } from "@/features/dashboard/components/DashboardQuickActionsGrid";
import { DashboardStreakStudio } from "@/features/dashboard/components/DashboardStreakStudio";
import { DashboardWidgetErrorBoundary } from "@/shared/components/feedback/DashboardWidgetErrorBoundary";
import { DashboardFrame } from "@/features/dashboard/components/DashboardFrame";
import {
  DashboardHeroGreetingSkeleton,
  DashboardMissionDeckSkeleton,
} from "@/features/dashboard/components/skeletons";
import DashboardLoading from "@/app/(dashboard)/dashboard/loading";
import { useDashboardOverview } from "@/features/dashboard/hooks/useDashboardOverview";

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

describe("Dashboard Remediation Suite (M01-M14 & Folio Design)", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
    vi.stubGlobal("sessionStorage", createMemoryStorage());
    vi.restoreAllMocks();
  });

  it("M01 & M10: DashboardHeroGreeting keeps <h1> mounted during loading, has progressbar ARIA, and has zero <button> inside <a>", () => {
    const { container, rerender } = render(
      <DashboardHeroGreeting
        user={{ fullName: "Minh Vũ", level: 5, totalXp: 1200 }}
        userTitle="Scholar"
        savedWordsCount={42}
        xpPercent={65}
        isLoadingCheckin={true}
      />
    );

    const heading = container.querySelector("h1");
    expect(heading).not.toBeNull();
    expect(heading?.textContent).toContain("Chào");

    rerender(
      <DashboardHeroGreeting
        user={{ fullName: "Minh Vũ", level: 5, totalXp: 1200 }}
        userTitle="Scholar"
        savedWordsCount={42}
        xpPercent={65}
        isLoadingCheckin={false}
      />
    );

    expect(container.querySelector("h1")?.textContent).toContain("Minh Vũ");
    expect(container.querySelectorAll("a button").length).toBe(0);

    const progressbar = screen.getByRole("progressbar", { name: "Tiến độ cấp độ XP" });
    expect(progressbar.getAttribute("aria-valuenow")).toBe("65");
    expect(progressbar.getAttribute("aria-valuemin")).toBe("0");
    expect(progressbar.getAttribute("aria-valuemax")).toBe("100");
  });

  it("M01, M02 & Rule #7: DashboardMissionDeck has no <button> inside <a>, exposes progressbar ARIA, and toggles 'Xem thêm' on long descriptions", () => {
    const longDesc =
      "Hoàn thành bài luyện nghe chép chính tả chuyên sâu kết hợp ghi nhớ 10 từ vựng trọng tâm của Unit 1 để mở khóa chặng tiếp theo ngay hôm nay.";
    const { container } = render(
      <DashboardMissionDeck
        currentTask={null}
        remainingWords={4}
        isLoadingPlan={false}
        studyPlanTargetUrl="/study/dictation"
        activeRoadmapMission={{
          unitNumber: 1,
          stageInUnit: 2,
          title: "Nghe Chép Chính Tả",
          description: longDesc,
          xpReward: 60,
          durationMinutes: 15,
          currentPart: 1,
          totalParts: 2,
          practiceUrl: "/study/dictation?part=1",
        }}
      />
    );

    expect(container.querySelectorAll("a button").length).toBe(0);

    const progressbar = screen.getByRole("progressbar", { name: "Tiến độ mục tiêu ngày" });
    expect(progressbar.getAttribute("aria-valuenow")).toBe("60");

    const toggleBtn = screen.getByRole("button", { name: "Xem thêm" });
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute("aria-expanded")).toBe("true");
    expect(toggleBtn.textContent).toBe("Thu gọn");
  });

  it("M01, M02 & M07: DashboardSkillChartCard supports keyboard ArrowRight/ArrowLeft on tabs, keyboard Enter on SVG hitboxes, and has no <button> inside <a>", () => {
    const setActiveSkillTab = vi.fn();
    const setSelectedDayIndex = vi.fn();
    const sampleData = [
      { day: "T2", minutes: 10 },
      { day: "T3", minutes: 25 },
      { day: "T4", minutes: 15 },
      { day: "T5", minutes: 30 },
      { day: "T6", minutes: 40 },
      { day: "T7", minutes: 20 },
      { day: "CN", minutes: 5 },
    ];

    const { container } = render(
      <DashboardSkillChartCard
        activeSkillTab="dictation"
        setActiveSkillTab={setActiveSkillTab}
        selectedDayIndex={4}
        setSelectedDayIndex={setSelectedDayIndex}
        isLoadingChart={false}
        skillWeeklyChartData={sampleData}
      />
    );

    expect(container.querySelectorAll("a button").length).toBe(0);

    const tabpanel = screen.getByRole("tabpanel");
    expect(tabpanel.getAttribute("id")).toBe("skill-chart-panel");

    const tablist = screen.getByRole("tablist", { name: "Chọn kỹ năng luyện tập" });
    expect(tablist.className).not.toContain("sm:grid-cols-5");
    expect(tablist.className).not.toContain("flex-wrap");
    expect(tablist.className).toContain("overflow-x-auto");
    expect(tablist.className).toContain("justify-between");

    const dictationTab = container.querySelector("#tab-dictation") as HTMLElement;
    expect(dictationTab.className).toContain("justify-center");
    expect(dictationTab.getAttribute("aria-controls")).toBe("skill-chart-panel");
    fireEvent.keyDown(dictationTab, { key: "ArrowRight" });
    expect(setActiveSkillTab).toHaveBeenCalledWith("shadowing");

    const firstHitbox = screen.getByRole("button", {
      name: "T2: 10 phút luyện tập",
    });
    fireEvent.keyDown(firstHitbox, { key: "Enter" });
    expect(setSelectedDayIndex).toHaveBeenCalledWith(0);
  });

  it("M02: DashboardLeaderboardCard & DashboardDailyQuestsCard expose aria-pressed, progressbar, and contextual claim aria-label", () => {
    const setLbTab = vi.fn();
    const setLbCriterion = vi.fn();
    const handleClaim = vi.fn().mockResolvedValue(undefined);

    render(
      <div>
        <DashboardLeaderboardCard
          leaderboardTab="week"
          setLeaderboardTab={setLbTab}
          leaderboardCriterion="time"
          setLeaderboardCriterion={setLbCriterion}
          isLoadingLeaderboard={false}
          userRankInLeaderboard={2}
          user={{ fullName: "Minh", totalXp: 500, minutesStudied: 45 }}
          topLeaders={[{ id: "u1", fullName: "Nga", xp: 900, minutesStudied: 90 }]}
        />
        <DashboardDailyQuestsCard
          displayChallenges={[
            {
              id: "learn_words",
              title: "Học 10 từ mới",
              progress: 10,
              target: 10,
              xpReward: 30,
              coinReward: 10,
              isCompleted: true,
              isClaimed: false,
            },
            {
              id: "review_cards",
              title: "Ôn tập 15 thẻ",
              progress: 5,
              target: 15,
              xpReward: 20,
              coinReward: 5,
              isCompleted: false,
              isClaimed: false,
            },
          ]}
          isLoadingChallenges={false}
          claimingChallengeId={null}
          handleClaimChallenge={handleClaim}
        />
      </div>
    );

    const weekBtn = screen.getByRole("button", { name: "Tuần" });
    expect(weekBtn.getAttribute("aria-pressed")).toBe("true");

    const claimBtn = screen.getByRole("button", {
      name: "Nhận thưởng nhiệm vụ: Học 10 từ mới",
    });
    expect(claimBtn).toBeDefined();

    const questProgress = screen.getByRole("progressbar", {
      name: "Tiến độ Ôn tập 15 thẻ",
    });
    expect(questProgress.getAttribute("aria-valuenow")).toBe("5");
    expect(questProgress.getAttribute("aria-valuemax")).toBe("15");

    const fiveSegmentBar = screen.getByRole("progressbar", {
      name: "Tiến độ hoàn thành 5 nhiệm vụ hôm nay",
    });
    expect(fiveSegmentBar.getAttribute("aria-valuenow")).toBe("1");
    expect(fiveSegmentBar.children.length).toBe(5);
    expect(fiveSegmentBar.children[0].className).toContain("bg-[var(--color-success)]");
    expect(fiveSegmentBar.children[1].className).toContain("bg-canvas-subtle");
  });

  it("M03 & M05: DashboardAiTutorWidget manages input state internally with Messenger-pill input & icon-only submit without inline height forcing", () => {
    const { container } = render(<DashboardAiTutorWidget />);
    const widgetRoot = container.querySelector("#dashboard-ai-tutor-widget") as HTMLElement;
    expect(widgetRoot.style.height).toBe("");

    const input = screen.getByLabelText(
      "Hỏi nhanh từ vựng, ngữ pháp hoặc dịch thuật"
    ) as HTMLInputElement;
    expect(input.className).toContain("rounded-full");
    expect(input.className).toContain("bg-surface-input");
    fireEvent.change(input, { target: { value: "Affect vs Effect" } });
    expect(input.value).toBe("Affect vs Effect");

    const submitBtn = screen.getByRole("button", { name: "Gửi câu hỏi" });
    expect(submitBtn.hasAttribute("disabled")).toBe(false);
    expect(submitBtn.className).toContain("rounded-full");
    expect(screen.queryByText("Gửi câu")).toBeNull();

    const clearBtn = screen.getByRole("button", { name: "Xóa câu hỏi đã nhập" });
    expect(clearBtn.className).toContain("rounded-full");
    fireEvent.click(clearBtn);
    expect(input.value).toBe("");
  });

  it("M08: useDashboardOverview rolls back optimistic check-in state when API returns 500", async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url === "/api/dashboard/overview") {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              checkin: { isCheckedInToday: false, activeDaysInWeek: [] },
              challenges: [],
            },
          }),
        };
      }
      if (url === "/api/user/daily-checkin") {
        return {
          ok: false,
          status: 500,
          json: async () => ({ success: false, message: "Server Error" }),
        };
      }
      return { ok: true, json: async () => ({ success: true }) };
    });
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useDashboardOverview());

    await act(async () => {
      await result.current.handleCheckIn();
    });

    expect(result.current.isCheckedInToday).toBe(false);
  });

  it("M09: DashboardWidgetErrorBoundary isolates widget render crashes and recovers on retry", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    let shouldThrow = true;

    function FlakyWidget() {
      if (shouldThrow) {
        throw new Error("Simulated widget crash");
      }
      return <div>Widget hoạt động bình thường</div>;
    }

    render(
      <DashboardWidgetErrorBoundary widgetName="Biểu đồ kỹ năng">
        <FlakyWidget />
      </DashboardWidgetErrorBoundary>
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "Không thể hiển thị Biểu đồ kỹ năng"
    );

    shouldThrow = false;
    fireEvent.click(screen.getByRole("button", { name: /Thử lại/i }));
    expect(screen.getByText("Widget hoạt động bình thường")).toBeDefined();

    spy.mockRestore();
  });

  it("Borderless Open-Canvas Blocks: HeroGreeting, MissionDeck, and QuickActionsGrid omit heavy card shadows and use flat Folio tones", () => {
    const { container } = render(
      <div>
        <DashboardHeroGreeting
          user={{ fullName: "Minh Vũ", level: 3, totalXp: 500, currentStreak: 4, minutesStudied: 75 }}
          userTitle="Explorer"
          savedWordsCount={25}
          xpPercent={50}
          isLoadingCheckin={false}
        />
        <DashboardMissionDeck
          currentTask={null}
          remainingWords={5}
          isLoadingPlan={false}
          studyPlanTargetUrl="/study/dictation"
        />
        <DashboardQuickActionsGrid variant="inline" />
        <DashboardQuickActionsGrid variant="full" />
      </div>
    );

    const hero = container.querySelector("#dashboard-hero-greeting") as HTMLElement;
    expect(hero).not.toBeNull();
    expect(hero.className).not.toContain("border");
    expect(hero.className).not.toContain("shadow-md");
    expect(hero.className).not.toContain("bg-white");

    const missionDeck = container.querySelector("#dashboard-mission-deck") as HTMLElement;
    expect(missionDeck).not.toBeNull();
    expect(missionDeck.className).not.toMatch(/\bborder\b/);

    for (const variant of ["inline", "full"] as const) {
      const qaRoot = container.querySelector(`[data-quick-actions-variant="${variant}"]`) as HTMLElement;
      expect(qaRoot).not.toBeNull();
      expect(qaRoot.className).not.toContain("border");
      expect(qaRoot.className).not.toContain("shadow-md");
      expect(qaRoot.className).not.toContain("bg-white");

      const tiles = qaRoot.querySelectorAll(".grid a[href^='/study/']");
      expect(tiles.length).toBe(4);
      for (const tile of Array.from(tiles)) {
        expect(tile.className).toContain("border-theme");
        expect(tile.className).toContain("rounded-full");
        expect(tile.className).toContain("bg-surface-input");
        expect(tile.querySelector(".rounded-lg")).toBeNull();
        expect(tile.querySelector(".rounded-full")).not.toBeNull();
      }
    }

    expect(container.querySelectorAll("a button").length).toBe(0);
  });

  it("Borderless Inner Wells & Exact ShimmerCircle Sizing: AI Tutor wells omit borders and skeletons match live heights", () => {
    const { container } = render(
      <div>
        <DashboardAiTutorWidget
          aiQuestion="Affect vs Effect"
          isAiLoading={false}
          aiAnswer="**Affect** là động từ."
        />
        <DashboardAiTutorWidget
          aiQuestion="Loading test"
          isAiLoading={true}
          aiAnswer={null}
        />
        <DashboardLeaderboardCard
          leaderboardTab="week"
          setLeaderboardTab={vi.fn()}
          leaderboardCriterion="time"
          setLeaderboardCriterion={vi.fn()}
          isLoadingLeaderboard={true}
          userRankInLeaderboard={1}
          user={{ fullName: "Minh" }}
          topLeaders={[]}
        />
        <DashboardStreakStudio
          user={{ currentStreak: 3 }}
          weekDays={[]}
          isLoadingCheckin={true}
          isCheckedInToday={false}
          isCheckingIn={false}
          handleCheckIn={vi.fn()}
        />
      </div>
    );

    const aiStatusRegions = container.querySelectorAll('[role="status"][aria-live="polite"] > div');
    expect(aiStatusRegions.length).toBe(2);
    for (const well of Array.from(aiStatusRegions)) {
      expect(well.className).not.toMatch(/\bborder\b/);
      expect(well.className).not.toContain("shadow-inner");
      expect(well.className).toContain("bg-canvas-subtle");
    }

    const lbCircles = container.querySelectorAll(".rounded-full.shrink-0.w-6.h-6");
    expect(lbCircles.length).toBe(4);

    const streakCircles = container.querySelectorAll(".rounded-full.shrink-0.w-7.h-7");
    expect(streakCircles.length).toBe(7);

    const { container: loadingContainer } = render(<DashboardLoading />);
    const loadingLbCircles = loadingContainer.querySelectorAll(".rounded-full.shrink-0.w-6.h-6");
    expect(loadingLbCircles.length).toBe(4);
    const loadingQaCircles = loadingContainer.querySelectorAll(".grid .rounded-full.border-theme .rounded-full.shrink-0");
    expect(loadingQaCircles.length).toBe(8);
  });

  it("Mobile Responsive Compatibility: AI Tutor chips wrap cleanly, HeroGreeting metric tiles sit compactly, and QuickActions subtitles fit", () => {
    const { container } = render(
      <div>
        <DashboardHeroGreeting
          user={{ fullName: "Học viên XP Voca", level: 2, totalXp: 165, currentStreak: 1, minutesStudied: 18 }}
          userTitle="Beginner"
          savedWordsCount={10}
          xpPercent={43}
          isLoadingCheckin={false}
        />
        <DashboardAiTutorWidget />
        <DashboardQuickActionsGrid />
      </div>
    );

    const chipsRow = container.querySelector('[data-testid="ai-suggestion-chips"]') as HTMLElement;
    expect(chipsRow).not.toBeNull();
    expect(chipsRow.className).toContain("flex-wrap");
    expect(chipsRow.className).not.toContain("overflow-x-auto");

    const hero = container.querySelector("#dashboard-hero-greeting") as HTMLElement;
    const metricTiles = hero.querySelectorAll(".grid.grid-cols-2 > div");
    expect(metricTiles.length).toBe(4);
    for (const tile of Array.from(metricTiles)) {
      expect(tile.className).toContain("bg-canvas-subtle/60");
      expect(tile.className).toContain("lg:bg-transparent");
      expect(tile.className).not.toMatch(/\bborder\b/);
    }

    expect(screen.getByText("37 Đề thi chuẩn")).toBeDefined();
  });

  it("Check-in Button Color Semantics & Skeleton Parity: Solid Emerald CTA -> Completed pill, Skeleton when loading, and 401 clean rollback", async () => {
    const { rerender } = render(
      <DashboardStreakStudio
        user={{ currentStreak: 2 }}
        weekDays={[]}
        isLoadingCheckin={true}
        isCheckedInToday={false}
        isCheckingIn={false}
        handleCheckIn={vi.fn()}
      />
    );
    expect(screen.getByLabelText("Đang tải trạng thái điểm danh")).toBeDefined();
    expect(screen.queryByRole("button", { name: /Điểm danh hôm nay/i })).toBeNull();

    rerender(
      <DashboardStreakStudio
        user={{ currentStreak: 2 }}
        weekDays={[]}
        isLoadingCheckin={false}
        isCheckedInToday={false}
        isCheckingIn={false}
        handleCheckIn={vi.fn()}
      />
    );
    const checkinBtn = screen.getByRole("button", { name: /Điểm danh hôm nay/i });
    expect(checkinBtn.className).toContain("bg-emerald-accent");
    expect(checkinBtn.className).toContain("text-[var(--color-primary-contrast)]");
    expect(checkinBtn.textContent?.trim()).toBe("Điểm danh hôm nay");
    expect(screen.getByRole("button", { name: "Tắt nhắc học" })).toBeDefined();

    rerender(
      <DashboardStreakStudio
        user={{ currentStreak: 3 }}
        weekDays={[]}
        isLoadingCheckin={false}
        isCheckedInToday={true}
        isCheckingIn={false}
        handleCheckIn={vi.fn()}
      />
    );
    expect(screen.queryByRole("button", { name: /Điểm danh hôm nay/i })).toBeNull();
    const completedBadge = screen.getByRole("button", { name: "Đã điểm danh" });
    expect(completedBadge.hasAttribute("disabled")).toBe(true);
    expect(completedBadge.className).toContain("bg-emerald-tint");
    expect(completedBadge.className).toContain("text-emerald-text");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async (url: string) => {
        if (url === "/api/dashboard/overview") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: { checkin: { isCheckedInToday: false, activeDaysInWeek: [] }, challenges: [] },
            }),
          };
        }
        return {
          ok: false,
          status: 401,
          json: async () => ({ error: "Unauthorized" }),
        };
      })
    );
    const { result } = renderHook(() => useDashboardOverview());
    await act(async () => {
      await result.current.handleCheckIn();
    });
    expect(result.current.isCheckedInToday).toBe(false);
  });

  it("Concise Copy & Clean Typography: avoids Lv./unit middle dots, gradient AI, and duplicate 'Làm ngay'", () => {
    const { container } = render(
      <div>
        <DashboardHeroGreeting
          user={{ fullName: "Minh Vũ", level: 7, totalXp: 1400, currentStreak: 5, minutesStudied: 90 }}
          userTitle="Master"
          savedWordsCount={80}
          xpPercent={45}
          isLoadingCheckin={false}
        />
        <DashboardMissionDeck
          currentTask={null}
          remainingWords={4}
          isLoadingPlan={false}
          studyPlanTargetUrl="/study/listening-speaking?mode=dictation"
        />
        <DashboardSkillChartCard
          activeSkillTab="dictation"
          setActiveSkillTab={vi.fn()}
          selectedDayIndex={4}
          setSelectedDayIndex={vi.fn()}
          isLoadingChart={false}
          skillWeeklyChartData={[
            { day: "T2", minutes: 10 },
            { day: "T3", minutes: 15 },
            { day: "T4", minutes: 0 },
            { day: "T5", minutes: 20 },
            { day: "T6", minutes: 40 },
            { day: "T7", minutes: 0 },
            { day: "CN", minutes: 0 },
          ]}
        />
        <DashboardLeaderboardCard
          leaderboardTab="week"
          setLeaderboardTab={vi.fn()}
          leaderboardCriterion="xp"
          setLeaderboardCriterion={vi.fn()}
          isLoadingLeaderboard={false}
          userRankInLeaderboard={1}
          user={{ fullName: "Minh Vũ", totalXp: 1400, minutesStudied: 90 }}
          topLeaders={[]}
        />
        <DashboardDailyQuestsCard
          displayChallenges={[
            {
              id: "learn_words",
              title: "Học 5 từ mới",
              progress: 2,
              target: 5,
              xpReward: 15,
              coinReward: 10,
            },
          ]}
          isLoadingChallenges={false}
          claimingChallengeId={null}
          handleClaimChallenge={vi.fn().mockResolvedValue(undefined)}
        />
      </div>
    );

    const text = container.textContent || "";
    expect(text).toContain("Cấp 7");
    expect(text).not.toContain("•");
    expect(text).not.toContain("·");
    expect(text).not.toContain("Làm ngay");
    expect(text).not.toContain("Tất cả →");
    expect(text).toContain("0/5");
    expect(screen.getByRole("button", { name: "Thời gian" })).toBeDefined();
    expect(screen.getByRole("button", { name: "XP" })).toBeDefined();

    // Skill chart tablist uses natural spacing (zero cramped sm:grid-cols-5)
    const tablist = container.querySelector('[role="tablist"]') as HTMLElement;
    expect(tablist.className).not.toContain("sm:grid-cols-5");

    // Zero-streak users render honest 0 streak instead of falling back to 1
    cleanup();
    const zeroGreeting = render(
      <DashboardHeroGreeting
        user={{ fullName: "Minh Vũ", level: 1, totalXp: 0, currentStreak: 0, minutesStudied: 0 }}
        userTitle="Beginner"
        savedWordsCount={0}
        xpPercent={0}
        isLoadingCheckin={false}
      />
    );
    const zeroText = zeroGreeting.container.textContent || "";
    expect(zeroText).toMatch(/0\s*ngày liên tiếp/);
    expect(zeroText).toMatch(/0h\s*0m/);
  });

  it("Audit Remediation: zero svg[role='img'] interactive children, valid ShimmerText span nesting, semantic streak list, and crimson error tokens", () => {
    const { container } = render(
      <DashboardFrame
        header={<div />}
        hero={<DashboardHeroGreetingSkeleton />}
        mission={<DashboardMissionDeckSkeleton withCardBorder />}
        skillChart={
          <DashboardSkillChartCard
            activeSkillTab="dictation"
            setActiveSkillTab={vi.fn()}
            isLoadingChart={true}
            skillWeeklyChartData={[
              { day: "T2", minutes: 10 },
              { day: "T3", minutes: 0 },
              { day: "T4", minutes: 0 },
              { day: "T5", minutes: 0 },
              { day: "T6", minutes: 0 },
              { day: "T7", minutes: 0 },
              { day: "CN", minutes: 0 },
            ]}
          />
        }
        aiTutor={<div />}
        quickActionsInline={<div />}
        quickActionsMobile={<div />}
        streak={
          <DashboardStreakStudio
            user={{ currentStreak: 2 }}
            weekDays={[
              { day: "T2", status: "checked_in", dateStr: "2026-12-28" },
              { day: "T3", status: "learned", dateStr: "2026-12-29" },
              { day: "T4", status: "current", dateStr: "2026-12-30" },
              { day: "T5", status: "pending", dateStr: "2026-12-31" },
              { day: "T6", status: "pending", dateStr: "2027-01-01" },
              { day: "T7", status: "pending", dateStr: "2027-01-02" },
              { day: "CN", status: "pending", dateStr: "2027-01-03" },
            ]}
            isLoadingCheckin={false}
            isCheckedInToday={false}
            isCheckingIn={false}
            handleCheckIn={vi.fn()}
          />
        }
        leaderboard={<div />}
        dailyQuests={<div />}
      />
    );

    // 1. No div nested inside span or h1
    expect(container.querySelectorAll("span div").length).toBe(0);
    expect(container.querySelectorAll("h1 div").length).toBe(0);

    // 2. DashboardFrame omits root select-none and avoids doubled pb-24
    const frameRoot = container.firstElementChild as HTMLElement;
    expect(frameRoot.className).not.toContain("select-none");
    expect(frameRoot.className).not.toContain("pb-24");

    // 3. Semantic streak <ul>/<li> list + visible milestone caption
    const streakList = container.querySelector('ul[aria-label="Lịch điểm danh 7 ngày trong tuần"]');
    expect(streakList).not.toBeNull();
    expect(streakList?.querySelectorAll("li").length).toBe(7);
    expect(container.textContent).toContain("100 Vàng");

    // 4. SkillChart SVG hides visual hitboxes from assistive tech so only 7 buttons exist in tab order
    cleanup();
    const chartRender = render(
      <DashboardSkillChartCard
        activeSkillTab="dictation"
        setActiveSkillTab={vi.fn()}
        isLoadingChart={false}
        skillWeeklyChartData={[
          { day: "T2", minutes: 10 },
          { day: "T3", minutes: 20 },
          { day: "T4", minutes: 0 },
          { day: "T5", minutes: 0 },
          { day: "T6", minutes: 0 },
          { day: "T7", minutes: 0 },
          { day: "CN", minutes: 0 },
        ]}
      />
    );
    const svg = chartRender.container.querySelector("svg") as SVGElement;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("role")).toBeNull();
    expect(svg.querySelectorAll('[role="button"], [tabindex]').length).toBe(0);
    expect(chartRender.container.querySelectorAll("button[aria-label*='phút luyện tập']").length).toBe(7);

    // 5. Error boundary uses semantic crimson-* tokens instead of rose-*
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    function Boom(): React.ReactNode {
      throw new Error("Boom");
    }
    const errRender = render(
      <DashboardWidgetErrorBoundary widgetName="Test">
        <Boom />
      </DashboardWidgetErrorBoundary>
    );
    expect(errRender.container.innerHTML).toContain("bg-crimson-tint");
    expect(errRender.container.innerHTML).not.toMatch(/\brose-\d+/);
    spy.mockRestore();
  });
});
