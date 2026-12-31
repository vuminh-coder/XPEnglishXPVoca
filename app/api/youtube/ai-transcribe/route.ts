import { NextRequest, NextResponse } from "next/server";
import {
  generateAiSubtitlesForVideo,
  RawTranscriptRequiredError,
} from "@/features/myvideo/services/videoAiTranscribeService";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { requireAuthenticatedAiCaller } = await import("@/infrastructure/security/aiGuard");
    const guard = await requireAuthenticatedAiCaller(
      req,
      "youtube_ai_transcribe",
      15,
      60_000
    );
    if ("errorResponse" in guard) return guard.errorResponse;

    const body = await req.json();
    const { videoId: rawVideoId, videoTitle, authorName, rawTranscript, durationSeconds } = body || {};
    const { extractYouTubeVideoId } = await import("@/features/listening/utils/videoUrlHelper");
    const videoId = typeof rawVideoId === "string" ? extractYouTubeVideoId(rawVideoId) : null;

    if (!videoId) {
      return NextResponse.json(
        { error: "Vui lòng cung cấp videoId YouTube hợp lệ", success: false },
        { status: 400 }
      );
    }

    if (typeof rawTranscript !== "string" || rawTranscript.trim().length < 10) {
      return NextResponse.json(
        {
          success: false,
          code: "RAW_TRANSCRIPT_REQUIRED",
          error:
            "Video không có phụ đề CC khả dụng. Vui lòng dán nội dung transcript thật (>= 10 ký tự) hoặc tải lên file .srt / .vtt.",
        },
        { status: 422 }
      );
    }

    const parsedDuration =
      typeof durationSeconds === "number" && Number.isFinite(durationSeconds) && durationSeconds > 0
        ? durationSeconds
        : undefined;

    const subtitles = await generateAiSubtitlesForVideo({
      videoId,
      videoTitle: videoTitle || "Video Học Tiếng Anh YouTube",
      authorName: authorName || "YouTube Creator",
      rawTranscript,
      durationSeconds: parsedDuration,
    });

    const isAiAligned = subtitles.some((s) => Boolean(s.isAiGenerated));

    return NextResponse.json({
      success: true,
      videoId,
      title: videoTitle || "Video Học Tiếng Anh YouTube",
      authorName: authorName || "YouTube Creator",
      subtitles,
      totalCount: subtitles.length,
      hasCaptions: true,
      isAiGenerated: isAiAligned,
    });
  } catch (error: any) {
    if (error instanceof RawTranscriptRequiredError) {
      return NextResponse.json(
        {
          success: false,
          code: error.code,
          error: error.message,
        },
        { status: 422 }
      );
    }
    console.error("[API AI Transcribe Error]:", error);
    const { safeApiErrorMessage, resolveApiErrorStatus } = await import("@/infrastructure/database/prisma");
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể căn chỉnh phụ đề cho transcript này."),
      },
      { status: resolveApiErrorStatus(error, 500) }
    );
  }
}
