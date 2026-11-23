import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma, mockAuth, mockCache } = vi.hoisted(() => ({
  mockPrisma: {
    $transaction: vi.fn(),
    grammarProgress: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
    },
    profile: {
      update: vi.fn(),
    },
    dailySkillPractice: {
      upsert: vi.fn(),
    },
  },
  mockAuth: {
    userId: null as string | null,
  },
  mockCache: {
    invalidateDashboardCache: vi.fn(),
  },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T>(fn: () => Promise<T>) => await fn(),
  withPrismaRetry: async <T>(fn: () => Promise<T>) => await fn(),
  handlePrismaError: (e: Error) => ({ error: e.message, status: 500 }),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: mockCache.invalidateDashboardCache,
}));

vi.mock("@/infrastructure/security/aiGuard", () => ({
  getServerGeminiApiKey: () => "",
  sanitizeAiInput: (v: string, max = 120) => v.slice(0, max),
}));

import { POST as postGrammarQuiz } from "@/app/api/ai/grammar/route";
import { POST as postGrammarProgress } from "@/app/api/ai/grammar/progress/route";
import { useGrammarProgressStore } from "@/stores/grammarProgressStore";

describe("Grammar API & Store Standards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.userId = null;
    useGrammarProgressStore.setState({
      completedTopicIds: [],
      inProgressTopicIds: [],
      quizScores: {},
      aiChatSessions: {},
      exerciseSessions: {},
      syncedUserId: null,
    });
  });

  it("POST /api/ai/grammar serves deterministic 5-question fallback drills for guests (HTTP 200, zero 401)", async () => {
    mockAuth.userId = null;
    const req = new NextRequest("http://localhost:3005/api/ai/grammar", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.9" },
      body: JSON.stringify({
        topic: "present_simple",
        level: "basic",
        count: 5,
      }),
    });

    const res = await postGrammarQuiz(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(Array.isArray(json.exercises)).toBe(true);
    expect(json.exercises).toHaveLength(5);
    expect(json.exercises[0].sentence.length).toBeGreaterThan(5);
    expect(json.exercises[0].options.length).toBeGreaterThanOrEqual(4);
    expect(json.exercises[0].correctAnswer).toBeTruthy();
    expect(json.exercises[0].explanation).toBeTruthy();
  });

  it("POST /api/ai/grammar/progress handles guest mode safely without touching DB", async () => {
    mockAuth.userId = null;
    const req = new NextRequest("http://localhost:3005/api/ai/grammar/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topicId: "present_simple",
        score: 80,
        xpEarned: 30,
        timeSpentSeconds: 90,
      }),
    });

    const res = await postGrammarProgress(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.guest).toBe(true);
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  it("POST /api/ai/grammar/progress awards full XP once and caps repeat mastery reward at 10 XP", async () => {
    mockAuth.userId = "user_grammar_1";

    // Case 1: First completion
    mockPrisma.$transaction.mockImplementationOnce(async (fn) => {
      const tx = {
        grammarProgress: {
          findFirst: vi.fn().mockResolvedValueOnce(null),
          create: vi.fn().mockResolvedValueOnce({
            id: "gp_1",
            topicId: "present_simple",
            score: 80,
            attempts: 1,
          }),
          update: vi.fn(),
        },
        profile: {
          update: vi.fn().mockResolvedValueOnce({
            id: "user_grammar_1",
            totalXp: 130,
            minutesStudied: 12,
            level: 2,
            currentStreak: 3,
          }),
        },
        dailySkillPractice: {
          upsert: vi.fn().mockResolvedValueOnce({}),
        },
      };
      return await fn(tx);
    });

    const firstReq = new NextRequest("http://localhost:3005/api/ai/grammar/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topicId: "present_simple",
        score: 80,
        xpEarned: 30,
        timeSpentSeconds: 90,
      }),
    });

    const firstRes = await postGrammarProgress(firstReq);
    const firstJson = await firstRes.json();

    expect(firstRes.status).toBe(200);
    expect(firstJson.success).toBe(true);
    expect(firstJson.guest).toBe(false);
    expect(firstJson.xpEarned).toBe(30);
    expect(firstJson.profile.totalXp).toBe(130);
    expect(mockCache.invalidateDashboardCache).toHaveBeenCalledWith("user_grammar_1");

    // Case 2: Repeat farming attempt on already mastered topic (existing.score = 80 >= 60)
    mockPrisma.$transaction.mockImplementationOnce(async (fn) => {
      const tx = {
        grammarProgress: {
          findFirst: vi.fn().mockResolvedValueOnce({
            id: "gp_1",
            topicId: "present_simple",
            score: 80,
            attempts: 1,
          }),
          create: vi.fn(),
          update: vi.fn().mockResolvedValueOnce({
            id: "gp_1",
            topicId: "present_simple",
            score: 100,
            attempts: 2,
          }),
        },
        profile: {
          update: vi.fn().mockResolvedValueOnce({
            id: "user_grammar_1",
            totalXp: 140,
            minutesStudied: 13,
            level: 2,
            currentStreak: 3,
          }),
        },
        dailySkillPractice: {
          upsert: vi.fn().mockResolvedValueOnce({}),
        },
      };
      return await fn(tx);
    });

    const repeatReq = new NextRequest("http://localhost:3005/api/ai/grammar/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topicId: "present_simple",
        score: 100,
        xpEarned: 35,
        timeSpentSeconds: 60,
      }),
    });

    const repeatRes = await postGrammarProgress(repeatReq);
    const repeatJson = await repeatRes.json();

    expect(repeatRes.status).toBe(200);
    expect(repeatJson.xpEarned).toBe(10);
  });

  it("useGrammarProgressStore isolates mastery state between users and guests", () => {
    const store = useGrammarProgressStore.getState();

    // Hydrate User A
    store.hydrateFromServer(
      [{ topicId: "present_simple", score: 90 }],
      "user_alpha"
    );

    expect(useGrammarProgressStore.getState().completedTopicIds).toEqual([
      "present_simple",
    ]);
    expect(useGrammarProgressStore.getState().syncedUserId).toBe("user_alpha");

    // Switching to User B must NOT retain User A's mastered topics
    store.hydrateFromServer([], "user_beta");
    expect(useGrammarProgressStore.getState().completedTopicIds).toEqual([]);
    expect(useGrammarProgressStore.getState().quizScores).toEqual({});
    expect(useGrammarProgressStore.getState().syncedUserId).toBe("user_beta");

    // Switching to Guest (local_user) resets stale authenticated user cache
    store.hydrateFromServer([], null);
    expect(useGrammarProgressStore.getState().completedTopicIds).toEqual([]);
    expect(useGrammarProgressStore.getState().syncedUserId).toBeNull();
  });
});
