import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { memoryCache } from "@/infrastructure/cache/memoryCache";

const { mockPrisma, mockAuth, mockSeasonStore, mockInvalidateDashboard } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    friendship: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
    },
    post: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
    comment: {
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
    like: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    group: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
    groupMember: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    dailySkillPractice: {
      findMany: vi.fn(),
      upsert: vi.fn(),
    },
    ephemeralState: {
      findUnique: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
    },
    $transaction: vi.fn(),
  },
  mockAuth: {
    userId: null as string | null,
  },
  mockSeasonStore: {
    ensureSeasonClaimsTable: vi.fn(),
    getUserSeasonXp: vi.fn(),
    getUserSeasonRank: vi.fn(),
    hasClaimedSeason: vi.fn(),
  },
  mockInvalidateDashboard: vi.fn(),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  handlePrismaError: (e: any) => ({ error: e?.message || "Server error", status: 500 }),
  isDatabaseUnavailableError: (e: any) =>
    Boolean(e && (e.code === "P1001" || String(e.message || "").includes("Can't reach database"))),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: mockInvalidateDashboard,
}));

vi.mock("@/infrastructure/database/seasonStore", () => mockSeasonStore);

import { GET as searchFriends } from "@/app/api/friends/search/route";
import { POST as processFriendRequest } from "@/app/api/friends/requests/route";
import { POST as createPost } from "@/app/api/posts/route";
import { POST as createComment } from "@/app/api/posts/[id]/comment/route";
import { GET as getComments } from "@/app/api/posts/[id]/comments/route";
import { POST as toggleLike } from "@/app/api/posts/[id]/like/route";
import { GET as getSeason } from "@/app/api/season/route";
import { GET as getGroups, POST as createGroup } from "@/app/api/groups/route";
import { POST as joinGroup } from "@/app/api/groups/[id]/join/route";
import { GET as getGroupStats } from "@/app/api/groups/[id]/stats/route";

describe("/community Audit Remediation — Server Security, Anti-Farm & Fail-Closed 503", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    memoryCache.invalidatePattern("");
    mockAuth.userId = null;
  });

  describe("CM-01: Friends search privacy & idempotent daily friend XP", () => {
    it("blocks Guest with 401 and strips username/totalXp/avatarUrl for authenticated search", async () => {
      const guestRes = await searchFriends(new Request("http://localhost/api/friends/search?q=minh"));
      expect(guestRes.status).toBe(401);

      mockAuth.userId = "u_viewer";
      mockPrisma.profile.findMany.mockResolvedValueOnce([
        {
          id: "u_target",
          fullName: "Nguyễn Minh Anh",
          level: 9,
          title: "Scholar",
          avatarEmoji: "🦊",
        },
      ]);

      const authRes = await searchFriends(new Request("http://localhost/api/friends/search?q=minh"));
      const authJson = await authRes.json();

      expect(authRes.status).toBe(200);
      expect(authRes.headers.get("Cache-Control")).toBe("private, no-store");
      expect(authJson.data[0]).toEqual({
        id: "u_target",
        fullName: "Nguyễn Minh Anh",
        level: 9,
        title: "Scholar",
        avatarEmoji: "🦊",
      });
      expect(authJson.data[0].username).toBeUndefined();
      expect(authJson.data[0].totalXp).toBeUndefined();
      expect(authJson.data[0].xp).toBeUndefined();

      const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
      mockPrisma.profile.findMany.mockRejectedValueOnce(p1001);
      const errRes = await searchFriends(new Request("http://localhost/api/friends/search?q=minh"));
      expect(errRes.status).toBe(503);
    });

    it("awards +10 XP once per pair (capped at 3/day) and ignores replay / daily cap", async () => {
      mockAuth.userId = "u_acceptor";
      const createdPairs = new Set<string>();
      let dailyRewardCount = 0;

      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          friendship: {
            findUnique: vi.fn().mockResolvedValue({
              id: "req_1",
              senderId: "u_sender",
              receiverId: "u_acceptor",
              status: "PENDING",
            }),
            updateMany: vi.fn().mockResolvedValue({ count: 1 }),
          },
          ephemeralState: {
            findUnique: vi.fn().mockResolvedValue({
              valueJson: JSON.stringify({ count: dailyRewardCount }),
            }),
            create: vi.fn().mockImplementation(async ({ data }: any) => {
              if (createdPairs.has(data.key)) {
                throw Object.assign(new Error("Unique constraint"), { code: "P2002" });
              }
              createdPairs.add(data.key);
              return data;
            }),
            upsert: vi.fn().mockImplementation(async () => {
              dailyRewardCount += 1;
              return {};
            }),
          },
          profile: {
            findUnique: vi.fn().mockResolvedValue({ id: "u_acceptor", totalXp: 100, level: 2 }),
            update: vi.fn().mockResolvedValue({
              id: "u_acceptor",
              totalXp: 110,
              level: 2,
              title: "Explorer",
            }),
          },
          dailySkillPractice: mockPrisma.dailySkillPractice,
        };
        return cb(tx);
      });

      const firstRes = await processFriendRequest(
        new Request("http://localhost/api/friends/requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requestId: "req_1", action: "ACCEPT" }),
        })
      );
      const firstJson = await firstRes.json();
      expect(firstRes.status).toBe(200);
      expect(firstJson.xpAwarded).toBe(10);
      expect(firstJson.profile.totalXp).toBe(110);
      expect(mockPrisma.dailySkillPractice.upsert).not.toHaveBeenCalled();

      // Same pair replay (unfriend + re-add) must trigger P2002 on ephemeralState.create -> 0 XP
      const replayRes = await processFriendRequest(
        new Request("http://localhost/api/friends/requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requestId: "req_1", action: "ACCEPT" }),
        })
      );
      const replayJson = await replayRes.json();
      expect(replayRes.status).toBe(200);
      expect(replayJson.xpAwarded).toBe(0);

      // Daily cap reached (count = 3) on a brand new pair -> 0 XP
      dailyRewardCount = 3;
      createdPairs.clear();
      const capRes = await processFriendRequest(
        new Request("http://localhost/api/friends/requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requestId: "req_1", action: "ACCEPT" }),
        })
      );
      const capJson = await capRes.json();
      expect(capRes.status).toBe(200);
      expect(capJson.xpAwarded).toBe(0);
    });
  });

  describe("CM-02: Feed comment daily XP cap, pagination, XSS sanitization & outage handling", () => {
    it("sanitizes XSS, enforces 5 comments/day +5 XP cap, and returns 503 on DB outage", async () => {
      mockAuth.userId = "u_feed";
      let commentCountToday = 4;

      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          post: { findUnique: vi.fn().mockResolvedValue({ id: "post_1" }) },
          comment: {
            count: vi.fn().mockResolvedValue(commentCountToday),
            create: vi.fn().mockImplementation(async ({ data }: any) => ({
              id: `cmt_${commentCountToday}`,
              content: data.content,
              user: {
                id: "u_feed",
                fullName: "Học Viên",
                username: "hv",
                avatarEmoji: "🦉",
                avatarUrl: null,
              },
            })),
          },
          profile: {
            findUnique: vi.fn().mockResolvedValue({ id: "u_feed", totalXp: 50, level: 1 }),
            update: vi.fn().mockResolvedValue({
              id: "u_feed",
              totalXp: 55,
              level: 1,
              title: "Newbie",
            }),
          },
        };
        return cb(tx);
      });

      const fifthCommentRes = await createComment(
        new Request("http://localhost/api/posts/post_1/comment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "<script>alert(1)</script>Hay quá!" }),
        }),
        { params: Promise.resolve({ id: "post_1" }) }
      );
      const fifthJson = await fifthCommentRes.json();
      expect(fifthCommentRes.status).toBe(200);
      expect(fifthJson.xpAwarded).toBe(5);
      expect(fifthJson.data.content).toBe("Hay quá!");

      commentCountToday = 5;
      const sixthCommentRes = await createComment(
        new Request("http://localhost/api/posts/post_1/comment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "Bình luận thứ 6 trong ngày" }),
        }),
        { params: Promise.resolve({ id: "post_1" }) }
      );
      const sixthJson = await sixthCommentRes.json();
      expect(sixthCommentRes.status).toBe(200);
      expect(sixthJson.xpAwarded).toBe(0);

      const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
      mockPrisma.$transaction.mockRejectedValueOnce(p1001);
      const outageRes = await createComment(
        new Request("http://localhost/api/posts/post_1/comment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "Test DB outage" }),
        }),
        { params: Promise.resolve({ id: "post_1" }) }
      );
      expect(outageRes.status).toBe(503);
    });

    it("caps rewarded posts at 3/day (+07:00), sanitizes HTML, returns 503 on like/comments outage", async () => {
      mockAuth.userId = "u_poster";

      mockPrisma.$transaction.mockImplementationOnce(async (cb: any) =>
        cb({
          profile: {
            findUnique: vi.fn().mockResolvedValue({ id: "u_poster", totalXp: 300, level: 3 }),
            update: vi.fn(),
          },
          post: {
            count: vi.fn().mockResolvedValue(3),
            create: vi.fn().mockImplementation(async ({ data }: any) => ({
              id: "post_4",
              content: data.content,
              vocabTags: data.vocabTags,
              createdAt: new Date(),
              user: { id: "u_poster", fullName: "Poster", username: "p", avatarEmoji: "🦉", avatarUrl: null, title: "Scholar" },
            })),
          },
        })
      );

      const fourthPostRes = await createPost(
        new Request("http://localhost/api/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "<img onerror=alert(1)>Bài thứ 4 #IELTS" }),
        })
      );
      const fourthPostJson = await fourthPostRes.json();
      expect(fourthPostRes.status).toBe(200);
      expect(fourthPostJson.data.xpAwarded).toBe(0);
      expect(fourthPostJson.data.content).toBe("Bài thứ 4 #IELTS");

      const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
      mockPrisma.post.findUnique.mockRejectedValueOnce(p1001);
      const likeOutageRes = await toggleLike(
        new Request("http://localhost/api/posts/post_4/like", { method: "POST" }),
        { params: Promise.resolve({ id: "post_4" }) }
      );
      expect(likeOutageRes.status).toBe(503);

      mockPrisma.post.findUnique.mockRejectedValueOnce(p1001);
      const commentsOutageRes = await getComments(
        new Request("http://localhost/api/posts/post_4/comments?skip=10&limit=10"),
        { params: Promise.resolve({ id: "post_4" }) }
      );
      expect(commentsOutageRes.status).toBe(503);
    });
  });

  describe("CM-03: Season Rank fail-closed 503", () => {
    it("returns HTTP 503 with Cache-Control private, no-store when season DB check fails", async () => {
      mockAuth.userId = "u_season";
      const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
      mockSeasonStore.ensureSeasonClaimsTable.mockRejectedValueOnce(p1001);

      const res = await getSeason(new Request("http://localhost/api/season"));
      const json = await res.json();

      expect(res.status).toBe(503);
      expect(json.success).toBe(false);
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    });
  });

  describe("CM-04: Groups validation, concurrent join lock & rolling -6..0 stats", () => {
    it("rejects negative maxMembers, short names, enforces allowlists, and exposes tag", async () => {
      mockAuth.userId = "u_level20";
      mockPrisma.profile.findUnique.mockResolvedValue({ level: 20 });

      const badMaxRes = await createGroup(
        new Request("http://localhost/api/groups", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "Nhóm Chuẩn", maxMembers: -5 }),
        })
      );
      expect(badMaxRes.status).toBe(400);

      const shortNameRes = await createGroup(
        new Request("http://localhost/api/groups", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "AB", maxMembers: 20 }),
        })
      );
      expect(shortNameRes.status).toBe(400);

      mockPrisma.group.create.mockImplementationOnce(async ({ data }: any) => ({
        id: "grp_created",
        name: data.name,
        description: data.description,
        themeName: data.themeName,
        accent: data.accent,
        maxMembers: data.maxMembers,
        members: [{ userId: "u_level20" }],
      }));

      const okRes = await createGroup(
        new Request("http://localhost/api/groups", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "<script>bad</script>IELTS Speaking Club",
            themeName: "invalid_theme",
            accent: "#ff00ff",
            maxMembers: 25,
          }),
        })
      );
      const okJson = await okRes.json();
      expect(okRes.status).toBe(200);
      expect(okJson.data.name).toBe("IELTS Speaking Club");
      expect(okJson.data.themeName).toBe("General");
      expect(okJson.data.tag).toBe("General");
      expect(okJson.data.accent).toBe("blue");

      mockPrisma.group.findMany.mockResolvedValueOnce([
        {
          id: "grp_created",
          name: "IELTS Speaking Club",
          description: "Cùng học mỗi ngày",
          themeName: "IELTS",
          accent: "brand",
          maxMembers: 25,
          members: [],
          _count: { members: 1 },
        },
      ]);
      mockPrisma.groupMember.findMany.mockResolvedValueOnce([]);
      const listRes = await getGroups(new Request("http://localhost/api/groups"));
      const listJson = await listRes.json();
      expect(listRes.status).toBe(200);
      expect(listJson.data[0].tag).toBe("IELTS");
    });

    it("rejects join when group is already full inside transaction & returns 400", async () => {
      mockAuth.userId = "u_join_late";
      mockPrisma.$transaction.mockImplementationOnce(async (cb: any) =>
        cb({
          group: {
            findUnique: vi.fn().mockResolvedValue({
              id: "grp_full",
              maxMembers: 2,
              _count: { members: 2 },
            }),
          },
          groupMember: { findUnique: vi.fn().mockResolvedValue(null) },
        })
      );

      const res = await joinGroup(
        new Request("http://localhost/api/groups/grp_full/join", { method: "POST" }),
        { params: Promise.resolve({ id: "grp_full" }) }
      );
      expect(res.status).toBe(400);
    });

    it("returns 7 rolling -6..0 (+07:00) dates and never falls back weekly 0 to lifetime totalXp", async () => {
      mockAuth.userId = "u_member_a";
      mockPrisma.group.findUnique.mockResolvedValueOnce({
        id: "grp_dates",
        name: "Daily Practice Group",
        description: "desc",
        themeName: "TOEIC",
        accent: "brand",
        maxMembers: 30,
        createdById: "u_member_a",
        createdAt: new Date(),
        members: [
          {
            userId: "u_member_a",
            role: "ADMIN",
            joinedAt: new Date(),
            user: {
              id: "u_member_a",
              fullName: "Member Zero Weekly",
              username: "zero",
              avatarUrl: null,
              avatarEmoji: "🦉",
              level: 10,
              title: "Master",
              totalXp: 99999,
              minutesStudied: 5000,
            },
          },
        ],
      });
      mockPrisma.dailySkillPractice.findMany.mockResolvedValueOnce([]);

      const res = await getGroupStats(
        new NextRequest("http://localhost/api/groups/grp_dates/stats?criterion=xp"),
        { params: Promise.resolve({ id: "grp_dates" }) }
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect("createdById" in json.data.group).toBe(false);
      expect(json.data.chart.dates).toHaveLength(7);
      expect(json.data.leaderboard[0].weeklyXp).toBe(0);
      expect(json.data.leaderboard[0].weeklyMinutes).toBe(0);
      expect(json.data.leaderboard[0].score).toBe(0);
    });
  });
});
