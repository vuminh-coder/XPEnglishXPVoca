import { memoryCache } from "@/infrastructure/cache/memoryCache";

export function buildGrammarCategoriesCacheKey(params: {
  userId?: string | null;
}): string {
  const scope = params.userId?.trim() ? params.userId.trim() : "guest";
  return `grammar_catalog:categories:v1:${scope}`;
}

export function buildGrammarTopicsCacheKey(params: {
  userId?: string | null;
  category?: string;
  level?: string;
  search?: string;
  page?: number;
  limit?: number;
}): string {
  const scope = params.userId?.trim() ? params.userId.trim() : "guest";
  return [
    "grammar_catalog:list:v1",
    scope,
    params.category || "all",
    params.level || "all",
    (params.search || "").trim().toLowerCase(),
    params.page ?? 1,
    params.limit ?? 8,
  ].join(":");
}

export function invalidateGrammarServerCaches(userId?: string | null): void {
  if (userId?.trim()) {
    const scope = userId.trim();
    memoryCache.invalidatePattern(`grammar_catalog:categories:v1:${scope}`);
    memoryCache.invalidatePattern(`grammar_catalog:list:v1:${scope}:`);
    return;
  }
  memoryCache.invalidatePattern("grammar_catalog:");
}
