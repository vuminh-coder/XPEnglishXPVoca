import { getScopedStorageKey } from "@/shared/utils/storageKeys";

export const BOOKMARK_KEY = "xp_bookmarked_words";

export function getBookmarkStorageKey(userId?: string | null): string {
  return getScopedStorageKey(BOOKMARK_KEY, userId);
}

export function getBookmarkedWords(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(getBookmarkStorageKey()) || "[]");
  } catch {
    return [];
  }
}

export function setBookmarkedWord(wordId: string, saved: boolean): boolean {
  if (typeof window === "undefined") return false;
  const storageKey = getBookmarkStorageKey();
  const current = getBookmarkedWords();
  const exists = current.includes(wordId);
  if (saved && !exists) {
    current.push(wordId);
    localStorage.setItem(storageKey, JSON.stringify(current));
    return true;
  }
  if (!saved && exists) {
    const filtered = current.filter((id) => id !== wordId);
    localStorage.setItem(storageKey, JSON.stringify(filtered));
    return false;
  }
  return exists;
}

export function toggleBookmark(wordId: string): boolean {
  if (typeof window === "undefined") return false;
  const storageKey = getBookmarkStorageKey();
  const current = getBookmarkedWords();
  const idx = current.indexOf(wordId);
  if (idx >= 0) {
    current.splice(idx, 1);
    localStorage.setItem(storageKey, JSON.stringify(current));
    return false;
  } else {
    current.push(wordId);
    localStorage.setItem(storageKey, JSON.stringify(current));
    return true;
  }
}
