import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import { isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import {
  VOCAB_CATEGORY_META,
  VOCAB_CATEGORY_ORDER,
  getDefaultVocabCategoriesForLevel,
  getStaticVocabToThemeLookup,
  mergeDbAndCuratedVocabularyThemes,
  type VocabCategorySlug,
  type VocabCategorySummary,
} from "@/features/vocabulary/data/vocabularyCatalogTaxonomy";
import { buildVocabCategoriesCacheKey } from "@/features/vocabulary/utils/vocabServerCache";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawLevel = (searchParams.get("level") || "all").trim().toLowerCase();
    const level: "all" | "basic" | "advanced" | "started" =
      rawLevel === "basic" || rawLevel === "advanced" || rawLevel === "started"
        ? rawLevel
        : "all";
    const tab = (searchParams.get("tab") || "vocab").trim().toLowerCase();

    const rawUserId = await getAuthenticatedUserId(request).catch(() => null);
    const authUserId = isAuthenticatedUserId(rawUserId) ? rawUserId!.trim() : null;

    const cacheKey = buildVocabCategoriesCacheKey(authUserId, level, tab);
    const cached = memoryCache.get<{
      categories: VocabCategorySummary[];
      totalThemes: number;
      startedThemesCount: number;
    }>(cacheKey);
    if (cached) {
      return NextResponse.json(
        {
          success: true,
          ...cached,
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
        console.error("[API vocabulary/categories] Query error:", err);
        return NextResponse.json(
          { success: false, error: safeApiErrorMessage(err) },
          { status: 500, headers: { "Cache-Control": "no-store" } }
        );
      }
      isFallback = true;
      console.warn("[API vocabulary/categories] DB unavailable, using curated categories:", err);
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
        // Non-fatal: continue with 0 learned counts if progress query fails transiently
      }
    }

    const allMerged = mergeDbAndCuratedVocabularyThemes(dbRows, learnedByTheme);
    const totalThemes = allMerged.length;
    const startedThemesCount = authUserId
      ? allMerged.filter((t) => (t.learnedCount || 0) > 0).length
      : 0;

    if (isFallback && allMerged.length === 0) {
      const defaults = getDefaultVocabCategoriesForLevel(level);
      return NextResponse.json(
        {
          success: true,
          categories: defaults,
          totalThemes: defaults.reduce((sum, c) => sum + c.themesCount, 0),
          startedThemesCount: 0,
          source: "curated_fallback",
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const counts: Record<VocabCategorySlug, number> = {
      "basic-daily": 0,
      "general-advanced": 0,
      "academic-ielts": 0,
      "business-toeic": 0,
      "specialized-mastery": 0,
    };

    for (const item of allMerged) {
      if (level === "basic" && item.tier !== "basic") continue;
      if (level === "advanced" && item.tier !== "advanced") continue;
      if (level === "started" && (item.learnedCount || 0) <= 0) continue;
      counts[item.categorySlug] = (counts[item.categorySlug] || 0) + 1;
    }

    const categories: VocabCategorySummary[] = VOCAB_CATEGORY_ORDER.filter((slug) => {
      if (level === "basic") return slug === "basic-daily";
      if (level === "advanced") return slug !== "basic-daily";
      return true;
    }).map((slug) => ({
      slug,
      ...VOCAB_CATEGORY_META[slug],
      themesCount: counts[slug] || 0,
    }));

    const payload = {
      categories,
      totalThemes,
      startedThemesCount,
    };

    if (!isFallback) {
      memoryCache.set(cacheKey, payload, 30);
    }

    return NextResponse.json(
      {
        success: true,
        ...payload,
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
    console.error("[API vocabulary/categories] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: safeApiErrorMessage(error) },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
