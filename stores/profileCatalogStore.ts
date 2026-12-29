import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";
import type { ProfileOverviewResponse } from "@/features/profile/types";

export const PROFILE_CACHE_VERSION = "v1";
export const PROFILE_STALE_TIME_MS = 5 * 60 * 1000;
export const PROFILE_SESSION_KEY = "xp_swr_profile_v1";

export function isAuthenticatedProfileUser(userId?: string | null): userId is string {
  if (!userId) return false;
  return (
    userId !== "local_user" &&
    userId !== "guest_user" &&
    !userId.startsWith("local_user") &&
    !userId.startsWith("guest")
  );
}

export class ProfileHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ProfileHttpError";
    this.status = status;
  }
}

export interface CachedProfileEntry {
  data: ProfileOverviewResponse;
  timestamp: number;
  userId: string;
  version: string;
}

export interface ProfileCacheSnapshot {
  data: ProfileOverviewResponse;
  timestamp: number;
  isFresh: boolean;
  isStale: boolean;
}

export function buildProfileSwrKey(userId: string): string {
  return `${PROFILE_CACHE_VERSION}__${userId}__overview`;
}

function isEntryFresh(timestamp: number): boolean {
  return timestamp > 0 && Date.now() - timestamp < PROFILE_STALE_TIME_MS;
}

function sanitizeProfileOverviewPayload(raw: unknown): ProfileOverviewResponse | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const profileRaw = obj.profile;
  if (!profileRaw || typeof profileRaw !== "object" || Array.isArray(profileRaw)) {
    return null;
  }

  const p = profileRaw as Record<string, unknown>;
  const id = typeof p.id === "string" ? p.id.trim() : "";
  if (!id) return null;

  const statsRaw = (obj.stats && typeof obj.stats === "object" ? obj.stats : {}) as Record<
    string,
    unknown
  >;
  const skillRaw = (
    obj.skillMinutes && typeof obj.skillMinutes === "object" ? obj.skillMinutes : {}
  ) as Record<string, unknown>;
  const rawEmoji = typeof p.avatarEmoji === "string" ? p.avatarEmoji.trim() : "";
  const sanitizedEmoji = rawEmoji === "🔥" || rawEmoji === "👤" ? "" : rawEmoji;

  const goalRaw =
    obj.studyGoal && typeof obj.studyGoal === "object" && !Array.isArray(obj.studyGoal)
      ? (obj.studyGoal as Record<string, unknown>)
      : null;

  return {
    profile: {
      id,
      username: typeof p.username === "string" ? p.username : "",
      fullName: typeof p.fullName === "string" && p.fullName ? p.fullName : "Học viên XP Voca",
      email: typeof p.email === "string" ? p.email : "",
      level: Math.max(1, Number(p.level) || 1),
      totalXp: Math.max(0, Number(p.totalXp) || 0),
      currentStreak: Math.max(0, Number(p.currentStreak) || 0),
      longestStreak: Math.max(0, Number(p.longestStreak) || 0),
      minutesStudied: Math.max(0, Number(p.minutesStudied) || 0),
      avatarEmoji: sanitizedEmoji,
      avatarUrl: typeof p.avatarUrl === "string" ? p.avatarUrl : null,
      bio: typeof p.bio === "string" ? p.bio : "",
      preferences:
        p.preferences && typeof p.preferences === "object" && !Array.isArray(p.preferences)
          ? (p.preferences as Record<string, unknown>)
          : null,
      title: typeof p.title === "string" && p.title ? p.title : "Tân Binh",
      coins: Math.max(0, Number(p.coins) || 0),
      streakFreezes: Math.max(0, Number(p.streakFreezes) || 0),
      role: typeof p.role === "string" && p.role ? p.role : "USER",
      isPremium: Boolean(p.isPremium),
      premiumTier: typeof p.premiumTier === "string" ? p.premiumTier : null,
      activeAvatarFrame: typeof p.activeAvatarFrame === "string" ? p.activeAvatarFrame : null,
      activeChatBubble: typeof p.activeChatBubble === "string" ? p.activeChatBubble : null,
      doubleXpUntil: typeof p.doubleXpUntil === "string" ? p.doubleXpUntil : null,
      wordsLearned: Math.max(0, Number(p.wordsLearned) || 0),
    },
    stats: {
      wordsLearned: Math.max(0, Number(statsRaw.wordsLearned) || 0),
      examsCompleted: Math.max(0, Number(statsRaw.examsCompleted) || 0),
      pvpMatches: Math.max(0, Number(statsRaw.pvpMatches) || 0),
      pvpWins: Math.max(0, Number(statsRaw.pvpWins) || 0),
      listeningCompleted: Math.max(0, Number(statsRaw.listeningCompleted) || 0),
      friendsCount: Math.max(0, Number(statsRaw.friendsCount) || 0),
      shopPurchasesCount: Math.max(0, Number(statsRaw.shopPurchasesCount) || 0),
    },
    skillMinutes: {
      dictation: Math.max(0, Number(skillRaw.dictation) || 0),
      shadowing: Math.max(0, Number(skillRaw.shadowing) || 0),
      speaking: Math.max(0, Number(skillRaw.speaking) || 0),
      vocab: Math.max(0, Number(skillRaw.vocab) || 0),
      writing: Math.max(0, Number(skillRaw.writing) || 0),
    },
    achievements: Array.isArray(obj.achievements) ? (obj.achievements as ProfileOverviewResponse["achievements"]) : [],
    unlockedAchievementsCount: Math.max(0, Number(obj.unlockedAchievementsCount) || 0),
    titleProgression: Array.isArray(obj.titleProgression)
      ? (obj.titleProgression as ProfileOverviewResponse["titleProgression"])
      : [],
    inventory: Array.isArray(obj.inventory)
      ? (obj.inventory as ProfileOverviewResponse["inventory"])
      : [],
    studyGoal: goalRaw
      ? {
          targetExam: typeof goalRaw.targetExam === "string" ? goalRaw.targetExam : "",
          targetScore: typeof goalRaw.targetScore === "number" ? goalRaw.targetScore : null,
          targetDate: typeof goalRaw.targetDate === "string" ? goalRaw.targetDate : null,
          currentLevel: typeof goalRaw.currentLevel === "string" ? goalRaw.currentLevel : null,
          weeklyHours: Math.max(0, Number(goalRaw.weeklyHours) || 0),
          dailyMinutesTarget: Math.max(15, Number(goalRaw.dailyMinutesTarget) || 15),
        }
      : null,
  };
}

/**
 * Strips PII (`email`, `preferences`) before persisting profile overview snapshot to `sessionStorage`.
 */
function stripProfilePiiForSessionStorage(
  overview: ProfileOverviewResponse
): ProfileOverviewResponse {
  return {
    ...overview,
    profile: {
      ...overview.profile,
      email: "",
      preferences: null,
    },
  };
}

function sanitizeProfileSessionMap(
  raw: Record<string, CachedProfileEntry> | null
): Record<string, CachedProfileEntry> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedProfileEntry> = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version !== PROFILE_CACHE_VERSION) continue;
    const sanitized = sanitizeProfileOverviewPayload(entry.data);
    if (!sanitized) continue;
    const ownerId =
      typeof entry.userId === "string" && isAuthenticatedProfileUser(entry.userId)
        ? entry.userId
        : sanitized.profile.id;
    if (!isAuthenticatedProfileUser(ownerId)) continue;
    const expectedKey = buildProfileSwrKey(ownerId);
    if (k !== expectedKey) continue;
    clean[expectedKey] = {
      data: stripProfilePiiForSessionStorage(sanitized),
      timestamp: Number(entry.timestamp) || 0,
      userId: ownerId,
      version: PROFILE_CACHE_VERSION,
    };
  }
  return trimSessionSwrMap(clean, 8);
}

function writeSanitizedProfileSessionMap(map: Record<string, CachedProfileEntry>): void {
  if (typeof window === "undefined") return;
  const serialized: Record<string, CachedProfileEntry> = {};
  for (const [k, entry] of Object.entries(map)) {
    serialized[k] = {
      ...entry,
      data: stripProfilePiiForSessionStorage(entry.data),
    };
  }
  writeSessionSwr(PROFILE_SESSION_KEY, trimSessionSwrMap(serialized, 8));
}

function readValidEntry(
  map: Record<string, CachedProfileEntry> | undefined,
  userId?: string | null
): CachedProfileEntry | null {
  if (!isAuthenticatedProfileUser(userId)) return null;
  const key = buildProfileSwrKey(userId);
  const entry = map?.[key];
  if (!entry || typeof entry !== "object" || !entry.data) return null;
  if (entry.version !== PROFILE_CACHE_VERSION) return null;
  if (entry.userId !== userId) return null;
  return entry;
}

function createProfileAbortError(): Error {
  const err = new Error("Aborted");
  err.name = "AbortError";
  return err;
}

let activeProfileEpoch = 0;
let didHydrateProfileSession = false;
const activeProfileControllers = new Set<AbortController>();

function registerProfileController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeProfileControllers.add(controller);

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
      activeProfileControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

function abortAllProfileRequests(): void {
  for (const ctrl of activeProfileControllers) {
    try {
      ctrl.abort();
    } catch {}
  }
  activeProfileControllers.clear();
}

export interface ProfileCatalogStoreState {
  hasClientHydrated: boolean;
  overviewByUser: Record<string, CachedProfileEntry>;

  hydrateProfileSessionCache: () => void;
  markClientHydrated: () => void;

  getCachedProfileSnapshot: (userId?: string | null) => ProfileCacheSnapshot | null;

  fetchProfileOverview: (params?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<{
    data: ProfileOverviewResponse | null;
    fromCache: boolean;
    staleFallback?: boolean;
    errorMessage?: string;
  }>;

  markProfileOverviewStale: (userId?: string | null) => void;
  invalidateCache: (scope?: "all" | "session") => void;
}

export const useProfileCatalogStore = create<ProfileCatalogStoreState>((set, get) => ({
  hasClientHydrated: false,
  overviewByUser: {},

  hydrateProfileSessionCache: () => {
    if (typeof window === "undefined") return;
    if (didHydrateProfileSession && get().hasClientHydrated) return;
    didHydrateProfileSession = true;

    const stored = sanitizeProfileSessionMap(
      readSessionSwr<Record<string, CachedProfileEntry>>(PROFILE_SESSION_KEY)
    );
    if (Object.keys(stored).length > 0) {
      set((state) => ({
        overviewByUser: { ...stored, ...state.overviewByUser },
      }));
    }
  },

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  getCachedProfileSnapshot: (userId) => {
    const entry = readValidEntry(get().overviewByUser, userId);
    if (!entry) return null;
    const fresh = isEntryFresh(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isFresh: fresh,
      isStale: !fresh,
    };
  },

  fetchProfileOverview: async (params = {}) => {
    const userId = params.userId;
    if (!isAuthenticatedProfileUser(userId)) {
      return { data: null, fromCache: true };
    }

    const cached = readValidEntry(get().overviewByUser, userId);
    if (!params.forceRefresh && cached && isEntryFresh(cached.timestamp)) {
      return { data: cached.data, fromCache: true };
    }

    const requestEpoch = activeProfileEpoch;
    const { signal, cleanup } = registerProfileController(params.signal);

    try {
      const res = await fetch("/api/user/profile/overview", {
        credentials: "same-origin",
        signal,
      });
      const json = await res.json().catch(() => null);

      if (signal.aborted || requestEpoch !== activeProfileEpoch) {
        throw createProfileAbortError();
      }

      if (!res.ok || !json?.success || !json?.data) {
        const errMessage =
          (typeof json?.error === "string" && json.error) ||
          (res.status === 503
            ? "Máy chủ cơ sở dữ liệu tạm thời gián đoạn (503). Vui lòng thử lại sau."
            : res.status === 429
            ? "Bạn gửi yêu cầu quá nhanh. Vui lòng đợi giây lát."
            : "Không thể tải dữ liệu hồ sơ từ máy chủ lúc này.");
        if (cached?.data) {
          return {
            data: cached.data,
            fromCache: true,
            staleFallback: true,
            errorMessage: errMessage,
          };
        }
        throw new ProfileHttpError(res.status || 500, errMessage);
      }

      const payload = sanitizeProfileOverviewPayload(json.data);
      if (!payload) {
        if (cached?.data) {
          return {
            data: cached.data,
            fromCache: true,
            staleFallback: true,
            errorMessage: "Dữ liệu hồ sơ trả về chưa hợp lệ.",
          };
        }
        throw new ProfileHttpError(500, "Dữ liệu hồ sơ trả về chưa hợp lệ.");
      }

      if (payload.profile.id !== userId) {
        throw createProfileAbortError();
      }

      const key = buildProfileSwrKey(userId);
      const entry: CachedProfileEntry = {
        data: payload,
        timestamp: Date.now(),
        userId,
        version: PROFILE_CACHE_VERSION,
      };

      const nextMap = trimSessionSwrMap(
        { ...get().overviewByUser, [key]: entry },
        8
      );
      set({ overviewByUser: nextMap });
      writeSanitizedProfileSessionMap(nextMap);

      return { data: payload, fromCache: false };
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        throw err;
      }
      const errMessage =
        err instanceof Error && err.message
          ? err.message
          : "Không thể kết nối máy chủ để tải dữ liệu hồ sơ.";
      if (cached?.data) {
        return {
          data: cached.data,
          fromCache: true,
          staleFallback: true,
          errorMessage: errMessage,
        };
      }
      if (err instanceof ProfileHttpError) {
        throw err;
      }
      throw new ProfileHttpError(500, errMessage);
    } finally {
      cleanup();
    }
  },

  markProfileOverviewStale: (userId) => {
    const targetUserId = isAuthenticatedProfileUser(userId) ? userId : null;
    const current = get().overviewByUser;
    const nextMap: Record<string, CachedProfileEntry> = {};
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

    set({ overviewByUser: nextMap });
    writeSanitizedProfileSessionMap(nextMap);
  },

  invalidateCache: (scope = "all") => {
    activeProfileEpoch += 1;
    abortAllProfileRequests();
    didHydrateProfileSession = false;
    if (typeof window !== "undefined") {
      removeSessionSwr(PROFILE_SESSION_KEY);
    }
    set((state) => ({
      overviewByUser: {},
      hasClientHydrated: scope === "all" ? false : state.hasClientHydrated,
    }));
  },
}));

registerSessionStoreHooks("profileCatalogStore", {
  onPurgeSession: () => {
    useProfileCatalogStore.getState().invalidateCache("session");
  },
  onAccountChanged: ({ isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && !isSameRealAccountF5) {
      useProfileCatalogStore.getState().invalidateCache("session");
    }
  },
  onActivityStale: (userId) => {
    useProfileCatalogStore.getState().markProfileOverviewStale(userId);
  },
  onCheckPrefetchFreshness: (cleanHref, endpoint, userId) => {
    if (
      (cleanHref === "/profile" || cleanHref === "/profile/achievements") &&
      endpoint.startsWith("/api/user/profile/overview")
    ) {
      return Boolean(
        useProfileCatalogStore.getState().getCachedProfileSnapshot(userId)?.isFresh
      );
    }
    return undefined;
  },
});
