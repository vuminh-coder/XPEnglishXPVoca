import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";

function isAuthenticatedRoadmapUser(userId?: string | null): userId is string {
  return Boolean(
    userId &&
      userId !== "local_user" &&
      userId !== "guest_user" &&
      !userId.startsWith("guest")
  );
}

export const ROADMAP_CACHE_VERSION = "v1";
export const ROADMAP_STALE_TIME_MS = 5 * 60 * 1000;
export const ROADMAP_SESSION_KEY = "xp_swr_roadmap_v1";

const MIN_ROADMAP_STEP = 1;
const MAX_ROADMAP_STEP = 144;

export interface RoadmapCachedPayload {
  completedStepIds: string[];
  stepSessions: Record<string, number>;
  checkpointScores: Record<string, number>;
  persisted: boolean;
}

export interface CachedRoadmapEntry {
  data: RoadmapCachedPayload;
  timestamp: number;
  userId: string;
  version: string;
}

export interface RoadmapCacheSnapshot {
  data: RoadmapCachedPayload;
  timestamp: number;
  isFresh: boolean;
  isStale: boolean;
}

export class RoadmapHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "RoadmapHttpError";
    this.status = status;
  }
}

function resolveScope(userId?: string | null): string {
  return isAuthenticatedRoadmapUser(userId) ? userId : "guest";
}

function sanitizeStepIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid: string[] = [];
  for (const id of raw) {
    if (typeof id !== "string") continue;
    const match = id.match(/^step-(\d+)$/);
    if (!match) continue;
    const num = Number.parseInt(match[1], 10);
    if (Number.isFinite(num) && num >= MIN_ROADMAP_STEP && num <= MAX_ROADMAP_STEP) {
      valid.push(`step-${num}`);
    }
  }
  return Array.from(new Set(valid));
}

function sanitizeNumberRecord(raw: unknown, min: number, max: number): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^(step-\d+|\d+)$/.test(k)) continue;
    const numVal = typeof v === "number" ? v : Number(v);
    if (!Number.isFinite(numVal)) continue;
    clean[k] = Math.max(min, Math.min(max, Math.round(numVal)));
  }
  return clean;
}

function sanitizeRoadmapPayload(raw: unknown, persistedFallback = false): RoadmapCachedPayload | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  return {
    completedStepIds: sanitizeStepIds(obj.completedStepIds),
    stepSessions: sanitizeNumberRecord(obj.stepSessions, 0, 10),
    checkpointScores: sanitizeNumberRecord(obj.checkpointScores, 0, 100),
    persisted: typeof obj.persisted === "boolean" ? obj.persisted : persistedFallback,
  };
}

function sanitizeRoadmapSessionMap(
  raw: Record<string, CachedRoadmapEntry> | null
): Record<string, CachedRoadmapEntry> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedRoadmapEntry> = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version && entry.version !== ROADMAP_CACHE_VERSION) continue;
    const sanitized = sanitizeRoadmapPayload(entry.data);
    if (!sanitized) continue;
    clean[k] = {
      data: sanitized,
      timestamp: Number(entry.timestamp) || 0,
      userId: typeof entry.userId === "string" && entry.userId ? entry.userId : k,
      version: ROADMAP_CACHE_VERSION,
    };
  }
  return trimSessionSwrMap(clean, 8);
}

function readValidEntry(
  map: Record<string, CachedRoadmapEntry> | undefined,
  userScope: string
): CachedRoadmapEntry | null {
  const entry = map?.[userScope];
  if (!entry || typeof entry !== "object" || !entry.data) return null;
  if (entry.version && entry.version !== ROADMAP_CACHE_VERSION) return null;
  if ((entry.userId || "guest") !== userScope) return null;
  return entry;
}

function createRoadmapAbortError(): Error {
  const err = new Error("Aborted");
  err.name = "AbortError";
  return err;
}

let activeRoadmapEpoch = 0;
let didHydrateRoadmapSession = false;
const activeRoadmapControllers = new Set<AbortController>();

function registerRoadmapController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeRoadmapControllers.add(controller);

  const onExternalAbort = () => controller.abort();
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
      activeRoadmapControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

function abortAllRoadmapRequests(): void {
  for (const ctrl of activeRoadmapControllers) {
    try {
      ctrl.abort();
    } catch {}
  }
  activeRoadmapControllers.clear();
}

export interface RoadmapCatalogStoreState {
  hasClientHydrated: boolean;
  progressByUser: Record<string, CachedRoadmapEntry>;

  hydrateRoadmapSessionCache: () => void;
  markClientHydrated: () => void;

  getCachedRoadmapSnapshot: (userId?: string | null) => RoadmapCacheSnapshot | null;

  fetchRoadmapProgress: (params?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<{ data: RoadmapCachedPayload; fromCache: boolean; staleFallback?: boolean }>;

  markRoadmapProgressStale: (userId?: string | null) => void;
  invalidateCache: (scope?: "all") => void;
}

export const useRoadmapCatalogStore = create<RoadmapCatalogStoreState>((set, get) => ({
  hasClientHydrated: false,
  progressByUser: {},

  hydrateRoadmapSessionCache: () => {
    if (typeof window === "undefined") return;
    if (didHydrateRoadmapSession && get().hasClientHydrated) return;
    didHydrateRoadmapSession = true;

    const stored = sanitizeRoadmapSessionMap(
      readSessionSwr<Record<string, CachedRoadmapEntry>>(ROADMAP_SESSION_KEY)
    );
    if (Object.keys(stored).length > 0) {
      set((state) => ({
        progressByUser: { ...stored, ...state.progressByUser },
      }));
    }
  },

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  getCachedRoadmapSnapshot: (userId) => {
    const userScope = resolveScope(userId);
    const entry = readValidEntry(get().progressByUser, userScope);
    if (!entry) return null;
    const isFresh =
      entry.timestamp > 0 && Date.now() - entry.timestamp < ROADMAP_STALE_TIME_MS;
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isFresh,
      isStale: !isFresh,
    };
  },

  fetchRoadmapProgress: async (params = {}) => {
    const userScope = resolveScope(params.userId);
    if (userScope === "guest") {
      return {
        data: {
          completedStepIds: [],
          stepSessions: {},
          checkpointScores: {},
          persisted: false,
        },
        fromCache: true,
      };
    }

    const cached = readValidEntry(get().progressByUser, userScope);
    if (
      !params.forceRefresh &&
      cached &&
      cached.timestamp > 0 &&
      Date.now() - cached.timestamp < ROADMAP_STALE_TIME_MS
    ) {
      return {
        data: cached.data,
        fromCache: true,
      };
    }

    const requestEpoch = activeRoadmapEpoch;
    const { signal, cleanup } = registerRoadmapController(params.signal);

    try {
      const res = await fetch("/api/roadmap/progress", { signal });
      const json = await res.json().catch(() => null);

      if (signal.aborted || requestEpoch !== activeRoadmapEpoch) {
        throw createRoadmapAbortError();
      }

      if (!res.ok) {
        if (cached?.data) {
          return {
            data: cached.data,
            fromCache: true,
            staleFallback: true,
          };
        }
        throw new RoadmapHttpError(
          res.status,
          json?.error ||
            "Máy chủ Lộ trình đang tạm gián đoạn (503). Tiến độ hiển thị từ bộ nhớ cục bộ gần nhất."
        );
      }

      const payload = sanitizeRoadmapPayload(json?.data, Boolean(json?.persisted)) ?? {
        completedStepIds: [],
        stepSessions: {},
        checkpointScores: {},
        persisted: Boolean(json?.persisted),
      };

      const entry: CachedRoadmapEntry = {
        data: payload,
        timestamp: Date.now(),
        userId: userScope,
        version: ROADMAP_CACHE_VERSION,
      };

      const nextMap = trimSessionSwrMap(
        { ...get().progressByUser, [userScope]: entry },
        8
      );
      set({ progressByUser: nextMap });
      if (typeof window !== "undefined") {
        writeSessionSwr(ROADMAP_SESSION_KEY, nextMap);
      }

      return {
        data: payload,
        fromCache: false,
      };
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        throw err;
      }
      if (cached?.data) {
        return {
          data: cached.data,
          fromCache: true,
          staleFallback: true,
        };
      }
      throw err;
    } finally {
      cleanup();
    }
  },

  markRoadmapProgressStale: (userId) => {
    const targetScope = userId !== undefined ? resolveScope(userId) : null;
    const current = get().progressByUser;
    const nextMap: Record<string, CachedRoadmapEntry> = {};
    let changed = false;

    for (const [k, entry] of Object.entries(current)) {
      if (!targetScope || k === targetScope) {
        nextMap[k] = { ...entry, timestamp: 0 };
        changed = true;
      } else {
        nextMap[k] = entry;
      }
    }

    if (!changed) return;

    set({ progressByUser: nextMap });
    if (typeof window !== "undefined") {
      writeSessionSwr(ROADMAP_SESSION_KEY, nextMap);
    }
  },

  invalidateCache: (scope = "all") => {
    activeRoadmapEpoch += 1;
    abortAllRoadmapRequests();
    if (scope === "all") {
      didHydrateRoadmapSession = false;
    }
    if (typeof window !== "undefined") {
      removeSessionSwr(ROADMAP_SESSION_KEY);
    }
    set({
      progressByUser: {},
      hasClientHydrated: false,
    });
  },
}));

registerSessionStoreHooks("roadmapCatalogStore", {
  onPurgeSession: () => {
    useRoadmapCatalogStore.getState().invalidateCache("all");
  },
  onAccountChanged: ({ isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && !isSameRealAccountF5) {
      useRoadmapCatalogStore.getState().invalidateCache("all");
    }
  },
  onCheckPrefetchFreshness: (cleanHref, endpoint, userId) => {
    if (cleanHref === "/roadmap" && endpoint.startsWith("/api/roadmap/progress")) {
      return Boolean(
        useRoadmapCatalogStore.getState().getCachedRoadmapSnapshot(userId)?.isFresh
      );
    }
    return undefined;
  },
});
