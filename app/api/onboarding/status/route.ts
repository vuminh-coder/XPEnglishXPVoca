import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || userId === "guest_user" || userId === "local_user") {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (await isDistributedRateLimited(`onboarding_status_${userId}`, 60, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn gửi yêu cầu quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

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

    return NextResponse.json(
      {
        success: true,
        data: {
          existingPlan,
          hasCompletedPlacement: Boolean(placementRecord),
          placementRecord,
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
