import { NextRequest, NextResponse } from "next/server";
import {
  gradeReadingPassageAttempt,
  persistReadingAttemptToDatabase,
} from "@/features/reading/services/readingGradingService";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  resolveApiErrorStatus,
} from "@/infrastructure/database/dbErrors";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getTrustedClientIp, safeApiErrorMessage } from "@/infrastructure/security/validation";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Thiếu mã định danh bài đọc." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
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
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const userId = await getAuthenticatedUserId(req);
    const rateKey =
      userId && !userId.startsWith("guest_") && userId !== "local_user"
        ? `reading_submit_user_${userId}`
        : `reading_submit_ip_${getTrustedClientIp(req)}`;
    if (await isDistributedRateLimited(rateKey, 12, 60_000)) {
      return NextResponse.json(
        {
          success: false,
          error: "Bạn đang nộp bài đọc quá nhanh. Vui lòng thử lại sau giây lát.",
        },
        { status: 429, headers: { "Cache-Control": "no-store" } }
      );
    }

    // 1. Server-side grading & verification
    const gradingResult = gradeReadingPassageAttempt(id, answers, timeSpentSeconds);

    // 2. Authentication & Database persistence
    let isPersisted = false;
    let profile = null;

    if (userId && !userId.startsWith("guest_") && userId !== "local_user") {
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
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error: unknown) {
    console.error("[API Reading Submit POST Error]:", error);
    const errMsg = error instanceof Error ? error.message : String(error ?? "");
    if (errMsg.includes("Reading passage not found")) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy bài đọc yêu cầu." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể chấm điểm bài đọc lúc này."),
      },
      { status, headers: { "Cache-Control": "no-store" } }
    );
  }
}
