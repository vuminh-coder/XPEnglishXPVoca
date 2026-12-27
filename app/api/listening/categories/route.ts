import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { isVideoLessonIdentifier } from "@/features/listening/utils/lessonMedia";
import { evaluateDualModeLessonProgress } from "@/features/listening/utils/listeningProgressHelper";
import {
  AUDIO_TOPIC_META,
  AudioSectionSlug,
  buildAudioLevelPrismaWhere,
  buildAudioModeIsolationAndConditions,
  createEmptyAudioTopicCounts,
  getAudioTopicOrderForMode,
  matchesAudioLevelFilter,
  resolveAudioTopicSlug,
  type AudioTopicSummary,
} from "@/features/listening/data/audioCatalogTaxonomy";

function buildOrderedTopicSummaries(
  counts: Record<AudioSectionSlug, number>,
  practiceMode: "dictation" | "shadowing"
): AudioTopicSummary[] {
  return getAudioTopicOrderForMode(practiceMode).map((slug, idx) => ({
    slug,
    name: AUDIO_TOPIC_META[slug].name,
    orderIndex: idx,
    lessonsCount: counts[slug] ?? 0,
  }));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawMode = (searchParams.get("mode") || searchParams.get("tab") || "dictation").toLowerCase();
  const practiceMode: "dictation" | "shadowing" =
    rawMode === "shadowing" ? "shadowing" : "dictation";
  const level = searchParams.get("level")?.trim() || null;
  const rawSearch = searchParams.get("search");
  const search = rawSearch ? rawSearch.trim().slice(0, 120) : null;

  try {
    const rawUserId = await getAuthenticatedUserId(request);
    const userId = isAuthenticatedUserId(rawUserId) ? rawUserId : null;
    const cacheKey = `listening_topics_counts_v2:${practiceMode}:${level || "ALL"}:${search || ""}:${userId || "guest"}`;

    const cached = memoryCache.get<{
      counts: Record<AudioSectionSlug, number>;
      totalLessons: number;
      completedCount: number;
    }>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          success: true,
          topics: buildOrderedTopicSummaries(cached.counts, practiceMode),
          totalLessons: cached.totalLessons,
          completedCount: cached.completedCount,
        },
        {
          headers: {
            "Cache-Control": userId
              ? "private, no-cache, no-store, must-revalidate"
              : "public, s-maxage=60, stale-while-revalidate=120",
            "X-Cache": "HIT",
          },
        }
      );
    }

    const andConditions: any[] = [...buildAudioModeIsolationAndConditions()];
    const levelWhere = buildAudioLevelPrismaWhere(level);
    if (levelWhere) {
      andConditions.push(levelWhere);
    }
    if (search) {
      andConditions.push({
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { category: { contains: search, mode: "insensitive" } },
          { level: { contains: search, mode: "insensitive" } },
        ],
      });
    }

    const rows = await prisma.listeningLesson.findMany({
      where: { AND: andConditions },
      select: {
        id: true,
        title: true,
        category: true,
        progresses: userId
          ? {
              where: { userId },
              take: 1,
              select: {
                id: true,
                status: true,
                completedSentences: true,
                inlineAiScores: true,
              },
            }
          : false,
      },
    });

    const curatedTotalById = new Map<string, number>();
    for (const m of MOCK_LESSONS_DATA) {
      if (m.transcript?.length) curatedTotalById.set(m.id, m.transcript.length);
    }

    const counts = createEmptyAudioTopicCounts();
    let completedCount = 0;
    for (const row of rows) {
      const slug = resolveAudioTopicSlug({
        id: row.id,
        category: row.category,
        title: row.title,
      });
      counts[slug] += 1;

      const progresses = (row as { progresses?: any[] }).progresses;
      if (Array.isArray(progresses) && progresses.length > 0) {
        const prog = progresses[0];
        if (
          prog?.status === undefined &&
          prog?.completedSentences === undefined &&
          prog?.inlineAiScores === undefined
        ) {
          completedCount += 1;
        } else {
          const summary = evaluateDualModeLessonProgress(
            prog,
            curatedTotalById.get(row.id) ?? 0
          );
          const isModeDone =
            practiceMode === "shadowing"
              ? summary.shadowingStatus === "COMPLETED"
              : summary.dictationStatus === "COMPLETED";
          if (isModeDone) {
            completedCount += 1;
          }
        }
      }
    }

    const payload = {
      counts,
      totalLessons: rows.length,
      completedCount,
    };

    memoryCache.set(cacheKey, payload, 60);

    return NextResponse.json(
      {
        success: true,
        topics: buildOrderedTopicSummaries(counts, practiceMode),
        totalLessons: rows.length,
        completedCount,
      },
      {
        headers: {
          "Cache-Control": userId
            ? "private, no-cache, no-store, must-revalidate"
            : "public, s-maxage=60, stale-while-revalidate=120",
          "X-Cache": "MISS",
        },
      }
    );
  } catch (error: unknown) {
    if (isDatabaseUnavailableError(error)) {
      console.warn("[API listening/categories] DB unavailable, using curated audio counts:", error);
      const counts = createEmptyAudioTopicCounts();
      let audioMocks = MOCK_LESSONS_DATA.filter((l) => !isVideoLessonIdentifier(l.id, l));
      if (level && level !== "Tất cả" && level !== "ALL") {
        audioMocks = audioMocks.filter((l) => matchesAudioLevelFilter(l.level, level));
      }
      if (search) {
        const q = search.toLowerCase();
        audioMocks = audioMocks.filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            String(l.category || "").toLowerCase().includes(q) ||
            String(l.level || "").toLowerCase().includes(q)
        );
      }
      for (const m of audioMocks) {
        const slug = resolveAudioTopicSlug({
          id: m.id,
          category: m.category,
          title: m.title,
        });
        counts[slug] += 1;
      }
      return NextResponse.json({
        success: true,
        topics: buildOrderedTopicSummaries(counts, practiceMode),
        totalLessons: audioMocks.length,
        completedCount: 0,
        fallback: true,
      });
    }

    console.error("[API listening/categories] Query error:", error);
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Chưa tải được danh mục chủ đề Audio."),
      },
      { status: 500 }
    );
  }
}
