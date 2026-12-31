import { create } from "zustand";
import { extractYouTubeVideoId } from "@/features/listening/utils/videoUrlHelper";
import { isAuthenticatedUserId } from "@/shared/utils/authIdentity";
import { useNotificationStore } from "@/stores/notificationStore";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import { clearUserMyVideoLocalStorageKeys } from "@/shared/utils/storageKeys";
import { VideoStudySetResponse } from "@/shared/types";
import {
  CachedMultiPageChainResult,
  mergeDedupeById,
  readSessionSwr,
  removeSessionSwr,
  resolveCachedMultiPageChain,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";
import {
  MYVIDEO_DEFAULT_LIBRARY_LIMIT,
  filterMyVideoCards,
  normalizeMyVideoCategory,
  normalizeMyVideoFilter,
  pickMyVideoCardItem,
  type MyVideoCardItem,
  type MyVideoFilterType,
} from "@/features/myvideo/data/myVideoTaxonomy";
import { PRESET_YOUTUBE_VIDEOS } from "@/features/listening/data/defaultVideoPresets";

export { PRESET_YOUTUBE_VIDEOS };

export const MYVIDEO_CACHE_VERSION = "v1";
export const MYVIDEO_STALE_TIME_MS = 5 * 60 * 1000;
export const MYVIDEO_WORKSPACE_SESSION_KEY = "xp_swr_myvideo_workspace_v1";
export const MYVIDEO_CARDS_SESSION_KEY = "xp_swr_myvideo_cards_v1";

export interface SubtitleSentence {
  id: string;
  startTime: number; // in seconds
  endTime: number;
  textEn: string;
  textVn: string;
  dictationWord: string;
  wordTimings?: { word: string; start: number; end: number }[];
}

export interface YouTubeVideoItem {
  id: string; // YouTube Video ID
  youtubeUrl: string;
  title: string;
  authorName: string;
  thumbnailUrl: string;
  duration: string;
  category: "Business" | "Communication" | "TED Talks" | "Movies" | "News" | "IELTS/TOEIC" | "General";
  level: "Easy" | "Medium" | "Hard";
  savedAt: string;
  progressPercent: number;
  lastSubIndex?: number;
  isFavorite: boolean;
  subtitles: SubtitleSentence[];
  studySet?: VideoStudySetResponse | null;
  updatedAt?: string;
}

export interface MyVideoSessionState {
  activeVideoId: string | null;
  rightPanelTab: "subtitles" | "dictation" | "study-set";
  subViewMode: "rolling" | "full";
  searchQuery: string;
  selectedCategory: string;
  selectedFilter: MyVideoFilterType;
  videoExercisePositions: Record<string, number>;
  subtitleSyncOffsetsByVideo: Record<string, number>;
}

export const DEFAULT_MYVIDEO_SESSION: MyVideoSessionState = {
  activeVideoId: null,
  rightPanelTab: "subtitles",
  subViewMode: "rolling",
  searchQuery: "",
  selectedCategory: "Tất cả",
  selectedFilter: "all",
  videoExercisePositions: {},
  subtitleSyncOffsetsByVideo: {},
};

export interface CachedMyVideoEntry<T> {
  data: T;
  timestamp: number;
  userId?: string | null;
  version?: string;
}

export interface MyVideoCacheSnapshot<T> {
  data: T;
  timestamp: number;
  isStale: boolean;
  isFresh: boolean;
}

export interface MyVideoWorkspaceSnapshot {
  videoCard: MyVideoCardItem | null;
  totalCount: number;
}

export interface MyVideoWorkspaceResult {
  video: YouTubeVideoItem | null;
  videoCard: MyVideoCardItem | null;
  totalCount: number;
  fromCache?: boolean;
}

export interface MyVideoCardsPageResult {
  cards: MyVideoCardItem[];
  total: number;
  allTotal: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface MyVideoCardsQueryParams {
  category?: string;
  filter?: MyVideoFilterType | string;
  search?: string;
  page?: number;
  limit?: number;
  userId?: string | null;
}

export function isMyVideoEntryStale(
  timestamp: number,
  maxAgeMs = MYVIDEO_STALE_TIME_MS
): boolean {
  if (!timestamp || !Number.isFinite(timestamp)) return true;
  return Date.now() - timestamp > maxAgeMs;
}

function getEffectiveVideoUserScope(userId?: string | null): string {
  return isAuthenticatedUserId(userId) ? userId!.trim() : "guest";
}

export function buildMyVideoWorkspaceSwrKey(
  userId?: string | null,
  videoId?: string | null
): string {
  const userScope = getEffectiveVideoUserScope(userId);
  const vidScope = (videoId || "").trim() || "latest";
  return `${MYVIDEO_CACHE_VERSION}__${userScope}__ws:${vidScope}`;
}

export function buildMyVideoCardsSwrKey(params: MyVideoCardsQueryParams): string {
  const userScope = getEffectiveVideoUserScope(params.userId);
  const normCategory = normalizeMyVideoCategory(params.category);
  const normFilter = normalizeMyVideoFilter(params.filter);
  const normSearch = (params.search || "").trim().toLowerCase();
  const normPage = params.page && params.page > 0 ? params.page : 1;
  const normLimit =
    params.limit && params.limit > 0 ? params.limit : MYVIDEO_DEFAULT_LIBRARY_LIMIT;
  return `${MYVIDEO_CACHE_VERSION}__${userScope}__cards:cat=${normCategory}|f=${normFilter}|q=${normSearch}|p=${normPage}|l=${normLimit}`;
}

export type MyVideoMultiPageChainResult = CachedMultiPageChainResult<MyVideoCardItem> & {
  allTotal?: number;
};

export function resolveCachedMyVideoCardsChain(
  cardsEntryByKey: Record<string, CachedMyVideoEntry<MyVideoCardsPageResult>>,
  params: Omit<MyVideoCardsQueryParams, "page">
): MyVideoMultiPageChainResult | null {
  const expectedUserScope = getEffectiveVideoUserScope(params.userId);
  const limit =
    params.limit && params.limit > 0
      ? params.limit
      : MYVIDEO_DEFAULT_LIBRARY_LIMIT;
  const normalizedMap: Record<string, CachedMyVideoEntry<MyVideoCardsPageResult>> = {};
  for (const [k, entry] of Object.entries(cardsEntryByKey)) {
    normalizedMap[k] = {
      ...entry,
      userId: entry.userId || "guest",
    };
  }
  const chain = resolveCachedMultiPageChain({
    cacheMap: normalizedMap,
    expectedUserId: expectedUserScope,
    buildKeyForPage: (page) =>
      buildMyVideoCardsSwrKey({
        ...params,
        page,
        limit,
        userId: expectedUserScope,
      }),
    extractItems: (data) => data.cards,
    extractTotal: (data) => data.total,
    extractHasMore: (data, count, total) => Boolean(data.hasMore) && count < total,
    isStale: isMyVideoEntryStale,
  });
  if (!chain) return null;
  const firstEntry =
    normalizedMap[
      buildMyVideoCardsSwrKey({
        ...params,
        page: 1,
        limit,
        userId: expectedUserScope,
      })
    ];
  return {
    ...chain,
    allTotal: firstEntry?.data?.allTotal,
  };
}

export { mergeDedupeById as mergeDedupeMyVideoCards };

function createMyVideoAbortError(): Error {
  const err = new Error("Aborted");
  err.name = "AbortError";
  return err;
}

let activeMyVideoEpoch = 0;
let didHydrateMyVideoSession = false;
const activeMyVideoControllers = new Set<AbortController>();
const positionSyncTimers = new Map<string, ReturnType<typeof setTimeout>>();

function registerMyVideoController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeMyVideoControllers.add(controller);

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
      activeMyVideoControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

function abortAllMyVideoRequests(): void {
  for (const ctrl of activeMyVideoControllers) {
    try {
      ctrl.abort();
    } catch {}
  }
  activeMyVideoControllers.clear();
}

export function getMyVideosStorageKey(userId?: string | null): string {
  const uid = userId?.trim() || "guest";
  return `xp_voca_my_videos_${uid}`;
}

function getDeletedVideosStorageKey(userId?: string | null): string {
  const uid = userId?.trim() || "guest";
  return `xp_voca_my_videos_deleted_${uid}`;
}

function getSyncOffsetsStorageKey(userId?: string | null): string {
  const uid = userId?.trim() || "guest";
  return `xp_voca_myvideo_sync_offsets_${uid}`;
}

function readSyncOffsetsFromStorage(userId?: string | null): Record<string, number> {
  if (typeof window === "undefined" || typeof localStorage?.getItem !== "function") return {};
  try {
    const raw = localStorage.getItem(getSyncOffsetsStorageKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "number" && Number.isFinite(v)) {
        clean[k] = Math.max(-5, Math.min(5, Math.round(v * 10) / 10));
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function writeSyncOffsetsToStorage(userId: string, offsets: Record<string, number>) {
  if (typeof window === "undefined" || typeof localStorage?.setItem !== "function") return;
  try {
    localStorage.setItem(getSyncOffsetsStorageKey(userId), JSON.stringify(offsets));
  } catch {}
}

export function clearUserMyVideoLocalStorage(userId?: string | null): void {
  clearUserMyVideoLocalStorageKeys(userId);
}

/**
 * Strips heavy per-word karaoke arrays before localStorage serialization so QuotaExceededError cannot crash writes.
 */
function compactVideosForStorage(videos: YouTubeVideoItem[], maxSubtitleVideos?: number): any[] {
  return videos.map((v, idx) => {
    const keepSubs = typeof maxSubtitleVideos === "number" ? idx < maxSubtitleVideos : true;
    return {
      ...v,
      subtitles: keepSubs
        ? (v.subtitles || []).map((sub) => {
            const compact = { ...sub };
            delete compact.wordTimings;
            return compact;
          })
        : [],
    };
  });
}

function writeVideosToLocalStorage(userId: string, videos: YouTubeVideoItem[], deletedIds?: string[]) {
  if (typeof window === "undefined" || typeof localStorage?.setItem !== "function") return;
  const key = getMyVideosStorageKey(userId);
  try {
    localStorage.setItem(key, JSON.stringify(compactVideosForStorage(videos)));
  } catch {
    try {
      localStorage.setItem(key, JSON.stringify(compactVideosForStorage(videos, 8)));
    } catch {
      try {
        localStorage.setItem(key, JSON.stringify(compactVideosForStorage(videos, 2)));
      } catch {}
    }
  }
  if (Array.isArray(deletedIds)) {
    try {
      localStorage.setItem(getDeletedVideosStorageKey(userId), JSON.stringify(deletedIds));
    } catch {}
  }
}

function readDeletedIds(userId: string): string[] {
  if (typeof window === "undefined" || typeof localStorage?.getItem !== "function") return [];
  try {
    const raw = localStorage.getItem(getDeletedVideosStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function readValidSwrEntry<T>(
  map: Record<string, CachedMyVideoEntry<T>> | undefined,
  key: string,
  expectedUserScope: string
): CachedMyVideoEntry<T> | null {
  const entry = map?.[key];
  if (!entry || typeof entry !== "object" || entry.data === undefined) return null;
  if (entry.version && entry.version !== MYVIDEO_CACHE_VERSION) return null;
  if ((entry.userId || "guest") !== expectedUserScope) return null;
  return entry;
}

function sanitizeWorkspaceSessionMap(
  raw: Record<string, CachedMyVideoEntry<MyVideoWorkspaceSnapshot>> | null
): Record<string, CachedMyVideoEntry<MyVideoWorkspaceSnapshot>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedMyVideoEntry<MyVideoWorkspaceSnapshot>> = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (
      !entry ||
      typeof entry !== "object" ||
      entry.version !== MYVIDEO_CACHE_VERSION ||
      !entry.data ||
      typeof entry.data.totalCount !== "number"
    ) {
      continue;
    }
    clean[k] = {
      ...entry,
      data: {
        videoCard: entry.data.videoCard ? pickMyVideoCardItem(entry.data.videoCard) : null,
        totalCount: Math.max(0, entry.data.totalCount),
      },
    };
  }
  return trimSessionSwrMap(clean, 24);
}

function sanitizeCardsSessionMap(
  raw: Record<string, CachedMyVideoEntry<MyVideoCardsPageResult>> | null
): Record<string, CachedMyVideoEntry<MyVideoCardsPageResult>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedMyVideoEntry<MyVideoCardsPageResult>> = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (
      !entry ||
      typeof entry !== "object" ||
      entry.version !== MYVIDEO_CACHE_VERSION ||
      !entry.data ||
      !Array.isArray(entry.data.cards)
    ) {
      continue;
    }
    clean[k] = {
      ...entry,
      data: {
        ...entry.data,
        // Strictly strip any transcripts/studySet before keeping inside sessionStorage
        cards: entry.data.cards.map((c) => pickMyVideoCardItem(c)),
      },
    };
  }
  return trimSessionSwrMap(clean, 36);
}

async function syncVideoToApi(
  method: "POST" | "PATCH" | "DELETE",
  payload: Record<string, any>,
  notifyOnError: boolean = false
): Promise<boolean> {
  if (typeof window === "undefined" || typeof fetch !== "function") return false;
  try {
    const res =
      method === "DELETE"
        ? await fetch(
            `/api/myvideo?videoId=${encodeURIComponent(String(payload.videoId || ""))}`,
            { method: "DELETE" }
          )
        : await fetch("/api/myvideo", {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
    if (!res.ok) {
      if (notifyOnError) {
        useNotificationStore.getState().addToast({
          type: "warning",
          title: "Đồng bộ video bị gián đoạn",
          message: "Đã lưu cục bộ, chưa đồng bộ máy chủ.",
        });
      }
      return false;
    }
    return true;
  } catch {
    if (notifyOnError) {
      useNotificationStore.getState().addToast({
        type: "warning",
        title: "Không thể kết nối máy chủ",
        message: "Thay đổi tạm thời chỉ lưu cục bộ.",
      });
    }
    return false;
  }
}

interface VideoState {
  activeUserId: string;
  savedVideos: YouTubeVideoItem[];
  isHydratingVideos: boolean;
  deletedVideoIds: string[];
  hasClientHydratedSession: boolean;
  session: MyVideoSessionState;
  workspaceEntryByKey: Record<string, CachedMyVideoEntry<MyVideoWorkspaceSnapshot>>;
  cardsEntryByKey: Record<string, CachedMyVideoEntry<MyVideoCardsPageResult>>;
  videoDetailsById: Record<string, YouTubeVideoItem>;
  hydrateMyVideoSessionCaches: () => void;
  markClientHydrated: () => void;
  getCachedWorkspaceSnapshot: (params: {
    userId?: string | null;
    videoId?: string | null;
  }) => MyVideoCacheSnapshot<MyVideoWorkspaceSnapshot> | null;
  getCachedCardsSnapshot: (
    params: MyVideoCardsQueryParams
  ) => MyVideoCacheSnapshot<MyVideoCardsPageResult> | null;
  fetchWorkspaceVideo: (params?: {
    userId?: string | null;
    videoId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<MyVideoWorkspaceResult>;
  fetchLibraryCards: (
    params: MyVideoCardsQueryParams & { forceRefresh?: boolean; signal?: AbortSignal }
  ) => Promise<MyVideoCardsPageResult>;
  fetchVideoDetail: (
    videoId: string,
    userId?: string | null,
    signal?: AbortSignal
  ) => Promise<YouTubeVideoItem | null>;
  markMyVideoCachesStale: () => void;
  invalidateCache: (scope?: "all" | "user") => void;
  addVideo: (video: YouTubeVideoItem) => void;
  removeVideo: (id: string) => void;
  toggleFavorite: (id: string) => void;
  updateProgress: (id: string, percent: number) => void;
  updateVideoSubtitles: (id: string, subtitles: SubtitleSentence[]) => void;
  updateVideoStudySet: (id: string, studySet: VideoStudySetResponse) => void;
  loadSavedVideos: (userId?: string | null) => void;
  hydrateUserVideos: (userId?: string | null) => Promise<void>;
  resetForUser: (nextUserId?: string | null) => void;
  setSession: (session: Partial<MyVideoSessionState>) => void;
  resetSession: () => void;
  setVideoExercisePosition: (videoId: string, subIndex: number) => void;
  setVideoSyncOffset: (videoId: string, offsetSec: number) => void;
}

export const useVideoStore = create<VideoState>((set, get) => {
  const persistWorkspaceEntry = (
    swrKey: string,
    userScope: string,
    videoCard: MyVideoCardItem | null,
    totalCount: number,
    timestamp = Date.now()
  ) => {
    const cleanCard = videoCard ? pickMyVideoCardItem(videoCard) : null;
    const entry: CachedMyVideoEntry<MyVideoWorkspaceSnapshot> = {
      data: { videoCard: cleanCard, totalCount },
      timestamp,
      userId: userScope,
      version: MYVIDEO_CACHE_VERSION,
    };
    const nextMap = trimSessionSwrMap(
      { ...get().workspaceEntryByKey, [swrKey]: entry },
      24
    );
    set({ workspaceEntryByKey: nextMap });
    writeSessionSwr(MYVIDEO_WORKSPACE_SESSION_KEY, sanitizeWorkspaceSessionMap(nextMap));
  };

  const persistCardsEntry = (
    swrKey: string,
    userScope: string,
    result: MyVideoCardsPageResult,
    timestamp = Date.now()
  ) => {
    const cleanResult: MyVideoCardsPageResult = {
      ...result,
      cards: result.cards.map((c) => pickMyVideoCardItem(c)),
    };
    const entry: CachedMyVideoEntry<MyVideoCardsPageResult> = {
      data: cleanResult,
      timestamp,
      userId: userScope,
      version: MYVIDEO_CACHE_VERSION,
    };
    const nextMap = trimSessionSwrMap(
      { ...get().cardsEntryByKey, [swrKey]: entry },
      36
    );
    set({ cardsEntryByKey: nextMap });
    writeSessionSwr(MYVIDEO_CARDS_SESSION_KEY, sanitizeCardsSessionMap(nextMap));
  };

  const mergeVideoDetailInState = (video: YouTubeVideoItem, userScope: string) => {
    const preset = PRESET_YOUTUBE_VIDEOS.find((p) => p.id === video.id);
    const hydratedVideo: YouTubeVideoItem =
      preset && (!video.subtitles || video.subtitles.length === 0)
        ? { ...preset, ...video, subtitles: preset.subtitles }
        : video;

    set((state) => {
      const idx = state.savedVideos.findIndex((v) => v.id === hydratedVideo.id);
      const nextSaved =
        idx >= 0
          ? state.savedVideos.map((v, i) => (i === idx ? hydratedVideo : v))
          : [hydratedVideo, ...state.savedVideos];
      return {
        savedVideos: nextSaved,
        videoDetailsById: {
          ...state.videoDetailsById,
          [hydratedVideo.id]: hydratedVideo,
        },
      };
    });

    if (typeof window !== "undefined") {
      writeVideosToLocalStorage(userScope, get().savedVideos, get().deletedVideoIds);
    }
    return hydratedVideo;
  };

  const resolveDetailFromLocalSources = (
    videoId: string,
    fallbackCard?: MyVideoCardItem | null
  ): YouTubeVideoItem | null => {
    const state = get();
    const inMemory = state.videoDetailsById[videoId];
    if (inMemory && inMemory.subtitles.length > 0) return inMemory;
    const fromSaved = state.savedVideos.find((v) => v.id === videoId);
    if (fromSaved && fromSaved.subtitles.length > 0) {
      return fallbackCard ? { ...fromSaved, ...fallbackCard, subtitles: fromSaved.subtitles } : fromSaved;
    }
    const preset = PRESET_YOUTUBE_VIDEOS.find((p) => p.id === videoId);
    if (preset) {
      return fallbackCard ? { ...preset, ...fallbackCard, subtitles: preset.subtitles } : preset;
    }
    return inMemory || fromSaved || null;
  };

  const invalidateAllSwrCaches = (clearStorage: boolean) => {
    activeMyVideoEpoch += 1;
    abortAllMyVideoRequests();
    if (clearStorage && typeof window !== "undefined") {
      removeSessionSwr(MYVIDEO_WORKSPACE_SESSION_KEY);
      removeSessionSwr(MYVIDEO_CARDS_SESSION_KEY);
    }
    set({
      workspaceEntryByKey: clearStorage ? {} : get().workspaceEntryByKey,
      cardsEntryByKey: clearStorage ? {} : get().cardsEntryByKey,
      videoDetailsById: clearStorage ? {} : get().videoDetailsById,
    });
  };

  return {
    activeUserId: "guest",
    savedVideos: PRESET_YOUTUBE_VIDEOS,
    isHydratingVideos: false,
    deletedVideoIds: [],
    hasClientHydratedSession: false,
    session: { ...DEFAULT_MYVIDEO_SESSION },
    workspaceEntryByKey: {},
    cardsEntryByKey: {},
    videoDetailsById: {},

    hydrateMyVideoSessionCaches: () => {
      if (typeof window === "undefined" || didHydrateMyVideoSession) return;
      didHydrateMyVideoSession = true;
      const wsMap = sanitizeWorkspaceSessionMap(
        readSessionSwr<Record<string, CachedMyVideoEntry<MyVideoWorkspaceSnapshot>>>(
          MYVIDEO_WORKSPACE_SESSION_KEY
        )
      );
      const cardsMap = sanitizeCardsSessionMap(
        readSessionSwr<Record<string, CachedMyVideoEntry<MyVideoCardsPageResult>>>(
          MYVIDEO_CARDS_SESSION_KEY
        )
      );
      const storedOffsets = readSyncOffsetsFromStorage(get().activeUserId);
      set((state) => ({
        hasClientHydratedSession: true,
        workspaceEntryByKey: { ...wsMap, ...state.workspaceEntryByKey },
        cardsEntryByKey: { ...cardsMap, ...state.cardsEntryByKey },
        session: {
          ...state.session,
          subtitleSyncOffsetsByVideo: {
            ...storedOffsets,
            ...state.session.subtitleSyncOffsetsByVideo,
          },
        },
      }));
    },

    markClientHydrated: () => {
      set({ hasClientHydratedSession: true });
    },

    getCachedWorkspaceSnapshot: ({ userId, videoId }) => {
      const userScope = getEffectiveVideoUserScope(userId);
      const swrKey = buildMyVideoWorkspaceSwrKey(userId, videoId);
      let entry = readValidSwrEntry(get().workspaceEntryByKey, swrKey, userScope);
      if (!entry && typeof window !== "undefined" && get().hasClientHydratedSession) {
        const wsMap = sanitizeWorkspaceSessionMap(
          readSessionSwr<Record<string, CachedMyVideoEntry<MyVideoWorkspaceSnapshot>>>(
            MYVIDEO_WORKSPACE_SESSION_KEY
          )
        );
        entry = readValidSwrEntry(wsMap, swrKey, userScope);
        if (entry) {
          set((state) => ({
            workspaceEntryByKey: { ...state.workspaceEntryByKey, [swrKey]: entry! },
          }));
        }
      }
      if (!entry) return null;
      const stale = isMyVideoEntryStale(entry.timestamp);
      return {
        data: entry.data,
        timestamp: entry.timestamp,
        isStale: stale,
        isFresh: !stale,
      };
    },

    getCachedCardsSnapshot: (params) => {
      const userScope = getEffectiveVideoUserScope(params.userId);
      const swrKey = buildMyVideoCardsSwrKey(params);
      let entry = readValidSwrEntry(get().cardsEntryByKey, swrKey, userScope);
      if (!entry && typeof window !== "undefined" && get().hasClientHydratedSession) {
        const cardsMap = sanitizeCardsSessionMap(
          readSessionSwr<Record<string, CachedMyVideoEntry<MyVideoCardsPageResult>>>(
            MYVIDEO_CARDS_SESSION_KEY
          )
        );
        entry = readValidSwrEntry(cardsMap, swrKey, userScope);
        if (entry) {
          set((state) => ({
            cardsEntryByKey: { ...state.cardsEntryByKey, [swrKey]: entry! },
          }));
        }
      }
      if (!entry) return null;
      const stale = isMyVideoEntryStale(entry.timestamp);
      return {
        data: entry.data,
        timestamp: entry.timestamp,
        isStale: stale,
        isFresh: !stale,
      };
    },

    setSession: (session) =>
      set((state) => ({
        session: { ...state.session, ...session },
      })),

    resetSession: () =>
      set({
        session: { ...DEFAULT_MYVIDEO_SESSION },
      }),

    markMyVideoCachesStale: () => {
      const nextWs: Record<string, CachedMyVideoEntry<MyVideoWorkspaceSnapshot>> = {};
      for (const [k, entry] of Object.entries(get().workspaceEntryByKey)) {
        nextWs[k] = { ...entry, timestamp: 0 };
      }
      const nextCards: Record<string, CachedMyVideoEntry<MyVideoCardsPageResult>> = {};
      for (const [k, entry] of Object.entries(get().cardsEntryByKey)) {
        nextCards[k] = { ...entry, timestamp: 0 };
      }
      set({ workspaceEntryByKey: nextWs, cardsEntryByKey: nextCards });
      if (typeof window !== "undefined") {
        writeSessionSwr(MYVIDEO_WORKSPACE_SESSION_KEY, sanitizeWorkspaceSessionMap(nextWs));
        writeSessionSwr(MYVIDEO_CARDS_SESSION_KEY, sanitizeCardsSessionMap(nextCards));
      }
    },

    invalidateCache: (scope = "all") => {
      if (scope === "all") {
        didHydrateMyVideoSession = false;
      }
      invalidateAllSwrCaches(true);
    },

    resetForUser: (nextUserId = null) => {
      activeMyVideoEpoch += 1;
      abortAllMyVideoRequests();
      didHydrateMyVideoSession = false;
      for (const timer of positionSyncTimers.values()) {
        clearTimeout(timer);
      }
      positionSyncTimers.clear();
      const uid = nextUserId?.trim() || "guest";
      if (typeof window !== "undefined") {
        removeSessionSwr(MYVIDEO_WORKSPACE_SESSION_KEY);
        removeSessionSwr(MYVIDEO_CARDS_SESSION_KEY);
        try {
          if (typeof localStorage?.removeItem === "function") {
            localStorage.removeItem(getSyncOffsetsStorageKey(uid));
          }
        } catch {}
      }
      set({
        activeUserId: uid,
        savedVideos: uid === "guest" ? PRESET_YOUTUBE_VIDEOS : [],
        isHydratingVideos: false,
        deletedVideoIds: [],
        session: { ...DEFAULT_MYVIDEO_SESSION },
        workspaceEntryByKey: {},
        cardsEntryByKey: {},
        videoDetailsById: {},
      });
    },

    setVideoExercisePosition: (videoId, subIndex) => {
      set((state) => ({
        session: {
          ...state.session,
          videoExercisePositions: {
            ...state.session.videoExercisePositions,
            [videoId]: subIndex,
          },
        },
        savedVideos: state.savedVideos.map((v) =>
          v.id === videoId ? { ...v, lastSubIndex: subIndex } : v
        ),
        videoDetailsById: state.videoDetailsById[videoId]
          ? {
              ...state.videoDetailsById,
              [videoId]: { ...state.videoDetailsById[videoId], lastSubIndex: subIndex },
            }
          : state.videoDetailsById,
      }));

      const uid = get().activeUserId;
      if (isAuthenticatedUserId(uid)) {
        const targetVideo = get().savedVideos.find((v) => v.id === videoId);
        const timerKey = `${uid}:${videoId}`;
        const existing = positionSyncTimers.get(timerKey);
        if (existing) clearTimeout(existing);
        positionSyncTimers.set(
          timerKey,
          setTimeout(() => {
            positionSyncTimers.delete(timerKey);
            void syncVideoToApi("PATCH", {
              videoId,
              lastSubIndex: subIndex,
              fallbackVideo: targetVideo,
            });
          }, 700)
        );
      }
    },

    setVideoSyncOffset: (videoId, offsetSec) => {
      if (!videoId) return;
      const clamped = Math.max(-5, Math.min(5, Math.round(offsetSec * 10) / 10));
      const uid = get().activeUserId || "guest";
      set((state) => {
        const nextOffsets = { ...state.session.subtitleSyncOffsetsByVideo };
        if (clamped === 0) {
          delete nextOffsets[videoId];
        } else {
          nextOffsets[videoId] = clamped;
        }
        writeSyncOffsetsToStorage(uid, nextOffsets);
        return {
          session: {
            ...state.session,
            subtitleSyncOffsetsByVideo: nextOffsets,
          },
        };
      });
    },

    loadSavedVideos: (userId) => {
      const uid = userId?.trim() || get().activeUserId || "guest";
      const isSwitchingUser = uid !== get().activeUserId;
      const deletedIds = readDeletedIds(uid);
      const storedOffsets = readSyncOffsetsFromStorage(uid);
      if (isSwitchingUser) {
        set({
          activeUserId: uid,
          deletedVideoIds: deletedIds,
          session: { ...DEFAULT_MYVIDEO_SESSION, subtitleSyncOffsetsByVideo: storedOffsets },
        });
      } else {
        set((state) => ({
          deletedVideoIds: deletedIds,
          session: {
            ...state.session,
            subtitleSyncOffsetsByVideo: {
              ...storedOffsets,
              ...state.session.subtitleSyncOffsetsByVideo,
            },
          },
        }));
      }

      if (typeof window !== "undefined") {
        try {
          const canReadStorage = typeof localStorage?.getItem === "function";
          const scopedKey = getMyVideosStorageKey(uid);
          let stored = canReadStorage ? localStorage.getItem(scopedKey) : null;

          if (stored === null && uid === "guest" && canReadStorage) {
            stored = localStorage.getItem("xp_voca_my_videos");
          }

          if (stored !== null) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
              if (parsed.length === 0) {
                set({ savedVideos: [] });
                return;
              }

              const needsUpgrade = parsed.some(
                (v: any) =>
                  v.id === "gN78u1P3j9Y" ||
                  v.id === "7X8II6J-6mU" ||
                  (v.id === "2Vv-BfVoq4g" && v.title?.includes("Business English")) ||
                  (v.id === "UF8uR6Z6KLc" && (!v.subtitles || v.subtitles.length < 50))
              );

              if (!needsUpgrade) {
                const positions: Record<string, number> = isSwitchingUser
                  ? {}
                  : { ...get().session.videoExercisePositions };
                const details: Record<string, YouTubeVideoItem> = isSwitchingUser
                  ? {}
                  : { ...get().videoDetailsById };
                for (const v of parsed) {
                  if (typeof v?.lastSubIndex === "number" && v.lastSubIndex >= 0) {
                    positions[v.id] = v.lastSubIndex;
                  }
                  if (v?.id && Array.isArray(v?.subtitles) && v.subtitles.length > 0) {
                    details[v.id] = v;
                  }
                }
                set((state) => ({
                  savedVideos: parsed,
                  videoDetailsById: details,
                  session: { ...state.session, videoExercisePositions: positions },
                }));
                return;
              }

              const upgradedVideos = PRESET_YOUTUBE_VIDEOS.filter((p) => !deletedIds.includes(p.id)).map(
                (preset) => {
                  const existing = parsed.find((p: any) => p.id === preset.id);
                  if (existing) {
                    return {
                      ...preset,
                      isFavorite: existing.isFavorite ?? preset.isFavorite,
                      progressPercent: existing.progressPercent ?? preset.progressPercent,
                      lastSubIndex: existing.lastSubIndex ?? 0,
                      studySet: existing.studySet ?? null,
                    };
                  }
                  return preset;
                }
              );
              const customVideos = parsed.filter(
                (p: any) => !PRESET_YOUTUBE_VIDEOS.some((pr) => pr.id === p.id)
              );
              const nextVideos = [...upgradedVideos, ...customVideos];
              writeVideosToLocalStorage(uid, nextVideos, deletedIds);
              set({ savedVideos: nextVideos });
              return;
            }
          }

          const initialPresets = PRESET_YOUTUBE_VIDEOS.filter((p) => !deletedIds.includes(p.id));
          writeVideosToLocalStorage(uid, initialPresets, deletedIds);
          set({ savedVideos: initialPresets });
        } catch (e) {
          console.error("Error loading saved videos:", e);
        }
      }
    },

    fetchWorkspaceVideo: async ({
      userId,
      videoId,
      forceRefresh = false,
      signal: externalSignal,
    } = {}) => {
      if (externalSignal?.aborted) throw createMyVideoAbortError();

      const uid = getEffectiveVideoUserScope(userId);
      const isAuthUser = isAuthenticatedUserId(uid);
      const preferredId = videoId?.trim() || get().session.activeVideoId || null;
      const swrKey = buildMyVideoWorkspaceSwrKey(uid, preferredId);
      const epoch = activeMyVideoEpoch;

      const persistResolvedWorkspaceKeys = (
        card: MyVideoCardItem | null,
        totalCount: number
      ) => {
        persistWorkspaceEntry(swrKey, uid, card, totalCount);
        if (card?.id) {
          const canonicalKey = buildMyVideoWorkspaceSwrKey(uid, card.id);
          if (canonicalKey !== swrKey) {
            persistWorkspaceEntry(canonicalKey, uid, card, totalCount);
          }
          if (preferredId && preferredId !== card.id) {
            const latestKey = buildMyVideoWorkspaceSwrKey(uid, null);
            if (latestKey !== swrKey) {
              persistWorkspaceEntry(latestKey, uid, card, totalCount);
            }
          }
        }
      };

      get().loadSavedVideos(uid);

      if (!isAuthUser || typeof window === "undefined" || typeof fetch !== "function") {
        const currentVideos = get().savedVideos;
        const chosen =
          (preferredId ? currentVideos.find((v) => v.id === preferredId) : undefined) ||
          currentVideos[0] ||
          null;
        const card = chosen ? pickMyVideoCardItem(chosen) : null;
        persistResolvedWorkspaceKeys(card, currentVideos.length);
        return {
          video: chosen,
          videoCard: card,
          totalCount: currentVideos.length,
          fromCache: false,
        };
      }

      const cached = get().getCachedWorkspaceSnapshot({ userId: uid, videoId: preferredId });
      if (!forceRefresh && cached?.isFresh) {
        const cachedCard = cached.data.videoCard;
        if (!cachedCard) {
          const currentVideos = get().savedVideos;
          const chosen = currentVideos[0] || null;
          return {
            video: chosen,
            videoCard: chosen ? pickMyVideoCardItem(chosen) : null,
            totalCount: currentVideos.length,
            fromCache: true,
          };
        }
        const resolvedLocal = resolveDetailFromLocalSources(cachedCard.id, cachedCard);
        if (resolvedLocal) {
          return {
            video: resolvedLocal,
            videoCard: cachedCard,
            totalCount: cached.data.totalCount,
            fromCache: true,
          };
        }
      }

      const { signal, cleanup } = registerMyVideoController(externalSignal);
      try {
        const qs = new URLSearchParams({ mode: "workspace" });
        if (preferredId) qs.set("videoId", preferredId);

        const res = await fetch(`/api/myvideo?${qs.toString()}`, {
          cache: "no-store",
          signal,
        });
        if (signal.aborted || epoch !== activeMyVideoEpoch) {
          throw createMyVideoAbortError();
        }
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json().catch(() => null);
        if (signal.aborted || epoch !== activeMyVideoEpoch) {
          throw createMyVideoAbortError();
        }

        // Backwards-compatible handling if test mocks legacy `{ success: true, videos: [...] }`
        let resolvedVideo: YouTubeVideoItem | null = null;
        let totalCount = 0;

        if (data && "video" in data) {
          resolvedVideo = data.video ? mergeVideoDetailInState(data.video, uid) : null;
          totalCount =
            typeof data.totalCount === "number"
              ? data.totalCount
              : resolvedVideo
              ? Math.max(1, get().savedVideos.length)
              : 0;
        } else if (data && Array.isArray(data.videos)) {
          const list = data.videos as YouTubeVideoItem[];
          totalCount = list.length;
          const pick =
            (preferredId ? list.find((v) => v.id === preferredId) : undefined) || list[0] || null;
          if (pick) {
            resolvedVideo = mergeVideoDetailInState(pick, uid);
          }
        }

        // Respect brand-new user with empty DB -> preserve non-deleted presets for instant interactive studio
        if (!resolvedVideo && totalCount === 0) {
          const localList = get().savedVideos;
          const fallback =
            (preferredId ? localList.find((v) => v.id === preferredId) : undefined) ||
            localList[0] ||
            null;
          resolvedVideo = fallback;
          totalCount = localList.length;
        }

        const card = resolvedVideo ? pickMyVideoCardItem(resolvedVideo) : null;
        persistResolvedWorkspaceKeys(card, totalCount);

        return {
          video: resolvedVideo,
          videoCard: card,
          totalCount,
          fromCache: false,
        };
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") {
          throw err;
        }
        // SWR fallback on background revalidation error
        if (cached?.data) {
          const cachedCard = cached.data.videoCard;
          const resolvedLocal = cachedCard
            ? resolveDetailFromLocalSources(cachedCard.id, cachedCard)
            : null;
          if (resolvedLocal) {
            return {
              video: resolvedLocal,
              videoCard: cachedCard,
              totalCount: cached.data.totalCount,
              fromCache: true,
            };
          }
        }
        throw err;
      } finally {
        cleanup();
      }
    },

    fetchLibraryCards: async ({
      userId,
      category = "Tất cả",
      filter = "all",
      search = "",
      page = 1,
      limit = MYVIDEO_DEFAULT_LIBRARY_LIMIT,
      forceRefresh = false,
      signal: externalSignal,
    }) => {
      if (externalSignal?.aborted) throw createMyVideoAbortError();

      const uid = getEffectiveVideoUserScope(userId);
      const isAuthUser = isAuthenticatedUserId(uid);
      const normCategory = normalizeMyVideoCategory(category);
      const normFilter = normalizeMyVideoFilter(filter);
      const normSearch = (search || "").trim();
      const swrKey = buildMyVideoCardsSwrKey({
        userId: uid,
        category: normCategory,
        filter: normFilter,
        search: normSearch,
        page,
        limit,
      });
      const epoch = activeMyVideoEpoch;

      const buildLocalCardsResult = (): MyVideoCardsPageResult => {
        const allCards = get().savedVideos.map((v) => pickMyVideoCardItem(v));
        const filtered = filterMyVideoCards(allCards, {
          category: normCategory,
          filter: normFilter,
          search: normSearch,
        });
        const total = filtered.length;
        const start = (page - 1) * limit;
        const paged = filtered.slice(start, start + limit);
        const totalPages = Math.max(1, Math.ceil(total / limit));
        return {
          cards: paged,
          total,
          allTotal: allCards.length,
          page,
          limit,
          totalPages,
          hasMore: start + paged.length < total,
        };
      };

      if (!isAuthUser || typeof window === "undefined" || typeof fetch !== "function") {
        const res = buildLocalCardsResult();
        persistCardsEntry(swrKey, uid, res);
        return res;
      }

      const cached = get().getCachedCardsSnapshot({
        userId: uid,
        category: normCategory,
        filter: normFilter,
        search: normSearch,
        page,
        limit,
      });
      if (!forceRefresh && cached?.isFresh) {
        return cached.data;
      }

      const { signal, cleanup } = registerMyVideoController(externalSignal);
      try {
        const qs = new URLSearchParams({
          mode: "cards",
          category: normCategory,
          filter: normFilter,
          search: normSearch,
          page: String(page),
          limit: String(limit),
        });

        const res = await fetch(`/api/myvideo?${qs.toString()}`, {
          cache: "no-store",
          signal,
        });
        if (signal.aborted || epoch !== activeMyVideoEpoch) {
          throw createMyVideoAbortError();
        }
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json().catch(() => null);
        if (signal.aborted || epoch !== activeMyVideoEpoch) {
          throw createMyVideoAbortError();
        }

        let result: MyVideoCardsPageResult;

        if (data && Array.isArray(data.cards)) {
          const allTotal =
            typeof data.allTotal === "number" ? data.allTotal : data.total ?? data.cards.length;
          if (allTotal === 0 && !normSearch && normCategory === "Tất cả" && normFilter === "all") {
            result = buildLocalCardsResult();
          } else {
            const cleanCards = (data.cards as MyVideoCardItem[]).map((c) =>
              pickMyVideoCardItem(c)
            );
            result = {
              cards: cleanCards,
              total: typeof data.total === "number" ? data.total : cleanCards.length,
              allTotal,
              page: typeof data.page === "number" ? data.page : page,
              limit: typeof data.limit === "number" ? data.limit : limit,
              totalPages: typeof data.totalPages === "number" ? data.totalPages : 1,
              hasMore: Boolean(data.hasMore),
            };

            // Keep savedVideos synced with fetched cards without stripping already-loaded subtitles
            const deletedIds = readDeletedIds(uid);
            set((state) => {
              const existingById = new Map(state.savedVideos.map((v) => [v.id, v]));
              const merged = [...state.savedVideos];
              for (const card of cleanCards) {
                if (deletedIds.includes(card.id)) continue;
                const existing = existingById.get(card.id);
                if (existing) {
                  const idx = merged.findIndex((x) => x.id === card.id);
                  if (idx >= 0) {
                    merged[idx] = { ...existing, ...card, subtitles: existing.subtitles };
                  }
                } else {
                  const preset = PRESET_YOUTUBE_VIDEOS.find((p) => p.id === card.id);
                  merged.push({
                    ...card,
                    subtitles: preset?.subtitles || [],
                    studySet: null,
                  });
                }
              }
              return { savedVideos: merged };
            });
          }
        } else if (data && Array.isArray(data.videos)) {
          // Legacy mock fallback support
          const dbVideos = data.videos as YouTubeVideoItem[];
          if (dbVideos.length === 0) {
            result = buildLocalCardsResult();
          } else {
            const allCards = dbVideos.map((v) => pickMyVideoCardItem(v));
            const filtered = filterMyVideoCards(allCards, {
              category: normCategory,
              filter: normFilter,
              search: normSearch,
            });
            const start = (page - 1) * limit;
            const paged = filtered.slice(start, start + limit);
            result = {
              cards: paged,
              total: filtered.length,
              allTotal: allCards.length,
              page,
              limit,
              totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
              hasMore: start + paged.length < filtered.length,
            };
          }
        } else {
          result = buildLocalCardsResult();
        }

        persistCardsEntry(swrKey, uid, result);
        return result;
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") {
          throw err;
        }
        if (cached?.data) {
          return cached.data;
        }
        throw err;
      } finally {
        cleanup();
      }
    },

    fetchVideoDetail: async (videoId, userId, externalSignal) => {
      if (externalSignal?.aborted) throw createMyVideoAbortError();
      const existing = resolveDetailFromLocalSources(videoId);
      if (existing && existing.subtitles.length > 0) {
        return existing;
      }

      const uid = getEffectiveVideoUserScope(userId || get().activeUserId);
      if (!isAuthenticatedUserId(uid) || typeof window === "undefined" || typeof fetch !== "function") {
        return existing;
      }

      const epoch = activeMyVideoEpoch;
      const { signal, cleanup } = registerMyVideoController(externalSignal);
      try {
        const res = await fetch(
          `/api/myvideo?videoId=${encodeURIComponent(videoId)}`,
          { cache: "no-store", signal }
        );
        if (signal.aborted || epoch !== activeMyVideoEpoch) {
          throw createMyVideoAbortError();
        }
        if (!res.ok) return existing;
        const data = await res.json().catch(() => null);
        if (signal.aborted || epoch !== activeMyVideoEpoch) {
          throw createMyVideoAbortError();
        }
        if (data?.success && data.video) {
          return mergeVideoDetailInState(data.video, uid);
        }
        return existing;
      } finally {
        cleanup();
      }
    },

    hydrateUserVideos: async (userId) => {
      const uid = userId?.trim() || "guest";
      get().loadSavedVideos(uid);

      if (!isAuthenticatedUserId(uid) || typeof window === "undefined" || typeof fetch !== "function") {
        return;
      }

      const epoch = activeMyVideoEpoch;
      const { signal, cleanup } = registerMyVideoController();
      try {
        set({ isHydratingVideos: true });
        const res = await fetch("/api/myvideo", { cache: "no-store", signal });
        if (signal.aborted || epoch !== activeMyVideoEpoch) return;
        if (!res.ok) return;
        const data = await res.json().catch(() => null);
        if (signal.aborted || epoch !== activeMyVideoEpoch) return;
        if (!data?.success || !Array.isArray(data.videos)) return;

        const deletedIds = readDeletedIds(uid);
        const dbVideos = data.videos as YouTubeVideoItem[];
        const dbById = new Map(dbVideos.map((v) => [v.id, v]));

        const mergedList: YouTubeVideoItem[] = dbVideos.map((dbVid) => {
          const preset = PRESET_YOUTUBE_VIDEOS.find((p) => p.id === dbVid.id);
          if (preset) {
            return {
              ...preset,
              ...dbVid,
              subtitles:
                dbVid.subtitles && dbVid.subtitles.length > 0 ? dbVid.subtitles : preset.subtitles,
            };
          }
          return dbVid;
        });

        const localList = get().savedVideos;
        for (const localVid of localList) {
          if (deletedIds.includes(localVid.id)) continue;
          if (!dbById.has(localVid.id)) {
            mergedList.push(localVid);
            if (!PRESET_YOUTUBE_VIDEOS.some((p) => p.id === localVid.id)) {
              void syncVideoToApi("POST", localVid);
            }
          }
        }

        const positions: Record<string, number> = { ...get().session.videoExercisePositions };
        const details: Record<string, YouTubeVideoItem> = { ...get().videoDetailsById };
        for (const v of mergedList) {
          if (typeof v.lastSubIndex === "number" && v.lastSubIndex >= 0) {
            positions[v.id] = v.lastSubIndex;
          }
          if (Array.isArray(v.subtitles) && v.subtitles.length > 0) {
            details[v.id] = v;
          }
        }

        writeVideosToLocalStorage(uid, mergedList, deletedIds);
        set((state) => ({
          savedVideos: mergedList,
          videoDetailsById: details,
          session: { ...state.session, videoExercisePositions: positions },
        }));
      } catch {
      } finally {
        cleanup();
        set({ isHydratingVideos: false });
      }
    },

    addVideo: (video) => {
      const uid = get().activeUserId || "guest";
      const current = get().savedVideos;
      if (current.some((v) => v.id === video.id)) return;
      const nextDeleted = get().deletedVideoIds.filter((id) => id !== video.id);
      const next = [video, ...current];
      set((state) => ({
        savedVideos: next,
        deletedVideoIds: nextDeleted,
        videoDetailsById: { ...state.videoDetailsById, [video.id]: video },
      }));
      writeVideosToLocalStorage(uid, next, nextDeleted);
      get().markMyVideoCachesStale();

      if (isAuthenticatedUserId(uid)) {
        void syncVideoToApi("POST", video, true);
      }
    },

    removeVideo: (id) => {
      const uid = get().activeUserId || "guest";
      const nextDeleted = Array.from(new Set([...get().deletedVideoIds, id]));
      const next = get().savedVideos.filter((v) => v.id !== id);
      const nextDetails = { ...get().videoDetailsById };
      delete nextDetails[id];
      set({ savedVideos: next, deletedVideoIds: nextDeleted, videoDetailsById: nextDetails });
      writeVideosToLocalStorage(uid, next, nextDeleted);
      get().markMyVideoCachesStale();

      if (isAuthenticatedUserId(uid)) {
        void syncVideoToApi("DELETE", { videoId: id }, true);
      }
    },

    toggleFavorite: (id) => {
      const uid = get().activeUserId || "guest";
      const target = get().savedVideos.find((v) => v.id === id);
      const nextFav = target ? !target.isFavorite : true;
      const next = get().savedVideos.map((v) =>
        v.id === id ? { ...v, isFavorite: !v.isFavorite } : v
      );
      set((state) => ({
        savedVideos: next,
        videoDetailsById: state.videoDetailsById[id]
          ? {
              ...state.videoDetailsById,
              [id]: { ...state.videoDetailsById[id], isFavorite: nextFav },
            }
          : state.videoDetailsById,
      }));
      writeVideosToLocalStorage(uid, next);
      get().markMyVideoCachesStale();

      if (isAuthenticatedUserId(uid)) {
        void syncVideoToApi(
          "PATCH",
          {
            videoId: id,
            isFavorite: nextFav,
            fallbackVideo: target,
          },
          true
        );
      }
    },

    updateProgress: (id, percent) => {
      const uid = get().activeUserId || "guest";
      const target = get().savedVideos.find((v) => v.id === id);
      const clamped = Math.min(100, Math.max(target?.progressPercent || 0, Math.round(percent)));
      const next = get().savedVideos.map((v) =>
        v.id === id ? { ...v, progressPercent: clamped } : v
      );
      set((state) => ({
        savedVideos: next,
        videoDetailsById: state.videoDetailsById[id]
          ? {
              ...state.videoDetailsById,
              [id]: { ...state.videoDetailsById[id], progressPercent: clamped },
            }
          : state.videoDetailsById,
      }));
      writeVideosToLocalStorage(uid, next);
      get().markMyVideoCachesStale();

      if (isAuthenticatedUserId(uid)) {
        void syncVideoToApi("PATCH", {
          videoId: id,
          progressPercent: clamped,
          fallbackVideo: target,
        });
      }
    },

    updateVideoSubtitles: (id, subtitles) => {
      const uid = get().activeUserId || "guest";
      const target = get().savedVideos.find((v) => v.id === id);
      const next = get().savedVideos.map((v) =>
        v.id === id ? { ...v, subtitles } : v
      );
      set((state) => ({
        savedVideos: next,
        videoDetailsById: state.videoDetailsById[id]
          ? {
              ...state.videoDetailsById,
              [id]: { ...state.videoDetailsById[id], subtitles },
            }
          : state.videoDetailsById,
      }));
      writeVideosToLocalStorage(uid, next);
      get().markMyVideoCachesStale();

      if (isAuthenticatedUserId(uid)) {
        void syncVideoToApi("PATCH", {
          videoId: id,
          subtitles,
          fallbackVideo: target ? { ...target, subtitles } : undefined,
        });
      }
    },

    updateVideoStudySet: (id, studySet) => {
      const uid = get().activeUserId || "guest";
      const target = get().savedVideos.find((v) => v.id === id);
      const next = get().savedVideos.map((v) =>
        v.id === id ? { ...v, studySet } : v
      );
      set((state) => ({
        savedVideos: next,
        videoDetailsById: state.videoDetailsById[id]
          ? {
              ...state.videoDetailsById,
              [id]: { ...state.videoDetailsById[id], studySet },
            }
          : state.videoDetailsById,
      }));
      writeVideosToLocalStorage(uid, next);
      get().markMyVideoCachesStale();

      if (isAuthenticatedUserId(uid)) {
        void syncVideoToApi("PATCH", {
          videoId: id,
          studySet,
          fallbackVideo: target,
        });
      }
    },
  };
});

export function extractYouTubeId(url: string): string | null {
  return extractYouTubeVideoId(url);
}

export function extractYouTubeStartTimestamp(url: string): number {
  if (!url) return 0;
  const match = url.match(/[?&](?:t|start)=([0-9hms]+)/i);
  if (!match || !match[1]) return 0;
  const val = match[1].toLowerCase();

  if (/^\d+$/.test(val)) return parseInt(val, 10);
  if (/^\d+s$/.test(val)) return parseInt(val.replace("s", ""), 10);

  let seconds = 0;
  const hMatch = val.match(/(\d+)h/);
  const mMatch = val.match(/(\d+)m/);
  const sMatch = val.match(/(\d+)s/);
  if (hMatch) seconds += parseInt(hMatch[1], 10) * 3600;
  if (mMatch) seconds += parseInt(mMatch[1], 10) * 60;
  if (sMatch) seconds += parseInt(sMatch[1], 10);
  return seconds;
}

registerSessionStoreHooks("videoStore", {
  onPurgeSession: () => {
    const store = useVideoStore.getState();
    store.invalidateCache("all");
    store.resetForUser(null);
  },
  onAccountChanged: ({ nextUserId, isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && typeof window !== "undefined") {
      const store = useVideoStore.getState();
      if (!isSameRealAccountF5) {
        store.invalidateCache("all");
        store.resetForUser(nextUserId);
      }
      store.loadSavedVideos(nextUserId);
    }
  },
});
