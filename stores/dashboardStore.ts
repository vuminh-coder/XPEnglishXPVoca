import { create } from "zustand";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { SkillType } from "./skillChartStore";

export interface DashboardOverviewCache {
  todayStr?: string;
  checkin?: {
    isCheckedInToday: boolean;
    activeDaysInWeek: string[];
    checkedInDaysInWeek?: string[];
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
  selectedDayDate: string;
  selectedDayContextDate: string;
  leaderboardTab: "week" | "month";
  leaderboardCriterion: "time" | "xp";
  showAnnouncement: boolean;
}

function getDefaultDashboardFilters(todayStr: string = getLocalDateString()): DashboardFiltersState {
  return {
    activeSkillTab: "dictation",
    selectedDayDate: todayStr,
    selectedDayContextDate: todayStr,
    leaderboardTab: "week",
    leaderboardCriterion: "time",
    showAnnouncement: true,
  };
}

export function resolvePersistedSelectedDayDate(
  savedSelectedDayDate: unknown,
  savedContextDate: unknown,
  todayStr: string = getLocalDateString()
): { selectedDayDate: string; selectedDayContextDate: string; wasReset: boolean } {
  const isValidIso = (val: unknown): val is string =>
    typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val);

  if (
    !isValidIso(savedSelectedDayDate) ||
    !isValidIso(savedContextDate) ||
    savedContextDate !== todayStr ||
    savedSelectedDayDate > todayStr
  ) {
    return {
      selectedDayDate: todayStr,
      selectedDayContextDate: todayStr,
      wasReset: true,
    };
  }

  return {
    selectedDayDate: savedSelectedDayDate,
    selectedDayContextDate: todayStr,
    wasReset: false,
  };
}

const DEFAULT_DASHBOARD_FILTERS: DashboardFiltersState = getDefaultDashboardFilters();

interface DashboardStoreState {
  overview: DashboardOverviewCache | null;
  leaderboardCache: Record<
    string,
    { data: any[]; currentUser?: any | null; updatedAt: number }
  >;
  filters: DashboardFiltersState;
  isFiltersHydrated: boolean;

  // Actions
  setOverview: (overview: DashboardOverviewCache) => void;
  setLeaderboardData: (
    key: string,
    data: any[],
    currentUser?: any | null
  ) => void;
  setFilter: (filterPartial: Partial<DashboardFiltersState>) => void;
  resetDashboardState: () => void;
}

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

export function getInitialDashboardFiltersProbe(
  todayStr: string = getLocalDateString()
): DashboardFiltersState {
  const state = useDashboardStore.getState();
  if (state.isFiltersHydrated) {
    const { selectedDayDate, selectedDayContextDate, wasReset } =
      resolvePersistedSelectedDayDate(
        state.filters.selectedDayDate,
        state.filters.selectedDayContextDate,
        todayStr
      );
    if (wasReset) {
      const resetFilters: DashboardFiltersState = {
        ...state.filters,
        selectedDayDate,
        selectedDayContextDate,
      };
      useDashboardStore.getState().setFilter(resetFilters);
      return resetFilters;
    }
    return state.filters;
  }

  const defaults = getDefaultDashboardFilters(todayStr);

  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem("xp_dashboard_filters");
      if (saved) {
        const parsed = JSON.parse(saved);
        const resolved = resolvePersistedSelectedDayDate(
          parsed?.selectedDayDate,
          parsed?.selectedDayContextDate,
          todayStr
        );
        const filters: DashboardFiltersState = {
          activeSkillTab: parsed?.activeSkillTab || defaults.activeSkillTab,
          leaderboardTab: parsed?.leaderboardTab || defaults.leaderboardTab,
          leaderboardCriterion:
            parsed?.leaderboardCriterion || defaults.leaderboardCriterion,
          showAnnouncement:
            typeof parsed?.showAnnouncement === "boolean"
              ? parsed.showAnnouncement
              : defaults.showAnnouncement,
          selectedDayDate: resolved.selectedDayDate,
          selectedDayContextDate: resolved.selectedDayContextDate,
        };
        if (resolved.wasReset || "selectedDayIndex" in (parsed || {})) {
          try {
            localStorage.setItem("xp_dashboard_filters", JSON.stringify(filters));
          } catch {}
        }
        useDashboardStore.setState({ filters, isFiltersHydrated: true });
        return filters;
      }
    } catch {}
  }

  useDashboardStore.setState({ filters: defaults, isFiltersHydrated: true });
  return defaults;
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

  setLeaderboardData: (key, data, currentUser = null) =>
    set((state) => ({
      leaderboardCache: {
        ...state.leaderboardCache,
        [key]: { data, currentUser, updatedAt: Date.now() },
      },
    })),

  setFilter: (filterPartial) =>
    set((state) => {
      const todayStr = getLocalDateString();
      const nextRaw: DashboardFiltersState = {
        ...state.filters,
        ...filterPartial,
      };
      if (filterPartial.selectedDayDate !== undefined) {
        const isValid = /^\d{4}-\d{2}-\d{2}$/.test(filterPartial.selectedDayDate);
        nextRaw.selectedDayDate =
          !isValid || filterPartial.selectedDayDate > todayStr
            ? todayStr
            : filterPartial.selectedDayDate;
        nextRaw.selectedDayContextDate = todayStr;
      }
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("xp_dashboard_filters", JSON.stringify(nextRaw));
        } catch {}
      }
      return { filters: nextRaw, isFiltersHydrated: true };
    }),

  resetDashboardState: () =>
    set({
      overview: null,
      leaderboardCache: {},
      filters: getDefaultDashboardFilters(),
      isFiltersHydrated: false,
    }),
}));
