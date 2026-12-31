import { NextResponse } from "next/server";
import { DB_UNAVAILABLE_MESSAGE } from "@/infrastructure/database/dbErrors";
import {
  prisma,
  isDatabaseUnavailableError,
  resolveApiErrorStatus,
} from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getTrustedClientIp, sanitizeInput } from "@/infrastructure/security/validation";

import {
  MYVIDEO_DEFAULT_LIBRARY_LIMIT,
  MYVIDEO_ALL_LIBRARY_LIMIT,
  normalizeMyVideoCategory,
  normalizeMyVideoFilter,
  type MyVideoCardItem,
} from "@/features/myvideo/data/myVideoTaxonomy";
import {
  getMyVideoLibraryCacheKey,
  getMyVideoWorkspaceCacheKey,
  getMyVideoCardsCacheKey,
  invalidateMyVideoServerCaches,
} from "@/features/myvideo/utils/myVideoServerCache";
import { formatCompactVideoDuration } from "@/features/myvideo/utils/videoMetadataHelper";

const VALID_VIDEO_ID_RE = /^[A-Za-z0-9_-]{4,50}$/;
const MAX_SAVED_VIDEOS_PER_USER = 150;
const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const YOUTUBE_HOSTS = new Set([
  "www.youtube.com",
  "youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtube-nocookie.com",
]);
const THUMBNAIL_HOSTS = new Set([
  "i.ytimg.com",
  "img.youtube.com",
  "i9.ytimg.com",
  "yt3.ggpht.com",
]);

function sanitizeSafeYouTubeUrl(raw: unknown, videoId: string): string {
  const fallback = `https://www.youtube.com/watch?v=${videoId}`;
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim().slice(0, 480);
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" && YOUTUBE_HOSTS.has(parsed.hostname.toLowerCase())) {
      return parsed.toString().slice(0, 480);
    }
  } catch {}
  return fallback;
}

function sanitizeSafeThumbnailUrl(raw: unknown, videoId: string): string {
  const fallback = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim().slice(0, 480);
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" && THUMBNAIL_HOSTS.has(parsed.hostname.toLowerCase())) {
      return parsed.toString().slice(0, 480);
    }
  } catch {}
  return fallback;
}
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

function normalizeSubtitlesPayload(raw: unknown): any[] {
  if (!Array.isArray(raw)) return [];
  const trimmed = raw.slice(0, 2500).map((s: any, idx: number) => ({
    id:
      typeof s?.id === "string" && s.id.trim().length > 0
        ? s.id.trim().slice(0, 80)
        : String(typeof s?.id === "number" ? s.id : idx + 1),
    startTime: Number.isFinite(s?.startTime) ? Number(s.startTime) : 0,
    endTime: Number.isFinite(s?.endTime) ? Number(s.endTime) : 3,
    textEn: typeof s?.textEn === "string" ? s.textEn.slice(0, 600) : "",
    textVn: typeof s?.textVn === "string" ? s.textVn.slice(0, 600) : "",
    dictationWord: typeof s?.dictationWord === "string" ? s.dictationWord.slice(0, 80) : "",
    ...(typeof s?.isAiGenerated === "boolean" ? { isAiGenerated: s.isAiGenerated } : {}),
    ...(Array.isArray(s?.wordTimings) ? { wordTimings: s.wordTimings.slice(0, 40) } : {}),
  }));

  // Strip bulky per-word timings if serialized subtitles exceed 320 KB to avoid slow DB rows
  if (JSON.stringify(trimmed).length > 320_000) {
    return trimmed.map((s) => {
      const compact = { ...s };
      delete compact.wordTimings;
      return compact;
    });
  }
  return trimmed;
}

const VIDEO_CARD_SELECT = {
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
  lastPracticedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

const VIDEO_FULL_SELECT = {
  ...VIDEO_CARD_SELECT,
  subtitlesJson: true,
  studySetJson: true,
} as const;

function mapDbVideoToCard(row: any): MyVideoCardItem {
  return {
    id: row.videoId,
    youtubeUrl: sanitizeSafeYouTubeUrl(row.youtubeUrl, row.videoId),
    title: row.title,
    authorName: row.authorName || "YouTube Creator",
    thumbnailUrl: sanitizeSafeThumbnailUrl(row.thumbnailUrl, row.videoId),
    duration: formatCompactVideoDuration(row.durationStr || "03:00"),
    category: VALID_CATEGORIES.has(row.category) ? row.category : "General",
    level: VALID_LEVELS.has(row.level) ? row.level : "Medium",
    savedAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
    progressPercent: Math.max(0, Math.min(100, Number(row.progressPercent) || 0)),
    lastSubIndex: Math.max(0, Number(row.lastSubIndex) || 0),
    isFavorite: Boolean(row.isFavorite),
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : new Date().toISOString(),
  };
}

function mapDbVideoToClient(row: any) {
  const rawSubs = Array.isArray(row.subtitlesJson) ? row.subtitlesJson : [];
  const subtitles = rawSubs.map((s: any, idx: number) => ({
    ...s,
    id:
      typeof s?.id === "string" && s.id.trim().length > 0
        ? s.id
        : String(s?.id ?? idx + 1),
  }));
  return {
    ...mapDbVideoToCard(row),
    subtitles,
    studySet: row.studySetJson && typeof row.studySetJson === "object" ? row.studySetJson : null,
  };
}

/**
 * GET /api/myvideo — Load authenticated user's persisted MyVideo library
 * Supports lightweight `?mode=workspace`, `?mode=cards`, and `?videoId=<id>` while staying 100% compatible with legacy `?` (full list).
 */
export async function GET(request: Request) {
  let userId: string | null = null;
  try {
    userId = await getAuthenticatedUserId(request);
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, videos: [], dbUnavailable: true, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    throw error;
  }
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode")?.trim() || "";
  const requestedVideoId = searchParams.get("videoId")?.trim() || "";

  if (requestedVideoId && !VALID_VIDEO_ID_RE.test(requestedVideoId)) {
    return NextResponse.json(
      { success: false, error: "Invalid videoId" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 1. Lightweight Workspace Mode: fetches ONLY 1 active video + total count
  if (mode === "workspace") {
    const cacheKey = getMyVideoWorkspaceCacheKey(userId, requestedVideoId);
    const cached = memoryCache.get<{ video: any | null; totalCount: number }>(cacheKey);
    if (cached) {
      return NextResponse.json(
        { success: true, mode: "workspace", ...cached },
        { headers: { ...NO_STORE_HEADERS, "X-Cache": "HIT" } }
      );
    }

    try {
      let row: any = null;
      if (requestedVideoId) {
        row = await prisma.userSavedVideo.findUnique({
          where: { userId_videoId: { userId, videoId: requestedVideoId } },
          select: VIDEO_FULL_SELECT,
        });
      }
      if (!row) {
        const latestRows = await prisma.userSavedVideo.findMany({
          where: { userId },
          select: VIDEO_FULL_SELECT,
          orderBy: [{ lastPracticedAt: "desc" }, { updatedAt: "desc" }],
          take: 1,
        });
        row = latestRows[0] ?? null;
      }

      const totalCount = await prisma.userSavedVideo.count({ where: { userId } });
      const payload = {
        video: row ? mapDbVideoToClient(row) : null,
        totalCount,
      };
      memoryCache.set(cacheKey, payload, 30);

      return NextResponse.json(
        { success: true, mode: "workspace", ...payload },
        { headers: NO_STORE_HEADERS }
      );
    } catch (error) {
      if (isDatabaseUnavailableError(error)) {
        return NextResponse.json(
          { success: false, video: null, dbUnavailable: true, error: DB_UNAVAILABLE_MESSAGE },
          { status: 503, headers: NO_STORE_HEADERS }
        );
      }
      const status = resolveApiErrorStatus(error, 500);
      return NextResponse.json(
        { success: false, video: null, error: "Failed to load active video workspace" },
        { status, headers: NO_STORE_HEADERS }
      );
    }
  }

  // 2. Lightweight Cards Mode: DB-filtered metadata WITHOUT subtitlesJson / studySetJson
  if (mode === "cards") {
    const category = normalizeMyVideoCategory(searchParams.get("category"));
    const filter = normalizeMyVideoFilter(searchParams.get("filter"));
    const search = sanitizeInput(searchParams.get("search") || "").trim().slice(0, 120);
    const rawPage = Number(searchParams.get("page") || "1");
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    const rawLimit = Number(searchParams.get("limit") || String(MYVIDEO_DEFAULT_LIBRARY_LIMIT));
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 1
        ? Math.min(MYVIDEO_ALL_LIBRARY_LIMIT, Math.floor(rawLimit))
        : MYVIDEO_DEFAULT_LIBRARY_LIMIT;

    const cacheKey = getMyVideoCardsCacheKey(userId, {
      category,
      filter,
      search,
      page,
      limit,
    });
    const cached = memoryCache.get<{
      cards: MyVideoCardItem[];
      total: number;
      allTotal: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
    }>(cacheKey);
    if (cached) {
      return NextResponse.json(
        { success: true, mode: "cards", ...cached },
        { headers: { ...NO_STORE_HEADERS, "X-Cache": "HIT" } }
      );
    }

    try {
      const where: Record<string, any> = { userId };
      if (category !== "Tất cả") {
        where.category = category;
      }
      if (filter === "learning") {
        where.progressPercent = { gt: 0, lt: 100 };
      } else if (filter === "done") {
        where.progressPercent = { gte: 100 };
      } else if (filter === "favorite") {
        where.isFavorite = true;
      }
      if (search) {
        where.OR = [
          { title: { contains: search, mode: "insensitive" } },
          { authorName: { contains: search, mode: "insensitive" } },
        ];
      }

      const skip = (page - 1) * limit;
      const total = await prisma.userSavedVideo.count({ where });
      const hasCriteria = category !== "Tất cả" || filter !== "all" || Boolean(search);
      const allTotal = hasCriteria
        ? await prisma.userSavedVideo.count({ where: { userId } })
        : total;

      const rows = await prisma.userSavedVideo.findMany({
        where,
        select: VIDEO_CARD_SELECT,
        orderBy: [{ lastPracticedAt: "desc" }, { updatedAt: "desc" }],
        skip,
        take: limit,
      });

      const cards = rows.map(mapDbVideoToCard);
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const hasMore = skip + cards.length < total;
      const payload = {
        cards,
        total,
        allTotal,
        page,
        limit,
        totalPages,
        hasMore,
      };
      memoryCache.set(cacheKey, payload, 30);

      return NextResponse.json(
        { success: true, mode: "cards", ...payload },
        { headers: NO_STORE_HEADERS }
      );
    } catch (error) {
      if (isDatabaseUnavailableError(error)) {
        return NextResponse.json(
          { success: false, cards: [], dbUnavailable: true, error: DB_UNAVAILABLE_MESSAGE },
          { status: 503, headers: NO_STORE_HEADERS }
        );
      }
      const status = resolveApiErrorStatus(error, 500);
      return NextResponse.json(
        { success: false, cards: [], error: "Failed to load saved video cards" },
        { status, headers: NO_STORE_HEADERS }
      );
    }
  }

  // 3. Single Video Detail lookup when user selects a card whose subtitles haven't loaded yet
  if (requestedVideoId) {
    try {
      const row = await prisma.userSavedVideo.findUnique({
        where: { userId_videoId: { userId, videoId: requestedVideoId } },
        select: VIDEO_FULL_SELECT,
      });
      if (!row) {
        return NextResponse.json(
          { success: false, error: "Video not found" },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        { success: true, video: mapDbVideoToClient(row) },
        { headers: NO_STORE_HEADERS }
      );
    } catch (error) {
      if (isDatabaseUnavailableError(error)) {
        return NextResponse.json(
          { success: false, error: DB_UNAVAILABLE_MESSAGE, dbUnavailable: true },
          { status: 503, headers: NO_STORE_HEADERS }
        );
      }
      const status = resolveApiErrorStatus(error, 500);
      return NextResponse.json(
        { success: false, error: "Failed to load video detail" },
        { status, headers: NO_STORE_HEADERS }
      );
    }
  }

  // 4. Legacy full library list (backward-compatible)
  const cacheKey = getMyVideoLibraryCacheKey(userId);
  const cached = memoryCache.get<any[]>(cacheKey);
  if (cached) {
    return NextResponse.json(
      { success: true, videos: cached },
      { headers: { ...NO_STORE_HEADERS, "X-Cache": "HIT" } }
    );
  }

  try {
    const rows = await prisma.userSavedVideo.findMany({
      where: { userId },
      select: VIDEO_FULL_SELECT,
      orderBy: [{ lastPracticedAt: "desc" }, { updatedAt: "desc" }],
      take: MAX_SAVED_VIDEOS_PER_USER,
    });

    const videos = rows.map(mapDbVideoToClient);
    memoryCache.set(cacheKey, videos, 30);

    return NextResponse.json({ success: true, videos }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, videos: [], dbUnavailable: true, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json(
      { success: false, videos: [], error: "Failed to load saved videos" },
      { status, headers: NO_STORE_HEADERS }
    );
  }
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
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503, headers: NO_STORE_HEADERS });
    }
    throw error;
  }
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  if (await isDistributedRateLimited(`myvideo_write:${userId}:${getTrustedClientIp(request)}`, 40, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: NO_STORE_HEADERS });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400, headers: NO_STORE_HEADERS });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const videoId =
    typeof body.id === "string"
      ? body.id.trim()
      : typeof body.videoId === "string"
      ? body.videoId.trim()
      : "";
  if (!VALID_VIDEO_ID_RE.test(videoId)) {
    return NextResponse.json({ error: "Invalid videoId" }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const title = sanitizeInput(String(body.title || "Video Học Tiếng Anh YouTube")).slice(0, 480) || "Video Học Tiếng Anh YouTube";
  const youtubeUrl = sanitizeSafeYouTubeUrl(body.youtubeUrl, videoId);
  const authorName = sanitizeInput(String(body.authorName || "YouTube Creator")).slice(0, 240) || "YouTube Creator";
  const thumbnailUrl = sanitizeSafeThumbnailUrl(body.thumbnailUrl, videoId);
  const category = VALID_CATEGORIES.has(body.category) ? body.category : "General";
  const level = VALID_LEVELS.has(body.level) ? body.level : "Medium";
  const durationStr =
    formatCompactVideoDuration(sanitizeInput(String(body.duration || "03:00"))).slice(0, 20) ||
    "03:00";
  const progressPercent = Math.max(0, Math.min(100, Math.round(Number(body.progressPercent) || 0)));
  const lastSubIndex = Math.max(0, Math.round(Number(body.lastSubIndex) || 0));
  const isFavorite = Boolean(body.isFavorite);
  const subtitlesJson = normalizeSubtitlesPayload(body.subtitles);

  try {
    const existing = await prisma.userSavedVideo.findUnique({
      where: { userId_videoId: { userId, videoId } },
      select: { id: true },
    });
    if (!existing) {
      const savedCount = await prisma.userSavedVideo.count({ where: { userId } });
      if (savedCount >= MAX_SAVED_VIDEOS_PER_USER) {
        return NextResponse.json(
          { error: "Đã đạt giới hạn 150 video lưu trữ. Vui lòng xóa bớt video cũ trước khi thêm mới." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
    }

    const saved = await prisma.userSavedVideo.upsert({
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
    });

    invalidateMyVideoServerCaches(userId);
    return NextResponse.json({ success: true, video: mapDbVideoToClient(saved) }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503, headers: NO_STORE_HEADERS });
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json({ error: "Failed to save video" }, { status, headers: NO_STORE_HEADERS });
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
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503, headers: NO_STORE_HEADERS });
    }
    throw error;
  }
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  if (await isDistributedRateLimited(`myvideo_patch:${userId}:${getTrustedClientIp(request)}`, 60, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: NO_STORE_HEADERS });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400, headers: NO_STORE_HEADERS });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const videoId =
    typeof body.videoId === "string"
      ? body.videoId.trim()
      : typeof body.id === "string"
      ? body.id.trim()
      : "";
  if (!VALID_VIDEO_ID_RE.test(videoId)) {
    return NextResponse.json({ error: "Invalid videoId" }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const updateData: Record<string, any> = { lastPracticedAt: new Date() };
  if (typeof body.progressPercent === "number" && Number.isFinite(body.progressPercent)) {
    updateData.progressPercent = Math.max(0, Math.min(100, Math.round(body.progressPercent)));
  }
  if (typeof body.lastSubIndex === "number" && Number.isFinite(body.lastSubIndex)) {
    updateData.lastSubIndex = Math.max(0, Math.round(body.lastSubIndex));
  }
  if (typeof body.isFavorite === "boolean") {
    updateData.isFavorite = body.isFavorite;
  }
  if (Array.isArray(body.subtitles)) {
    updateData.subtitlesJson = normalizeSubtitlesPayload(body.subtitles);
  }
  if (body.studySet !== undefined) {
    if (!body.studySet || typeof body.studySet !== "object" || Array.isArray(body.studySet)) {
      return NextResponse.json({ error: "Invalid studySet payload" }, { status: 400, headers: NO_STORE_HEADERS });
    }
    const serialized = JSON.stringify(body.studySet);
    if (serialized.length > 100_000) {
      return NextResponse.json(
        { error: "Study set payload exceeds 100KB limit" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    updateData.studySetJson = body.studySet;
  }

  try {
    const updated = await prisma.userSavedVideo.updateMany({
      where: { userId, videoId },
      data: updateData,
    });
    if (updated.count === 0 && body.fallbackVideo && typeof body.fallbackVideo === "object") {
      const fb = body.fallbackVideo;
      const savedCount = await prisma.userSavedVideo.count({ where: { userId } });
      if (savedCount < MAX_SAVED_VIDEOS_PER_USER) {
        await prisma.userSavedVideo.upsert({
          where: { userId_videoId: { userId, videoId } },
          update: updateData,
          create: {
            userId,
            videoId,
            youtubeUrl: sanitizeSafeYouTubeUrl(fb.youtubeUrl, videoId),
            title: sanitizeInput(String(fb.title || "Video Học Tiếng Anh YouTube")).slice(0, 480) || "Video Học Tiếng Anh YouTube",
            authorName: sanitizeInput(String(fb.authorName || "YouTube Creator")).slice(0, 240) || "YouTube Creator",
            thumbnailUrl: sanitizeSafeThumbnailUrl(fb.thumbnailUrl, videoId),
            category: VALID_CATEGORIES.has(fb.category) ? fb.category : "General",
            level: VALID_LEVELS.has(fb.level) ? fb.level : "Medium",
            durationStr: sanitizeInput(String(fb.duration || "03:00")).slice(0, 20) || "03:00",
            progressPercent: updateData.progressPercent ?? Math.max(0, Math.min(100, Number(fb.progressPercent) || 0)),
            lastSubIndex: updateData.lastSubIndex ?? 0,
            isFavorite: updateData.isFavorite ?? Boolean(fb.isFavorite),
            subtitlesJson: updateData.subtitlesJson ?? normalizeSubtitlesPayload(fb.subtitles),
            studySetJson: updateData.studySetJson ?? null,
          },
        });
      }
    }

    invalidateMyVideoServerCaches(userId);
    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503, headers: NO_STORE_HEADERS });
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json({ error: "Failed to update video" }, { status, headers: NO_STORE_HEADERS });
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
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503, headers: NO_STORE_HEADERS });
    }
    throw error;
  }
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  if (await isDistributedRateLimited(`myvideo_del:${userId}:${getTrustedClientIp(request)}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: NO_STORE_HEADERS });
  }

  const { searchParams } = new URL(request.url);
  let videoId = searchParams.get("videoId")?.trim() || "";
  if (!videoId) {
    const body = await request.json().catch(() => null);
    videoId =
      typeof body?.videoId === "string"
        ? body.videoId.trim()
        : typeof body?.id === "string"
        ? body.id.trim()
        : "";
  }

  if (!VALID_VIDEO_ID_RE.test(videoId)) {
    return NextResponse.json({ error: "Invalid videoId" }, { status: 400, headers: NO_STORE_HEADERS });
  }

  try {
    await prisma.userSavedVideo.deleteMany({
      where: { userId, videoId },
    });

    invalidateMyVideoServerCaches(userId);
    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503, headers: NO_STORE_HEADERS });
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json({ error: "Failed to delete video" }, { status, headers: NO_STORE_HEADERS });
  }
}
