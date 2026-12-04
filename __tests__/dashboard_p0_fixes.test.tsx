// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { NextRequest } from "next/server";

const { mockPrisma, mockAuth, mockPathname } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
    },
    dailySkillPractice: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    examAttempt: {
      findFirst: vi.fn(),
    },
    listeningProgress: {
      findFirst: vi.fn(),
    },
    userVocabulary: {
      findFirst: vi.fn(),
    },
    $queryRaw: vi.fn(),
  },
  mockAuth: {
    userId: null as string | null,
  },
  mockPathname: {
    current: "/dashboard",
  },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T,>(fn: () => Promise<T>) => await fn(),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname.current,
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({ alt, ...rest }: { alt: string; [key: string]: unknown }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...(rest as React.ImgHTMLAttributes<HTMLImageElement>)} />
  ),
}));

import { GET as getLeaderboard } from "@/app/api/leaderboard/route";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { resolveDashboardLeaderboardView } from "@/features/dashboard/hooks/useDashboardLeaderboard";
import { DashboardLeaderboardCard } from "@/features/dashboard/components/DashboardLeaderboardCard";
import Sidebar from "@/shared/components/layout/Sidebar";
import {
  useDashboardStore,
  getInitialDashboardFiltersProbe,
  resolvePersistedSelectedDayDate,
} from "@/stores/dashboardStore";
import { getWeeklySkillMinutes } from "@/stores/skillChartStore";
import { DashboardSkillChartCard } from "@/features/dashboard/components/DashboardSkillChartCard";
import { DashboardStreakStudio } from "@/features/dashboard/components/DashboardStreakStudio";
import { resolveNextUnifiedStreak } from "@/infrastructure/services/streakService";
import { collectUnifiedActivityDates, getWeekDateRange } from "@/shared/utils/dateUtils";
import { useNotificationStore } from "@/stores/notificationStore";
import { useAuthStore } from "@/stores/authStore";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(k: string) {
      return store.get(k) ?? null;
    },
    key(idx: number) {
      return Array.from(store.keys())[idx] ?? null;
    },
    removeItem(k: string) {
      store.delete(k);
    },
    setItem(k: string, v: string) {
      store.set(k, String(v));
    },
  };
}

describe("Dashboard P0 Remediation Verification (A1-A4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    memoryCache.invalidatePattern("");
    mockAuth.userId = null;
    mockPathname.current = "/dashboard";
    vi.stubGlobal("localStorage", createMemoryStorage());
    vi.stubGlobal("sessionStorage", createMemoryStorage());
    useDashboardStore.getState().resetDashboardState();
    useNotificationStore.setState({ toasts: [], notificationsEnabled: false });
    useAuthStore.setState({
      user: { id: "usr_top2", fullName: "Minh Vũ", username: "minhvu" } as any,
      hasCheckedSession: true,
    });
  });

  afterEach(() => {
    cleanup();
  });

  // =========================================================================
  // A1: Leaderboard Period Sync (User in top, User outside top, 0 XP & Empty)
  // =========================================================================
  describe("A1: Leaderboard Periodic Accuracy & Anti-Duplication", () => {
    it("1. User IN TOP: highlights user inside Top 3 using periodic XP and renders NO duplicate pinned row", () => {
      const leaders = [
        { id: "u1", fullName: "An", xp: 295, minutesStudied: 60 },
        { id: "u_me", fullName: "Minh Vũ", xp: 180, minutesStudied: 35 },
        { id: "u3", fullName: "Chi", xp: 120, minutesStudied: 20 },
      ];
      // Lifetime totalXp is 1650 (must NOT override weekly 180 XP)
      const me = { id: "u_me", fullName: "Minh Vũ", totalXp: 1650, minutesStudied: 900 };

      const resolved = resolveDashboardLeaderboardView({
        leaders,
        user: me,
        leaderboardCriterion: "xp",
      });

      expect(resolved.isUserInTop).toBe(true);
      expect(resolved.pinnedUser).toBeNull();
      expect(resolved.userRankInLeaderboard).toBe(2);
      expect(resolved.topLeaders[1].xp).toBe(180);

      render(
        <DashboardLeaderboardCard
          leaderboardTab="week"
          setLeaderboardTab={vi.fn()}
          leaderboardCriterion="xp"
          setLeaderboardCriterion={vi.fn()}
          isLoadingLeaderboard={false}
          userRankInLeaderboard={resolved.userRankInLeaderboard}
          user={me}
          topLeaders={resolved.topLeaders}
          pinnedUser={resolved.pinnedUser}
          isUserInTop={resolved.isUserInTop}
        />
      );

      expect(screen.queryByTestId("leaderboard-pinned-user")).toBeNull();
      const highlighted = screen.getByTestId("leaderboard-highlighted-user");
      expect(highlighted.textContent).toContain("180 XP");
      expect(highlighted.textContent).not.toContain("1650 XP");
      expect(highlighted.textContent).toContain("(Bạn)");
    });

    it("2. User OUTSIDE TOP: pinned row shows true periodic rank and periodic XP, never lifetime totalXp", async () => {
      mockAuth.userId = "u_outside";
      mockPrisma.$queryRaw
        .mockResolvedValueOnce([
          { user_id: "u1", periodic_xp: 295, periodic_minutes: 55 },
          { user_id: "u2", periodic_xp: 210, periodic_minutes: 40 },
          { user_id: "u3", periodic_xp: 150, periodic_minutes: 30 },
        ])
        .mockResolvedValueOnce([{ periodic_xp: 45, periodic_minutes: 12 }])
        .mockResolvedValueOnce([{ ahead_count: 11 }]);

      mockPrisma.profile.findMany.mockResolvedValueOnce([
        { id: "u1", fullName: "Top 1", username: "t1", level: 3, title: "L", totalXp: 900, currentStreak: 2 },
        { id: "u2", fullName: "Top 2", username: "t2", level: 3, title: "L", totalXp: 800, currentStreak: 2 },
        { id: "u3", fullName: "Top 3", username: "t3", level: 3, title: "L", totalXp: 700, currentStreak: 2 },
      ]);
      mockPrisma.profile.findUnique.mockResolvedValueOnce({
        id: "u_outside",
        fullName: "Minh Ngoài Top",
        username: "minhout",
        level: 4,
        title: "Student",
        totalXp: 1650,
        currentStreak: 5,
      });

      const req = new NextRequest("http://localhost:3000/api/leaderboard?period=week&criterion=xp");
      const res = await getLeaderboard(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.currentUser).toBeDefined();
      expect(json.currentUser.rank).toBe(12);
      expect(json.currentUser.xp).toBe(45);

      const me = { id: "u_outside", fullName: "Minh Ngoài Top", totalXp: 1650, minutesStudied: 600 };
      const resolved = resolveDashboardLeaderboardView({
        leaders: json.data,
        currentUserSummary: json.currentUser,
        user: me,
        leaderboardCriterion: "xp",
      });

      expect(resolved.isUserInTop).toBe(false);
      expect(resolved.pinnedUser?.rank).toBe(12);
      expect(resolved.pinnedUser?.xp).toBe(45);

      render(
        <DashboardLeaderboardCard
          leaderboardTab="week"
          setLeaderboardTab={vi.fn()}
          leaderboardCriterion="xp"
          setLeaderboardCriterion={vi.fn()}
          isLoadingLeaderboard={false}
          userRankInLeaderboard={resolved.userRankInLeaderboard}
          user={me}
          topLeaders={resolved.topLeaders}
          pinnedUser={resolved.pinnedUser}
          isUserInTop={resolved.isUserInTop}
        />
      );

      const pinned = screen.getByTestId("leaderboard-pinned-user");
      expect(pinned.textContent).toContain("#12");
      expect(pinned.textContent).toContain("45 XP");
      expect(pinned.textContent).not.toContain("1650");
    });

    it("3. User with 0 XP: displays 0 XP without duplicate row if in Top 3, and real #rank 0 XP when outside top", () => {
      // 3a: User is #3 inside list with 0 XP -> highlighted #3 with 0 XP, NO pinned duplicate
      const resolvedZeroInTop = resolveDashboardLeaderboardView({
        leaders: [
          { id: "u1", fullName: "An", xp: 295, minutesStudied: 40 },
          { id: "u2", fullName: "Bình", xp: 100, minutesStudied: 20 },
          { id: "u_me", fullName: "Minh Vũ", xp: 0, minutesStudied: 5 },
        ],
        user: { id: "u_me", fullName: "Minh Vũ", totalXp: 1650, minutesStudied: 500 },
        leaderboardCriterion: "xp",
      });
      expect(resolvedZeroInTop.isUserInTop).toBe(true);
      expect(resolvedZeroInTop.pinnedUser).toBeNull();
      expect(resolvedZeroInTop.topLeaders[2].xp).toBe(0);

      // 3b: User has 0 XP & not in top 3 -> pinned shows #4 Bạn 0 XP (NOT 1650 XP)
      const resolvedZeroOutside = resolveDashboardLeaderboardView({
        leaders: [
          { id: "u1", fullName: "An", xp: 295, minutesStudied: 40 },
          { id: "u2", fullName: "Bình", xp: 180, minutesStudied: 30 },
          { id: "u3", fullName: "Chi", xp: 90, minutesStudied: 15 },
        ],
        user: { id: "u_me", fullName: "Minh Vũ", totalXp: 1650, minutesStudied: 500 },
        leaderboardCriterion: "xp",
      });
      expect(resolvedZeroOutside.isUserInTop).toBe(false);
      expect(resolvedZeroOutside.pinnedUser?.rank).toBe(4);
      expect(resolvedZeroOutside.pinnedUser?.xp).toBe(0);
    });

    it("4. Empty period: API returns [] without lifetime fallback and UI displays empty period messages", async () => {
      mockPrisma.$queryRaw.mockResolvedValueOnce([]);
      const req = new NextRequest("http://localhost:3000/api/leaderboard?period=week&criterion=xp");
      const res = await getLeaderboard(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.data).toEqual([]);
      expect(mockPrisma.profile.findMany).not.toHaveBeenCalled();

      render(
        <DashboardLeaderboardCard
          leaderboardTab="week"
          setLeaderboardTab={vi.fn()}
          leaderboardCriterion="xp"
          setLeaderboardCriterion={vi.fn()}
          isLoadingLeaderboard={false}
          userRankInLeaderboard={null}
          user={{ id: "u_me", fullName: "Minh", totalXp: 1650 }}
          topLeaders={[]}
          pinnedUser={null}
          isUserInTop={false}
        />
      );
      expect(
        screen.getByText("Tuần mới vừa bắt đầu. Học một bài để lên bảng xếp hạng.")
      ).toBeInTheDocument();
      expect(screen.queryByTestId("leaderboard-pinned-user")).toBeNull();

      cleanup();
      render(
        <DashboardLeaderboardCard
          leaderboardTab="month"
          setLeaderboardTab={vi.fn()}
          leaderboardCriterion="xp"
          setLeaderboardCriterion={vi.fn()}
          isLoadingLeaderboard={false}
          userRankInLeaderboard={null}
          user={{ id: "u_me", fullName: "Minh", totalXp: 1650 }}
          topLeaders={[]}
          pinnedUser={null}
          isUserInTop={false}
        />
      );
      expect(
        screen.getByText("Tháng mới vừa bắt đầu. Học một bài để lên bảng xếp hạng.")
      ).toBeInTheDocument();
    });
  });

  // =========================================================================
  // A2: Sidebar Navigation Flex Scroll, Edge Fades & Active Indicator
  // =========================================================================
  describe("A2: Sidebar Fixed Header/Footer, Bounded Scroll & Active State", () => {
    it("renders flex-1 min-h-0 overflow-y-auto nav, scroll edge fade overlays, and active aria-current='page'", () => {
      mockPathname.current = "/dashboard";
      const { container } = render(<Sidebar />);

      const nav = container.querySelector("nav.sidebar-nav") as HTMLElement;
      expect(nav).not.toBeNull();
      expect(nav.className).toContain("flex-1");
      expect(nav.className).toContain("min-h-0");
      expect(nav.className).toContain("overflow-y-auto");
      expect(nav.scrollTop).toBe(0);

      const header = container.querySelector(".left-sidebar > div:first-child") as HTMLElement;
      const footer = container.querySelector(".sidebar-footer") as HTMLElement;
      expect(header.className).toContain("shrink-0");
      expect(footer.className).toContain("shrink-0");

      expect(screen.getByTestId("sidebar-fade-top")).toBeInTheDocument();
      expect(screen.getByTestId("sidebar-fade-bottom")).toBeInTheDocument();

      const activeLink = container.querySelector('a[aria-current="page"]') as HTMLElement;
      expect(activeLink).not.toBeNull();
      expect(activeLink.getAttribute("href")).toBe("/dashboard");
      expect(activeLink.className).toContain("active");
      expect(activeLink.className).toContain("bg-brand-tint");
    });
  });

  // =========================================================================
  // A3: Weekly Chart Monday-Start + YYYY-MM-DD Persistence + Future Blocking
  // =========================================================================
  describe("A3: Weekly Chart Monday-Start Asia/Ho_Chi_Minh & Future Day Blocking", () => {
    it("1. getWeeklySkillMinutes uses Monday-start Mon..Sun week and forces 0 minutes for future dates", () => {
      // Friday Dec 4 2026 in Asia/Ho_Chi_Minh
      const refFriday = new Date("2026-12-04T10:00:00.000+07:00");
      const mockStorage = createMemoryStorage();
      mockStorage.setItem(
        "xp_voca_skill_minutes_u1_dictation",
        JSON.stringify({
          "2026-11-30": 15, // Mon
          "2026-12-04": 40, // Fri (Today)
          "2026-12-06": 99, // Future Sun must NOT render
        })
      );

      const weekData = getWeeklySkillMinutes("u1", "dictation", mockStorage, refFriday);
      expect(weekData).toHaveLength(7);
      expect(weekData[0].isoDate).toBe("2026-11-30"); // Monday
      expect(weekData[0].minutes).toBe(15);
      expect(weekData[0].isFuture).toBe(false);

      expect(weekData[4].isoDate).toBe("2026-12-04"); // Friday (Today)
      expect(weekData[4].isToday).toBe(true);
      expect(weekData[4].isFuture).toBe(false);
      expect(weekData[4].minutes).toBe(40);

      expect(weekData[5].isoDate).toBe("2026-12-05"); // Saturday (Future)
      expect(weekData[5].isFuture).toBe(true);
      expect(weekData[5].minutes).toBe(0);

      expect(weekData[6].isoDate).toBe("2026-12-06"); // Sunday (Future)
      expect(weekData[6].isFuture).toBe(true);
      expect(weekData[6].minutes).toBe(0);
    });

    it("2. dashboardStore stores YYYY-MM-DD, keeps selection same-day, resets on new calendar day, and blocks future dates", () => {
      localStorage.setItem(
        "xp_dashboard_filters",
        JSON.stringify({
          activeSkillTab: "dictation",
          selectedDayDate: "2026-12-01",
          selectedDayContextDate: "2026-12-04",
        })
      );

      // Same day (2026-12-04): keeps 2026-12-01
      const sameDay = getInitialDashboardFiltersProbe("2026-12-04");
      expect(sameDay.selectedDayDate).toBe("2026-12-01");

      // Day rolled over to 2026-12-05 -> resets cleanly to today ("2026-12-05")
      const nextDay = resolvePersistedSelectedDayDate("2026-12-01", "2026-12-04", "2026-12-05");
      expect(nextDay.selectedDayDate).toBe("2026-12-05");
      expect(nextDay.wasReset).toBe(true);

      // Future date rejected and reset to today
      const future = resolvePersistedSelectedDayDate("2099-01-01", "2026-12-04", "2026-12-04");
      expect(future.selectedDayDate).toBe("2026-12-04");
      expect(future.wasReset).toBe(true);
    });

    it("3. DashboardSkillChartCard labels 'Hôm nay' in text, disables future columns, and excludes future days from interaction", () => {
      const onSelectDayDate = vi.fn();
      const chartData = [
        { day: "30 Th11", isoDate: "2026-11-30", minutes: 20, isToday: false, isFuture: false },
        { day: "1 Th12", isoDate: "2026-12-01", minutes: 0, isToday: false, isFuture: false },
        { day: "2 Th12", isoDate: "2026-12-02", minutes: 10, isToday: false, isFuture: false },
        { day: "3 Th12", isoDate: "2026-12-03", minutes: 30, isToday: false, isFuture: false },
        { day: "4 Th12", isoDate: "2026-12-04", minutes: 40, isToday: true, isFuture: false },
        { day: "5 Th12", isoDate: "2026-12-05", minutes: 0, isToday: false, isFuture: true },
        { day: "6 Th12", isoDate: "2026-12-06", minutes: 0, isToday: false, isFuture: true },
      ];

      render(
        <DashboardSkillChartCard
          activeSkillTab="dictation"
          setActiveSkillTab={vi.fn()}
          selectedDayDate="2026-12-04"
          onSelectDayDate={onSelectDayDate}
          isLoadingChart={false}
          skillWeeklyChartData={chartData}
        />
      );

      expect(screen.getByText("Hôm nay")).toBeInTheDocument();

      const futureButtons = document.querySelectorAll('button[data-future-day="true"]');
      expect(futureButtons.length).toBe(2);
      futureButtons.forEach((btn) => {
        expect(btn).toBeDisabled();
        fireEvent.click(btn);
      });
      expect(onSelectDayDate).not.toHaveBeenCalled();

      // Past day HTML button works cleanly (distinguish HTML button from SVG column rect)
      const mondayHtmlBtn = Array.from(document.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("30 Th11")
      ) as HTMLButtonElement;
      expect(mondayHtmlBtn).toBeDefined();
      fireEvent.click(mondayHtmlBtn);
      expect(onSelectDayDate).toHaveBeenCalledWith("2026-11-30");
    });
  });

  // =========================================================================
  // A4: Unified Streak + Check-in Checkmark vs Learned Dot + Disabled Button
  // =========================================================================
  describe("A4: Unified Streak Source & Check-in Shape Differentiation", () => {
    it("1. collectUnifiedActivityDates merges check-in + study dates cleanly while keeping checkedInDates separate", () => {
      const { activeDates, checkedInDates } = collectUnifiedActivityDates({
        dailySkillPractices: [{ date: "2026-12-02", skill: "checkin" }],
        vocabularies: [{ lastPracticed: new Date("2026-12-03T15:00:00.000+07:00") }],
        listeningProgresses: [{ lastPracticedAt: new Date("2026-12-04T09:00:00.000+07:00") }],
      });

      expect(activeDates.has("2026-12-02")).toBe(true);
      expect(activeDates.has("2026-12-03")).toBe(true);
      expect(activeDates.has("2026-12-04")).toBe(true);
      expect(checkedInDates.has("2026-12-02")).toBe(true);
      expect(checkedInDates.has("2026-12-03")).toBe(false);
      expect(checkedInDates.has("2026-12-04")).toBe(false);
    });

    it("2. resolveNextUnifiedStreak bridges yesterday's vocab study & avoids double counting same day", async () => {
      const mockDb = {
        dailySkillPractice: {
          findFirst: vi.fn().mockResolvedValue(null),
        },
        examAttempt: {
          findFirst: vi.fn().mockResolvedValue(null),
        },
        listeningProgress: {
          findFirst: vi.fn().mockResolvedValue(null),
        },
        userVocabulary: {
          findFirst: vi.fn().mockResolvedValue({ lastPracticed: new Date("2026-12-03T10:00:00+07:00") }),
        },
      };

      const firstToday = await resolveNextUnifiedStreak(mockDb, {
        userId: "u1",
        now: new Date("2026-12-04T12:00:00.000+07:00"),
        currentStreak: 3,
        longestStreak: 5,
        streakFreezes: 0,
      });
      expect(firstToday.newStreak).toBe(4);
      expect(firstToday.alreadyCountedToday).toBe(false);

      // Second event same day (already has dailySkillPractice today) must NOT increment again
      mockDb.dailySkillPractice.findFirst.mockResolvedValueOnce({ date: "2026-12-04" });
      const secondToday = await resolveNextUnifiedStreak(mockDb, {
        userId: "u1",
        now: new Date("2026-12-04T18:00:00.000+07:00"),
        currentStreak: 4,
        longestStreak: 5,
        streakFreezes: 0,
      });
      expect(secondToday.newStreak).toBe(4);
      expect(secondToday.alreadyCountedToday).toBe(true);
    });

    it("3. DashboardStreakStudio distinguishes checked_in (check icon) vs learned (dot shape), renders legend, disables 'Đã điểm danh', and sets 'Bật nhắc học'", () => {
      const { weekDates } = getWeekDateRange(new Date("2026-12-04T12:00:00+07:00"));
      expect(weekDates[0]).toBe("2026-11-30");

      render(
        <DashboardStreakStudio
          user={{ currentStreak: 3 }}
          weekDays={[
            { day: "T2", status: "missed", dateStr: "2026-11-30" },
            { day: "T3", status: "missed", dateStr: "2026-12-01" },
            { day: "T4", status: "checked_in", dateStr: "2026-12-02" },
            { day: "T5", status: "learned", dateStr: "2026-12-03" },
            { day: "T6", status: "checked_in", dateStr: "2026-12-04" },
            { day: "T7", status: "pending", dateStr: "2026-12-05" },
            { day: "CN", status: "pending", dateStr: "2026-12-06" },
          ]}
          isLoadingCheckin={false}
          isCheckedInToday={true}
          isCheckingIn={false}
          handleCheckIn={vi.fn()}
        />
      );

      // T5 learned-only has distinct dot shape; T4 & T6 checked_in have checkmarks
      expect(screen.getByTestId("streak-dot-T5")).toBeInTheDocument();
      expect(screen.getByLabelText("T4: Đã điểm danh")).toBeInTheDocument();
      expect(screen.getByLabelText("T5: Đã học")).toBeInTheDocument();

      // Legend present
      const legendChecks = screen.getAllByText("Đã điểm danh");
      expect(legendChecks.length).toBeGreaterThanOrEqual(2); // legend + disabled button
      expect(screen.getByText("Đã học")).toBeInTheDocument();

      // Completed button is disabled & non-solid
      const completedBtn = screen.getByRole("button", { name: "Đã điểm danh" });
      expect(completedBtn).toBeDisabled();
      expect(completedBtn).toHaveAttribute("aria-disabled", "true");
      expect(completedBtn.className).toContain("bg-emerald-tint");

      // Bell reminder accessible label toggles between Tắt nhắc học & Bật nhắc học
      const turnOffBellBtn = screen.getByRole("button", { name: "Tắt nhắc học" });
      expect(turnOffBellBtn).toBeInTheDocument();
      fireEvent.click(turnOffBellBtn);
      const turnOnBellBtn = screen.getByRole("button", { name: "Bật nhắc học" });
      expect(turnOnBellBtn).toBeInTheDocument();
    });
  });
});
