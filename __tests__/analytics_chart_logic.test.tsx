// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  ROLLING_30D_BUCKET_RANGES,
  ROLLING_30D_MILESTONE_COUNT,
  ROLLING_30D_TODAY_INDEX,
  aggregateRolling30DayBuckets,
  alignSeriesToLength,
  clampChartSelectedDayIndex,
  createZeroMilestoneSeries,
  getRolling30DayMilestoneDates,
  getRolling30DayMilestoneIsoDates,
} from "@/features/analytics/utils/months";
import {
  buildSmoothChartPaths,
  computeChartTooltipLayout,
  CHART_BASELINE_Y,
  CHART_PAD_LEFT,
  CHART_PAD_RIGHT,
} from "@/features/analytics/utils/chartGeometry";
import { get30DaySkillAnalytics } from "@/stores/skillChartStore";
import {
  INITIAL_ANALYTICS_CACHE,
  DEFAULT_ANALYTICS_SESSION,
} from "@/stores/analyticsCatalogStore";
import { getShiftedAppDateString } from "@/shared/utils/dateUtils";
import { HighDpiWaveformChart } from "@/features/analytics/components/shared/HighDpiWaveformChart";
import { WaveformChartSkeleton } from "@/features/analytics/components/shared/WaveformChartSkeleton";
import { SkillAnalyticsCard } from "@/features/analytics/components/activities/SkillAnalyticsCard";
import { SKILL_THEMES } from "@/features/analytics/constants";

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe("Analytics 2 Charts — 7-Milestone Logic & UI Integrity Suite", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", MockResizeObserver);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("1. 7-Milestone Bucket Partitioning & Timezone Math", () => {
    it("partitions exact 30 days (-29..0) into 7 contiguous, non-overlapping buckets ending at Today (0..0)", () => {
      expect(ROLLING_30D_BUCKET_RANGES).toHaveLength(7);
      expect(ROLLING_30D_MILESTONE_COUNT).toBe(7);
      expect(ROLLING_30D_TODAY_INDEX).toBe(6);

      const coveredDays: number[] = [];
      let prevEnd: number | null = null;
      let prevDateOffset: number | null = null;

      for (const bucket of ROLLING_30D_BUCKET_RANGES) {
        expect(bucket.startOffset).toBeLessThanOrEqual(bucket.dateOffset);
        expect(bucket.dateOffset).toBeLessThanOrEqual(bucket.endOffset);
        expect(bucket.endOffset).toBeLessThanOrEqual(0);

        if (prevEnd !== null) {
          expect(bucket.startOffset).toBe(prevEnd + 1);
        }
        if (prevDateOffset !== null) {
          expect(bucket.dateOffset).toBeGreaterThan(prevDateOffset);
        }
        for (let d = bucket.startOffset; d <= bucket.endOffset; d++) {
          coveredDays.push(d);
        }
        prevEnd = bucket.endOffset;
        prevDateOffset = bucket.dateOffset;
      }

      // Contiguous 30 days from -29 to 0 with zero gaps/duplicates
      expect(coveredDays).toHaveLength(30);
      expect(coveredDays[0]).toBe(-29);
      expect(coveredDays[coveredDays.length - 1]).toBe(0);

      // Index 6 ("Hôm nay") isolates strictly today (offset 0..0)
      expect(ROLLING_30D_BUCKET_RANGES[6]).toEqual({
        startOffset: 0,
        endOffset: 0,
        dateOffset: 0,
      });
    });

    it("formats milestone labels & ISO dates consistently in Asia/Ho_Chi_Minh across leap/month boundaries and UTC late-night rollover", () => {
      // March 1, 2026 in UTC+7 crosses back into Feb 2026
      const marchFirstVn = new Date("2026-03-01T05:00:00Z"); // 12:00 +07:00
      const marchLabels = getRolling30DayMilestoneDates(marchFirstVn);
      const marchIso = getRolling30DayMilestoneIsoDates(marchFirstVn);
      expect(marchLabels).toEqual(["2/2", "7/2", "12/2", "17/2", "22/2", "27/2", "Hôm nay"]);
      expect(marchIso).toHaveLength(7);
      expect(marchIso[6]).toBe("2026-03-01");

      // UTC late night 18:30Z on Dec 9 is 01:30 Dec 10 in +07:00
      const lateUtc = new Date("2026-12-09T18:30:00Z");
      const labelsUtcRollover = getRolling30DayMilestoneDates(lateUtc);
      const isoUtcRollover = getRolling30DayMilestoneIsoDates(lateUtc);
      expect(isoUtcRollover[6]).toBe("2026-12-10");
      expect(labelsUtcRollover[5]).toBe("8/12");
      expect(labelsUtcRollover[6]).toBe("Hôm nay");
    });

    it("aggregates daily records into 7 buckets accurately and excludes out-of-window (< -29) & future (> 0) entries", () => {
      const refDate = new Date("2026-12-10T05:00:00Z");
      const dailyMap: Record<string, number> = {};
      for (let off = -35; off <= 5; off++) {
        dailyMap[getShiftedAppDateString(off, refDate)] = 10;
      }

      const aggregated = aggregateRolling30DayBuckets(dailyMap, refDate);
      // Span widths across 7 buckets: [5, 5, 5, 5, 5, 4, 1] -> *10
      expect(aggregated).toEqual([50, 50, 50, 50, 50, 40, 10]);
      expect(aggregated.reduce((a, b) => a + b, 0)).toBe(300);

      // Yesterday (-1) stays in bucket 5, never leaks into Today (bucket 6)
      const splitMap = {
        [getShiftedAppDateString(-1, refDate)]: 35,
        [getShiftedAppDateString(0, refDate)]: 12,
      };
      expect(aggregateRolling30DayBuckets(splitMap, refDate)).toEqual([0, 0, 0, 0, 0, 35, 12]);
    });

    it("sanitizes & aligns stale/corrupted series lengths and clamps selectedDayIndex safely", () => {
      expect(createZeroMilestoneSeries()).toEqual([0, 0, 0, 0, 0, 0, 0]);
      expect(
        alignSeriesToLength([10, -5, Number.NaN, 20, Number.POSITIVE_INFINITY, 30, 40, 999], 7)
      ).toEqual([10, 0, 0, 20, 0, 30, 40]);
      expect(alignSeriesToLength([5, 8], 7)).toEqual([5, 8, 0, 0, 0, 0, 0]);

      // Out-of-bounds persisted index 7 or -1 clamps cleanly back to today index 6
      expect(clampChartSelectedDayIndex(7, 7, 6)).toBe(6);
      expect(clampChartSelectedDayIndex(-1, 7, 6)).toBe(6);
      expect(clampChartSelectedDayIndex(null, 7, 6)).toBe(6);
      expect(clampChartSelectedDayIndex(3, 7, 6)).toBe(3);
    });
  });

  describe("2. Store Logic (skillChartStore & analyticsCatalogStore)", () => {
    it("computes 7-milestone local series in +07:00 parity at UTC rollover & isolates skill filters", () => {
      const refDate = new Date("2026-12-09T18:30:00Z"); // 2026-12-10 01:30 +07:00
      const todayIso = getShiftedAppDateString(0, refDate);
      const yesterdayIso = getShiftedAppDateString(-1, refDate);
      const outsideIso = getShiftedAppDateString(-30, refDate);
      const futureIso = getShiftedAppDateString(1, refDate);

      const storage = createMemoryStorage({
        [`xp_voca_daily_minutes_u_test_speaking`]: JSON.stringify({
          [todayIso]: 22,
          [yesterdayIso]: 18,
          [outsideIso]: 100,
          [futureIso]: 77,
          "bad-date": 50,
        }),
        [`xp_voca_daily_xp_u_test_speaking`]: JSON.stringify({
          [todayIso]: 65,
          [yesterdayIso]: 40,
          negative: -15,
        }),
      });

      const res = get30DaySkillAnalytics("u_test", "Nói", storage, refDate);
      expect(res.dates).toHaveLength(7);
      expect(res.todayIndex).toBe(6);
      expect(res.dates[6]).toBe("Hôm nay");
      expect(res.minutes).toEqual([0, 0, 0, 0, 0, 18, 22]);
      expect(res.xp).toEqual([0, 0, 0, 0, 0, 40, 65]);
    });

    it("recovers safely from corrupted JSON in localStorage without throwing", () => {
      const storage = createMemoryStorage({
        xp_voca_daily_minutes_guest_dictation: "{not-valid-json",
        xp_voca_daily_xp_guest_dictation: "[1,2,3]",
      });
      const res = get30DaySkillAnalytics(undefined, "Dictation", storage, new Date("2026-12-10T05:00:00Z"));
      expect(res.dates).toHaveLength(7);
      expect(res.minutes).toEqual([0, 0, 0, 0, 0, 0, 0]);
      expect(res.xp).toEqual([0, 0, 0, 0, 0, 0, 0]);
    });

    it("initializes analyticsCatalogStore cache and session defaults to 7 milestones", () => {
      expect(DEFAULT_ANALYTICS_SESSION.selectedDayIndex).toBe(6);
      expect(INITIAL_ANALYTICS_CACHE.dates).toHaveLength(7);
      expect(INITIAL_ANALYTICS_CACHE.dates[6]).toBe("Hôm nay");
      expect(INITIAL_ANALYTICS_CACHE.minutesValues).toHaveLength(7);
      expect(INITIAL_ANALYTICS_CACHE.xpValues).toHaveLength(7);
    });
  });

  describe("3. Chart Geometry & Tooltip Boundary Logic", () => {
    it("generates finite Bezier curves for empty, single, and 7-point sets and clamps tooltips at left/right/top edges", () => {
      const empty = buildSmoothChartPaths([], CHART_BASELINE_Y, CHART_PAD_LEFT, 464);
      expect(empty.pathD).toBe(`M ${CHART_PAD_LEFT},204 L 464,204`);

      const single = buildSmoothChartPaths([{ x: 260, y: 120 }], CHART_BASELINE_Y, CHART_PAD_LEFT, 464);
      expect(single.pathD).not.toContain("NaN");
      expect(single.areaD).toContain(`L 464,204 L ${CHART_PAD_LEFT},204 Z`);

      // Leftmost column clamping
      const leftTooltip = computeChartTooltipLayout({
        x: 60,
        y: 40,
        label: "1,250 phút",
        padLeft: CHART_PAD_LEFT,
        padRight: CHART_PAD_RIGHT,
        svgW: 480,
      });
      expect(leftTooltip.badgeX).toBeGreaterThanOrEqual(CHART_PAD_LEFT + 2);
      expect(leftTooltip.badgeY).toBeGreaterThanOrEqual(2);

      // Rightmost column clamping
      const rightTooltip = computeChartTooltipLayout({
        x: 458,
        y: 40,
        label: "1,250 XP",
        padLeft: CHART_PAD_LEFT,
        padRight: CHART_PAD_RIGHT,
        svgW: 480,
      });
      expect(rightTooltip.badgeX + rightTooltip.badgeW).toBeLessThanOrEqual(480 - CHART_PAD_RIGHT - 2);
      expect(rightTooltip.badgeY).toBeGreaterThanOrEqual(2);
    });
  });

  describe("4. HighDpiWaveformChart, WaveformChartSkeleton & Dual-Chart SkillAnalyticsCard Behavior", () => {
    const sevenDates = ["13/11", "18/11", "23/11", "28/11", "3/12", "8/12", "Hôm nay"];

    it("dynamically scales Y-axis ceiling in multiples of 20 above defaultMax (60m / 40 XP)", () => {
      const { rerender } = render(
        <HighDpiWaveformChart
          title="Thời lượng luyện tập"
          values={[0, 10, 75, 20, 0, 5, 15]}
          chartType="MINUTES"
          themeColor="var(--color-primary-text)"
          gradientId="scaleMinGrad"
          unit="phút"
          dates={sevenDates}
          selectedDayIndex={6}
          onSelectDayIndex={vi.fn()}
        />
      );
      ["80m", "60m", "40m", "20m", "0m"].forEach((tick) => {
        expect(screen.getAllByText(tick).length).toBeGreaterThanOrEqual(1);
      });

      rerender(
        <HighDpiWaveformChart
          title="Điểm XP tích lũy"
          values={[0, 15, 55, 10, 0, 5, 25]}
          chartType="XP"
          themeColor="var(--color-success-text)"
          gradientId="scaleXpGrad"
          unit="XP"
          dates={sevenDates}
          selectedDayIndex={6}
          onSelectDayIndex={vi.fn()}
        />
      );
      ["60", "45", "30", "15", "0"].forEach((tick) => {
        expect(screen.getAllByText(tick).length).toBeGreaterThanOrEqual(1);
      });
    });

    it("sanitizes stale 8-element or negative/NaN series cleanly without NaN paths or extra columns", () => {
      const { container } = render(
        <HighDpiWaveformChart
          title="Thời lượng luyện tập"
          values={[10, -20, Number.NaN, 30, 0, 5, 15, 999]}
          chartType="MINUTES"
          themeColor="var(--color-primary-text)"
          gradientId="sanitizeGrad"
          unit="phút"
          dates={sevenDates}
          selectedDayIndex={7} // stale out-of-range index from 8-point era
          onSelectDayIndex={vi.fn()}
        />
      );

      // Should truncate 8th item (999) & drop negative (-20) / NaN -> total = 60, peak = 30
      expect(screen.getByText("60 phút")).toBeTruthy();
      expect(screen.getAllByText("30m").length).toBeGreaterThanOrEqual(2);
      // Should clamp index 7 -> today index 6 (15 phút)
      expect(screen.getByText("15 phút")).toBeTruthy();

      const grid = container.querySelector(".grid-cols-7");
      expect(grid?.querySelectorAll("button").length).toBe(7);
      expect(container.querySelectorAll("svg rect").length).toBe(7);

      const paths = Array.from(container.querySelectorAll("svg path"));
      paths.forEach((p) => {
        expect(p.getAttribute("d")).not.toContain("NaN");
      });
    });

    it("supports full keyboard navigation (Home, End, ArrowLeft, ArrowRight) across 7 milestones", () => {
      const onSelectDayIndex = vi.fn();
      render(
        <HighDpiWaveformChart
          title="Điểm XP tích lũy"
          values={[10, 20, 30, 40, 50, 60, 70]}
          chartType="XP"
          themeColor="var(--color-success-text)"
          gradientId="kbdXpGrad"
          unit="XP"
          dates={sevenDates}
          selectedDayIndex={3}
          onSelectDayIndex={onSelectDayIndex}
        />
      );

      const activeBtn = screen.getByRole("button", { name: "Ngày 28/11" });
      expect(activeBtn.getAttribute("aria-pressed")).toBe("true");

      fireEvent.keyDown(activeBtn, { key: "Home" });
      expect(onSelectDayIndex).toHaveBeenLastCalledWith(0);

      fireEvent.keyDown(activeBtn, { key: "End" });
      expect(onSelectDayIndex).toHaveBeenLastCalledWith(6);

      fireEvent.keyDown(screen.getByRole("button", { name: "Ngày 13/11" }), { key: "ArrowLeft" });
      expect(onSelectDayIndex).toHaveBeenLastCalledWith(0); // Clamped at lower bound

      fireEvent.keyDown(screen.getByRole("button", { name: "Hôm nay" }), { key: "ArrowRight" });
      expect(onSelectDayIndex).toHaveBeenLastCalledWith(6); // Clamped at upper bound
    });

    it("renders both SkillAnalyticsCard charts with 7 milestones and 1:1 skeleton grids", () => {
      const setModeFilter = vi.fn();
      const setSelectedDayIndex = vi.fn();
      const { container, rerender } = render(
        <SkillAnalyticsCard
          isLoading={false}
          modeFilter="Dictation"
          setModeFilter={setModeFilter}
          currentTheme={SKILL_THEMES.Dictation}
          activeSkillData={{
            minutes: [5, 10, 15, 20, 25, 30, 35],
            xp: [15, 30, 45, 60, 75, 90, 105],
          }}
          dates={sevenDates}
          selectedDayIndex={6}
          setSelectedDayIndex={setSelectedDayIndex}
        />
      );

      const grids = container.querySelectorAll(".grid-cols-7");
      expect(grids.length).toBe(2);
      grids.forEach((grid) => {
        expect(grid.querySelectorAll("button").length).toBe(7);
      });
      expect(screen.getByText("140 phút")).toBeTruthy();
      expect(screen.getByText("420 XP")).toBeTruthy();

      // Switch to loading state -> both skeletons also use grid-cols-7 with 7 columns
      rerender(
        <SkillAnalyticsCard
          isLoading={true}
          modeFilter="Dictation"
          setModeFilter={setModeFilter}
          currentTheme={SKILL_THEMES.Dictation}
          activeSkillData={{
            minutes: createZeroMilestoneSeries(7),
            xp: createZeroMilestoneSeries(7),
          }}
          dates={sevenDates}
          selectedDayIndex={6}
          setSelectedDayIndex={setSelectedDayIndex}
        />
      );
      const skeletonGrids = container.querySelectorAll(".grid-cols-7");
      expect(skeletonGrids.length).toBe(2);
      skeletonGrids.forEach((sg) => {
        expect(sg.children.length).toBe(7);
      });

      // Standalone skeleton default uses 7 milestones
      const { container: skelContainer } = render(
        <WaveformChartSkeleton
          title="Điểm XP tích lũy"
          themeColor="var(--color-success-text)"
          unit="XP"
        />
      );
      expect(skelContainer.querySelectorAll(".grid-cols-7 > div").length).toBe(7);
    });
  });
});
