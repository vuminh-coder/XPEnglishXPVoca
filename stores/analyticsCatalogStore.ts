import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import {
  SkillMode,
  AnalyticsTabType,
  AnalyticsStats,
  LeaderboardUser,
} from "@/features/analytics/types";
import {
  ROLLING_30D_TODAY_INDEX,
  createZeroMilestoneSeries,
  getRolling30DayMilestoneDates,
} from "@/features/analytics/utils/months";
import { afterAbove } from "@/shared/lib/topDown";

export const ANALYTICS_CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes

export interface AnalyticsCatalogSession {
  activeTab: AnalyticsTabType;
  modeFilter: SkillMode;
  selectedDayIndex: number | null;
  visibleLeaderboardCount: number;
}

export const DEFAULT_ANALYTICS_SESSION: AnalyticsCatalogSession = {
  activeTab: "ACTIVITIES",
  modeFilter: "Dictation",
  selectedDayIndex: ROLLING_30D_TODAY_INDEX,
  visibleLeaderboardCount: 8,
};

export interface AnalyticsCacheData {
  ownerUserId: string | null;
  stats: AnalyticsStats | null;
  dates: string[];
  minutesValues: number[];
  xpValues: number[];
  perSkill: any;
  heatmap: { weeks: any[][]; totalActivities: number } | null;
  leaderboard: any[];
  currentUser: LeaderboardUser | null;
  timestamp: number;
  leaderboardTimestamp: number;
}

export const INITIAL_ANALYTICS_CACHE: AnalyticsCacheData = {
  ownerUserId: null,
  stats: null,
  dates: getRolling30DayMilestoneDates(),
  minutesValues: createZeroMilestoneSeries(),
  xpValues: createZeroMilestoneSeries(),
  perSkill: null,
  heatmap: null,
  leaderboard: [],
  currentUser: null,
  timestamp: 0,
  leaderboardTimestamp: 0,
};

export interface AnalyticsCatalogStoreState {
  session: AnalyticsCatalogSession;
  cache: AnalyticsCacheData;
  isLoadingAnalytics: boolean;
  isLoadingMetrics: boolean;
  isLoadingHeatmap: boolean;
  isLoadingCharts: boolean;
  isLoadingLeaderboard: boolean;
  analyticsError: string | null;
  leaderboardError: string | null;

  // Session Actions
  setSession: (session: Partial<AnalyticsCatalogSession>) => void;
  resetSession: () => void;
  resetCatalog: (nextOwnerUserId?: string | null) => void;

  // Cache Actions
  setCacheData: (data: Partial<AnalyticsCacheData>) => void;
  fetchAnalyticsData: (options?: { forceRefresh?: boolean; userId?: string | null }) => Promise<void>;
  fetchLeaderboardData: (options?: { forceRefresh?: boolean; userId?: string | null }) => Promise<void>;
}

function normalizeOwnerId(userId?: string | null): string {
  const clean = typeof userId === "string" ? userId.trim() : "";
  return clean || "local_user";
}

let catalogEpoch = 0;

export const useAnalyticsCatalogStore = create<AnalyticsCatalogStoreState>((set, get) => ({
  session: { ...DEFAULT_ANALYTICS_SESSION },
  cache: { ...INITIAL_ANALYTICS_CACHE },
  isLoadingAnalytics: false,
  isLoadingMetrics: false,
  isLoadingHeatmap: false,
  isLoadingCharts: false,
  isLoadingLeaderboard: false,
  analyticsError: null,
  leaderboardError: null,

  setSession: (session) =>
    set((state) => ({
      session: { ...state.session, ...session },
    })),

  resetSession: () =>
    set({
      session: { ...DEFAULT_ANALYTICS_SESSION },
    }),

  resetCatalog: (nextOwnerUserId = null) => {
    catalogEpoch += 1;
    set({
      session: { ...DEFAULT_ANALYTICS_SESSION },
      cache: {
        ...INITIAL_ANALYTICS_CACHE,
        dates: getRolling30DayMilestoneDates(),
        ownerUserId: nextOwnerUserId,
      },
      isLoadingAnalytics: false,
      isLoadingMetrics: false,
      isLoadingHeatmap: false,
      isLoadingCharts: false,
      isLoadingLeaderboard: false,
      analyticsError: null,
      leaderboardError: null,
    });
  },

  setCacheData: (data) =>
    set((state) => ({
      cache: { ...state.cache, ...data },
    })),

  fetchAnalyticsData: async (options = {}) => {
    const { forceRefresh = false, userId } = options;
    const targetOwnerId = normalizeOwnerId(userId);
    const currentCache = get().cache;

    if (
      currentCache.ownerUserId &&
      currentCache.ownerUserId !== targetOwnerId
    ) {
      catalogEpoch += 1;
      set({
        cache: {
          ...INITIAL_ANALYTICS_CACHE,
          dates: getRolling30DayMilestoneDates(),
          ownerUserId: targetOwnerId,
        },
        analyticsError: null,
      });
    }

    const requestEpoch = catalogEpoch;
    const isStaleRequest = () =>
      requestEpoch !== catalogEpoch ||
      (get().cache.ownerUserId !== null && get().cache.ownerUserId !== targetOwnerId);

    const { cache } = get();
    const isSameOwner = !cache.ownerUserId || cache.ownerUserId === targetOwnerId;
    const hasCache = isSameOwner && cache.stats !== null && cache.timestamp > 0;
    const isStale = Date.now() - cache.timestamp > ANALYTICS_CACHE_TTL_MS;

    // Cache hit: 0ms Instant Return
    if (hasCache && !isStale && !forceRefresh) {
      return;
    }

    // Background revalidation
    if (hasCache && isStale && !forceRefresh) {
      if (typeof window !== "undefined") {
        fetch("/api/user/analytics")
          .then(async (res) => {
            if (!res.ok) return null;
            return res.json();
          })
          .then((res) => {
            if (res?.success && res.data && !isStaleRequest()) {
              const { stats, series, perSkill, heatmap } = res.data;
              set((state) => {
                if (
                  requestEpoch !== catalogEpoch ||
                  (state.cache.ownerUserId && state.cache.ownerUserId !== targetOwnerId)
                ) {
                  return state;
                }
                return {
                  analyticsError: null,
                  cache: {
                    ...state.cache,
                    ownerUserId: targetOwnerId,
                    stats: stats || state.cache.stats,
                    dates: series?.dates && series.dates.length > 0 ? series.dates : state.cache.dates,
                    minutesValues: series?.minutesSeries || state.cache.minutesValues,
                    xpValues: series?.xpSeries || state.cache.xpValues,
                    perSkill: perSkill || state.cache.perSkill,
                    heatmap: heatmap || state.cache.heatmap,
                    timestamp: Date.now(),
                  },
                };
              });
            }
          })
          .catch((err) => {
            console.warn("[AnalyticsStore] Background revalidation:", err);
          });
      }
      return;
    }

    // Initial staged fetch / forced refresh (Top -> Bottom: metrics -> heatmap -> charts)
    try {
      if (!hasCache) {
        set({
          isLoadingAnalytics: true,
          isLoadingMetrics: true,
          isLoadingHeatmap: true,
          isLoadingCharts: true,
          analyticsError: null,
        });
      }
      if (typeof window !== "undefined") {
        let receivedFullPayload = false;

        const metricsPromise = (async () => {
          try {
            const res = await fetch("/api/user/analytics?section=metrics");
            const json = await res.json().catch(() => null);
            if (isStaleRequest()) return;

            if (res.ok && json?.success && json.data) {
              const { stats, series, perSkill, heatmap } = json.data;
              receivedFullPayload = Boolean(series && perSkill);
              set((state) => {
                if (
                  requestEpoch !== catalogEpoch ||
                  (state.cache.ownerUserId && state.cache.ownerUserId !== targetOwnerId)
                ) {
                  return state;
                }
                return {
                  analyticsError: null,
                  cache: {
                    ...state.cache,
                    ownerUserId: targetOwnerId,
                    stats: stats || state.cache.stats,
                    ...(series?.dates?.length ? { dates: series.dates } : {}),
                    ...(series?.minutesSeries ? { minutesValues: series.minutesSeries } : {}),
                    ...(series?.xpSeries ? { xpValues: series.xpSeries } : {}),
                    ...(perSkill ? { perSkill } : {}),
                    ...(heatmap ? { heatmap } : {}),
                    ...(receivedFullPayload ? { timestamp: Date.now() } : {}),
                  },
                };
              });
              return;
            }

            // Safe fallback ONLY when a legacy mock rejects ?section=metrics with 404/400 without data
            if (res?.status === 404) {
              const legacyRes = await fetch("/api/user/analytics");
              const legacyJson = await legacyRes.json().catch(() => null);
              if (isStaleRequest()) return;
              if (legacyRes.ok && legacyJson?.success && legacyJson.data) {
                const { stats, series, perSkill, heatmap } = legacyJson.data;
                receivedFullPayload = true;
                set((state) => {
                  if (
                    requestEpoch !== catalogEpoch ||
                    (state.cache.ownerUserId && state.cache.ownerUserId !== targetOwnerId)
                  ) {
                    return state;
                  }
                  return {
                    analyticsError: null,
                    cache: {
                      ...state.cache,
                      ownerUserId: targetOwnerId,
                      stats: stats || state.cache.stats,
                      dates: series?.dates?.length ? series.dates : state.cache.dates,
                      minutesValues: series?.minutesSeries || state.cache.minutesValues,
                      xpValues: series?.xpSeries || state.cache.xpValues,
                      perSkill: perSkill || state.cache.perSkill,
                      heatmap: heatmap || state.cache.heatmap,
                      timestamp: Date.now(),
                    },
                  };
                });
                return;
              }
            }

            if (!res.ok && !isStaleRequest()) {
              set({
                analyticsError:
                  (json && typeof json.error === "string" && json.error) ||
                  "Không thể tải dữ liệu thống kê lúc này.",
              });
            }
          } catch (err) {
            console.warn("[AnalyticsStore] Metrics stage fallback:", err);
            if (!isStaleRequest()) {
              set({ analyticsError: "Không thể kết nối máy chủ thống kê." });
            }
          } finally {
            if (requestEpoch === catalogEpoch) {
              set({ isLoadingMetrics: false });
            }
          }
        })();

        const heatmapPromise = afterAbove(metricsPromise, async () => {
          if (isStaleRequest() || receivedFullPayload) return;
          try {
            const res = await fetch("/api/user/analytics?section=heatmap");
            const json = await res.json().catch(() => null);
            if (isStaleRequest()) return;
            if (res.ok && json?.success && json.data?.heatmap) {
              const nextHeatmap = json.data.heatmap;
              set((state) => {
                if (
                  requestEpoch !== catalogEpoch ||
                  (state.cache.ownerUserId && state.cache.ownerUserId !== targetOwnerId)
                ) {
                  return state;
                }
                return {
                  cache: {
                    ...state.cache,
                    ownerUserId: targetOwnerId,
                    heatmap: nextHeatmap,
                  },
                };
              });
            }
          } catch (err) {
            console.warn("[AnalyticsStore] Heatmap stage fallback:", err);
          } finally {
            if (requestEpoch === catalogEpoch) {
              set({ isLoadingHeatmap: false });
            }
          }
        });

        const chartsPromise = afterAbove(heatmapPromise, async () => {
          if (isStaleRequest() || receivedFullPayload) return;
          try {
            const res = await fetch("/api/user/analytics?section=charts");
            const json = await res.json().catch(() => null);
            if (isStaleRequest()) return;
            if (res.ok && json?.success && json.data) {
              const { series, perSkill } = json.data;
              set((state) => {
                if (
                  requestEpoch !== catalogEpoch ||
                  (state.cache.ownerUserId && state.cache.ownerUserId !== targetOwnerId)
                ) {
                  return state;
                }
                return {
                  cache: {
                    ...state.cache,
                    ownerUserId: targetOwnerId,
                    dates: series?.dates?.length ? series.dates : state.cache.dates,
                    minutesValues: series?.minutesSeries || state.cache.minutesValues,
                    xpValues: series?.xpSeries || state.cache.xpValues,
                    perSkill: perSkill || state.cache.perSkill,
                    timestamp: Date.now(),
                  },
                };
              });
            }
          } catch (err) {
            console.warn("[AnalyticsStore] Charts stage fallback:", err);
          } finally {
            if (requestEpoch === catalogEpoch) {
              set({ isLoadingCharts: false });
            }
          }
        });

        await Promise.all([metricsPromise, heatmapPromise, chartsPromise]);
      }
    } finally {
      if (requestEpoch === catalogEpoch) {
        set({
          isLoadingAnalytics: false,
          isLoadingMetrics: false,
          isLoadingHeatmap: false,
          isLoadingCharts: false,
        });
      }
    }
  },

  fetchLeaderboardData: async (options = {}) => {
    const { forceRefresh = false, userId } = options;
    const targetOwnerId = normalizeOwnerId(userId);
    const currentCache = get().cache;

    if (
      currentCache.ownerUserId &&
      currentCache.ownerUserId !== targetOwnerId
    ) {
      catalogEpoch += 1;
      set({
        cache: {
          ...INITIAL_ANALYTICS_CACHE,
          dates: getRolling30DayMilestoneDates(),
          ownerUserId: targetOwnerId,
        },
        leaderboardError: null,
      });
    }

    const requestEpoch = catalogEpoch;
    const isStaleRequest = () =>
      requestEpoch !== catalogEpoch ||
      (get().cache.ownerUserId !== null && get().cache.ownerUserId !== targetOwnerId);

    const { cache } = get();
    const isSameOwner = !cache.ownerUserId || cache.ownerUserId === targetOwnerId;
    const hasCache = isSameOwner && cache.leaderboard.length > 0 && cache.leaderboardTimestamp > 0;
    const isStale = Date.now() - cache.leaderboardTimestamp > ANALYTICS_CACHE_TTL_MS;

    if (hasCache && !isStale && !forceRefresh) {
      return;
    }

    if (hasCache && isStale && !forceRefresh) {
      if (typeof window !== "undefined") {
        fetch("/api/leaderboard?period=week&limit=50")
          .then((res) => (res.ok ? res.json() : null))
          .then((res) => {
            if (res?.success && Array.isArray(res.data) && !isStaleRequest()) {
              set((state) => {
                if (
                  requestEpoch !== catalogEpoch ||
                  (state.cache.ownerUserId && state.cache.ownerUserId !== targetOwnerId)
                ) {
                  return state;
                }
                return {
                  leaderboardError: null,
                  cache: {
                    ...state.cache,
                    ownerUserId: targetOwnerId,
                    leaderboard: res.data,
                    currentUser: res.currentUser ?? null,
                    leaderboardTimestamp: Date.now(),
                  },
                };
              });
            }
          })
          .catch((err) => {
            console.warn("[AnalyticsStore] Leaderboard revalidate notice:", err);
          });
      }
      return;
    }

    try {
      if (!hasCache) {
        set({ isLoadingLeaderboard: true, leaderboardError: null });
      }
      if (typeof window !== "undefined") {
        const res = await fetch("/api/leaderboard?period=week&limit=50");
        const json = await res.json().catch(() => null);
        if (isStaleRequest()) return;
        if (res.ok && json?.success && Array.isArray(json.data)) {
          set((state) => {
            if (
              requestEpoch !== catalogEpoch ||
              (state.cache.ownerUserId && state.cache.ownerUserId !== targetOwnerId)
            ) {
              return state;
            }
            return {
              leaderboardError: null,
              cache: {
                ...state.cache,
                ownerUserId: targetOwnerId,
                leaderboard: json.data,
                currentUser: json.currentUser ?? null,
                leaderboardTimestamp: Date.now(),
              },
            };
          });
        } else if (!res.ok && !isStaleRequest()) {
          set({
            leaderboardError:
              (json && typeof json.error === "string" && json.error) ||
              "Không thể tải bảng xếp hạng lúc này.",
          });
        }
      }
    } catch (err) {
      console.warn("[AnalyticsStore] Leaderboard fetch fallback:", err);
      if (!isStaleRequest()) {
        set({ leaderboardError: "Không thể kết nối bảng xếp hạng." });
      }
    } finally {
      if (requestEpoch === catalogEpoch) {
        set({ isLoadingLeaderboard: false });
      }
    }
  },
}));

registerSessionStoreHooks("analyticsCatalogStore", {
  onPurgeSession: () => {
    useAnalyticsCatalogStore.getState().resetCatalog(null);
  },
  onAccountChanged: ({ nextUserId, isSameAccount }) => {
    if (!isSameAccount) {
      useAnalyticsCatalogStore.getState().resetCatalog(nextUserId);
    }
  },
});
