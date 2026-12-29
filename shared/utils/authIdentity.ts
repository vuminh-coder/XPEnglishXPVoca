/**
 * Returns true only for genuine authenticated user IDs (excludes empty, "local_user", and "guest*" IDs).
 * Kept dependency-free so catalog/hub routes do not pull heavyweight listening mock datasets.
 */
export function isAuthenticatedUserId(id?: string | null): boolean {
  const trimmed = typeof id === "string" ? id.trim() : "";
  return Boolean(trimmed && !trimmed.startsWith("guest") && trimmed !== "local_user");
}
