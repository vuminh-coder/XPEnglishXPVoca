import { NextRequest, NextResponse } from "next/server";
import {
  gradeReadingPassageAttempt,
  persistReadingAttemptToDatabase,
} from "@/features/reading/services/readingGradingService";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Thiếu mã định danh bài đọc." },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { answers, timeSpentSeconds = 60 } = body as {
      answers: Record<string, number> | Array<{ questionId: string; selectedOption: number }>;
      timeSpentSeconds?: number;
    };

    if (!answers || (typeof answers !== "object" && !Array.isArray(answers))) {
      return NextResponse.json(
        { success: false, error: "Định dạng câu trả lời không hợp lệ." },
        { status: 400 }
      );
    }

    // 1. Server-side grading & verification
    const gradingResult = gradeReadingPassageAttempt(id, answers, timeSpentSeconds);

    // 2. Authentication & Database persistence
    const userId = await getAuthenticatedUserId(req);
    let isPersisted = false;
    let profile = null;

    if (userId && !userId.startsWith("guest_")) {
      const persistRes = await persistReadingAttemptToDatabase(userId, gradingResult.summary);
      isPersisted = persistRes.persisted;
      profile = persistRes.profile || null;
      if (isPersisted) {
        gradingResult.summary.xpEarned = persistRes.xpEarned;
      }
    }

    return NextResponse.json(
      {
        success: true,
        summary: gradingResult.summary,
        results: gradingResult.results,
        isPersisted,
        profile,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("[API Reading Submit POST Error]:", error);
    if (typeof error?.message === "string" && error.message.includes("Reading passage not found")) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy bài đọc yêu cầu." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể chấm điểm bài đọc lúc này."),
      },
      { status: 500 }
    );
  }
}
