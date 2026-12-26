// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";

const { mockPrisma, mockAuth } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
    },
    $queryRaw: vi.fn(),
  },
  mockAuth: {
    userId: "usr_analytics_prog" as string | null,
  },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T,>(fn: () => Promise<T>) => fn(),
  handlePrismaError: (err: unknown) => ({ error: String(err), status: 500 }),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

import { GET as getAnalytics } from "@/app/api/user/analytics/route";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { useAnalyticsCatalogStore } from "@/stores/analyticsCatalogStore";
import { topDown } from "@/shared/lib/topDown";
import AnalyticsLoading from "@/app/(dashboard)/analytics/loading";
import {
  AnalyticsMetricsSkeleton,
  AnalyticsHeatmapSkeleton,
  AnalyticsChartsSkeleton,
  AnalyticsLeaderboardSkeleton,
} from "@/features/analytics";
import { getLocalDateString } from "@/shared/utils/dateUtils";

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

describe("Analytics Top-to-Bottom Staged Skeleton & Database Loading", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("localStorage", createMemoryStorage());
    vi.stubGlobal("sessionStorage", createMemoryStorage());
    mockAuth.userId = "usr_analytics_prog";
    const todayStr = getLocalDateString(new Date());
    const baseKey = `analytics:usr_analytics_prog:${todayStr}`;
    memoryCache.del(baseKey);
    memoryCache.del(`${baseKey}:metrics`);
    memoryCache.del(`${baseKey}:heatmap`);
    memoryCache.del(`${baseKey}:charts`);
    useAnalyticsCatalogStore.getState().resetCatalog(null);
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("queries ONLY section-scoped DB fields in order (section=metrics -> section=heatmap -> section=charts)", async () => {
    const today = new Date();
    const todayStr = getLocalDateString(today);

    // 1. Metrics slice
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      totalXp: 820,
      minutesStudied: 140,
      currentStreak: 5,
      longestStreak: 12,
      dailySkillPractices: [{ minutes: 20, xpEarned: 60 }],
      _count: { vocabularies: 48 },
    });
    mockPrisma.$queryRaw.mockResolvedValueOnce([{ count: 1 }]);

    const metricsRes = await getAnalytics(
      new Request("http://localhost:3000/api/user/analytics?section=metrics")
    );
    const metricsJson = await metricsRes.json();
    expect(metricsRes.status).toBe(200);
    expect(metricsJson.data.stats.totalXp).toBe(820);
    expect(metricsJson.data.stats.wordsLearned).toBe(48);
    expect(metricsJson.data.stats.weeklyRank).toBe("#2");

    const metricsSelect = mockPrisma.profile.findUnique.mock.calls[0][0].select;
    expect(metricsSelect.totalXp).toBe(true);
    expect(metricsSelect._count).toBeDefined();
    expect(metricsSelect.examAttempts).toBeUndefined();
    expect(metricsSelect.listeningProgresses).toBeUndefined();

    // 2. Heatmap slice
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      dailySkillPractices: [{ skill: "dictation", date: todayStr, minutes: 20, xpEarned: 60 }],
      examAttempts: [],
      listeningProgresses: [],
    });

    const heatmapRes = await getAnalytics(
      new Request("http://localhost:3000/api/user/analytics?section=heatmap")
    );
    const heatmapJson = await heatmapRes.json();
    expect(heatmapRes.status).toBe(200);
    expect(heatmapJson.data.heatmap.weeks).toHaveLength(24);
    expect(heatmapJson.data.heatmap.totalActivities).toBeGreaterThanOrEqual(1);

    const heatmapSelect = mockPrisma.profile.findUnique.mock.calls[1][0].select;
    expect(heatmapSelect.examAttempts).toBeDefined();
    expect(heatmapSelect.listeningProgresses).toBeDefined();
    expect(heatmapSelect.totalXp).toBeUndefined();
    expect(heatmapSelect._count).toBeUndefined();

    // 3. Charts slice
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      dailySkillPractices: [{ skill: "dictation", date: todayStr, minutes: 25, xpEarned: 75 }],
    });

    const chartsRes = await getAnalytics(
      new Request("http://localhost:3000/api/user/analytics?section=charts")
    );
    const chartsJson = await chartsRes.json();
    expect(chartsRes.status).toBe(200);
    expect(chartsJson.data.series.dates).toHaveLength(7);
    expect(chartsJson.data.perSkill.dictation.minutes[6]).toBe(25);

    const chartsSelect = mockPrisma.profile.findUnique.mock.calls[2][0].select;
    expect(chartsSelect.dailySkillPractices).toBeDefined();
    expect(chartsSelect.examAttempts).toBeUndefined();
    expect(chartsSelect.listeningProgresses).toBeUndefined();
    expect(chartsSelect.totalXp).toBeUndefined();
  });

  it("streams store slices top-to-bottom via afterAbove and tolerates metrics failure", async () => {
    let resolveMetrics!: (val: Response) => void;
    let resolveHeatmap!: (val: Response) => void;
    let resolveCharts!: (val: Response) => void;
    const calledUrls: string[] = [];

    global.fetch = vi.fn((url: RequestInfo | URL) => {
      const str = String(url);
      calledUrls.push(str);
      if (str === "/api/user/analytics?section=metrics") {
        return new Promise<Response>((r) => {
          resolveMetrics = r;
        });
      }
      if (str === "/api/user/analytics?section=heatmap") {
        return new Promise<Response>((r) => {
          resolveHeatmap = r;
        });
      }
      if (str === "/api/user/analytics?section=charts") {
        return new Promise<Response>((r) => {
          resolveCharts = r;
        });
      }
      return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 404 }));
    });

    const promise = useAnalyticsCatalogStore
      .getState()
      .fetchAnalyticsData({ userId: "usr_analytics_prog" });

    expect(useAnalyticsCatalogStore.getState().isLoadingMetrics).toBe(true);
    expect(useAnalyticsCatalogStore.getState().isLoadingHeatmap).toBe(true);
    expect(useAnalyticsCatalogStore.getState().isLoadingCharts).toBe(true);
    expect(calledUrls).toEqual(["/api/user/analytics?section=metrics"]);

    // Resolve Stage 1 -> unlocks metrics, starts heatmap ONLY
    await act(async () => {
      resolveMetrics({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: {
            stats: {
              currentStreak: 3,
              longestStreak: 8,
              wordsLearned: 25,
              minutesStudied: 90,
              totalXp: 410,
              weeklyRank: "#4",
            },
          },
        }),
      } as unknown as Response);
      await Promise.resolve();
    });

    expect(useAnalyticsCatalogStore.getState().isLoadingMetrics).toBe(false);
    expect(useAnalyticsCatalogStore.getState().isLoadingHeatmap).toBe(true);
    expect(useAnalyticsCatalogStore.getState().isLoadingCharts).toBe(true);
    expect(calledUrls).toEqual([
      "/api/user/analytics?section=metrics",
      "/api/user/analytics?section=heatmap",
    ]);

    // Resolve Stage 2 -> unlocks heatmap, starts charts
    await act(async () => {
      resolveHeatmap({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: { heatmap: { weeks: [], totalActivities: 12 } },
        }),
      } as unknown as Response);
      await Promise.resolve();
    });

    expect(useAnalyticsCatalogStore.getState().isLoadingHeatmap).toBe(false);
    expect(useAnalyticsCatalogStore.getState().isLoadingCharts).toBe(true);
    expect(calledUrls).toEqual([
      "/api/user/analytics?section=metrics",
      "/api/user/analytics?section=heatmap",
      "/api/user/analytics?section=charts",
    ]);

    // Resolve Stage 3 -> unlocks charts
    await act(async () => {
      resolveCharts({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: {
            series: {
              dates: ["1", "2", "3", "4", "5", "6", "Hôm nay"],
              minutesSeries: [0, 0, 0, 0, 0, 0, 15],
              xpSeries: [0, 0, 0, 0, 0, 0, 40],
            },
            perSkill: {
              dictation: { minutes: [0, 0, 0, 0, 0, 0, 15], xp: [0, 0, 0, 0, 0, 0, 40] },
            },
          },
        }),
      } as unknown as Response);
    });

    await promise;
    expect(useAnalyticsCatalogStore.getState().isLoadingCharts).toBe(false);
    expect(useAnalyticsCatalogStore.getState().cache.stats?.weeklyRank).toBe("#4");
    expect(useAnalyticsCatalogStore.getState().cache.heatmap?.totalActivities).toBe(12);

    // Top-down gate verification when Metrics is delayed
    const gated = topDown([true, false, false]);
    expect([0, 1, 2].map(gated)).toEqual([false, false, false]);
  });

  it("still loads heatmap & charts via afterAbove when metrics section fails", async () => {
    const calledUrls: string[] = [];
    global.fetch = vi.fn(async (url: RequestInfo | URL) => {
      const str = String(url);
      calledUrls.push(str);
      if (str === "/api/user/analytics?section=metrics") {
        throw new Error("Simulated metrics crash");
      }
      if (str === "/api/user/analytics?section=heatmap") {
        return new Response(
          JSON.stringify({ success: true, data: { heatmap: { weeks: [], totalActivities: 7 } } }),
          { status: 200 }
        );
      }
      if (str === "/api/user/analytics?section=charts") {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              series: {
                dates: ["1", "2", "3", "4", "5", "6", "Hôm nay"],
                minutesSeries: [0, 0, 0, 0, 0, 0, 5],
                xpSeries: [0, 0, 0, 0, 0, 0, 20],
              },
              perSkill: { dictation: { minutes: [0, 0, 0, 0, 0, 0, 5], xp: [0, 0, 0, 0, 0, 0, 20] } },
            },
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ success: false }), { status: 404 });
    });

    await act(async () => {
      await useAnalyticsCatalogStore
        .getState()
        .fetchAnalyticsData({ forceRefresh: true, userId: "usr_analytics_prog" });
    });

    expect(calledUrls).toEqual([
      "/api/user/analytics?section=metrics",
      "/api/user/analytics?section=heatmap",
      "/api/user/analytics?section=charts",
    ]);
    expect(useAnalyticsCatalogStore.getState().cache.heatmap?.totalActivities).toBe(7);
    expect(useAnalyticsCatalogStore.getState().isLoadingCharts).toBe(false);
  });

  it("renders all named Analytics<Section>Skeletons and AnalyticsLoading with static borders and headers", () => {
    const { container } = render(
      <div>
        <AnalyticsMetricsSkeleton />
        <AnalyticsHeatmapSkeleton />
        <AnalyticsChartsSkeleton />
        <AnalyticsLeaderboardSkeleton />
      </div>
    );

    expect(screen.getByText("Chuỗi dài nhất")).toBeTruthy();
    expect(screen.getByText("Ma trận hoạt động học tập")).toBeTruthy();
    expect(screen.getByText("Thời lượng và XP theo kỹ năng")).toBeTruthy();
    expect(screen.getByText("Bảng xếp hạng thành tích XP")).toBeTruthy();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(4);

    const { container: loadingContainer } = render(<AnalyticsLoading />);
    expect(screen.getAllByRole("heading", { name: "Thống kê học tập" }).length).toBeGreaterThanOrEqual(1);
    expect(loadingContainer.querySelectorAll("svg[height='220']").length).toBe(2);
  });
});
