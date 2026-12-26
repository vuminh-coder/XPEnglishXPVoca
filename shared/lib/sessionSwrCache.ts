/**
 * Safe, SSR-neutral `sessionStorage` helper for short-lived SWR catalog caches.
 * Automatically clears when the browser tab closes and caps stored entries to prevent quota errors.
 */

export function readSessionSwr<T>(storageKey: string): T | null {
  if (typeof window === "undefined" || typeof window.sessionStorage === "undefined") {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as T;
  } catch {
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {
      // Ignore storage removal errors
    }
    return null;
  }
}

export function writeSessionSwr<T>(storageKey: string, value: T): void {
  if (typeof window === "undefined" || typeof window.sessionStorage === "undefined") {
    return;
  }
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function removeSessionSwr(storageKey: string): void {
  if (typeof window === "undefined" || typeof window.sessionStorage === "undefined") {
    return;
  }
  try {
    window.sessionStorage.removeItem(storageKey);
  } catch {
    // Ignore storage access errors
  }
}

export function trimSessionSwrMap<T extends { timestamp?: number }>(
  entries: Record<string, T>,
  maxEntries = 48
): Record<string, T> {
  const keys = Object.keys(entries);
  if (keys.length <= maxEntries) {
    return entries;
  }
  const sorted = keys
    .map((key) => ({ key, ts: entries[key]?.timestamp ?? 0 }))
    .sort((a, b) => b.ts - a.ts)
    .slice(0, maxEntries);

  const trimmed: Record<string, T> = {};
  for (const item of sorted) {
    trimmed[item.key] = entries[item.key];
  }
  return trimmed;
}
