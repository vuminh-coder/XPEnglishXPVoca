// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, renderHook } from "@testing-library/react";
import { HighDpiWaveformChart } from "@/features/analytics/components/shared/HighDpiWaveformChart";
import { WaveformChartSkeleton } from "@/features/analytics/components/shared/WaveformChartSkeleton";
import { SkillAnalyticsCard } from "@/features/analytics/components/activities/SkillAnalyticsCard";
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

  it("2. HighDpiWaveformChart renders Dashboard header, 5 quarter-step gridlines, accessible hitboxes, and toggle-back X-axis buttons", () => {
    const onSelectDayIndex = vi.fn();
    const dates = ["12/11", "17/11", "22/11", "27/11", "Hôm nay", "4/12", "7/12", "11/12"];
    const { container } = render(
      <HighDpiWaveformChart
        title="Thời lượng luyện tập"
        values={[10, 25, 0, 45, 30, 0, 0, 0]}
        chartType="MINUTES"
        themeColor="#0059bb"
        darkThemeColor="#38bdf8"
        gradientId="testMinutesGrad"
        unit="phút"
        dates={dates}
        selectedDayIndex={4}
        onSelectDayIndex={onSelectDayIndex}
      />
    );

    // 5 horizontal gridlines (matching Dashboard: 60m, 45m, 30m, 15m, 0m)
    ["60m", "45m", "30m", "15m", "0m"].forEach((tick) => {
      expect(screen.getAllByText(tick).length).toBeGreaterThanOrEqual(1);
    });
    expect(container.querySelectorAll("svg line").length).toBe(6); // 5 gridlines + 1 vertical guide line

    // Dashboard-style totals & peak readout
    expect(screen.getByText("110 phút")).toBeTruthy();
    expect(screen.getAllByText("45m").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("30 phút")).toBeTruthy();

    // Accessible SVG rect column hitboxes support keyboard activation
    const hitbox = screen.getByRole("button", { name: "27/11: 45 phút" });
    fireEvent.keyDown(hitbox, { key: "Enter" });
    expect(onSelectDayIndex).toHaveBeenCalledWith(3);

    // Clicking currently active Today (index 4) toggles to null (matching Dashboard behavior)
    const todayBtn = screen.getByRole("button", { name: "Hôm nay" });
    expect(todayBtn.className).toContain("font-mono");
    expect(todayBtn.className).toContain("rounded-t-lg");
    expect(todayBtn.className).toContain("border-amber-500");
    fireEvent.click(todayBtn);
    expect(onSelectDayIndex).toHaveBeenCalledWith(null);
  });

  it("3. SkillAnalyticsCard supports Dashboard ArrowRight/ArrowLeft tab focus navigation and context action strip", () => {
    const setModeFilter = vi.fn();
    const dates = ["12/11", "17/11", "22/11", "27/11", "Hôm nay", "4/12", "7/12", "11/12"];

    const { container, rerender } = render(
      <SkillAnalyticsCard
        isLoading={false}
        modeFilter="Dictation"
        setModeFilter={setModeFilter}
        currentTheme={SKILL_THEMES.Dictation}
        activeSkillData={{
          minutes: [0, 15, 30, 0, 20, 0, 0, 0],
          xp: [0, 40, 80, 0, 50, 0, 0, 0],
        }}
        dates={dates}
        selectedDayIndex={4}
        setSelectedDayIndex={vi.fn()}
      />
    );

    // Tabpanel & arrow keyboard parity with Dashboard
    const tabpanel = screen.getByRole("tabpanel");
    expect(tabpanel.id).toBe("analytics-charts-panel");

    const dictationTab = screen.getByRole("tab", { name: /Dictation/i });
    expect(dictationTab.getAttribute("tabindex")).toBe("0");
    fireEvent.keyDown(dictationTab, { key: "ArrowRight" });
    expect(setModeFilter).toHaveBeenCalledWith("Shadowing");

    // Dashboard-matched context action footer strip (zero <button> inside <a>, unboxed inline link CTA)
    expect(container.querySelectorAll("a button").length).toBe(0);
    expect(screen.getByText("Luyện Nghe Chép Chính Tả")).toBeTruthy();
    const ctaLink = screen.getByRole("link", { name: /Nghe ngay/i });
    expect(ctaLink.getAttribute("href")).toBe("/study/listening-speaking?mode=dictation");
    expect(ctaLink.className).not.toContain("border");
    expect(ctaLink.className).not.toContain("bg-brand-tint");
    expect(ctaLink.className).not.toContain("px-3");

    // Switching modeFilter updates context action strip
    rerender(
      <SkillAnalyticsCard
        isLoading={false}
        modeFilter="Từ vựng"
        setModeFilter={setModeFilter}
        currentTheme={SKILL_THEMES["Từ vựng"]}
        activeSkillData={{
          minutes: [0, 15, 30, 0, 20, 0, 0, 0],
          xp: [0, 40, 80, 0, 50, 0, 0, 0],
        }}
        dates={dates}
        selectedDayIndex={4}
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
        themeColor="#0059bb"
        unit="phút"
      />
    );
    expect(container.querySelectorAll("svg line").length).toBe(5);
    expect(screen.getByText("60m")).toBeTruthy();
    expect(screen.getByText("0m")).toBeTruthy();
  });
});
