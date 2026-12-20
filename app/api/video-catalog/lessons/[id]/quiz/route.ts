import { NextRequest, NextResponse } from "next/server";
import {
  getVideoLessonQuiz,
  VIDEO_COMPREHENSION_XP_REWARD,
} from "@/features/listening/services/videoComprehensionService";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, resolveApiErrorStatus, safeApiErrorMessage } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getTrustedClientIp } from "@/infrastructure/security/validation";
import { calculateLevelProgression } from "@/shared/utils/xp";

const PRIVATE_NO_STORE_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "private, no-store",
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId || !isAuthenticatedUserId(userId)) {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để làm bài đọc hiểu video." },
        { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (
      isRateLimited(`video_quiz_get_${userId}`, 25, 60_000) ||
      (await isDistributedRateLimited(`video_quiz_get_${userId}`, 25, 60_000))
    ) {
      return NextResponse.json(
        { success: false, error: "Bạn tải câu hỏi quá nhanh. Vui lòng thử lại sau." },
        { status: 429, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Thiếu mã định danh bài học" },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const quizData = await getVideoLessonQuiz(id);
    // Strip correct answers and explanations until user checks or submits a response
    const sanitizedQuiz = {
      ...quizData,
      questions: quizData.questions.map(
        ({
          correctAnswer: _correctAnswer,
          explanation: _explanation,
          explanationEn: _explanationEn,
          explanationVi: _explanationVi,
          ...publicQuestion
        }) => publicQuestion
      ),
    };

    return NextResponse.json(
      { success: true, quiz: sanitizedQuiz },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể tải bộ câu hỏi đọc hiểu cho bài học này."),
      },
      { status: resolveApiErrorStatus(error, 500), headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Thiếu mã định danh bài học" },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const userId = await getAuthenticatedUserId(req);
    if (!userId || !isAuthenticatedUserId(userId)) {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để kiểm tra và nộp bài đọc hiểu." },
        { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // Rate-limit BEFORE loading/generating quiz so abuse cannot invoke getVideoLessonQuiz repeatedly
    if (
      isRateLimited(`video_quiz_submit_${userId}`, 30, 60_000) ||
      (await isDistributedRateLimited(`video_quiz_submit_${userId}`, 30, 60_000))
    ) {
      return NextResponse.json(
        { success: false, error: "Bạn đang thao tác quá nhanh. Vui lòng thử lại sau giây lát." },
        { status: 429, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Dữ liệu yêu cầu không hợp lệ." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (body?.action === "check") {
      const questionIndex = Number(body.questionIndex);
      const selectedOption = Number(body.selectedOption);
      const quizData = await getVideoLessonQuiz(id);
      if (
        !Number.isInteger(questionIndex) ||
        questionIndex < 0 ||
        questionIndex >= quizData.questions.length ||
        !Number.isInteger(selectedOption) ||
        selectedOption < 0
      ) {
        return NextResponse.json(
          { success: false, error: "Thông tin câu hỏi kiểm tra không hợp lệ." },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }

      const question = quizData.questions[questionIndex];
      if (!Array.isArray(question.options) || selectedOption >= question.options.length) {
        return NextResponse.json(
          { success: false, error: "Lựa chọn đáp án không hợp lệ." },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }

      const serverCorrect = typeof question.correctAnswer === "number" ? question.correctAnswer : 0;
      return NextResponse.json(
        {
          success: true,
          result: {
            questionIndex,
            questionId: question.id,
            isCorrect: selectedOption === serverCorrect,
            correctAnswer: serverCorrect,
            explanation: question.explanation,
            explanationEn: question.explanationEn,
            explanationVi: question.explanationVi,
          },
        },
        { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const { answers, timeSpentSeconds = 60 } = body as {
      answers: number[];
      timeSpentSeconds?: number;
    };

    if (!Array.isArray(answers)) {
      return NextResponse.json(
        { success: false, error: "Định dạng câu trả lời không hợp lệ" },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const quizData = await getVideoLessonQuiz(id);
    let correctCount = 0;

    const results = quizData.questions.map((q, idx) => {
      const userAnswer = answers[idx];
      const serverCorrect = q.correctAnswer;
      const isCorrect = typeof serverCorrect === "number" && userAnswer === serverCorrect;
      if (isCorrect) correctCount++;
      return {
        questionId: q.id,
        userAnswer,
        correctAnswer: serverCorrect,
        isCorrect,
        explanation: q.explanation,
        explanationEn: q.explanationEn,
        explanationVi: q.explanationVi,
      };
    });

    const totalQuestions = quizData.questions.length;
    if (totalQuestions === 0) {
      return NextResponse.json(
        { success: false, error: "Bài học chưa có câu hỏi đọc hiểu hợp lệ." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
    const isPassed = scorePercentage >= 60;
    let xpReward = isPassed ? Math.round((scorePercentage / 100) * VIDEO_COMPREHENSION_XP_REWARD) : 0;
    let updatedProfile: any = null;

    if (xpReward > 0) {
      const todayStr = getLocalDateString(new Date());
      const safeSeconds = Math.min(1800, Math.max(10, Number(timeSpentSeconds) || 60));
      const minutes = Math.min(30, Math.max(1, Math.round(safeSeconds / 60)));
      const rewardLockKey = `video_quiz_claimed:${userId}:${id}`;
      let lockAcquired = false;

      // Atomic DB unique lock outside $transaction avoids aborting Postgres transaction on P2002
      if ((prisma as any).ephemeralState?.create) {
        try {
          await prisma.ephemeralState.create({
            data: {
              key: rewardLockKey,
              valueJson: "1",
              expiresAt: new Date(Date.now() + 365 * 86_400_000),
            },
          });
          lockAcquired = true;
        } catch (lockErr: any) {
          if (lockErr?.code === "P2002") {
            xpReward = 0;
          } else {
            throw lockErr;
          }
        }
      }

      if (xpReward > 0) {
        try {
          updatedProfile = await prisma.$transaction(async (tx) => {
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
        } catch (txErr) {
          if (lockAcquired && (prisma as any).ephemeralState?.delete) {
            await prisma.ephemeralState.delete({ where: { key: rewardLockKey } }).catch(() => {});
          }
          throw txErr;
        }

        if (updatedProfile) {
          invalidateDashboardCache(userId);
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
          isPassed,
        },
        profile: updatedProfile,
        results,
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể chấm điểm bài trắc nghiệm lúc này."),
      },
      { status: resolveApiErrorStatus(error, 500), headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
