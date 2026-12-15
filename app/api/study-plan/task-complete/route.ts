import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { calculateLevelAndTitle } from "@/shared/utils/xp";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
    }

    if (await isDistributedRateLimited(`study_plan_task_${userId}`, 30, 60_000)) {
      return NextResponse.json(
        { error: "Bạn thao tác quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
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

    const taskId = typeof body?.taskId === "string" ? body.taskId : "";
    const isCompleted = body?.isCompleted;
    if (!taskId) {
      return NextResponse.json({ error: "Task ID is required" }, { status: 400, headers: NO_STORE_HEADERS });
    }
    if (isCompleted !== undefined && typeof isCompleted !== "boolean") {
      return NextResponse.json({ error: "isCompleted must be a boolean" }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const task = await prisma.dailyTask.findUnique({
      where: { id: taskId },
      select: { id: true, isCompleted: true, xpReward: true, taskType: true, plan: { select: { userId: true } } },
    });
    if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404, headers: NO_STORE_HEADERS });
    if (task.plan.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: NO_STORE_HEADERS });
    }

    const targetState = typeof isCompleted === "boolean" ? isCompleted : !task.isCompleted;
    const result = await prisma.$transaction(async (tx) => {
      if (!targetState) {
        const updatedTask = await tx.dailyTask.update({
          where: { id: taskId },
          data: { isCompleted: false },
        });
        return { updatedTask, updatedProfile: null, xpAwarded: 0 };
      }

      // The predicate and flag update happen in one statement. Only one of any
      // concurrent requests can transition an unclaimed task to claimed.
      const claim = await tx.dailyTask.updateMany({
        where: { id: taskId, xpClaimed: false },
        data: { isCompleted: true, xpClaimed: true },
      });

      if (claim.count === 0) {
        const updatedTask = await tx.dailyTask.update({
          where: { id: taskId },
          data: { isCompleted: true },
        });
        return { updatedTask, updatedProfile: null, xpAwarded: 0 };
      }

      const xpAwarded = task.xpReward || 20;
      const profileAfterXp = await tx.profile.update({
        where: { id: userId },
        data: { totalXp: { increment: xpAwarded } },
        select: { id: true, totalXp: true, level: true, title: true, coins: true },
      });
      const next = calculateLevelAndTitle(profileAfterXp.totalXp, profileAfterXp.level);
      const updatedProfile = next.level === profileAfterXp.level
        ? profileAfterXp
        : await tx.profile.update({
            where: { id: userId },
            data: { level: next.level, title: next.title },
            select: { id: true, totalXp: true, level: true, title: true, coins: true },
          });

      // Sync to DailySkillPractice for 7-day analytics
      const skillName = task.taskType === "listening" ? "dictation" : task.taskType === "speaking" ? "speaking" : task.taskType === "writing" ? "writing" : "vocab";
      const todayDate = getLocalDateString(new Date());
      await tx.dailySkillPractice.upsert({
        where: {
          userId_skill_date: {
            userId,
            skill: skillName,
            date: todayDate,
          },
        },
        update: {
          minutes: { increment: 5 },
          xpEarned: { increment: xpAwarded },
        },
        create: {
          userId,
          skill: skillName,
          date: todayDate,
          minutes: 5,
          xpEarned: xpAwarded,
        },
      });

      const updatedTask = await tx.dailyTask.findUniqueOrThrow({ where: { id: taskId } });
      return { updatedTask, updatedProfile, xpAwarded };
    }, {
      maxWait: 10000,
      timeout: 15000,
    });

    invalidateDashboardCache(userId);

    return NextResponse.json(
      { success: true, data: result.updatedTask, profile: result.updatedProfile, xpAwarded: result.xpAwarded },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("POST /api/study-plan/task-complete error:", error);
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json({ error: errorMsg }, { status, headers: NO_STORE_HEADERS });
  }
}
