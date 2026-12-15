import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getShiftedAppDateString } from "@/shared/utils/dateUtils";
import {
  buildCurriculumTasks,
  clampStudyPlanTargetScore,
  clampWeeklyHours,
  normalizeExamType,
  resolveValidTargetDate,
} from "@/features/study-plan/curriculumGenerator";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  try {
    const rawUserId = await getAuthenticatedUserId(request);
    const isGuest =
      !rawUserId || rawUserId === "guest_user" || rawUserId === "local_user";

    if (!isGuest && rawUserId) {
      if (await isDistributedRateLimited(`study_plan_gen_${rawUserId}`, 10, 60_000)) {
        return NextResponse.json(
          { error: "Bạn gửi yêu cầu quá nhanh. Vui lòng đợi giây lát." },
          { status: 429, headers: NO_STORE_HEADERS }
        );
      }
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: "Dữ liệu gửi lên không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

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
          date: new Date(`${getShiftedAppDateString(t.dayIndex - 1)}T12:00:00.000+07:00`).toISOString(),
          taskType: t.taskType,
          description: t.description,
          isCompleted: false,
          xpReward: t.xpReward,
        })),
      };
    };

    // Never write a shared "guest_user" row into PostgreSQL for unauthenticated sessions
    if (isGuest || !rawUserId) {
      return NextResponse.json(
        {
          success: true,
          guest: true,
          message: "Study plan generated for guest session",
          data: buildGuestFallbackPlan(rawUserId || "local_user"),
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    const userId = rawUserId;

    await prisma.profile.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        fullName: "Học Viên",
        avatarEmoji: "🎓",
        totalXp: 0,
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
              }));

        return {
          ...newPlan,
          dailyTasks: persistedTasks,
        };
      });

    invalidateDashboardCache(userId);

    return NextResponse.json(
      {
        success: true,
        message: "Study plan generated successfully",
        data: result,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json({ error: errorMsg }, { status, headers: NO_STORE_HEADERS });
  }
}
