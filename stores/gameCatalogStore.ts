import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import { BASIC_VOCABULARIES } from "@/features/vocabulary/data/basicVocabularies";
import { GameMode, VocabDeckType } from "@/features/games";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";
import { isAuthenticatedStorageUser } from "@/shared/utils/storageKeys";

export const GAME_POOL_CACHE_VERSION = "v1";
export const GAME_VOCAB_STALE_TIME_MS = 5 * 60 * 1000; // 5 minutes
export const GAME_SESSION_KEY = "xp_swr_games_pool_v1";
const MAX_GAME_POOL_SESSION_ENTRIES = 6;

export interface GameCatalogSession {
  activeGame: GameMode | null;
  selectedDeck: VocabDeckType;
  selectedCategory: string;
}

export const DEFAULT_GAME_SESSION: GameCatalogSession = {
  activeGame: null,
  selectedDeck: "all",
  selectedCategory: "all",
};

export interface CachedGamePoolEntry {
  data: any[];
  timestamp: number;
  userId: string;
  version: string;
}

export interface GamePoolCacheSnapshot {
  pool: any[];
  timestamp: number;
  isFresh: boolean;
  isStale: boolean;
}

export function buildGamePoolSwrKey(userId?: string | null): string {
  const scope = isAuthenticatedStorageUser(userId) ? userId : "guest";
  return `${GAME_POOL_CACHE_VERSION}__${scope}__pool`;
}

function isPoolEntryFresh(timestamp: number): boolean {
  return timestamp > 0 && Date.now() - timestamp <= GAME_VOCAB_STALE_TIME_MS;
}

function sanitizeGameVocabItem(raw: unknown): any | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const v = raw as Record<string, unknown>;
  const id = typeof v.id === "string" ? v.id.trim() : "";
  const word = typeof v.word === "string" ? v.word.trim() : "";
  if (!id || !word) return null;

  return {
    id,
    word,
    ...(typeof v.phonetic === "string" ? { phonetic: v.phonetic } : {}),
    ...(typeof v.definition === "string" ? { definition: v.definition } : {}),
    ...(typeof v.definitionVn === "string" ? { definitionVn: v.definitionVn } : {}),
    ...(typeof v.pos === "string" ? { pos: v.pos } : {}),
    ...(typeof v.difficulty === "number" ? { difficulty: v.difficulty } : {}),
    ...(typeof v.themeId === "string" ? { themeId: v.themeId } : {}),
    ...(typeof v.imageUrl === "string" ? { imageUrl: v.imageUrl } : {}),
    ...(Array.isArray(v.examples)
      ? {
          examples: v.examples
            .filter((x): x is string => typeof x === "string")
            .slice(0, 1),
        }
      : {}),
  };
}

function sanitizeGamePoolList(raw: unknown): any[] {
  if (!Array.isArray(raw)) return [];
  const clean: any[] = [];
  for (const item of raw.slice(0, 150)) {
    const parsed = sanitizeGameVocabItem(item);
    if (parsed) clean.push(parsed);
  }
  return clean;
}

function sanitizeGamePoolSessionMap(
  raw: Record<string, CachedGamePoolEntry> | null
): Record<string, CachedGamePoolEntry> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedGamePoolEntry> = {};

  for (const [k, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version !== GAME_POOL_CACHE_VERSION) continue;
    const scope = typeof entry.userId === "string" && entry.userId ? entry.userId : "guest";
    const expectedKey =
      scope === "guest" ? buildGamePoolSwrKey(null) : buildGamePoolSwrKey(scope);
    if (k !== expectedKey) continue;
    const data = sanitizeGamePoolList(entry.data);
    if (data.length === 0) continue;
    clean[expectedKey] = {
      data,
      timestamp: Number(entry.timestamp) || 0,
      userId: scope,
      version: GAME_POOL_CACHE_VERSION,
    };
  }

  return trimSessionSwrMap(clean, MAX_GAME_POOL_SESSION_ENTRIES);
}

let activeGamesEpoch = 0;
let didHydrateGamesSession = false;
const activeGamePoolControllers = new Set<AbortController>();

function abortAllGamePoolRequests(): void {
  for (const ctrl of Array.from(activeGamePoolControllers)) {
    try {
      ctrl.abort();
    } catch {}
    activeGamePoolControllers.delete(ctrl);
  }
}

function registerGamePoolController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeGamePoolControllers.add(controller);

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
      activeGamePoolControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

export interface GameCatalogStoreState {
  ownerUserId: string | null;
  hasClientHydrated: boolean;
  // Vocabulary Pool Cache
  basePool: any[];
  poolTimestamp: number;
  isLoadingPool: boolean;
  poolError: string | null;
  poolByUser: Record<string, CachedGamePoolEntry>;

  // Active Session & Filters
  session: GameCatalogSession;

  // Actions
  markClientHydrated: () => void;
  clearPoolError: () => void;
  hydrateGamesSessionCache: (userId?: string | null) => boolean;
  getCachedPoolSnapshot: (userId?: string | null) => GamePoolCacheSnapshot | null;
  fetchGameVocabPool: (options?: {
    forceRefresh?: boolean;
    userId?: string | null;
    signal?: AbortSignal;
  }) => Promise<any[]>;
  markPoolStale: (userId?: string | null) => void;
  setActiveGame: (game: GameMode | null) => void;
  setSelectedDeck: (deck: VocabDeckType) => void;
  setSelectedCategory: (category: string) => void;
  resetSession: () => void;
  resetForUser: (nextUserId?: string | null) => void;
}

// Synchronous verified fallback pool for 0ms Frame 0 instant render
function getInitialGameVocabs(): any[] {
  if (Array.isArray(BASIC_VOCABULARIES) && BASIC_VOCABULARIES.length > 0) {
    return BASIC_VOCABULARIES.slice(0, 150);
  }
  return [];
}

export const useGameCatalogStore = create<GameCatalogStoreState>((set, get) => ({
  ownerUserId: null,
  hasClientHydrated: false,
  basePool: getInitialGameVocabs(),
  poolTimestamp: 0,
  isLoadingPool: false,
  poolError: null,
  poolByUser: {},
  session: { ...DEFAULT_GAME_SESSION },

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  clearPoolError: () => set({ poolError: null }),

  hydrateGamesSessionCache: (userId) => {
    if (typeof window === "undefined") return false;
    const scope: string = isAuthenticatedStorageUser(userId) && userId ? userId : "guest";
    const key = buildGamePoolSwrKey(userId);
    const fromStorage = sanitizeGamePoolSessionMap(
      readSessionSwr<Record<string, CachedGamePoolEntry>>(GAME_SESSION_KEY)
    );
    didHydrateGamesSession = true;

    const entry = fromStorage[key];
    const existing = get().poolByUser[key];
    if (!entry) {
      return Boolean(existing);
    }

    if (!existing || entry.timestamp > existing.timestamp) {
      const merged = trimSessionSwrMap(
        { ...get().poolByUser, [key]: entry },
        MAX_GAME_POOL_SESSION_ENTRIES
      );
      set({
        ownerUserId: scope === "guest" ? null : scope,
        basePool: entry.data,
        poolTimestamp: entry.timestamp,
        poolByUser: merged,
      });
      return true;
    }

    return true;
  },

  getCachedPoolSnapshot: (userId) => {
    const state = get();
    if (!state.hasClientHydrated && !didHydrateGamesSession) return null;
    const key = buildGamePoolSwrKey(userId);
    const entry = state.poolByUser[key];
    if (entry && entry.version === GAME_POOL_CACHE_VERSION && entry.data.length > 0) {
      const isFresh = isPoolEntryFresh(entry.timestamp);
      return {
        pool: entry.data,
        timestamp: entry.timestamp,
        isFresh,
        isStale: !isFresh,
      };
    }

    const expectedOwner = isAuthenticatedStorageUser(userId) ? userId : null;
    if (
      state.poolTimestamp > 0 &&
      state.basePool.length > 0 &&
      state.ownerUserId === expectedOwner
    ) {
      const isFresh = isPoolEntryFresh(state.poolTimestamp);
      return {
        pool: state.basePool,
        timestamp: state.poolTimestamp,
        isFresh,
        isStale: !isFresh,
      };
    }

    return null;
  },

  setActiveGame: (game) =>
    set((state) => ({
      session: { ...state.session, activeGame: game },
    })),

  setSelectedDeck: (deck) =>
    set((state) => ({
      session: { ...state.session, selectedDeck: deck },
    })),

  setSelectedCategory: (category) =>
    set((state) => ({
      session: { ...state.session, selectedCategory: category },
    })),

  resetSession: () =>
    set({
      session: { ...DEFAULT_GAME_SESSION },
    }),

  markPoolStale: (userId) => {
    const targetScope = userId === undefined
      ? null
      : isAuthenticatedStorageUser(userId)
      ? userId
      : "guest";
    const current = get().poolByUser;
    const nextMap: Record<string, CachedGamePoolEntry> = {};
    let changed = false;

    for (const [k, entry] of Object.entries(current)) {
      if (!targetScope || entry.userId === targetScope) {
        nextMap[k] = { ...entry, timestamp: 0 };
        changed = true;
      } else {
        nextMap[k] = entry;
      }
    }

    if (changed) {
      set({ poolByUser: nextMap, poolTimestamp: 0 });
      writeSessionSwr(GAME_SESSION_KEY, sanitizeGamePoolSessionMap(nextMap));
    } else if (get().poolTimestamp > 0) {
      set({ poolTimestamp: 0 });
    }
  },

  resetForUser: (nextUserId = null) => {
    activeGamesEpoch += 1;
    abortAllGamePoolRequests();
    didHydrateGamesSession = false;
    if (typeof window !== "undefined") {
      removeSessionSwr(GAME_SESSION_KEY);
    }
    set({
      ownerUserId: nextUserId,
      hasClientHydrated: false,
      basePool: getInitialGameVocabs(),
      poolTimestamp: 0,
      isLoadingPool: false,
      poolError: null,
      poolByUser: {},
      session: { ...DEFAULT_GAME_SESSION },
    });
  },

  fetchGameVocabPool: async (options = {}) => {
    const { forceRefresh = false, userId = null, signal: externalSignal } = options;
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }

    const scope: string = isAuthenticatedStorageUser(userId) && userId ? userId : "guest";
    const normalizedOwner = scope === "guest" ? null : scope;
    const key = buildGamePoolSwrKey(userId);

    if (!didHydrateGamesSession) {
      get().hydrateGamesSessionCache(userId);
    }

    const entry = get().poolByUser[key];
    const hasScopedEntry = Boolean(entry && entry.data.length > 0);

    if (!forceRefresh && hasScopedEntry && isPoolEntryFresh(entry.timestamp)) {
      set({
        ownerUserId: normalizedOwner,
        basePool: entry.data,
        poolTimestamp: entry.timestamp,
        poolError: null,
      });
      return entry.data;
    }

    // Also respect manually seeded poolTimestamp in tests when owner matches
    const stateNow = get();
    if (
      !forceRefresh &&
      stateNow.basePool.length > 0 &&
      stateNow.poolTimestamp > 0 &&
      isPoolEntryFresh(stateNow.poolTimestamp) &&
      (stateNow.ownerUserId === normalizedOwner || stateNow.ownerUserId === null)
    ) {
      return stateNow.basePool;
    }

    if (typeof window === "undefined") {
      return get().basePool;
    }

    const requestEpoch = activeGamesEpoch;
    const { signal, cleanup } = registerGamePoolController(externalSignal);
    const hasVisiblePool = hasScopedEntry || get().basePool.length > 0;

    if (!hasVisiblePool || forceRefresh) {
      set({ isLoadingPool: true, poolError: null });
    } else {
      set({ poolError: null });
    }

    try {
      const res = await fetch("/api/vocabulary?limit=150&random=true", {
        credentials: "same-origin",
        signal,
      });

      if (signal.aborted || requestEpoch !== activeGamesEpoch) {
        return get().basePool;
      }

      const json = await res.json().catch(() => null);
      if (signal.aborted || requestEpoch !== activeGamesEpoch) {
        return get().basePool;
      }

      if (res.ok && json?.success && Array.isArray(json.data) && json.data.length > 0) {
        const sanitizedPool = sanitizeGamePoolList(json.data);
        const nowTs = Date.now();
        const nextEntry: CachedGamePoolEntry = {
          data: sanitizedPool,
          timestamp: nowTs,
          userId: scope,
          version: GAME_POOL_CACHE_VERSION,
        };
        const nextMap = trimSessionSwrMap(
          { ...get().poolByUser, [key]: nextEntry },
          MAX_GAME_POOL_SESSION_ENTRIES
        );
        set({
          ownerUserId: normalizedOwner,
          basePool: sanitizedPool,
          poolTimestamp: nowTs,
          poolByUser: nextMap,
          poolError: null,
        });
        writeSessionSwr(GAME_SESSION_KEY, sanitizeGamePoolSessionMap(nextMap));
        return sanitizedPool;
      }

      const errMsg =
        (typeof json?.error === "string" && json.error) ||
        (res.status === 503
          ? "Máy chủ kho từ vựng Mini Games tạm gián đoạn (503). Đang dùng bộ từ dự phòng."
          : res.status === 429
          ? "Bạn thao tác quá nhanh (429). Vui lòng thử lại sau."
          : "Không thể đồng bộ bộ từ vựng mới nhất cho Mini Games.");
      set({ poolError: errMsg });
      return hasScopedEntry ? entry.data : get().basePool;
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        return get().basePool;
      }
      console.warn("[GameCatalogStore] Pool fetch fallback:", err);
      set({
        poolError:
          "Không thể kết nối máy chủ kho từ vựng. Đang sử dụng dữ liệu cục bộ gần nhất.",
      });
      return hasScopedEntry ? entry.data : get().basePool;
    } finally {
      if (requestEpoch === activeGamesEpoch) {
        set({ isLoadingPool: false });
      }
      cleanup();
    }
  },
}));

registerSessionStoreHooks("gameCatalogStore", {
  onPurgeSession: () => {
    useGameCatalogStore.getState().resetForUser(null);
  },
  onAccountChanged: ({ nextUserId, isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && !isSameRealAccountF5) {
      useGameCatalogStore.getState().resetForUser(nextUserId);
    } else if (isSameRealAccountF5 && nextUserId) {
      useGameCatalogStore.setState({ ownerUserId: nextUserId });
    }
  },
  onCheckPrefetchFreshness: (cleanHref, endpoint, userId) => {
    if (cleanHref === "/study/games" && endpoint.startsWith("/api/vocabulary")) {
      return Boolean(
        useGameCatalogStore.getState().getCachedPoolSnapshot(userId ?? null)?.isFresh
      );
    }
    return undefined;
  },
});
