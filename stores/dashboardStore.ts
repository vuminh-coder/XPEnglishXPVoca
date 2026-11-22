import { create } from "zustand";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { SkillType } from "./skillChartStore";

export interface DashboardOverviewCache {
  todayStr?: string;
  checkin?: {
    isCheckedInToday: boolean;
    activeDaysInWeek: string[];
    currentStreak: number;
    longestStreak: number;
    totalXp: number;
    coins: number;
    wordsLearned: number;
    minutesStudied: number;
    todayStr?: string;
  };
  challenges?: any[];
  studyPlan?: {
    todayTask: string | null;
  };
  skillPractice?: any;
  updatedAt?: number;
}

export function isOverviewFreshForDate(
  overview: DashboardOverviewCache | null | undefined,
  todayStr: string = getLocalDateString()
): boolean {
  if (!overview) return false;
  const cachedDay = overview.todayStr || overview.checkin?.todayStr || overview.skillPractice?.todayDate;
  return cachedDay === todayStr;
}

export interface DashboardFiltersState {
  activeSkillTab: SkillType;
  selectedDayIndex: number | null;
  leaderboardTab: "week" | "month";
  leaderboardCriterion: "time" | "xp";
  showAnnouncement: boolean;
}

interface DashboardStoreState {
  overview: DashboardOverviewCache | null;
  leaderboardCache: Record<string, { data: any[]; updatedAt: number }>;
  filters: DashboardFiltersState;
  isFiltersHydrated: boolean;

  // Actions
  setOverview: (overview: DashboardOverviewCache) => void;
  setLeaderboardData: (key: string, data: any[]) => void;
  setFilter: (filterPartial: Partial<DashboardFiltersState>) => void;
  resetDashboardState: () => void;
}

const DEFAULT_DASHBOARD_FILTERS: DashboardFiltersState = {
  activeSkillTab: "dictation",
  selectedDayIndex: 4,
  leaderboardTab: "week",
  leaderboardCriterion: "time",
  showAnnouncement: true,
};

// ─── Frame 0 Fast Probe Helpers ───

export function getInitialDashboardOverviewProbe(userId?: string): {
  overview: DashboardOverviewCache | null;
  hasData: boolean;
} {
  const todayStr = getLocalDateString();

  // 1. RAM Store probe (evict immediately if stale from a previous calendar day)
  const ramOverview = useDashboardStore.getState().overview;
  if (
    ramOverview &&
    isOverviewFreshForDate(ramOverview, todayStr) &&
    (ramOverview.checkin || ramOverview.challenges?.length || ramOverview.studyPlan)
  ) {
    return { overview: ramOverview, hasData: true };
  } else if (ramOverview && !isOverviewFreshForDate(ramOverview, todayStr)) {
    useDashboardStore.setState({ overview: null });
  }

  // 2. Synchronous client localStorage probe (Frame-0 fallback, strictly same-day only)
  if (typeof window !== "undefined") {
    try {
      const cacheKey = `xp_voca_dashboard_overview_${userId || "guest"}`;
      const localStr = localStorage.getItem(cacheKey);
      if (localStr) {
        const parsed = JSON.parse(localStr);
        if (!isOverviewFreshForDate(parsed, todayStr)) {
          localStorage.removeItem(cacheKey);
          return { overview: null, hasData: false };
        }
        if (parsed && (parsed.checkin || parsed.challenges?.length || parsed.studyPlan)) {
          useDashboardStore.getState().setOverview(parsed);
          return { overview: parsed, hasData: true };
        }
      }
    } catch {}
  }

  return { overview: null, hasData: false };
}

export function getInitialDashboardFiltersProbe(): DashboardFiltersState {
  const isHydrated = useDashboardStore.getState().isFiltersHydrated;
  if (isHydrated) {
    return useDashboardStore.getState().filters;
  }

  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem("xp_dashboard_filters");
      if (saved) {
        const parsed = JSON.parse(saved);
        const filters = { ...DEFAULT_DASHBOARD_FILTERS, ...parsed };
        useDashboardStore.setState({ filters, isFiltersHydrated: true });
        return filters;
      }
    } catch {}
  }

  useDashboardStore.setState({ isFiltersHydrated: true });
  return useDashboardStore.getState().filters;
}

export function getInitialLeaderboardProbe(
  tab: "week" | "month",
  criterion: "time" | "xp"
): { data: any[]; hasData: boolean } {
  const lbKey = `${tab}_${criterion}`;
  const ramLb = useDashboardStore.getState().leaderboardCache[lbKey];
  if (ramLb && Array.isArray(ramLb.data) && ramLb.data.length > 0) {
    return { data: ramLb.data, hasData: true };
  }

  if (typeof window !== "undefined") {
    try {
      const sessionKey = `xp_voca_lb_${tab}_${criterion}`;
      const raw = sessionStorage.getItem(sessionKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          useDashboardStore.getState().setLeaderboardData(lbKey, parsed);
          return { data: parsed, hasData: true };
        }
      }
    } catch {}
  }

  return { data: [], hasData: false };
}

export const useDashboardStore = create<DashboardStoreState>((set) => ({
  overview: null,
  leaderboardCache: {},
  filters: DEFAULT_DASHBOARD_FILTERS,
  isFiltersHydrated: false,

  setOverview: (overview) =>
    set({
      overview: {
        ...overview,
        todayStr:
          overview.todayStr ||
          overview.checkin?.todayStr ||
          overview.skillPractice?.todayDate ||
          getLocalDateString(),
        updatedAt: Date.now(),
      },
    }),

  setLeaderboardData: (key, data) =>
    set((state) => ({
      leaderboardCache: {
        ...state.leaderboardCache,
        [key]: { data, updatedAt: Date.now() },
      },
    })),

  setFilter: (filterPartial) =>
    set((state) => {
      const updated = { ...state.filters, ...filterPartial };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("xp_dashboard_filters", JSON.stringify(updated));
        } catch {}
      }
      return { filters: updated, isFiltersHydrated: true };
    }),

  resetDashboardState: () =>
    set({
      overview: null,
      leaderboardCache: {},
      filters: DEFAULT_DASHBOARD_FILTERS,
      isFiltersHydrated: false,
    }),
}));
