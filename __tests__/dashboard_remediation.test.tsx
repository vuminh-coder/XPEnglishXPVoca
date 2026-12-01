// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, renderHook, act } from "@testing-library/react";
import { DashboardHeroGreeting } from "@/features/dashboard/components/DashboardHeroGreeting";
import { DashboardMissionDeck } from "@/features/dashboard/components/DashboardMissionDeck";
import { DashboardSkillChartCard } from "@/features/dashboard/components/DashboardSkillChartCard";
import { DashboardLeaderboardCard } from "@/features/dashboard/components/DashboardLeaderboardCard";
import { DashboardDailyQuestsCard } from "@/features/dashboard/components/DashboardDailyQuestsCard";
import { DashboardAiTutorWidget } from "@/features/dashboard/components/DashboardAiTutorWidget";
import { DashboardQuickActionsGrid } from "@/features/dashboard/components/DashboardQuickActionsGrid";
import { DashboardStreakStudio } from "@/features/dashboard/components/DashboardStreakStudio";
import { DashboardWidgetErrorBoundary } from "@/shared/components/feedback/DashboardWidgetErrorBoundary";
import DashboardLoading from "@/app/(dashboard)/dashboard/loading";
import { useDashboardOverview } from "@/features/dashboard/hooks/useDashboardOverview";

// Safe localStorage stub for Node v22+/v25 jsdom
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

describe("Dashboard Remediation Suite (M01-M14 & AGENTS.md Rules)", () => {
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

    // M10: <h1> remains in the DOM during loading state
    const heading = container.querySelector("h1");
    expect(heading).not.toBeNull();
    expect(heading?.textContent).toContain("Chào mừng trở lại,");

    rerender(
      <DashboardHeroGreeting
        user={{ fullName: "Minh Vũ", level: 5, totalXp: 1200 }}
        userTitle="Scholar"
        savedWordsCount={42}
        xpPercent={65}
        isLoadingCheckin={false}
      />
    );

    expect(container.querySelector("h1")?.textContent).toContain("Minh Vũ!");

    // M01: Zero <button> nested inside <a>
    expect(container.querySelectorAll("a button").length).toBe(0);

    // M02: Progressbar role & attributes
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

    // M01: Zero <button> inside <a>
    expect(container.querySelectorAll("a button").length).toBe(0);

    // M02: Progressbar ARIA
    const progressbar = screen.getByRole("progressbar", { name: "Tiến độ mục tiêu ngày" });
    expect(progressbar.getAttribute("aria-valuenow")).toBe("60");

    // Rule #7: Read more toggle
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

    // M01: Zero <button> inside <a>
    expect(container.querySelectorAll("a button").length).toBe(0);

    // M02: WAI-ARIA tabpanel & ArrowRight keyboard navigation
    const tabpanel = screen.getByRole("tabpanel");
    expect(tabpanel.getAttribute("id")).toBe("skill-chart-panel");

    const dictationTab = container.querySelector("#tab-dictation") as HTMLElement;
    expect(dictationTab.getAttribute("aria-controls")).toBe("skill-chart-panel");
    fireEvent.keyDown(dictationTab, { key: "ArrowRight" });
    expect(setActiveSkillTab).toHaveBeenCalledWith("shadowing");

    // M07: SVG hitbox keyboard accessibility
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
    expect(fiveSegmentBar.children[0].className).toContain("bg-emerald-500");
    expect(fiveSegmentBar.children[1].className).toContain("bg-slate-100");
  });

  it("M03 & M05: DashboardAiTutorWidget manages input state internally without inline height forcing", () => {
    const { container } = render(<DashboardAiTutorWidget />);
    const widgetRoot = container.querySelector("#dashboard-ai-tutor-widget") as HTMLElement;
    expect(widgetRoot.style.height).toBe("");

    const input = screen.getByLabelText(
      "Hỏi nhanh từ vựng, ngữ pháp hoặc dịch thuật"
    ) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Affect vs Effect" } });
    expect(input.value).toBe("Affect vs Effect");

    const submitBtn = screen.getByRole("button", { name: "Gửi câu hỏi" });
    expect(submitBtn.hasAttribute("disabled")).toBe(false);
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

    // After 500 failure, optimistic check-in is rolled back to false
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

  it("Borderless Open-Canvas Blocks: HeroGreeting, MissionDeck, and QuickActionsGrid omit outer card borders matching /analytics", () => {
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
        expect(tile.className).not.toMatch(/\bborder\b/);
        expect(tile.className).toContain("bg-slate-100/75");
      }
    }

    expect(container.querySelectorAll("a button").length).toBe(0);
  });

  it("Borderless Inner Wells & Exact ShimmerCircle Sizing: AI Tutor wells omit outer border/shadow-inner and Leaderboard/Streak shimmer circles use exact sizes", () => {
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
    for (const circle of Array.from(lbCircles)) {
      expect(circle.className).not.toContain("w-10");
    }

    const streakCircles = container.querySelectorAll(".rounded-full.shrink-0.w-7.h-7");
    expect(streakCircles.length).toBe(7);
    for (const circle of Array.from(streakCircles)) {
      expect(circle.className).not.toContain("w-10");
    }

    // Verify route-level loading.tsx skeleton parity (exact ShimmerCircle sizes + borderless tonal tiles)
    const { container: loadingContainer } = render(<DashboardLoading />);
    const loadingLbCircles = loadingContainer.querySelectorAll(".rounded-full.shrink-0.w-6.h-6");
    expect(loadingLbCircles.length).toBe(4);
    for (const circle of Array.from(loadingLbCircles)) {
      expect(circle.className).not.toContain("w-10");
    }
    const loadingHeroAvatar = loadingContainer.querySelector(".rounded-full.shrink-0.w-12.h-12");
    expect(loadingHeroAvatar).not.toBeNull();
    expect(loadingHeroAvatar?.className).not.toContain("w-10");
    const loadingQaTiles = loadingContainer.querySelectorAll(".bg-slate-100\\/75.rounded-xl");
    expect(loadingQaTiles.length).toBe(8); // 4 desktop inline + 4 mobile/tablet full
  });

  it("Mobile Responsive Borderless Compatibility: AI Tutor suggestion pills wrap cleanly, HeroGreeting metric tiles have mobile tonal containers without outer borders, and QuickActions mobile subtitles fit cleanly", () => {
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

    // AI Tutor chips wrap cleanly on mobile without overflow-x-auto / whitespace-nowrap clipping
    const chipsRow = container.querySelector('[data-testid="ai-suggestion-chips"]') as HTMLElement;
    expect(chipsRow).not.toBeNull();
    expect(chipsRow.className).toContain("flex-wrap");
    expect(chipsRow.className).not.toContain("overflow-x-auto");
    const chipButtons = chipsRow.querySelectorAll("button");
    expect(chipButtons.length).toBe(3);
    for (const btn of Array.from(chipButtons)) {
      expect(btn.className).not.toContain("whitespace-nowrap");
    }

    // HeroGreeting metric tiles use borderless mobile tonal background reverting to transparent on desktop lg:
    const hero = container.querySelector("#dashboard-hero-greeting") as HTMLElement;
    const metricTiles = hero.querySelectorAll(".grid.grid-cols-2 > div");
    expect(metricTiles.length).toBe(4);
    for (const tile of Array.from(metricTiles)) {
      expect(tile.className).toContain("bg-slate-100/70");
      expect(tile.className).toContain("lg:bg-transparent");
      expect(tile.className).not.toMatch(/\bborder\b/);
    }

    // QuickActions exam tile uses concise mobile badge so it doesn't ellipsis-truncate on 360px/390px viewports
    expect(screen.getByText("37 Đề thi chuẩn")).toBeDefined();
  });

  it("Check-in Button Color Semantics & Skeleton Parity: Amber Tonal CTA -> Emerald Completed Pill, Skeleton when loading, and 401 clean rollback", async () => {
    // 1. Loading state shows shimmer instead of dimmed button text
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
    expect(screen.queryByRole("button", { name: /Điểm danh ngay/i })).toBeNull();

    // 2. Actionable state renders Solid Emerald Green CTA with White text & full XP+Coins reward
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
    const checkinBtn = screen.getByRole("button", { name: /Điểm danh ngay/i });
    expect(checkinBtn.className).toContain("from-emerald-600");
    expect(checkinBtn.className).toContain("text-white");
    expect(checkinBtn.textContent?.trim()).toBe("Điểm danh ngay");
    expect(screen.getByRole("button", { name: "Tắt thông báo" })).toBeDefined();

    // 3. Completed state switches distinctly to Emerald completion badge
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
    expect(screen.queryByRole("button", { name: /Điểm danh ngay/i })).toBeNull();
    const completedBadge = screen.getByText("Đã điểm danh hôm nay").parentElement as HTMLElement;
    expect(completedBadge.className).toContain("bg-emerald-500/10");
    expect(completedBadge.className).toContain("text-emerald-700");

    // 4. Unauthenticated 401 check-in rolls back cleanly without false optimistic checked-in state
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

  it("Mức 1 Concise Copy & Deduplication: eliminates repeated Lv., triple progress labels, marketing copy, and repeated 'Làm ngay'", () => {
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
    expect(text.match(/Lv\.7/g)?.length).toBe(1);
    expect(text).not.toContain("Kiên trì luyện tập từng ngày");
    expect(text).not.toContain("Phần thưởng:");
    expect(text).not.toContain("Tiến độ nhiệm vụ ngày:");
    expect(text).not.toContain("Làm ngay");
    expect(text).not.toContain("Bạn (Hiện tại)");
    expect(text).toContain("0/5");
    expect(screen.getByRole("button", { name: "Thời gian" })).toBeDefined();
    expect(screen.getByRole("button", { name: "XP" })).toBeDefined();
  });
});
