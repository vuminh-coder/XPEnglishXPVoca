import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";
import fs from "fs";
import path from "path";

const { mockPrisma, mockAuth, mockCache, mockSharedMemory } = vi.hoisted(() => ({
  mockPrisma: {
    $transaction: vi.fn(),
    grammarProgress: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
    },
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    dailySkillPractice: {
      findFirst: vi.fn(),
      upsert: vi.fn(),
    },
    vocabulary: {
      findMany: vi.fn(),
    },
    ephemeralState: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
  },
  mockAuth: {
    userId: null as string | null,
  },
  mockCache: {
    invalidateDashboardCache: vi.fn(),
  },
  mockSharedMemory: new Map<string, unknown>(),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T,>(fn: () => Promise<T>) => await fn(),
  withPrismaRetry: async <T,>(fn: () => Promise<T>) => await fn(),
  handlePrismaError: (e: any) => ({
    error: e?.message || "DB Error",
    status: e?.code === "P1001" ? 503 : 500,
  }),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: mockCache.invalidateDashboardCache,
}));

vi.mock("@/infrastructure/cache/sharedStore", () => ({
  sharedStore: {
    get: vi.fn(async (k: string) => mockSharedMemory.get(k) ?? null),
    set: vi.fn(async (k: string, v: unknown) => {
      mockSharedMemory.set(k, v);
    }),
  },
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => false),
}));

import {
  GET as getGrammarProgress,
  POST as postGrammarProgress,
} from "@/app/api/ai/grammar/progress/route";
import { POST as postGrammarQuiz } from "@/app/api/ai/grammar/route";
import { POST as postGrammarExplain } from "@/app/api/ai/grammar/explain/route";
import { POST as postActivityAward } from "@/app/api/user/activity-award/route";
import { POST as postGamesRecord } from "@/app/api/games/record/route";
import { GET as getVocabulary } from "@/app/api/vocabulary/route";
import { useGrammarProgressStore } from "@/stores/grammarProgressStore";
import { usePracticeCatalogStore } from "@/stores/practiceCatalogStore";

describe("Grammar & Practice Security, Anti-Cheat, Outage & Isolation Remediation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSharedMemory.clear();
    mockAuth.userId = null;
    useGrammarProgressStore.getState().resetProgress();
    usePracticeCatalogStore.getState().resetForUser(null);
  });

  it("GR-01: rejects invalid/invented topicId with HTTP 400 and grants 0 XP when score < 60%", async () => {
    mockAuth.userId = "user_gr_1";

    const badTopicRes = await postGrammarProgress(
      new Request("http://localhost/api/ai/grammar/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId: "invented_topic_999", score: 100, xpEarned: 35 }),
      })
    );
    expect(badTopicRes.status).toBe(400);
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();

    // Score below 60% -> 0 XP
    const txCreate = vi.fn().mockResolvedValueOnce({
      id: "gp_low",
      userId: "user_gr_1",
      topicId: "present_simple",
      level: "basic",
      score: 40,
      xpEarned: 0,
    });
    mockPrisma.$transaction.mockImplementationOnce(async (fn: any) =>
      fn({
        grammarProgress: {
          findFirst: vi.fn().mockResolvedValueOnce(null),
          create: txCreate,
          update: vi.fn(),
        },
        profile: {
          update: vi.fn().mockResolvedValueOnce({
            id: "user_gr_1",
            totalXp: 100,
            minutesStudied: 11,
            level: 1,
            currentStreak: 1,
          }),
        },
        dailySkillPractice: { upsert: vi.fn().mockResolvedValueOnce({}) },
      })
    );

    const lowScoreRes = await postGrammarProgress(
      new Request("http://localhost/api/ai/grammar/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId: "present_simple", score: 40, xpEarned: 35 }),
      })
    );
    const lowJson = await lowScoreRes.json();
    expect(lowScoreRes.status).toBe(200);
    expect(lowJson.xpEarned).toBe(0);
    expect(txCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ xpEarned: 0 }),
      })
    );
  });

  it("GR-01: enforces daily +07:00 grammar replay XP ceiling (max 20 XP/day across repeats)", async () => {
    mockAuth.userId = "user_gr_replay";

    const runReplay = async () => {
      mockPrisma.$transaction.mockImplementationOnce(async (fn: any) =>
        fn({
          grammarProgress: {
            findFirst: vi.fn().mockResolvedValueOnce({
              id: "gp_mastered",
              score: 90,
              xpEarned: 35,
            }),
            update: vi.fn().mockResolvedValueOnce({
              id: "gp_mastered",
              topicId: "present_simple",
              score: 90,
              xpEarned: 35,
            }),
          },
          profile: {
            update: vi.fn().mockResolvedValueOnce({
              id: "user_gr_replay",
              totalXp: 200,
              minutesStudied: 20,
              level: 2,
              currentStreak: 2,
            }),
          },
          dailySkillPractice: { upsert: vi.fn().mockResolvedValueOnce({}) },
        })
      );

      const res = await postGrammarProgress(
        new Request("http://localhost/api/ai/grammar/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topicId: "present_simple", score: 100, xpEarned: 35 }),
        })
      );
      return res.json();
    };

    const r1 = await runReplay();
    const r2 = await runReplay();
    const r3 = await runReplay();

    expect(r1.xpEarned).toBe(10);
    expect(r2.xpEarned).toBe(10);
    expect(r3.xpEarned).toBe(0);
    expect(r3.replayQuotaReached).toBe(true);
  });

  it("GR-02: fails closed with HTTP 503 + Cache-Control private, no-store on DB outage & handles malformed JSON", async () => {
    mockAuth.userId = "user_gr_outage";
    const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });

    mockPrisma.grammarProgress.findMany.mockRejectedValueOnce(p1001);
    const getRes = await getGrammarProgress(new Request("http://localhost/api/ai/grammar/progress"));
    expect(getRes.status).toBe(503);
    expect(getRes.headers.get("Cache-Control")).toContain("no-store");

    mockPrisma.$transaction.mockRejectedValueOnce(p1001);
    const postRes = await postGrammarProgress(
      new Request("http://localhost/api/ai/grammar/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId: "present_simple", score: 80, xpEarned: 30 }),
      })
    );
    expect(postRes.status).toBe(503);
    expect(postRes.headers.get("Cache-Control")).toContain("no-store");

    const badJsonGrammar = await postGrammarQuiz(
      new NextRequest("http://localhost/api/ai/grammar", {
        method: "POST",
        body: "{bad_json",
      })
    );
    expect(badJsonGrammar.status).toBe(400);

    const badChatExplain = await postGrammarExplain(
      new NextRequest("http://localhost/api/ai/grammar/explain", {
        method: "POST",
        body: JSON.stringify({ topicId: "present_simple", mode: "chat", messages: [] }),
      })
    );
    expect(badChatExplain.status).toBe(400);
  });

  it("PR-03: activity-award, games/record fail closed with 503 + no-store and /api/vocabulary drops s-maxage on P1001", async () => {
    mockAuth.userId = "user_pr_outage";
    const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });

    mockPrisma.$transaction.mockRejectedValueOnce(p1001);
    const awardRes = await postActivityAward(
      new Request("http://localhost/api/user/activity-award", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xp: 10, minutes: 2, skill: "vocab" }),
      })
    );
    expect(awardRes.status).toBe(503);
    expect(awardRes.headers.get("Cache-Control")).toContain("no-store");

    mockPrisma.$transaction.mockRejectedValueOnce(p1001);
    const gameRes = await postGamesRecord(
      new Request("http://localhost/api/games/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameType: "wordlink", score: 60, durationSeconds: 20 }),
      })
    );
    expect(gameRes.status).toBe(503);
    expect(gameRes.headers.get("Cache-Control")).toContain("no-store");

    mockPrisma.vocabulary.findMany.mockRejectedValueOnce(p1001);
    const vocabRes = await getVocabulary(new Request("http://localhost/api/vocabulary?limit=10"));
    expect(vocabRes.status).toBe(200);
    expect(vocabRes.headers.get("Cache-Control")).toBe("no-store");
  });

  it("GR-03 & PR-04: resetProgress & resetForUser wipe all session caches completely across user switches", () => {
    const gStore = useGrammarProgressStore.getState();
    gStore.hydrateFromServer([{ topicId: "present_simple", score: 85 }], "user_alpha");
    gStore.setActiveLevel("advanced");
    gStore.setSearchQuery("inversion");
    gStore.setTopicTab("present_simple", "practice");
    gStore.saveExerciseSession("present_simple", {
      exercises: [],
      currentIndex: 2,
      answers: { 1: "goes" },
    });
    gStore.saveAiChatSession("present_simple", {
      messages: [{ role: "user", text: "Private question" }],
      draftInput: "Draft",
    });

    gStore.resetProgress();
    const gAfter = useGrammarProgressStore.getState();
    expect(gAfter.syncedUserId).toBeNull();
    expect(gAfter.completedTopicIds).toEqual([]);
    expect(gAfter.exerciseSessions).toEqual({});
    expect(gAfter.aiChatSessions).toEqual({});
    expect(gAfter.topicWorkspaceTabs).toEqual({});
    expect(gAfter.catalogFilters).toEqual({ activeLevel: "all", searchQuery: "" });

    const pStore = usePracticeCatalogStore.getState();
    pStore.setSubMode("speaking");
    pStore.setCurrentIndex(7);
    pStore.addEarnedXp(45);
    pStore.setIsCompleted(true);
    pStore.resetForUser("user_beta");

    const pAfter = usePracticeCatalogStore.getState();
    expect(pAfter.ownerUserId).toBe("user_beta");
    expect(pAfter.subMode).toBe("quiz");
    expect(pAfter.currentIndex).toBe(0);
    expect(pAfter.totalEarnedXp).toBe(0);
    expect(pAfter.isCompleted).toBe(false);
    expect(Object.keys(pAfter.customVocabsCache)).toEqual(["default"]);
  });

  it("GR-05 & PR-07: removes all 7 orphaned dead components and barrel exports", () => {
    const deletedPaths = [
      "features/grammar/components/catalog/GrammarHeroMetrics.tsx",
      "features/practice/components/PracticeMatchPairsArena.tsx",
      "features/practice/components/PracticeSentenceBuilderArena.tsx",
      "features/practice/components/PracticeArenaHeader.tsx",
      "features/practice/components/PracticeArenaNavigation.tsx",
      "features/practice/components/PracticeWordLabDrawer.tsx",
      "features/practice/components/PracticeWordLabSidebar.tsx",
    ];
    for (const rel of deletedPaths) {
      expect(fs.existsSync(path.join(process.cwd(), rel))).toBe(false);
    }

    const practiceIndex = fs.readFileSync(
      path.join(process.cwd(), "features/practice/index.ts"),
      "utf8"
    );
    expect(practiceIndex).not.toContain("PracticeMatchPairsArena");
    expect(practiceIndex).not.toContain("PracticeSentenceBuilderArena");
    expect(practiceIndex).not.toContain("PracticeArenaHeader");

    const grammarCatalogIndex = fs.readFileSync(
      path.join(process.cwd(), "features/grammar/components/catalog/index.ts"),
      "utf8"
    );
    expect(grammarCatalogIndex).not.toContain("GrammarHeroMetrics");
  });
});
