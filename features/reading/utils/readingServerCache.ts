import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";

export function buildReadingCategoriesCacheKey(options: {
  userId?: string | null;
}): string {
  const userScope = isAuthenticatedUserId(options.userId)
    ? options.userId!.trim()
    : "guest";
  return `reading_categories_v1:${userScope}`;
}

export function buildReadingPassagesCacheKey(options: {
  userId?: string | null;
  category: string;
  level: string;
  search: string;
  page: number;
  limit: number;
}): string {
  const userScope = isAuthenticatedUserId(options.userId)
    ? options.userId!.trim()
    : "guest";
  const searchKey = options.search.trim().toLowerCase();
  return `reading_passages_v1:${userScope}:${options.category}:${options.level}:${searchKey}:${options.page}:${options.limit}`;
}

export function invalidateReadingServerCaches(userId?: string | null): void {
  const cleanUid = isAuthenticatedUserId(userId) ? userId!.trim() : null;
  if (!cleanUid) {
    memoryCache.invalidatePattern("reading_");
    return;
  }
  memoryCache.delete(buildReadingCategoriesCacheKey({ userId: cleanUid }));
  memoryCache.invalidatePattern(`reading_passages_v1:${cleanUid}:`);
}
