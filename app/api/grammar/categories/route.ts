import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import {
  GrammarCategorySummary,
  aggregateGrammarProgressMap,
  buildGrammarCategorySummaries,
  isTransientGrammarDbError,
  mergeDbAndCuratedGrammarTopics,
} from "@/features/grammar/data/grammarCatalogTaxonomy";
import { buildGrammarCategoriesCacheKey } from "@/features/grammar/utils/grammarServerCache";

export async function GET(request: Request) {
  const userId = await getAuthenticatedUserId(request).catch(() => null);
  const cacheKey = buildGrammarCategoriesCacheKey({ userId });

  const cached = memoryCache.get<{
    categories: GrammarCategorySummary[];
    totalTopics: number;
    completedCount: number;
    accuracy: number;
    progressList: Array<{ topicId: string; score: number }>;
  }>(cacheKey);
  if (cached) {
    return NextResponse.json(
      {
        success: true,
        ...cached,
      },
      { status: 200, headers: { "X-Cache": "HIT" } }
    );
  }

  try {
    const [dbTopics, dbProgress] = await Promise.all([
      prisma.grammarTopic.findMany({
        orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
        select: {
          id: true,
          name: true,
          nameVn: true,
          category: true,
          difficulty: true,
          orderIndex: true,
        },
      }),
      userId
        ? prisma.grammarProgress.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            take: 500,
            select: {
              topicId: true,
              score: true,
            },
          })
        : Promise.resolve([]),
    ]);

    const progressMap = aggregateGrammarProgressMap(dbProgress);
    const merged = mergeDbAndCuratedGrammarTopics(dbTopics, progressMap);
    const categories = buildGrammarCategorySummaries(merged);
    const completedTopics = merged.filter((t) => Boolean(t.completed));
    const scoredValues = Object.values(progressMap).map((p) => p.score);
    const accuracy =
      scoredValues.length > 0
        ? Math.round(scoredValues.reduce((s, n) => s + n, 0) / scoredValues.length)
        : 0;
    const progressList = Object.entries(progressMap).map(([topicId, v]) => ({
      topicId,
      score: v.score,
    }));

    const payload = {
      categories,
      totalTopics: merged.length,
      completedCount: completedTopics.length,
      accuracy,
      progressList,
    };

    memoryCache.set(cacheKey, payload, 30);

    return NextResponse.json(
      {
        success: true,
        ...payload,
      },
      { status: 200, headers: { "X-Cache": "MISS" } }
    );
  } catch (err) {
    if (isTransientGrammarDbError(err)) {
      console.warn("[API grammar/categories] DB unavailable, using curated fallback:", err);
      const fallbackMerged = mergeDbAndCuratedGrammarTopics([], {});
      const categories = buildGrammarCategorySummaries(fallbackMerged);
      return NextResponse.json(
        {
          success: true,
          fallback: true,
          categories,
          totalTopics: fallbackMerged.length,
          completedCount: 0,
          accuracy: 0,
          progressList: [],
        },
        { status: 200, headers: { "X-Cache": "FALLBACK" } }
      );
    }

    console.error("[API grammar/categories] Query error:", err);
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(err, "Không thể tải danh mục ngữ pháp lúc này."),
      },
      { status: 500 }
    );
  }
}
