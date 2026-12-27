// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockGetAuthenticatedUserId, mockPrisma } = vi.hoisted(() => ({
  mockGetAuthenticatedUserId: vi.fn(),
  mockPrisma: {
    readingProgress: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    dailySkillPractice: {
      findMany: vi.fn(),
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
  handlePrismaError: (err: any) => ({
    status: 500,
    message: err?.message || "DB error",
  }),
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(),
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn().mockResolvedValue(false),
}));

import { GET as getCategories } from "@/app/api/reading/categories/route";
import { GET as getPassages } from "@/app/api/reading/passages/route";
import { POST as submitReading } from "@/app/api/reading/[id]/submit/route";
import { invalidateReadingServerCaches } from "@/features/reading/utils/readingServerCache";
import { passage_r1 } from "@/features/reading/data/passages";

describe("GET /api/reading/categories & /api/reading/passages (DB progress, light cards, invalidation)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    invalidateReadingServerCaches();
    mockGetAuthenticatedUserId.mockResolvedValue(null);
    mockPrisma.readingProgress.findMany.mockResolvedValue([]);
  });

  it("returns 2 ordered tiers (basic=11, advanced=29, total=40) and attaches user completion without heavy passage blobs", async () => {
    mockGetAuthenticatedUserId.mockResolvedValue("user_rd_1");
    mockPrisma.readingProgress.findMany.mockResolvedValue([
      { passageId: "r1", bestScore: 100, xpClaimed: true },
    ]);

    const catRes = await getCategories(
      new Request("http://localhost:3000/api/reading/categories")
    );
    expect(catRes.status).toBe(200);
    const catJson = await catRes.json();
    expect(catJson.success).toBe(true);
    expect(catJson.categories.map((c: any) => c.slug)).toEqual(["basic", "advanced"]);
    expect(catJson.categories.map((c: any) => c.passagesCount)).toEqual([11, 29]);
    expect(catJson.totalPassages).toBe(40);
    expect(catJson.completedCount).toBe(1);
    expect(catJson.completedPassageIds).toEqual(["r1"]);

    const passRes = await getPassages(
      new Request("http://localhost:3000/api/reading/passages?category=basic&limit=8")
    );
    expect(passRes.status).toBe(200);
    const passJson = await passRes.json();
    expect(passJson.total).toBe(11);
    expect(passJson.hasMore).toBe(true);
    expect(passJson.passages).toHaveLength(8);
    expect(passJson.passages[0]).toMatchObject({
      id: "r1",
      completed: true,
      bestScore: 100,
    });
    // Strips heavy text/questions/translations/vocabularies from list payloads
    expect("passage" in passJson.passages[0]).toBe(false);
    expect("translation" in passJson.passages[0]).toBe(false);
    expect("vocabularies" in passJson.passages[0]).toBe(false);
    expect("questions" in passJson.passages[0]).toBe(false);
  });

  it("filters category, intermediate/advanced level tabs, search (VI & EN), and completed filter before slicing limit", async () => {
    mockGetAuthenticatedUserId.mockResolvedValue("user_rd_2");
    mockPrisma.readingProgress.findMany.mockResolvedValue([
      { passageId: "r1", bestScore: 80, xpClaimed: true },
    ]);

    const interRes = await getPassages(
      new Request("http://localhost:3000/api/reading/passages?category=all&level=intermediate&limit=50")
    );
    const interJson = await interRes.json();
    expect(interJson.total).toBe(21);
    expect(interJson.passages).toHaveLength(21);

    const advOnlyRes = await getPassages(
      new Request("http://localhost:3000/api/reading/passages?category=all&level=advanced&limit=50")
    );
    const advOnlyJson = await advOnlyRes.json();
    expect(advOnlyJson.total).toBe(8);
    expect(advOnlyJson.hasMore).toBe(false);

    const searchViRes = await getPassages(
      new Request("http://localhost:3000/api/reading/passages?search=Công%20sở&limit=50")
    );
    const searchViJson = await searchViRes.json();
    expect(searchViJson.total).toBeGreaterThanOrEqual(1);
    expect(searchViJson.passages.every((p: any) => p.category === "Workplace")).toBe(true);

    const completedRes = await getPassages(
      new Request("http://localhost:3000/api/reading/passages?level=completed&limit=50")
    );
    const completedJson = await completedRes.json();
    expect(completedJson.total).toBe(1);
    expect(completedJson.passages[0].id).toBe("r1");
  });

  it("surfaces HTTP 500 on non-transient DB errors and invalidates server caches on POST /api/reading/[id]/submit", async () => {
    mockGetAuthenticatedUserId.mockResolvedValue("user_rd_3");
    mockPrisma.readingProgress.findMany.mockRejectedValueOnce(new Error("syntax error"));

    const errRes = await getPassages(
      new Request("http://localhost:3000/api/reading/passages?category=basic&limit=8")
    );
    expect(errRes.status).toBe(500);

    // Warm server cache first
    mockPrisma.readingProgress.findMany.mockResolvedValueOnce([]);
    const warmRes = await getPassages(
      new Request("http://localhost:3000/api/reading/passages?category=basic&limit=8")
    );
    expect(warmRes.status).toBe(200);

    const hitRes = await getPassages(
      new Request("http://localhost:3000/api/reading/passages?category=basic&limit=8")
    );
    expect(hitRes.headers.get("X-Cache")).toBe("HIT");

    // Simulate quiz submission persisting new completion & invalidating cache
    mockPrisma.$transaction.mockImplementationOnce(async (cb: any) => {
      const tx = {
        readingProgress: {
          findUnique: vi.fn().mockResolvedValue(null),
          upsert: vi.fn().mockResolvedValue({}),
        },
        profile: {
          findUnique: vi.fn().mockResolvedValue({
            id: "user_rd_3",
            totalXp: 100,
            level: 1,
            title: "Tân Binh",
            coins: 10,
            minutesStudied: 5,
          }),
          update: vi.fn().mockResolvedValue({
            id: "user_rd_3",
            totalXp: 210,
            level: 2,
            title: "Học Viên",
            coins: 10,
            minutesStudied: 6,
          }),
        },
        dailySkillPractice: { upsert: vi.fn().mockResolvedValue({}) },
        ephemeralState: {
          findUnique: vi.fn().mockResolvedValue(null),
          upsert: vi.fn().mockResolvedValue({}),
        },
      };
      return cb(tx);
    });

    const answers = passage_r1.questions.map((q) => ({
      questionId: q.id,
      selectedOption: q.correct,
    }));
    const submitRes = await submitReading(
      new NextRequest("http://localhost:3000/api/reading/r1/submit", {
        method: "POST",
        body: JSON.stringify({ answers, timeSpentSeconds: 90 }),
      }),
      { params: Promise.resolve({ id: "r1" }) }
    );
    expect(submitRes.status).toBe(200);

    mockPrisma.readingProgress.findMany.mockResolvedValueOnce([
      { passageId: "r1", bestScore: 100, xpClaimed: true },
    ]);
    const freshAfterSubmit = await getPassages(
      new Request("http://localhost:3000/api/reading/passages?category=basic&limit=8")
    );
    expect(freshAfterSubmit.headers.get("X-Cache")).toBeNull();
    const freshJson = await freshAfterSubmit.json();
    expect(freshJson.passages[0].completed).toBe(true);
  });
});
