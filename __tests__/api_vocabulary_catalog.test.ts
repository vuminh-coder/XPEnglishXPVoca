import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma, mockGetAuthUserId } = vi.hoisted(() => ({
  mockPrisma: {
    vocabularyTheme: {
      findMany: vi.fn(),
    },
    userVocabulary: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    profile: {
      findUnique: vi.fn(),
    },
    vocabulary: {
      findUnique: vi.fn(),
    },
  },
  mockGetAuthUserId: vi.fn(),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  handlePrismaError: (err: unknown) => ({
    error: err instanceof Error ? err.message : "DB error",
    status: 500,
  }),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: mockGetAuthUserId,
}));

vi.mock("@/infrastructure/database/vocabHelper", () => ({
  ensureVocabularyExists: vi.fn(async (vocabId: string) => ({ id: vocabId })),
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => false),
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(),
}));

import { GET as getCategories } from "@/app/api/vocabulary/categories/route";
import { GET as getThemes } from "@/app/api/vocabulary/themes/route";
import { POST as postUserVocab } from "@/app/api/user/vocab/route";
import { invalidateVocabularyServerCaches } from "@/features/vocabulary/utils/vocabServerCache";

describe("GET /api/vocabulary/categories & /api/vocabulary/themes (DB-first, top-down, cache invalidation)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    invalidateVocabularyServerCaches(null);
    mockGetAuthUserId.mockResolvedValue(null);
    mockPrisma.vocabularyTheme.findMany.mockResolvedValue([
      {
        id: "t1",
        name: "Family & Relatives",
        nameVn: "Gia đình",
        icon: "🏡",
        orderIndex: 0,
        _count: { vocabularies: 45 },
      },
    ]);
    mockPrisma.userVocabulary.findMany.mockResolvedValue([]);
  });

  it("returns 5 categories in strict orderIndex order with 215 curated+DB themes", async () => {
    const req = new NextRequest("http://localhost:3000/api/vocabulary/categories");
    const res = await getCategories(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.categories.map((c: { slug: string }) => c.slug)).toEqual([
      "basic-daily",
      "general-advanced",
      "academic-ielts",
      "business-toeic",
      "specialized-mastery",
    ]);
    expect(json.totalThemes).toBe(215);
  });

  it("filters by category/level/search before slicing take 8 and returns accurate total", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/vocabulary/themes?category=basic-daily&limit=8"
    );
    const res = await getThemes(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.themes).toHaveLength(8);
    expect(json.total).toBe(60);
    expect(json.themes[0].id).toBe("t_basic_greetings");

    // Search filters DB+curated bank before limiting
    const searchReq = new NextRequest(
      "http://localhost:3000/api/vocabulary/themes?category=general-advanced&search=Gia%20%C4%91%C3%ACnh&limit=8"
    );
    const searchRes = await getThemes(searchReq);
    const searchJson = await searchRes.json();
    expect(searchJson.themes.some((t: { id: string }) => t.id === "t1")).toBe(true);
    expect(searchJson.themes.find((t: { id: string }) => t.id === "t1")?.totalVocabs).toBe(45);
  });

  it("returns HTTP 500 on non-transient SQL error for isolated section retry, and falls back only on transient DB loss", async () => {
    mockPrisma.vocabularyTheme.findMany.mockRejectedValueOnce(
      new Error("Simulated SQL syntax error")
    );
    const errRes = await getThemes(
      new NextRequest("http://localhost:3000/api/vocabulary/themes?category=academic-ielts&limit=8")
    );
    expect(errRes.status).toBe(500);

    mockPrisma.vocabularyTheme.findMany.mockRejectedValueOnce(
      new Error("Can't reach database server at localhost:5432")
    );
    const fbRes = await getThemes(
      new NextRequest("http://localhost:3000/api/vocabulary/themes?category=academic-ielts&limit=8")
    );
    expect(fbRes.status).toBe(200);
    const fbJson = await fbRes.json();
    expect(fbJson.source).toBe("curated_fallback");
    expect(fbJson.themes).toHaveLength(8);
    expect(fbJson.total).toBe(16);
  });

  it("attaches per-user learnedCount & invalidates server memoryCache when POST /api/user/vocab saves progress", async () => {
    mockGetAuthUserId.mockResolvedValue("usr_vocab_srv_1");
    mockPrisma.userVocabulary.findMany.mockResolvedValueOnce([
      { vocabId: "bv_greetings_01", vocabulary: { themeId: "t_basic_greetings" } },
    ]);

    const firstRes = await getThemes(
      new NextRequest("http://localhost:3000/api/vocabulary/themes?category=basic-daily&limit=8")
    );
    const firstJson = await firstRes.json();
    expect(firstJson.themes[0].learnedCount).toBe(1);

    // Next request uses memoryCache -> should NOT re-query Prisma
    const cachedRes = await getThemes(
      new NextRequest("http://localhost:3000/api/vocabulary/themes?category=basic-daily&limit=8")
    );
    const cachedJson = await cachedRes.json();
    expect(cachedJson.source).toBe("cache");
    expect(mockPrisma.vocabularyTheme.findMany).toHaveBeenCalledTimes(1);

    // Simulate POST /api/user/vocab completing another word
    mockPrisma.profile.findUnique.mockResolvedValueOnce({ id: "usr_vocab_srv_1" });
    mockPrisma.userVocabulary.findUnique.mockResolvedValueOnce(null);
    mockPrisma.userVocabulary.upsert.mockResolvedValueOnce({
      userId: "usr_vocab_srv_1",
      vocabId: "bv_greetings_02",
      proficiency: 1,
      isFavorite: false,
      lastPracticed: new Date(),
      nextReview: new Date(),
    });

    const postRes = await postUserVocab(
      new NextRequest("http://localhost:3000/api/user/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vocabId: "bv_greetings_02", proficiency: 1 }),
      })
    );
    expect(postRes.status).toBe(200);

    // Cache was invalidated on server -> next GET fetches fresh DB count (2)
    mockPrisma.userVocabulary.findMany.mockResolvedValueOnce([
      { vocabId: "bv_greetings_01", vocabulary: { themeId: "t_basic_greetings" } },
      { vocabId: "bv_greetings_02", vocabulary: { themeId: "t_basic_greetings" } },
    ]);
    const refreshedRes = await getThemes(
      new NextRequest("http://localhost:3000/api/vocabulary/themes?category=basic-daily&limit=8")
    );
    const refreshedJson = await refreshedRes.json();
    expect(refreshedJson.source).not.toBe("cache");
    expect(refreshedJson.themes[0].learnedCount).toBe(2);
  });
});
