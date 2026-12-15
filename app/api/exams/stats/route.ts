import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import {
  buildExamErrorResponse,
  EXAM_NO_STORE_HEADERS,
} from "@/features/exam-prep/utils/examServerSecurity";
import { getLocalDateString } from "@/shared/utils/dateUtils";

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        {
          success: true,
          stats: {
            totalCompleted: 0,
            bestToeicScore: 0,
            bestIeltsBand: 0,
            avgAccuracy: 0,
            totalMinutesSpent: 0,
            recentProgression: [],
          },
        },
        { status: 200, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    const attempts = await prisma.examAttempt.findMany({
      where: {
        userId,
        status: "COMPLETED",
      },
      select: {
        estimatedScore: true,
        estimatedBand: true,
        totalScore: true,
        percentage: true,
        timeSpent: true,
        startedAt: true,
        completedAt: true,
      },
      orderBy: { startedAt: "desc" },
      take: 20,
    });

    const totalCompleted = attempts.length;
    let bestToeic = 0;
    let bestIelts = 0;
    let totalAcc = 0;
    let totalSeconds = 0;

    attempts.forEach((att) => {
      if (att.estimatedScore && att.estimatedScore > bestToeic) {
        bestToeic = att.estimatedScore;
      }
      if (att.estimatedBand && att.estimatedBand > bestIelts) {
        bestIelts = att.estimatedBand;
      }
      if (att.percentage) {
        totalAcc += att.percentage;
      }
      if (att.timeSpent) {
        totalSeconds += att.timeSpent;
      }
    });

    const avgAccuracy = totalCompleted > 0 ? Math.round(totalAcc / totalCompleted) : 0;
    const totalMinutesSpent = Math.round(totalSeconds / 60);

    const recentProgression = attempts
      .slice(0, 7)
      .reverse()
      .map((att) => ({
        date: getLocalDateString(new Date(att.completedAt || att.startedAt)),
        score:
          att.estimatedScore ||
          (att.estimatedBand ? att.estimatedBand * 100 : att.totalScore || 0),
        accuracy: att.percentage || 0,
      }));

    return NextResponse.json(
      {
        success: true,
        stats: {
          totalCompleted,
          bestToeicScore: bestToeic,
          bestIeltsBand: bestIelts,
          avgAccuracy,
          totalMinutesSpent,
          recentProgression,
        },
      },
      { status: 200, headers: EXAM_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildExamErrorResponse(error, "Lỗi khi tải thống kê bài thi.");
  }
}
