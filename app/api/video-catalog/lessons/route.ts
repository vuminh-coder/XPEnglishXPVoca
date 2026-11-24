import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { getCuratedLessonsForMode } from "@/features/listening/data/curatedVideoCatalog";
import { extractYouTubeVideoId, formatDurationSeconds } from "@/features/listening/utils/videoUrlHelper";

const VALID_YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

function supportsMode(supportedTypes: string | undefined, mode: string): boolean {
  if (!mode || mode === "all") return true;
  const normalized = (supportedTypes || "BOTH").toUpperCase();
  if (normalized === "BOTH") return true;
  return normalized === mode.toUpperCase();
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const playlist = searchParams.get("playlist");
  const level = searchParams.get("level");
  const search = searchParams.get("search");
  const sort = searchParams.get("sort") || "newest";
  const rawMode = (searchParams.get("mode") || "all").toLowerCase();
  const mode: "all" | "dictation" | "shadowing" =
    rawMode === "dictation" || rawMode === "shadowing" ? rawMode : "all";

  const parsedPage = parseInt(searchParams.get("page") || "1", 10);
  const page = Math.max(1, Number.isFinite(parsedPage) ? parsedPage : 1);
  const parsedLimit = parseInt(searchParams.get("limit") || "150", 10);
  const limit = Math.min(300, Math.max(1, Number.isFinite(parsedLimit) ? parsedLimit : 150));
  const skip = (page - 1) * limit;

  try {
    // 1. Curated verified video catalog for requested mode
    let filteredCurated = [...getCuratedLessonsForMode(mode)];

    if (category && category !== "all") {
      if (category === "has-data" || category === "full-data") {
        filteredCurated = filteredCurated.filter(
          (l) => Array.isArray(l.segments) && l.segments.length > 0
        );
      } else {
        filteredCurated = filteredCurated.filter(
          (l) => l.categoryId === category || l.categorySlug === category
        );
      }
    }

    if (level && level !== "Tất cả") {
      filteredCurated = filteredCurated.filter(
        (l) => l.cefrLevel.toUpperCase() === level.toUpperCase()
      );
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      filteredCurated = filteredCurated.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.categoryName.toLowerCase().includes(q)
      );
    }

    const formattedCurated = filteredCurated.map((l) => ({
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

    // 2. Fetch synced & community-curated videos from Neon DB
    const where: any = {};
    const andConditions: any[] = [];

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

    if (level && ["A1", "A2", "B1", "B2", "C1", "C2"].includes(level.toUpperCase())) {
      andConditions.push({ cefrLevel: level.toUpperCase() });
    }

    if (search && search.trim()) {
      const q = search.trim();
      andConditions.push({
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ],
      });
    }

    if (andConditions.length > 0) {
      where.AND = andConditions;
    }

    let dbLessons: any[] = [];
    let customListeningVideoLessons: any[] = [];

    try {
      const includeCustomListening =
        !category ||
        category === "all" ||
        category === "has-data" ||
        category === "full-data" ||
        category === "custom-youtube";

      const listeningWhere: any = {
        AND: [
          {
            OR: [{ id: { startsWith: "yt_" } }, { id: { startsWith: "video_" } }],
          },
        ],
      };
      if (level && ["A1", "A2", "B1", "B2", "C1", "C2"].includes(level.toUpperCase())) {
        listeningWhere.AND.push({ level: level.toUpperCase() });
      }
      if (search && search.trim()) {
        const q = search.trim();
        listeningWhere.AND.push({
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { category: { contains: q, mode: "insensitive" } },
          ],
        });
      }

      const dbTake = Math.min(300, Math.max(limit, skip + limit));

      const [vLessons, lVideoLessons] = await Promise.all([
        prisma.videoLesson.findMany({
          where,
          take: dbTake,
          orderBy: { createdAt: "desc" },
          include: {
            category: {
              select: { id: true, slug: true, name: true, icon: true },
            },
            playlist: {
              select: { id: true, slug: true, title: true, channelName: true },
            },
            _count: {
              select: { segments: true },
            },
          },
        }),
        includeCustomListening && !playlist
          ? prisma.listeningLesson.findMany({
              where: listeningWhere,
              take: dbTake,
              orderBy: { createdAt: "desc" },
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
            })
          : Promise.resolve([]),
      ]);

      dbLessons = vLessons;
      customListeningVideoLessons = lVideoLessons;
    } catch (dbErr) {
      console.warn("[API video-catalog/lessons] DB query error, using curated catalog:", dbErr);
    }

    const formattedDb = dbLessons
      .filter((l) => VALID_YT_ID_RE.test(l.externalId || "") && supportsMode(l.supportedTypes, mode))
      .map((l) => ({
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
        category: l.category
          ? { id: l.category.id, slug: l.category.slug, name: l.category.name }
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
      }));

    const formattedCustomListening = customListeningVideoLessons
      .map((l) => {
        const ytId = extractYouTubeVideoId(l.audioUrl || "");
        if (!ytId || !VALID_YT_ID_RE.test(ytId)) return null;
        const transcriptArr = Array.isArray(l.transcript) ? l.transcript : [];
        const lastEnd =
          transcriptArr.length > 0
            ? Number(transcriptArr[transcriptArr.length - 1]?.endTime || 180)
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
      .filter((item): item is NonNullable<typeof item> => {
        if (!item) return false;
        if (category === "has-data" || category === "full-data") {
          return item.hasFullData;
        }
        return true;
      });

    // 3. Curated baseline + Community/DB items + User-imported YouTube (strictly deduplicated)
    const seenIds = new Set<string>();
    const combinedLessons: any[] = [];
    for (const candidate of [...formattedCurated, ...formattedDb, ...formattedCustomListening]) {
      const key = candidate.externalId || candidate.id;
      if (seenIds.has(candidate.id) || (key && seenIds.has(key))) continue;
      seenIds.add(candidate.id);
      if (key) seenIds.add(key);
      combinedLessons.push(candidate);
    }

    // 4. Sort cleanly
    if (sort === "views" || sort === "popular") {
      combinedLessons.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    } else if (sort === "duration_asc") {
      combinedLessons.sort((a, b) => a.durationSeconds - b.durationSeconds);
    } else if (sort === "duration_desc") {
      combinedLessons.sort((a, b) => b.durationSeconds - a.durationSeconds);
    }

    const total = combinedLessons.length;
    const paginated = combinedLessons.slice(skip, skip + limit);

    return NextResponse.json({
      success: true,
      lessons: paginated,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("[API video-catalog/lessons] Error:", error);
    const fallbackCurated = getCuratedLessonsForMode(mode);
    return NextResponse.json({
      success: true,
      lessons: fallbackCurated.map((l) => ({
        ...l,
        hasFullData: Array.isArray(l.segments) && l.segments.length > 0,
        segmentCount: l.segments.length,
        totalSentences: l.segments.length,
        category: { id: l.categoryId, slug: l.categorySlug, name: l.categoryName },
      })),
      pagination: {
        total: fallbackCurated.length,
        page: 1,
        limit: 48,
        totalPages: 1,
      },
    });
  }
}
