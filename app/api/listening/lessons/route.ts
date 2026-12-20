import { NextResponse } from "next/server";
import { prisma, safeDbExecute, handlePrismaError } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId, requireAdminUser } from "@/infrastructure/auth/auth";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { sanitizeInput, getTrustedClientIp } from "@/infrastructure/security/validation";
import { recordSecurityAuditEvent } from "@/infrastructure/security/auditLog";

import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { extractYouTubeVideoId } from "@/features/listening/utils/videoUrlHelper";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { isVideoLessonIdentifier } from "@/features/listening/utils/lessonMedia";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const level = searchParams.get("level");
    const rawSearch = searchParams.get("search");
    const search = rawSearch ? rawSearch.trim().slice(0, 120) : null;
    const mode = searchParams.get("mode") || "all";
    const rawUserId = await getAuthenticatedUserId(request);
    const userId = isAuthenticatedUserId(rawUserId) ? rawUserId : null;

    const limitParam = searchParams.get("limit");
    const parsedLimit = limitParam ? parseInt(limitParam, 10) : 150;
    const takeLimit = Number.isFinite(parsedLimit) ? Math.min(200, Math.max(1, parsedLimit)) : 150;

    const isPersonalized = Boolean(userId);
    const cacheControlHeader = isPersonalized
      ? "private, no-cache, no-store, must-revalidate"
      : "public, s-maxage=60, stale-while-revalidate=120";

    const cacheKey = `listening_lessons_v2:${mode}:${category || "ALL"}:${level || "ALL"}:${search || ""}:${userId || "guest"}:${takeLimit}`;
    const cached = memoryCache.get<any[]>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          success: true,
          data: cached,
        },
        {
          headers: {
            "Cache-Control": cacheControlHeader,
            "X-Cache": "HIT",
          },
        }
      );
    }

    const whereClause: any = {};
    const andConditions: any[] = [];
    if (category && category !== "ALL") {
      whereClause.category = category;
    }
    if (level && level !== "ALL") {
      whereClause.level = level;
    }
    if (search) {
      andConditions.push({
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { category: { contains: search, mode: "insensitive" } },
        ],
      });
    }
    if (mode === "audio") {
      andConditions.push(
        { NOT: { id: { startsWith: "vid_" } } },
        { NOT: { id: { startsWith: "yt_" } } },
        { NOT: { id: { startsWith: "video_" } } },
        { NOT: { id: { startsWith: "mov_" } } },
        { NOT: { id: { startsWith: "youtube_" } } },
        { NOT: { audioUrl: { contains: "youtube.com", mode: "insensitive" } } },
        { NOT: { audioUrl: { contains: "youtu.be", mode: "insensitive" } } }
      );
    }
    if (andConditions.length > 0) {
      whereClause.AND = andConditions;
    }

    let result = await safeDbExecute(async () => {
      const isAudioOnly = mode === "audio";
      const isVideoOnly = mode === "video";

      const listeningQueryWhere = isVideoOnly
        ? {
            AND: [
              whereClause,
              {
                OR: [
                  { id: { startsWith: "vid_" } },
                  { id: { startsWith: "yt_" } },
                  { id: { startsWith: "video_" } },
                  { id: { startsWith: "mov_" } },
                  { id: { startsWith: "youtube_" } },
                  { audioUrl: { contains: "youtube.com" } },
                  { audioUrl: { contains: "youtu.be" } },
                ],
              },
            ],
          }
        : whereClause;

      const [lessons, videoLessons] = await Promise.all([
        prisma.listeningLesson.findMany({
          where: listeningQueryWhere,
          orderBy: { orderIndex: "asc" },
          take: takeLimit,
          select: {
            id: true,
            title: true,
            category: true,
            level: true,
            duration: true,
            accent: true,
            audioUrl: true,
            imageUrl: true,
            orderIndex: true,
            progresses: userId
              ? {
                  where: { userId },
                  take: 1,
                  select: {
                    status: true,
                    completedSentences: true,
                    bookmarkedSentences: true,
                    lastPracticedAt: true,
                  },
                }
              : false,
          },
        }),
        isAudioOnly
          ? Promise.resolve([])
          : prisma.videoLesson.findMany({
              take: 40,
              orderBy: { createdAt: "desc" },
              include: {
                category: true,
                _count: { select: { segments: true } },
              },
            }),
      ]);

      const curatedById = new Map(MOCK_LESSONS_DATA.map((m) => [m.id, m]));
      const listeningItems = lessons.map((lesson: any) => {
        const userProgress = lesson.progresses?.[0] || null;
        const completedCount = Array.isArray(userProgress?.completedSentences)
          ? userProgress.completedSentences.length
          : 0;

        const isCompleted = userProgress?.status === "COMPLETED";
        const ytId = extractYouTubeVideoId(lesson.audioUrl || "");
        const isYtVideo = Boolean(ytId) || isVideoLessonIdentifier(lesson.id, lesson);
        const curated = !isYtVideo ? curatedById.get(lesson.id) : undefined;

        return {
          id: lesson.id,
          title: curated?.title || lesson.title,
          category: curated?.category || lesson.category,
          level: curated?.level || lesson.level,
          duration: curated?.duration || lesson.duration,
          accent: curated?.accent || lesson.accent,
          audioUrl: curated?.audioUrl || lesson.audioUrl,
          imageUrl: curated?.imageUrl || lesson.imageUrl,
          ...(curated?.transcript ? { totalSentences: curated.transcript.length } : {}),
          userStatus: isCompleted ? "COMPLETED" : userProgress?.status || "NOT_STARTED",
          completedSentencesCount: completedCount,
          completedSentences: userProgress?.completedSentences || [],
          bookmarkedSentences: userProgress?.bookmarkedSentences || [],
          lastPracticedAt: userProgress?.lastPracticedAt || null,
          ...(isYtVideo ? { isVideo: true, externalId: ytId || undefined } : {}),
        };
      });

      const videoItems = videoLessons.map((vl: any) => ({
        id: vl.id,
        title: vl.title,
        category: vl.category?.name || "Video Tuyển Chọn",
        level: vl.cefrLevel || "B1",
        duration: vl.durationFormatted || "03:00",
        accent: vl.accent || "en-US",
        audioUrl: vl.externalId ? `https://www.youtube.com/watch?v=${vl.externalId}` : "",
        imageUrl: vl.thumbnailUrl,
        userStatus: "NOT_STARTED",
        completedSentencesCount: 0,
        completedSentences: [],
        bookmarkedSentences: [],
        lastPracticedAt: null,
        isVideo: true,
        externalId: vl.externalId,
        totalSentences: vl._count?.segments || 0,
      }));

      // Merge and deduplicate by id
      const seenIds = new Set<string>();
      const combined = [...listeningItems, ...videoItems].filter((item) => {
        if (seenIds.has(item.id)) return false;
        seenIds.add(item.id);
        return true;
      });

      return combined;
    }, "Fetch Listening Lessons");

    // Fallback to MOCK_LESSONS_DATA if database table is empty
    if (!result || result.length === 0) {
      let filteredMocks = [...MOCK_LESSONS_DATA];
      if (mode === "audio") {
        filteredMocks = filteredMocks.filter((l: any) => !isVideoLessonIdentifier(l.id, l));
      } else if (mode === "video") {
        filteredMocks = [];
      }
      if (category && category !== "ALL") {
        filteredMocks = filteredMocks.filter((l) => l.category === category);
      }
      if (level && level !== "ALL") {
        filteredMocks = filteredMocks.filter((l) => l.level === level);
      }
      if (search) {
        const q = search.toLowerCase();
        filteredMocks = filteredMocks.filter(
          (l) => l.title.toLowerCase().includes(q) || l.category?.toLowerCase().includes(q)
        );
      }

      result = filteredMocks.slice(0, takeLimit).map((lesson) => {
        const totalSentences = lesson.transcript?.length || 0;
        return {
          id: lesson.id,
          title: lesson.title,
          category: lesson.category,
          level: lesson.level,
          duration: lesson.duration,
          accent: lesson.accent,
          audioUrl: lesson.audioUrl,
          imageUrl: lesson.imageUrl,
          transcript: lesson.transcript,
          totalSentences,
          userStatus: "NOT_STARTED",
          userProgressPercent: 0,
          completedSentencesCount: 0,
          completedSentences: [],
          bookmarkedSentences: [],
          lastPracticedAt: null,
        };
      });
    }

    if (result && result.length > 0) {
      memoryCache.set(cacheKey, result, 60);
    }

    return NextResponse.json(
      {
        success: true,
        data: result || [],
      },
      {
        headers: {
          "Cache-Control": cacheControlHeader,
          "X-Cache": "MISS",
        },
      }
    );
  } catch (error) {
    const prismaErr = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: prismaErr.error },
      { status: prismaErr.status }
    );
  }
}

function isSafeMediaUrl(url: unknown): boolean {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 1000) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function sanitizeTranscriptItems(raw: unknown) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 200) return null;
  const sanitized: Array<Record<string, unknown>> = [];
  for (let idx = 0; idx < raw.length; idx++) {
    const item = raw[idx];
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const rec = item as Record<string, unknown>;
    const rawText = typeof rec.text === "string" ? sanitizeInput(rec.text).trim().slice(0, 1000) : "";
    if (!rawText) return null;
    const entry: Record<string, unknown> = {
      id: typeof rec.id === "number" && Number.isFinite(rec.id) ? rec.id : idx + 1,
      text: rawText,
    };
    if (typeof rec.startTime === "number" && Number.isFinite(rec.startTime) && rec.startTime >= 0) {
      entry.startTime = rec.startTime;
    }
    if (typeof rec.endTime === "number" && Number.isFinite(rec.endTime) && rec.endTime >= 0) {
      entry.endTime = rec.endTime;
    }
    if (typeof rec.translation === "string") {
      entry.translation = sanitizeInput(rec.translation).trim().slice(0, 1000);
    }
    if (typeof rec.vietnamese === "string") {
      entry.vietnamese = sanitizeInput(rec.vietnamese).trim().slice(0, 1000);
    }
    if (typeof rec.explanation === "string") {
      entry.explanation = sanitizeInput(rec.explanation).trim().slice(0, 1000);
    }
    sanitized.push(entry);
  }
  return sanitized;
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminUser(request);
    if (!auth.authorized) {
      return auth.response;
    }
    const userId = auth.userId;
    if (!isAuthenticatedUserId(userId)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { isDistributedRateLimited } = await import("@/infrastructure/security/distributedRateLimit");
    // Rate limiting: max 10 custom lessons created per minute
    if (
      isRateLimited(`create_lesson_${userId}`, 10, 60 * 1000) ||
      (await isDistributedRateLimited(`create_lesson_${userId}`, 10, 60 * 1000))
    ) {
      return NextResponse.json(
        { success: false, error: "Bạn thao tác quá nhanh. Vui lòng chờ giây lát." },
        { status: 429 }
      );
    }

    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON payload" }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: "Invalid lesson payload" }, { status: 400 });
    }

    const {
      title,
      category = "Bài học của bạn (Custom AI)",
      level = "B1",
      duration = "3 min",
      accent = "en-US",
      audioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      imageUrl,
      transcript = [],
      vocabList = [],
      grammarNotes = [],
    } = body;

    const sanitizedTranscript = sanitizeTranscriptItems(transcript);
    if (
      typeof title !== "string" ||
      title.trim().length === 0 ||
      title.trim().length > 200 ||
      !sanitizedTranscript
    ) {
      return NextResponse.json(
        { success: false, error: "Vui lòng cung cấp tiêu đề và nội dung đoạn văn bài học hợp lệ (tối đa 200 câu)." },
        { status: 400 }
      );
    }

    if (!isSafeMediaUrl(audioUrl) || (imageUrl !== undefined && imageUrl !== "" && !isSafeMediaUrl(imageUrl))) {
      return NextResponse.json(
        { success: false, error: "Đường dẫn media chỉ chấp nhận giao thức https:// hoặc đường dẫn nội bộ hợp lệ." },
        { status: 400 }
      );
    }

    const safeCategory = typeof category === "string" ? category.trim().slice(0, 100) || "Custom AI" : "Custom AI";
    const safeLevel = typeof level === "string" ? level.trim().slice(0, 20) || "B1" : "B1";
    const safeDuration = typeof duration === "string" ? duration.trim().slice(0, 20) || "3 min" : "3 min";
    const safeAccent = typeof accent === "string" ? accent.trim().slice(0, 20) || "en-US" : "en-US";
    const safeImageUrl =
      typeof imageUrl === "string" && imageUrl.trim()
        ? imageUrl.trim()
        : "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=60";

    const newLesson = await prisma.$transaction(async (tx) => {
      const lastLesson = await tx.listeningLesson.findFirst({
        orderBy: { orderIndex: "desc" },
        select: { orderIndex: true },
      });
      const nextOrder = (lastLesson?.orderIndex || 0) + 1;

      return await tx.listeningLesson.create({
        data: {
          title: title.trim(),
          category: safeCategory,
          level: safeLevel,
          duration: safeDuration,
          accent: safeAccent,
          audioUrl: String(audioUrl).trim(),
          imageUrl: safeImageUrl,
          transcript: sanitizedTranscript as any,
          vocabList: Array.isArray(vocabList) ? vocabList.slice(0, 100) : [],
          grammarNotes: Array.isArray(grammarNotes) ? grammarNotes.slice(0, 50) : [],
          orderIndex: nextOrder,
        },
      });
    });

    // Invalidate listening lessons cache so the newly created lesson appears immediately
    memoryCache.invalidatePattern("listening_lessons:");

    await recordSecurityAuditEvent({
      actorId: userId,
      actorRole: "ADMIN",
      action: "ADMIN_LISTENING_LESSON_CREATE",
      targetType: "ListeningLesson",
      targetId: newLesson.id,
      reason: "Admin created listening lesson",
      ip: getTrustedClientIp(request),
      metadata: { level: safeLevel, category: safeCategory },
    });

    return NextResponse.json({
      success: true,
      data: newLesson,
      message: "Tạo bài nghe thành công và đã lưu vào CSDL.",
    });
  } catch (error) {
    const prismaErr = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: prismaErr.error },
      { status: prismaErr.status }
    );
  }
}
