import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
} from "@/infrastructure/database/dbErrors";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" } as const;

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const todayStr = getLocalDateString(new Date());

    // Smart Adaptive Fallback task if not authenticated or no plan configured yet
    const fallbackPlan = {
      id: "adaptive_default_plan",
      title: "Kế Hoạch Học Tập Toàn Diện",
      targetExam: "TOEIC",
      targetScore: 750,
      targetDate: getShiftedAppDateString(90),
      currentLevel: "A2 Elementary",
      weeklyHours: 5,
      dailyTasks: [
        {
          id: `task_${todayStr}`,
          planId: "adaptive_default_plan",
          date: todayStr,
          taskType: "listening",
          description: "Luyện nghe chép Dictation 10 phút & nâng cao vốn từ",
          isCompleted: false,
          xpReward: 25,
          xpClaimed: false,
        },
      ],
    };

    if (!userId || userId === "guest_user" || userId === "local_user") {
      return NextResponse.json({ success: true, data: fallbackPlan }, { headers: NO_STORE_HEADERS });
    }

    const plan = await prisma.studyPlan.findUnique({
      where: { userId },
      select: {
        id: true,
        userId: true,
        targetExam: true,
        targetScore: true,
        targetDate: true,
        currentLevel: true,
        weeklyHours: true,
        createdAt: true,
        updatedAt: true,
        dailyTasks: {
          take: 60,
          orderBy: { date: "asc" },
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
        },
      },
    });

    if (!plan || !plan.dailyTasks || plan.dailyTasks.length === 0) {
      return NextResponse.json({ success: true, data: fallbackPlan }, { headers: NO_STORE_HEADERS });
    }

    // Check if there is a task for today, otherwise inject today's adaptive task
    const hasTodayTask = plan.dailyTasks.some((t: any) => {
      const taskDate = getLocalDateString(new Date(t.date));
      return taskDate === todayStr;
    });

    if (!hasTodayTask) {
      plan.dailyTasks.push({
        id: `auto_task_${todayStr}`,
        planId: plan.id,
        date: new Date(),
        taskType: "listening",
        description: "Luyện nghe chép Dictation 10 phút & ôn tập từ vựng",
        isCompleted: false,
        xpReward: 25,
        xpClaimed: false,
      } as any);
    }

    return NextResponse.json({ success: true, data: plan }, { headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải kế hoạch học tập hiện tại.") },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
