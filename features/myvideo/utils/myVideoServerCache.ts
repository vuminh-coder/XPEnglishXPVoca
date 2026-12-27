import { memoryCache } from "@/infrastructure/cache/memoryCache";
import {
  MYVIDEO_DEFAULT_LIBRARY_LIMIT,
  normalizeMyVideoCategory,
  normalizeMyVideoFilter,
  type MyVideoFilterType,
} from "../data/myVideoTaxonomy";

export function getMyVideoLibraryCacheKey(userId: string): string {
  return `myvideo_library:${userId}`;
}

export function getMyVideoWorkspaceCacheKey(
  userId: string,
  videoId?: string | null
): string {
  const vidScope = (videoId || "").trim() || "latest";
  return `myvideo_workspace_v1:${userId}:${vidScope}`;
}

export function getMyVideoCardsCacheKey(
  userId: string,
  params: {
    category?: string;
    filter?: MyVideoFilterType | string;
    search?: string;
    page?: number;
    limit?: number;
  }
): string {
  const normCategory = normalizeMyVideoCategory(params.category);
  const normFilter = normalizeMyVideoFilter(params.filter);
  const normSearch = (params.search || "").trim().toLowerCase();
  const normPage = params.page && params.page > 0 ? params.page : 1;
  const normLimit =
    params.limit && params.limit > 0 ? params.limit : MYVIDEO_DEFAULT_LIBRARY_LIMIT;
  return `myvideo_cards_v1:${userId}:cat=${normCategory}:f=${normFilter}:q=${normSearch}:p=${normPage}:l=${normLimit}`;
}

export function invalidateMyVideoServerCaches(userId: string): void {
  const cacheApi = memoryCache as unknown as {
    del?: (k: string) => void;
    delete?: (k: string) => void;
    invalidatePattern?: (p: string | RegExp) => void;
  };
  const legacyKey = getMyVideoLibraryCacheKey(userId);
  if (typeof cacheApi.delete === "function") {
    cacheApi.delete(legacyKey);
  } else {
    cacheApi.del?.(legacyKey);
  }

  if (typeof cacheApi.invalidatePattern === "function") {
    cacheApi.invalidatePattern(`myvideo_workspace_v1:${userId}:`);
    cacheApi.invalidatePattern(`myvideo_cards_v1:${userId}:`);
  }
}
