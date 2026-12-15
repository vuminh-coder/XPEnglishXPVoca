import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
import { calculateLevelProgression } from "@/shared/utils/xp";
import { PUBLIC_PLACEMENT_QUESTIONS } from "@/features/onboarding/data/placementQuestions";
import {
  buildEvaluationFromSelectedLevel,
  evaluatePlacementSubmission,
} from "@/features/onboarding/services/placementEvaluator";
import {
  buildCurriculumTasks,
  clampStudyPlanTargetScore,
  clampWeeklyHours,
  normalizeExamType,
  resolveValidTargetDate,
} from "@/features/study-plan/curriculumGenerator";

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || userId === "guest_user" || userId === "local_user") {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (await isDistributedRateLimited(`onboarding_complete_${userId}`, 10, 60_000)) {
      return NextResponse.json(
        {
          success: false,
          error: "Bạn gửi yêu cầu quá nhanh. Vui lòng đợi vài giây rồi thử lại.",
        },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, error: "Dữ liệu gửi lên không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const mode = body.mode === "quick_goal" ? "quick_goal" : "placement";
    const examType = normalizeExamType(body.targetExam);
    const targetScore = clampStudyPlanTargetScore(examType, body.targetScore);
    const weeklyHours = clampWeeklyHours(body.weeklyHours);
    const targetDate = resolveValidTargetDate(body.targetDate);

    if (mode === "placement") {
      const answers =
        body.answers && typeof body.answers === "object" && !Array.isArray(body.answers)
          ? (body.answers as Record<string | number, unknown>)
          : null;

      if (!answers) {
        return NextResponse.json(
          { success: false, error: "Vui lòng hoàn thành đủ 10 câu hỏi đánh giá năng lực." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      const missingAny = PUBLIC_PLACEMENT_QUESTIONS.some((q) => {
        const choice = answers[q.id] ?? answers[String(q.id)];
        return (
          typeof choice !== "number" ||
          !Number.isInteger(choice) ||
          choice < 0 ||
          choice > 3
        );
      });

      if (missingAny) {
        return NextResponse.json(
          { success: false, error: "Vui lòng hoàn thành đủ 10 câu hỏi đánh giá năng lực." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
    }

    const evaluation =
      mode === "quick_goal"
        ? buildEvaluationFromSelectedLevel(body.selectedLevel)
        : evaluatePlacementSubmission(body.answers as Record<string | number, unknown>);

    const generatedTasks = buildCurriculumTasks(examType, evaluation.levelCode);
    const todayStr = getLocalDateString(new Date());

    const txResult = await prisma.$transaction(
      async (tx) => {
        const profile = await tx.profile.upsert({
          where: { id: userId },
          update: {},
          create: {
            id: userId,
            fullName: "Học viên XP Voca",
            avatarEmoji: null,
            totalXp: 0,
            level: 1,
            title: "Tân Binh",
            coins: 100,
          },
          select: {
            id: true,
            totalXp: true,
            level: true,
            title: true,
            coins: true,
            isPremium: true,
            doubleXpUntil: true,
          },
        });

        const existingPlan = await tx.studyPlan.findUnique({
          where: { userId },
          select: { id: true },
        });

        if (existingPlan) {
          await tx.dailyTask.deleteMany({
            where: { planId: existingPlan.id },
          });
          await tx.studyPlan.delete({
            where: { userId },
          });
        }

        const newPlan = await tx.studyPlan.create({
          data: {
            userId,
            targetExam: examType,
            targetScore,
            targetDate,
            currentLevel: evaluation.levelCode,
            weeklyHours,
          },
        });

        const tasksData = generatedTasks.map((t) => {
          const dateStr = getShiftedAppDateString(t.dayIndex - 1);
          const taskDate = new Date(`${dateStr}T12:00:00.000+07:00`);
          return {
            planId: newPlan.id,
            date: taskDate,
            taskType: t.taskType,
            description: t.description,
            isCompleted: false,
            xpReward: t.xpReward,
          };
        });

        await tx.dailyTask.createMany({
          data: tasksData,
        });

        const persistedTasks =
          typeof tx.dailyTask?.findMany === "function"
            ? await tx.dailyTask.findMany({
                where: { planId: newPlan.id },
                orderBy: { date: "asc" },
                take: 60,
                select: {
                  id: true,
                  planId: true,
                  date: true,
                  taskType: true,
                  description: true,
                  isCompleted: true,
                  xpReward: true,
                  xpClaimed: true,
                },
              })
            : tasksData.map((t, idx) => ({
                id: `task_${newPlan.id}_${idx + 1}`,
                ...t,
                xpClaimed: false,
              }));

        const existingPlacement = await tx.dailySkillPractice.findFirst({
          where: { userId, skill: "placement" },
          select: { id: true },
        });

        let xpAwarded = 0;
        let multiplier = 1;
        let updatedProfile = {
          totalXp: profile.totalXp,
          level: profile.level,
          title: profile.title,
          coins: profile.coins,
        };

        if (mode === "placement" && !existingPlacement) {
          const hasDoubleXp = Boolean(
            profile.isPremium ||
              (profile.doubleXpUntil &&
                new Date(profile.doubleXpUntil).getTime() > Date.now())
          );
          multiplier = hasDoubleXp ? 2 : 1;
          xpAwarded = evaluation.rawXpEarned * multiplier;

          const newTotalXp = (profile.totalXp || 0) + xpAwarded;
          const progression = calculateLevelProgression(
            newTotalXp,
            profile.level || 1,
            profile.title || "Tân Binh"
          );

          const savedProfile = await tx.profile.update({
            where: { id: userId },
            data: {
              totalXp: newTotalXp,
              level: progression.level,
              title: progression.title,
              ...(progression.levelUpCoins > 0
                ? { coins: { increment: progression.levelUpCoins } }
                : {}),
              updatedAt: new Date(),
            },
            select: {
              totalXp: true,
              level: true,
              title: true,
              coins: true,
            },
          });

          updatedProfile = savedProfile;

          await tx.dailySkillPractice.upsert({
            where: {
              userId_skill_date: {
                userId,
                skill: "placement",
                date: todayStr,
              },
            },
            update: {
              minutes: { increment: 5 },
              xpEarned: { increment: xpAwarded },
            },
            create: {
              userId,
              skill: "placement",
              date: todayStr,
              minutes: 5,
              xpEarned: xpAwarded,
            },
          });
        }

        return {
          studyPlan: {
            ...newPlan,
            dailyTasks: persistedTasks,
          },
          profile: updatedProfile,
          xpAwarded,
          multiplier,
          isRetake: Boolean(existingPlacement),
        };
      },
      {
        maxWait: 10000,
        timeout: 15000,
      }
    );

    invalidateDashboardCache(userId);

    return NextResponse.json(
      {
        success: true,
        data: {
          mode,
          evaluation,
          studyPlan: txResult.studyPlan,
          profile: txResult.profile,
          xpAwarded: txResult.xpAwarded,
          multiplier: txResult.multiplier,
          isRetake: txResult.isRetake,
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    console.error("POST /api/onboarding/complete error:", error);
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json({ success: false, error: errorMsg }, { status, headers: NO_STORE_HEADERS });
  }
}
