import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { isVideoLessonIdentifier } from "@/features/listening/utils/lessonMedia";
import {
  AUDIO_TOPIC_META,
  AudioSectionSlug,
  buildAudioModeIsolationAndConditions,
  getAudioTopicOrderForMode,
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

function createEmptyCounts(): Record<AudioSectionSlug, number> {
  return {
    "daily-life": 0,
    "travel-culture": 0,
    "business-career": 0,
    "tech-academic": 0,
    toeic: 0,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawMode = (searchParams.get("mode") || searchParams.get("tab") || "dictation").toLowerCase();
  const practiceMode: "dictation" | "shadowing" =
    rawMode === "shadowing" ? "shadowing" : "dictation";

  try {
    const rawUserId = await getAuthenticatedUserId(request);
    const userId = isAuthenticatedUserId(rawUserId) ? rawUserId : null;
    const cacheKey = `listening_topics_counts_v1:${userId || "guest"}`;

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

    const rows = await prisma.listeningLesson.findMany({
      where: { AND: buildAudioModeIsolationAndConditions() },
      select: {
        id: true,
        title: true,
        category: true,
        progresses: userId
          ? {
              where: { userId, status: "COMPLETED" },
              take: 1,
              select: { id: true },
            }
          : false,
      },
    });

    const counts = createEmptyCounts();
    let completedCount = 0;
    for (const row of rows) {
      const slug = resolveAudioTopicSlug({ category: row.category, title: row.title });
      counts[slug] += 1;
      if (Array.isArray((row as { progresses?: unknown[] }).progresses) && (row as { progresses?: unknown[] }).progresses!.length > 0) {
        completedCount += 1;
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
      const counts = createEmptyCounts();
      const audioMocks = MOCK_LESSONS_DATA.filter((l) => !isVideoLessonIdentifier(l.id, l));
      for (const m of audioMocks) {
        const slug = resolveAudioTopicSlug({ category: m.category, title: m.title });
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
