import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";
import { isAuthenticatedStorageUser } from "@/shared/utils/storageKeys";

export const SHOP_CACHE_VERSION = "v1";
export const SHOP_STALE_TIME_MS = 5 * 60 * 1000;
export const SHOP_SESSION_KEY = "xp_swr_shop_v1";
const MAX_SHOP_SESSION_USERS = 6;

export class ShopHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ShopHttpError";
    this.status = status;
  }
}

export interface ShopInventorySnapshot {
  coins: number;
  streakFreezes: number;
  doubleXpUntil: string | null;
  activeAvatarFrame: string | null;
  activeChatBubble: string | null;
  purchasedItemIds: string[];
}

export interface CachedShopEntry {
  data: ShopInventorySnapshot;
  timestamp: number;
  userId: string;
  version: string;
}

export interface ShopCacheSnapshot {
  data: ShopInventorySnapshot;
  timestamp: number;
  isFresh: boolean;
  isStale: boolean;
}

export function buildShopSwrKey(userId: string): string {
  return `${SHOP_CACHE_VERSION}__${userId}__inventory`;
}

function isEntryFresh(timestamp: number): boolean {
  return timestamp > 0 && Date.now() - timestamp < SHOP_STALE_TIME_MS;
}

function sanitizePurchasedItemIds(rawLogs: unknown, rawIds?: unknown): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  if (Array.isArray(rawIds)) {
    for (const entry of rawIds) {
      if (typeof entry === "string") {
        const clean = entry.trim();
        if (clean && !seen.has(clean)) {
          seen.add(clean);
          result.push(clean);
        }
      }
    }
  }

  if (Array.isArray(rawLogs)) {
    for (const log of rawLogs) {
      if (!log || typeof log !== "object") continue;
      const itemId = (log as { itemId?: unknown }).itemId;
      if (typeof itemId === "string") {
        const clean = itemId.trim();
        if (clean && !seen.has(clean)) {
          seen.add(clean);
          result.push(clean);
        }
      }
    }
  }

  return result;
}

function sanitizeShopInventoryPayload(raw: unknown): ShopInventorySnapshot | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  return {
    coins: Math.max(0, Number(obj.coins) || 0),
    streakFreezes: Math.max(0, Number(obj.streakFreezes) || 0),
    doubleXpUntil: typeof obj.doubleXpUntil === "string" ? obj.doubleXpUntil : null,
    activeAvatarFrame: typeof obj.activeAvatarFrame === "string" ? obj.activeAvatarFrame : null,
    activeChatBubble: typeof obj.activeChatBubble === "string" ? obj.activeChatBubble : null,
    purchasedItemIds: sanitizePurchasedItemIds(obj.purchaseLogs, obj.purchasedItemIds),
  };
}

function sanitizeShopSessionMap(
  raw: Record<string, CachedShopEntry> | null
): Record<string, CachedShopEntry> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedShopEntry> = {};

  for (const [k, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version !== SHOP_CACHE_VERSION) continue;
    if (typeof entry.userId !== "string" || !isAuthenticatedStorageUser(entry.userId)) continue;
    const expectedKey = buildShopSwrKey(entry.userId);
    if (k !== expectedKey) continue;

    const sanitized = sanitizeShopInventoryPayload(entry.data);
    if (!sanitized) continue;

    clean[expectedKey] = {
      data: sanitized,
      timestamp: Number(entry.timestamp) || 0,
      userId: entry.userId,
      version: SHOP_CACHE_VERSION,
    };
  }

  return trimSessionSwrMap(clean, MAX_SHOP_SESSION_USERS);
}

function readValidEntry(
  map: Record<string, CachedShopEntry>,
  userId: string
): CachedShopEntry | null {
  const key = buildShopSwrKey(userId);
  const direct = map[key];
  if (direct && direct.version === SHOP_CACHE_VERSION && direct.userId === userId) {
    return direct;
  }
  return null;
}

let activeShopEpoch = 0;
let didHydrateShopSession = false;
const activeControllers = new Set<AbortController>();

function abortAllShopRequests(): void {
  for (const ctrl of Array.from(activeControllers)) {
    try {
      ctrl.abort();
    } catch {}
    activeControllers.delete(ctrl);
  }
}

function createAbortError(): Error {
  if (typeof DOMException !== "undefined") {
    return new DOMException("The operation was aborted.", "AbortError");
  }
  const err = new Error("The operation was aborted.");
  err.name = "AbortError";
  return err;
}

function registerShopController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeControllers.add(controller);

  const onExternalAbort = () => {
    try {
      controller.abort();
    } catch {}
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      activeControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

interface ShopCatalogStoreState {
  hasClientHydrated: boolean;
  isLoadingInventory: boolean;
  inventoryError: string | null;
  inventoryByUser: Record<string, CachedShopEntry>;

  clearInventoryError: () => void;
  markClientHydrated: () => void;
  hydrateSessionCache: (userId?: string | null) => boolean;
  getCachedInventorySnapshot: (userId?: string | null) => ShopCacheSnapshot | null;
  fetchInventory: (params: {
    userId: string;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<{
    data: ShopInventorySnapshot;
    fromCache: boolean;
    staleFallback?: boolean;
    errorMessage?: string;
  }>;
  recordPurchase: (
    userId: string,
    itemId: string,
    partial?: Partial<Omit<ShopInventorySnapshot, "purchasedItemIds">>
  ) => void;
  markInventoryStale: (userId?: string | null) => void;
  invalidateCache: (scope?: "all" | "session") => void;
}

export const useShopCatalogStore = create<ShopCatalogStoreState>((set, get) => ({
  hasClientHydrated: false,
  isLoadingInventory: false,
  inventoryError: null,
  inventoryByUser: {},

  clearInventoryError: () => set({ inventoryError: null }),

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  hydrateSessionCache: (userId) => {
    if (typeof window === "undefined") return false;
    if (!userId || !isAuthenticatedStorageUser(userId)) {
      didHydrateShopSession = true;
      return false;
    }

    const fromStorage = sanitizeShopSessionMap(
      readSessionSwr<Record<string, CachedShopEntry>>(SHOP_SESSION_KEY)
    );
    didHydrateShopSession = true;

    const current = get().inventoryByUser;
    const entry = fromStorage[buildShopSwrKey(userId)];
    if (!entry) {
      return Boolean(readValidEntry(current, userId));
    }

    const existing = readValidEntry(current, userId);
    if (!existing || entry.timestamp > existing.timestamp) {
      const merged = trimSessionSwrMap(
        { ...current, [buildShopSwrKey(userId)]: entry },
        MAX_SHOP_SESSION_USERS
      );
      set({ inventoryByUser: merged });
      return true;
    }
    return true;
  },

  getCachedInventorySnapshot: (userId) => {
    if (!userId || !isAuthenticatedStorageUser(userId)) return null;
    const state = get();
    if (!state.hasClientHydrated && !didHydrateShopSession) return null;

    const entry = readValidEntry(state.inventoryByUser, userId);
    if (!entry) return null;
    const isFresh = isEntryFresh(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isFresh,
      isStale: !isFresh,
    };
  },

  fetchInventory: async (params) => {
    const userId = params.userId;
    if (!isAuthenticatedStorageUser(userId)) {
      throw new ShopHttpError(401, "Vui lòng đăng nhập để tải kho vật phẩm.");
    }

    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
    if (!didHydrateShopSession) {
      get().hydrateSessionCache(userId);
    }

    const cached = readValidEntry(get().inventoryByUser, userId);
    if (!params.forceRefresh && cached && isEntryFresh(cached.timestamp)) {
      if (get().inventoryError) {
        set({ inventoryError: null });
      }
      return { data: cached.data, fromCache: true };
    }

    const requestEpoch = activeShopEpoch;
    const { signal, cleanup } = registerShopController(params.signal);
    if (!cached || params.forceRefresh) {
      set({ isLoadingInventory: true, inventoryError: null });
    } else {
      set({ inventoryError: null });
    }

    try {
      const res = await fetch("/api/shop/inventory", {
        credentials: "same-origin",
        signal,
      });
      const json = await res.json().catch(() => null);

      if (signal.aborted || requestEpoch !== activeShopEpoch) {
        throw createAbortError();
      }

      if (!res.ok || !json?.success) {
        const errMessage =
          (typeof json?.error === "string" && json.error) ||
          (res.status === 503
            ? "Máy chủ cửa hàng tạm gián đoạn (503). Vui lòng thử lại sau."
            : res.status === 429
            ? "Bạn thao tác quá nhanh (429). Vui lòng đợi giây lát."
            : "Không thể tải kho vật phẩm cửa hàng lúc này.");

        set({ inventoryError: errMessage });
        if (cached?.data && !params.forceRefresh) {
          return {
            data: cached.data,
            fromCache: true,
            staleFallback: true,
            errorMessage: errMessage,
          };
        }
        throw new ShopHttpError(res.status || 500, errMessage);
      }

      const payload = sanitizeShopInventoryPayload(json);
      if (!payload) {
        const invalidMsg = "Dữ liệu kho vật phẩm trả về chưa hợp lệ.";
        set({ inventoryError: invalidMsg });
        if (cached?.data && !params.forceRefresh) {
          return {
            data: cached.data,
            fromCache: true,
            staleFallback: true,
            errorMessage: invalidMsg,
          };
        }
        throw new ShopHttpError(500, invalidMsg);
      }

      const key = buildShopSwrKey(userId);
      const entry: CachedShopEntry = {
        data: payload,
        timestamp: Date.now(),
        userId,
        version: SHOP_CACHE_VERSION,
      };
      const nextMap = trimSessionSwrMap(
        { ...get().inventoryByUser, [key]: entry },
        MAX_SHOP_SESSION_USERS
      );
      set({ inventoryByUser: nextMap, inventoryError: null });
      writeSessionSwr(SHOP_SESSION_KEY, sanitizeShopSessionMap(nextMap));

      return { data: payload, fromCache: false };
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        throw err;
      }
      const errMessage =
        err instanceof Error && err.message
          ? err.message
          : "Không thể kết nối máy chủ để tải kho vật phẩm.";
      set({ inventoryError: errMessage });
      if (cached?.data && !params.forceRefresh) {
        return {
          data: cached.data,
          fromCache: true,
          staleFallback: true,
          errorMessage: errMessage,
        };
      }
      if (err instanceof ShopHttpError) throw err;
      throw new ShopHttpError(500, errMessage);
    } finally {
      if (requestEpoch === activeShopEpoch) {
        set({ isLoadingInventory: false });
      }
      cleanup();
    }
  },

  recordPurchase: (userId, itemId, partial) => {
    if (!isAuthenticatedStorageUser(userId) || !itemId) return;
    const key = buildShopSwrKey(userId);
    const existing = readValidEntry(get().inventoryByUser, userId)?.data;
    const purchasedSet = new Set(existing?.purchasedItemIds ?? []);
    purchasedSet.add(itemId);

    const nextSnapshot: ShopInventorySnapshot = {
      coins: partial?.coins ?? existing?.coins ?? 0,
      streakFreezes: partial?.streakFreezes ?? existing?.streakFreezes ?? 0,
      doubleXpUntil:
        partial?.doubleXpUntil !== undefined
          ? partial.doubleXpUntil
          : existing?.doubleXpUntil ?? null,
      activeAvatarFrame:
        partial?.activeAvatarFrame !== undefined
          ? partial.activeAvatarFrame
          : existing?.activeAvatarFrame ?? null,
      activeChatBubble:
        partial?.activeChatBubble !== undefined
          ? partial.activeChatBubble
          : existing?.activeChatBubble ?? null,
      purchasedItemIds: Array.from(purchasedSet),
    };

    const nextMap = trimSessionSwrMap(
      {
        ...get().inventoryByUser,
        [key]: {
          data: nextSnapshot,
          timestamp: Date.now(),
          userId,
          version: SHOP_CACHE_VERSION,
        },
      },
      MAX_SHOP_SESSION_USERS
    );
    set({ inventoryByUser: nextMap });
    writeSessionSwr(SHOP_SESSION_KEY, sanitizeShopSessionMap(nextMap));
  },

  markInventoryStale: (userId) => {
    const targetUserId = isAuthenticatedStorageUser(userId) ? userId : null;
    const current = get().inventoryByUser;
    const nextMap: Record<string, CachedShopEntry> = {};
    let changed = false;

    for (const [k, entry] of Object.entries(current)) {
      if (!targetUserId || entry.userId === targetUserId) {
        nextMap[k] = { ...entry, timestamp: 0 };
        changed = true;
      } else {
        nextMap[k] = entry;
      }
    }

    if (!changed) return;
    set({ inventoryByUser: nextMap });
    writeSessionSwr(SHOP_SESSION_KEY, sanitizeShopSessionMap(nextMap));
  },

  invalidateCache: (scope = "all") => {
    activeShopEpoch += 1;
    abortAllShopRequests();
    didHydrateShopSession = false;
    if (typeof window !== "undefined") {
      removeSessionSwr(SHOP_SESSION_KEY);
    }
    set((state) => ({
      inventoryByUser: {},
      isLoadingInventory: false,
      inventoryError: null,
      hasClientHydrated: scope === "all" ? false : state.hasClientHydrated,
    }));
  },
}));

registerSessionStoreHooks("shopCatalogStore", {
  onPurgeSession: () => {
    useShopCatalogStore.getState().invalidateCache("session");
  },
  onAccountChanged: ({ isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && !isSameRealAccountF5) {
      useShopCatalogStore.getState().invalidateCache("session");
    }
  },
  onActivityStale: (userId, category) => {
    if (category === "shop" || category === "profile" || category === "xp") {
      useShopCatalogStore.getState().markInventoryStale(userId);
    }
  },
  onCheckPrefetchFreshness: (cleanHref, endpoint, userId) => {
    if (cleanHref === "/shop" && endpoint === "/api/shop/inventory") {
      return Boolean(
        useShopCatalogStore.getState().getCachedInventorySnapshot(userId)?.isFresh
      );
    }
    return undefined;
  },
});
