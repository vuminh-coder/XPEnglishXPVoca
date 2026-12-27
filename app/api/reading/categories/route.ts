import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import {
  ReadingCategorySummary,
  aggregateReadingProgressMap,
  buildReadingCategorySummaries,
  buildReadingPassageCards,
  getDefaultReadingCategories,
  isTransientReadingDbError,
} from "@/features/reading/data/readingCatalogTaxonomy";
import { buildReadingCategoriesCacheKey } from "@/features/reading/utils/readingServerCache";
import { READING_PASSAGES_DATA } from "@/features/reading/data/readingMockData";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const rawUserId = await getAuthenticatedUserId(request).catch(() => null);
  const authUserId = isAuthenticatedUserId(rawUserId) ? rawUserId!.trim() : null;
  const cacheKey = buildReadingCategoriesCacheKey({ userId: authUserId });

  const cached = memoryCache.get<{
    categories: ReadingCategorySummary[];
    totalPassages: number;
    completedPassageIds: string[];
    completedCount: number;
    averageScore: number;
  }>(cacheKey);
  if (cached) {
    return NextResponse.json(
      {
        success: true,
        userId: authUserId,
        isGuest: !authUserId,
        ...cached,
      },
      { status: 200, headers: { "X-Cache": "HIT" } }
    );
  }

  try {
    const dbProgress = authUserId && (prisma as any).readingProgress?.findMany
      ? await (prisma as any).readingProgress.findMany({
          where: { userId: authUserId },
          orderBy: { completedAt: "desc" },
          take: 500,
          select: {
            passageId: true,
            bestScore: true,
            xpClaimed: true,
          },
        })
      : [];

    const progressMap = aggregateReadingProgressMap(
      Array.isArray(dbProgress) ? dbProgress : []
    );
    const cards = buildReadingPassageCards(progressMap);
    const categories = buildReadingCategorySummaries(cards);
    const completedCards = cards.filter((c) => Boolean(c.completed));
    const completedPassageIds = completedCards.map((c) => c.id);
    const scoredValues = Object.values(progressMap).map((v) => v.bestScore);
    const averageScore =
      scoredValues.length > 0
        ? Math.round(scoredValues.reduce((acc, s) => acc + s, 0) / scoredValues.length)
        : 0;

    const payload = {
      categories,
      totalPassages: cards.length,
      completedPassageIds,
      completedCount: completedCards.length,
      averageScore,
    };

    memoryCache.set(cacheKey, payload, 30);

    return NextResponse.json(
      {
        success: true,
        userId: authUserId,
        isGuest: !authUserId,
        ...payload,
      },
      { status: 200 }
    );
  } catch (error) {
    if (isTransientReadingDbError(error)) {
      const categories = getDefaultReadingCategories();
      return NextResponse.json(
        {
          success: true,
          fallback: true,
          userId: authUserId,
          isGuest: !authUserId,
          categories,
          totalPassages: READING_PASSAGES_DATA.length,
          completedPassageIds: [],
          completedCount: 0,
          averageScore: 0,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể tải danh mục bài đọc lúc này."),
      },
      { status: 500 }
    );
  }
}
