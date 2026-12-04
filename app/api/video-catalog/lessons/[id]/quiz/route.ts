import { NextRequest, NextResponse } from "next/server";
import {
  getVideoLessonQuiz,
  VIDEO_COMPREHENSION_XP_REWARD,
} from "@/features/listening/services/videoComprehensionService";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { calculateLevelProgression } from "@/shared/utils/xp";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Thiếu mã định danh bài học" },
        { status: 400 }
      );
    }

    const quizData = await getVideoLessonQuiz(id);

    // Return with safe public cache headers (questions are static for given lesson)
    return NextResponse.json(
      { success: true, quiz: quizData },
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể tải bộ câu hỏi đọc hiểu cho bài học này."),
      },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const { answers, timeSpentSeconds = 60 } = body as {
      answers: number[];
      timeSpentSeconds?: number;
    };

    if (!Array.isArray(answers)) {
      return NextResponse.json(
        { success: false, error: "Định dạng câu trả lời không hợp lệ" },
        { status: 400 }
      );
    }

    const quizData = await getVideoLessonQuiz(id);
    let correctCount = 0;

    const results = quizData.questions.map((q, idx) => {
      const userAnswer = answers[idx];
      const isCorrect = userAnswer === q.correctAnswer;
      if (isCorrect) correctCount++;
      return {
        questionId: q.id,
        userAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const totalQuestions = quizData.questions.length;
    if (totalQuestions === 0) {
      return NextResponse.json(
        { success: false, error: "Bài học chưa có câu hỏi đọc hiểu hợp lệ." },
        { status: 400 }
      );
    }

    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
    let xpReward = Math.round((scorePercentage / 100) * VIDEO_COMPREHENSION_XP_REWARD);
    const userId = await getAuthenticatedUserId(req);
    let updatedProfile: any = null;

    if (userId && isAuthenticatedUserId(userId)) {
      if (isRateLimited(`video_quiz_submit_${userId}`, 10, 60_000)) {
        return NextResponse.json(
          { success: false, error: "Bạn đang nộp bài quá nhanh. Vui lòng thử lại sau giây lát." },
          { status: 429 }
        );
      }

      if (xpReward > 0) {
        try {
          const todayStr = getLocalDateString(new Date());
          const safeSeconds = Math.min(1800, Math.max(10, Number(timeSpentSeconds) || 60));
          const minutes = Math.min(30, Math.max(1, Math.round(safeSeconds / 60)));
          const rewardLockKey = `video_quiz_claimed:${userId}:${id}`;

          updatedProfile = await prisma.$transaction(async (tx) => {
            if ((tx as any).ephemeralState?.findUnique) {
              const priorClaim = await tx.ephemeralState.findUnique({
                where: { key: rewardLockKey },
                select: { key: true },
              });
              if (priorClaim) {
                xpReward = Math.min(5, xpReward);
              } else if (scorePercentage >= 60) {
                await tx.ephemeralState.upsert({
                  where: { key: rewardLockKey },
                  update: { valueJson: "1", expiresAt: new Date(Date.now() + 365 * 86_400_000) },
                  create: {
                    key: rewardLockKey,
                    valueJson: "1",
                    expiresAt: new Date(Date.now() + 365 * 86_400_000),
                  },
                });
              }
            }

            const currentProfile = await tx.profile.findUnique({
              where: { id: userId },
              select: { totalXp: true, level: true, title: true, coins: true },
            });
            const nextXp = (currentProfile?.totalXp || 0) + xpReward;
            const { level: newLevel, title: newTitle, levelUpCoins } = calculateLevelProgression(
              nextXp,
              currentProfile?.level || 1,
              currentProfile?.title
            );

            // 1. Update Profile XP & Level
            const prof = await tx.profile.update({
              where: { id: userId },
              data: {
                totalXp: { increment: xpReward },
                minutesStudied: { increment: minutes },
                level: newLevel,
                title: newTitle,
                ...(levelUpCoins > 0 ? { coins: { increment: levelUpCoins } } : {}),
              },
              select: {
                id: true,
                totalXp: true,
                level: true,
                title: true,
                coins: true,
                minutesStudied: true,
              },
            });

            // 2. Upsert DailySkillPractice for reading skill
            await tx.dailySkillPractice.upsert({
              where: {
                userId_skill_date: {
                  userId,
                  skill: "reading",
                  date: todayStr,
                },
              },
              create: {
                userId,
                date: todayStr,
                skill: "reading",
                xpEarned: xpReward,
                minutes: minutes,
              },
              update: {
                xpEarned: { increment: xpReward },
                minutes: { increment: minutes },
              },
            });

            return prof;
          });

          invalidateDashboardCache(userId);
        } catch (dbErr) {
          console.warn("[Video Quiz POST] Failed to update user XP in DB:", dbErr);
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        summary: {
          totalQuestions: quizData.questions.length,
          correctCount,
          scorePercentage,
          xpEarned: xpReward,
          isPassed: scorePercentage >= 60,
        },
        profile: updatedProfile,
        results,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể chấm điểm bài trắc nghiệm lúc này."),
      },
      { status: 500 }
    );
  }
}
