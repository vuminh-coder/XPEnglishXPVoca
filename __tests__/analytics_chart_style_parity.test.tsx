// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, renderHook } from "@testing-library/react";
import { HighDpiWaveformChart } from "@/features/analytics/components/shared/HighDpiWaveformChart";
import { WaveformChartSkeleton } from "@/features/analytics/components/shared/WaveformChartSkeleton";
import { SkillAnalyticsCard } from "@/features/analytics/components/activities/SkillAnalyticsCard";
import { HeatmapMatrixCard } from "@/features/analytics/components/activities/HeatmapMatrixCard";
import { AnalyticsWorkspaceHeader } from "@/features/analytics/components/shared/AnalyticsWorkspaceHeader";
import { AnalyticsMetricsBar } from "@/features/analytics/components/shared/AnalyticsMetricsBar";
import { PodiumTop3Card } from "@/features/analytics/components/leaderboard/PodiumTop3Card";
import { LeaderboardListView } from "@/features/analytics/components/leaderboard/LeaderboardListView";
import { SKILL_THEMES } from "@/features/analytics/constants";
import {
  CHART_Y_COORDS,
  buildSmoothChartPaths,
  useInterpolatedYPoints,
} from "@/features/analytics/utils/chartGeometry";

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("Analytics Charts — Dashboard Style Parity Suite", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", MockResizeObserver);
  });

  it("1. Shared chartGeometry uses exact 5-step Dashboard horizontal gridlines [40, 81, 122, 163, 204] and builds valid Bezier paths", () => {
    expect(CHART_Y_COORDS).toEqual([40, 81, 122, 163, 204]);

    const { pathD, areaD } = buildSmoothChartPaths(
      [
        { x: 100, y: 180 },
        { x: 200, y: 120 },
      ],
      204,
      56,
      464
    );
    expect(pathD).toMatch(/^M 56,180 C /);
    expect(areaD).toContain("L 464,204 L 56,204 Z");

    const { result } = renderHook(() => useInterpolatedYPoints([204, 150, 90]));
    expect(result.current).toEqual([204, 150, 90]);
  });

  it("2. HighDpiWaveformChart renders Dashboard header, 5 quarter-step gridlines, single-channel axis buttons, and toggle-back Today", () => {
    const onSelectDayIndex = vi.fn();
    const dates = ["6/11", "10/11", "14/11", "18/11", "22/11", "26/11", "30/11", "Hôm nay"];
    const { container } = render(
      <HighDpiWaveformChart
        title="Thời lượng luyện tập"
        values={[10, 25, 0, 45, 30, 12, 5, 20]}
        chartType="MINUTES"
        themeColor="var(--color-primary-text)"
        darkThemeColor="var(--color-primary-text)"
        gradientId="testMinutesGrad"
        unit="phút"
        dates={dates}
        selectedDayIndex={7}
        onSelectDayIndex={onSelectDayIndex}
      />
    );

    // 5 horizontal gridlines (matching Dashboard: 60m, 45m, 30m, 15m, 0m)
    ["60m", "45m", "30m", "15m", "0m"].forEach((tick) => {
      expect(screen.getAllByText(tick).length).toBeGreaterThanOrEqual(1);
    });
    expect(container.querySelectorAll("svg line").length).toBe(6); // 5 gridlines + 1 vertical guide line

    // Dashboard-style totals & peak readout without middots
    expect(screen.getByText("147 phút")).toBeTruthy();
    expect(screen.getAllByText("45m").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("20 phút")).toBeTruthy();
    expect(container.textContent).not.toContain("·");

    // No duplicate interactive role="button" on SVG <rect> overlays
    expect(container.querySelectorAll('svg rect[role="button"]').length).toBe(0);

    // Keyboard ArrowLeft from Today navigates to previous historical milestone
    const todayBtn = screen.getByRole("button", { name: "Hôm nay" });
    expect(todayBtn.className).toContain("font-sans");
    expect(todayBtn.className).not.toContain("font-mono");
    expect(todayBtn.className).toContain("rounded-t-lg");
    expect(todayBtn.className).toContain("border-[var(--color-warning)]");

    fireEvent.keyDown(todayBtn, { key: "ArrowLeft" });
    expect(onSelectDayIndex).toHaveBeenCalledWith(6);

    fireEvent.click(todayBtn);
    expect(onSelectDayIndex).toHaveBeenCalledWith(null);
  });

  it("3. SkillAnalyticsCard uses CSS variable theme tokens, ArrowRight/ArrowLeft tab navigation, and Sentence case CTA", () => {
    const setModeFilter = vi.fn();
    const dates = ["6/11", "10/11", "14/11", "18/11", "22/11", "26/11", "30/11", "Hôm nay"];

    Object.values(SKILL_THEMES).forEach((theme) => {
      expect(theme.color.startsWith("var(--color-")).toBe(true);
      expect((theme.darkColor || "").startsWith("var(--color-")).toBe(true);
    });

    const { container, rerender } = render(
      <SkillAnalyticsCard
        isLoading={false}
        modeFilter="Dictation"
        setModeFilter={setModeFilter}
        currentTheme={SKILL_THEMES.Dictation}
        activeSkillData={{
          minutes: [0, 15, 30, 0, 20, 10, 5, 12],
          xp: [0, 40, 80, 0, 50, 25, 10, 30],
        }}
        dates={dates}
        selectedDayIndex={7}
        setSelectedDayIndex={vi.fn()}
      />
    );

    const tabpanel = screen.getByRole("tabpanel");
    expect(tabpanel.id).toBe("analytics-charts-panel");

    const dictationTab = screen.getByRole("tab", { name: /Dictation/i });
    expect(dictationTab.getAttribute("tabindex")).toBe("0");
    fireEvent.keyDown(dictationTab, { key: "ArrowRight" });
    expect(setModeFilter).toHaveBeenCalledWith("Shadowing");

    // Clean title & Sentence case CTA
    expect(container.querySelectorAll("a button").length).toBe(0);
    expect(screen.getByText("Thời lượng và XP theo kỹ năng")).toBeTruthy();
    expect(screen.getByText("Luyện nghe chép chính tả")).toBeTruthy();
    const ctaLink = screen.getByRole("link", { name: /Nghe ngay/i });
    expect(ctaLink.getAttribute("href")).toBe("/study/listening-speaking?mode=dictation");
    expect(ctaLink.className).not.toContain("border");
    expect(ctaLink.className).not.toContain("bg-brand-tint");

    rerender(
      <SkillAnalyticsCard
        isLoading={false}
        modeFilter="Từ vựng"
        setModeFilter={setModeFilter}
        currentTheme={SKILL_THEMES["Từ vựng"]}
        activeSkillData={{
          minutes: [0, 15, 30, 0, 20, 10, 5, 12],
          xp: [0, 40, 80, 0, 50, 25, 10, 30],
        }}
        dates={dates}
        selectedDayIndex={7}
        setSelectedDayIndex={vi.fn()}
      />
    );
    expect(screen.getByText("Luyện từ vựng phản xạ")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Luyện ngay/i }).getAttribute("href")).toBe(
      "/study/practice"
    );
  });

  it("4. WaveformChartSkeleton mirrors Dashboard 5-step gridlines", () => {
    const { container } = render(
      <WaveformChartSkeleton
        title="Thời lượng luyện tập"
        themeColor="var(--color-primary-text)"
        unit="phút"
      />
    );
    expect(container.querySelectorAll("svg line").length).toBe(5);
    expect(screen.getByText("60m")).toBeTruthy();
    expect(screen.getByText("0m")).toBeTruthy();
  });

  it("5. HeatmapMatrixCard uses roving tabIndex (single Tab stop) and non-duplicated copy", () => {
    const weeks = Array.from({ length: 24 }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => ({
        dateStr: `Ngày ${d + 1} Thg ${Math.floor(w / 4) + 7}, 2026`,
        count: w === 23 && d === 6 ? 3 : 0,
        intensity: w === 23 && d === 6 ? 2 : 0,
      }))
    );
    const months = [
      { name: "Thg 7", startIndex: 0 },
      { name: "Thg 8", startIndex: 4 },
      { name: "Thg 9", startIndex: 8 },
      { name: "Thg 10", startIndex: 12 },
      { name: "Thg 11", startIndex: 16 },
      { name: "Thg 12", startIndex: 20 },
    ];

    const { container } = render(
      <HeatmapMatrixCard
        isLoading={false}
        totalActivities={3}
        monthList={months}
        heatmapWeeks={weeks}
      />
    );

    const focusableCells = container.querySelectorAll('[role="gridcell"][tabindex="0"]');
    const allCells = container.querySelectorAll('[role="gridcell"]');
    expect(allCells.length).toBe(168);
    expect(focusableCells.length).toBe(1);
    expect(screen.getByText("Chạm hoặc di chuột vào ô để xem từng ngày")).toBeTruthy();

    fireEvent.keyDown(focusableCells[0], { key: "ArrowRight" });
    const nextFocusable = container.querySelectorAll('[role="gridcell"][tabindex="0"]');
    expect(nextFocusable.length).toBe(1);
    expect(nextFocusable[0].getAttribute("data-heatmap-cell")).toBe("1-0");

    expect(screen.getByText("Ngày 1 Thg 7, 2026: 0 hoạt động hoàn thành")).toBeTruthy();
    expect(screen.getByText("Giữ nhịp mỗi ngày để lấp đầy lịch học")).toBeTruthy();
  });

  it("6. Analytics header tabs, unranked metrics bar, podium #1 badge, and calm empty leaderboard render cleanly", () => {
    const onChangeTab = vi.fn();
    render(
      <div>
        <AnalyticsWorkspaceHeader activeTab="ACTIVITIES" onChangeTab={onChangeTab} />
        <AnalyticsMetricsBar
          isLoading={false}
          longestStreak={0}
          savedWords={0}
          minutesStudied="0m"
          totalXp="0 XP"
          weeklyRank="--"
        />
        <PodiumTop3Card
          top1={{ id: "1", fullName: "Minh Vũ Developer", xp: 1200, level: 5 }}
          top2={{ id: "2", fullName: "Lan Anh Nguyễn", xp: 900, level: 4 }}
        />
        <LeaderboardListView
          processedLeaderboard={[{ id: "1", fullName: "Minh Vũ Developer", xp: 1200, level: 5 }]}
          visibleLeaderboardCount={8}
          totalCount={1}
          onLoadMore={vi.fn()}
        />
      </div>
    );

    expect(screen.getByRole("heading", { name: "Thống kê học tập" })).toBeTruthy();
    const activitiesTab = screen.getByRole("tab", { name: /Hoạt động của tôi/i });
    fireEvent.keyDown(activitiesTab, { key: "ArrowRight" });
    expect(onChangeTab).toHaveBeenCalledWith("LEADERBOARD");

    expect(screen.getByText("Chưa xếp hạng")).toBeTruthy();
    expect(screen.getByText("--")).toBeTruthy();
    expect(screen.getByText("Vốn từ đã lưu")).toBeTruthy();
    expect(screen.getByText("Tổng điểm XP")).toBeTruthy();
    expect(screen.getByText("#1")).toBeTruthy();
    expect(screen.queryByText("TOP 1")).toBeNull();
    expect(screen.getByText("Chưa có thêm học viên trong tuần này")).toBeTruthy();
  });
});
