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

describe("GET /api/vocabulary/categories & /api/vocabulary/themes (11 categories >= 15 themes, 15-item 2D pagination, cache invalidation)", () => {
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

  it("returns 11 categories in strict orderIndex order with 219 themes and every category >= 10 (>= 15) lessons", async () => {
    const req = new NextRequest("http://localhost:3000/api/vocabulary/categories");
    const res = await getCategories(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.categories.map((c: { slug: string }) => c.slug)).toEqual([
      "basic-communication-people",
      "basic-home-food-shopping",
      "basic-nature-travel-leisure",
      "adv-daily-shopping",
      "adv-food-dining",
      "adv-travel-nature",
      "adv-culture-arts-sports",
      "adv-psychology-career",
      "adv-business-marketing",
      "adv-finance-law-ops",
      "adv-academic-tech-science",
    ]);
    expect(json.totalThemes).toBe(219);
    for (const cat of json.categories as Array<{ themesCount: number }>) {
      expect(cat.themesCount).toBeGreaterThanOrEqual(15);
    }

    // Also verify level filters keep every returned category >= 15
    const basicRes = await getCategories(
      new NextRequest("http://localhost:3000/api/vocabulary/categories?level=basic")
    );
    const basicJson = await basicRes.json();
    expect(basicJson.categories).toHaveLength(3);
    for (const cat of basicJson.categories as Array<{ themesCount: number }>) {
      expect(cat.themesCount).toBeGreaterThanOrEqual(15);
    }

    const advRes = await getCategories(
      new NextRequest("http://localhost:3000/api/vocabulary/categories?level=advanced")
    );
    const advJson = await advRes.json();
    expect(advJson.categories).toHaveLength(8);
    for (const cat of advJson.categories as Array<{ themesCount: number }>) {
      expect(cat.themesCount).toBeGreaterThanOrEqual(15);
    }
  });

  it("paginates 15 items per page for horizontal lazy loading and filters by category/search cleanly", async () => {
    const p1Req = new NextRequest(
      "http://localhost:3000/api/vocabulary/themes?category=basic-communication-people&page=1&limit=15"
    );
    const p1Res = await getThemes(p1Req);
    expect(p1Res.status).toBe(200);
    const p1Json = await p1Res.json();
    expect(p1Json.themes).toHaveLength(15);
    expect(p1Json.total).toBe(19);
    expect(p1Json.hasMore).toBe(true);
    expect(p1Json.themes[0].id).toBe("t_basic_greetings");

    // Page 2 returns remaining 4 items
    const p2Res = await getThemes(
      new NextRequest(
        "http://localhost:3000/api/vocabulary/themes?category=basic-communication-people&page=2&limit=15"
      )
    );
    const p2Json = await p2Res.json();
    expect(p2Json.themes).toHaveLength(4);
    expect(p2Json.hasMore).toBe(false);

    // Search filters DB+curated bank before slicing (and works with newly named t31..t136)
    const searchReq = new NextRequest(
      "http://localhost:3000/api/vocabulary/themes?category=adv-daily-shopping&search=Gia%20%C4%91%C3%ACnh&limit=15"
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
      new NextRequest(
        "http://localhost:3000/api/vocabulary/themes?category=adv-academic-tech-science&limit=15"
      )
    );
    expect(errRes.status).toBe(500);

    mockPrisma.vocabularyTheme.findMany.mockRejectedValueOnce(
      new Error("Can't reach database server at localhost:5432")
    );
    const fbRes = await getThemes(
      new NextRequest(
        "http://localhost:3000/api/vocabulary/themes?category=adv-academic-tech-science&limit=15"
      )
    );
    expect(fbRes.status).toBe(200);
    const fbJson = await fbRes.json();
    expect(fbJson.source).toBe("curated_fallback");
    expect(fbJson.themes).toHaveLength(15);
    expect(fbJson.total).toBe(20);
    expect(fbJson.hasMore).toBe(true);
  });

  it("attaches per-user learnedCount & invalidates server memoryCache when POST /api/user/vocab saves progress", async () => {
    mockGetAuthUserId.mockResolvedValue("usr_vocab_srv_1");
    mockPrisma.userVocabulary.findMany.mockResolvedValueOnce([
      { vocabId: "bv_greetings_01", vocabulary: { themeId: "t_basic_greetings" } },
    ]);

    const firstRes = await getThemes(
      new NextRequest(
        "http://localhost:3000/api/vocabulary/themes?category=basic-communication-people&limit=15"
      )
    );
    const firstJson = await firstRes.json();
    expect(firstJson.themes[0].learnedCount).toBe(1);

    // Next request uses memoryCache -> should NOT re-query Prisma
    const cachedRes = await getThemes(
      new NextRequest(
        "http://localhost:3000/api/vocabulary/themes?category=basic-communication-people&limit=15"
      )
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
      new NextRequest(
        "http://localhost:3000/api/vocabulary/themes?category=basic-communication-people&limit=15"
      )
    );
    const refreshedJson = await refreshedRes.json();
    expect(refreshedJson.source).not.toBe("cache");
    expect(refreshedJson.themes[0].learnedCount).toBe(2);
  });

  it("sets public CDN Cache-Control for guest requests, private no-store for signed-in users, and degrades hung DB queries to curated_fallback", async () => {
    // 1. Guest response sets public s-maxage Cache-Control
    mockGetAuthUserId.mockResolvedValue(null);
    const guestCatRes = await getCategories(
      new NextRequest("http://localhost:3000/api/vocabulary/categories")
    );
    expect(guestCatRes.status).toBe(200);
    expect(guestCatRes.headers.get("Cache-Control")).toContain("s-maxage=60");

    // 2. Signed-in user response sets private, no-store
    mockGetAuthUserId.mockResolvedValue("usr_header_check");
    const authThemeRes = await getThemes(
      new NextRequest(
        "http://localhost:3000/api/vocabulary/themes?category=basic-communication-people&limit=15"
      )
    );
    expect(authThemeRes.status).toBe(200);
    expect(authThemeRes.headers.get("Cache-Control")).toBe("private, no-store");

    // 3. Hung Prisma query (>3.5s via fake timers) falls back cleanly to curated_fallback instead of timing out serverless runtime
    vi.useFakeTimers();
    try {
      invalidateVocabularyServerCaches(null);
      mockGetAuthUserId.mockResolvedValue(null);
      mockPrisma.vocabularyTheme.findMany.mockImplementationOnce(
        () => new Promise(() => {})
      );
      const pendingPromise = getThemes(
        new NextRequest(
          "http://localhost:3000/api/vocabulary/themes?category=basic-communication-people&limit=15"
        )
      );
      await vi.advanceTimersByTimeAsync(3600);
      const fallbackRes = await pendingPromise;
      expect(fallbackRes.status).toBe(200);
      expect(fallbackRes.headers.get("Cache-Control")).toBe("no-store");
      const fbJson = await fallbackRes.json();
      expect(fbJson.source).toBe("curated_fallback");
      expect(fbJson.themes).toHaveLength(15);
    } finally {
      vi.useRealTimers();
    }
  });
});
