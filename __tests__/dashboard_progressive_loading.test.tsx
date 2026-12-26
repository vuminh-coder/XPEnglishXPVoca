// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, renderHook, act } from "@testing-library/react";

const { mockPrisma, mockAuth } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
    },
  },
  mockAuth: {
    userId: "usr_prog_1" as string | null,
  },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T,>(fn: () => Promise<T>) => fn(),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

vi.mock("@/stores/userStore", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/stores/userStore")>();
  return actual;
});

import { GET as getDashboardOverview } from "@/app/api/dashboard/overview/route";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import DashboardLoading from "@/app/(dashboard)/dashboard/loading";
import { afterAbove, inOrder, topDown } from "@/shared/lib/topDown";
import {
  DashboardHeroGreetingSkeleton,
  DashboardMissionDeckSkeleton,
  DashboardSkillChartSkeleton,
  DashboardAiTutorSkeleton,
  DashboardQuickActionsSkeleton,
  DashboardStreakStudioSkeleton,
  DashboardLeaderboardSkeleton,
  DashboardDailyQuestsSkeleton,
  useDashboardOverview,
} from "@/features/dashboard";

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

describe("Dashboard Top-to-Bottom Staged Skeleton & Database Loading", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("localStorage", createMemoryStorage());
    vi.stubGlobal("sessionStorage", createMemoryStorage());
    mockAuth.userId = "usr_prog_1";
    invalidateDashboardCache("usr_prog_1");
  });

  it("queries ONLY section-scoped DB fields in order (section=hero -> section=mission -> section=activity -> section=quests)", async () => {
    const today = new Date();

    // 1. Hero slice DB select check
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      currentStreak: 4,
      longestStreak: 9,
      totalXp: 540,
      coins: 80,
      minutesStudied: 65,
      streakFreezes: 1,
      vocabularies: [{ lastPracticed: today }],
      _count: { vocabularies: 22 },
    });

    const heroRes = await getDashboardOverview(
      new Request("http://localhost:3000/api/dashboard/overview?section=hero")
    );
    const heroJson = await heroRes.json();
    expect(heroRes.status).toBe(200);
    expect(heroJson.data.profileStats.wordsLearned).toBe(22);

    const heroSelect = mockPrisma.profile.findUnique.mock.calls[0][0].select;
    expect(heroSelect.currentStreak).toBe(true);
    expect(heroSelect.studyPlan).toBeUndefined();
    expect(heroSelect.dailySkillPractices).toBeUndefined();

    // 2. Mission slice DB select check
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      studyPlan: { dailyTasks: [{ date: today, description: "Bài học top ưu tiên" }] },
    });

    const missionRes = await getDashboardOverview(
      new Request("http://localhost:3000/api/dashboard/overview?section=mission")
    );
    const missionJson = await missionRes.json();
    expect(missionRes.status).toBe(200);
    expect(missionJson.data.studyPlan.todayTask).toBe("Bài học top ưu tiên");

    const missionSelect = mockPrisma.profile.findUnique.mock.calls[1][0].select;
    expect(missionSelect.studyPlan).toBeDefined();
    expect(missionSelect.dailySkillPractices).toBeUndefined();
    expect(missionSelect.examAttempts).toBeUndefined();
    expect(missionSelect._count).toBeUndefined();

    // 3. Activity slice DB select check
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      currentStreak: 4,
      longestStreak: 9,
      totalXp: 540,
      coins: 80,
      minutesStudied: 65,
      streakFreezes: 1,
      updatedAt: today,
      dailySkillPractices: [],
      examAttempts: [],
      listeningProgresses: [],
      vocabularies: [],
    });

    const actRes = await getDashboardOverview(
      new Request("http://localhost:3000/api/dashboard/overview?section=activity")
    );
    const actJson = await actRes.json();
    expect(actRes.status).toBe(200);
    expect(actJson.data.checkin).toBeDefined();
    expect(actJson.data.skillPractice).toBeDefined();

    const actSelect = mockPrisma.profile.findUnique.mock.calls[2][0].select;
    expect(actSelect.dailySkillPractices).toBeDefined();
    expect(actSelect.studyPlan).toBeUndefined();
    expect(actSelect._count).toBeUndefined();

    // 4. Quests slice DB select check
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      dailySkillPractices: [],
      vocabularies: [{ lastPracticed: today, proficiency: 1 }],
      _count: { matchHistories: 1 },
    });

    const questRes = await getDashboardOverview(
      new Request("http://localhost:3000/api/dashboard/overview?section=quests")
    );
    const questJson = await questRes.json();
    expect(questRes.status).toBe(200);
    expect(questJson.data.challenges).toHaveLength(5);
    expect(questJson.data.challenges.find((c: { id: string }) => c.id === "win_pvp").progress).toBe(1);

    const questSelect = mockPrisma.profile.findUnique.mock.calls[3][0].select;
    expect(questSelect.dailySkillPractices).toBeDefined();
    expect(questSelect._count.select.matchHistories).toBeDefined();
    expect(questSelect.examAttempts).toBeUndefined();
    expect(questSelect.studyPlan).toBeUndefined();
  });

  it("progressively resolves Dashboard stages top-to-bottom (hero -> mission -> activity -> quests)", async () => {
    let resolveHero!: (val: unknown) => void;
    let resolveMission!: (val: unknown) => void;
    let resolveActivity!: (val: unknown) => void;
    let resolveQuests!: (val: unknown) => void;
    const calledUrls: string[] = [];

    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        calledUrls.push(url);
        if (url === "/api/dashboard/overview?section=hero") {
          return new Promise((r) => {
            resolveHero = r;
          });
        }
        if (url === "/api/dashboard/overview?section=mission") {
          return new Promise((r) => {
            resolveMission = r;
          });
        }
        if (url === "/api/dashboard/overview?section=activity") {
          return new Promise((r) => {
            resolveActivity = r;
          });
        }
        if (url === "/api/dashboard/overview?section=quests") {
          return new Promise((r) => {
            resolveQuests = r;
          });
        }
        return Promise.resolve({ ok: true, json: async () => ({ success: false }) });
      })
    );

    const { result } = renderHook(() => useDashboardOverview());

    // Initially ALL boxes wait for Hero (section=hero ONLY)
    expect(result.current.isLoadingHero).toBe(true);
    expect(result.current.isLoadingPlan).toBe(true);
    expect(result.current.isLoadingCheckin).toBe(true);
    expect(result.current.isLoadingChart).toBe(true);
    expect(result.current.isLoadingChallenges).toBe(true);
    expect(calledUrls.filter((u) => u.includes("/api/dashboard/overview"))).toEqual([
      "/api/dashboard/overview?section=hero",
    ]);

    // 1. Resolve Hero -> unlocks Hero and starts Mission ONLY
    await act(async () => {
      resolveHero({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            todayStr: "2026-12-26",
            profileStats: { totalXp: 250, wordsLearned: 12, wordsPracticedToday: 3 },
          },
        }),
      });
    });

    expect(result.current.isLoadingHero).toBe(false);
    expect(result.current.isLoadingPlan).toBe(true);
    expect(result.current.isLoadingCheckin).toBe(true);
    expect(result.current.isLoadingChart).toBe(true);
    expect(result.current.isLoadingChallenges).toBe(true);
    expect(calledUrls.filter((u) => u.includes("/api/dashboard/overview"))).toEqual([
      "/api/dashboard/overview?section=hero",
      "/api/dashboard/overview?section=mission",
    ]);

    // 2. Resolve Mission -> unlocks Plan and starts Activity ONLY
    await act(async () => {
      resolveMission({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            todayStr: "2026-12-26",
            studyPlan: { todayTask: "Nhiệm vụ top" },
          },
        }),
      });
    });

    expect(result.current.isLoadingPlan).toBe(false);
    expect(result.current.currentTask).toBe("Nhiệm vụ top");
    expect(result.current.isLoadingCheckin).toBe(true);
    expect(result.current.isLoadingChart).toBe(true);
    expect(result.current.isLoadingChallenges).toBe(true);
    expect(calledUrls.filter((u) => u.includes("/api/dashboard/overview"))).toEqual([
      "/api/dashboard/overview?section=hero",
      "/api/dashboard/overview?section=mission",
      "/api/dashboard/overview?section=activity",
    ]);

    // 3. Resolve Activity -> unlocks Chart & Checkin and starts Quests
    await act(async () => {
      resolveActivity({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            todayStr: "2026-12-26",
            checkin: {
              isCheckedInToday: true,
              activeDaysInWeek: ["2026-12-26"],
              checkedInDaysInWeek: ["2026-12-26"],
            },
            skillPractice: { skills: { dictation: { "2026-12-26": 10 } }, dates: ["2026-12-26"] },
          },
        }),
      });
    });

    expect(result.current.isLoadingCheckin).toBe(false);
    expect(result.current.isLoadingChart).toBe(false);
    expect(result.current.isLoadingChallenges).toBe(true);
    expect(calledUrls.filter((u) => u.includes("/api/dashboard/overview"))).toEqual([
      "/api/dashboard/overview?section=hero",
      "/api/dashboard/overview?section=mission",
      "/api/dashboard/overview?section=activity",
      "/api/dashboard/overview?section=quests",
    ]);

    // 4. Resolve Quests -> unlocks bottom quests
    await act(async () => {
      resolveQuests({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            todayStr: "2026-12-26",
            challenges: [{ id: "learn_words", title: "Học 5 từ", progress: 3, target: 5, xpReward: 15, coinReward: 10 }],
          },
        }),
      });
    });

    expect(result.current.isLoadingChallenges).toBe(false);
    expect(result.current.displayChallenges[0].progress).toBe(3);
  });

  it("keeps loading lower boxes via afterAbove even when top Hero section errors", async () => {
    const calledUrls: string[] = [];

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        calledUrls.push(url);
        if (url === "/api/dashboard/overview?section=hero") {
          throw new Error("Simulated Hero DB failure");
        }
        if (url === "/api/dashboard/overview?section=mission") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: { todayStr: "2026-12-26", studyPlan: { todayTask: "Nhiệm vụ vẫn tải" } },
            }),
          };
        }
        if (url === "/api/dashboard/overview?section=activity") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: {
                todayStr: "2026-12-26",
                checkin: { isCheckedInToday: false, activeDaysInWeek: [], checkedInDaysInWeek: [] },
                skillPractice: { skills: {}, dates: ["2026-12-26"] },
              },
            }),
          };
        }
        if (url === "/api/dashboard/overview?section=quests") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: {
                todayStr: "2026-12-26",
                challenges: [{ id: "learn_words", title: "Học 5 từ", progress: 2, target: 5, xpReward: 15, coinReward: 10 }],
              },
            }),
          };
        }
        return { ok: true, json: async () => ({ success: false }) };
      })
    );

    const { result } = renderHook(() => useDashboardOverview());
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.isLoadingHero).toBe(false);
    expect(result.current.isLoadingPlan).toBe(false);
    expect(result.current.currentTask).toBe("Nhiệm vụ vẫn tải");
    expect(result.current.isLoadingChallenges).toBe(false);
    expect(result.current.displayChallenges[0].progress).toBe(2);
    expect(calledUrls.filter((u) => u.includes("/api/dashboard/overview"))).toEqual([
      "/api/dashboard/overview?section=hero",
      "/api/dashboard/overview?section=mission",
      "/api/dashboard/overview?section=activity",
      "/api/dashboard/overview?section=quests",
    ]);
  });

  it("enforces afterAbove, inOrder, and topDown utilities including a simulated 3s top-box delay", async () => {
    // 1. topDown render gate: when box 0 is loading, NO lower box renders even if finished
    const blockedGate = topDown([true, false, false, false, false, false]);
    expect([0, 1, 2, 3, 4, 5].map(blockedGate)).toEqual([false, false, false, false, false, false]);

    const partialGate = topDown([false, false, true, false, false, false]);
    expect([0, 1, 2, 3, 4, 5].map(partialGate)).toEqual([true, true, false, false, false, false]);

    const doneGate = topDown([false, false, false, false, false, false]);
    expect([0, 1, 2, 3, 4, 5].map(doneGate)).toEqual([true, true, true, true, true, true]);

    // 2. afterAbove strictly waits for upper promise before invoking lower loader (even if upper rejects)
    const events: string[] = [];
    const upper = new Promise<void>((_, reject) => setTimeout(() => reject(new Error("fail")), 5));
    const lowerResult = await afterAbove(upper, async () => {
      events.push("lower_ran_after_upper");
      return "ok";
    });
    expect(lowerResult).toBe("ok");
    expect(events).toEqual(["lower_ran_after_upper"]);

    // 3. inOrder runs in parallel but settles strictly after above
    const aboveFast = new Promise<string>((r) => setTimeout(() => r("top"), 15));
    const mineInstant = Promise.resolve("bottom");
    await expect(inOrder(aboveFast, mineInstant)).resolves.toBe("bottom");
  });

  it("renders all named Dashboard<Section>Skeletons and DashboardLoading with existing borders & immediate CTA", () => {
    const { container } = render(
      <div>
        <DashboardHeroGreetingSkeleton />
        <DashboardMissionDeckSkeleton withCardBorder />
        <DashboardSkillChartSkeleton />
        <DashboardAiTutorSkeleton />
        <DashboardQuickActionsSkeleton />
        <DashboardStreakStudioSkeleton />
        <DashboardLeaderboardSkeleton />
        <DashboardDailyQuestsSkeleton />
      </div>
    );

    expect(screen.getByRole("link", { name: "Học bài hôm nay" }).getAttribute("href")).toBe(
      "/study/listening-speaking"
    );
    expect(screen.getByText("Thời lượng luyện tập trong tuần")).toBeTruthy();
    expect(screen.getByText("Hỏi nhanh AI")).toBeTruthy();
    expect(screen.getByText("Luyện nhanh 1 chạm")).toBeTruthy();
    expect(screen.getByText("Điểm danh hằng ngày")).toBeTruthy();
    expect(screen.getByText("Bảng xếp hạng")).toBeTruthy();
    expect(screen.getByText("Nhiệm vụ hôm nay")).toBeTruthy();
    expect(container.querySelector(".border-theme-strong")).not.toBeNull();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(8);

    const { container: loadingTree } = render(<DashboardLoading />);
    expect(loadingTree.querySelector(".border-theme-strong")).not.toBeNull();
    expect(loadingTree.querySelector("svg[height='252']")).not.toBeNull();
    expect(screen.getAllByRole("link", { name: "Học bài hôm nay" }).length).toBeGreaterThanOrEqual(1);
  });
});
