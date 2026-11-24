import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: {
    profile: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      upsert: vi.fn(),
    },
    purchaseLog: {
      findFirst: vi.fn(),
    },
  },
  handlePrismaError: vi.fn((err: unknown) => ({
    error: err instanceof Error ? err.message : "Database error",
    status: 500,
  })),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(),
}));

vi.mock("@/infrastructure/auth/jwt", () => ({
  verifyAuthToken: vi.fn(),
}));

import { prisma } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { verifyAuthToken } from "@/infrastructure/auth/jwt";
import { GET as getProfileOverview } from "@/app/api/user/profile/overview/route";
import { POST as postProfile } from "@/app/api/user/profile/route";
import { GET as getAuthMe } from "@/app/api/auth/me/route";
import {
  invalidateDashboardCache,
  invalidateProfileCache,
} from "@/infrastructure/cache/dashboardCache";
import { memoryCache } from "@/infrastructure/cache/memoryCache";

describe("Profile Overview API, Validation & Cache Sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    memoryCache.invalidatePattern("profile_overview:");
  });

  it("returns 401 on GET /api/user/profile/overview when unauthenticated", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue(null);
    const req = new NextRequest("http://localhost:3000/api/user/profile/overview");
    const res = await getProfileOverview(req);
    expect(res.status).toBe(401);
  });

  it("computes real stats, achievements, cosmetics, study goal and title milestones without fake data", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue("user_real_1");
    vi.mocked(prisma.profile.findUnique).mockResolvedValue({
      id: "user_real_1",
      username: "minh_learner",
      fullName: "Nguyễn Minh",
      email: "minh@example.com",
      level: 3,
      totalXp: 320,
      currentStreak: 4,
      longestStreak: 7,
      minutesStudied: 45,
      avatarEmoji: "🎓",
      avatarUrl: null,
      title: "Explorer",
      coins: 410,
      streakFreezes: 2,
      role: "USER",
      isPremium: false,
      premiumTier: null,
      activeAvatarFrame: null,
      activeChatBubble: null,
      doubleXpUntil: null,
      studyPlan: {
        targetExam: "IELTS",
        targetScore: 7,
        targetDate: new Date("2027-02-01T00:00:00Z"),
        currentLevel: "B1",
        weeklyHours: 7,
      },
      dailySkillPractices: [
        { skill: "vocab", minutes: 25 },
        { skill: "dictation", minutes: 10 },
        { skill: "grammar", minutes: 12 },
      ],
      purchaseLogs: [{ itemId: "premium_owl", isEquipped: true }],
      matchHistories: [{ id: "m1" }, { id: "m2" }],
      _count: {
        vocabularies: 55,
        examAttempts: 1,
        matchHistories: 3,
        listeningProgresses: 2,
        sentFriendships: 1,
        receivedFriendships: 1,
      },
    } as any);

    const req = new NextRequest("http://localhost:3000/api/user/profile/overview");
    const res = await getProfileOverview(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.cached).toBe(false);

    expect(body.data.stats).toEqual({
      wordsLearned: 55,
      examsCompleted: 1,
      pvpMatches: 3,
      pvpWins: 2,
      listeningCompleted: 2,
      friendsCount: 2,
      shopPurchasesCount: 1,
    });

    expect(body.data.skillMinutes).toEqual({
      vocab: 25,
      dictation: 10,
      writing: 12,
      shadowing: 0,
      speaking: 0,
    });

    expect(body.data.studyGoal).toEqual({
      targetExam: "IELTS",
      targetScore: 7,
      targetDate: "2027-02-01T00:00:00.000Z",
      currentLevel: "B1",
      weeklyHours: 7,
      dailyMinutesTarget: 60,
    });

    expect(body.data.titleProgression.some((t: any) => t.level === 20)).toBe(false);
    expect(body.data.titleProgression.find((t: any) => t.level === 3)?.isCurrent).toBe(true);

    const bookworm = body.data.achievements.find((a: any) => a.id === "bookworm");
    const streakMaster = body.data.achievements.find((a: any) => a.id === "streak_master");
    const arenaChamp = body.data.achievements.find((a: any) => a.id === "arena_champion");
    expect(bookworm?.unlocked).toBe(true);
    expect(streakMaster?.unlocked).toBe(true);
    expect(arenaChamp?.unlocked).toBe(false);
    expect(arenaChamp?.progress).toContain("2/5");

    const owl = body.data.inventory.find((i: any) => i.id === "premium_owl");
    expect(owl?.owned).toBe(true);
    expect(owl?.equipped).toBe(true);

    const resCached = await getProfileOverview(req);
    const cachedBody = await resCached.json();
    expect(cachedBody.cached).toBe(true);
    expect(prisma.profile.findUnique).toHaveBeenCalledTimes(1);

    invalidateDashboardCache("user_real_1");
    const resAfterInvalidate = await getProfileOverview(req);
    const afterBody = await resAfterInvalidate.json();
    expect(afterBody.cached).toBe(false);
    expect(prisma.profile.findUnique).toHaveBeenCalledTimes(2);

    invalidateProfileCache("user_real_1");
  });

  it("rejects short fullName, short username, and javascript: avatarUrl on POST /api/user/profile", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue("user_val_1");

    const badNameRes = await postProfile(
      new Request("http://localhost:3000/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: "A" }),
      })
    );
    expect(badNameRes.status).toBe(400);

    const badUserRes = await postProfile(
      new Request("http://localhost:3000/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: "Minh Nguyen", username: "ab" }),
      })
    );
    expect(badUserRes.status).toBe(400);

    const badAvatarRes = await postProfile(
      new Request("http://localhost:3000/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Minh Nguyen",
          avatarUrl: "javascript:alert(1)",
        }),
      })
    );
    expect(badAvatarRes.status).toBe(400);
  });

  it("returns wordsLearned from _count.vocabularies on GET /api/auth/me", async () => {
    vi.mocked(verifyAuthToken).mockReturnValue({
      userId: "user_me_1",
      email: "me@example.com",
      username: "me_user",
    } as any);

    vi.mocked(prisma.profile.findUnique).mockResolvedValue({
      id: "user_me_1",
      username: "me_user",
      fullName: "Me User",
      email: "me@example.com",
      level: 2,
      totalXp: 140,
      currentStreak: 3,
      longestStreak: 5,
      minutesStudied: 20,
      avatarEmoji: "🦉",
      avatarUrl: null,
      title: "Student",
      coins: 200,
      streakFreezes: 1,
      role: "USER",
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      doubleXpUntil: null,
      activeAvatarFrame: "gold_frame",
      activeChatBubble: null,
      _count: { vocabularies: 19 },
    } as any);

    const req = new NextRequest("http://localhost:3000/api/auth/me", {
      headers: { cookie: "xp_voca_session=valid_token" },
    });
    const res = await getAuthMe(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.data.wordsLearned).toBe(19);
    expect(json.data.activeAvatarFrame).toBe("gold_frame");
  });
});
