import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import {
  buildCurriculumTasks,
  clampStudyPlanTargetScore,
  clampWeeklyHours,
  normalizeExamType,
  resolveValidTargetDate,
} from "@/features/study-plan/curriculumGenerator";

export async function POST(request: Request) {
  try {
    const rawUserId = await getAuthenticatedUserId(request);
    const isGuest =
      !rawUserId || rawUserId === "guest_user" || rawUserId === "local_user";

    const body = await request.json();
    const { targetExam, targetScore, targetDate, currentLevel, weeklyHours } = body;

    const examType = normalizeExamType(targetExam);
    const parsedDate = resolveValidTargetDate(targetDate);
    const parsedScore = clampStudyPlanTargetScore(examType, targetScore);
    const parsedWeeklyHours = clampWeeklyHours(weeklyHours);
    const resolvedLevel = String(currentLevel || "Intermediate").slice(0, 50);

    const generatedTasks = buildCurriculumTasks(examType, resolvedLevel);

    const buildGuestFallbackPlan = (ownerId: string) => {
      const fallbackPlanId = `plan_${Date.now()}`;
      return {
        id: fallbackPlanId,
        userId: ownerId,
        targetExam: examType,
        targetScore: parsedScore,
        targetDate: parsedDate.toISOString(),
        currentLevel: resolvedLevel,
        weeklyHours: parsedWeeklyHours,
        dailyTasks: generatedTasks.map((t, idx) => ({
          id: `task_${fallbackPlanId}_${idx + 1}`,
          planId: fallbackPlanId,
          date: new Date(Date.now() + (t.dayIndex - 1) * 86400000).toISOString(),
          taskType: t.taskType,
          description: t.description,
          isCompleted: false,
          xpReward: t.xpReward,
        })),
      };
    };

    // Never write a shared "guest_user" row into PostgreSQL for unauthenticated sessions
    if (isGuest || !rawUserId) {
      return NextResponse.json({
        success: true,
        guest: true,
        message: "Study plan generated for guest session",
        data: buildGuestFallbackPlan(rawUserId || "local_user"),
      });
    }

    const userId = rawUserId;

    try {
      await prisma.profile.upsert({
        where: { id: userId },
        update: {},
        create: {
          id: userId,
          fullName: "Học Viên",
          avatarEmoji: "🎓",
          totalXp: 100,
          level: 1,
        },
      });

      const result = await prisma.$transaction(async (tx) => {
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
            targetScore: parsedScore,
            targetDate: parsedDate,
            currentLevel: resolvedLevel,
            weeklyHours: parsedWeeklyHours,
          },
        });

        const tasksData = generatedTasks.map((t) => {
          const taskDate = new Date();
          taskDate.setDate(taskDate.getDate() + (t.dayIndex - 1));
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
              }));

        return {
          ...newPlan,
          dailyTasks: persistedTasks,
        };
      });

      invalidateDashboardCache(userId);

      return NextResponse.json({
        success: true,
        message: "Study plan generated successfully",
        data: result,
      });
    } catch (dbError: unknown) {
      console.warn(
        "DB operation failed on study plan generate, returning client fallback payload:",
        dbError
      );

      return NextResponse.json({
        success: true,
        message: "Study plan generated with local fallback",
        data: buildGuestFallbackPlan(userId),
      });
    }
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tạo lộ trình học tập mới lúc này.") },
      { status: 500 }
    );
  }
}
