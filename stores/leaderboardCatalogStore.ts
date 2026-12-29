import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import { isAuthenticatedUserId } from "@/shared/utils/authIdentity";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";
import type { RankTier, SeasonInfo, TierProgress } from "@/features/gamification/utils/seasonRank";

export type LeaderboardPeriod = "week" | "month" | "all";
export type LeaderboardCriterion = "xp" | "time";

export const LEADERBOARD_CACHE_VERSION = "v1";
export const LEADERBOARD_STALE_TIME_MS = 5 * 60 * 1000;
export const LEADERBOARD_SESSION_KEY = "xp_swr_leaderboard_v1";
export const SEASON_SESSION_KEY = "xp_swr_season_v1";

export interface LeaderboardCachedItem {
  id?: string | number;
  rank?: number;
  fullName: string;
  displayName?: string;
  username?: string;
  level?: number;
  title?: string;
  xp: number;
  minutesStudied?: number;
  streak?: number;
  avatarEmoji?: string;
  avatar?: string;
  avatarUrl?: string;
  imageUrl?: string;
}

export interface LeaderboardCachedPayload {
  leaders: LeaderboardCachedItem[];
  currentUser: LeaderboardCachedItem | null;
  period: LeaderboardPeriod;
  criterion: LeaderboardCriterion;
  page: number;
  limit: number;
}

export interface SeasonPayload {
  season: SeasonInfo;
  tiers: RankTier[];
  me: null | {
    xp: number;
    rank: number;
    progress: TierProgress;
    previousSeason: {
      season: SeasonInfo;
      xp: number;
      tier: RankTier;
      rewardCoins: number;
      claimed: boolean;
      claimable: boolean;
    };
  };
}

export interface CachedLeaderboardEntry<T> {
  data: T;
  timestamp: number;
  userId?: string | null;
  version?: string;
}

export interface LeaderboardCacheSnapshot<T> {
  data: T;
  timestamp: number;
  isStale: boolean;
  isFresh: boolean;
}

export interface LeaderboardQueryParams {
  userId?: string | null;
  period?: LeaderboardPeriod;
  criterion?: LeaderboardCriterion;
  page?: number;
  limit?: number;
}

export interface LeaderboardSessionFilter {
  period: LeaderboardPeriod;
  criterion: LeaderboardCriterion;
  searchQuery: string;
}

export const DEFAULT_LEADERBOARD_SESSION: LeaderboardSessionFilter = {
  period: "week",
  criterion: "xp",
  searchQuery: "",
};

export function normalizeLeaderboardPeriod(period?: string | null): LeaderboardPeriod {
  if (period === "month" || period === "all") return period;
  return "week";
}

export function normalizeLeaderboardCriterion(criterion?: string | null): LeaderboardCriterion {
  return criterion === "time" ? "time" : "xp";
}

export function getEffectiveLeaderboardUserScope(userId?: string | null): string {
  return isAuthenticatedUserId(userId) ? userId!.trim() : "guest";
}

export function isLeaderboardEntryStale(
  timestamp: number,
  maxAgeMs = LEADERBOARD_STALE_TIME_MS
): boolean {
  if (!timestamp || !Number.isFinite(timestamp)) return true;
  return Date.now() - timestamp > maxAgeMs;
}

export function buildLeaderboardSwrKey(params: LeaderboardQueryParams): string {
  const userScope = getEffectiveLeaderboardUserScope(params.userId);
  const period = normalizeLeaderboardPeriod(params.period);
  const criterion = normalizeLeaderboardCriterion(params.criterion);
  const page = params.page && params.page > 0 ? params.page : 1;
  const limit = params.limit && params.limit > 0 ? params.limit : 50;
  return `${LEADERBOARD_CACHE_VERSION}__${userScope}__lb:p=${period}|c=${criterion}|pg=${page}|l=${limit}`;
}

export function buildSeasonSwrKey(userId?: string | null): string {
  const userScope = getEffectiveLeaderboardUserScope(userId);
  return `${LEADERBOARD_CACHE_VERSION}__${userScope}__season`;
}

/**
 * Strips private/unrelated fields (email, preferences, tokens, transcripts) before persisting into sessionStorage.
 */
export function pickLeaderboardCachedItem(raw: any): LeaderboardCachedItem {
  const item: LeaderboardCachedItem = {
    fullName: String(raw?.fullName || raw?.displayName || "Học viên XP"),
    xp: Number(raw?.xp || 0),
  };

  if (raw?.id !== undefined && raw?.id !== null && raw?.id !== "") {
    item.id = raw.id;
  }
  if (typeof raw?.rank === "number" && Number.isFinite(raw.rank)) {
    item.rank = raw.rank;
  }
  if (typeof raw?.displayName === "string" && raw.displayName) {
    item.displayName = raw.displayName;
  }
  if (typeof raw?.username === "string" && raw.username) {
    item.username = raw.username;
  }
  if (typeof raw?.level === "number") {
    item.level = raw.level;
  }
  if (typeof raw?.title === "string" && raw.title) {
    item.title = raw.title;
  }
  if (typeof raw?.minutesStudied === "number") {
    item.minutesStudied = raw.minutesStudied;
  }
  if (typeof raw?.streak === "number") {
    item.streak = raw.streak;
  }
  if (typeof raw?.avatarEmoji === "string" && raw.avatarEmoji) {
    item.avatarEmoji = raw.avatarEmoji;
  }
  if (typeof raw?.avatar === "string" && raw.avatar) {
    item.avatar = raw.avatar;
  }
  if (typeof raw?.avatarUrl === "string" && raw.avatarUrl) {
    item.avatarUrl = raw.avatarUrl;
  }
  if (typeof raw?.imageUrl === "string" && raw.imageUrl) {
    item.imageUrl = raw.imageUrl;
  }
  return item;
}

function sanitizeLeaderboardPayload(raw: any, params: LeaderboardQueryParams): LeaderboardCachedPayload | null {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.leaders)) return null;
  return {
    leaders: raw.leaders.map((entry: any) => pickLeaderboardCachedItem(entry)),
    currentUser: raw.currentUser ? pickLeaderboardCachedItem(raw.currentUser) : null,
    period: normalizeLeaderboardPeriod(raw.period ?? params.period),
    criterion: normalizeLeaderboardCriterion(raw.criterion ?? params.criterion),
    page: typeof raw.page === "number" && raw.page > 0 ? raw.page : params.page || 1,
    limit: typeof raw.limit === "number" && raw.limit > 0 ? raw.limit : params.limit || 50,
  };
}

function sanitizeLeaderboardSessionMap(
  raw: Record<string, CachedLeaderboardEntry<LeaderboardCachedPayload>> | null
): Record<string, CachedLeaderboardEntry<LeaderboardCachedPayload>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedLeaderboardEntry<LeaderboardCachedPayload>> = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version && entry.version !== LEADERBOARD_CACHE_VERSION) continue;
    const sanitized = sanitizeLeaderboardPayload(entry.data, {});
    if (!sanitized) continue;
    clean[k] = {
      data: sanitized,
      timestamp: Number(entry.timestamp) || 0,
      userId: entry.userId || "guest",
      version: LEADERBOARD_CACHE_VERSION,
    };
  }
  return trimSessionSwrMap(clean, 24);
}

function sanitizeSeasonSessionMap(
  raw: Record<string, CachedLeaderboardEntry<SeasonPayload>> | null
): Record<string, CachedLeaderboardEntry<SeasonPayload>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedLeaderboardEntry<SeasonPayload>> = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object" || !entry.data?.season || !Array.isArray(entry.data?.tiers)) {
      continue;
    }
    if (entry.version && entry.version !== LEADERBOARD_CACHE_VERSION) continue;
    clean[k] = {
      data: {
        season: entry.data.season,
        tiers: entry.data.tiers,
        me: entry.data.me ?? null,
      },
      timestamp: Number(entry.timestamp) || 0,
      userId: entry.userId || "guest",
      version: LEADERBOARD_CACHE_VERSION,
    };
  }
  return trimSessionSwrMap(clean, 12);
}

function readValidSwrEntry<T>(
  map: Record<string, CachedLeaderboardEntry<T>> | undefined,
  key: string,
  expectedUserScope: string
): CachedLeaderboardEntry<T> | null {
  const entry = map?.[key];
  if (!entry || typeof entry !== "object" || entry.data === undefined) return null;
  if (entry.version && entry.version !== LEADERBOARD_CACHE_VERSION) return null;
  if ((entry.userId || "guest") !== expectedUserScope) return null;
  return entry;
}

function createLeaderboardAbortError(): Error {
  const err = new Error("Aborted");
  err.name = "AbortError";
  return err;
}

let activeLeaderboardEpoch = 0;
let didHydrateLeaderboardSession = false;
const activeLeaderboardControllers = new Set<AbortController>();

function registerLeaderboardController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeLeaderboardControllers.add(controller);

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
      activeLeaderboardControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

function abortAllLeaderboardRequests(): void {
  for (const ctrl of activeLeaderboardControllers) {
    try {
      ctrl.abort();
    } catch {}
  }
  activeLeaderboardControllers.clear();
}

export interface LeaderboardCatalogStoreState {
  session: LeaderboardSessionFilter;
  hasClientHydrated: boolean;
  leaderboardByKey: Record<string, CachedLeaderboardEntry<LeaderboardCachedPayload>>;
  seasonByKey: Record<string, CachedLeaderboardEntry<SeasonPayload>>;

  setSession: (partial: Partial<LeaderboardSessionFilter>) => void;
  resetSession: () => void;
  hydrateLeaderboardSessionCaches: () => void;
  markClientHydrated: () => void;

  getCachedLeaderboardSnapshot: (
    params: LeaderboardQueryParams
  ) => LeaderboardCacheSnapshot<LeaderboardCachedPayload> | null;
  getCachedSeasonSnapshot: (
    userId?: string | null
  ) => LeaderboardCacheSnapshot<SeasonPayload> | null;

  fetchLeaderboard: (
    params: LeaderboardQueryParams & {
      forceRefresh?: boolean;
      signal?: AbortSignal;
    }
  ) => Promise<LeaderboardCachedPayload & { fromCache: boolean; staleFallback?: boolean }>;

  fetchSeason: (params?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<{ data: SeasonPayload | null; fromCache: boolean; staleFallback?: boolean }>;

  markLeaderboardCachesStale: () => void;
  markSeasonCacheStale: () => void;
  invalidateCache: (scope?: "all") => void;
}

export const useLeaderboardCatalogStore = create<LeaderboardCatalogStoreState>((set, get) => ({
  session: { ...DEFAULT_LEADERBOARD_SESSION },
  hasClientHydrated: false,
  leaderboardByKey: {},
  seasonByKey: {},

  setSession: (partial) =>
    set((state) => ({
      session: { ...state.session, ...partial },
    })),

  resetSession: () =>
    set({
      session: { ...DEFAULT_LEADERBOARD_SESSION },
    }),

  hydrateLeaderboardSessionCaches: () => {
    if (typeof window === "undefined" || didHydrateLeaderboardSession) return;
    didHydrateLeaderboardSession = true;
    const lbMap = sanitizeLeaderboardSessionMap(
      readSessionSwr<Record<string, CachedLeaderboardEntry<LeaderboardCachedPayload>>>(
        LEADERBOARD_SESSION_KEY
      )
    );
    const seasonMap = sanitizeSeasonSessionMap(
      readSessionSwr<Record<string, CachedLeaderboardEntry<SeasonPayload>>>(SEASON_SESSION_KEY)
    );
    set((state) => ({
      hasClientHydrated: true,
      leaderboardByKey: { ...lbMap, ...state.leaderboardByKey },
      seasonByKey: { ...seasonMap, ...state.seasonByKey },
    }));
  },

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  getCachedLeaderboardSnapshot: (params) => {
    const userScope = getEffectiveLeaderboardUserScope(params.userId);
    const swrKey = buildLeaderboardSwrKey(params);
    const state = get();
    let entry = readValidSwrEntry(state.leaderboardByKey, swrKey, userScope);

    // Only read sessionStorage fallback after client hydration (Rule 2: zero SSR mismatch)
    if (!entry && typeof window !== "undefined" && state.hasClientHydrated) {
      const lbMap = sanitizeLeaderboardSessionMap(
        readSessionSwr<Record<string, CachedLeaderboardEntry<LeaderboardCachedPayload>>>(
          LEADERBOARD_SESSION_KEY
        )
      );
      entry = readValidSwrEntry(lbMap, swrKey, userScope);
      if (entry) {
        set((prev) => ({
          leaderboardByKey: { ...prev.leaderboardByKey, [swrKey]: entry! },
        }));
      }
    }

    if (!entry) return null;
    const stale = isLeaderboardEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale: stale,
      isFresh: !stale,
    };
  },

  getCachedSeasonSnapshot: (userId) => {
    const userScope = getEffectiveLeaderboardUserScope(userId);
    const swrKey = buildSeasonSwrKey(userId);
    const state = get();
    let entry = readValidSwrEntry(state.seasonByKey, swrKey, userScope);

    if (!entry && typeof window !== "undefined" && state.hasClientHydrated) {
      const seasonMap = sanitizeSeasonSessionMap(
        readSessionSwr<Record<string, CachedLeaderboardEntry<SeasonPayload>>>(SEASON_SESSION_KEY)
      );
      entry = readValidSwrEntry(seasonMap, swrKey, userScope);
      if (entry) {
        set((prev) => ({
          seasonByKey: { ...prev.seasonByKey, [swrKey]: entry! },
        }));
      }
    }

    if (!entry) return null;
    const stale = isLeaderboardEntryStale(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isStale: stale,
      isFresh: !stale,
    };
  },

  fetchLeaderboard: async ({
    userId,
    period = "week",
    criterion = "xp",
    page = 1,
    limit = 50,
    forceRefresh = false,
    signal: externalSignal,
  }) => {
    if (externalSignal?.aborted) throw createLeaderboardAbortError();

    const normPeriod = normalizeLeaderboardPeriod(period);
    const normCriterion = normalizeLeaderboardCriterion(criterion);
    const userScope = getEffectiveLeaderboardUserScope(userId);
    const swrKey = buildLeaderboardSwrKey({
      userId: userScope,
      period: normPeriod,
      criterion: normCriterion,
      page,
      limit,
    });
    const epoch = activeLeaderboardEpoch;

    const cached = get().getCachedLeaderboardSnapshot({
      userId: userScope,
      period: normPeriod,
      criterion: normCriterion,
      page,
      limit,
    });

    if (!forceRefresh && cached?.isFresh) {
      return {
        ...cached.data,
        fromCache: true,
      };
    }

    const { signal, cleanup } = registerLeaderboardController(externalSignal);
    try {
      const qs = new URLSearchParams({
        period: normPeriod,
        criterion: normCriterion,
      });
      if (page !== 1) qs.set("page", String(page));
      if (limit !== 50) qs.set("limit", String(limit));

      const res = await fetch(`/api/leaderboard?${qs.toString()}`, { signal });
      if (signal.aborted || epoch !== activeLeaderboardEpoch) {
        throw createLeaderboardAbortError();
      }
      const json = await res.json().catch(() => ({}));
      if (signal.aborted || epoch !== activeLeaderboardEpoch) {
        throw createLeaderboardAbortError();
      }

      if (!res.ok) {
        if (cached?.data) {
          return {
            ...cached.data,
            fromCache: true,
            staleFallback: true,
          };
        }
        throw new Error(
          json?.error ||
            "Không thể tải bảng xếp hạng lúc này do hệ thống dữ liệu đang gián đoạn."
        );
      }

      if (!json?.success || !Array.isArray(json.data)) {
        if (cached?.data) {
          return {
            ...cached.data,
            fromCache: true,
            staleFallback: true,
          };
        }
        throw new Error(
          json?.error || "Dữ liệu bảng xếp hạng không hợp lệ."
        );
      }

      const cleanPayload: LeaderboardCachedPayload = {
        leaders: json.data.map((entry: any) => pickLeaderboardCachedItem(entry)),
        currentUser: json.currentUser ? pickLeaderboardCachedItem(json.currentUser) : null,
        period: normPeriod,
        criterion: normCriterion,
        page,
        limit,
      };

      const entry: CachedLeaderboardEntry<LeaderboardCachedPayload> = {
        data: cleanPayload,
        timestamp: Date.now(),
        userId: userScope,
        version: LEADERBOARD_CACHE_VERSION,
      };

      const nextMap = trimSessionSwrMap({ ...get().leaderboardByKey, [swrKey]: entry }, 24);
      set({ leaderboardByKey: nextMap });
      writeSessionSwr(LEADERBOARD_SESSION_KEY, nextMap);

      return {
        ...cleanPayload,
        fromCache: false,
      };
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        throw err;
      }
      if (cached?.data) {
        return {
          ...cached.data,
          fromCache: true,
          staleFallback: true,
        };
      }
      throw err;
    } finally {
      cleanup();
    }
  },

  fetchSeason: async ({ userId, forceRefresh = false, signal: externalSignal } = {}) => {
    if (externalSignal?.aborted) throw createLeaderboardAbortError();

    const userScope = getEffectiveLeaderboardUserScope(userId);
    const swrKey = buildSeasonSwrKey(userScope);
    const epoch = activeLeaderboardEpoch;
    const cached = get().getCachedSeasonSnapshot(userScope);

    if (!forceRefresh && cached?.isFresh) {
      return {
        data: cached.data,
        fromCache: true,
      };
    }

    const { signal, cleanup } = registerLeaderboardController(externalSignal);
    try {
      const res = await fetch("/api/season", {
        credentials: "include",
        cache: "no-store",
        signal,
      });
      if (signal.aborted || epoch !== activeLeaderboardEpoch) {
        throw createLeaderboardAbortError();
      }
      const json = await res.json().catch(() => ({}));
      if (signal.aborted || epoch !== activeLeaderboardEpoch) {
        throw createLeaderboardAbortError();
      }

      if (!res.ok) {
        if (cached?.data) {
          return {
            data: cached.data,
            fromCache: true,
            staleFallback: true,
          };
        }
        throw new Error(json?.error || "Không thể tải bảng xếp hạng mùa giải.");
      }

      const seasonData: SeasonPayload | null = json?.success && json?.data ? json.data : null;
      if (seasonData && seasonData.season && Array.isArray(seasonData.tiers)) {
        const entry: CachedLeaderboardEntry<SeasonPayload> = {
          data: {
            season: seasonData.season,
            tiers: seasonData.tiers,
            me: seasonData.me ?? null,
          },
          timestamp: Date.now(),
          userId: userScope,
          version: LEADERBOARD_CACHE_VERSION,
        };
        const nextMap = trimSessionSwrMap({ ...get().seasonByKey, [swrKey]: entry }, 12);
        set({ seasonByKey: nextMap });
        writeSessionSwr(SEASON_SESSION_KEY, nextMap);
      }

      return {
        data: seasonData,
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

  markLeaderboardCachesStale: () => {
    const nextLb: Record<string, CachedLeaderboardEntry<LeaderboardCachedPayload>> = {};
    for (const [k, entry] of Object.entries(get().leaderboardByKey)) {
      nextLb[k] = { ...entry, timestamp: 0 };
    }
    const nextSeason: Record<string, CachedLeaderboardEntry<SeasonPayload>> = {};
    for (const [k, entry] of Object.entries(get().seasonByKey)) {
      nextSeason[k] = { ...entry, timestamp: 0 };
    }
    set({ leaderboardByKey: nextLb, seasonByKey: nextSeason });
    if (typeof window !== "undefined") {
      writeSessionSwr(LEADERBOARD_SESSION_KEY, nextLb);
      writeSessionSwr(SEASON_SESSION_KEY, nextSeason);
    }
  },

  markSeasonCacheStale: () => {
    const nextSeason: Record<string, CachedLeaderboardEntry<SeasonPayload>> = {};
    for (const [k, entry] of Object.entries(get().seasonByKey)) {
      nextSeason[k] = { ...entry, timestamp: 0 };
    }
    set({ seasonByKey: nextSeason });
    if (typeof window !== "undefined") {
      writeSessionSwr(SEASON_SESSION_KEY, nextSeason);
    }
  },

  invalidateCache: (scope = "all") => {
    activeLeaderboardEpoch += 1;
    abortAllLeaderboardRequests();
    if (scope === "all") {
      didHydrateLeaderboardSession = false;
    }
    if (typeof window !== "undefined") {
      removeSessionSwr(LEADERBOARD_SESSION_KEY);
      removeSessionSwr(SEASON_SESSION_KEY);
    }
    set({
      leaderboardByKey: {},
      seasonByKey: {},
      hasClientHydrated: false,
    });
  },
}));

registerSessionStoreHooks("leaderboardCatalogStore", {
  onPurgeSession: () => {
    const store = useLeaderboardCatalogStore.getState();
    store.invalidateCache("all");
    store.resetSession();
  },
  onAccountChanged: ({ isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && !isSameRealAccountF5) {
      const store = useLeaderboardCatalogStore.getState();
      store.invalidateCache("all");
      store.resetSession();
    }
  },
  onActivityStale: (_userId, scope) => {
    if (scope === "xp" || scope === "time" || scope === "profile") {
      useLeaderboardCatalogStore.getState().markLeaderboardCachesStale();
    }
  },
  onCheckPrefetchFreshness: (cleanHref, endpoint, userId) => {
    if (
      cleanHref !== "/community/leaderboard" &&
      cleanHref !== "/community" &&
      cleanHref !== "/community/friends" &&
      cleanHref !== "/community/groups"
    ) {
      return undefined;
    }
    const scope = userId && userId !== "local_user" ? userId : null;
    const store = useLeaderboardCatalogStore.getState();
    if (endpoint.startsWith("/api/leaderboard")) {
      return Boolean(
        store.getCachedLeaderboardSnapshot({
          userId: scope,
          period: "week",
          criterion: "xp",
        })?.isFresh
      );
    }
    if (cleanHref === "/community/leaderboard" && endpoint.startsWith("/api/season")) {
      return Boolean(store.getCachedSeasonSnapshot(scope)?.isFresh);
    }
    return undefined;
  },
});
