import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(),
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn().mockResolvedValue(false),
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(),
}));

vi.mock("@/infrastructure/cache/memoryCache", () => ({
  memoryCache: {
    get: vi.fn().mockReturnValue(null),
    set: vi.fn(),
    del: vi.fn(),
  },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: {
    $transaction: vi.fn(),
    profile: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    studyPlan: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    dailyTask: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      createMany: vi.fn(),
      deleteMany: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    dailySkillPractice: {
      findFirst: vi.fn(),
      upsert: vi.fn(),
    },
    purchaseLog: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
    },
  },
  handlePrismaError: vi.fn((err: unknown) => {
    const code = (err as { code?: string })?.code;
    if (code === "P1001" || code === "P1002" || code === "P1008" || code === "P1017") {
      return { error: "Hệ thống CSDL tạm thời bận.", status: 503 };
    }
    return { error: err instanceof Error ? err.message : "Database error", status: 500 };
  }),
}));

import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { prisma } from "@/infrastructure/database/prisma";

import { GET as getOnboardingStatus } from "@/app/api/onboarding/status/route";
import { POST as completeOnboarding } from "@/app/api/onboarding/complete/route";
import { POST as generateStudyPlan } from "@/app/api/study-plan/generate/route";
import { POST as toggleTaskComplete } from "@/app/api/study-plan/task-complete/route";
import { GET as getShopInventory } from "@/app/api/shop/inventory/route";
import { POST as purchaseShopItem } from "@/app/api/shop/purchase/route";
import { POST as equipShopItem } from "@/app/api/shop/equip/route";
import { GET as getUserProfile, POST as postUserProfile } from "@/app/api/user/profile/route";
import { GET as getProfileOverview } from "@/app/api/user/profile/overview/route";
import { useStudyPlanStore } from "@/stores/studyPlanStore";
import { useUserStore } from "@/stores/userStore";

describe("Profile / Settings / Shop / Onboarding P0 & P1 Remediation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isDistributedRateLimited).mockResolvedValue(false);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("PS-01: Onboarding fail-closed 503, JSON 400 & Rate Limiting", () => {
    it("GET /api/onboarding/status rejects unauth (401), rate limit (429), and DB outage (503) with no-store", async () => {
      vi.mocked(getAuthenticatedUserId).mockResolvedValue(null);
      const r401 = await getOnboardingStatus(new Request("http://localhost:3000/api/onboarding/status"));
      expect(r401.status).toBe(401);
      expect(r401.headers.get("Cache-Control")).toBe("private, no-store");

      vi.mocked(getAuthenticatedUserId).mockResolvedValue("u_onb_1");
      vi.mocked(isDistributedRateLimited).mockResolvedValueOnce(true);
      const r429 = await getOnboardingStatus(new Request("http://localhost:3000/api/onboarding/status"));
      expect(r429.status).toBe(429);
      expect(r429.headers.get("Cache-Control")).toBe("private, no-store");

      vi.mocked(prisma.studyPlan.findUnique).mockRejectedValueOnce({ code: "P1001" });
      const r503 = await getOnboardingStatus(new Request("http://localhost:3000/api/onboarding/status"));
      expect(r503.status).toBe(503);
      expect(r503.headers.get("Cache-Control")).toBe("private, no-store");
    });

    it("POST /api/onboarding/complete rejects malformed JSON (400), rate limit (429), and DB outage (503)", async () => {
      vi.mocked(getAuthenticatedUserId).mockResolvedValue("u_onb_2");

      const r400 = await completeOnboarding(
        new Request("http://localhost:3000/api/onboarding/complete", {
          method: "POST",
          body: "{not-json",
        })
      );
      expect(r400.status).toBe(400);
      expect(r400.headers.get("Cache-Control")).toBe("private, no-store");

      vi.mocked(isDistributedRateLimited).mockResolvedValueOnce(true);
      const r429 = await completeOnboarding(
        new Request("http://localhost:3000/api/onboarding/complete", {
          method: "POST",
          body: JSON.stringify({ mode: "quick_goal" }),
        })
      );
      expect(r429.status).toBe(429);

      vi.mocked(prisma.$transaction).mockRejectedValueOnce({ code: "P1001" });
      const r503 = await completeOnboarding(
        new Request("http://localhost:3000/api/onboarding/complete", {
          method: "POST",
          body: JSON.stringify({ mode: "quick_goal", selectedLevel: "B1" }),
        })
      );
      expect(r503.status).toBe(503);
      expect(r503.headers.get("Cache-Control")).toBe("private, no-store");
    });
  });

  describe("PS-02: Study Plan Generate & Task Completion", () => {
    it("generate returns ephemeral guest plan without touching Prisma, and returns 400/429/503 cleanly for auth user", async () => {
      vi.mocked(getAuthenticatedUserId).mockResolvedValue(null);
      const guestRes = await generateStudyPlan(
        new Request("http://localhost:3000/api/study-plan/generate", {
          method: "POST",
          body: JSON.stringify({ targetExam: "TOEIC", targetScore: 750 }),
        })
      );
      const guestJson = await guestRes.json();
      expect(guestRes.status).toBe(200);
      expect(guestJson.guest).toBe(true);
      expect(guestRes.headers.get("Cache-Control")).toBe("private, no-store");
      expect(prisma.$transaction).not.toHaveBeenCalled();

      vi.mocked(getAuthenticatedUserId).mockResolvedValue("u_plan_1");
      vi.mocked(isDistributedRateLimited).mockResolvedValueOnce(true);
      const r429 = await generateStudyPlan(
        new Request("http://localhost:3000/api/study-plan/generate", {
          method: "POST",
          body: JSON.stringify({ targetExam: "TOEIC" }),
        })
      );
      expect(r429.status).toBe(429);

      const r400 = await generateStudyPlan(
        new Request("http://localhost:3000/api/study-plan/generate", {
          method: "POST",
          body: "bad-json",
        })
      );
      expect(r400.status).toBe(400);

      vi.mocked(prisma.profile.upsert).mockRejectedValueOnce({ code: "P1001" });
      const r503 = await generateStudyPlan(
        new Request("http://localhost:3000/api/study-plan/generate", {
          method: "POST",
          body: JSON.stringify({ targetExam: "TOEIC" }),
        })
      );
      expect(r503.status).toBe(503);
      expect(r503.headers.get("Cache-Control")).toBe("private, no-store");
    });

    it("task-complete validates payload (400), rate limit (429), and DB outage (503)", async () => {
      vi.mocked(getAuthenticatedUserId).mockResolvedValue("u_task_1");

      const badJson = await toggleTaskComplete(
        new Request("http://localhost:3000/api/study-plan/task-complete", {
          method: "POST",
          body: "{",
        })
      );
      expect(badJson.status).toBe(400);

      const nonBool = await toggleTaskComplete(
        new Request("http://localhost:3000/api/study-plan/task-complete", {
          method: "POST",
          body: JSON.stringify({ taskId: "t_1", isCompleted: "yes" }),
        })
      );
      expect(nonBool.status).toBe(400);

      vi.mocked(isDistributedRateLimited).mockResolvedValueOnce(true);
      const r429 = await toggleTaskComplete(
        new Request("http://localhost:3000/api/study-plan/task-complete", {
          method: "POST",
          body: JSON.stringify({ taskId: "t_1", isCompleted: true }),
        })
      );
      expect(r429.status).toBe(429);

      vi.mocked(prisma.dailyTask.findUnique).mockRejectedValueOnce({ code: "P1001" });
      const r503 = await toggleTaskComplete(
        new Request("http://localhost:3000/api/study-plan/task-complete", {
          method: "POST",
          body: JSON.stringify({ taskId: "t_1", isCompleted: true }),
        })
      );
      expect(r503.status).toBe(503);
    });
  });

  describe("PS-03: Shop Inventory, Purchase & Equip Contracts", () => {
    it("inventory returns doubleXpUntil ISO and fails closed 503 with private, no-store on P1001", async () => {
      vi.mocked(getAuthenticatedUserId).mockResolvedValue("u_shop_1");
      vi.mocked(prisma.profile.findUnique).mockResolvedValueOnce({
        coins: 450,
        streakFreezes: 1,
        doubleXpUntil: new Date("2026-12-16T00:00:00.000Z"),
        activeAvatarFrame: "frame_1",
        activeChatBubble: null,
      } as any);
      vi.mocked(prisma.purchaseLog.findMany).mockResolvedValueOnce([]);

      const ok = await getShopInventory(new Request("http://localhost:3000/api/shop/inventory"));
      const json = await ok.json();
      expect(ok.status).toBe(200);
      expect(ok.headers.get("Cache-Control")).toBe("private, no-store");
      expect(json.doubleXpUntil).toBe("2026-12-16T00:00:00.000Z");

      vi.mocked(prisma.profile.findUnique).mockRejectedValueOnce({ code: "P1001" });
      const r503 = await getShopInventory(new Request("http://localhost:3000/api/shop/inventory"));
      expect(r503.status).toBe(503);
    });

    it("purchase blocks energy_boost (400), malformed JSON (400), rate limits (429), and DB outage (503)", async () => {
      vi.mocked(getAuthenticatedUserId).mockResolvedValue("u_shop_2");
      const rBad = await purchaseShopItem(
        new Request("http://localhost:3000/api/shop/purchase", { method: "POST", body: "bad" })
      );
      expect(rBad.status).toBe(400);

      const rLocked = await purchaseShopItem(
        new Request("http://localhost:3000/api/shop/purchase", {
          method: "POST",
          body: JSON.stringify({ itemId: "energy_boost" }),
        })
      );
      expect(rLocked.status).toBe(400);

      vi.mocked(isDistributedRateLimited).mockResolvedValueOnce(true);
      const r429 = await purchaseShopItem(
        new Request("http://localhost:3000/api/shop/purchase", {
          method: "POST",
          body: JSON.stringify({ itemId: "streak_freeze" }),
        })
      );
      expect(r429.status).toBe(429);

      vi.mocked(prisma.$transaction).mockRejectedValueOnce({ code: "P1001" });
      const r503 = await purchaseShopItem(
        new Request("http://localhost:3000/api/shop/purchase", {
          method: "POST",
          body: JSON.stringify({ itemId: "streak_freeze" }),
        })
      );
      expect(r503.status).toBe(503);
    });

    it("equip requires boolean equip (400), returns synced cosmetics in data, and handles rate limit / DB 503", async () => {
      vi.mocked(getAuthenticatedUserId).mockResolvedValue("u_equip_1");

      const badEquip = await equipShopItem(
        new Request("http://localhost:3000/api/shop/equip", {
          method: "POST",
          body: JSON.stringify({ itemId: "golden_badge", equip: "yes" }),
        })
      );
      expect(badEquip.status).toBe(400);

      vi.mocked(prisma.purchaseLog.findFirst).mockResolvedValueOnce({ id: "log_1" } as any);
      vi.mocked(prisma.$transaction).mockResolvedValueOnce([
        { id: "u_equip_1", avatarEmoji: "👑", activeAvatarFrame: null, activeChatBubble: null },
        { count: 1 },
        { count: 1 },
      ] as any);

      const okRes = await equipShopItem(
        new Request("http://localhost:3000/api/shop/equip", {
          method: "POST",
          body: JSON.stringify({ itemId: "golden_badge", equip: true }),
        })
      );
      const okJson = await okRes.json();
      expect(okRes.status).toBe(200);
      expect(okJson.data).toEqual({
        avatarEmoji: "👑",
        activeAvatarFrame: null,
        activeChatBubble: null,
      });

      vi.mocked(isDistributedRateLimited).mockResolvedValueOnce(true);
      const r429 = await equipShopItem(
        new Request("http://localhost:3000/api/shop/equip", {
          method: "POST",
          body: JSON.stringify({ itemId: "golden_badge", equip: true }),
        })
      );
      expect(r429.status).toBe(429);

      vi.mocked(prisma.purchaseLog.findFirst).mockRejectedValueOnce({ code: "P1001" });
      const r503 = await equipShopItem(
        new Request("http://localhost:3000/api/shop/equip", {
          method: "POST",
          body: JSON.stringify({ itemId: "golden_badge", equip: true }),
        })
      );
      expect(r503.status).toBe(503);
    });
  });

  describe("PS-04: User Profile Preferences Merge, Fail-Closed 503 & Store Isolation", () => {
    it("GET /api/user/profile & /api/user/profile/overview return 503 no-store on P1001 and 429 when limited", async () => {
      vi.mocked(getAuthenticatedUserId).mockResolvedValue("u_prof_1");
      vi.mocked(prisma.profile.findUnique).mockRejectedValueOnce({ code: "P1001" });
      const rGet = await getUserProfile(new Request("http://localhost:3000/api/user/profile"));
      expect(rGet.status).toBe(503);
      expect(rGet.headers.get("Cache-Control")).toBe("private, no-store");

      vi.mocked(prisma.profile.findUnique).mockRejectedValueOnce({ code: "P1001" });
      const rOv = await getProfileOverview(new Request("http://localhost:3000/api/user/profile/overview"));
      expect(rOv.status).toBe(503);
      expect(rOv.headers.get("Cache-Control")).toBe("private, no-store");

      vi.mocked(isDistributedRateLimited).mockResolvedValueOnce(true);
      const r429 = await getProfileOverview(new Request("http://localhost:3000/api/user/profile/overview"));
      expect(r429.status).toBe(429);
    });

    it("POST /api/user/profile rejects invalid avatarUrl (400) and shallow-merges existing preferences keys", async () => {
      vi.mocked(getAuthenticatedUserId).mockResolvedValue("u_prof_2");

      const rBadAvatar = await postUserProfile(
        new Request("http://localhost:3000/api/user/profile", {
          method: "POST",
          body: JSON.stringify({ avatarUrl: "javascript:alert(1)" }),
        })
      );
      expect(rBadAvatar.status).toBe(400);

      vi.mocked(prisma.profile.findUnique).mockResolvedValueOnce({
        preferences: { hideFromLeaderboard: true, darkMode: true, dailyGoal: 20 },
      } as any);
      vi.mocked(prisma.profile.upsert).mockImplementationOnce((async (args: any) => ({
        id: "u_prof_2",
        preferences: args.update.preferences,
      })) as any);

      const okRes = await postUserProfile(
        new Request("http://localhost:3000/api/user/profile", {
          method: "POST",
          body: JSON.stringify({ preferences: { dailyMinutes: 45 } }),
        })
      );
      const okJson = await okRes.json();
      expect(okRes.status).toBe(200);
      expect(okJson.data.preferences).toEqual({
        hideFromLeaderboard: true,
        darkMode: true,
        dailyGoal: 20,
        dailyMinutes: 45,
      });
    });

    it("useStudyPlanStore & useUserStore.logout() isolate plan/settings storage and block fake auth fallback", async () => {
      const storage = new Map<string, string>();
      vi.stubGlobal("window", {
        location: { href: "/" },
      });
      vi.stubGlobal("localStorage", {
        getItem: (k: string) => storage.get(k) ?? null,
        setItem: (k: string, v: string) => {
          storage.set(k, String(v));
        },
        removeItem: (k: string) => {
          storage.delete(k);
        },
        key: (i: number) => Array.from(storage.keys())[i] ?? null,
        get length() {
          return storage.size;
        },
      });
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: false }), { status: 500 }))
      );

      useUserStore.setState({
        user: { id: "user_A", email: "a@test.com", fullName: "User A", totalXp: 100, coins: 50, level: 1, streak: 1, minutesStudied: 0, title: "Tân Binh" } as any,
        isAuthenticated: true,
        hasCheckedSession: true,
      });

      const failedAuthPlan = await useStudyPlanStore.getState().generatePlan({
        targetExam: "IELTS",
        targetScore: 7,
        targetDate: "2027-01-01",
      });
      expect(failedAuthPlan).toBe(false);
      expect(useStudyPlanStore.getState().plan).toBeNull();

      useStudyPlanStore.getState().setPlan({
        id: "p_a",
        userId: "user_A",
        targetExam: "IELTS",
        targetScore: 7,
        targetDate: "2027-01-01",
        currentLevel: "B1",
        weeklyHours: 10,
        dailyTasks: [],
      });
      storage.set("xp_user_settings_user_A", JSON.stringify({ darkMode: true }));
      storage.set("xp_daily_challenges_user_A", JSON.stringify([]));

      await useUserStore.getState().logout();
      await vi.waitFor(() => {
        expect(useStudyPlanStore.getState().plan).toBeNull();
      });

      expect(storage.has("xp_user_settings_user_A")).toBe(false);
      expect(storage.has("xp_daily_challenges_user_A")).toBe(false);
      expect(storage.has("xp_voca_study_plan_user_A")).toBe(false);
    });
  });
});
