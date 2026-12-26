import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import { isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { matchThemeSearch } from "@/features/vocabulary/utils/vietnameseSearchUtils";
import {
  getStaticVocabToThemeLookup,
  mergeDbAndCuratedVocabularyThemes,
  normalizeVocabCategorySlug,
  type VocabThemeCatalogItem,
} from "@/features/vocabulary/data/vocabularyCatalogTaxonomy";
import { buildVocabThemesCacheKey } from "@/features/vocabulary/utils/vocabServerCache";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = normalizeVocabCategorySlug(searchParams.get("category"));
    const rawLevel = (searchParams.get("level") || "all").trim().toLowerCase();
    const level: "all" | "basic" | "advanced" | "started" =
      rawLevel === "basic" || rawLevel === "advanced" || rawLevel === "started"
        ? rawLevel
        : "all";
    const tab = (searchParams.get("tab") || "vocab").trim().toLowerCase();
    const search = (searchParams.get("search") || "").trim();
    const sort = (searchParams.get("sort") || "order").trim().toLowerCase();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const rawLimit = parseInt(searchParams.get("limit") || "8", 10);
    const limit = Math.min(250, Math.max(1, Number.isFinite(rawLimit) ? rawLimit : 8));
    const skip = (page - 1) * limit;

    const rawUserId = await getAuthenticatedUserId(request).catch(() => null);
    const authUserId = isAuthenticatedUserId(rawUserId) ? rawUserId!.trim() : null;

    const cacheKey = buildVocabThemesCacheKey({
      userId: authUserId,
      category,
      level,
      tab,
      search: search.toLowerCase(),
      sort,
      page,
      limit,
    });

    const cached = memoryCache.get<{
      themes: VocabThemeCatalogItem[];
      total: number;
    }>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          success: true,
          data: cached.themes,
          themes: cached.themes,
          total: cached.total,
          pagination: {
            total: cached.total,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(cached.total / limit)),
          },
          source: "cache",
        },
        {
          headers: {
            "Cache-Control": authUserId
              ? "private, no-store"
              : "public, s-maxage=30, stale-while-revalidate=60",
          },
        }
      );
    }

    let dbRows: Array<{
      id: string;
      name: string;
      nameVn: string;
      icon: string | null;
      orderIndex: number;
      _count?: { vocabularies?: number };
    }> = [];
    let isFallback = false;

    try {
      if (typeof prisma?.vocabularyTheme?.findMany === "function") {
        dbRows = await prisma.vocabularyTheme.findMany({
          orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
          select: {
            id: true,
            name: true,
            nameVn: true,
            icon: true,
            orderIndex: true,
            _count: { select: { vocabularies: true } },
          },
        });
      }
    } catch (err) {
      if (!isDatabaseUnavailableError(err)) {
        console.error("[API vocabulary/themes] Query error:", err);
        return NextResponse.json(
          { success: false, error: safeApiErrorMessage(err) },
          { status: 500, headers: { "Cache-Control": "no-store" } }
        );
      }
      isFallback = true;
      console.warn("[API vocabulary/themes] DB unavailable, using curated fallback:", err);
    }

    const learnedByTheme: Record<string, number> = {};
    if (authUserId && !isFallback && typeof prisma?.userVocabulary?.findMany === "function") {
      try {
        const progressRows = await prisma.userVocabulary.findMany({
          where: { userId: authUserId, proficiency: { gt: 0 } },
          select: {
            vocabId: true,
            vocabulary: { select: { themeId: true } },
          },
        });
        const vocabToTheme = getStaticVocabToThemeLookup();
        for (const row of progressRows) {
          const tid = row.vocabulary?.themeId || (row.vocabId ? vocabToTheme.get(row.vocabId) : undefined);
          if (tid) {
            learnedByTheme[tid] = (learnedByTheme[tid] || 0) + 1;
          }
        }
      } catch {
        // Non-fatal fallback
      }
    }

    let items = mergeDbAndCuratedVocabularyThemes(dbRows, learnedByTheme);

    if (category === "started" || level === "started") {
      items = authUserId ? items.filter((item) => (item.learnedCount || 0) > 0) : [];
    } else if (category !== "all") {
      items = items.filter((item) => item.categorySlug === category);
    }

    if (level === "basic") {
      items = items.filter((item) => item.tier === "basic");
    } else if (level === "advanced") {
      items = items.filter((item) => item.tier === "advanced");
    }

    if (search) {
      items = items.filter((item) => matchThemeSearch(item, search));
    }

    if (sort === "words") {
      items = [...items].sort((a, b) => b.totalVocabs - a.totalVocabs || a.orderIndex - b.orderIndex);
    } else if (sort === "name") {
      items = [...items].sort((a, b) => a.name.localeCompare(b.name, "vi"));
    } else {
      items = [...items].sort((a, b) => a.orderIndex - b.orderIndex);
    }

    const total = items.length;
    const pagedThemes = items.slice(skip, skip + limit);

    if (!isFallback) {
      memoryCache.set(cacheKey, { themes: pagedThemes, total }, 30);
    }

    return NextResponse.json(
      {
        success: true,
        data: pagedThemes,
        themes: pagedThemes,
        total,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
        source: isFallback ? "curated_fallback" : dbRows.length > 0 ? "db_merged" : "curated",
      },
      {
        headers: {
          "Cache-Control": isFallback
            ? "no-store"
            : authUserId
            ? "private, no-store"
            : "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (error) {
    console.error("[API vocabulary/themes] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: safeApiErrorMessage(error) },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
