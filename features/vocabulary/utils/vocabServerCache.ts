import { memoryCache } from "@/infrastructure/cache/memoryCache";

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
 * Invalidates server-side vocabulary catalog & progress caches when user progress
 * or admin vocabulary entries change.
 */
export function invalidateVocabularyServerCaches(userId?: string | null): void {
  if (userId && userId.trim()) {
    const uid = userId.trim();
    memoryCache.invalidatePattern(`user_vocab:${uid}`);
    memoryCache.invalidatePattern(`vocab_categories_v1:user:${uid}`);
    memoryCache.invalidatePattern(`vocab_themes_v1:user:${uid}`);
    return;
  }
  memoryCache.invalidatePattern("vocab_categories_v1");
  memoryCache.invalidatePattern("vocab_themes_v1");
}
