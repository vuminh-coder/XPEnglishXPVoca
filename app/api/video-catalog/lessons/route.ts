import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { getCuratedLessonsForMode } from "@/features/listening/data/curatedVideoCatalog";
import { extractYouTubeVideoId, formatDurationSeconds } from "@/features/listening/utils/videoUrlHelper";
import { evaluateDualModeLessonProgress } from "@/features/listening/utils/listeningProgressHelper";

const DEFAULT_PAGE_SIZE = 15;
const MAX_PAGE_SIZE = 300;
const VALID_YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

type VideoTabMode = "all" | "dictation" | "shadowing";

function parseTabMode(raw: string | null): VideoTabMode {
  const normalized = (raw || "all").trim().toLowerCase();
  if (normalized === "dictation" || normalized === "shadowing") {
    return normalized;
  }
  return "all";
}

function parseLimit(rawLimit: string | null): number {
  if (!rawLimit) return DEFAULT_PAGE_SIZE;
  if (rawLimit.trim().toLowerCase() === "all") return MAX_PAGE_SIZE;
  const parsed = parseInt(rawLimit, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_PAGE_SIZE;
  return Math.min(MAX_PAGE_SIZE, parsed);
}

function resolveDbOrderBy(sort: string): Prisma.VideoLessonOrderByWithRelationInput[] {
  switch (sort) {
    case "popular":
    case "views":
      return [{ viewCount: "desc" }, { id: "asc" }];
    case "shortest":
    case "duration_asc":
      return [{ durationSeconds: "asc" }, { id: "asc" }];
    case "duration_desc":
      return [{ durationSeconds: "desc" }, { id: "asc" }];
    case "title_asc":
      return [{ title: "asc" }, { id: "asc" }];
    case "newest":
    default:
      return [{ createdAt: "desc" }, { id: "asc" }];
  }
}

function buildFilteredCuratedFallback(params: {
  category: string | null;
  tab: VideoTabMode;
  level: string | null;
  search: string | null;
  sort: string;
  skip: number;
  limit: number;
}) {
  const { category, tab, level, search, sort, skip, limit } = params;
  let pool = [...getCuratedLessonsForMode(tab)];

  if (category && category !== "all") {
    if (category === "has-data" || category === "full-data") {
      pool = pool.filter((l) => Array.isArray(l.segments) && l.segments.length > 0);
    } else if (category === "custom-youtube") {
      pool = [];
    } else {
      pool = pool.filter(
        (l) => l.categoryId === category || l.categorySlug === category
      );
    }
  }

  if (level && level !== "Tất cả" && level.toUpperCase() !== "ALL") {
    const targetLevel = level.toUpperCase();
    pool = pool.filter((l) => l.cefrLevel.toUpperCase() === targetLevel);
  }

  if (search) {
    const q = search.toLowerCase();
    pool = pool.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.categoryName.toLowerCase().includes(q)
    );
  }

  if (sort === "popular" || sort === "views") {
    pool.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0) || a.id.localeCompare(b.id));
  } else if (sort === "shortest" || sort === "duration_asc") {
    pool.sort((a, b) => a.durationSeconds - b.durationSeconds || a.id.localeCompare(b.id));
  } else if (sort === "duration_desc") {
    pool.sort((a, b) => b.durationSeconds - a.durationSeconds || a.id.localeCompare(b.id));
  } else if (sort === "title_asc") {
    pool.sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
  }

  const total = pool.length;
  const sliced = pool.slice(skip, skip + limit).map((l) => ({
    id: l.id,
    slug: l.slug,
    title: l.title,
    description: l.description,
    sourceType: l.sourceType,
    externalId: l.externalId,
    thumbnailUrl: l.thumbnailUrl,
    durationSeconds: l.durationSeconds,
    durationFormatted: l.durationFormatted,
    cefrLevel: l.cefrLevel,
    supportedTypes: l.supportedTypes,
    accent: l.accent,
    wpmSpeed: l.wpmSpeed,
    viewCount: l.viewCount,
    studyCount: l.studyCount,
    isCommunityCurated: false,
    hasFullData: Array.isArray(l.segments) && l.segments.length > 0,
    segmentCount: l.segments.length,
    totalSentences: l.segments.length,
    category: {
      id: l.categoryId,
      slug: l.categorySlug,
      name: l.categoryName,
    },
    playlist: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  }));

  return { lessons: sliced, total };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category")?.trim() || null;
  const playlist = searchParams.get("playlist")?.trim() || null;
  const rawLevel = searchParams.get("level")?.trim() || null;
  const search = searchParams.get("search")?.trim() || null;
  const sort = (searchParams.get("sort") || "popular").trim().toLowerCase();
  const tab = parseTabMode(searchParams.get("tab") || searchParams.get("mode"));

  const parsedPage = parseInt(searchParams.get("page") || "1", 10);
  const page = Math.max(1, Number.isFinite(parsedPage) ? parsedPage : 1);
  const limit = parseLimit(searchParams.get("limit"));
  const skip = (page - 1) * limit;

  try {
    // Custom YouTube lessons stored in listening_lessons (only when explicitly requested)
    if (category === "custom-youtube") {
      const listeningWhere: Prisma.ListeningLessonWhereInput = {
        AND: [
          { OR: [{ id: { startsWith: "yt_" } }, { id: { startsWith: "video_" } }] },
          ...(rawLevel && rawLevel !== "Tất cả" && rawLevel.toUpperCase() !== "ALL"
            ? [{ level: rawLevel.toUpperCase() }]
            : []),
          ...(search
            ? [
                {
                  OR: [
                    { title: { contains: search, mode: "insensitive" as const } },
                    { category: { contains: search, mode: "insensitive" as const } },
                  ],
                },
              ]
            : []),
        ],
      };

      const [totalCustom, customRows] = await Promise.all([
        prisma.listeningLesson.count({ where: listeningWhere }),
        prisma.listeningLesson.findMany({
          where: listeningWhere,
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
          select: {
            id: true,
            title: true,
            category: true,
            level: true,
            duration: true,
            accent: true,
            audioUrl: true,
            imageUrl: true,
            transcript: true,
            createdAt: true,
          },
        }),
      ]);

      const customLessons = customRows
        .map((l) => {
          const ytId = extractYouTubeVideoId(l.audioUrl || "");
          if (!ytId || !VALID_YT_ID_RE.test(ytId)) return null;
          const transcriptArr = Array.isArray(l.transcript) ? l.transcript : [];
          const lastEnd =
            transcriptArr.length > 0
              ? Number((transcriptArr[transcriptArr.length - 1] as { endTime?: unknown })?.endTime || 180)
              : 180;
          const durSec = Math.max(30, Math.round(lastEnd));
          return {
            id: l.id,
            slug: l.id,
            title: l.title,
            description: `Video YouTube tự nhập (${l.category || "YouTube"})`,
            sourceType: "YOUTUBE",
            externalId: ytId,
            thumbnailUrl: l.imageUrl || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
            durationSeconds: durSec,
            durationFormatted: formatDurationSeconds(durSec),
            cefrLevel: l.level || "B1",
            supportedTypes: "BOTH",
            accent: l.accent || "en-US",
            wpmSpeed: 130,
            viewCount: 0,
            studyCount: 0,
            isCommunityCurated: true,
            hasFullData: transcriptArr.length > 0,
            segmentCount: transcriptArr.length,
            totalSentences: transcriptArr.length,
            category: {
              id: "custom-youtube",
              slug: "custom-youtube",
              name: l.category || "Video Tự Nhập",
            },
            playlist: null,
            createdAt: l.createdAt.toISOString(),
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      return NextResponse.json({
        success: true,
        lessons: customLessons,
        total: totalCustom,
        pagination: {
          total: totalCustom,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(totalCustom / limit)),
        },
      });
    }

    // 1. Build database-level WHERE conditions FIRST (category, tab, level, search)
    const andConditions: Prisma.VideoLessonWhereInput[] = [];

    if (category && category !== "all") {
      if (category === "has-data" || category === "full-data") {
        andConditions.push({ segments: { some: {} } });
      } else {
        andConditions.push({
          OR: [{ categoryId: category }, { category: { slug: category } }],
        });
      }
    }

    if (playlist) {
      andConditions.push({
        playlist: { OR: [{ id: playlist }, { slug: playlist }] },
      });
    }

    if (tab === "dictation") {
      andConditions.push({ supportedTypes: { in: ["DICTATION", "BOTH"] } });
    } else if (tab === "shadowing") {
      andConditions.push({ supportedTypes: { in: ["SHADOWING", "BOTH"] } });
    }

    if (rawLevel && rawLevel !== "Tất cả" && rawLevel.toUpperCase() !== "ALL") {
      andConditions.push({ cefrLevel: rawLevel.toUpperCase() });
    }

    if (search) {
      andConditions.push({
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { category: { name: { contains: search, mode: "insensitive" } } },
        ],
      });
    }

    const where: Prisma.VideoLessonWhereInput =
      andConditions.length > 0 ? { AND: andConditions } : {};
    const orderBy = resolveDbOrderBy(sort);

    // 2. Resolve optional authenticated viewer + check server cache
    let userId: string | null = null;
    try {
      const rawUid = await getAuthenticatedUserId(req);
      userId = isAuthenticatedUserId(rawUid) ? rawUid : null;
    } catch {
      userId = null;
    }

    const cacheControlHeader = userId
      ? "private, no-cache, no-store, must-revalidate"
      : "public, s-maxage=60, stale-while-revalidate=120";
    const videoCacheKey = `video_catalog_lessons_v2:${tab}:${category || "all"}:${playlist || ""}:${rawLevel || "ALL"}:${search || ""}:${sort}:${page}:${limit}:${userId || "guest"}`;
    const cachedVideoPage = memoryCache.get<{ lessons: any[]; total: number }>(videoCacheKey);
    if (cachedVideoPage) {
      const hasMore =
        cachedVideoPage.lessons.length > 0 &&
        skip + cachedVideoPage.lessons.length < cachedVideoPage.total;
      return NextResponse.json(
        {
          success: true,
          lessons: cachedVideoPage.lessons,
          total: cachedVideoPage.total,
          hasMore,
          pagination: {
            total: cachedVideoPage.total,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(cachedVideoPage.total / limit)),
            hasMore,
          },
        },
        { headers: { "Cache-Control": cacheControlHeader, "X-Cache": "HIT" } }
      );
    }

    // 3. Count matching DB records & fetch paginated slice (`take: limit`, default 8)
    const [total, dbLessons] = await Promise.all([
      prisma.videoLesson.count({ where }),
      prisma.videoLesson.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          category: {
            select: { id: true, slug: true, name: true, orderIndex: true },
          },
          playlist: {
            select: { id: true, slug: true, title: true, channelName: true },
          },
          _count: {
            select: { segments: true },
          },
        },
      }),
    ]);

    const progressByLessonId = new Map<
      string,
      {
        lessonId: string;
        status?: string | null;
        completedSentences?: unknown;
        inlineAiScores?: unknown;
      }
    >();
    const progressDelegate = (prisma as unknown as {
      listeningProgress?: {
        findMany?: (args: {
          where: { userId: string; lessonId: { in: string[] } };
          select: {
            lessonId: true;
            status?: true;
            completedSentences?: true;
            inlineAiScores?: true;
          };
        }) => Promise<
          Array<{
            lessonId: string;
            status?: string | null;
            completedSentences?: unknown;
            inlineAiScores?: unknown;
          }>
        >;
      };
    }).listeningProgress;

    if (userId && dbLessons.length > 0 && typeof progressDelegate?.findMany === "function") {
      try {
        const progressRows = await progressDelegate.findMany({
          where: {
            userId,
            lessonId: { in: dbLessons.map((l) => l.id) },
          },
          select: {
            lessonId: true,
            status: true,
            completedSentences: true,
            inlineAiScores: true,
          },
        });
        for (const row of progressRows) {
          if (row?.lessonId) {
            progressByLessonId.set(row.lessonId, row);
          }
        }
      } catch {
        // Non-fatal: progress status remains NOT_STARTED if lookup fails
      }
    }

    const lessons = dbLessons.map((l) => {
      const prog = progressByLessonId.get(l.id);
      const dual = evaluateDualModeLessonProgress(prog, l._count.segments);
      const modeStatus =
        tab === "shadowing"
          ? dual.shadowingStatus
          : dual.dictationStatus;
      const modeCompletedCount =
        tab === "shadowing"
          ? dual.shadowingCompleted
          : dual.dictationCompleted;

      return {
        id: l.id,
        slug: l.slug,
        title: l.title,
        description: l.description,
        sourceType: l.sourceType,
        externalId: l.externalId,
        thumbnailUrl: l.thumbnailUrl,
        durationSeconds: l.durationSeconds,
        durationFormatted: l.durationFormatted,
        cefrLevel: l.cefrLevel,
        supportedTypes: l.supportedTypes,
        accent: l.accent,
        wpmSpeed: l.wpmSpeed,
        viewCount: l.viewCount,
        studyCount: l.studyCount,
        isCommunityCurated: l.isCommunityCurated,
        hasFullData: l._count.segments > 0,
        segmentCount: l._count.segments,
        totalSentences: l._count.segments,
        userStatus: modeStatus,
        dictationStatus: dual.dictationStatus,
        shadowingStatus: dual.shadowingStatus,
        completedSentencesCount: modeCompletedCount,
        category: l.category
          ? {
              id: l.category.id,
              slug: l.category.slug,
              name: l.category.name,
              orderIndex: l.category.orderIndex,
            }
          : null,
        playlist: l.playlist
          ? {
              id: l.playlist.id,
              slug: l.playlist.slug,
              title: l.playlist.title,
              channelName: l.playlist.channelName,
            }
          : null,
        createdAt: l.createdAt.toISOString(),
      };
    });

    memoryCache.set(videoCacheKey, { lessons, total }, 60);
    const hasMore = lessons.length > 0 && skip + lessons.length < total;

    return NextResponse.json(
      {
        success: true,
        lessons,
        total,
        hasMore,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
          hasMore,
        },
      },
      { headers: { "Cache-Control": cacheControlHeader, "X-Cache": "MISS" } }
    );
  } catch (error: unknown) {
    // Graceful degraded fallback ONLY when DB server itself cannot be reached
    if (isDatabaseUnavailableError(error)) {
      console.warn("[API video-catalog/lessons] DB unavailable, using curated fallback:", error);
      const fallback = buildFilteredCuratedFallback({
        category,
        tab,
        level: rawLevel,
        search,
        sort,
        skip,
        limit,
      });
      const hasMore = skip + fallback.lessons.length < fallback.total;
      return NextResponse.json({
        success: true,
        lessons: fallback.lessons,
        total: fallback.total,
        hasMore,
        fallback: true,
        pagination: {
          total: fallback.total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(fallback.total / limit)),
          hasMore,
        },
      });
    }

    console.error("[API video-catalog/lessons] Query error:", error);
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Chưa tải được danh sách video."),
      },
      { status: 500 }
    );
  }
}
