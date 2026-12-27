import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import {
  ReadingPassageCatalogCard,
  aggregateReadingProgressMap,
  buildReadingPassageCards,
  filterReadingCatalogPassages,
  isTransientReadingDbError,
  normalizeReadingCategorySlug,
  normalizeReadingFilterLevel,
} from "@/features/reading/data/readingCatalogTaxonomy";
import { buildReadingPassagesCacheKey } from "@/features/reading/utils/readingServerCache";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const rawUserId = await getAuthenticatedUserId(request).catch(() => null);
  const authUserId = isAuthenticatedUserId(rawUserId) ? rawUserId!.trim() : null;
  const { searchParams } = new URL(request.url);

  const rawCategory = searchParams.get("category") || "all";
  const rawLevel = searchParams.get("level") || "all";
  const search = (searchParams.get("search") || "").trim();
  const pageParam = Number(searchParams.get("page") || "1");
  const limitParam = Number(searchParams.get("limit") || "8");

  const category = normalizeReadingCategorySlug(rawCategory);
  const level = normalizeReadingFilterLevel(rawLevel);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;
  const limit =
    Number.isFinite(limitParam) && limitParam > 0
      ? Math.min(Math.floor(limitParam), 100)
      : 8;

  const cacheKey = buildReadingPassagesCacheKey({
    userId: authUserId,
    category,
    level,
    search,
    page,
    limit,
  });

  const cached = memoryCache.get<{
    category: string;
    level: string;
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
    passages: ReadingPassageCatalogCard[];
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
    const allCards = buildReadingPassageCards(progressMap);
    const filtered = filterReadingCatalogPassages(allCards, {
      category,
      level,
      search,
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const paged = filtered.slice(offset, offset + limit);

    const payload = {
      category,
      level,
      total,
      page,
      limit,
      totalPages,
      hasMore: offset + paged.length < total,
      passages: paged,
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
      const fallbackCards = buildReadingPassageCards();
      const filtered = filterReadingCatalogPassages(fallbackCards, {
        category,
        level,
        search,
      });
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const offset = (page - 1) * limit;
      const paged = filtered.slice(offset, offset + limit);

      return NextResponse.json(
        {
          success: true,
          fallback: true,
          userId: authUserId,
          isGuest: !authUserId,
          category,
          level,
          total,
          page,
          limit,
          totalPages,
          hasMore: offset + paged.length < total,
          passages: paged,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể tải danh sách bài đọc lúc này."),
      },
      { status: 500 }
    );
  }
}
