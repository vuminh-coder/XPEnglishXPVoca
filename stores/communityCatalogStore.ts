import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";
import type {
  Comment,
  FriendRequest,
  FriendSuggestion,
  FriendUser,
  Post,
  StudyGroup,
} from "@/features/community/types";

export const COMMUNITY_CACHE_VERSION = "v1";
export const COMMUNITY_STALE_TIME_MS = 5 * 60 * 1000;

export const COMMUNITY_FEED_SESSION_KEY = "xp_swr_community_feed_v1";
export const COMMUNITY_FRIENDS_SESSION_KEY = "xp_swr_community_friends_v1";
export const COMMUNITY_GROUPS_SESSION_KEY = "xp_swr_community_groups_v1";

const MAX_FEED_SESSION_ENTRIES = 6;
const MAX_FRIENDS_SESSION_ENTRIES = 6;
const MAX_GROUPS_SESSION_ENTRIES = 6;
const MAX_SESSION_POSTS = 30;
const MAX_SESSION_COMMENTS_PER_POST = 12;

export function isAuthenticatedCommunityUser(userId?: string | null): userId is string {
  if (!userId) return false;
  return (
    userId !== "local_user" &&
    userId !== "guest_user" &&
    !userId.startsWith("local_user") &&
    !userId.startsWith("guest")
  );
}

export function resolveCommunityScope(userId?: string | null): string {
  return isAuthenticatedCommunityUser(userId) ? userId : "guest";
}

export function buildFeedSwrKey(userId?: string | null): string {
  return `${COMMUNITY_CACHE_VERSION}__${resolveCommunityScope(userId)}__feed`;
}

export function buildFriendsSwrKey(userId: string): string {
  return `${COMMUNITY_CACHE_VERSION}__${userId}__friends`;
}

export function buildGroupsSwrKey(userId?: string | null): string {
  return `${COMMUNITY_CACHE_VERSION}__${resolveCommunityScope(userId)}__groups`;
}

export class CommunityHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "CommunityHttpError";
    this.status = status;
  }
}

export interface FriendsBundlePayload {
  friends: FriendUser[];
  pendingRequests: FriendRequest[];
  suggestions: FriendSuggestion[];
}

export type CachedStudyGroup = StudyGroup & {
  themeName?: string;
};

export interface CachedCommunityEntry<T> {
  data: T;
  timestamp: number;
  userId: string;
  version: string;
}

export interface CommunityCacheSnapshot<T> {
  data: T;
  timestamp: number;
  isFresh: boolean;
  isStale: boolean;
}

function isEntryFresh(timestamp: number): boolean {
  return timestamp > 0 && Date.now() - timestamp < COMMUNITY_STALE_TIME_MS;
}

function sanitizeAvatarEmoji(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return trimmed === "🔥" || trimmed === "👤" ? "" : trimmed;
}

function sanitizeComment(raw: unknown): Comment | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const c = raw as Record<string, unknown>;
  const id = typeof c.id === "string" ? c.id.trim() : "";
  if (!id) return null;
  return {
    id,
    author: typeof c.author === "string" && c.author ? c.author : "Học viên XP",
    avatar: typeof c.avatar === "string" && c.avatar ? c.avatar : undefined,
    avatarEmoji: sanitizeAvatarEmoji(c.avatarEmoji),
    content: typeof c.content === "string" ? c.content : "",
    ...(typeof c.createdAt === "string" && c.createdAt ? { createdAt: c.createdAt } : {}),
    timeAgo: typeof c.timeAgo === "string" && c.timeAgo ? c.timeAgo : "Vừa xong",
  };
}

export function sanitizePost(raw: unknown, maxComments?: number): Post | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const p = raw as Record<string, unknown>;
  const id = typeof p.id === "string" ? p.id.trim() : "";
  if (!id) return null;

  const rawComments = Array.isArray(p.comments) ? p.comments : [];
  const slicedComments =
    typeof maxComments === "number" ? rawComments.slice(0, maxComments) : rawComments;
  const comments: Comment[] = [];
  for (const item of slicedComments) {
    const clean = sanitizeComment(item);
    if (clean) comments.push(clean);
  }

  const vocabTags = Array.isArray(p.vocabTags)
    ? p.vocabTags.filter((t): t is string => typeof t === "string" && t.length > 0).slice(0, 12)
    : [];

  return {
    id,
    author: typeof p.author === "string" && p.author ? p.author : "Học viên XP",
    authorAvatar: typeof p.authorAvatar === "string" && p.authorAvatar ? p.authorAvatar : undefined,
    avatar: typeof p.avatar === "string" && p.avatar ? p.avatar : undefined,
    avatarEmoji: sanitizeAvatarEmoji(p.avatarEmoji),
    meta: typeof p.meta === "string" ? p.meta : "",
    content: typeof p.content === "string" ? p.content : "",
    vocabTags,
    likes: Math.max(0, Number(p.likes) || 0),
    commentsCount: Math.max(comments.length, Number(p.commentsCount) || 0),
    liked: Boolean(p.liked),
    comments,
    ...(typeof p.createdAt === "string" && p.createdAt ? { createdAt: p.createdAt } : {}),
  };
}

function sanitizePostList(raw: unknown, forSessionStorage = false): Post[] | null {
  if (!Array.isArray(raw)) return null;
  const subset = forSessionStorage ? raw.slice(0, MAX_SESSION_POSTS) : raw;
  const clean: Post[] = [];
  for (const item of subset) {
    const post = sanitizePost(item, forSessionStorage ? MAX_SESSION_COMMENTS_PER_POST : undefined);
    if (post) clean.push(post);
  }
  return clean;
}

function sanitizeFriendUser(raw: unknown): FriendUser | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const f = raw as Record<string, unknown>;
  const id = typeof f.id === "string" ? f.id.trim() : "";
  if (!id) return null;
  return {
    id,
    username: typeof f.username === "string" ? f.username : undefined,
    fullName: typeof f.fullName === "string" && f.fullName ? f.fullName : "Học viên XP",
    avatar: typeof f.avatar === "string" ? f.avatar : undefined,
    avatarUrl: typeof f.avatarUrl === "string" ? f.avatarUrl : undefined,
    imageUrl: typeof f.imageUrl === "string" ? f.imageUrl : undefined,
    avatarEmoji: sanitizeAvatarEmoji(f.avatarEmoji),
    level: Math.max(1, Number(f.level) || 1),
    xp: Math.max(0, Number(f.xp) || 0),
    title: typeof f.title === "string" ? f.title : undefined,
  };
}

function sanitizeFriendRequest(raw: unknown): FriendRequest | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === "string" ? r.id.trim() : "";
  if (!id) return null;

  const senderRaw =
    r.sender && typeof r.sender === "object" && !Array.isArray(r.sender)
      ? (r.sender as Record<string, unknown>)
      : r;
  const senderId = typeof senderRaw.id === "string" && senderRaw.id.trim() ? senderRaw.id.trim() : id;

  return {
    id,
    sender: {
      id: senderId,
      fullName:
        typeof senderRaw.fullName === "string" && senderRaw.fullName
          ? senderRaw.fullName
          : typeof senderRaw.username === "string" && senderRaw.username
          ? senderRaw.username
          : "Học viên XP",
      username: typeof senderRaw.username === "string" ? senderRaw.username : undefined,
      avatar: typeof senderRaw.avatar === "string" ? senderRaw.avatar : undefined,
      avatarUrl: typeof senderRaw.avatarUrl === "string" ? senderRaw.avatarUrl : undefined,
      imageUrl: typeof senderRaw.imageUrl === "string" ? senderRaw.imageUrl : undefined,
      avatarEmoji: sanitizeAvatarEmoji(senderRaw.avatarEmoji),
    },
  };
}

function sanitizeFriendSuggestion(raw: unknown): FriendSuggestion | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const s = raw as Record<string, unknown>;
  const id = typeof s.id === "string" ? s.id.trim() : "";
  if (!id) return null;
  return {
    id,
    username: typeof s.username === "string" ? s.username : undefined,
    fullName: typeof s.fullName === "string" && s.fullName ? s.fullName : "Học viên XP",
    avatar: typeof s.avatar === "string" ? s.avatar : undefined,
    avatarUrl: typeof s.avatarUrl === "string" ? s.avatarUrl : undefined,
    imageUrl: typeof s.imageUrl === "string" ? s.imageUrl : undefined,
    avatarEmoji: sanitizeAvatarEmoji(s.avatarEmoji),
    level: Math.max(1, Number(s.level) || 1),
    title: typeof s.title === "string" ? s.title : undefined,
  };
}

function sanitizeFriendsBundle(raw: unknown): FriendsBundlePayload | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const b = raw as Record<string, unknown>;
  if (!Array.isArray(b.friends) && !Array.isArray(b.pendingRequests) && !Array.isArray(b.suggestions)) {
    return null;
  }

  const friends: FriendUser[] = [];
  if (Array.isArray(b.friends)) {
    for (const item of b.friends) {
      const clean = sanitizeFriendUser(item);
      if (clean) friends.push(clean);
    }
  }

  const pendingRequests: FriendRequest[] = [];
  if (Array.isArray(b.pendingRequests)) {
    for (const item of b.pendingRequests) {
      const clean = sanitizeFriendRequest(item);
      if (clean) pendingRequests.push(clean);
    }
  }

  const suggestions: FriendSuggestion[] = [];
  if (Array.isArray(b.suggestions)) {
    for (const item of b.suggestions) {
      const clean = sanitizeFriendSuggestion(item);
      if (clean) suggestions.push(clean);
    }
  }

  return { friends, pendingRequests, suggestions };
}

export function sanitizeStudyGroup(raw: unknown): CachedStudyGroup | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const g = raw as Record<string, unknown>;
  const id = typeof g.id === "string" ? g.id.trim() : "";
  if (!id) return null;
  const themeName = typeof g.themeName === "string" && g.themeName ? g.themeName : undefined;
  return {
    id,
    name: typeof g.name === "string" && g.name ? g.name : "Câu lạc bộ XP",
    description: typeof g.description === "string" ? g.description : "",
    memberCount: Math.max(0, Number(g.memberCount) || 0),
    tag: typeof g.tag === "string" && g.tag ? g.tag : themeName || "Cộng đồng",
    ...(themeName ? { themeName } : {}),
    joined: Boolean(g.joined),
    ...(typeof g.xpRequirement === "number" ? { xpRequirement: g.xpRequirement } : {}),
  };
}

function sanitizeGroupList(raw: unknown): CachedStudyGroup[] | null {
  if (!Array.isArray(raw)) return null;
  const clean: CachedStudyGroup[] = [];
  for (const item of raw) {
    const group = sanitizeStudyGroup(item);
    if (group) clean.push(group);
  }
  return clean;
}

function sanitizeFeedSessionMap(
  raw: Record<string, CachedCommunityEntry<Post[]>> | null
): Record<string, CachedCommunityEntry<Post[]>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedCommunityEntry<Post[]>> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version && entry.version !== COMMUNITY_CACHE_VERSION) continue;
    const scope = typeof entry.userId === "string" && entry.userId ? entry.userId : "guest";
    const expectedKey = buildFeedSwrKey(scope === "guest" ? null : scope);
    if (key !== expectedKey) continue;
    const posts = sanitizePostList(entry.data, true);
    if (!posts) continue;
    clean[key] = {
      data: posts,
      timestamp: Number(entry.timestamp) || 0,
      userId: scope,
      version: COMMUNITY_CACHE_VERSION,
    };
  }
  return trimSessionSwrMap(clean, MAX_FEED_SESSION_ENTRIES);
}

function sanitizeFriendsSessionMap(
  raw: Record<string, CachedCommunityEntry<FriendsBundlePayload>> | null
): Record<string, CachedCommunityEntry<FriendsBundlePayload>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedCommunityEntry<FriendsBundlePayload>> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version && entry.version !== COMMUNITY_CACHE_VERSION) continue;
    if (!isAuthenticatedCommunityUser(entry.userId)) continue;
    if (key !== buildFriendsSwrKey(entry.userId)) continue;
    const bundle = sanitizeFriendsBundle(entry.data);
    if (!bundle) continue;
    clean[key] = {
      data: bundle,
      timestamp: Number(entry.timestamp) || 0,
      userId: entry.userId,
      version: COMMUNITY_CACHE_VERSION,
    };
  }
  return trimSessionSwrMap(clean, MAX_FRIENDS_SESSION_ENTRIES);
}

function sanitizeGroupsSessionMap(
  raw: Record<string, CachedCommunityEntry<CachedStudyGroup[]>> | null
): Record<string, CachedCommunityEntry<CachedStudyGroup[]>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedCommunityEntry<CachedStudyGroup[]>> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version && entry.version !== COMMUNITY_CACHE_VERSION) continue;
    const scope = typeof entry.userId === "string" && entry.userId ? entry.userId : "guest";
    const expectedKey = buildGroupsSwrKey(scope === "guest" ? null : scope);
    if (key !== expectedKey) continue;
    const groups = sanitizeGroupList(entry.data);
    if (!groups) continue;
    clean[key] = {
      data: groups,
      timestamp: Number(entry.timestamp) || 0,
      userId: scope,
      version: COMMUNITY_CACHE_VERSION,
    };
  }
  return trimSessionSwrMap(clean, MAX_GROUPS_SESSION_ENTRIES);
}

function writeFeedSessionMap(map: Record<string, CachedCommunityEntry<Post[]>>): void {
  if (typeof window === "undefined") return;
  const serialized: Record<string, CachedCommunityEntry<Post[]>> = {};
  for (const [key, entry] of Object.entries(map)) {
    const cleanPosts = sanitizePostList(entry.data, true);
    if (!cleanPosts) continue;
    serialized[key] = {
      data: cleanPosts,
      timestamp: entry.timestamp,
      userId: entry.userId,
      version: COMMUNITY_CACHE_VERSION,
    };
  }
  writeSessionSwr(
    COMMUNITY_FEED_SESSION_KEY,
    trimSessionSwrMap(serialized, MAX_FEED_SESSION_ENTRIES)
  );
}

function writeFriendsSessionMap(
  map: Record<string, CachedCommunityEntry<FriendsBundlePayload>>
): void {
  if (typeof window === "undefined") return;
  const serialized: Record<string, CachedCommunityEntry<FriendsBundlePayload>> = {};
  for (const [key, entry] of Object.entries(map)) {
    if (!isAuthenticatedCommunityUser(entry.userId)) continue;
    const bundle = sanitizeFriendsBundle(entry.data);
    if (!bundle) continue;
    serialized[key] = {
      data: bundle,
      timestamp: entry.timestamp,
      userId: entry.userId,
      version: COMMUNITY_CACHE_VERSION,
    };
  }
  writeSessionSwr(
    COMMUNITY_FRIENDS_SESSION_KEY,
    trimSessionSwrMap(serialized, MAX_FRIENDS_SESSION_ENTRIES)
  );
}

function writeGroupsSessionMap(
  map: Record<string, CachedCommunityEntry<CachedStudyGroup[]>>
): void {
  if (typeof window === "undefined") return;
  const serialized: Record<string, CachedCommunityEntry<CachedStudyGroup[]>> = {};
  for (const [key, entry] of Object.entries(map)) {
    const cleanGroups = sanitizeGroupList(entry.data);
    if (!cleanGroups) continue;
    serialized[key] = {
      data: cleanGroups,
      timestamp: entry.timestamp,
      userId: entry.userId,
      version: COMMUNITY_CACHE_VERSION,
    };
  }
  writeSessionSwr(
    COMMUNITY_GROUPS_SESSION_KEY,
    trimSessionSwrMap(serialized, MAX_GROUPS_SESSION_ENTRIES)
  );
}

function createAbortError(): Error {
  const err = new Error("Aborted");
  err.name = "AbortError";
  return err;
}

let activeCommunityEpoch = 0;
let didHydrateCommunitySession = false;
const activeCommunityControllers = new Set<AbortController>();
const inFlightFeedRequests = new Map<
  string,
  Promise<{ data: Post[]; fromCache: boolean; staleFallback?: boolean; errorMessage?: string }>
>();
const inFlightFriendsRequests = new Map<
  string,
  Promise<{
    data: FriendsBundlePayload | null;
    fromCache: boolean;
    staleFallback?: boolean;
    errorMessage?: string;
  }>
>();
const inFlightGroupsRequests = new Map<
  string,
  Promise<{
    data: CachedStudyGroup[];
    fromCache: boolean;
    staleFallback?: boolean;
    errorMessage?: string;
  }>
>();

function registerCommunityController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeCommunityControllers.add(controller);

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
      activeCommunityControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

function abortAllCommunityRequests(): void {
  for (const ctrl of activeCommunityControllers) {
    try {
      ctrl.abort();
    } catch {}
  }
  activeCommunityControllers.clear();
  inFlightFeedRequests.clear();
  inFlightFriendsRequests.clear();
  inFlightGroupsRequests.clear();
}

export interface CommunityCatalogStoreState {
  hasClientHydrated: boolean;
  feedByScope: Record<string, CachedCommunityEntry<Post[]>>;
  friendsByUser: Record<string, CachedCommunityEntry<FriendsBundlePayload>>;
  groupsByScope: Record<string, CachedCommunityEntry<CachedStudyGroup[]>>;

  hydrateCommunitySessionCache: () => void;
  markClientHydrated: () => void;

  getCachedFeedSnapshot: (userId?: string | null) => CommunityCacheSnapshot<Post[]> | null;
  getCachedFriendsSnapshot: (
    userId?: string | null
  ) => CommunityCacheSnapshot<FriendsBundlePayload> | null;
  getCachedGroupsSnapshot: (
    userId?: string | null
  ) => CommunityCacheSnapshot<CachedStudyGroup[]> | null;

  fetchFeedPosts: (params?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<{
    data: Post[];
    fromCache: boolean;
    staleFallback?: boolean;
    errorMessage?: string;
  }>;

  fetchFriendsBundle: (params?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<{
    data: FriendsBundlePayload | null;
    fromCache: boolean;
    staleFallback?: boolean;
    errorMessage?: string;
  }>;

  fetchGroupsList: (params?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<{
    data: CachedStudyGroup[];
    fromCache: boolean;
    staleFallback?: boolean;
    errorMessage?: string;
  }>;

  setFeedPostsForScope: (
    userId: string | null | undefined,
    updater: Post[] | ((prev: Post[]) => Post[]),
    options?: { persistSession?: boolean; touchTimestamp?: boolean }
  ) => void;

  setFriendsBundleForUser: (
    userId: string | null | undefined,
    updater:
      | FriendsBundlePayload
      | ((prev: FriendsBundlePayload) => FriendsBundlePayload),
    options?: { persistSession?: boolean; touchTimestamp?: boolean }
  ) => void;

  setGroupsForScope: (
    userId: string | null | undefined,
    updater: CachedStudyGroup[] | ((prev: CachedStudyGroup[]) => CachedStudyGroup[]),
    options?: { persistSession?: boolean; touchTimestamp?: boolean }
  ) => void;

  markFeedStale: (userId?: string | null) => void;
  markFriendsStale: (userId?: string | null) => void;
  markGroupsStale: (userId?: string | null) => void;
  invalidateCache: (scope?: "all" | "session") => void;
}

export const useCommunityCatalogStore = create<CommunityCatalogStoreState>((set, get) => ({
  hasClientHydrated: false,
  feedByScope: {},
  friendsByUser: {},
  groupsByScope: {},

  hydrateCommunitySessionCache: () => {
    if (typeof window === "undefined") return;
    if (didHydrateCommunitySession && get().hasClientHydrated) return;
    didHydrateCommunitySession = true;

    const storedFeed = sanitizeFeedSessionMap(
      readSessionSwr<Record<string, CachedCommunityEntry<Post[]>>>(COMMUNITY_FEED_SESSION_KEY)
    );
    const storedFriends = sanitizeFriendsSessionMap(
      readSessionSwr<Record<string, CachedCommunityEntry<FriendsBundlePayload>>>(
        COMMUNITY_FRIENDS_SESSION_KEY
      )
    );
    const storedGroups = sanitizeGroupsSessionMap(
      readSessionSwr<Record<string, CachedCommunityEntry<CachedStudyGroup[]>>>(
        COMMUNITY_GROUPS_SESSION_KEY
      )
    );

    if (
      Object.keys(storedFeed).length > 0 ||
      Object.keys(storedFriends).length > 0 ||
      Object.keys(storedGroups).length > 0
    ) {
      set((state) => ({
        feedByScope: { ...storedFeed, ...state.feedByScope },
        friendsByUser: { ...storedFriends, ...state.friendsByUser },
        groupsByScope: { ...storedGroups, ...state.groupsByScope },
      }));
    }
  },

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  getCachedFeedSnapshot: (userId) => {
    const key = buildFeedSwrKey(userId);
    const entry = get().feedByScope[key];
    if (!entry || entry.version !== COMMUNITY_CACHE_VERSION) return null;
    const fresh = isEntryFresh(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isFresh: fresh,
      isStale: !fresh,
    };
  },

  getCachedFriendsSnapshot: (userId) => {
    if (!isAuthenticatedCommunityUser(userId)) return null;
    const key = buildFriendsSwrKey(userId);
    const entry = get().friendsByUser[key];
    if (!entry || entry.version !== COMMUNITY_CACHE_VERSION) return null;
    const fresh = isEntryFresh(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isFresh: fresh,
      isStale: !fresh,
    };
  },

  getCachedGroupsSnapshot: (userId) => {
    const key = buildGroupsSwrKey(userId);
    const entry = get().groupsByScope[key];
    if (!entry || entry.version !== COMMUNITY_CACHE_VERSION) return null;
    const fresh = isEntryFresh(entry.timestamp);
    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isFresh: fresh,
      isStale: !fresh,
    };
  },

  fetchFeedPosts: async (params = {}) => {
    const userScope = resolveCommunityScope(params.userId);
    const key = buildFeedSwrKey(params.userId);
    const cached = get().getCachedFeedSnapshot(params.userId);

    if (!params.forceRefresh && cached?.isFresh) {
      return { data: cached.data, fromCache: true };
    }

    const requestEpoch = activeCommunityEpoch;
    const inFlightKey = `${requestEpoch}::${key}`;
    const existingFlight = !params.forceRefresh ? inFlightFeedRequests.get(inFlightKey) : undefined;
    if (existingFlight) {
      return existingFlight;
    }

    const { signal, cleanup } = registerCommunityController(params.signal);

    const promise = (async () => {
      try {
        const res = await fetch("/api/posts", { signal });
        const json = await res.json().catch(() => ({}));

        if (signal.aborted || requestEpoch !== activeCommunityEpoch) {
          throw createAbortError();
        }

        if (!res.ok || !json?.success || !Array.isArray(json.data)) {
          const errMessage =
            (typeof json?.error === "string" && json.error) ||
            (res.status === 503
              ? "Máy chủ cơ sở dữ liệu tạm thời gián đoạn (503). Vui lòng thử lại."
              : "Không thể tải bảng tin cộng đồng.");

          if (cached?.data) {
            return {
              data: cached.data,
              fromCache: true,
              staleFallback: true,
              errorMessage: errMessage,
            };
          }
          throw new CommunityHttpError(res.status || 500, errMessage);
        }

        const cleanPosts = sanitizePostList(json.data, false) ?? [];
        const entry: CachedCommunityEntry<Post[]> = {
          data: cleanPosts,
          timestamp: Date.now(),
          userId: userScope,
          version: COMMUNITY_CACHE_VERSION,
        };

        const nextMap = trimSessionSwrMap(
          { ...get().feedByScope, [key]: entry },
          MAX_FEED_SESSION_ENTRIES
        );
        set({ feedByScope: nextMap });
        writeFeedSessionMap(nextMap);

        return { data: cleanPosts, fromCache: false };
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") {
          throw err;
        }
        const errMessage =
          err instanceof Error && err.message
            ? err.message
            : "Không thể tải bảng tin cộng đồng lúc này.";
        if (cached?.data) {
          return {
            data: cached.data,
            fromCache: true,
            staleFallback: true,
            errorMessage: errMessage,
          };
        }
        if (err instanceof CommunityHttpError) {
          throw err;
        }
        throw new CommunityHttpError(500, errMessage);
      } finally {
        cleanup();
        inFlightFeedRequests.delete(inFlightKey);
      }
    })();

    inFlightFeedRequests.set(inFlightKey, promise);
    return promise;
  },

  fetchFriendsBundle: async (params = {}) => {
    const userId = params.userId;
    if (!isAuthenticatedCommunityUser(userId)) {
      return { data: null, fromCache: true };
    }

    const key = buildFriendsSwrKey(userId);
    const cached = get().getCachedFriendsSnapshot(userId);

    if (!params.forceRefresh && cached?.isFresh) {
      return { data: cached.data, fromCache: true };
    }

    const requestEpoch = activeCommunityEpoch;
    const inFlightKey = `${requestEpoch}::${key}`;
    const existingFlight = !params.forceRefresh ? inFlightFriendsRequests.get(inFlightKey) : undefined;
    if (existingFlight) {
      return existingFlight;
    }

    const { signal, cleanup } = registerCommunityController(params.signal);

    const promise = (async () => {
      try {
        const [resFriends, resReqs, resSuggs] = await Promise.all([
          fetch("/api/friends", { signal }),
          fetch("/api/friends/requests", { signal }),
          fetch("/api/friends/suggestions", { signal }),
        ]);

        if (signal.aborted || requestEpoch !== activeCommunityEpoch) {
          throw createAbortError();
        }

        const [dataFriends, dataReqs, dataSuggs] = await Promise.all([
          resFriends.ok ? resFriends.json().catch(() => null) : resFriends.json().catch(() => null),
          resReqs.ok ? resReqs.json().catch(() => null) : resReqs.json().catch(() => null),
          resSuggs.ok ? resSuggs.json().catch(() => null) : resSuggs.json().catch(() => null),
        ]);

        if (signal.aborted || requestEpoch !== activeCommunityEpoch) {
          throw createAbortError();
        }

        const anyOk = resFriends.ok || resReqs.ok || resSuggs.ok;
        if (!anyOk) {
          const firstStatus = resFriends.status || resReqs.status || resSuggs.status || 500;
          const serverMsg =
            (typeof dataFriends?.error === "string" && dataFriends.error) ||
            (typeof dataReqs?.error === "string" && dataReqs.error) ||
            (typeof dataSuggs?.error === "string" && dataSuggs.error) ||
            (firstStatus === 503
              ? "Hệ thống bạn bè tạm thời gián đoạn (503). Vui lòng thử lại."
              : "Không thể tải danh sách bạn học lúc này.");

          if (cached?.data) {
            return {
              data: cached.data,
              fromCache: true,
              staleFallback: true,
              errorMessage: serverMsg,
            };
          }
          throw new CommunityHttpError(firstStatus, serverMsg);
        }

        const baseFriends = cached?.data?.friends ?? [];
        const baseRequests = cached?.data?.pendingRequests ?? [];
        const baseSuggestions = cached?.data?.suggestions ?? [];

        const rawBundle: FriendsBundlePayload = {
          friends:
            resFriends.ok && dataFriends?.success && Array.isArray(dataFriends.data)
              ? dataFriends.data
              : baseFriends,
          pendingRequests:
            resReqs.ok && dataReqs?.success && Array.isArray(dataReqs.data?.incoming)
              ? dataReqs.data.incoming
              : baseRequests,
          suggestions:
            resSuggs.ok && dataSuggs?.success && Array.isArray(dataSuggs.data)
              ? dataSuggs.data
              : baseSuggestions,
        };

        const cleanBundle = sanitizeFriendsBundle(rawBundle) ?? {
          friends: [],
          pendingRequests: [],
          suggestions: [],
        };

        const allOk = resFriends.ok && resReqs.ok && resSuggs.ok;
        const entry: CachedCommunityEntry<FriendsBundlePayload> = {
          data: cleanBundle,
          timestamp: allOk ? Date.now() : cached?.timestamp ?? 0,
          userId,
          version: COMMUNITY_CACHE_VERSION,
        };

        const nextMap = trimSessionSwrMap(
          { ...get().friendsByUser, [key]: entry },
          MAX_FRIENDS_SESSION_ENTRIES
        );
        set({ friendsByUser: nextMap });
        writeFriendsSessionMap(nextMap);

        return {
          data: cleanBundle,
          fromCache: false,
          ...(allOk ? {} : { staleFallback: true }),
        };
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") {
          throw err;
        }
        const errMessage =
          err instanceof Error && err.message
            ? err.message
            : "Không thể kết nối để tải danh sách bạn học.";
        if (cached?.data) {
          return {
            data: cached.data,
            fromCache: true,
            staleFallback: true,
            errorMessage: errMessage,
          };
        }
        if (err instanceof CommunityHttpError) {
          throw err;
        }
        throw new CommunityHttpError(500, errMessage);
      } finally {
        cleanup();
        inFlightFriendsRequests.delete(inFlightKey);
      }
    })();

    inFlightFriendsRequests.set(inFlightKey, promise);
    return promise;
  },

  fetchGroupsList: async (params = {}) => {
    const userScope = resolveCommunityScope(params.userId);
    const key = buildGroupsSwrKey(params.userId);
    const cached = get().getCachedGroupsSnapshot(params.userId);

    if (!params.forceRefresh && cached?.isFresh) {
      return { data: cached.data, fromCache: true };
    }

    const requestEpoch = activeCommunityEpoch;
    const inFlightKey = `${requestEpoch}::${key}`;
    const existingFlight = !params.forceRefresh ? inFlightGroupsRequests.get(inFlightKey) : undefined;
    if (existingFlight) {
      return existingFlight;
    }

    const { signal, cleanup } = registerCommunityController(params.signal);

    const promise = (async () => {
      try {
        const res = await fetch("/api/groups", { signal });
        const json = await res.json().catch(() => ({}));

        if (signal.aborted || requestEpoch !== activeCommunityEpoch) {
          throw createAbortError();
        }

        if (!res.ok || !json?.success || !Array.isArray(json.data)) {
          const errMessage =
            (typeof json?.error === "string" && json.error) ||
            (res.status === 503
              ? "Máy chủ cơ sở dữ liệu tạm thời gián đoạn (503). Vui lòng thử lại."
              : "Không thể tải danh sách nhóm học.");

          if (cached?.data) {
            return {
              data: cached.data,
              fromCache: true,
              staleFallback: true,
              errorMessage: errMessage,
            };
          }
          throw new CommunityHttpError(res.status || 500, errMessage);
        }

        const cleanGroups = sanitizeGroupList(json.data) ?? [];
        const entry: CachedCommunityEntry<CachedStudyGroup[]> = {
          data: cleanGroups,
          timestamp: Date.now(),
          userId: userScope,
          version: COMMUNITY_CACHE_VERSION,
        };

        const nextMap = trimSessionSwrMap(
          { ...get().groupsByScope, [key]: entry },
          MAX_GROUPS_SESSION_ENTRIES
        );
        set({ groupsByScope: nextMap });
        writeGroupsSessionMap(nextMap);

        return { data: cleanGroups, fromCache: false };
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") {
          throw err;
        }
        const errMessage =
          err instanceof Error && err.message
            ? err.message
            : "Không thể tải danh sách nhóm học lúc này.";
        if (cached?.data) {
          return {
            data: cached.data,
            fromCache: true,
            staleFallback: true,
            errorMessage: errMessage,
          };
        }
        if (err instanceof CommunityHttpError) {
          throw err;
        }
        throw new CommunityHttpError(500, errMessage);
      } finally {
        cleanup();
        inFlightGroupsRequests.delete(inFlightKey);
      }
    })();

    inFlightGroupsRequests.set(inFlightKey, promise);
    return promise;
  },

  setFeedPostsForScope: (userId, updater, options = {}) => {
    const { persistSession = true, touchTimestamp = false } = options;
    const userScope = resolveCommunityScope(userId);
    const key = buildFeedSwrKey(userId);
    const existing = get().feedByScope[key];
    const currentPosts = existing?.data ?? [];
    const nextRaw = typeof updater === "function" ? updater(currentPosts) : updater;
    const nextPosts = sanitizePostList(nextRaw, false) ?? [];

    const entry: CachedCommunityEntry<Post[]> = {
      data: nextPosts,
      timestamp: touchTimestamp ? Date.now() : existing?.timestamp ?? Date.now(),
      userId: userScope,
      version: COMMUNITY_CACHE_VERSION,
    };

    const nextMap = trimSessionSwrMap(
      { ...get().feedByScope, [key]: entry },
      MAX_FEED_SESSION_ENTRIES
    );
    set({ feedByScope: nextMap });
    if (persistSession) {
      writeFeedSessionMap(nextMap);
    }
  },

  setFriendsBundleForUser: (userId, updater, options = {}) => {
    if (!isAuthenticatedCommunityUser(userId)) return;
    const { persistSession = true, touchTimestamp = false } = options;
    const key = buildFriendsSwrKey(userId);
    const existing = get().friendsByUser[key];
    const currentBundle: FriendsBundlePayload = existing?.data ?? {
      friends: [],
      pendingRequests: [],
      suggestions: [],
    };
    const nextRaw = typeof updater === "function" ? updater(currentBundle) : updater;
    const cleanBundle = sanitizeFriendsBundle(nextRaw) ?? currentBundle;

    const entry: CachedCommunityEntry<FriendsBundlePayload> = {
      data: cleanBundle,
      timestamp: touchTimestamp ? Date.now() : existing?.timestamp ?? Date.now(),
      userId,
      version: COMMUNITY_CACHE_VERSION,
    };

    const nextMap = trimSessionSwrMap(
      { ...get().friendsByUser, [key]: entry },
      MAX_FRIENDS_SESSION_ENTRIES
    );
    set({ friendsByUser: nextMap });
    if (persistSession) {
      writeFriendsSessionMap(nextMap);
    }
  },

  setGroupsForScope: (userId, updater, options = {}) => {
    const { persistSession = true, touchTimestamp = false } = options;
    const userScope = resolveCommunityScope(userId);
    const key = buildGroupsSwrKey(userId);
    const existing = get().groupsByScope[key];
    const currentGroups = existing?.data ?? [];
    const nextRaw = typeof updater === "function" ? updater(currentGroups) : updater;
    const nextGroups = sanitizeGroupList(nextRaw) ?? [];

    const entry: CachedCommunityEntry<CachedStudyGroup[]> = {
      data: nextGroups,
      timestamp: touchTimestamp ? Date.now() : existing?.timestamp ?? Date.now(),
      userId: userScope,
      version: COMMUNITY_CACHE_VERSION,
    };

    const nextMap = trimSessionSwrMap(
      { ...get().groupsByScope, [key]: entry },
      MAX_GROUPS_SESSION_ENTRIES
    );
    set({ groupsByScope: nextMap });
    if (persistSession) {
      writeGroupsSessionMap(nextMap);
    }
  },

  markFeedStale: (userId) => {
    const targetScope = userId ? resolveCommunityScope(userId) : null;
    const current = get().feedByScope;
    const nextMap: Record<string, CachedCommunityEntry<Post[]>> = {};
    let changed = false;

    for (const [k, entry] of Object.entries(current)) {
      if (!targetScope || entry.userId === targetScope) {
        nextMap[k] = { ...entry, timestamp: 0 };
        changed = true;
      } else {
        nextMap[k] = entry;
      }
    }

    if (!changed) return;
    set({ feedByScope: nextMap });
    writeFeedSessionMap(nextMap);
  },

  markFriendsStale: (userId) => {
    const targetId = isAuthenticatedCommunityUser(userId) ? userId : null;
    const current = get().friendsByUser;
    const nextMap: Record<string, CachedCommunityEntry<FriendsBundlePayload>> = {};
    let changed = false;

    for (const [k, entry] of Object.entries(current)) {
      if (!targetId || entry.userId === targetId) {
        nextMap[k] = { ...entry, timestamp: 0 };
        changed = true;
      } else {
        nextMap[k] = entry;
      }
    }

    if (!changed) return;
    set({ friendsByUser: nextMap });
    writeFriendsSessionMap(nextMap);
  },

  markGroupsStale: (userId) => {
    const targetScope = userId ? resolveCommunityScope(userId) : null;
    const current = get().groupsByScope;
    const nextMap: Record<string, CachedCommunityEntry<CachedStudyGroup[]>> = {};
    let changed = false;

    for (const [k, entry] of Object.entries(current)) {
      if (!targetScope || entry.userId === targetScope) {
        nextMap[k] = { ...entry, timestamp: 0 };
        changed = true;
      } else {
        nextMap[k] = entry;
      }
    }

    if (!changed) return;
    set({ groupsByScope: nextMap });
    writeGroupsSessionMap(nextMap);
  },

  invalidateCache: (scope = "all") => {
    activeCommunityEpoch += 1;
    abortAllCommunityRequests();
    didHydrateCommunitySession = false;

    if (typeof window !== "undefined") {
      removeSessionSwr(COMMUNITY_FEED_SESSION_KEY);
      removeSessionSwr(COMMUNITY_FRIENDS_SESSION_KEY);
      removeSessionSwr(COMMUNITY_GROUPS_SESSION_KEY);
    }

    set((state) => ({
      feedByScope: {},
      friendsByUser: {},
      groupsByScope: {},
      hasClientHydrated: scope === "all" ? false : state.hasClientHydrated,
    }));
  },
}));

registerSessionStoreHooks("communityCatalogStore", {
  onPurgeSession: () => {
    useCommunityCatalogStore.getState().invalidateCache("all");
  },
  onAccountChanged: ({ isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && !isSameRealAccountF5) {
      useCommunityCatalogStore.getState().invalidateCache("session");
    }
  },
  onActivityStale: (userId, scope) => {
    if (scope === "xp") {
      useCommunityCatalogStore.getState().markFriendsStale(userId);
    } else if (scope === "profile") {
      const store = useCommunityCatalogStore.getState();
      store.markFeedStale(userId);
      store.markFriendsStale(userId);
    }
  },
  onCheckPrefetchFreshness: (cleanHref, endpoint, userId) => {
    if (
      cleanHref !== "/community" &&
      cleanHref !== "/community/friends" &&
      cleanHref !== "/community/groups"
    ) {
      return undefined;
    }
    const scope = userId && userId !== "local_user" ? userId : null;
    const store = useCommunityCatalogStore.getState();
    if (endpoint.startsWith("/api/posts")) {
      return Boolean(store.getCachedFeedSnapshot(scope)?.isFresh);
    }
    if (endpoint.startsWith("/api/groups")) {
      return Boolean(store.getCachedGroupsSnapshot(scope)?.isFresh);
    }
    if (endpoint.startsWith("/api/friends")) {
      return !scope || Boolean(store.getCachedFriendsSnapshot(scope)?.isFresh);
    }
    return undefined;
  },
});
