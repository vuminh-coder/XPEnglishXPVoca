import type { memoryCache as memoryCacheType } from "@/infrastructure/cache/memoryCache";

export const LISTENING_LESSON_DETAIL_CACHE_PREFIX = "listening_lesson_detail_v7";

/**
 * Generates the unified detail cache key used across lesson detail retrieval
 * and progress/deletion cache invalidation.
 */
export function getListeningLessonDetailCacheKey(lessonId: string, userId?: string | null): string {
  return `${LISTENING_LESSON_DETAIL_CACHE_PREFIX}:${lessonId}:${userId || "guest"}`;
}

/**
 * Invalidates both versioned (`v7`) and legacy detail cache entries as well as
 * catalog listings for the specified lesson identifiers.
 */
export function invalidateListeningLessonCaches(
  cache: typeof memoryCacheType,
  lessonIds: string[],
  userId?: string | null
): void {
  const uniqueIds = Array.from(new Set(lessonIds.map((s) => String(s || "").trim()).filter(Boolean)));
  for (const id of uniqueIds) {
    if (userId) {
      cache.delete(getListeningLessonDetailCacheKey(id, userId));
      cache.delete(`listening_lesson_detail:${id}:${userId}`);
    }
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    cache.invalidatePattern(new RegExp(`^listening_lesson_detail(?:_v\\d+)?:${escaped}:`));
  }
  cache.invalidatePattern(/listening_lessons/);
  cache.invalidatePattern(/listening_topics_counts/);
  cache.invalidatePattern(/video_catalog_lessons/);
}
