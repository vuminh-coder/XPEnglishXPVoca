// @vitest-environment node
import crypto from "crypto";
import { describe, it, expect, beforeEach, vi } from "vitest";

const {
  mockAuth,
  mockPrisma,
  mockRateLimit,
  mockDistributedRateLimit,
  mockCache,
  mockGeminiKey,
} = vi.hoisted(() => ({
  mockAuth: {
    userId: "user_exam_test_1" as string | null,
    throwDbError: false,
  },
  mockPrisma: {
    ephemeralState: {
      findUnique: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
    },
    examType: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    exam: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    examAttempt: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    dailySkillPractice: {
      upsert: vi.fn(),
    },
    $transaction: vi.fn(),
  },
  mockRateLimit: {
    blocked: false,
  },
  mockDistributedRateLimit: {
    blocked: false,
  },
  mockCache: {
    invalidateDashboardCache: vi.fn(),
  },
  mockGeminiKey: {
    value: "",
  },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => {
    if (mockAuth.throwDbError) {
      const err = new Error("Can't reach database server") as Error & { code?: string };
      err.code = "P1001";
      throw err;
    }
    return mockAuth.userId;
  },
}));

vi.mock("@/infrastructure/security/rateLimit", () => ({
  isRateLimited: vi.fn(() => mockRateLimit.blocked),
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => mockDistributedRateLimit.blocked),
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: mockCache.invalidateDashboardCache,
}));

vi.mock("@/infrastructure/security/aiGuard", async () => {
  const actual = await vi.importActual<typeof import("@/infrastructure/security/aiGuard")>(
    "@/infrastructure/security/aiGuard"
  );
  return {
    ...actual,
    getServerGeminiApiKey: () => mockGeminiKey.value,
  };
});

import { POST as generateAiExam } from "@/app/api/ai/exam-generate/route";
import { POST as submitExamAttempt, GET as getExamAttempts } from "@/app/api/exams/attempts/route";
import { GET as getExamStats } from "@/app/api/exams/stats/route";
import { POST as gradeWriting } from "@/app/api/ai/exam-writing-grade/route";
import { POST as explainQuestion } from "@/app/api/ai/exam-explain/route";
import {
  AI_EXAM_POOL_ID,
  signAiExamSnapshot,
  verifyAiExamSnapshotToken,
} from "@/features/exam-prep/utils/examServerSecurity";
import { MOCK_EXAM_PAPERS } from "@/features/exam-prep/data/exam-papers";

describe("Exam Prep Audit API Remediation (EX-01, EX-02, EX-03)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.userId = "user_exam_test_1";
    mockAuth.throwDbError = false;
    mockRateLimit.blocked = false;
    mockDistributedRateLimit.blocked = false;
    mockGeminiKey.value = "";

    mockPrisma.ephemeralState.findUnique.mockResolvedValue(null);
    mockPrisma.ephemeralState.create.mockResolvedValue({ key: "created" });
    mockPrisma.ephemeralState.upsert.mockResolvedValue({ key: "upserted" });
    mockPrisma.examType.findFirst.mockResolvedValue({ id: "et_toeic", name: "TOEIC" });
    mockPrisma.exam.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) => ({
      id: where.id,
      title: "Mock Official Paper",
    }));
    mockPrisma.examAttempt.create.mockImplementation(async ({ data }: { data: { examId: string; totalScore: number } }) => ({
      id: "attempt_tx_1",
      examId: data.examId,
      totalScore: data.totalScore,
    }));
    mockPrisma.profile.findUnique.mockResolvedValue({ totalXp: 100, level: 2, title: "Learner" });
    mockPrisma.profile.update.mockResolvedValue({
      id: "user_exam_test_1",
      totalXp: 145,
      level: 2,
      title: "Learner",
      coins: 30,
      minutesStudied: 25,
    });
    mockPrisma.dailySkillPractice.upsert.mockResolvedValue({ id: "dsp_1" });
    mockPrisma.$transaction.mockImplementation(async (fn: (tx: typeof mockPrisma) => Promise<unknown>) =>
      fn(mockPrisma)
    );
  });

  describe("1. POST /api/ai/exam-generate", () => {
    it("blocks Guest callers with 401", async () => {
      mockAuth.userId = null;
      const req = new Request("http://localhost:3000/api/ai/exam-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: "Travel", questionCount: 10 }),
      });
      const res = await generateAiExam(req);
      expect(res.status).toBe(401);
    });

    it("clamps questionCount to 5..40, attaches AbortSignal timeout, signs aiExamToken & saves EphemeralState snapshot", async () => {
      mockGeminiKey.value = "test_gemini_key";
      const manyQuestions = Array.from({ length: 48 }).map((_, i) => ({
        id: `gen_q_${i + 1}`,
        partNumber: 5,
        partTitle: "Part 5",
        section: "READING",
        questionText: `Sentence ${i + 1}`,
        options: [
          { key: "A", text: "alpha" },
          { key: "B", text: "beta" },
          { key: "C", text: "gamma" },
          { key: "D", text: "delta" },
        ],
        correctAnswer: "B",
        explanation: "Mock",
      }));

      let capturedSignal: AbortSignal | undefined;
      const originalFetch = globalThis.fetch;
      globalThis.fetch = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
        capturedSignal = init?.signal ?? undefined;
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        title: "Generated Clamp Exam",
                        questions: manyQuestions,
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }) as typeof fetch;

      try {
        const req = new Request("http://localhost:3000/api/ai/exam-generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: "Engineering <script>", targetScore: "700+", questionCount: 999 }),
        });
        const res = await generateAiExam(req);
        const json = await res.json();

        expect(res.status).toBe(200);
        expect(res.headers.get("Cache-Control")).toBe("private, no-store");
        expect(capturedSignal).toBeInstanceOf(AbortSignal);
        expect(json.success).toBe(true);
        expect(json.data.examId).toMatch(/^ai_exam_/);
        expect(typeof json.data.aiExamToken).toBe("string");
        expect(json.data.questions.length).toBe(40);
        expect(mockPrisma.ephemeralState.upsert).toHaveBeenCalledTimes(1);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    it("fails closed with 503 when auth layer sees DB unavailability", async () => {
      mockAuth.throwDbError = true;
      const req = new Request("http://localhost:3000/api/ai/exam-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: "Business", questionCount: 10 }),
      });
      const res = await generateAiExam(req);
      expect(res.status).toBe(503);
    });
  });

  describe("2. POST & GET /api/exams/attempts", () => {
    it("enforces rate limit (429) on POST", async () => {
      mockRateLimit.blocked = true;
      const req = new Request("http://localhost:3000/api/exams/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId: "toeic_mini_speed_01", userAnswers: {} }),
      });
      const res = await submitExamAttempt(req);
      expect(res.status).toBe(429);
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    });

    it("rejects forged ai_exam_* submission without valid token or snapshot (400)", async () => {
      const req = new Request("http://localhost:3000/api/exams/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId: "ai_exam_forged_9999",
          aiExamToken: "invalid.token",
          timeSpentSeconds: 90,
          userAnswers: { ai_q1: "A" },
        }),
      });
      const res = await submitExamAttempt(req);
      expect(res.status).toBe(400);
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });

    it("scores verified ai_exam_* from signed HMAC token, attaches AI_EXAM_POOL_ID without creating junk Exam rows, and blocks duplicate XP replay", async () => {
      const examId = "ai_exam_verified_case_1";
      const token = signAiExamSnapshot({
        examId,
        userId: "user_exam_test_1",
        title: "AI Business Sprint",
        examType: "TOEIC_MINI",
        answerKey: { q1: "A", q2: "B", q3: "C" },
      });

      mockPrisma.exam.findUnique.mockResolvedValueOnce(null);
      mockPrisma.exam.create.mockResolvedValueOnce({
        id: AI_EXAM_POOL_ID,
        title: "AI Adaptive Practice Bank",
      });

      const req1 = new Request("http://localhost:3000/api/exams/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId,
          aiExamToken: token,
          timeSpentSeconds: 120,
          userAnswers: { q1: "A", q2: "B", q3: "D" },
        }),
      });
      const res1 = await submitExamAttempt(req1);
      const json1 = await res1.json();

      expect(res1.status).toBe(200);
      expect(json1.success).toBe(true);
      expect(json1.accuracyPercent).toBe(67);
      expect(json1.xpAwarded).toBeGreaterThan(0);
      expect(json1.xpAwarded).toBeLessThanOrEqual(60);
      expect(mockPrisma.exam.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ id: AI_EXAM_POOL_ID }),
        })
      );
      expect(mockPrisma.examAttempt.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ examId: AI_EXAM_POOL_ID }),
        })
      );

      // Simulate replay hitting P2002 unique constraint on ephemeralState claim key
      const dupErr = new Error("Unique constraint failed") as Error & { code?: string };
      dupErr.code = "P2002";
      mockPrisma.ephemeralState.create.mockRejectedValueOnce(dupErr);

      const req2 = new Request("http://localhost:3000/api/exams/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId,
          aiExamToken: token,
          timeSpentSeconds: 120,
          userAnswers: { q1: "A", q2: "B", q3: "C" },
        }),
      });
      const res2 = await submitExamAttempt(req2);
      const json2 = await res2.json();
      expect(res2.status).toBe(200);
      expect(json2.xpAwarded).toBe(0);
      expect(json2.coinsAwarded).toBe(0);
    });

    it("grants 0 XP/Coins for fast submit (< 15s) or 0 correct answers, and respects daily 300 XP cap + same-paper replay cap", async () => {
      const miniPaper = MOCK_EXAM_PAPERS.find((p) => p.id === "toeic_mini_speed_01");
      expect(miniPaper).toBeDefined();
      const firstQ = miniPaper!.questions[0];

      // 1) Fast submit < 15s
      const fastRes = await submitExamAttempt(
        new Request("http://localhost:3000/api/exams/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            examId: "toeic_mini_speed_01",
            timeSpentSeconds: 10,
            userAnswers: { [firstQ.id]: firstQ.correctAnswer },
          }),
        })
      );
      const fastJson = await fastRes.json();
      expect(fastRes.status).toBe(200);
      expect(fastJson.xpAwarded).toBe(0);
      expect(fastJson.coinsAwarded).toBe(0);

      // 2) 0 correct answers after >= 15s
      const wrongChoice = firstQ.correctAnswer === "A" ? "B" : "A";
      const zeroRes = await submitExamAttempt(
        new Request("http://localhost:3000/api/exams/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            examId: "toeic_mini_speed_01",
            timeSpentSeconds: 60,
            userAnswers: { [firstQ.id]: wrongChoice },
          }),
        })
      );
      const zeroJson = await zeroRes.json();
      expect(zeroRes.status).toBe(200);
      expect(zeroJson.xpAwarded).toBe(0);
      expect(zeroJson.coinsAwarded).toBe(0);

      // 3) Same official paper repeat same day -> capped <= 15 XP / <= 5 Coins, daily XP already 292 -> remainder 8 XP
      mockPrisma.ephemeralState.findUnique.mockImplementation(async ({ where }: { where: { key: string } }) => {
        if (where.key.startsWith("exam_paper_reward:")) {
          return { valueJson: JSON.stringify({ examId: "toeic_mini_speed_01", count: 1 }) };
        }
        if (where.key.startsWith("exam_daily_xp:")) {
          return { valueJson: JSON.stringify({ xp: 292 }) };
        }
        return null;
      });

      const cappedRes = await submitExamAttempt(
        new Request("http://localhost:3000/api/exams/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            examId: "toeic_mini_speed_01",
            timeSpentSeconds: 90,
            userAnswers: { [firstQ.id]: firstQ.correctAnswer },
          }),
        })
      );
      const cappedJson = await cappedRes.json();
      expect(cappedRes.status).toBe(200);
      expect(cappedJson.xpAwarded).toBeLessThanOrEqual(8);
      expect(cappedJson.coinsAwarded).toBeLessThanOrEqual(5);
    });

    it("records exact primarySkill in DailySkillPractice for reading, speaking, and writing official exams", async () => {
      const cases = [
        { examId: "ielts_reading_sprint_01", expectedSkill: "reading" },
        { examId: "toeic_speaking_pro_01", expectedSkill: "speaking" },
        { examId: "toeic_writing_pro_01", expectedSkill: "writing" },
      ] as const;

      for (const testCase of cases) {
        mockPrisma.dailySkillPractice.upsert.mockClear();
        const paper = MOCK_EXAM_PAPERS.find((p) => p.id === testCase.examId);
        expect(paper).toBeDefined();
        const q0 = paper!.questions[0];

        const res = await submitExamAttempt(
          new Request("http://localhost:3000/api/exams/attempts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              examId: testCase.examId,
              timeSpentSeconds: 90,
              userAnswers: { [q0.id]: q0.correctAnswer },
            }),
          })
        );

        expect(res.status).toBe(200);
        expect(mockPrisma.dailySkillPractice.upsert).toHaveBeenCalledWith(
          expect.objectContaining({
            where: {
              userId_skill_date: expect.objectContaining({
                skill: testCase.expectedSkill,
              }),
            },
          })
        );
      }
    });

    it("fails closed with 503 and private no-store header when DB throws P1001 on POST and GET", async () => {
      const dbErr = new Error("Connection refused") as Error & { code?: string };
      dbErr.code = "P1001";
      mockPrisma.$transaction.mockRejectedValueOnce(dbErr);

      const postRes = await submitExamAttempt(
        new Request("http://localhost:3000/api/exams/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ examId: "toeic_mini_speed_01", timeSpentSeconds: 30 }),
        })
      );
      expect(postRes.status).toBe(503);
      expect(postRes.headers.get("Cache-Control")).toBe("private, no-store");

      mockPrisma.examAttempt.findMany.mockRejectedValueOnce(dbErr);
      const getRes = await getExamAttempts(
        new Request("http://localhost:3000/api/exams/attempts?limit=10")
      );
      expect(getRes.status).toBe(503);
      expect(getRes.headers.get("Cache-Control")).toBe("private, no-store");
    });
  });

  describe("3. GET /api/exams/stats & AI Explain / Writing Limits", () => {
    it("returns genuine 0 values instead of fabricated 850/7.5/78 defaults when authenticated user has 0 attempts", async () => {
      mockPrisma.examAttempt.findMany.mockResolvedValueOnce([]);
      const res = await getExamStats(new Request("http://localhost:3000/api/exams/stats"));
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
      expect(json.stats).toEqual({
        totalCompleted: 0,
        bestToeicScore: 0,
        bestIeltsBand: 0,
        avgAccuracy: 0,
        totalMinutesSpent: 0,
        recentProgression: [],
      });
    });

    it("fails closed with 503 on GET /api/exams/stats when DB is unavailable", async () => {
      const dbErr = new Error("DB unreachable") as Error & { code?: string };
      dbErr.code = "P1001";
      mockPrisma.examAttempt.findMany.mockRejectedValueOnce(dbErr);

      const res = await getExamStats(new Request("http://localhost:3000/api/exams/stats"));
      expect(res.status).toBe(503);
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    });

    it("rejects oversized essay (> 8000 chars) on /api/ai/exam-writing-grade and empty question on /api/ai/exam-explain", async () => {
      const longEssayRes = await gradeWriting(
        new Request("http://localhost:3000/api/ai/exam-writing-grade", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: "Write an email",
            userEssay: "x".repeat(8001),
            examType: "TOEIC",
          }),
        })
      );
      expect(longEssayRes.status).toBe(400);
      expect(longEssayRes.headers.get("Cache-Control")).toBe("private, no-store");

      const emptyExplainRes = await explainQuestion(
        new Request("http://localhost:3000/api/ai/exam-explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionText: "   " }),
        })
      );
      expect(emptyExplainRes.status).toBe(400);
      expect(emptyExplainRes.headers.get("Cache-Control")).toBe("private, no-store");
    });
  });

  describe("4. Exam HMAC Secret Fail-Closed (No Hardcoded Production Fallback)", () => {
    it("fails closed in production when JWT_SECRET is missing instead of signing or accepting xp_local_exam_fallback_secret", () => {
      const env = process.env as Record<string, string | undefined>;
      const prevNodeEnv = env.NODE_ENV;
      const prevJwtSecret = env.JWT_SECRET;

      env.NODE_ENV = "production";
      delete env.JWT_SECRET;

      try {
        expect(() =>
          signAiExamSnapshot({
            examId: "ai_exam_repro",
            userId: "user_1",
            title: "Repro Exam",
            examType: "TOEIC_MINI",
            answerKey: { q1: "A" },
          })
        ).toThrow();

        const forgedBody = Buffer.from(
          JSON.stringify({
            examId: "ai_exam_repro",
            userId: "user_1",
            title: "Forged",
            examType: "TOEIC_MINI",
            answerKey: { q1: "A" },
            exp: Date.now() + 60_000,
          }),
          "utf8"
        )
          .toString("base64")
          .replace(/=/g, "")
          .replace(/\+/g, "-")
          .replace(/\//g, "_");
        const forgedSig = crypto
          .createHmac("sha256", "xp_local_exam_fallback_secret")
          .update(forgedBody)
          .digest("base64")
          .replace(/=/g, "")
          .replace(/\+/g, "-")
          .replace(/\//g, "_");

        expect(() =>
          verifyAiExamSnapshotToken(`${forgedBody}.${forgedSig}`, "ai_exam_repro", "user_1")
        ).toThrow();
      } finally {
        if (prevNodeEnv === undefined) delete env.NODE_ENV;
        else env.NODE_ENV = prevNodeEnv;
        if (prevJwtSecret === undefined) delete env.JWT_SECRET;
        else env.JWT_SECRET = prevJwtSecret;
      }
    });
  });
});
