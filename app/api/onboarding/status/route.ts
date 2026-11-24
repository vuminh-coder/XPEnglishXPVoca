import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || userId === "guest_user" || userId === "local_user") {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const statusData = await safeDbExecute(async () => {
      const [existingPlan, placementRecord] = await Promise.all([
        prisma.studyPlan.findUnique({
          where: { userId },
          select: {
            id: true,
            targetExam: true,
            targetScore: true,
            targetDate: true,
            currentLevel: true,
            weeklyHours: true,
            updatedAt: true,
          },
        }),
        prisma.dailySkillPractice.findFirst({
          where: { userId, skill: "placement" },
          select: { id: true, date: true, xpEarned: true },
        }),
      ]);

      return {
        existingPlan,
        hasCompletedPlacement: Boolean(placementRecord),
        placementRecord,
      };
    }, "GET /api/onboarding/status");

    return NextResponse.json({
      success: true,
      data: statusData,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch onboarding status";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
