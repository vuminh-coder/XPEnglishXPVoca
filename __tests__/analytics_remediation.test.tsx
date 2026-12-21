// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, renderHook } from "@testing-library/react";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/settings",
}));

vi.mock("@/shared/components/layout/AppTopHeader", () => ({
  AppTopHeader: () => <div data-testid="app-top-header" />,
}));

vi.mock("@/shared/components/feedback/PageEntranceAnimation", () => ({
  PageEntranceWrapper: ({ children, ...props }: any) => <div {...props}>{children}</div>,
}));

vi.mock("@/shared/components/feedback/ThemeSelector", () => ({
  ThemeVisualCardsGrid: () => <div data-testid="theme-visual-cards-grid" />,
}));

vi.mock("@/shared/components/ui/TTSSettingsModal", () => ({
  TTSSettingsInlinePanel: () => <div data-testid="tts-settings-panel" />,
}));

vi.mock("@/features/profile/components/shared/ProfileWorkspaceHeader", () => ({
  ProfileWorkspaceHeader: () => <div data-testid="profile-workspace-header" />,
}));

vi.mock("@/features/profile/components/ProfileSkeletons", () => ({
  SettingsPageSkeleton: () => <div data-testid="settings-page-skeleton" />,
}));

import { useUserStore } from "@/stores/userStore";
import {
  useAnalyticsCatalogStore,
  INITIAL_ANALYTICS_CACHE,
} from "@/stores/analyticsCatalogStore";
import {
  buildMonSunHeatmapMatrix,
  getRollingMonthList,
  getVietnamDayOfWeekMon0,
} from "@/features/analytics/utils/months";
import { formatGuestLeaderboardDisplayName } from "@/shared/utils/canonicalSkill";
import { HeatmapMatrixCard } from "@/features/analytics/components/activities/HeatmapMatrixCard";
import { LeaderboardListView } from "@/features/analytics/components/leaderboard/LeaderboardListView";
import { ProfileQuickLinks } from "@/features/profile/components/shortcuts/ProfileQuickLinks";
import { SKILL_SUB_ACTIONS } from "@/features/analytics/constants";
import { useAnalyticsManager } from "@/features/analytics/hooks/useAnalyticsManager";
import SettingsPage from "@/app/(dashboard)/settings/page";
import type { User } from "@/shared/types";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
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
      store.set(key, String(value));
    },
  };
}

function makeMockUser(overrides: Partial<User> & { id: string }): User {
  return {
    email: `${overrides.id}@xpenglish.test`,
    fullName: "Học viên XP",
    username: overrides.id,
    avatarEmoji: "🦊",
    bio: "",
    wordsToReview: 0,
    totalXp: 100,
    level: 1,
    title: "Tân Binh",
    currentStreak: 0,
    longestStreak: 0,
    minutesStudied: 0,
    wordsLearned: 0,
    coins: 50,
    ...overrides,
  };
}

describe("Analytics Remediation Suite (PRIV-LB-01, DS-01..DS-07)", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    const memoryStorage = createMemoryStorage();
    Object.defineProperty(globalThis, "localStorage", {
      value: memoryStorage,
      configurable: true,
      writable: true,
    });
    if (typeof window !== "undefined") {
      Object.defineProperty(window, "localStorage", {
        value: memoryStorage,
        configurable: true,
        writable: true,
      });
    }
    useAnalyticsCatalogStore.getState().resetCatalog(null);
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: true,
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  describe("1. DS-01: Cache Isolation on Account Switch & Logout", () => {
    it("resets analyticsCatalogStore cache synchronously when switching accounts via setUserPayload", () => {
      useUserStore.setState({
        user: makeMockUser({
          id: "user_a",
          fullName: "Học viên A",
          totalXp: 1200,
          level: 5,
          title: "Tinh Anh",
          currentStreak: 4,
          longestStreak: 10,
          minutesStudied: 90,
          wordsLearned: 40,
          coins: 100,
        }),
        isAuthenticated: true,
      });

      useAnalyticsCatalogStore.setState((state) => ({
        ...state,
        cache: {
          ...INITIAL_ANALYTICS_CACHE,
          ownerUserId: "user_a",
          stats: {
            currentStreak: 4,
            longestStreak: 10,
            minutesStudied: 90,
            totalXp: 1200,
            weeklyRank: "#2",
          },
          leaderboard: [{ id: "user_a", fullName: "Học viên A", xp: 1200, rank: 2 }],
          currentUser: { id: "user_a", fullName: "Học viên A", xp: 1200, rank: 2 },
          timestamp: Date.now(),
          leaderboardTimestamp: Date.now(),
        },
      }));

      useUserStore.getState().setUserPayload(
        makeMockUser({
          id: "user_b",
          fullName: "Học viên B",
          totalXp: 100,
          level: 1,
          title: "Tân Binh",
          minutesStudied: 5,
          wordsLearned: 2,
        })
      );

      const { cache } = useAnalyticsCatalogStore.getState();
      expect(cache.ownerUserId).toBe("user_b");
      expect(cache.stats).toBeNull();
      expect(cache.leaderboard).toEqual([]);
      expect(cache.currentUser).toBeNull();
      expect(cache.timestamp).toBe(0);
    });

    it("ignores stale in-flight fetchAnalyticsData responses after account changes", async () => {
      let resolveFetch!: (value: Response) => void;
      global.fetch = vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveFetch = resolve;
          })
      );

      const fetchPromise = useAnalyticsCatalogStore
        .getState()
        .fetchAnalyticsData({ forceRefresh: true, userId: "user_old" });

      // Simulate user switching account while request for user_old is still in flight
      useAnalyticsCatalogStore.getState().resetCatalog("user_new");

      resolveFetch({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: {
            stats: {
              currentStreak: 9,
              longestStreak: 9,
              minutesStudied: 300,
              totalXp: 9999,
              weeklyRank: "#1",
            },
            series: {
              dates: ["1/12", "2/12", "3/12", "4/12", "5/12", "6/12", "Hôm nay"],
              minutesSeries: [10, 10, 10, 10, 10, 10, 10],
              xpSeries: [20, 20, 20, 20, 20, 20, 20],
            },
            perSkill: {},
            heatmap: null,
          },
        }),
      } as unknown as Response);

      await fetchPromise;

      const { cache } = useAnalyticsCatalogStore.getState();
      expect(cache.ownerUserId).toBe("user_new");
      expect(cache.stats).toBeNull();
    });

    it("clears xp_voca_daily_*, xp_voca_skill_minutes_*, xp_voca_user_*, xp_voca_avatar_*, and xp_voca_subscription_* keys on logout", async () => {
      const uid = "user_logout_clean";
      localStorage.setItem(`xp_voca_user_${uid}`, JSON.stringify({ id: uid }));
      localStorage.setItem(`xp_voca_avatar_${uid}`, "data:image/png;base64,AAA");
      localStorage.setItem(`xp_voca_subscription_${uid}`, JSON.stringify({ isPremium: true }));
      localStorage.setItem(`xp_voca_daily_minutes_${uid}`, JSON.stringify({ "2026-12-09": 25 }));
      localStorage.setItem(`xp_voca_daily_xp_${uid}_Viết`, JSON.stringify({ "2026-12-09": 40 }));
      localStorage.setItem(`xp_voca_daily_xp_${uid}_Nói`, JSON.stringify({ "2026-12-09": 30 }));
      localStorage.setItem(`xp_voca_skill_minutes_${uid}_dictation`, JSON.stringify({ "2026-12-09": 15 }));

      useUserStore.setState({
        user: makeMockUser({
          id: uid,
          fullName: "Learner Logout",
          username: "logout_u",
          totalXp: 200,
          level: 2,
          title: "Chiến Binh",
          currentStreak: 1,
          longestStreak: 1,
          minutesStudied: 20,
          wordsLearned: 5,
          coins: 10,
        }),
        isAuthenticated: true,
      });

      global.fetch = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
      const origLocation = window.location;
      Object.defineProperty(window, "location", {
        configurable: true,
        value: { ...origLocation, href: "http://localhost/analytics" },
      });

      try {
        await useUserStore.getState().logout();
      } finally {
        Object.defineProperty(window, "location", {
          configurable: true,
          value: origLocation,
        });
      }

      expect(localStorage.getItem(`xp_voca_user_${uid}`)).toBeNull();
      expect(localStorage.getItem(`xp_voca_avatar_${uid}`)).toBeNull();
      expect(localStorage.getItem(`xp_voca_subscription_${uid}`)).toBeNull();
      expect(localStorage.getItem(`xp_voca_daily_minutes_${uid}`)).toBeNull();
      expect(localStorage.getItem(`xp_voca_daily_xp_${uid}_Viết`)).toBeNull();
      expect(localStorage.getItem(`xp_voca_daily_xp_${uid}_Nói`)).toBeNull();
      expect(localStorage.getItem(`xp_voca_skill_minutes_${uid}_dictation`)).toBeNull();
      expect(useAnalyticsCatalogStore.getState().cache.ownerUserId).toBeNull();
    });
  });

  describe("2. DS-04: Authoritative DB Precedence in useAnalyticsManager", () => {
    it("prefers server DB series over inflated localStorage for authenticated users", () => {
      const uid = "auth_db_priority_user";
      localStorage.setItem(
        `xp_voca_daily_minutes_${uid}_dictation`,
        JSON.stringify({ "2026-12-09": 999 })
      );

      useUserStore.setState({
        user: makeMockUser({
          id: uid,
          fullName: "Signed User",
          username: "signed_u",
          totalXp: 500,
          level: 3,
          title: "Tinh Anh",
          currentStreak: 2,
          longestStreak: 4,
          minutesStudied: 12,
          wordsLearned: 8,
          coins: 20,
        }),
        isAuthenticated: true,
      });

      useAnalyticsCatalogStore.setState((state) => ({
        ...state,
        cache: {
          ...INITIAL_ANALYTICS_CACHE,
          ownerUserId: uid,
          stats: {
            currentStreak: 2,
            longestStreak: 4,
            minutesStudied: 12,
            totalXp: 500,
            weeklyRank: "#4",
          },
          dates: ["12/11", "17/11", "22/11", "27/11", "2/12", "7/12", "Hôm nay"],
          minutesValues: [0, 0, 0, 0, 0, 0, 12],
          xpValues: [0, 0, 0, 0, 0, 0, 35],
          perSkill: {
            dictation: {
              minutes: [0, 0, 0, 0, 0, 0, 12],
              xp: [0, 0, 0, 0, 0, 0, 35],
            },
          },
          timestamp: Date.now(),
        },
      }));

      global.fetch = vi.fn(async () => new Response(null, { status: 404 }));

      const { result } = renderHook(() => useAnalyticsManager());
      expect(result.current.activeSkillData.minutes[6]).toBe(12);
      expect(result.current.activeSkillData.minutes[6]).not.toBe(999);
    });
  });

  describe("3. DS-05: Mon-Sun Heatmap Alignment & Future Cell Handling", () => {
    it("aligns row 0 strictly to Monday across Monday, Wednesday, and Sunday reference dates", () => {
      const refs = [
        new Date("2026-12-07T08:00:00Z"), // Monday +07:00
        new Date("2026-12-09T08:00:00Z"), // Wednesday +07:00
        new Date("2026-12-06T08:00:00Z"), // Sunday +07:00
      ];

      for (const refDate of refs) {
        const { weeks } = buildMonSunHeatmapMatrix({}, refDate, 24);
        expect(weeks).toHaveLength(24);
        for (const week of weeks) {
          expect(week).toHaveLength(7);
          const monIso = week[0].isoDate;
          const sunIso = week[6].isoDate;
          expect(getVietnamDayOfWeekMon0(new Date(`${monIso}T12:00:00+07:00`))).toBe(0);
          expect(getVietnamDayOfWeekMon0(new Date(`${sunIso}T12:00:00+07:00`))).toBe(6);
        }
      }

      // On Wednesday 2026-12-09 (day index 2), Thu..Sun (indices 3..6) in the last week must be future placeholders
      const wedMatrix = buildMonSunHeatmapMatrix(
        { "2026-12-09": { minutes: 10, xp: 30 } },
        new Date("2026-12-09T08:00:00Z"),
        24
      );
      const lastWeek = wedMatrix.weeks[23];
      expect(lastWeek[2].isoDate).toBe("2026-12-09");
      expect(lastWeek[2].isFuture).toBeUndefined();
      expect(lastWeek[3].isFuture).toBe(true);
      expect(lastWeek[6].isFuture).toBe(true);
    });

    it("computes rolling month headers in Asia/Ho_Chi_Minh during UTC midnight rollover", () => {
      const months = getRollingMonthList(new Date("2026-12-31T18:30:00Z")); // 2027-01-01 01:30 +07:00
      expect(months.map((m) => m.name)).toEqual(["Thg 8", "Thg 9", "Thg 10", "Thg 11", "Thg 12", "Thg 1"]);
    });

    it("renders future cells as aria-disabled non-button placeholders and excludes them from insights", () => {
      const refDate = new Date("2026-12-09T08:00:00Z");
      const { weeks } = buildMonSunHeatmapMatrix(
        { "2026-12-07": { minutes: 15, xp: 30 } },
        refDate,
        24
      );

      render(
        <HeatmapMatrixCard
          isLoading={false}
          totalActivities={2}
          monthList={getRollingMonthList(refDate)}
          heatmapWeeks={weeks}
        />
      );

      // Interactive buttons = 23*7 + 3 = 164; 4 disabled gridcells (Thu..Sun)
      const gridButtons = screen.getAllByRole("gridcell");
      const disabledCells = gridButtons.filter((el) => el.getAttribute("aria-disabled") === "true");
      expect(gridButtons).toHaveLength(168);
      expect(disabledCells).toHaveLength(4);
      expect(disabledCells[0].tagName.toLowerCase()).toBe("div");
      expect(screen.getByText("1 ngày")).toBeInTheDocument();
    });
  });

  describe("4. DS-07 & PRIV-LB-01: Leaderboard UI, Shortcuts, Display Name & Settings Privacy", () => {
    it("stops onScroll loading cleanly once visibleLeaderboardCount reaches list tail and renders pinned currentUser", () => {
      const onLoadMore = vi.fn();
      const leaders = Array.from({ length: 11 }, (_, idx) => ({
        rank: idx + 1,
        fullName: `Học viên ${idx + 1}`,
        xp: 1000 - idx * 50,
        level: 5,
      }));

      const { container } = render(
        <LeaderboardListView
          processedLeaderboard={leaders}
          visibleLeaderboardCount={8} // 3 podium + 8 list = all 11 visible
          totalCount={leaders.length}
          onLoadMore={onLoadMore}
          pinnedCurrentUser={{
            id: "u_outside_top",
            rank: 55,
            fullName: "Chính Tôi",
            xp: 520,
            level: 4,
            isSelf: true,
          }}
        />
      );

      const scrollBox = container.querySelector('[class*="overflow-y-auto"]') as HTMLElement;
      expect(scrollBox).toBeTruthy();
      Object.defineProperty(scrollBox, "scrollHeight", { value: 900, configurable: true });
      Object.defineProperty(scrollBox, "clientHeight", { value: 300, configurable: true });
      Object.defineProperty(scrollBox, "scrollTop", { value: 600, configurable: true });
      fireEvent.scroll(scrollBox);

      expect(onLoadMore).not.toHaveBeenCalled();

      const pinned = screen.getByTestId("leaderboard-pinned-current-user");
      expect(pinned).toBeInTheDocument();
      expect(pinned).toHaveTextContent("#55");
      expect(pinned).toHaveTextContent("Chính Tôi");
      expect(pinned).toHaveTextContent("520 XP");
    });

    it("fixes ProfileQuickLinks label and writing CTA destination, and formats guest display names safely", () => {
      expect(SKILL_SUB_ACTIONS.writing.href).toBe("/study/practice?tab=sentence");
      expect(formatGuestLeaderboardDisplayName("Nguyễn Văn Minh")).toBe("Nguyễn V. M.");
      expect(formatGuestLeaderboardDisplayName("Nguyễn Văn Minh", "Tia Chớp")).toBe("Tia Chớp");
      expect(formatGuestLeaderboardDisplayName("local_user")).toBe("l****");
      expect(formatGuestLeaderboardDisplayName("Học viên XP")).toBe("Học viên XP");

      render(<ProfileQuickLinks />);
      const analyticsLink = screen.getByRole("link", { name: /Thống kê học tập/i });
      expect(analyticsLink).toHaveAttribute("href", "/analytics");
      expect(screen.queryByText(/Thống kê 7 ngày/i)).not.toBeInTheDocument();
    });

    it("renders leaderboard privacy controls in SettingsPage and posts preferences to /api/user/profile", async () => {
      const uid = "settings_privacy_u1";
      const settingsUser = makeMockUser({
        id: uid,
        fullName: "Người Dùng Cài Đặt",
        username: "settings_u1",
        totalXp: 300,
        level: 3,
        title: "Chiến Binh",
        currentStreak: 2,
        longestStreak: 5,
        minutesStudied: 40,
        wordsLearned: 12,
        coins: 50,
        preferences: { hideFromLeaderboard: false, leaderboardAlias: "" },
      });
      useUserStore.setState({
        user: settingsUser,
        isAuthenticated: true,
        hasCheckedSession: true,
      });

      const fetchSpy = vi.fn<typeof fetch>(async (input) => {
        const url = typeof input === "string" ? input : String(input);
        if (url.includes("/api/auth/me")) {
          return new Response(JSON.stringify({ success: true, data: settingsUser }), { status: 200 });
        }
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      });
      global.fetch = fetchSpy;

      await act(async () => {
        render(<SettingsPage />);
      });

      const hideSwitch = screen.getByRole("switch", {
        name: /Ẩn mình khỏi bảng xếp hạng/i,
      });
      expect(hideSwitch).toHaveAttribute("aria-checked", "false");

      fireEvent.click(hideSwitch);
      expect(hideSwitch).toHaveAttribute("aria-checked", "true");

      const aliasInput = screen.getByLabelText(/Biệt danh hiển thị trên bảng xếp hạng/i);
      fireEvent.change(aliasInput, { target: { value: "  Bí Danh Mới  " } });
      fireEvent.click(screen.getByRole("button", { name: "Lưu biệt danh" }));

      const profileCalls = fetchSpy.mock.calls.filter(
        (call) => typeof call[0] === "string" && call[0].includes("/api/user/profile")
      );
      expect(profileCalls.length).toBeGreaterThanOrEqual(2);
      const lastBody = JSON.parse(String(profileCalls[profileCalls.length - 1]?.[1]?.body || "{}"));
      expect(lastBody.preferences.hideFromLeaderboard).toBe(true);
      expect(lastBody.preferences.leaderboardAlias).toBe("Bí Danh Mới");
    });
  });
});
