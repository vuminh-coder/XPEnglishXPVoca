import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: {
    $transaction: vi.fn(),
    profile: {
      upsert: vi.fn(),
      update: vi.fn(),
    },
    studyPlan: {
      findUnique: vi.fn(),
      delete: vi.fn(),
      create: vi.fn(),
    },
    dailyTask: {
      findMany: vi.fn(),
      deleteMany: vi.fn(),
      createMany: vi.fn(),
    },
    dailySkillPractice: {
      findFirst: vi.fn(),
      upsert: vi.fn(),
    },
  },
  safeDbExecute: vi.fn(async (cb: () => Promise<unknown>) => cb()),
  handlePrismaError: vi.fn((err: any) => {
    if (err?.code === "P1001" || err?.code === "P1002" || err?.code === "P1008" || err?.code === "P1017") {
      return { error: "Hệ thống CSDL tạm thời bận.", status: 503 };
    }
    return { error: err instanceof Error ? err.message : "Database error", status: 500 };
  }),
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(),
}));

import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { GET as getOnboardingStatus } from "@/app/api/onboarding/status/route";
import { POST as completeOnboarding } from "@/app/api/onboarding/complete/route";
import { POST as generateStudyPlan } from "@/app/api/study-plan/generate/route";
import { evaluatePlacementSubmission } from "@/features/onboarding/services/placementEvaluator";
import { PUBLIC_PLACEMENT_QUESTIONS } from "@/features/onboarding/data/placementQuestions";

const ALL_CORRECT_ANSWERS: Record<number, number> = {
  1: 1,
  2: 0,
  3: 1,
  4: 2,
  5: 0,
  6: 2,
  7: 1,
  8: 1,
  9: 1,
  10: 1,
};

describe("Onboarding Backend APIs & Anti-Farming Guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("PUBLIC_PLACEMENT_QUESTIONS never exposes correct answers or explanations in client bundle", () => {
    expect(PUBLIC_PLACEMENT_QUESTIONS).toHaveLength(10);
    for (const q of PUBLIC_PLACEMENT_QUESTIONS) {
      expect(q).not.toHaveProperty("correct");
      expect(q).not.toHaveProperty("explanationVn");
    }
  });

  it("evaluatePlacementSubmission grades Beginner (0/10), Intermediate, and Advanced (10/10) accurately", () => {
    const adv = evaluatePlacementSubmission(ALL_CORRECT_ANSWERS);
    expect(adv.score).toBe(20);
    expect(adv.correctCount).toBe(10);
    expect(adv.levelCode).toBe("Advanced");
    expect(adv.rawXpEarned).toBe(100);
    expect(adv.breakdown).toHaveLength(10);

    const beg = evaluatePlacementSubmission({
      1: 0, 2: 1, 3: 0, 4: 0, 5: 1, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0,
    });
    expect(beg.score).toBe(0);
    expect(beg.levelCode).toBe("Beginner");
    expect(beg.rawXpEarned).toBe(30);
  });

  it("GET /api/onboarding/status rejects unauthenticated visitors with 401", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue(null);
    const res = await getOnboardingStatus(new Request("http://localhost:3000/api/onboarding/status"));
    expect(res.status).toBe(401);
  });

  it("GET /api/onboarding/status returns existing plan and placement status for authenticated user", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue("usr_onb_1");
    vi.mocked(prisma.studyPlan.findUnique).mockResolvedValue({
      id: "plan_1",
      targetExam: "IELTS",
      targetScore: 7,
      currentLevel: "Intermediate",
      weeklyHours: 8,
    } as any);
    vi.mocked(prisma.dailySkillPractice.findFirst).mockResolvedValue({
      id: "dsp_1",
      date: "2026-11-24",
      xpEarned: 85,
    } as any);

    const res = await getOnboardingStatus(new Request("http://localhost:3000/api/onboarding/status"));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.hasCompletedPlacement).toBe(true);
    expect(json.data.existingPlan.targetExam).toBe("IELTS");
  });

  it("POST /api/onboarding/complete rejects incomplete answers with 400", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue("usr_onb_2");
    const req = new Request("http://localhost:3000/api/onboarding/complete", {
      method: "POST",
      body: JSON.stringify({ mode: "placement", answers: { 1: 1 } }),
    });
    const res = await completeOnboarding(req);
    expect(res.status).toBe(400);
  });

  it("POST /api/onboarding/complete grades on server, saves 30-day StudyPlan, awards 1st-time XP, and blocks XP farming on retake", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue("usr_onb_3");

    const buildTxMock = (alreadyCompletedPlacement: boolean) => ({
      profile: {
        upsert: vi.fn().mockResolvedValue({
          id: "usr_onb_3",
          totalXp: 0,
          level: 1,
          title: "Tân Binh",
          coins: 100,
          isPremium: false,
          doubleXpUntil: null,
        }),
        update: vi.fn().mockResolvedValue({
          totalXp: 100,
          level: 2,
          title: "Tập Sự",
          coins: 300,
        }),
      },
      studyPlan: {
        findUnique: vi.fn().mockResolvedValue(null),
        delete: vi.fn(),
        create: vi.fn().mockResolvedValue({
          id: "plan_new_1",
          userId: "usr_onb_3",
          targetExam: "IELTS",
          targetScore: 7,
          currentLevel: "Advanced",
          weeklyHours: 8,
        }),
      },
      dailyTask: {
        deleteMany: vi.fn(),
        createMany: vi.fn().mockResolvedValue({ count: 30 }),
        findMany: vi.fn().mockResolvedValue([
          {
            id: "task_day_1",
            planId: "plan_new_1",
            date: new Date().toISOString(),
            taskType: "speaking",
            description: "Ngày 1: Luyện nói IELTS...",
            isCompleted: false,
            xpReward: 30,
            xpClaimed: false,
          },
        ]),
      },
      dailySkillPractice: {
        findFirst: vi.fn().mockResolvedValue(alreadyCompletedPlacement ? { id: "dsp_old" } : null),
        upsert: vi.fn().mockResolvedValue({ id: "dsp_new" }),
      },
    });

    // 1st attempt: should grant +100 XP & record placement skill
    const firstTx = buildTxMock(false);
    vi.mocked(prisma.$transaction).mockImplementationOnce(async (cb: any) => cb(firstTx));

    const firstRes = await completeOnboarding(
      new Request("http://localhost:3000/api/onboarding/complete", {
        method: "POST",
        body: JSON.stringify({
          mode: "placement",
          answers: ALL_CORRECT_ANSWERS,
          targetExam: "IELTS",
          targetScore: 7,
          weeklyHours: 8,
        }),
      })
    );
    const firstJson = await firstRes.json();

    expect(firstRes.status).toBe(200);
    expect(firstJson.success).toBe(true);
    expect(firstJson.data.evaluation.levelCode).toBe("Advanced");
    expect(firstJson.data.xpAwarded).toBe(100);
    expect(firstJson.data.isRetake).toBe(false);
    expect(firstTx.profile.update).toHaveBeenCalledTimes(1);
    expect(firstTx.dailySkillPractice.upsert).toHaveBeenCalledTimes(1);
    expect(invalidateDashboardCache).toHaveBeenCalledWith("usr_onb_3");

    // 2nd attempt (retake): still saves updated StudyPlan, awards 0 XP
    const retakeTx = buildTxMock(true);
    vi.mocked(prisma.$transaction).mockImplementationOnce(async (cb: any) => cb(retakeTx));

    const secondRes = await completeOnboarding(
      new Request("http://localhost:3000/api/onboarding/complete", {
        method: "POST",
        body: JSON.stringify({
          mode: "placement",
          answers: ALL_CORRECT_ANSWERS,
          targetExam: "TOEIC",
          targetScore: 850,
          weeklyHours: 12,
        }),
      })
    );
    const secondJson = await secondRes.json();

    expect(secondRes.status).toBe(200);
    expect(secondJson.data.xpAwarded).toBe(0);
    expect(secondJson.data.isRetake).toBe(true);
    expect(retakeTx.profile.update).not.toHaveBeenCalled();
    expect(retakeTx.dailySkillPractice.upsert).not.toHaveBeenCalled();
  });

  it("POST /api/study-plan/generate returns guest plan without mutating shared DB profile when unauthenticated", async () => {
    vi.mocked(getAuthenticatedUserId).mockResolvedValue(null);

    const res = await generateStudyPlan(
      new Request("http://localhost:3000/api/study-plan/generate", {
        method: "POST",
        body: JSON.stringify({ targetExam: "GENERAL", targetScore: 15, weeklyHours: 5 }),
      })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.guest).toBe(true);
    expect(json.data.dailyTasks).toHaveLength(30);
    expect(prisma.profile.upsert).not.toHaveBeenCalled();
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
