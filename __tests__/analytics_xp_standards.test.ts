import { describe, it, expect, beforeEach, vi } from "vitest";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { invalidateDashboardCache, invalidateAnalyticsCache } from "@/infrastructure/cache/dashboardCache";
import { getLocalDateString } from "@/shared/utils/dateUtils";

// Hoist mocks
const { mockPrisma, mockAuth } = vi.hoisted(() => {
  const mPrisma: any = {
    profile: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      upsert: vi.fn(),
      count: vi.fn(),
    },
    dailySkillPractice: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      upsert: vi.fn(),
    },
    listeningProgress: {
      findMany: vi.fn(),
    },
    $queryRaw: vi.fn(),
    $transaction: vi.fn(async (arg: any) => {
      if (typeof arg === "function") return arg(mPrisma);
      return Promise.all(arg);
    }),
  };
  return {
    mockPrisma: mPrisma,
    mockAuth: {
      userId: null as string | null,
    },
  };
});

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T>(fn: () => Promise<T>) => await fn(),
  handlePrismaError: (e: any) => ({ error: e.message, status: 500 }),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

// Route Handlers
import { GET as getAnalytics } from "@/app/api/user/analytics/route";
import { POST as postActivityAward } from "@/app/api/user/activity-award/route";
import { GET as getSkillPractice } from "@/app/api/user/skill-practice/route";
import { POST as postUserProfile } from "@/app/api/user/profile/route";

describe("Analytics & Experience Points Performance Standards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    memoryCache.invalidatePattern(".*");
    mockAuth.userId = null;
  });

  describe("1. Cache Invalidation Engine for Analytics & Dashboard", () => {
    it("should invalidate both dashboard and analytics caches when invalidateDashboardCache is called", () => {
      const userId = "learner_007";
      const todayStr = getLocalDateString(new Date());

      const dashKey = `dashboard_overview:${userId}:${todayStr}`;
      const analyticsKey = `analytics:${userId}:${todayStr}`;
      const otherKey = `dashboard_overview:other_user:${todayStr}`;

      memoryCache.set(dashKey, { test: "dash" }, 60);
      memoryCache.set(analyticsKey, { test: "analytics" }, 60);
      memoryCache.set(otherKey, { test: "keep" }, 60);

      expect(memoryCache.has(dashKey)).toBe(true);
      expect(memoryCache.has(analyticsKey)).toBe(true);
      expect(memoryCache.has(otherKey)).toBe(true);

      invalidateDashboardCache(userId);

      expect(memoryCache.has(dashKey)).toBe(false);
      expect(memoryCache.has(analyticsKey)).toBe(false);
      expect(memoryCache.has(otherKey)).toBe(true);
    });

    it("should allow independent invalidation of analytics cache via invalidateAnalyticsCache", () => {
      const userId = "learner_008";
      const todayStr = getLocalDateString(new Date());

      const dashKey = `dashboard_overview:${userId}:${todayStr}`;
      const analyticsKey = `analytics:${userId}:${todayStr}`;

      memoryCache.set(dashKey, { test: "dash" }, 60);
      memoryCache.set(analyticsKey, { test: "analytics" }, 60);

      invalidateAnalyticsCache(userId);

      expect(memoryCache.has(analyticsKey)).toBe(false);
      expect(memoryCache.has(dashKey)).toBe(true);
    });
  });

  describe("2. Single Root Query for Analytics (GET /api/user/analytics)", () => {
    it("should execute exactly 1 single root query on Profile with selective projections", async () => {
      const userId = "analytics_user_1";
      mockAuth.userId = userId;

      const today = new Date();
      const todayStr = getLocalDateString(today);

      mockPrisma.profile.findUnique.mockResolvedValueOnce({
        totalXp: 1500,
        minutesStudied: 220,
        currentStreak: 10,
        longestStreak: 15,
        dailySkillPractices: [
          { skill: "dictation", date: todayStr, minutes: 20, xpEarned: 50 },
          { skill: "shadowing", date: todayStr, minutes: 15, xpEarned: 35 },
        ],
        examAttempts: [
          { startedAt: today, totalScore: 85 },
        ],
        listeningProgresses: [
          { lastPracticedAt: today, timeSpent: 300 },
        ],
        _count: {
          vocabularies: 120,
        },
      });

      // Mock scalar raw query returning exactly 2 users ahead in weekly ranking
      mockPrisma.$queryRaw.mockResolvedValueOnce([{ count: 2 }]);

      const res = await getAnalytics(new Request("http://localhost/api/user/analytics"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(res.headers.get("X-Cache")).toBe("MISS");

      // Verify Single Root Query: exactly 1 database call to profile.findUnique
      expect(mockPrisma.profile.findUnique).toHaveBeenCalledTimes(1);
      const queryArgs = mockPrisma.profile.findUnique.mock.calls[0][0];
      expect(queryArgs.where).toEqual({ id: userId });
      expect(queryArgs.select.dailySkillPractices).toBeDefined();
      expect(queryArgs.select.examAttempts).toBeDefined();
      expect(queryArgs.select.listeningProgresses).toBeDefined();
      expect(queryArgs.select._count).toBeDefined();

      // Verify raw scalar COUNT query was used instead of full-table groupBy
      expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);

      // Verify payload shapes
      expect(json.data.stats.weeklyRank).toBe("#3");
      expect(json.data.stats.totalXp).toBe(1500);
      expect(json.data.stats.wordsLearned).toBe(120);
      expect(json.data.stats.minutesStudied).toBe(220);
      expect(json.data.stats.currentStreak).toBe(10);
      expect(json.data.stats.longestStreak).toBe(15);
      expect(json.data.series.dates).toHaveLength(7);
      expect(json.data.series.isoDates).toHaveLength(7);
      expect(json.data.series.dates[6]).toBe("Hôm nay");
      expect(json.data.series.isoDates.every((iso: string) => iso <= todayStr)).toBe(true);
      expect(json.data.series.minutesSeries).toHaveLength(7);
      expect(json.data.series.xpSeries).toHaveLength(7);
      expect(json.data.perSkill.dictation.minutes).toHaveLength(7);
      expect(json.data.perSkill.dictation.xp).toHaveLength(7);
      expect(json.data.heatmap.weeks).toHaveLength(24);
    });

    it("should return honest unranked '--' and 0 streak for guest/local_user without future chart dates", async () => {
      mockAuth.userId = null;
      const todayStr = getLocalDateString(new Date());

      const res = await getAnalytics(new Request("http://localhost/api/user/analytics"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.stats.weeklyRank).toBe("--");
      expect(json.data.stats.currentStreak).toBe(0);
      expect(json.data.stats.longestStreak).toBe(0);
      expect(json.data.series.dates).toHaveLength(7);
      expect(json.data.series.dates[6]).toBe("Hôm nay");
      expect(json.data.series.isoDates.every((iso: string) => iso <= todayStr)).toBe(true);
    });

    it("should return cached response with X-Cache HIT on subsequent calls without querying DB", async () => {
      const userId = "analytics_cache_user";
      mockAuth.userId = userId;

      mockPrisma.profile.findUnique.mockResolvedValueOnce({
        totalXp: 500,
        minutesStudied: 80,
        currentStreak: 3,
        longestStreak: 5,
        dailySkillPractices: [],
        examAttempts: [],
        listeningProgresses: [],
        _count: { vocabularies: 25 },
      });
      mockPrisma.profile.count.mockResolvedValueOnce(0);

      const res1 = await getAnalytics(new Request("http://localhost/api/user/analytics"));
      expect(res1.headers.get("X-Cache")).toBe("MISS");
      expect(mockPrisma.profile.findUnique).toHaveBeenCalledTimes(1);

      // Subsequent call should HIT in-memory cache
      const res2 = await getAnalytics(new Request("http://localhost/api/user/analytics"));
      expect(res2.headers.get("X-Cache")).toBe("HIT");
      expect(mockPrisma.profile.findUnique).toHaveBeenCalledTimes(1);
    });

    it("aligns Asia/Ho_Chi_Minh date buckets and weekly rank during UTC evening rollover (18:49Z = 01:49 +07:00)", async () => {
      vi.useFakeTimers();
      try {
        vi.setSystemTime(new Date("2026-12-05T18:49:38Z"));
        const userId = "analytics_utc_rollover_user";
        mockAuth.userId = userId;
        const vnToday = getLocalDateString(new Date()); // "2026-12-06"

        mockPrisma.profile.findUnique.mockResolvedValueOnce({
          totalXp: 500,
          minutesStudied: 60,
          currentStreak: 1,
          longestStreak: 1,
          dailySkillPractices: [
            { skill: "dictation", date: vnToday, minutes: 20, xpEarned: 50 },
          ],
          examAttempts: [],
          listeningProgresses: [],
          _count: { vocabularies: 10 },
        });
        mockPrisma.$queryRaw.mockResolvedValueOnce([{ count: 0 }]);

        const res = await getAnalytics(new Request("http://localhost/api/user/analytics"));
        const json = await res.json();

        expect(res.status).toBe(200);
        expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);
        expect(json.data.stats.weeklyRank).toBe("#1");
        expect(json.data.series.isoDates[6]).toBe(vnToday);
      } finally {
        vi.useRealTimers();
      }
    });

    it("separates today (index 6) from yesterday (index 5) across 7 non-overlapping 30-day buckets", async () => {
      vi.useFakeTimers();
      try {
        vi.setSystemTime(new Date("2026-12-10T05:00:00Z")); // 12:00 +07:00
        const userId = "analytics_7_bucket_split";
        mockAuth.userId = userId;

        mockPrisma.profile.findUnique.mockResolvedValueOnce({
          totalXp: 250,
          minutesStudied: 70,
          currentStreak: 2,
          longestStreak: 2,
          dailySkillPractices: [
            { skill: "dictation", date: "2026-12-10", minutes: 15, xpEarned: 40 }, // Today -> index 6
            { skill: "dictation", date: "2026-12-09", minutes: 25, xpEarned: 60 }, // Yesterday (-1) -> index 5
            { skill: "dictation", date: "2026-11-11", minutes: 10, xpEarned: 20 }, // -29 -> index 0
            { skill: "dictation", date: "2026-11-10", minutes: 99, xpEarned: 99 }, // -30 (outside 30d window)
            { skill: "dictation", date: "2026-12-11", minutes: 88, xpEarned: 88 }, // +1 (future excluded)
          ],
          examAttempts: [],
          listeningProgresses: [],
          _count: { vocabularies: 5 },
        });
        mockPrisma.$queryRaw.mockResolvedValueOnce([{ count: 0 }]);

        const res = await getAnalytics(new Request("http://localhost/api/user/analytics"));
        const json = await res.json();

        expect(res.status).toBe(200);
        expect(json.data.series.dates).toHaveLength(7);
        expect(json.data.series.minutesSeries).toEqual([10, 0, 0, 0, 0, 25, 15]);
        expect(json.data.series.xpSeries).toEqual([20, 0, 0, 0, 0, 60, 40]);
        expect(json.data.perSkill.dictation.minutes).toEqual([10, 0, 0, 0, 0, 25, 15]);
        expect(json.data.perSkill.dictation.xp).toEqual([20, 0, 0, 0, 0, 60, 40]);
      } finally {
        vi.useRealTimers();
      }
    });

    it("fails closed with HTTP 500 and Cache-Control no-store without caching when unexpected exception occurs", async () => {
      mockAuth.userId = "analytics_fallback_7";
      mockPrisma.profile.findUnique.mockImplementationOnce(() => {
        throw new Error("Unexpected parsing error");
      });

      const res = await getAnalytics(new Request("http://localhost/api/user/analytics"));
      const json = await res.json();
      const todayKey = `analytics:analytics_fallback_7:${getLocalDateString(new Date())}`;

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(res.headers.get("Cache-Control")).toContain("no-store");
      expect(memoryCache.get(todayKey)).toBeNull();
    });

    it("DS-06: fails closed with HTTP 503 and Cache-Control no-store without caching when database is unavailable (P1001)", async () => {
      mockAuth.userId = "analytics_p1001_user";
      const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
      mockPrisma.profile.findUnique.mockRejectedValueOnce(p1001);

      const res = await getAnalytics(new Request("http://localhost/api/user/analytics"));
      const json = await res.json();
      const todayKey = `analytics:analytics_p1001_user:${getLocalDateString(new Date())}`;

      expect(res.status).toBe(503);
      expect(json.success).toBe(false);
      expect(res.headers.get("Cache-Control")).toContain("no-store");
      expect(memoryCache.get(todayKey)).toBeNull();
    });

    it("DS-02: returns '--' for weeklyRank when weekly XP is 0 (even with high all-time XP) and aligns positive rank Mon-Sun", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-09T10:00:00Z")); // Wednesday +07:00
      try {
        // Case A: weekly XP === 0 -> never fallback to all-time rank
        mockAuth.userId = "zero_weekly_xp_user";
        mockPrisma.profile.findUnique.mockResolvedValueOnce({
          totalXp: 99000,
          minutesStudied: 2500,
          currentStreak: 0,
          longestStreak: 30,
          dailySkillPractices: [
            { skill: "vocab", date: "2026-12-02", minutes: 20, xpEarned: 50 }, // last week
          ],
          examAttempts: [],
          listeningProgresses: [],
          _count: { vocabularies: 40 },
        });
        const resZero = await getAnalytics(new Request("http://localhost/api/user/analytics"));
        const jsonZero = await resZero.json();
        expect(resZero.status).toBe(200);
        expect(resZero.headers.get("Cache-Control")).toBe("private, no-store");
        expect(jsonZero.data.stats.weeklyRank).toBe("--");
        expect(mockPrisma.$queryRaw).not.toHaveBeenCalled();

        // Case B: weekly XP > 0 -> ranked by scalar query (Mon-Sun + tie-breaker)
        mockAuth.userId = "active_weekly_xp_user";
        mockPrisma.profile.findUnique.mockResolvedValueOnce({
          totalXp: 500,
          minutesStudied: 80,
          currentStreak: 3,
          longestStreak: 5,
          dailySkillPractices: [
            { skill: "dictation", date: "2026-12-07", minutes: 12, xpEarned: 35 }, // Monday
            { skill: "writing", date: "2026-12-09", minutes: 8, xpEarned: 25 }, // Wednesday
          ],
          examAttempts: [],
          listeningProgresses: [],
          _count: { vocabularies: 10 },
        });
        mockPrisma.$queryRaw.mockResolvedValueOnce([{ count: 4 }]);
        const resRanked = await getAnalytics(new Request("http://localhost/api/user/analytics"));
        const jsonRanked = await resRanked.json();
        expect(resRanked.status).toBe(200);
        expect(jsonRanked.data.stats.weeklyRank).toBe("#5");
        expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);
      } finally {
        vi.useRealTimers();
      }
    });

    it("DS-03: routes ai_ask into perSkill.speaking and excludes reading/system bonuses from perSkill.vocab", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-09T10:00:00Z"));
      try {
        mockAuth.userId = "ds03_canonical_skill_user";
        mockPrisma.profile.findUnique.mockResolvedValueOnce({
          totalXp: 1000,
          minutesStudied: 60,
          currentStreak: 2,
          longestStreak: 4,
          dailySkillPractices: [
            { skill: "ai_ask", date: "2026-12-09", minutes: 9, xpEarned: 30 },
            { skill: "vocab", date: "2026-12-09", minutes: 5, xpEarned: 20 },
            { skill: "reading", date: "2026-12-09", minutes: 14, xpEarned: 45 },
            { skill: "checkin", date: "2026-12-09", minutes: 0, xpEarned: 15 },
            { skill: "challenge_claim_3", date: "2026-12-09", minutes: 0, xpEarned: 50 },
            { skill: "roadmap_chest_claimed", date: "2026-12-09", minutes: 0, xpEarned: 120 },
            { skill: "placement", date: "2026-12-09", minutes: 10, xpEarned: 40 },
          ],
          examAttempts: [],
          listeningProgresses: [],
          _count: { vocabularies: 12 },
        });
        mockPrisma.$queryRaw.mockResolvedValueOnce([{ count: 0 }]);

        const res = await getAnalytics(new Request("http://localhost/api/user/analytics"));
        const json = await res.json();

        expect(res.status).toBe(200);
        // Today is bucket index 6
        expect(json.data.perSkill.speaking.minutes[6]).toBe(9);
        expect(json.data.perSkill.speaking.xp[6]).toBe(30);
        // Only real vocab stays in perSkill.vocab (5m, 20 XP), NOT reading/checkin/challenges/placement
        expect(json.data.perSkill.vocab.minutes[6]).toBe(5);
        expect(json.data.perSkill.vocab.xp[6]).toBe(20);
        // Overall weeklyRank/series still counts full earned XP cleanly
        expect(json.data.stats.weeklyRank).toBe("#1");
      } finally {
        vi.useRealTimers();
      }
    });
  });

  describe("3. Activity Award Engine (POST /api/user/activity-award)", () => {
    it("should atomically update XP, Coins and bust RAM cache", async () => {
      const userId = "learner_award_test";
      mockAuth.userId = userId;

      const todayStr = getLocalDateString(new Date());
      const cacheKey = `analytics:${userId}:${todayStr}`;
      memoryCache.set(cacheKey, { cached: "old_analytics" }, 60);
      expect(memoryCache.has(cacheKey)).toBe(true);

      mockPrisma.profile.update.mockResolvedValueOnce({
        id: userId,
        totalXp: 750, // Level 5 (threshold is 700)
        level: 4,
        title: "Explorer",
        coins: 200,
        minutesStudied: 90,
        currentStreak: 5,
        longestStreak: 8,
      });

      // Race-safe conditional level-up bonus via updateMany (D9)
      mockPrisma.profile.updateMany.mockResolvedValueOnce({ count: 1 });

      mockPrisma.dailySkillPractice.findFirst.mockResolvedValueOnce({
        id: "dsp_today",
        userId,
        date: todayStr,
      });

      mockPrisma.dailySkillPractice.upsert.mockResolvedValueOnce({
        userId,
        skill: "dictation",
        date: todayStr,
        minutes: 15,
        xpEarned: 50,
      });

      const req = new Request("http://localhost:3000/api/user/activity-award", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xp: 50, coins: 20, minutes: 15, skill: "dictation" }),
      });

      const res = await postActivityAward(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.levelUp).toBe(true);
      expect(json.data.level).toBe(5);

      // Verify that RAM cache for analytics and dashboard was automatically invalidated
      expect(memoryCache.has(cacheKey)).toBe(false);
    });
  });

  describe("4. Skill Practice & Profile Privacy Endpoints (DS-04, DS-06, PRIV-LB-01)", () => {
    it("DS-04 & DS-03: uses +07:00 boundaries, avoids 5m fake listening floor, and maps ai_ask -> speaking", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-08T18:30:00Z")); // 2026-12-09 01:30 +07:00
      try {
        mockAuth.userId = "skill_practice_vn_user";
        mockPrisma.dailySkillPractice.findMany.mockResolvedValueOnce([
          { skill: "ai_ask", date: "2026-12-09", minutes: 7, xpEarned: 25 },
          { skill: "reading", date: "2026-12-09", minutes: 15, xpEarned: 50 },
          { skill: "checkin", date: "2026-12-09", minutes: 0, xpEarned: 15 },
        ]);
        mockPrisma.listeningProgress.findMany.mockResolvedValueOnce([
          { lastPracticedAt: new Date("2026-12-09T01:00:00+07:00"), timeSpent: 20 }, // < 1 min -> round 0m, NOT forced to 5m!
        ]);

        const res = await getSkillPractice(new Request("http://localhost/api/user/skill-practice"));
        const json = await res.json();

        expect(res.status).toBe(200);
        expect(res.headers.get("Cache-Control")).toBe("private, no-store");
        expect(json.data.todayDate).toBe("2026-12-09");
        expect(json.data.skills.speaking["2026-12-09"]).toBe(7);
        expect(json.data.xpSkills.speaking["2026-12-09"]).toBe(25);
        expect(json.data.skills.dictation["2026-12-09"]).toBe(0);
        expect(json.data.skills.vocab["2026-12-09"]).toBe(0);
      } finally {
        vi.useRealTimers();
      }
    });

    it("DS-06: fails closed with HTTP 503 on GET /api/user/skill-practice when DB is unavailable", async () => {
      mockAuth.userId = "skill_practice_p1001";
      const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
      mockPrisma.dailySkillPractice.findMany.mockRejectedValueOnce(p1001);

      const res = await getSkillPractice(new Request("http://localhost/api/user/skill-practice"));
      const json = await res.json();

      expect(res.status).toBe(503);
      expect(json.success).toBe(false);
      expect(res.headers.get("Cache-Control")).toContain("no-store");
    });

    it("PRIV-LB-01: POST /api/user/profile validates and sanitizes hideFromLeaderboard and leaderboardAlias", async () => {
      mockAuth.userId = "privacy_pref_user";
      mockPrisma.profile.upsert.mockImplementationOnce(async (args: any) => ({
        id: "privacy_pref_user",
        preferences: args.update.preferences,
      }));

      const res = await postUserProfile(
        new Request("http://localhost/api/user/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            preferences: {
              hideFromLeaderboard: true,
              leaderboardAlias: "  <b>Top</b> Scholar Very Long Alias Over 32 Chars  ",
            },
          }),
        })
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(mockPrisma.profile.upsert).toHaveBeenCalledTimes(1);
      const savedPrefs = mockPrisma.profile.upsert.mock.calls[0][0].update.preferences;
      expect(savedPrefs.hideFromLeaderboard).toBe(true);
      expect(typeof savedPrefs.leaderboardAlias).toBe("string");
      expect(savedPrefs.leaderboardAlias.length).toBeLessThanOrEqual(32);
      expect(savedPrefs.leaderboardAlias).not.toContain("<");
      expect(json.data.preferences.hideFromLeaderboard).toBe(true);
    });
  });
});
