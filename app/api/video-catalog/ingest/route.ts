import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, safeApiErrorMessage, resolveApiErrorStatus } from "@/infrastructure/database/prisma";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import {
  ingestYouTubeVideo,
  PreExtractedSegmentInput,
  VideoCaptionsNotFoundError,
  VideoOverwriteForbiddenError,
} from "@/features/listening/services/videoIngestionService";

export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Vui lòng đăng nhập để nạp video vào kho chung." },
        { status: 401 }
      );
    }

    if (await isDistributedRateLimited(`video_ingest_${userId}`, 5, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn thao tác nạp video quá nhanh. Vui lòng thử lại sau." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const {
      youtubeUrl,
      categorySlug,
      playlistSlug,
      customTitle,
      customDescription,
      cefrLevel,
      preferredLang,
      preExtractedSegments,
    } = body as {
      youtubeUrl: string;
      categorySlug?: string;
      playlistSlug?: string;
      customTitle?: string;
      customDescription?: string;
      cefrLevel?: string;
      preferredLang?: string;
      preExtractedSegments?: PreExtractedSegmentInput[];
    };

    if (!youtubeUrl) {
      return NextResponse.json(
        { success: false, error: "Vui lòng cung cấp youtubeUrl" },
        { status: 400 }
      );
    }

    if (Array.isArray(preExtractedSegments) && preExtractedSegments.length > 400) {
      return NextResponse.json(
        { success: false, error: "Số lượng phân đoạn phụ đề vượt quá giới hạn cho phép (tối đa 400 câu)." },
        { status: 400 }
      );
    }

    const callerProfile = await prisma.profile.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    const result = await ingestYouTubeVideo({
      youtubeUrl,
      categorySlug,
      playlistSlug,
      customTitle: typeof customTitle === "string" ? customTitle.trim().slice(0, 200) : undefined,
      customDescription:
        typeof customDescription === "string" ? customDescription.trim().slice(0, 1000) : undefined,
      cefrLevel,
      preferredLang,
      preExtractedSegments,
      submittedByUserId: userId,
      callerRole: callerProfile?.role || "USER",
    });

    return NextResponse.json({
      success: true,
      message: result.isExisting
        ? "Video bài học đã được cập nhật thành công!"
        : "Nạp và chuẩn hóa bài học video thành công!",
      lesson: result.lesson,
      segmentCount: result.segmentCount,
    });
  } catch (error: any) {
    if (error instanceof VideoOverwriteForbiddenError) {
      return NextResponse.json(
        {
          success: false,
          code: error.code,
          error: error.message,
        },
        { status: 403 }
      );
    }
    if (error instanceof VideoCaptionsNotFoundError) {
      return NextResponse.json(
        {
          success: false,
          code: error.code,
          error: error.message,
        },
        { status: 422 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Lỗi khi xử lý và nạp bài học video."),
      },
      { status: resolveApiErrorStatus(error, 500) }
    );
  }
}
