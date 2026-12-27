export function readSessionSwr<T>(storageKey: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    if (typeof window.sessionStorage?.getItem !== "function") return null;
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeSessionSwr(storageKey: string, payload: unknown): void {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.sessionStorage?.setItem !== "function") return;
    window.sessionStorage.setItem(storageKey, JSON.stringify(payload));
  } catch {
    // Gracefully skip QuotaExceededError / SecurityError / blocked storage
  }
}

export function removeSessionSwr(storageKey: string): void {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.sessionStorage?.removeItem !== "function") return;
    window.sessionStorage.removeItem(storageKey);
  } catch {}
}

export function trimSessionSwrMap<T extends { timestamp: number }>(
  map: Record<string, T>,
  maxEntries = 48
): Record<string, T> {
  const entries = Object.entries(map);
  if (entries.length <= maxEntries) return map;
  entries.sort((a, b) => (b[1]?.timestamp || 0) - (a[1]?.timestamp || 0));
  return Object.fromEntries(entries.slice(0, maxEntries));
}

export interface CachedMultiPageChainResult<TItem> {
  items: TItem[];
  total: number;
  loadedPage: number;
  hasMore: boolean;
  isStale: boolean;
  isFresh: boolean;
}

/**
 * Merges incoming catalog items into an existing list by stable `id`,
 * updating matching cards in-place while preserving existing order and appending new tail entries.
 */
export function mergeDedupeById<T extends { id: string }>(
  existing: T[],
  incoming: T[]
): T[] {
  if (incoming.length === 0) return existing;
  const byId = new Map<string, T>();
  for (const item of existing) {
    byId.set(item.id, item);
  }
  for (const item of incoming) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values());
}

/**
 * Resolves contiguous cached horizontal pages (`page = 1, 2, ...`) from SWR storage
 * so returning to a catalog keeps previously swiped tail cards visible at 0ms.
 */
export function resolveCachedMultiPageChain<
  TItem extends { id: string },
  TPageData,
>(options: {
  cacheMap: Record<
    string,
    {
      data: TPageData;
      timestamp: number;
      userId?: string | null;
    }
  >;
  expectedUserId: string | null;
  buildKeyForPage: (page: number) => string;
  extractItems: (data: TPageData) => TItem[] | undefined;
  extractTotal: (data: TPageData) => number;
  extractHasMore: (data: TPageData, accumulatedCount: number, total: number) => boolean;
  isStale: (timestamp: number) => boolean;
}): CachedMultiPageChainResult<TItem> | null {
  const {
    cacheMap,
    expectedUserId,
    buildKeyForPage,
    extractItems,
    extractTotal,
    extractHasMore,
    isStale,
  } = options;

  const firstEntry = cacheMap[buildKeyForPage(1)];
  const firstItems = firstEntry ? extractItems(firstEntry.data) : undefined;
  if (
    !firstEntry ||
    (firstEntry.userId ?? null) !== expectedUserId ||
    !Array.isArray(firstItems)
  ) {
    return null;
  }

  let items = mergeDedupeById([], firstItems);
  let total = Math.max(extractTotal(firstEntry.data) || 0, items.length);
  let loadedPage = 1;
  let hasMore = extractHasMore(firstEntry.data, items.length, total) && items.length < total;
  let anyStale = isStale(firstEntry.timestamp);

  while (hasMore) {
    const nextPage = loadedPage + 1;
    const nextEntry = cacheMap[buildKeyForPage(nextPage)];
    const nextItems = nextEntry ? extractItems(nextEntry.data) : undefined;
    if (
      !nextEntry ||
      (nextEntry.userId ?? null) !== expectedUserId ||
      !Array.isArray(nextItems) ||
      nextItems.length === 0
    ) {
      break;
    }
    if (isStale(nextEntry.timestamp)) {
      anyStale = true;
    }
    items = mergeDedupeById(items, nextItems);
    total = Math.max(total, extractTotal(nextEntry.data) || 0, items.length);
    loadedPage = nextPage;
    hasMore = items.length < total && extractHasMore(nextEntry.data, items.length, total);
  }

  return {
    items,
    total,
    loadedPage,
    hasMore,
    isStale: anyStale,
    isFresh: !anyStale,
  };
}
