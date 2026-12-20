import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockAuthState, mockMemStore, mockPrismaState } = vi.hoisted(() => {
  const store = {
    ephemeral: new Map<string, { valueJson: string; expiresAt: Date }>(),
    profile: { id: "user_ls_p1_1", role: "USER", totalXp: 200, minutesStudied: 20 },
    progressRow: null as any,
    dbDown: false,
  };

  const makeInitErr = () =>
    Object.assign(new Error("Can't reach database server at 127.0.0.1:5432"), {
      name: "PrismaClientInitializationError",
      code: "P1001",
    });

  const mPrisma: any = {
    profile: {
      findUnique: vi.fn(async ({ where }: any) => {
        if (store.dbDown) throw makeInitErr();
        return where?.id === store.profile.id ? { ...store.profile } : null;
      }),
      update: vi.fn(async ({ data }: any) => {
        if (store.dbDown) throw makeInitErr();
        if (data?.totalXp?.increment) store.profile.totalXp += data.totalXp.increment;
        if (data?.minutesStudied?.increment) {
          store.profile.minutesStudied += data.minutesStudied.increment;
        }
        return { ...store.profile };
      }),
    },
    listeningLesson: {
      findUnique: vi.fn(async () => {
        if (store.dbDown) throw makeInitErr();
        return { id: "listen_001" };
      }),
      findFirst: vi.fn(async () => {
        if (store.dbDown) throw makeInitErr();
        return { id: "listen_001", orderIndex: 1 };
      }),
    },
    listeningProgress: {
      findFirst: vi.fn(async () => {
        if (store.dbDown) throw makeInitErr();
        return store.progressRow;
      }),
      findUnique: vi.fn(async () => {
        if (store.dbDown) throw makeInitErr();
        return store.progressRow;
      }),
      upsert: vi.fn(async ({ create, update }: any) => {
        if (store.dbDown) throw makeInitErr();
        store.progressRow = {
          id: "prog_p1_1",
          ...(store.progressRow || create),
          ...update,
        };
        return store.progressRow;
      }),
      deleteMany: vi.fn(async () => {
        if (store.dbDown) throw makeInitErr();
        store.progressRow = null;
        return { count: 1 };
      }),
    },
    dailySkillPractice: {
      upsert: vi.fn(async () => ({ id: "dsp_p1_1" })),
    },
    listeningNote: {
      findUnique: vi.fn(async () => {
        if (store.dbDown) throw makeInitErr();
        return null;
      }),
    },
    ephemeralState: {
      findUnique: vi.fn(async ({ where }: any) => {
        if (store.dbDown) throw makeInitErr();
        return store.ephemeral.get(where.key) ?? null;
      }),
      create: vi.fn(async ({ data }: any) => {
        if (store.dbDown) throw makeInitErr();
        if (store.ephemeral.has(data.key)) {
          throw Object.assign(new Error("Unique constraint failed"), { code: "P2002" });
        }
        const val = { valueJson: data.valueJson, expiresAt: data.expiresAt };
        store.ephemeral.set(data.key, val);
        return val;
      }),
      upsert: vi.fn(async ({ where, create, update }: any) => {
        if (store.dbDown) throw makeInitErr();
        const val = {
          valueJson: update?.valueJson ?? create.valueJson,
          expiresAt: create.expiresAt,
        };
        store.ephemeral.set(where.key, val);
        return val;
      }),
    },
    $queryRaw: vi.fn(async () => [{ totalXp: store.profile.totalXp }]),
    $transaction: vi.fn(async (fn: any) => fn(mPrisma)),
  };

  return {
    mockAuthState: { userId: "user_ls_p1_1" as string | null },
    mockMemStore: store,
    mockPrismaState: mPrisma,
  };
});

vi.mock("@/infrastructure/database/prisma", async (importOriginal) => {
  const actual = await importOriginal<any>();
  return {
    ...actual,
    prisma: mockPrismaState,
  };
});

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(async () => mockAuthState.userId),
}));

import { checkEquivalenceMatch } from "@/features/listening/utils/dictationEngine";
import { evaluateShadowingSpeech } from "@/features/shadowing/utils/speechEvaluator";
import { POST as postProgress } from "@/app/api/listening/progress/route";
import { GET as getLessonDetail } from "@/app/api/listening/lessons/[id]/route";
import { POST as postEvaluateSpeech } from "@/app/api/listening/evaluate-speech/route";
import {
  GET as getVideoQuiz,
  POST as postVideoQuiz,
} from "@/app/api/video-catalog/lessons/[id]/quiz/route";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import { useListeningStore } from "@/stores/listeningStore";
import {
  getListeningLessonDetailCacheKey,
  invalidateListeningLessonCaches,
} from "@/features/listening/utils/lessonCacheKey";

describe("LS Stage 8 PR-P1 Logic, Scoring, Cache & Sync Regression", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    memoryRateLimiter.reset("rl:listening_progress_user_ls_p1_1");
    memoryRateLimiter.reset("rl:evaluate_speech_127.0.0.1");
    memoryRateLimiter.reset("rl:video_quiz_get_127.0.0.1");
    memoryRateLimiter.reset("rl:video_quiz_submit_user_ls_p1_1");
    memoryCache.invalidatePattern(/.*/);
    mockAuthState.userId = "user_ls_p1_1";
    mockMemStore.ephemeral.clear();
    mockMemStore.dbDown = false;
    mockMemStore.profile = {
      id: "user_ls_p1_1",
      role: "USER",
      totalXp: 200,
      minutesStudied: 20,
    };
    mockMemStore.progressRow = null;
  });

  it("LS-05: blocks negative <-> positive contraction flips while preserving canonical dictation matches", () => {
    expect(checkEquivalenceMatch("won't", "will")).toBe(false);
    expect(checkEquivalenceMatch("will", "won't")).toBe(false);
    expect(checkEquivalenceMatch("isn't", "is")).toBe(false);
    expect(checkEquivalenceMatch("didn't", "did")).toBe(false);
    expect(checkEquivalenceMatch("don't", "do")).toBe(true);
    expect(checkEquivalenceMatch("can't", "not")).toBe(true);
  });

  it("LS-04: invalidates unified v7+ detail cache across progress writes and propagates 503 on DB outage", async () => {
    const key = getListeningLessonDetailCacheKey("listen_001", "user_ls_p1_1");
    memoryCache.set(key, { success: true, data: { id: "listen_001", stale: true } }, 60000);
    invalidateListeningLessonCaches(memoryCache, ["listen_001"]);
    expect(memoryCache.get(key)).toBeNull();

    mockMemStore.dbDown = true;
    const res = await getLessonDetail(
      new NextRequest("http://localhost:3000/api/listening/lessons/listen_001"),
      { params: Promise.resolve({ id: "listen_001" }) }
    );
    expect(res.status).toBe(503);
  });

  it("LS-06: prevents COMPLETED -> IN_PROGRESS downgrade and caps incomplete shadowing speech < 80", async () => {
    mockMemStore.progressRow = {
      id: "prog_done",
      userId: "user_ls_p1_1",
      lessonId: "listen_001",
      status: "COMPLETED",
      timeSpent: 60,
      completedSentences: [0, 1],
      inlineAiScores: {},
    };

    const res = await postProgress(
      new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: "listen_001",
          status: "IN_PROGRESS",
          completedSentences: [0, 1],
          timeSpent: 65,
          xpEarned: 0,
          skill: "shadowing",
        }),
      })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.status).toBe("COMPLETED");

    // Partial shadowing transcript missing half the words cannot pass >= 80
    const partialEval = evaluateShadowingSpeech({
      targetText: "I would like a cup of coffee please",
      recognizedText: "I would like a",
      durationSec: 3,
    });
    expect(partialEval.overallScore).toBeLessThan(80);
  });

  it("LS-06: evaluate-speech rejects oversized payloads with 400", async () => {
    const res = await postEvaluateSpeech(
      new NextRequest("http://localhost:3000/api/listening/evaluate-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetText: "hello ".repeat(150),
          recognizedText: "hello",
          durationSec: 2,
        }),
      })
    );
    expect(res.status).toBe(400);
  });

  it("LS-08: quiz requires auth (401), hides correctAnswer on GET, awards 0 XP below 60%, blocks replay XP on repeat pass, and returns 503 when DB is unavailable", async () => {
    mockAuthState.userId = null;
    const unauthGetRes = await getVideoQuiz(
      new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz"),
      { params: Promise.resolve({ id: "mov_rom_08" }) }
    );
    expect(unauthGetRes.status).toBe(401);

    mockAuthState.userId = "user_ls_p1_1";
    const getRes = await getVideoQuiz(
      new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz"),
      { params: Promise.resolve({ id: "mov_rom_08" }) }
    );
    expect(getRes.status).toBe(200);
    const getJson = await getRes.json();
    expect(getJson.quiz.questions[0].correctAnswer).toBeUndefined();

    const questions = MOCK_VIDEO_LESSONS.find((l) => l.id === "mov_rom_08")!.quiz!.questions;

    const halfCount = Math.floor(questions.length / 2);
    const failAnswers = questions.map((q, idx) =>
      idx < halfCount ? q.correctAnswer : ((q.correctAnswer ?? 0) + 1) % 4
    );
    const failRes = await postVideoQuiz(
      new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: failAnswers }),
      }),
      { params: Promise.resolve({ id: "mov_rom_08" }) }
    );
    const failJson = await failRes.json();
    expect(failRes.status).toBe(200);
    expect(failJson.summary.isPassed).toBe(false);
    expect(failJson.summary.xpEarned).toBe(0);

    const passAnswers = questions.map((q) => q.correctAnswer);
    const pass1Res = await postVideoQuiz(
      new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: passAnswers }),
      }),
      { params: Promise.resolve({ id: "mov_rom_08" }) }
    );
    const pass1Json = await pass1Res.json();
    expect(pass1Json.summary.isPassed).toBe(true);
    expect(pass1Json.summary.xpEarned).toBeGreaterThan(0);

    const pass2Res = await postVideoQuiz(
      new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: passAnswers }),
      }),
      { params: Promise.resolve({ id: "mov_rom_08" }) }
    );
    const pass2Json = await pass2Res.json();
    expect(pass2Json.summary.xpEarned).toBe(0);
    expect(mockPrismaState.profile.update).toHaveBeenCalledTimes(1);

    mockMemStore.dbDown = true;
    const outageRes = await postVideoQuiz(
      new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: passAnswers }),
      }),
      { params: Promise.resolve({ id: "mov_rom_08" }) }
    );
    expect(outageRes.status).toBe(503);
  });

  it("LS-09: clears useListeningStore completedLessonIds & attempts when owner user changes", () => {
    const store = useListeningStore.getState();
    store.syncOwnerUser("user_A");
    store.markLessonCompleted("listen_001");
    expect(useListeningStore.getState().completedLessonIds).toContain("listen_001");

    useListeningStore.getState().syncOwnerUser("user_B");
    expect(useListeningStore.getState().ownerUserId).toBe("user_B");
    expect(useListeningStore.getState().completedLessonIds).toEqual([]);
    expect(useListeningStore.getState().userAttempts).toEqual([]);
  });
});
