import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma, mockAuth } = vi.hoisted(() => {
  const mPrisma: any = {
    profile: {
      count: vi.fn(async () => 42),
      aggregate: vi.fn(async () => ({ _sum: { totalXp: 12000 } })),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
    },
    vocabulary: {
      count: vi.fn(async () => 500),
      groupBy: vi.fn(async () => []),
      findMany: vi.fn(async () => []),
    },
    examAttempt: { count: vi.fn(async () => 10) },
    dailySkillPractice: {
      findMany: vi.fn(async () => []),
      groupBy: vi.fn(async () => []),
    },
    subscriptionOrder: { findMany: vi.fn(async () => []) },
    group: {
      count: vi.fn(async () => 1),
      findMany: vi.fn(async () => [
        {
          id: "g1",
          name: "Club",
          description: "Desc",
          themeName: "General",
          accent: "blue",
          maxMembers: 50,
          _count: { members: 1 },
          members: [],
        },
      ]),
      findUnique: vi.fn(async () => ({
        id: "g1",
        name: "Club",
        description: "Desc",
        themeName: "General",
        accent: "blue",
        maxMembers: 50,
        createdAt: new Date(),
        members: [{ userId: "u1", role: "ADMIN", joinedAt: new Date(), user: { id: "u1", fullName: "U", level: 2, title: "T", totalXp: 100, minutesStudied: 10 } }],
      })),
    },
    groupMember: { findMany: vi.fn(async () => []) },
    grammarProgress: { findMany: vi.fn(async () => []) },
    readingProgress: { findMany: vi.fn(async () => []) },
    lessonRequest: {
      findMany: vi.fn(async () => [
        {
          id: "req1",
          youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          topicCategory: "ted",
          notes: "",
          status: "PENDING",
          createdAt: new Date(),
          userId: "u1",
        },
      ]),
      groupBy: vi.fn(async () => []),
    },
    $queryRawUnsafe: vi.fn(async () => []),
  };
  return {
    mockPrisma: mPrisma,
    mockAuth: { userId: "u1" as string | null },
  };
});

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  handlePrismaError: (e: any) => ({ error: e?.message || "DB Error", status: 500 }),
  isDatabaseUnavailableError: () => false,
  resolveApiErrorStatus: (_e: any, fallback = 500) => fallback,
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(async () => mockAuth.userId),
  requireAdminUser: vi.fn(async () => ({ authorized: true, userId: "admin_1" })),
}));

vi.mock("@/infrastructure/security/auditLog", () => ({
  recordSecurityAuditEvent: vi.fn(async () => {}),
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => false),
}));

vi.mock("@/infrastructure/cache/memoryCache", () => ({
  memoryCache: {
    get: vi.fn(() => null),
    set: vi.fn(),
    del: vi.fn(),
    invalidatePattern: vi.fn(),
  },
}));

import { GET as getAdminOverview } from "@/app/api/admin/overview/route";
import { GET as getGroups } from "@/app/api/groups/route";
import { GET as getGroupStats } from "@/app/api/groups/[id]/stats/route";
import { GET as getSubscriptionHistory } from "@/app/api/subscription/history/route";
import { GET as getProfileOverview } from "@/app/api/user/profile/overview/route";
import { GET as getGrammarProgress } from "@/app/api/ai/grammar/progress/route";
import { getUserReadingStats } from "@/features/reading/services/readingGradingService";
import { GET as getLessonRequests } from "@/app/api/video-catalog/request-lesson/route";
import { GET as getVocabulary } from "@/app/api/vocabulary/route";

describe("Dot 4 Hardening — Commit 2: Bounded Queries (take) & SQL DAU Aggregation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.userId = "u1";
  });

  it("uses SQL COUNT(DISTINCT user_id) instead of loading all DailySkillPractice rows in GET /api/admin/overview", async () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    mockPrisma.$queryRawUnsafe.mockResolvedValueOnce([{ date: todayStr, users: 19 }]);

    const res = await getAdminOverview(new NextRequest("http://localhost/api/admin/overview"));
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(mockPrisma.$queryRawUnsafe).toHaveBeenCalledTimes(1);
    const [sql] = mockPrisma.$queryRawUnsafe.mock.calls[0];
    expect(String(sql)).toMatch(/COUNT\s*\(\s*DISTINCT/i);
    expect(mockPrisma.dailySkillPractice.findMany).not.toHaveBeenCalled();
    expect(json.data.dailyActive).toHaveLength(7);
  });

  it("applies explicit take bounds to groups, group stats, subscription history, profile overview, grammar progress, reading stats, lessonRequest groupBy, and vocabulary limit", async () => {
    await getGroups(new Request("http://localhost/api/groups"));
    expect(mockPrisma.group.findMany.mock.calls[0][0].take).toBeLessThanOrEqual(100);
    expect(mockPrisma.groupMember.findMany.mock.calls[0][0].take).toBeLessThanOrEqual(100);

    await getGroupStats(new NextRequest("http://localhost/api/groups/g1/stats"), {
      params: Promise.resolve({ id: "g1" }),
    });
    expect(mockPrisma.group.findUnique.mock.calls[0][0].select.members.take).toBeLessThanOrEqual(200);
    expect(mockPrisma.dailySkillPractice.findMany.mock.calls[0][0].take).toBeLessThanOrEqual(5000);

    await getSubscriptionHistory(new NextRequest("http://localhost/api/subscription/history"));
    expect(mockPrisma.subscriptionOrder.findMany.mock.calls[0][0].take).toBeLessThanOrEqual(100);

    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "u1",
      username: "u1",
      fullName: "U1",
      email: "u1@test.local",
      level: 1,
      totalXp: 0,
      currentStreak: 0,
      longestStreak: 0,
      minutesStudied: 0,
      avatarEmoji: "🦊",
      avatarUrl: null,
      bio: null,
      preferences: null,
      title: "Tân Binh",
      coins: 0,
      streakFreezes: 0,
      role: "USER",
      isPremium: false,
      premiumTier: null,
      activeAvatarFrame: null,
      activeChatBubble: null,
      doubleXpUntil: null,
      studyPlan: null,
      dailySkillPractices: [],
      purchaseLogs: [],
      matchHistories: [],
      _count: {
        vocabularies: 0,
        examAttempts: 0,
        matchHistories: 0,
        listeningProgresses: 0,
        sentFriendships: 0,
        receivedFriendships: 0,
      },
    });
    await getProfileOverview(new Request("http://localhost/api/user/profile/overview"));
    const profileSelect = mockPrisma.profile.findUnique.mock.calls[0][0].select;
    expect(profileSelect.purchaseLogs.take).toBeLessThanOrEqual(200);
    expect(profileSelect.matchHistories.take).toBeLessThanOrEqual(500);

    await getGrammarProgress(new Request("http://localhost/api/ai/grammar/progress"));
    expect(mockPrisma.grammarProgress.findMany.mock.calls[0][0].take).toBeLessThanOrEqual(500);

    mockPrisma.dailySkillPractice.findMany.mockClear();
    await getUserReadingStats("u1");
    expect(mockPrisma.dailySkillPractice.findMany.mock.calls[0][0].take).toBeLessThanOrEqual(1000);
    expect(mockPrisma.readingProgress.findMany.mock.calls[0][0].take).toBeLessThanOrEqual(500);

    await getLessonRequests(new NextRequest("http://localhost/api/video-catalog/request-lesson"));
    expect(mockPrisma.lessonRequest.groupBy.mock.calls[0][0].take).toBeLessThanOrEqual(200);

    await getVocabulary(new Request("http://localhost/api/vocabulary?limit=999999"));
    expect(mockPrisma.vocabulary.findMany.mock.calls[0][0].take).toBeLessThanOrEqual(500);
  });
});
