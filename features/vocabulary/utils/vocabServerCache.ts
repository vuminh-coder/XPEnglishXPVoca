import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { prisma } from "@/infrastructure/database/prisma";
import {
  isDatabaseUnavailableError,
  withDbTimeout,
} from "@/infrastructure/database/dbErrors";
import { getStaticVocabToThemeLookup } from "@/features/vocabulary/utils/staticVocabLookup";
import type { DbVocabularyThemeRow } from "@/features/vocabulary/data/vocabularyCatalogTaxonomy";

export interface VocabBaseDbSnapshot {
  dbRows: DbVocabularyThemeRow[];
  learnedByTheme: Record<string, number>;
  isFallback: boolean;
}

const inFlightBaseSnapshots = new Map<string, Promise<VocabBaseDbSnapshot>>();

export function buildVocabBaseSnapshotCacheKey(userId: string | null): string {
  const scope = userId ? `user:${userId}` : "guest";
  return `vocab_base_snapshot_v1:${scope}`;
}

export function buildVocabCategoriesCacheKey(userId: string | null, level: string, tab: string): string {
  const scope = userId ? `user:${userId}` : "guest";
  return `vocab_categories_v1:${scope}:${level}:${tab}`;
}

export function buildVocabThemesCacheKey(params: {
  userId: string | null;
  category: string;
  level: string;
  tab: string;
  search: string;
  sort: string;
  page: number;
  limit: number;
}): string {
  const scope = params.userId ? `user:${params.userId}` : "guest";
  return `vocab_themes_v1:${scope}:cat=${params.category}:lvl=${params.level}:tab=${params.tab}:q=${params.search}:s=${params.sort}:p=${params.page}:l=${params.limit}`;
}

/**
 * Loads DB theme rows + per-user learned progress with 30s memoryCache and in-flight coalescing
 * so 11 parallel top-down category requests issue at most 1 Prisma query burst.
 */
export async function loadVocabularyBaseDbSnapshot(
  authUserId: string | null
): Promise<VocabBaseDbSnapshot> {
  const cacheKey = buildVocabBaseSnapshotCacheKey(authUserId);
  const cached = memoryCache.get<VocabBaseDbSnapshot>(cacheKey);
  if (cached) {
    return cached;
  }

  const existingInFlight = inFlightBaseSnapshots.get(cacheKey);
  if (existingInFlight) {
    return existingInFlight;
  }

  const task = (async (): Promise<VocabBaseDbSnapshot> => {
    let dbRows: DbVocabularyThemeRow[] = [];
    let isFallback = false;

    try {
      if (typeof prisma?.vocabularyTheme?.findMany === "function") {
        dbRows = await withDbTimeout(
          prisma.vocabularyTheme.findMany({
            orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
            select: {
              id: true,
              name: true,
              nameVn: true,
              icon: true,
              orderIndex: true,
              _count: { select: { vocabularies: true } },
            },
          }),
          "vocabularyTheme.findMany",
          3500
        );
      }
    } catch (err) {
      if (!isDatabaseUnavailableError(err)) {
        throw err;
      }
      isFallback = true;
      console.warn("[VocabServerCache] DB unavailable, using curated fallback:", err);
    }

    const learnedByTheme: Record<string, number> = {};
    if (authUserId && !isFallback && typeof prisma?.userVocabulary?.findMany === "function") {
      try {
        const progressRows = await withDbTimeout(
          prisma.userVocabulary.findMany({
            where: { userId: authUserId, proficiency: { gt: 0 } },
            select: {
              vocabId: true,
              vocabulary: { select: { themeId: true } },
            },
          }),
          "userVocabulary.findMany",
          3000
        );
        let vocabToTheme: Map<string, string> | null = null;
        for (const row of progressRows) {
          let tid: string | undefined = row.vocabulary?.themeId ?? undefined;
          if (!tid && row.vocabId) {
            vocabToTheme ??= getStaticVocabToThemeLookup();
            tid = vocabToTheme.get(row.vocabId);
          }
          if (tid) {
            learnedByTheme[tid] = (learnedByTheme[tid] || 0) + 1;
          }
        }
      } catch {
        // Non-fatal: continue with 0 learned counts if progress query fails transiently
      }
    }

    const snapshot: VocabBaseDbSnapshot = { dbRows, learnedByTheme, isFallback };
    if (!isFallback) {
      memoryCache.set(cacheKey, snapshot, 30);
    }
    return snapshot;
  })().finally(() => {
    inFlightBaseSnapshots.delete(cacheKey);
  });

  inFlightBaseSnapshots.set(cacheKey, task);
  return task;
}

/**
 * Invalidates server-side vocabulary catalog & progress caches when user progress
 * or admin vocabulary entries change.
 */
export function invalidateVocabularyServerCaches(userId?: string | null): void {
  if (userId && userId.trim()) {
    const uid = userId.trim();
    memoryCache.invalidatePattern(`user_vocab:${uid}`);
    memoryCache.invalidatePattern(`vocab_base_snapshot_v1:user:${uid}`);
    memoryCache.invalidatePattern(`vocab_categories_v1:user:${uid}`);
    memoryCache.invalidatePattern(`vocab_themes_v1:user:${uid}`);
    return;
  }
  memoryCache.invalidatePattern("vocab_base_snapshot_v1");
  memoryCache.invalidatePattern("vocab_categories_v1");
  memoryCache.invalidatePattern("vocab_themes_v1");
}
