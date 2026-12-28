import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { matchThemeSearch } from "@/features/vocabulary/utils/vietnameseSearchUtils";
import {
  mergeDbAndCuratedVocabularyThemes,
  normalizeVocabCategorySlug,
  type VocabThemeCatalogItem,
} from "@/features/vocabulary/data/vocabularyCatalogTaxonomy";
import {
  buildVocabThemesCacheKey,
  loadVocabularyBaseDbSnapshot,
} from "@/features/vocabulary/utils/vocabServerCache";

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
    const rawLimit = parseInt(searchParams.get("limit") || "15", 10);
    const limit = Math.min(250, Math.max(1, Number.isFinite(rawLimit) ? rawLimit : 15));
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
      const hasMore = skip + cached.themes.length < cached.total;
      return NextResponse.json(
        {
          success: true,
          data: cached.themes,
          themes: cached.themes,
          total: cached.total,
          hasMore,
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
              : "public, s-maxage=60, stale-while-revalidate=300",
          },
        }
      );
    }

    let snapshot;
    try {
      snapshot = await loadVocabularyBaseDbSnapshot(authUserId);
    } catch (err) {
      console.error("[API vocabulary/themes] Query error:", err);
      return NextResponse.json(
        { success: false, error: safeApiErrorMessage(err) },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { dbRows, learnedByTheme, isFallback } = snapshot;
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
    const hasMore = skip + pagedThemes.length < total;

    if (!isFallback) {
      memoryCache.set(cacheKey, { themes: pagedThemes, total }, 30);
    }

    return NextResponse.json(
      {
        success: true,
        data: pagedThemes,
        themes: pagedThemes,
        total,
        hasMore,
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
            : "public, s-maxage=60, stale-while-revalidate=300",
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
