import { NextResponse } from "next/server";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { getTrustedClientIp, sanitizeInput } from "@/infrastructure/security/validation";

const VALID_VIDEO_ID_RE = /^[A-Za-z0-9_-]{4,50}$/;
const VALID_CATEGORIES = new Set([
  "Business",
  "Communication",
  "TED Talks",
  "Movies",
  "News",
  "IELTS/TOEIC",
  "General",
]);
const VALID_LEVELS = new Set(["Easy", "Medium", "Hard"]);

function getUserCacheKey(userId: string): string {
  return `myvideo_library:${userId}`;
}

function normalizeSubtitlesPayload(raw: unknown): any[] {
  if (!Array.isArray(raw)) return [];
  const trimmed = raw.slice(0, 2500).map((s: any, idx: number) => ({
    id: typeof s?.id === "number" ? s.id : idx + 1,
    startTime: Number.isFinite(s?.startTime) ? Number(s.startTime) : 0,
    endTime: Number.isFinite(s?.endTime) ? Number(s.endTime) : 3,
    textEn: typeof s?.textEn === "string" ? s.textEn.slice(0, 600) : "",
    textVn: typeof s?.textVn === "string" ? s.textVn.slice(0, 600) : "",
    dictationWord: typeof s?.dictationWord === "string" ? s.dictationWord.slice(0, 80) : "",
    ...(Array.isArray(s?.wordTimings) ? { wordTimings: s.wordTimings.slice(0, 40) } : {}),
  }));

  // Strip bulky per-word timings if serialized subtitles exceed 320 KB to avoid slow DB rows
  if (JSON.stringify(trimmed).length > 320_000) {
    return trimmed.map(({ wordTimings: _wt, ...compact }) => compact);
  }
  return trimmed;
}

function mapDbVideoToClient(row: any) {
  return {
    id: row.videoId,
    youtubeUrl: row.youtubeUrl,
    title: row.title,
    authorName: row.authorName || "YouTube Creator",
    thumbnailUrl: row.thumbnailUrl || `https://i.ytimg.com/vi/${row.videoId}/hqdefault.jpg`,
    duration: row.durationStr || "03:00",
    category: VALID_CATEGORIES.has(row.category) ? row.category : "General",
    level: VALID_LEVELS.has(row.level) ? row.level : "Medium",
    savedAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
    progressPercent: Math.max(0, Math.min(100, Number(row.progressPercent) || 0)),
    lastSubIndex: Math.max(0, Number(row.lastSubIndex) || 0),
    isFavorite: Boolean(row.isFavorite),
    subtitles: Array.isArray(row.subtitlesJson) ? row.subtitlesJson : [],
    studySet: row.studySetJson && typeof row.studySetJson === "object" ? row.studySetJson : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : new Date().toISOString(),
  };
}

/**
 * GET /api/myvideo — Load authenticated user's persisted MyVideo library
 */
export async function GET(request: Request) {
  let userId: string | null = null;
  try {
    userId = await getAuthenticatedUserId(request);
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ success: false, videos: [], dbUnavailable: true }, { status: 503 });
    }
    throw error;
  }
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = getUserCacheKey(userId);
  const cached = memoryCache.get<any[]>(cacheKey);
  if (cached) {
    return NextResponse.json({ success: true, videos: cached }, { headers: { "X-Cache": "HIT" } });
  }

  const rows = await safeDbExecute(
    () =>
      prisma.userSavedVideo.findMany({
        where: { userId },
        select: {
          id: true,
          videoId: true,
          youtubeUrl: true,
          title: true,
          authorName: true,
          thumbnailUrl: true,
          category: true,
          level: true,
          durationStr: true,
          progressPercent: true,
          lastSubIndex: true,
          isFavorite: true,
          subtitlesJson: true,
          studySetJson: true,
          lastPracticedAt: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: [{ lastPracticedAt: "desc" }, { updatedAt: "desc" }],
        take: 150,
      }),
    "Fetch UserSavedVideos"
  );

  if (rows === null) {
    return NextResponse.json({ success: false, videos: [], dbUnavailable: true }, { status: 503 });
  }

  const videos = rows.map(mapDbVideoToClient);
  memoryCache.set(cacheKey, videos, 30);

  return NextResponse.json({ success: true, videos });
}

/**
 * POST /api/myvideo — Save or upsert a YouTube video + subtitles into PostgreSQL
 */
export async function POST(request: Request) {
  let userId: string | null = null;
  try {
    userId = await getAuthenticatedUserId(request);
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    throw error;
  }
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isRateLimited(`myvideo_write:${userId}:${getTrustedClientIp(request)}`, 40, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await request.json();
    const videoId = typeof body?.id === "string" ? body.id.trim() : typeof body?.videoId === "string" ? body.videoId.trim() : "";
    if (!VALID_VIDEO_ID_RE.test(videoId)) {
      return NextResponse.json({ error: "Invalid videoId" }, { status: 400 });
    }

    const title = sanitizeInput(String(body?.title || "Video Học Tiếng Anh YouTube")).slice(0, 480);
    const youtubeUrl = sanitizeInput(String(body?.youtubeUrl || `https://www.youtube.com/watch?v=${videoId}`)).slice(0, 480);
    const authorName = sanitizeInput(String(body?.authorName || "YouTube Creator")).slice(0, 240);
    const thumbnailUrl = sanitizeInput(String(body?.thumbnailUrl || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`)).slice(0, 480);
    const category = VALID_CATEGORIES.has(body?.category) ? body.category : "General";
    const level = VALID_LEVELS.has(body?.level) ? body.level : "Medium";
    const durationStr = sanitizeInput(String(body?.duration || "03:00")).slice(0, 20);
    const progressPercent = Math.max(0, Math.min(100, Math.round(Number(body?.progressPercent) || 0)));
    const lastSubIndex = Math.max(0, Math.round(Number(body?.lastSubIndex) || 0));
    const isFavorite = Boolean(body?.isFavorite);
    const subtitlesJson = normalizeSubtitlesPayload(body?.subtitles);

    const saved = await safeDbExecute(
      () =>
        prisma.userSavedVideo.upsert({
          where: { userId_videoId: { userId, videoId } },
          update: {
            title,
            youtubeUrl,
            authorName,
            thumbnailUrl,
            category,
            level,
            durationStr,
            progressPercent,
            lastSubIndex,
            isFavorite,
            ...(subtitlesJson.length > 0 ? { subtitlesJson } : {}),
            lastPracticedAt: new Date(),
          },
          create: {
            userId,
            videoId,
            youtubeUrl,
            title,
            authorName,
            thumbnailUrl,
            category,
            level,
            durationStr,
            progressPercent,
            lastSubIndex,
            isFavorite,
            subtitlesJson,
            lastPracticedAt: new Date(),
          },
          select: {
            id: true,
            videoId: true,
            youtubeUrl: true,
            title: true,
            authorName: true,
            thumbnailUrl: true,
            category: true,
            level: true,
            durationStr: true,
            progressPercent: true,
            lastSubIndex: true,
            isFavorite: true,
            subtitlesJson: true,
            studySetJson: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
      "Upsert UserSavedVideo"
    );

    if (!saved) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    memoryCache.del(getUserCacheKey(userId));
    return NextResponse.json({ success: true, video: mapDbVideoToClient(saved) });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}

/**
 * PATCH /api/myvideo — Partial update of progress, lastSubIndex, favorite, subtitles, or AI studySet
 */
export async function PATCH(request: Request) {
  let userId: string | null = null;
  try {
    userId = await getAuthenticatedUserId(request);
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    throw error;
  }
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isRateLimited(`myvideo_patch:${userId}:${getTrustedClientIp(request)}`, 60, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await request.json();
    const videoId = typeof body?.videoId === "string" ? body.videoId.trim() : typeof body?.id === "string" ? body.id.trim() : "";
    if (!VALID_VIDEO_ID_RE.test(videoId)) {
      return NextResponse.json({ error: "Invalid videoId" }, { status: 400 });
    }

    const updateData: Record<string, any> = { lastPracticedAt: new Date() };
    if (typeof body?.progressPercent === "number" && Number.isFinite(body.progressPercent)) {
      updateData.progressPercent = Math.max(0, Math.min(100, Math.round(body.progressPercent)));
    }
    if (typeof body?.lastSubIndex === "number" && Number.isFinite(body.lastSubIndex)) {
      updateData.lastSubIndex = Math.max(0, Math.round(body.lastSubIndex));
    }
    if (typeof body?.isFavorite === "boolean") {
      updateData.isFavorite = body.isFavorite;
    }
    if (Array.isArray(body?.subtitles)) {
      updateData.subtitlesJson = normalizeSubtitlesPayload(body.subtitles);
    }
    if (body?.studySet !== undefined) {
      if (
        !body.studySet ||
        typeof body.studySet !== "object" ||
        Array.isArray(body.studySet)
      ) {
        return NextResponse.json({ error: "Invalid studySet payload" }, { status: 400 });
      }
      const serialized = JSON.stringify(body.studySet);
      if (serialized.length > 100_000) {
        return NextResponse.json(
          { error: "Study set payload exceeds 100KB limit" },
          { status: 400 }
        );
      }
      updateData.studySetJson = body.studySet;
    }

    const res = await safeDbExecute(async () => {
      const updated = await prisma.userSavedVideo.updateMany({
        where: { userId, videoId },
        data: updateData,
      });
      if (updated.count === 0 && body?.fallbackVideo) {
        const fb = body.fallbackVideo;
        await prisma.userSavedVideo.upsert({
          where: { userId_videoId: { userId, videoId } },
          update: updateData,
          create: {
            userId,
            videoId,
            youtubeUrl: sanitizeInput(String(fb.youtubeUrl || `https://www.youtube.com/watch?v=${videoId}`)).slice(0, 480),
            title: sanitizeInput(String(fb.title || "Video Học Tiếng Anh YouTube")).slice(0, 480),
            authorName: sanitizeInput(String(fb.authorName || "YouTube Creator")).slice(0, 240),
            thumbnailUrl: sanitizeInput(String(fb.thumbnailUrl || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`)).slice(0, 480),
            category: VALID_CATEGORIES.has(fb.category) ? fb.category : "General",
            level: VALID_LEVELS.has(fb.level) ? fb.level : "Medium",
            durationStr: sanitizeInput(String(fb.duration || "03:00")).slice(0, 20),
            progressPercent: updateData.progressPercent ?? Math.max(0, Math.min(100, Number(fb.progressPercent) || 0)),
            lastSubIndex: updateData.lastSubIndex ?? 0,
            isFavorite: updateData.isFavorite ?? Boolean(fb.isFavorite),
            subtitlesJson: updateData.subtitlesJson ?? normalizeSubtitlesPayload(fb.subtitles),
            studySetJson: updateData.studySetJson ?? null,
          },
        });
      }
      return true;
    }, "Patch UserSavedVideo");

    if (!res) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    memoryCache.del(getUserCacheKey(userId));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}

/**
 * DELETE /api/myvideo?videoId=... — Remove saved video for authenticated user
 */
export async function DELETE(request: Request) {
  let userId: string | null = null;
  try {
    userId = await getAuthenticatedUserId(request);
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    throw error;
  }
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    let videoId = searchParams.get("videoId")?.trim() || "";
    if (!videoId) {
      const body = await request.json().catch(() => null);
      videoId = typeof body?.videoId === "string" ? body.videoId.trim() : typeof body?.id === "string" ? body.id.trim() : "";
    }

    if (!VALID_VIDEO_ID_RE.test(videoId)) {
      return NextResponse.json({ error: "Invalid videoId" }, { status: 400 });
    }

    const deleted = await safeDbExecute(
      () =>
        prisma.userSavedVideo.deleteMany({
          where: { userId, videoId },
        }),
      "Delete UserSavedVideo"
    );

    if (!deleted) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    memoryCache.del(getUserCacheKey(userId));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
