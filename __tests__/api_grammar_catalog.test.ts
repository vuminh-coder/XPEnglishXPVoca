// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockGetAuthenticatedUserId, mockPrisma } = vi.hoisted(() => ({
  mockGetAuthenticatedUserId: vi.fn(),
  mockPrisma: {
    grammarTopic: {
      findMany: vi.fn(),
    },
    grammarProgress: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    profile: {
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    dailySkillPractice: {
      upsert: vi.fn(),
    },
    ephemeralState: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: mockGetAuthenticatedUserId,
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  handlePrismaError: (err: any) => ({ status: 500, message: err?.message || "DB error" }),
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(),
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn().mockResolvedValue(false),
}));

import { GET as getCategories } from "@/app/api/grammar/categories/route";
import { GET as getTopics } from "@/app/api/grammar/topics/route";
import { POST as postProgress } from "@/app/api/ai/grammar/progress/route";
import { invalidateGrammarServerCaches } from "@/features/grammar/utils/grammarServerCache";

describe("GET /api/grammar/categories & /api/grammar/topics (DB-first, light payload, cache invalidation)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    invalidateGrammarServerCaches();
    mockGetAuthenticatedUserId.mockResolvedValue(null);
    mockPrisma.grammarTopic.findMany.mockResolvedValue([]);
    mockPrisma.grammarProgress.findMany.mockResolvedValue([]);
  });

  it("returns 3 ordered categories (20+20+20=60) and attaches user mastery scores without heavy theory blobs", async () => {
    mockGetAuthenticatedUserId.mockResolvedValue("user_gr_1");
    mockPrisma.grammarProgress.findMany.mockResolvedValue([
      { topicId: "present_simple", score: 100 },
      { topicId: "past_simple", score: 40 },
    ]);

    const catRes = await getCategories(
      new Request("http://localhost:3000/api/grammar/categories")
    );
    expect(catRes.status).toBe(200);
    const catJson = await catRes.json();
    expect(catJson.success).toBe(true);
    expect(catJson.categories.map((c: any) => c.slug)).toEqual([
      "basic",
      "intermediate",
      "advanced",
    ]);
    expect(catJson.categories.map((c: any) => c.topicsCount)).toEqual([20, 20, 20]);
    expect(catJson.totalTopics).toBe(60);
    expect(catJson.completedCount).toBe(1);

    const topicsRes = await getTopics(
      new Request("http://localhost:3000/api/grammar/topics?category=basic&limit=8")
    );
    expect(topicsRes.status).toBe(200);
    const topicsJson = await topicsRes.json();
    expect(topicsJson.total).toBe(20);
    expect(topicsJson.hasMore).toBe(true);
    expect(topicsJson.topics).toHaveLength(8);
    expect(topicsJson.topics[0]).toMatchObject({
      id: "present_simple",
      completed: true,
      score: 100,
    });
    expect("explanation" in topicsJson.topics[0]).toBe(false);
    expect("examples" in topicsJson.topics[0]).toBe(false);
    expect("exercises" in topicsJson.topics[0]).toBe(false);

    // Filtered completed query returns only >=60% completed topics
    const doneRes = await getTopics(
      new Request("http://localhost:3000/api/grammar/topics?category=completed&limit=100")
    );
    const doneJson = await doneRes.json();
    expect(doneJson.total).toBe(1);
    expect(doneJson.topics[0].id).toBe("present_simple");
  });

  it("invalidates server grammar caches on POST /api/ai/grammar/progress", async () => {
    mockGetAuthenticatedUserId.mockResolvedValue("user_gr_cache");

    const first = await getTopics(
      new Request("http://localhost:3000/api/grammar/topics?category=basic&limit=8")
    );
    expect(first.headers.get("X-Cache")).toBe("MISS");

    const second = await getTopics(
      new Request("http://localhost:3000/api/grammar/topics?category=basic&limit=8")
    );
    expect(second.headers.get("X-Cache")).toBe("HIT");

    mockPrisma.$transaction.mockImplementation(async (cb: any) =>
      cb({
        grammarProgress: {
          findFirst: vi.fn().mockResolvedValue(null),
          create: vi.fn().mockResolvedValue({
            id: "gp_new",
            userId: "user_gr_cache",
            topicId: "present_simple",
            level: "basic",
            score: 80,
            xpEarned: 30,
            createdAt: new Date(),
          }),
        },
        profile: {
          update: vi.fn().mockResolvedValue({
            id: "user_gr_cache",
            totalXp: 130,
            minutesStudied: 10,
            level: 1,
            title: "Tân binh",
            coins: 20,
            currentStreak: 1,
          }),
          updateMany: vi.fn().mockResolvedValue({ count: 0 }),
        },
        dailySkillPractice: { upsert: vi.fn().mockResolvedValue({}) },
        ephemeralState: mockPrisma.ephemeralState,
      })
    );

    const postRes = await postProgress(
      new NextRequest("http://localhost:3000/api/ai/grammar/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId: "present_simple",
          score: 80,
          xpEarned: 30,
        }),
      })
    );
    expect(postRes.status).toBe(200);

    const third = await getTopics(
      new Request("http://localhost:3000/api/grammar/topics?category=basic&limit=8")
    );
    expect(third.headers.get("X-Cache")).toBe("MISS");
  });

  it("returns HTTP 500 on non-transient SQL errors and falls back only on transient DB outage", async () => {
    mockPrisma.grammarTopic.findMany.mockRejectedValueOnce(
      new Error("Simulated SQL syntax error")
    );
    const errRes = await getTopics(
      new Request("http://localhost:3000/api/grammar/topics?category=basic&limit=8")
    );
    expect(errRes.status).toBe(500);
    const errJson = await errRes.json();
    expect(errJson.success).toBe(false);

    mockPrisma.grammarTopic.findMany.mockRejectedValueOnce(
      Object.assign(new Error("Can't reach database server"), { code: "P1001" })
    );
    const fbRes = await getTopics(
      new Request("http://localhost:3000/api/grammar/topics?category=basic&limit=8")
    );
    expect(fbRes.status).toBe(200);
    const fbJson = await fbRes.json();
    expect(fbJson.success).toBe(true);
    expect(fbJson.fallback).toBe(true);
    expect(fbJson.total).toBe(20);
  });
});
