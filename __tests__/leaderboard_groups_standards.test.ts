import { describe, it, expect, beforeEach, vi } from "vitest";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { NextRequest } from "next/server";

// Hoist mocks
const { mockPrisma, mockAuth } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
    },
    group: {
      findUnique: vi.fn(),
    },
    dailySkillPractice: {
      findMany: vi.fn(),
    },
    $queryRaw: vi.fn(),
  },
  mockAuth: {
    userId: null as string | null,
  },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T>(fn: () => Promise<T>) => await fn(),
  handlePrismaError: (e: any) => ({ error: e.message, status: 500 }),
  isDatabaseUnavailableError: (e: any) => Boolean(e && (e.code === "P1001" || String(e.message).includes("Can't reach database"))),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

// Route Handlers
import { GET as getLeaderboard } from "@/app/api/leaderboard/route";
import { GET as getGroupStats } from "@/app/api/groups/[id]/stats/route";
import { getWeekDateRange, getMonthDateRange } from "@/shared/utils/dateUtils";

describe("Leaderboard, Minute Charts & Group Stats Performance Standards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    memoryCache.invalidatePattern("");
    mockAuth.userId = null;
  });

  describe("1. Leaderboard API (GET /api/leaderboard)", () => {
    it("should return cached response with X-Cache: HIT and prevent query execution", async () => {
      mockAuth.userId = "u1";
      const cacheKey = "leaderboard:week:xp:1:50";
      memoryCache.set(cacheKey, {
        success: true,
        period: "week",
        criterion: "xp",
        data: [{ id: "u1", fullName: "Top 1 XP", xp: 5000 }],
      }, 60);

      const req = new NextRequest("http://localhost:3000/api/leaderboard?period=week&criterion=xp");
      const res = await getLeaderboard(req);
      const json = await res.json();

      expect(res.headers.get("X-Cache")).toBe("HIT");
      expect(json.data[0].fullName).toBe("Top 1 XP");
      expect(mockPrisma.$queryRaw).not.toHaveBeenCalled();
      expect(mockPrisma.profile.findMany).not.toHaveBeenCalled();
    });

    it("should use distinct cache keys for criterion=time vs criterion=xp avoiding collision", async () => {
      mockAuth.userId = "u_time";
      const timeKey = "leaderboard:week:time:1:50";
      const xpKey = "leaderboard:week:xp:1:50";

      memoryCache.set(timeKey, {
        success: true,
        criterion: "time",
        data: [{ id: "u_time", fullName: "Time Leader", minutesStudied: 300, xp: 100 }],
      }, 60);

      memoryCache.set(xpKey, {
        success: true,
        criterion: "xp",
        data: [{ id: "u_xp", fullName: "XP Leader", minutesStudied: 100, xp: 2000 }],
      }, 60);

      const reqTime = new NextRequest("http://localhost:3000/api/leaderboard?period=week&criterion=time");
      const resTime = await getLeaderboard(reqTime);
      const jsonTime = await resTime.json();

      const reqXp = new NextRequest("http://localhost:3000/api/leaderboard?period=week&criterion=xp");
      const resXp = await getLeaderboard(reqXp);
      const jsonXp = await resXp.json();

      expect(jsonTime.criterion).toBe("time");
      expect(jsonTime.data[0].fullName).toBe("Time Leader");

      expect(jsonXp.criterion).toBe("xp");
      expect(jsonXp.data[0].fullName).toBe("XP Leader");
    });

    it("should query with ORDER BY periodic_minutes when criterion=time", async () => {
      mockAuth.userId = "user_a";
      mockPrisma.$queryRaw.mockResolvedValueOnce([
        { user_id: "user_a", periodic_xp: 200, periodic_minutes: 180 },
        { user_id: "user_b", periodic_xp: 500, periodic_minutes: 120 },
      ]);

      mockPrisma.profile.findMany.mockResolvedValueOnce([
        { id: "user_a", fullName: "Alice Time", username: "alice", avatarUrl: null, avatarEmoji: "🦊", totalXp: 1200, minutesStudied: 300, currentStreak: 5, level: 3 },
        { id: "user_b", fullName: "Bob XP", username: "bob", avatarUrl: null, avatarEmoji: "🐯", totalXp: 4000, minutesStudied: 200, currentStreak: 12, level: 7 },
      ]);

      const req = new NextRequest("http://localhost:3000/api/leaderboard?period=week&criterion=time");
      const res = await getLeaderboard(req);
      const json = await res.json();

      expect(json.success).toBe(true);
      expect(json.meta.criterion).toBe("time");
      expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);

      // Verify rank ordering follows periodic_minutes (Alice #1, Bob #2)
      expect(json.data[0].id).toBe("user_a");
      expect(json.data[0].rank).toBe(1);
      expect(json.data[0].minutesStudied).toBe(180);

      expect(json.data[1].id).toBe("user_b");
      expect(json.data[1].rank).toBe(2);
      expect(json.data[1].minutesStudied).toBe(120);
    });

    it("should fallback to all-time query on Profile with bounded take when period=all", async () => {
      mockPrisma.profile.findMany.mockResolvedValueOnce([
        { id: "user_all_1", fullName: "Grand Master", username: "gm", avatarUrl: null, avatarEmoji: "👑", totalXp: 99999, minutesStudied: 5000, currentStreak: 100, level: 50 },
      ]);

      const req = new NextRequest("http://localhost:3000/api/leaderboard?period=all&criterion=xp&limit=25");
      const res = await getLeaderboard(req);
      const json = await res.json();

      expect(json.success).toBe(true);
      expect(mockPrisma.profile.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 25,
          skip: 0,
          orderBy: [{ totalXp: "desc" }, { minutesStudied: "desc" }, { id: "asc" }],
        })
      );
    });

    it("PRIV-LB-01: strips id, username, avatarUrl, streak, and minutesStudied for unauthenticated guests", async () => {
      mockAuth.userId = null;
      mockPrisma.$queryRaw.mockResolvedValueOnce([
        { user_id: "priv_u1", periodic_xp: 750, periodic_minutes: 95 },
        { user_id: "priv_u2", periodic_xp: 500, periodic_minutes: 60 },
      ]);
      mockPrisma.profile.findMany.mockResolvedValueOnce([
        {
          id: "priv_u1",
          fullName: "Nguyễn Văn Minh",
          username: "minh_secret_email_prefix",
          avatarUrl: "https://cdn.example.com/private-avatar.jpg",
          avatarEmoji: "🦊",
          preferences: {},
          totalXp: 8800,
          minutesStudied: 600,
          currentStreak: 21,
          level: 10,
          title: "Tinh Anh",
        },
        {
          id: "priv_u2",
          fullName: "Ẩn Danh Thực",
          username: "secret_handle",
          avatarUrl: "https://cdn.example.com/u2.jpg",
          avatarEmoji: "🐯",
          preferences: { leaderboardAlias: "Lớp Trưởng K12" },
          totalXp: 3000,
          minutesStudied: 220,
          currentStreak: 7,
          level: 5,
          title: "Chiến Binh",
        },
      ]);

      const req = new NextRequest("http://localhost:3000/api/leaderboard?period=week&criterion=xp");
      const res = await getLeaderboard(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.data).toHaveLength(2);
      expect(json.data[0].fullName).toBe("Nguyễn V. M.");
      expect(json.data[0].displayName).toBe("Nguyễn V. M.");
      expect(json.data[0].id).toBeUndefined();
      expect(json.data[0].username).toBeUndefined();
      expect(json.data[0].avatarUrl).toBeUndefined();
      expect(json.data[0].minutesStudied).toBeUndefined();
      expect(json.data[0].streak).toBeUndefined();
      expect(json.data[0].xp).toBe(750);

      expect(json.data[1].displayName).toBe("Lớp Trưởng K12");
      expect(json.data[1].id).toBeUndefined();
    });

    it("PRIV-LB-01: hides opt-out users from public top list while preserving private currentUser for the owner", async () => {
      mockAuth.userId = "opt_out_owner";
      mockPrisma.profile.findMany.mockResolvedValueOnce([
        {
          id: "public_u1",
          fullName: "Công Khai",
          username: "pub1",
          avatarUrl: null,
          avatarEmoji: "🌟",
          preferences: { hideFromLeaderboard: false },
          totalXp: 5000,
          minutesStudied: 400,
          currentStreak: 15,
          level: 9,
        },
        {
          id: "opt_out_owner",
          fullName: "Người Dùng Riêng Tư",
          username: "private_u",
          avatarUrl: null,
          avatarEmoji: "🛡️",
          preferences: { hideFromLeaderboard: true, leaderboardAlias: "Bí Danh Riêng" },
          totalXp: 4200,
          minutesStudied: 350,
          currentStreak: 11,
          level: 8,
        },
      ]);
      mockPrisma.profile.findUnique.mockResolvedValueOnce({
        id: "opt_out_owner",
        fullName: "Người Dùng Riêng Tư",
        username: "private_u",
        avatarUrl: null,
        avatarEmoji: "🛡️",
        preferences: { hideFromLeaderboard: true, leaderboardAlias: "Bí Danh Riêng" },
        totalXp: 4200,
        minutesStudied: 350,
        currentStreak: 11,
        level: 8,
        title: "Tinh Anh",
      });
      mockPrisma.profile.count.mockResolvedValueOnce(1);

      const req = new NextRequest("http://localhost:3000/api/leaderboard?period=all&criterion=xp");
      const res = await getLeaderboard(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
      expect(json.data.map((u: any) => u.id)).toEqual(["public_u1"]);
      expect(json.currentUser).toBeTruthy();
      expect(json.currentUser.id).toBe("opt_out_owner");
      expect(json.currentUser.displayName).toBe("Bí Danh Riêng");
    });

    it("DS-06: fails closed with HTTP 503 and Cache-Control no-store without caching on DB P1001 outage", async () => {
      const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
      mockPrisma.$queryRaw.mockRejectedValueOnce(p1001);

      const req = new NextRequest("http://localhost:3000/api/leaderboard?period=week&criterion=xp");
      const res = await getLeaderboard(req);
      const json = await res.json();

      expect(res.status).toBe(503);
      expect(json.success).toBe(false);
      expect(res.headers.get("Cache-Control")).toBe("no-store");
      expect(memoryCache.get("leaderboard:week:xp:1:50")).toBeNull();
    });
  });

  describe("2. Group Minute Charts & Internal Leaderboard (GET /api/groups/[id]/stats)", () => {
    it("should return 7-day rolling minute curve and member leaderboard in exactly 2 bounded DB calls", async () => {
      mockAuth.userId = "mem_1";
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-09-24T12:00:00Z"));
      try {
        const groupId = "group_ielts_fighters";

        // 1. Group info & members query
        mockPrisma.group.findUnique.mockResolvedValueOnce({
          id: groupId,
          name: "IELTS 7.5 Fighters",
          description: "Chiến binh săn 7.5 IELTS",
          themeName: "IELTS",
          accent: "#0059bb",
          maxMembers: 50,
          createdById: "creator_1",
          createdAt: new Date(),
          members: [
            {
              userId: "mem_1",
              role: "ADMIN",
              joinedAt: new Date(),
              user: {
                id: "mem_1",
                fullName: "Admin Minh",
                username: "minh",
                avatarUrl: null,
                avatarEmoji: "🦁",
                level: 15,
                title: "Học Giả",
                totalXp: 5000,
                minutesStudied: 600,
                currentStreak: 20,
              },
            },
            {
              userId: "mem_2",
              role: "MEMBER",
              joinedAt: new Date(),
              user: {
                id: "mem_2",
                fullName: "Linh Lan",
                username: "linh",
                avatarUrl: null,
                avatarEmoji: "🌸",
                level: 10,
                title: "Tập Sự",
                totalXp: 3000,
                minutesStudied: 450,
                currentStreak: 10,
              },
            },
          ],
        });

        // 2. Daily skill practice records for group members over 7 days
        mockPrisma.dailySkillPractice.findMany.mockResolvedValueOnce([
          { userId: "mem_1", date: "2026-09-22", minutes: 45, xpEarned: 120 },
          { userId: "mem_2", date: "2026-09-22", minutes: 30, xpEarned: 80 },
          { userId: "mem_1", date: "2026-09-24", minutes: 60, xpEarned: 150 },
        ]);

        const req = new NextRequest(`http://localhost:3000/api/groups/${groupId}/stats?criterion=time`);
        const res = await getGroupStats(req, { params: Promise.resolve({ id: groupId }) });
        const json = await res.json();

        expect(json.success).toBe(true);
        expect(mockPrisma.group.findUnique).toHaveBeenCalledTimes(1);
        expect(mockPrisma.dailySkillPractice.findMany).toHaveBeenCalledTimes(1);

        // Verify Chart Structure
        expect(json.data.chart).toBeDefined();
        expect(json.data.chart.minutesSeries).toHaveLength(7);
        expect(json.data.chart.totalMinutes).toBe(135); // 45 + 30 + 60 = 135
        expect(json.data.chart.bestDayMinutes).toBe(75); // on 2026-09-22: 45 + 30 = 75

        // Verify Group Member Leaderboard
        expect(json.data.leaderboard).toHaveLength(2);
        expect(json.data.leaderboard[0].id).toBe("mem_1"); // mem_1: 105 mins, mem_2: 30 mins
        expect(json.data.leaderboard[0].rank).toBe(1);
        expect(json.data.leaderboard[0].weeklyMinutes).toBe(105);
        expect(json.data.leaderboard[1].id).toBe("mem_2");
        expect(json.data.leaderboard[1].rank).toBe(2);
        expect(json.data.leaderboard[1].weeklyMinutes).toBe(30);
      } finally {
        vi.useRealTimers();
      }
    });

    it("should serve group stats from memory cache on repeated requests", async () => {
      const groupId = "group_cached_1";
      const cacheKey = `group_stats:${groupId}:week:time`;
      memoryCache.set(cacheKey, {
        success: true,
        data: {
          group: { id: groupId, name: "Cached Group" },
          chart: { minutesSeries: [10, 20, 30, 40, 50, 60, 70], totalMinutes: 280 },
          leaderboard: [],
        },
      }, 30);

      const req = new NextRequest(`http://localhost:3000/api/groups/${groupId}/stats?criterion=time`);
      const res = await getGroupStats(req, { params: Promise.resolve({ id: groupId }) });
      const json = await res.json();

      expect(res.headers.get("X-Cache")).toBe("HIT");
      expect(json.data.group.name).toBe("Cached Group");
      expect(mockPrisma.group.findUnique).not.toHaveBeenCalled();
    });

    it("should sort group members by XP when criterion=xp", async () => {
      mockAuth.userId = "user_fast";
      const groupId = "group_xp_sort";

      mockPrisma.group.findUnique.mockResolvedValueOnce({
        id: groupId,
        name: "XP Champions",
        description: "XP race",
        themeName: "TOEIC",
        accent: "#0059bb",
        maxMembers: 50,
        createdById: "creator_2",
        createdAt: new Date(),
        members: [
          {
            userId: "user_fast",
            role: "MEMBER",
            joinedAt: new Date(),
            user: {
              id: "user_fast",
              fullName: "Fast Earner",
              username: "fast",
              avatarUrl: null,
              avatarEmoji: "⚡",
              level: 8,
              title: "Tập Sự",
              totalXp: 2000,
              minutesStudied: 50,
              currentStreak: 5,
            },
          },
          {
            userId: "user_slow",
            role: "MEMBER",
            joinedAt: new Date(),
            user: {
              id: "user_slow",
              fullName: "Slow Learner",
              username: "slow",
              avatarUrl: null,
              avatarEmoji: "🐢",
              level: 5,
              title: "Tân Binh",
              totalXp: 500,
              minutesStudied: 200,
              currentStreak: 3,
            },
          },
        ],
      });

      mockPrisma.dailySkillPractice.findMany.mockResolvedValueOnce([
        { userId: "user_fast", date: "2026-09-24", minutes: 20, xpEarned: 350 },
        { userId: "user_slow", date: "2026-09-24", minutes: 100, xpEarned: 100 },
      ]);

      const req = new NextRequest(`http://localhost:3000/api/groups/${groupId}/stats?criterion=xp`);
      const res = await getGroupStats(req, { params: Promise.resolve({ id: groupId }) });
      const json = await res.json();

      expect(json.success).toBe(true);
      // Fast earner has 350 weekly XP, Slow has 100 weekly XP
      expect(json.data.leaderboard[0].id).toBe("user_fast");
      expect(json.data.leaderboard[0].rank).toBe(1);
      expect(json.data.leaderboard[0].weeklyXp).toBe(350);

      expect(json.data.leaderboard[1].id).toBe("user_slow");
      expect(json.data.leaderboard[1].rank).toBe(2);
      expect(json.data.leaderboard[1].weeklyXp).toBe(100);
    });

    it("CM-04: fails closed with HTTP 503 on DB P1001 outage and strips Guest PII from group stats", async () => {
      const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
      mockPrisma.group.findUnique.mockRejectedValueOnce(p1001);

      const outageReq = new NextRequest("http://localhost:3000/api/groups/grp_down/stats?criterion=xp");
      const outageRes = await getGroupStats(outageReq, { params: Promise.resolve({ id: "grp_down" }) });
      expect(outageRes.status).toBe(503);

      mockAuth.userId = null;
      mockPrisma.group.findUnique.mockResolvedValueOnce({
        id: "grp_guest",
        name: "Guest Safe Group",
        description: "desc",
        themeName: "IELTS",
        accent: "brand",
        maxMembers: 50,
        createdById: "c1",
        createdAt: new Date(),
        members: [
          {
            userId: "mem_secret",
            role: "ADMIN",
            joinedAt: new Date(),
            user: {
              id: "mem_secret",
              fullName: "Nguyễn Văn Minh",
              username: "minh_email_prefix",
              avatarUrl: "https://example.com/private.jpg",
              avatarEmoji: "🦁",
              level: 10,
              title: "Scholar",
              totalXp: 9999,
              minutesStudied: 888,
            },
          },
        ],
      });
      mockPrisma.dailySkillPractice.findMany.mockResolvedValueOnce([]);

      const guestReq = new NextRequest("http://localhost:3000/api/groups/grp_guest/stats?criterion=xp");
      const guestRes = await getGroupStats(guestReq, { params: Promise.resolve({ id: "grp_guest" }) });
      const guestJson = await guestRes.json();

      expect(guestRes.status).toBe(200);
      expect(guestJson.data.leaderboard[0].id).toBeUndefined();
      expect(guestJson.data.leaderboard[0].username).toBeUndefined();
      expect(guestJson.data.leaderboard[0].avatarUrl).toBeUndefined();
      expect(guestJson.data.leaderboard[0].weeklyXp).toBe(0);
      expect(guestJson.data.leaderboard[0].weeklyMinutes).toBe(0);
      expect(guestJson.data.leaderboard[0].fullName).toBe("Nguyễn V. M.");
    });
  });

  describe("Asia/Ho_Chi_Minh Date Ranges & Real Leaderboard Streak", () => {
    it("should compute Monday-based ISO week and YYYY-MM-01 month bounds in Asia/Ho_Chi_Minh", () => {
      // 2026-11-22T20:00:00Z -> Monday 2026-11-23 03:00 AM in Asia/Ho_Chi_Minh
      const vnMondayEarlyUtc = new Date("2026-11-22T20:00:00Z");
      const weekRange = getWeekDateRange(vnMondayEarlyUtc);
      expect(weekRange.startOfWeekStr).toBe("2026-11-23");
      expect(weekRange.endOfWeekStr).toBe("2026-11-29");
      expect(weekRange.weekDates).toHaveLength(7);

      const monthRange = getMonthDateRange(vnMondayEarlyUtc);
      expect(monthRange.startOfMonthStr).toBe("2026-11-01");
      expect(monthRange.todayStr).toBe("2026-11-23");
    });

    it("should return actual profile currentStreak instead of hardcoded streak=1", async () => {
      mockAuth.userId = "streak_king";
      mockPrisma.$queryRaw.mockResolvedValueOnce([
        { userId: "streak_king", totalXp: BigInt(420), totalMin: BigInt(50) },
      ]);
      mockPrisma.profile.findMany.mockResolvedValueOnce([
        {
          userId: "streak_king",
          fullName: "Streak King",
          username: "king",
          avatarEmoji: "🔥",
          avatarUrl: null,
          level: 8,
          currentStreak: 19,
        },
      ]);

      const req = new NextRequest("http://localhost:3000/api/leaderboard?period=week&criterion=xp");
      const res = await getLeaderboard(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data[0].streak).toBe(19);
    });
  });
});
