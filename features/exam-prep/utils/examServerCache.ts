import { memoryCache } from "@/infrastructure/cache/memoryCache";

export function buildExamCategoriesCacheKey(params: {
  userId?: string | null;
}): string {
  const scope = params.userId?.trim() ? params.userId.trim() : "guest";
  return `exam_catalog:categories:v1:${scope}`;
}

export function buildExamPapersCacheKey(params: {
  category?: string;
  type?: string;
  skill?: string;
  difficulty?: number | null;
  search?: string;
  page?: number;
  limit?: number;
  userId?: string | null;
}): string {
  const scope = params.userId?.trim() ? params.userId.trim() : "guest";
  return [
    "exam_catalog:list:v1",
    scope,
    params.category || "all",
    params.type || "ALL",
    params.skill || "",
    params.difficulty ?? "",
    (params.search || "").trim().toLowerCase(),
    params.page ?? 1,
    params.limit ?? 20,
  ].join(":");
}

export function invalidateExamServerCaches(userId?: string | null): void {
  if (userId?.trim()) {
    const scope = userId.trim();
    memoryCache.invalidatePattern(`exam_catalog:categories:v1:${scope}`);
    memoryCache.invalidatePattern(`exam_catalog:list:v1:${scope}:`);
    return;
  }
  memoryCache.invalidatePattern("exam_catalog:");
}
