import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import {
  GrammarTopicCatalogCard,
  aggregateGrammarProgressMap,
  filterGrammarCatalogTopics,
  isTransientGrammarDbError,
  mergeDbAndCuratedGrammarTopics,
  normalizeGrammarCategorySlug,
} from "@/features/grammar/data/grammarCatalogTaxonomy";
import { buildGrammarTopicsCacheKey } from "@/features/grammar/utils/grammarServerCache";

export async function GET(request: Request) {
  const userId = await getAuthenticatedUserId(request).catch(() => null);
  const { searchParams } = new URL(request.url);

  const rawCategory = searchParams.get("category") || "all";
  const rawLevel = searchParams.get("level") || "all";
  const search = (searchParams.get("search") || "").trim();
  const pageParam = Number(searchParams.get("page") || "1");
  const limitParam = Number(searchParams.get("limit") || "8");

  const category = normalizeGrammarCategorySlug(rawCategory);
  const level = normalizeGrammarCategorySlug(rawLevel);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;
  const limit =
    Number.isFinite(limitParam) && limitParam > 0
      ? Math.min(Math.floor(limitParam), 100)
      : 8;

  const cacheKey = buildGrammarTopicsCacheKey({
    userId,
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
    topics: GrammarTopicCatalogCard[];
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
    const filtered = filterGrammarCatalogTopics(merged, {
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
      topics: paged,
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
      console.warn("[API grammar/topics] DB unavailable, using curated fallback:", err);
      const fallbackMerged = mergeDbAndCuratedGrammarTopics([], {});
      const filtered = filterGrammarCatalogTopics(fallbackMerged, {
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
          category,
          level,
          total,
          page,
          limit,
          totalPages,
          hasMore: offset + paged.length < total,
          topics: paged,
        },
        { status: 200, headers: { "X-Cache": "FALLBACK" } }
      );
    }

    console.error("[API grammar/topics] Query error:", err);
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(err, "Không thể tải danh sách chuyên đề ngữ pháp."),
      },
      { status: 500 }
    );
  }
}
