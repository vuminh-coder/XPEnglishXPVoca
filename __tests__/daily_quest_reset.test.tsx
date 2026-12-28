// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: {
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    userVocabulary: {
      count: vi.fn(),
    },
    matchHistory: {
      count: vi.fn(),
    },
    dailySkillPractice: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
    },
    examAttempt: {
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  },
  safeDbExecute: vi.fn(async (fn: () => Promise<unknown>) => fn()),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(),
}));

vi.mock("@/infrastructure/cache/memoryCache", () => ({
  memoryCache: {
    get: vi.fn(() => null),
    set: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(),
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

import { prisma } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { GET as getDashboardOverview } from "@/app/api/dashboard/overview/route";
import { POST as claimChallenge } from "@/app/api/user/challenges/claim/route";
import { useDailyChallengeStore } from "@/stores/dailyChallengeStore";
import {
  useDashboardStore,
  getInitialDashboardOverviewProbe,
  isOverviewFreshForDate,
} from "@/stores/dashboardStore";
import { DashboardHeroGreeting } from "@/features/dashboard/components/DashboardHeroGreeting";
import { DashboardLeaderboardCard } from "@/features/dashboard/components/DashboardLeaderboardCard";
import { DashboardStreakStudio } from "@/features/dashboard/components/DashboardStreakStudio";
import { ToastContainer } from "@/shared/components/ui/Toast";
import { useNotificationStore } from "@/stores/notificationStore";
import { getLocalDateString, getAppStartOfToday } from "@/shared/utils/dateUtils";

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

describe("Daily Quest Reset & Dashboard Header Unboxed UI", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("localStorage", createMemoryStorage());
    useDashboardStore.getState().resetDashboardState();
    useDailyChallengeStore.setState({ challenges: [], lastResetDate: "" });
    useNotificationStore.setState({ toasts: [], notificationsEnabled: true });
  });

  afterEach(() => {
    cleanup();
  });

  it("1. dailyChallengeStore resets yesterday's completed progress to 0 on init and on incrementProgress across day boundary", () => {
    localStorage.setItem(
      "xp_daily_challenges",
      JSON.stringify({
        date: "2020-01-01",
        challenges: [
          {
            id: "learn_words",
            title: "Học 5 từ mới",
            description: "Old yesterday progress",
            icon: "📚",
            xpReward: 15,
            coinReward: 10,
            target: 5,
            progress: 5,
            isCompleted: true,
          },
        ],
      })
    );

    useDailyChallengeStore.getState().initChallenges();
    const fresh = useDailyChallengeStore.getState();

    expect(fresh.lastResetDate).toBe(getLocalDateString());
    expect(fresh.challenges.length).toBe(4);
    fresh.challenges.forEach((ch) => {
      expect(ch.progress).toBe(0);
      expect(ch.isCompleted).toBe(false);
    });

    // Simulate midnight crossover in an already-open tab before incrementProgress
    useDailyChallengeStore.setState({
      lastResetDate: "2020-01-01",
      challenges: [
        {
          id: "learn_words",
          title: "Học 5 từ mới",
          description: "Yesterday",
          icon: "📚",
          xpReward: 15,
          coinReward: 10,
          target: 5,
          progress: 5,
          isCompleted: true,
        },
      ],
    });

    useDailyChallengeStore.getState().incrementProgress("learn_words", 1);
    const afterIncrement = useDailyChallengeStore.getState();
    expect(afterIncrement.lastResetDate).toBe(getLocalDateString());
    const learnQuest = afterIncrement.challenges.find((c) => c.id === "learn_words");
    if (learnQuest) {
      expect(learnQuest.progress).toBeLessThanOrEqual(1);
    }
  });

  it("2. dashboardStore probe rejects and removes stale yesterday localStorage cache instead of flashing yesterday's claimed quests", () => {
    const yesterdayOverview = {
      todayStr: "2020-01-01",
      checkin: {
        isCheckedInToday: true,
        activeDaysInWeek: ["2020-01-01"],
        currentStreak: 4,
        longestStreak: 4,
        totalXp: 200,
        coins: 100,
        wordsLearned: 20,
        minutesStudied: 30,
        todayStr: "2020-01-01",
      },
      challenges: [{ id: "learn_words", progress: 5, target: 5, isCompleted: true, isClaimed: true }],
    };

    expect(isOverviewFreshForDate(yesterdayOverview, getLocalDateString())).toBe(false);

    localStorage.setItem("xp_voca_dashboard_overview_usr_1", JSON.stringify(yesterdayOverview));
    const probe = getInitialDashboardOverviewProbe("usr_1");

    expect(probe.hasData).toBe(false);
    expect(probe.overview).toBeNull();
    expect(localStorage.getItem("xp_voca_dashboard_overview_usr_1")).toBeNull();
  });

  it("3. GET /api/dashboard/overview resets review_cards & daily quests to 0 on a new day despite lifetime wordsLearned > 10", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue("usr_reset_1");

    const yesterdayTimestamp = new Date(getAppStartOfToday().getTime() - 3600_000);
    vi.mocked(prisma.profile.findUnique).mockResolvedValue({
      currentStreak: 5,
      longestStreak: 10,
      totalXp: 500,
      coins: 120,
      minutesStudied: 90,
      streakFreezes: 1,
      updatedAt: yesterdayTimestamp,
      dailySkillPractices: [
        { date: "2020-01-01", skill: "challenge_claim_review_cards", minutes: 0, xpEarned: 20 },
      ],
      examAttempts: [],
      listeningProgresses: [],
      vocabularies: [
        // Lifetime / yesterday practice that must NOT carry over to today's daily mission progress
        { lastPracticed: yesterdayTimestamp, proficiency: 4 },
        { lastPracticed: yesterdayTimestamp, proficiency: 3 },
      ],
      studyPlan: null,
      _count: {
        vocabularies: 50, // 50 lifetime words learned!
        matchHistories: 0,
      },
    } as any);

    const req = new Request("http://localhost:3000/api/dashboard/overview");
    const res = await getDashboardOverview(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.checkin.wordsLearned).toBe(50);

    const reviewQuest = json.data.challenges.find((c: { id: string }) => c.id === "review_cards");
    expect(reviewQuest).toBeDefined();
    expect(reviewQuest.progress).toBe(0);
    expect(reviewQuest.isCompleted).toBe(false);
    expect(reviewQuest.isClaimed).toBe(false);
  });

  it("4. POST /api/user/challenges/claim rejects claiming review_cards if no vocabulary was practiced today", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue("usr_reset_1");
    vi.mocked(prisma.$transaction).mockImplementation(async (cb: any) =>
      cb({
        dailySkillPractice: { findUnique: vi.fn().mockResolvedValue(null), create: vi.fn() },
        userVocabulary: { count: vi.fn().mockResolvedValue(0) },
        matchHistory: { count: vi.fn() },
        examAttempt: { count: vi.fn() },
        profile: { update: vi.fn() },
      })
    );

    const req = new Request("http://localhost:3000/api/user/challenges/claim", {
      method: "POST",
      body: JSON.stringify({ challengeId: "review_cards" }),
    });
    const res = await claimChallenge(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain("0/10");
  });

  it("5. DashboardHeroGreeting renders unboxed Lv. • Title and DashboardLeaderboardCard aligns Period (left) & Criterion (right) without boxed pills", () => {
    const setLeaderboardTab = vi.fn();
    const setLeaderboardCriterion = vi.fn();

    render(
      <>
        <DashboardHeroGreeting
          user={{ id: "u1", fullName: "Minh Vu", level: 14, totalXp: 500, currentStreak: 3, minutesStudied: 40 }}
          userTitle="Vocabulary Sage"
          savedWordsCount={45}
          xpPercent={60}
        />
        <DashboardLeaderboardCard
          leaderboardTab="week"
          setLeaderboardTab={setLeaderboardTab}
          leaderboardCriterion="xp"
          setLeaderboardCriterion={setLeaderboardCriterion}
          isLoadingLeaderboard={false}
          userRankInLeaderboard={4}
          user={{ id: "u1", fullName: "Minh Vu", totalXp: 500, minutesStudied: 40 }}
          topLeaders={[
            { id: "a", fullName: "An", xp: 900, minutesStudied: 60 },
            { id: "b", fullName: "Binh", xp: 800, minutesStudied: 50 },
            { id: "c", fullName: "Chi", xp: 700, minutesStudied: 45 },
          ]}
        />
      </>
    );

    // Level badge is pure unboxed inline text
    const lvBadge = screen.getByText(/Cấp\s*14,\s*Vocabulary Sage/);
    expect(lvBadge.className).not.toContain("bg-blue-");
    expect(lvBadge.className).not.toContain("rounded-md");
    expect(lvBadge.className).not.toContain("shadow-2xs");

    // Period tabs use flat underline group without boxed container
    const periodGroup = screen.getByRole("group", { name: "Chọn chu kỳ bảng xếp hạng" });
    expect(periodGroup.className).not.toContain("bg-slate-200");
    expect(periodGroup.className).not.toContain("rounded-lg");

    fireEvent.click(screen.getByRole("button", { name: "Tháng" }));
    expect(setLeaderboardTab).toHaveBeenCalledWith("month");

    fireEvent.click(screen.getByRole("button", { name: "Thời gian" }));
    expect(setLeaderboardCriterion).toHaveBeenCalledWith("time");
  });

  it("6. DashboardStreakStudio renders concise 'Điểm danh ngay' without parentheses and acts as direct 2-state Notification toggle without floating dialog", () => {
    const handleCheckIn = vi.fn();
    render(
      <DashboardStreakStudio
        user={{ id: "u1", currentStreak: 3 }}
        weekDays={[
          { day: "T2", status: "learned" },
          { day: "T3", status: "learned" },
          { day: "T4", status: "current" },
          { day: "T5", status: "pending" },
          { day: "T6", status: "pending" },
          { day: "T7", status: "pending" },
          { day: "CN", status: "pending" },
        ]}
        isLoadingCheckin={false}
        isCheckedInToday={false}
        isCheckingIn={false}
        handleCheckIn={handleCheckIn}
      />
    );

    const checkInBtn = screen.getByRole("button", { name: "Điểm danh hôm nay" });
    expect(checkInBtn.textContent?.trim()).toBe("Điểm danh hôm nay");
    expect(checkInBtn.textContent).not.toContain("(");
    expect(checkInBtn.textContent).not.toContain(")");

    const notifBtn = screen.getByRole("button", { name: "Tắt nhắc học" });
    expect(notifBtn).toHaveAttribute("aria-pressed", "true");
    expect(notifBtn.textContent?.trim()).toBe("");
    expect(notifBtn.querySelector("svg")).not.toBeNull();

    // Task 1: Click turns OFF notifications directly with zero floating popover box
    fireEvent.click(notifBtn);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(useNotificationStore.getState().notificationsEnabled).toBe(false);
    expect(localStorage.getItem("xp_notifications_enabled")).toBe("0");
    expect(screen.getByRole("button", { name: "Bật nhắc học" })).toHaveAttribute("aria-pressed", "false");

    // Disabled state suppresses addToast popups
    useNotificationStore.getState().addToast({ type: "info", title: "Should stay muted" });
    expect(useNotificationStore.getState().toasts.length).toBe(0);

    // Task 2: Click turns ON notifications again cleanly
    fireEvent.click(screen.getByRole("button", { name: "Bật nhắc học" }));
    expect(useNotificationStore.getState().notificationsEnabled).toBe(true);
    expect(localStorage.getItem("xp_notifications_enabled")).toBe("1");
    expect(useNotificationStore.getState().toasts.some((t) => t.title === "Đã bật thông báo")).toBe(true);
  });

  it("7. ToastContainer preserves sleek rounded-full pill style with compact height, wider width, and accurate contextual icons", () => {
    useNotificationStore.setState({ toasts: [], notificationsEnabled: true });
    useNotificationStore.getState().addToast({
      type: "success",
      title: "Điểm danh thành công!",
      message: "Cộng +15 XP, +20 Vàng • +5 phút.",
    });
    useNotificationStore.getState().addToast({
      type: "error",
      title: "Điểm danh thất bại",
      message: "Lỗi đồng bộ máy chủ, vui lòng thử lại.",
    });
    useNotificationStore.getState().addToast({
      type: "warning",
      title: "Gửi câu hỏi AI quá nhanh",
    });

    const { container, rerender } = render(<ToastContainer />);
    expect(screen.getByText("Điểm danh thành công!")).toBeInTheDocument();
    expect(screen.getByText("Điểm danh thất bại")).toBeInTheDocument();
    expect(screen.getByText("Gửi câu hỏi AI quá nhanh")).toBeInTheDocument();

    // Preserved pill shape + compact height + stretched horizontal max-width
    expect(container.innerHTML).toContain("rounded-full");
    expect(container.innerHTML).toContain("rounded-full p-2 shadow-");
    expect(container.innerHTML).toContain("w-6 h-6 sm:w-7 sm:h-7");
    expect(container.innerHTML).toContain("sm:max-w-[36rem] md:max-w-[40rem]");
    expect(container.innerHTML).toContain("line-clamp-2");
    expect(container.innerHTML).toContain("bg-emerald-tint");
    expect(container.innerHTML).toContain("bg-emerald-accent");
    expect(container.innerHTML).toContain("bg-crimson-tint");
    expect(container.innerHTML).toContain("bg-crimson-accent");
    expect(container.innerHTML).toContain("bg-amber-tint");
    expect(container.innerHTML).toContain("bg-amber-accent");

    // Old clipped rectangle classes stay absent
    expect(container.innerHTML).not.toContain("border-l-2");
    expect(container.innerHTML).not.toContain("rounded-xl");
    expect(container.innerHTML).not.toContain("rounded-2xl");
    expect(container.innerHTML).not.toContain("shadow-xl");
    expect(container.innerHTML).not.toContain("ring-1");

    // Error toast mentioning "thử lại" must show XCircle (not RotateCcw undo arrow), rate-limit shows Clock
    const errorToast = screen.getByRole("alert");
    expect(errorToast.querySelector(".lucide-circle-x")).not.toBeNull();
    expect(errorToast.querySelector(".lucide-rotate-ccw")).toBeNull();
    expect(container.querySelector(".lucide-clock")).not.toBeNull();

    // Contextual icons across pages: Lock, MicOff, WifiOff, Zap, Info (not hijacked by message text)
    act(() => {
      useNotificationStore.setState({ toasts: [], notificationsEnabled: true });
      useNotificationStore.getState().addToast({
        type: "warning",
        title: "Chặng 3 chưa mở khóa",
        message: "Hoàn thành Chặng 2 trước.",
      });
      useNotificationStore.getState().addToast({
        type: "error",
        title: "Thiết bị không hỗ trợ Micro",
        message: "Trình duyệt không hỗ trợ thu âm.",
      });
      useNotificationStore.getState().addToast({
        type: "info",
        title: "+25 XP & +10 Vàng!",
        message: "Audio Ear: Nghe đúng 5/5 từ",
      });
    });
    rerender(<ToastContainer />);
    expect(container.querySelector(".lucide-lock")).not.toBeNull();
    expect(container.querySelector(".lucide-mic-off")).not.toBeNull();
    expect(container.querySelector(".lucide-zap")).not.toBeNull();

    act(() => {
      useNotificationStore.setState({ toasts: [], notificationsEnabled: true });
      useNotificationStore.getState().addToast({
        type: "info",
        title: "Đã điểm danh hôm nay",
        message: "Bạn đã hoàn thành điểm danh hôm nay.",
      });
    });
    rerender(<ToastContainer />);
    expect(screen.getByText("Đã điểm danh hôm nay")).toBeInTheDocument();
    expect(container.innerHTML).toContain("bg-brand-tint");
    expect(container.innerHTML).toContain("bg-brand");
    expect(container.querySelector(".lucide-trophy")).toBeNull();
    expect(container.querySelector(".lucide-info")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Đóng thông báo" }));
    expect(useNotificationStore.getState().toasts).toHaveLength(0);
  });
});
