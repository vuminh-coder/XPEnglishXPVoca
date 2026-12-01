import { NextRequest, NextResponse } from "next/server";
import { fetchInnertubeCaptionTracks } from "@/features/listening/services/xpSubExtractor";

/**
 * GET /api/youtube/subtitles/tracks?videoId={videoId}
 * Returns full list of native caption tracks & auto-translation target languages for a YouTube video.
 */
export async function GET(request: NextRequest) {
  const { checkConversationalAiRateLimit } = await import("@/infrastructure/security/aiGuard");
  const guard = await checkConversationalAiRateLimit(request, "youtube_tracks", 30, 12, 60_000);
  if (guard.rateLimitedResponse) return guard.rateLimitedResponse;

  const { searchParams } = new URL(request.url);
  const rawVideoId = searchParams.get("videoId") || "";
  const { extractYouTubeVideoId } = await import("@/features/listening/utils/videoUrlHelper");
  const videoId = extractYouTubeVideoId(rawVideoId) || "";

  if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    return NextResponse.json(
      { success: false, error: "videoId YouTube không hợp lệ" },
      { status: 400 }
    );
  }

  try {
    const result = await fetchInnertubeCaptionTracks(videoId);

    return NextResponse.json({
      success: true,
      videoId,
      videoTitle: result.videoTitle || "YouTube Video",
      tracks: result.tracks,
      translationLanguages: result.translationLanguages,
      totalTracksCount: result.tracks.length,
    });
  } catch (error: any) {
    console.error("[API XP-Sub Tracks] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Không thể lấy danh sách phụ đề từ YouTube Server",
      },
      { status: 500 }
    );
  }
}
