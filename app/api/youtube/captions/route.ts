import { NextRequest, NextResponse } from "next/server";
import { extractYouTubeVideoId } from "@/features/listening/utils/videoUrlHelper";
import {
  extractYouTubeCaptionsOnServer,
  NormalizedCaptionLine,
  ExtractedTrackMeta,
  TranslationLanguageMeta,
  CaptionFailureReason,
} from "@/features/listening/services/youtubeTrackExtractor";

export type SubtitleItem = NormalizedCaptionLine & { isAiGenerated?: boolean };
export type ExtractedTrack = ExtractedTrackMeta;

interface CaptionsApiPayload {
  success: boolean;
  videoId: string;
  title: string;
  authorName: string;
  durationSeconds?: number;
  subtitles: NormalizedCaptionLine[];
  tracks: ExtractedTrackMeta[];
  translationLanguages: TranslationLanguageMeta[];
  selectedTrack?: ExtractedTrackMeta;
  needClientFetch: boolean;
  totalCount: number;
  hasCaptions: boolean;
  isAiGenerated: false;
  failureReason: CaptionFailureReason;
  sourceTier?: string;
}

type CaptionsFetchOutcome =
  | CaptionsApiPayload
  | { failed: true; failureReason: CaptionFailureReason; title: string; authorName: string; sourceTier?: string };

export const maxDuration = 60;

const sanitizePreferredLang = (raw: string | null | undefined): string | undefined => {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8}){0,2}$/.test(trimmed)) return undefined;
  return trimmed.slice(0, 15).toLowerCase();
};

const shouldLongCacheCaptions = (payload: any): boolean => {
  const subs = Array.isArray(payload?.subtitles) ? payload.subtitles : [];
  if (subs.length === 0) return false;
  return subs.some((s: any) => typeof s?.vietnamese === "string" && s.vietnamese.trim().length > 0);
};

const captionServerCache = new Map<string, { data: CaptionsApiPayload; timestamp: number; expiresAt: number }>();
const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_CAPTION_CACHE_ITEMS = 300;
const inFlightCaptionsMap = new Map<string, Promise<CaptionsFetchOutcome>>();

function setCaptionCache(cacheKey: string, data: CaptionsApiPayload, ttlMs: number = CACHE_TTL_MS) {
  if (captionServerCache.size >= MAX_CAPTION_CACHE_ITEMS) {
    const oldestKey = captionServerCache.keys().next().value;
    if (oldestKey) captionServerCache.delete(oldestKey);
  }
  const now = Date.now();
  captionServerCache.set(cacheKey, { data, timestamp: now, expiresAt: now + ttlMs });
}

async function getOrFetchCaptions(
  videoId: string,
  preferredLang?: string,
  includeAiPunctuation = false
): Promise<CaptionsFetchOutcome> {
  const modeSuffix = includeAiPunctuation ? "ai" : "raw";
  const cacheKey = `${videoId}:${preferredLang || "default"}:${modeSuffix}`;
  const flightKey = cacheKey;

  const existing = inFlightCaptionsMap.get(flightKey);
  if (existing) {
    return await existing;
  }

  const fetchPromise = (async (): Promise<CaptionsFetchOutcome> => {
    const result = await extractYouTubeCaptionsOnServer(videoId, {
      preferredLang,
      includeAiPunctuation,
    });
    if (!result.subtitles.length && !result.tracks.length) {
      return {
        failed: true,
        failureReason: result.failureReason,
        title: result.title || "Video Học Tiếng Anh YouTube",
        authorName: result.authorName || "YouTube Creator",
        sourceTier: result.sourceTier,
      };
    }

    const payload: CaptionsApiPayload = {
      success: true,
      videoId: result.videoId,
      title: result.title || "Video Học Tiếng Anh YouTube",
      authorName: result.authorName || "YouTube Creator",
      durationSeconds: result.durationSeconds,
      subtitles: result.subtitles,
      tracks: result.tracks,
      translationLanguages: result.translationLanguages,
      selectedTrack: result.selectedTrack,
      needClientFetch: result.needClientFetch,
      totalCount: result.subtitles.length,
      hasCaptions: result.subtitles.length > 0 || result.tracks.length > 0,
      isAiGenerated: false,
      failureReason: result.failureReason,
      sourceTier: result.sourceTier,
    };

    // Only cache genuinely extracted captions; shorten TTL to 2m if GTX translation returned 0 Vietnamese lines
    if (payload.subtitles.length > 0) {
      const ttlMs = shouldLongCacheCaptions(payload) ? 2 * 60 * 60 * 1000 : 120 * 1000;
      setCaptionCache(cacheKey, payload, ttlMs);
      if (shouldLongCacheCaptions(payload)) {
        const { sharedStore } = await import("@/infrastructure/cache/sharedStore");
        await sharedStore.set(`yt_captions_v2:${cacheKey}`, payload, 1800).catch(() => {});
      }
    }

    return payload;
  })();

  inFlightCaptionsMap.set(flightKey, fetchPromise);
  try {
    return await fetchPromise;
  } finally {
    inFlightCaptionsMap.delete(flightKey);
  }
}

function buildFailureMessage(reason: CaptionFailureReason): string {
  switch (reason) {
    case "BOT_BLOCKED":
      return "YouTube đang tạm giới hạn truy cập tự động. Vui lòng thử lại sau hoặc nhập file .srt / transcript.";
    case "AGE_OR_LOGIN_REQUIRED":
      return "Video này yêu cầu đăng nhập hoặc giới hạn độ tuổi trên YouTube. Vui lòng nhập file .srt / transcript thủ công.";
    case "PRIVATE_OR_UNAVAILABLE":
      return "Video YouTube ở chế độ riêng tư, đã xóa hoặc không khả dụng.";
    case "INVALID_VIDEO_ID":
      return "Mã Video YouTube không hợp lệ.";
    default:
      return "Video YouTube này không có phụ đề CC khả dụng. Bạn có thể chọn nhập file .srt/.vtt hoặc dán transcript.";
  }
}

async function handleCaptionsRequest(
  rawVideoId: string | null | undefined,
  preferredLang?: string,
  forceRefresh = false,
  includeAiPunctuation = false
) {
  const videoId = rawVideoId ? extractYouTubeVideoId(rawVideoId) : null;
  if (!videoId) {
    return NextResponse.json(
      {
        success: false,
        error: "Vui lòng cung cấp videoId hoặc URL YouTube hợp lệ",
        hasCaptions: false,
        failureReason: "INVALID_VIDEO_ID",
        subtitles: [],
        tracks: [],
      },
      { status: 400 }
    );
  }

  const cleanLang = sanitizePreferredLang(preferredLang);
  const modeSuffix = includeAiPunctuation ? "ai" : "raw";
  const baseCacheKey = `${videoId}:${cleanLang || "default"}`;
  const cacheKey = `${baseCacheKey}:${modeSuffix}`;
  const aiCacheKey = `${baseCacheKey}:ai`;
  const cached =
    captionServerCache.get(cacheKey) ??
    (!includeAiPunctuation ? captionServerCache.get(aiCacheKey) : undefined);
  if (!forceRefresh && cached && Date.now() < cached.expiresAt) {
    return NextResponse.json(cached.data, { headers: { "X-Cache": "HIT" } });
  }

  if (!forceRefresh) {
    try {
      const { sharedStore } = await import("@/infrastructure/cache/sharedStore");
      const distributed =
        (await sharedStore.get<CaptionsApiPayload>(`yt_captions_v2:${cacheKey}`)) ??
        (!includeAiPunctuation
          ? await sharedStore.get<CaptionsApiPayload>(`yt_captions_v2:${aiCacheKey}`)
          : null);
      if (distributed && Array.isArray(distributed.subtitles) && distributed.subtitles.length > 0) {
        setCaptionCache(cacheKey, distributed, CACHE_TTL_MS);
        return NextResponse.json(distributed, { headers: { "X-Cache": "DISTRIBUTED_HIT" } });
      }
    } catch {}
  }

  // Wait on coalesced in-flight request if not forcing refresh
  const flightKey = cacheKey;
  if (!forceRefresh && inFlightCaptionsMap.has(flightKey)) {
    try {
      const coalesced = await inFlightCaptionsMap.get(flightKey);
      if (coalesced) {
        if ("failed" in coalesced) {
          return NextResponse.json(
            {
              success: false,
              videoId,
              title: coalesced.title,
              authorName: coalesced.authorName,
              error: buildFailureMessage(coalesced.failureReason),
              hasCaptions: false,
              isAiGenerated: false,
              failureReason: coalesced.failureReason,
              sourceTier: coalesced.sourceTier,
              subtitles: [],
              tracks: [],
            },
            { status: 404, headers: { "X-Cache": "IN_FLIGHT_COALESCED" } }
          );
        }
        return NextResponse.json(coalesced, { headers: { "X-Cache": "IN_FLIGHT_COALESCED" } });
      }
    } catch {}
  }

  const result = await getOrFetchCaptions(videoId, preferredLang, includeAiPunctuation);
  if ("failed" in result) {
    return NextResponse.json(
      {
        success: false,
        videoId,
        title: result.title,
        authorName: result.authorName,
        error: buildFailureMessage(result.failureReason),
        hasCaptions: false,
        isAiGenerated: false,
        failureReason: result.failureReason,
        sourceTier: result.sourceTier,
        subtitles: [],
        tracks: [],
      },
      { status: 404 }
    );
  }

  return NextResponse.json(result, { headers: { "X-Cache": "MISS" } });
}

/**
 * GET /api/youtube/captions?videoId={id_or_url}&lang={bcp47}&force={0|1}
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawVideoId = searchParams.get("videoId") || searchParams.get("url");
    const preferredLang = sanitizePreferredLang(searchParams.get("lang"));
    const forceRefresh = searchParams.get("force") === "1";

    const { checkConversationalAiRateLimit, isGuestYouTubeAiRefineAllowed } = await import(
      "@/infrastructure/security/aiGuard"
    );
    const guard = await checkConversationalAiRateLimit(
      request,
      forceRefresh ? "youtube_captions_force" : "youtube_captions",
      forceRefresh ? 15 : 25,
      forceRefresh ? 5 : 5,
      60_000
    );
    if (guard.rateLimitedResponse) return guard.rateLimitedResponse;

    const allowAiPunctuation = Boolean(
      guard.authenticatedId || isGuestYouTubeAiRefineAllowed()
    );
    return await handleCaptionsRequest(rawVideoId, preferredLang, forceRefresh, allowAiPunctuation);
  } catch (error: unknown) {
    const { safeApiErrorMessage, resolveApiErrorStatus } = await import("@/infrastructure/database/prisma");
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể lấy phụ đề từ YouTube Server."),
        hasCaptions: false,
      },
      { status: resolveApiErrorStatus(error, 500) }
    );
  }
}

/**
 * POST /api/youtube/captions
 * Body: { videoId, lang?, force? }
 */
export async function POST(request: NextRequest) {
  try {
    const { checkConversationalAiRateLimit, isGuestYouTubeAiRefineAllowed } = await import(
      "@/infrastructure/security/aiGuard"
    );
    const prelimGuard = await checkConversationalAiRateLimit(
      request,
      "youtube_captions",
      25,
      5,
      60_000
    );
    if (prelimGuard.rateLimitedResponse) return prelimGuard.rateLimitedResponse;

    const body = await request.json();
    const rawVideoId = body?.videoId || body?.url;
    const preferredLang = typeof body?.lang === "string" ? sanitizePreferredLang(body.lang) : undefined;
    const forceRefresh = Boolean(body?.force);

    if (forceRefresh) {
      const forceGuard = await checkConversationalAiRateLimit(
        request,
        "youtube_captions_force",
        15,
        5,
        60_000
      );
      if (forceGuard.rateLimitedResponse) return forceGuard.rateLimitedResponse;
    }

    const allowAiPunctuation = Boolean(
      prelimGuard.authenticatedId || isGuestYouTubeAiRefineAllowed()
    );
    return await handleCaptionsRequest(rawVideoId, preferredLang, forceRefresh, allowAiPunctuation);
  } catch (error: unknown) {
    const { safeApiErrorMessage, resolveApiErrorStatus } = await import("@/infrastructure/database/prisma");
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Lỗi hệ thống khi trích xuất phụ đề."),
        hasCaptions: false,
      },
      { status: resolveApiErrorStatus(error, 500) }
    );
  }
}
