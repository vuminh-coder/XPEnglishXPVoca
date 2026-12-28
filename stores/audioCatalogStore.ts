import { create } from "zustand";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import {
  resolveCanonicalLessonId,
  isSameLessonId,
  isAuthenticatedUserId,
} from "@/features/listening/utils/lessonIdHelper";
import { isVideoLessonIdentifier } from "@/features/listening/utils/lessonMedia";
import {
  type AudioTopicSlug as TaxonomyAudioTopicSlug,
  type AudioLevelFilter as TaxonomyAudioLevelFilter,
  type AudioSortOption as TaxonomyAudioSortOption,
  type AudioTopicSummary,
  normalizeAudioTopicSlug,
} from "@/features/listening/data/audioCatalogTaxonomy";
import {
  readSessionSwr,
  writeSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
} from "@/shared/lib/sessionSwrCache";

export const AUDIO_CATALOG_CACHE_VERSION = "v2";
export const DEFAULT_AUDIO_SECTION_LIMIT = 15;
export const AUDIO_TOPICS_SESSION_KEY = "xp_swr_audio_topics_v1";
export const AUDIO_TOPIC_PAGES_SESSION_KEY = "xp_swr_audio_topic_pages_v1";

const activeAudioControllers = new Set<AbortController>();

function registerAudioEpochController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeAudioControllers.add(controller);
  const onAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onAbort, { once: true });
    }
  }
  return {
    signal: controller.signal,
    cleanup: () => {
      activeAudioControllers.delete(controller);
      externalSignal?.removeEventListener("abort", onAbort);
    },
  };
}

function abortAllInFlightAudioRequests(): void {
  const list = Array.from(activeAudioControllers);
  activeAudioControllers.clear();
  for (const ctrl of list) {
    try {
      ctrl.abort();
    } catch {}
  }
}

/**
 * Keeps strictly the lightweight fields needed to render lesson cards.
 * Strips heavy transcript, segments, vocab, grammar, quiz, and sentence arrays.
 */
export function pickAudioCatalogCard(lesson: any): any {
  if (!lesson || typeof lesson !== "object") return lesson;
  const totalSentences =
    typeof lesson.totalSentences === "number"
      ? lesson.totalSentences
      : Array.isArray(lesson.transcript)
        ? lesson.transcript.length
        : Array.isArray(lesson.segments)
          ? lesson.segments.length
          : 0;

  const out: Record<string, any> = {
    id: lesson.id,
    title: lesson.title,
    totalSentences,
  };
  if (lesson.category !== undefined) out.category = lesson.category;
  if (lesson.level !== undefined) out.level = lesson.level;
  if (lesson.duration !== undefined) out.duration = lesson.duration;
  if (lesson.accent !== undefined) out.accent = lesson.accent;
  if (lesson.audioUrl !== undefined) out.audioUrl = lesson.audioUrl;
  if (lesson.imageUrl !== undefined) out.imageUrl = lesson.imageUrl;
  if (typeof lesson.orderIndex === "number") out.orderIndex = lesson.orderIndex;
  if (lesson.userStatus !== undefined) out.userStatus = lesson.userStatus;
  if (typeof lesson.completedSentencesCount === "number") {
    out.completedSentencesCount = lesson.completedSentencesCount;
  }
  if (lesson.isVideo !== undefined) out.isVideo = Boolean(lesson.isVideo);
  if (lesson.externalId !== undefined) out.externalId = lesson.externalId;
  if (lesson.sourceType !== undefined) out.sourceType = lesson.sourceType;
  if (lesson._topicSlug !== undefined) out._topicSlug = lesson._topicSlug;
  return out;
}

function stripAudioTranscriptForStorage(lesson: any): any {
  if (!lesson || typeof lesson !== "object") return lesson;
  const {
    transcript: _t,
    segments: _s,
    sentences: _se,
    vocabList: _v,
    vocabularyList: _vl,
    grammarNotes: _g,
    questions: _q,
    quiz: _qz,
    ...rest
  } = lesson;
  return rest;
}

export type AudioCategoryTab = "all" | "basic" | "intermediate" | "advanced" | "completed";
export type AudioTopicSlug = TaxonomyAudioTopicSlug;
export type AudioLevelFilter = TaxonomyAudioLevelFilter;
export type AudioSortOption = TaxonomyAudioSortOption;
export type AudioCatalogMode = "audio" | "video" | "all";

export interface AudioTopicPageResult {
  lessons: any[];
  total: number;
  hasMore?: boolean;
}

export interface AudioTopicSummaryResult {
  topics: AudioTopicSummary[];
  totalLessons: number;
  completedCount: number;
}

export interface CatalogModeCacheEntry {
  lessons: any[];
  timestamp: number;
  userId?: string | null;
}

export interface CachedAudioEntry<T> {
  data: T;
  timestamp: number;
}

/** Default cache stale time: 5 minutes (300,000 ms) */
export const AUDIO_CATALOG_STALE_TIME_MS = 5 * 60 * 1000;

export function isAudioEntryStale(timestamp: number, maxAgeMs = AUDIO_CATALOG_STALE_TIME_MS): boolean {
  if (!timestamp) return true;
  return Date.now() - timestamp > maxAgeMs;
}

export interface AudioCatalogFilters {
  listingSearch: string;
  activeCategoryTab: AudioCategoryTab;
  audioTopic: AudioTopicSlug;
  audioLevel: AudioLevelFilter;
  audioSortBy: AudioSortOption;
  shuffleSeedBasic: number;
  shuffleSeedIntermediate: number;
  shuffleSeedAdvanced: number;
  scrollPosition: number;
}

interface AudioCatalogStoreState {
  // Lessons Catalog Cache (audioLessons mirrors catalogByMode.audio for backward compatibility)
  audioLessons: any[];
  audioLessonsTimestamp: number;
  catalogByMode: Record<AudioCatalogMode, CatalogModeCacheEntry>;
  isAudioLessonsLoading: boolean;
  audioLessonsError: string | null;

  // Progressive Audio Topic Cache (used by top-down Audio catalog shelves)
  topicSummariesByMode: Record<
    string,
    CachedAudioEntry<AudioTopicSummaryResult> & { userId?: string | null; version?: string }
  >;
  topicLessonsCache: Record<
    string,
    CachedAudioEntry<AudioTopicPageResult> & { userId?: string | null; version?: string }
  >;

  // Request epoch & hydration flags
  requestEpoch: number;
  hasClientHydrated: boolean;
  hasSessionHydrated: boolean;

  // Lesson Detail Cache (keyed by lessonId, pad3, or canonical ID)
  audioDetailCache: Record<string, CachedAudioEntry<any>>;
  isLoadingDetail: boolean;

  // Preserved Filter States (Survives route changes and back/forward navigation)
  filters: AudioCatalogFilters;

  // SWR Actions
  markClientHydrated: () => void;
  hydrateTopicCachesFromSession: () => void;
  getCachedTopicsSnapshot: (
    mode: "dictation" | "shadowing",
    userId?: string,
    filters?: { level?: AudioLevelFilter; search?: string }
  ) => { data: AudioTopicSummaryResult; isFresh: boolean; isStale: boolean } | null;
  getCachedTopicLessonsSnapshot: (params: {
    topic: AudioTopicSlug;
    tab?: "dictation" | "shadowing";
    level?: AudioLevelFilter;
    search?: string;
    sort?: AudioSortOption;
    limit?: number;
    page?: number;
    userId?: string;
  }) => { data: AudioTopicPageResult; isFresh: boolean; isStale: boolean } | null;
  getCachedTopicLessonsSequenceSnapshot: (params: {
    topic: AudioTopicSlug;
    tab?: "dictation" | "shadowing";
    level?: AudioLevelFilter;
    search?: string;
    sort?: AudioSortOption;
    limit?: number;
    userId?: string;
  }) => {
    lessons: any[];
    total: number;
    hasMore: boolean;
    loadedPage: number;
    isFresh: boolean;
    isStale: boolean;
  } | null;
  markAudioCachesStale: (completedLessonId?: string, completedMode?: "dictation" | "shadowing") => void;
  invalidateCompletedTopicsCache: (
    completedLessonId?: string,
    completedMode?: "dictation" | "shadowing"
  ) => void;
  fetchAudioLessons: (options?: { forceRefresh?: boolean; userId?: string; mode?: string }) => Promise<any[]>;
  fetchAudioTopics: (options?: {
    mode?: "dictation" | "shadowing";
    userId?: string;
    level?: AudioLevelFilter;
    search?: string;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<AudioTopicSummaryResult>;
  fetchAudioTopicLessons: (
    params: {
      topic: AudioTopicSlug;
      tab?: "dictation" | "shadowing";
      level?: AudioLevelFilter;
      search?: string;
      sort?: AudioSortOption;
      limit?: number;
      page?: number;
      userId?: string;
    },
    options?: { forceRefresh?: boolean; signal?: AbortSignal }
  ) => Promise<AudioTopicPageResult>;
  fetchAudioLessonDetail: (lessonId: string, options?: { forceRefresh?: boolean; userId?: string }) => Promise<any>;

  // Filter Setters
  setListingSearch: (query: string) => void;
  setActiveCategoryTab: (tab: AudioCategoryTab) => void;
  setAudioTopic: (topic: AudioTopicSlug) => void;
  setAudioLevel: (level: AudioLevelFilter) => void;
  setAudioSortBy: (sort: AudioSortOption) => void;
  setShuffleSeedBasic: (seed: number | ((prev: number) => number)) => void;
  setShuffleSeedIntermediate: (seed: number | ((prev: number) => number)) => void;
  setShuffleSeedAdvanced: (seed: number | ((prev: number) => number)) => void;
  setScrollPosition: (pos: number) => void;
  resetFilters: () => void;

  // Cache Invalidation
  invalidateCache: (scope?: "all" | "lessons" | "detail") => void;
  invalidateLessonDetailCache: (lessonId: string) => void;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VIDEO_PREFIX_PATTERN = /^(?:vid_|video_|yt_|youtube_|mov_)/i;
const LESSON_NUMBER_PATTERN = /^(?:listen|lesson|toeic|ielts)[\w-]*?_?(\d+)$/i;

function normalizeCatalogMode(mode?: string): AudioCatalogMode {
  if (mode === "video") return "video";
  if (mode === "all") return "all";
  return "audio";
}

function getCatalogStorageKey(mode: AudioCatalogMode): string {
  return `xp_voca_listening_catalog_${mode}`;
}

function sanitizeLessonsForMode(lessons: any[], mode: AudioCatalogMode): any[] {
  if (!Array.isArray(lessons)) return [];
  if (mode === "audio") {
    return lessons.filter((l) => !isVideoLessonIdentifier(l?.id, l));
  }
  if (mode === "video") {
    return lessons.filter((l) => isVideoLessonIdentifier(l?.id, l));
  }
  return lessons;
}

function mapMockVideoLessonToCatalogItem(v: (typeof MOCK_VIDEO_LESSONS)[number]) {
  return {
    id: v.id,
    slug: v.slug,
    title: v.title,
    category: v.categoryName,
    level: v.cefrLevel,
    duration: v.durationFormatted,
    accent: v.accent || "US",
    imageUrl: v.thumbnailUrl,
    audioUrl: `https://www.youtube.com/watch?v=${v.externalId}`,
    totalSentences: Array.isArray(v.segments) ? v.segments.length : 0,
    isVideo: true,
    externalId: v.externalId,
    sourceType: v.sourceType || "YOUTUBE",
  };
}

function readCachedCatalog(mode: AudioCatalogMode): any[] {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(getCatalogStorageKey(mode));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return sanitizeLessonsForMode(parsed, mode);
      }
    }
  } catch {}
  return [];
}

function createEmptyCatalogByMode(): Record<AudioCatalogMode, CatalogModeCacheEntry> {
  return {
    audio: { lessons: [], timestamp: 0, userId: null },
    video: { lessons: [], timestamp: 0, userId: null },
    all: { lessons: [], timestamp: 0, userId: null },
  };
}

function createInitialCatalogByMode(): Record<AudioCatalogMode, CatalogModeCacheEntry> {
  const now = Date.now();
  const audio = readCachedCatalog("audio");
  const video = readCachedCatalog("video");
  const all = readCachedCatalog("all");
  return {
    audio: { lessons: audio, timestamp: audio.length > 0 ? now : 0, userId: null },
    video: { lessons: video, timestamp: video.length > 0 ? now : 0, userId: null },
    all: { lessons: all, timestamp: all.length > 0 ? now : 0, userId: null },
  };
}

function collectLessonIdCandidates(lessonId: string): { canonical: string; candidates: Set<string> } {
  const trimmed = String(lessonId || "").trim();
  const canonical = resolveCanonicalLessonId(trimmed) || trimmed;
  const candidates = new Set<string>();
  if (trimmed) candidates.add(trimmed);
  if (canonical) candidates.add(canonical);

  const expandAliases = (val: string) => {
    if (!val || UUID_PATTERN.test(val) || VIDEO_PREFIX_PATTERN.test(val)) return;
    let num: number | null = null;
    if (/^\d+$/.test(val)) {
      num = parseInt(val, 10);
    } else {
      const match = val.match(LESSON_NUMBER_PATTERN);
      if (match) {
        num = parseInt(match[1], 10);
      }
    }
    if (num !== null && Number.isFinite(num)) {
      const pad3 = String(num).padStart(3, "0");
      candidates.add(String(num));
      candidates.add(pad3);
      candidates.add(`listen_${pad3}`);
    }
  };

  expandAliases(trimmed);
  expandAliases(canonical);
  return { canonical, candidates };
}

function clearLocalStorageDetailKeys(
  filterFn: (key: string) => boolean
): void {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k) keys.push(k);
    }
    for (const k of keys) {
      if (filterFn(k)) {
        window.localStorage.removeItem(k);
      }
    }
  } catch {}
}

function createAudioAbortError(): Error {
  const err = new Error("Request aborted");
  err.name = "AbortError";
  return err;
}

export function buildAudioTopicsSummaryKey(
  mode: "dictation" | "shadowing",
  userId?: string | null,
  filters?: { level?: AudioLevelFilter; search?: string }
): string {
  const effectiveUserId = isAuthenticatedUserId(userId) ? String(userId).trim() : null;
  const level = filters?.level && filters.level !== "Tất cả" ? filters.level : "";
  const search = (filters?.search || "").trim().toLowerCase();
  const baseKey = `${AUDIO_CATALOG_CACHE_VERSION}__${effectiveUserId || "guest"}__audio:${mode}`;
  if (!level && !search) {
    return baseKey;
  }
  return `${baseKey}__lvl:${level || "all"}__q:${search}`;
}

export function buildAudioTopicPageCacheKey(params: {
  topic: AudioTopicSlug;
  tab?: "dictation" | "shadowing";
  level?: AudioLevelFilter;
  search?: string;
  sort?: AudioSortOption;
  limit?: number;
  page?: number;
  userId?: string;
}): string {
  const tab = params.tab || "dictation";
  const topic = normalizeAudioTopicSlug(params.topic || "all");
  const level = params.level || "Tất cả";
  const search = (params.search || "").trim();
  const sort = params.sort || "popular";
  const page = params.page && params.page > 0 ? params.page : 1;
  const limit =
    params.limit && params.limit > 0 ? params.limit : DEFAULT_AUDIO_SECTION_LIMIT;
  const effectiveUserId = isAuthenticatedUserId(params.userId)
    ? String(params.userId).trim()
    : null;
  const modeScope = tab === "shadowing" ? "audio:shadowing" : "audio:dictation";
  return `${AUDIO_CATALOG_CACHE_VERSION}__${effectiveUserId || "guest"}__${modeScope}__${topic}__${level}__${search.toLowerCase()}__${sort}__p=${page}__l=${limit}`;
}

function sanitizeHydratedTopicsMap(
  raw: Record<string, any> | null
): Record<
  string,
  CachedAudioEntry<AudioTopicSummaryResult> & { userId?: string | null; version?: string }
> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<
    string,
    CachedAudioEntry<AudioTopicSummaryResult> & { userId?: string | null; version?: string }
  > = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (
      entry &&
      typeof entry === "object" &&
      typeof entry.timestamp === "number" &&
      Number.isFinite(entry.timestamp) &&
      entry.version === AUDIO_CATALOG_CACHE_VERSION &&
      entry.data &&
      Array.isArray(entry.data.topics)
    ) {
      clean[k] = entry;
    }
  }
  return clean;
}

function sanitizeHydratedAudioPagesMap(
  raw: Record<string, any> | null
): Record<
  string,
  CachedAudioEntry<AudioTopicPageResult> & { userId?: string | null; version?: string }
> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<
    string,
    CachedAudioEntry<AudioTopicPageResult> & { userId?: string | null; version?: string }
  > = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (
      entry &&
      typeof entry === "object" &&
      typeof entry.timestamp === "number" &&
      Number.isFinite(entry.timestamp) &&
      entry.version === AUDIO_CATALOG_CACHE_VERSION &&
      entry.data &&
      Array.isArray(entry.data.lessons)
    ) {
      clean[k] = {
        ...entry,
        data: {
          lessons: entry.data.lessons.map(pickAudioCatalogCard),
          total: typeof entry.data.total === "number" ? entry.data.total : entry.data.lessons.length,
          hasMore:
            typeof entry.data.hasMore === "boolean"
              ? entry.data.hasMore
              : entry.data.lessons.length <
                (typeof entry.data.total === "number" ? entry.data.total : entry.data.lessons.length),
        },
      };
    }
  }
  return clean;
}

const DEFAULT_AUDIO_FILTERS: AudioCatalogFilters = {
  listingSearch: "",
  activeCategoryTab: "all",
  audioTopic: "all",
  audioLevel: "Tất cả",
  audioSortBy: "popular",
  shuffleSeedBasic: 0,
  shuffleSeedIntermediate: 0,
  shuffleSeedAdvanced: 0,
  scrollPosition: 0,
};

const INITIAL_CATALOG_BY_MODE = createInitialCatalogByMode();

export const useAudioCatalogStore = create<AudioCatalogStoreState>((set, get) => ({
  audioLessons: INITIAL_CATALOG_BY_MODE.audio.lessons,
  audioLessonsTimestamp: INITIAL_CATALOG_BY_MODE.audio.timestamp,
  catalogByMode: INITIAL_CATALOG_BY_MODE,
  topicSummariesByMode: {},
  topicLessonsCache: {},
  requestEpoch: 0,
  hasClientHydrated: false,
  hasSessionHydrated: false,
  isAudioLessonsLoading: false,
  audioLessonsError: null,

  audioDetailCache: {},
  isLoadingDetail: false,

  filters: { ...DEFAULT_AUDIO_FILTERS },

  /**
   * SWR Audio/Video Lessons Fetch:
   * Partitioned by mode ("audio" | "video" | "all") so audio and video catalogs never overwrite each other.
   * 1. If valid cache exists & not stale -> Returns immediately (0ms).
   * 2. If cache miss -> Shows loading skeleton, fetches from API (session-cookie auth, no ?userId=), fallbacks to mode-appropriate mock data.
   */
  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  hydrateTopicCachesFromSession: () => {
    if (typeof window === "undefined" || get().hasSessionHydrated) return;

    const storedTopics = sanitizeHydratedTopicsMap(
      readSessionSwr<Record<string, any>>(AUDIO_TOPICS_SESSION_KEY)
    );
    const storedPages = sanitizeHydratedAudioPagesMap(
      readSessionSwr<Record<string, any>>(AUDIO_TOPIC_PAGES_SESSION_KEY)
    );

    set((state) => ({
      hasSessionHydrated: true,
      topicSummariesByMode: {
        ...storedTopics,
        ...state.topicSummariesByMode,
      },
      topicLessonsCache: {
        ...storedPages,
        ...state.topicLessonsCache,
      },
    }));
  },

  getCachedTopicsSnapshot: (mode, userId = "", filters) => {
    const state = get();
    let summariesMap = state.topicSummariesByMode;
    if (!state.hasSessionHydrated && typeof window !== "undefined") {
      const storedTopics = sanitizeHydratedTopicsMap(
        readSessionSwr<Record<string, any>>(AUDIO_TOPICS_SESSION_KEY)
      );
      if (Object.keys(storedTopics).length > 0) {
        summariesMap = { ...storedTopics, ...summariesMap };
      }
    }

    const effectiveUserId = isAuthenticatedUserId(userId) ? userId.trim() : null;
    const summaryKey = buildAudioTopicsSummaryKey(mode, effectiveUserId, filters);
    const direct = summariesMap[summaryKey];
    if (direct && direct.data?.topics?.length > 0 && direct.userId === effectiveUserId) {
      const fresh = !isAudioEntryStale(direct.timestamp);
      return { data: direct.data, isFresh: fresh, isStale: !fresh };
    }

    return null;
  },

  getCachedTopicLessonsSnapshot: (params) => {
    const state = get();
    let pagesMap = state.topicLessonsCache;
    if (!state.hasSessionHydrated && typeof window !== "undefined") {
      const storedPages = sanitizeHydratedAudioPagesMap(
        readSessionSwr<Record<string, any>>(AUDIO_TOPIC_PAGES_SESSION_KEY)
      );
      if (Object.keys(storedPages).length > 0) {
        pagesMap = { ...storedPages, ...pagesMap };
      }
    }

    const effectiveUserId = isAuthenticatedUserId(params.userId)
      ? String(params.userId).trim()
      : null;
    const cacheKey = buildAudioTopicPageCacheKey(params);
    const cached = pagesMap[cacheKey];
    if (!cached || cached.userId !== effectiveUserId) {
      return null;
    }
    const fresh = !isAudioEntryStale(cached.timestamp);
    return {
      data: cached.data,
      isFresh: fresh,
      isStale: !fresh,
    };
  },

  getCachedTopicLessonsSequenceSnapshot: (params) => {
    const limit =
      params.limit && params.limit > 0 ? params.limit : DEFAULT_AUDIO_SECTION_LIMIT;
    const first = get().getCachedTopicLessonsSnapshot({ ...params, page: 1, limit });
    if (!first) return null;

    const merged: any[] = [];
    const seen = new Set<string>();
    for (const item of first.data.lessons) {
      const id = item?.id ? String(item.id) : "";
      if (id && !seen.has(id)) {
        seen.add(id);
        merged.push(item);
      }
    }

    let loadedPage = 1;
    let isStale = first.isStale;
    let total = first.data.total;
    let lastPageHasMore =
      typeof first.data.hasMore === "boolean"
        ? first.data.hasMore
        : merged.length < total;

    for (let nextPage = 2; nextPage <= 20; nextPage++) {
      if (merged.length >= total) {
        lastPageHasMore = false;
        break;
      }
      const nextSnap = get().getCachedTopicLessonsSnapshot({
        ...params,
        page: nextPage,
        limit,
      });
      if (!nextSnap || nextSnap.data.lessons.length === 0) break;
      for (const item of nextSnap.data.lessons) {
        const id = item?.id ? String(item.id) : "";
        if (id && !seen.has(id)) {
          seen.add(id);
          merged.push(item);
        }
      }
      loadedPage = nextPage;
      total = Math.max(total, nextSnap.data.total);
      lastPageHasMore =
        typeof nextSnap.data.hasMore === "boolean"
          ? nextSnap.data.hasMore
          : merged.length < total;
      if (nextSnap.isStale) isStale = true;
    }

    const hasMore = merged.length < total && lastPageHasMore;
    return {
      lessons: merged,
      total,
      hasMore,
      loadedPage,
      isStale,
      isFresh: !isStale,
    };
  },

  markAudioCachesStale: (completedLessonId, completedMode) => {
    const modeToken = completedMode ? `__audio:${completedMode}` : null;
    set((state) => {
      const nextSummaries: typeof state.topicSummariesByMode = {};
      for (const [k, entry] of Object.entries(state.topicSummariesByMode)) {
        if (!entry) continue;
        if (modeToken && !k.includes(modeToken)) {
          nextSummaries[k] = entry;
          continue;
        }
        nextSummaries[k] = {
          ...entry,
          timestamp: 0,
        };
      }

      const nextPages: typeof state.topicLessonsCache = {};
      for (const [k, entry] of Object.entries(state.topicLessonsCache)) {
        if (!entry) continue;
        if (modeToken && !k.includes(modeToken)) {
          nextPages[k] = entry;
          continue;
        }
        if (k.includes("__completed__")) {
          continue;
        }
        const updatedLessons = completedLessonId
          ? entry.data.lessons.map((item) =>
              isSameLessonId(item?.id, completedLessonId)
                ? { ...item, userStatus: "COMPLETED" }
                : item
            )
          : entry.data.lessons;
        nextPages[k] = {
          ...entry,
          timestamp: 0,
          data: {
            ...entry.data,
            lessons: updatedLessons,
          },
        };
      }

      const nextCatalogByMode = { ...state.catalogByMode };
      for (const modeKey of ["audio", "video", "all"] as const) {
        const entry = nextCatalogByMode[modeKey];
        if (!entry) continue;
        nextCatalogByMode[modeKey] = {
          ...entry,
          timestamp: 0,
          lessons: completedLessonId
            ? entry.lessons.map((item) =>
                isSameLessonId(item?.id, completedLessonId)
                  ? { ...item, userStatus: "COMPLETED" }
                  : item
              )
            : entry.lessons,
        };
      }

      const trimmedPages = trimSessionSwrMap(nextPages, 96);
      writeSessionSwr(AUDIO_TOPICS_SESSION_KEY, nextSummaries);
      writeSessionSwr(AUDIO_TOPIC_PAGES_SESSION_KEY, trimmedPages);

      return {
        audioLessonsTimestamp: 0,
        catalogByMode: nextCatalogByMode,
        topicSummariesByMode: nextSummaries,
        topicLessonsCache: trimmedPages,
      };
    });
  },

  invalidateCompletedTopicsCache: (completedLessonId, completedMode) => {
    get().markAudioCachesStale(completedLessonId, completedMode);
  },

  fetchAudioLessons: async (options = {}) => {
    const { forceRefresh = false, userId = "", mode = "audio" } = options;
    const normalizedMode = normalizeCatalogMode(mode);
    const effectiveUserId = isAuthenticatedUserId(userId) ? userId.trim() : null;
    const state = get();
    const modeEntry = state.catalogByMode[normalizedMode];

    // Backward compatibility: honor direct setState({ audioLessons, audioLessonsTimestamp }) seeding in SWR tests
    const useLegacyAudioMirror =
      normalizedMode === "audio" &&
      state.audioLessons.length > 0 &&
      (modeEntry.lessons.length === 0 || state.audioLessonsTimestamp > modeEntry.timestamp);

    const effectiveCachedLessons = useLegacyAudioMirror ? state.audioLessons : modeEntry.lessons;
    const effectiveTimestamp = useLegacyAudioMirror ? state.audioLessonsTimestamp : modeEntry.timestamp;

    const hasCache = effectiveCachedLessons.length > 0;
    const stale = isAudioEntryStale(effectiveTimestamp);
    const userChanged = Boolean(
      !useLegacyAudioMirror &&
        modeEntry.userId !== undefined &&
        modeEntry.userId !== effectiveUserId
    );

    // Cache hit: 0ms instant return
    if (hasCache && !stale && !forceRefresh && !userChanged) {
      return effectiveCachedLessons;
    }

    // Only display blocking skeleton when cache is empty (Frame 0 SWR Principle)
    if (!hasCache) {
      set({ isAudioLessonsLoading: true, audioLessonsError: null });
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerAudioEpochController();

    try {
      const res = await fetch(`/api/listening/lessons?mode=${encodeURIComponent(normalizedMode)}`, {
        signal,
        headers: { Accept: "application/json" },
      });

      if (startEpoch !== get().requestEpoch || signal.aborted) {
        set({ isAudioLessonsLoading: false });
        return effectiveCachedLessons;
      }

      if (res.ok) {
        const json = await res.json();
        if (startEpoch !== get().requestEpoch || signal.aborted) {
          set({ isAudioLessonsLoading: false });
          return effectiveCachedLessons;
        }
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          const sanitized = sanitizeLessonsForMode(json.data, normalizedMode);
          const now = Date.now();

          set((prev) => ({
            ...(normalizedMode === "audio"
              ? { audioLessons: sanitized, audioLessonsTimestamp: now }
              : {}),
            catalogByMode: {
              ...prev.catalogByMode,
              [normalizedMode]: {
                lessons: sanitized,
                timestamp: now,
                userId: effectiveUserId,
              },
            },
            isAudioLessonsLoading: false,
            audioLessonsError: null,
          }));

          // Backup lightweight card array in mode-specific localStorage key (never stores transcripts)
          if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
            try {
              window.localStorage.setItem(
                getCatalogStorageKey(normalizedMode),
                JSON.stringify(sanitized.map(stripAudioTranscriptForStorage))
              );
            } catch {}
          }

          return sanitized;
        }
      }
      throw new Error(`Listening lessons API returned status ${res.status}`);
    } catch (err: any) {
      if (startEpoch !== get().requestEpoch || signal.aborted || err?.name === "AbortError") {
        set({ isAudioLessonsLoading: false });
        return effectiveCachedLessons;
      }
      console.warn("[AudioCatalogStore] API fetch fallback to mock data:", err?.message);

      if (!hasCache) {
        const audioMocks = MOCK_LESSONS_DATA.filter((l: any) => !isVideoLessonIdentifier(l?.id, l)).map(
          pickAudioCatalogCard
        );
        const videoMocks = MOCK_VIDEO_LESSONS.map(mapMockVideoLessonToCatalogItem).map(
          pickAudioCatalogCard
        );
        const fallback =
          normalizedMode === "audio"
            ? audioMocks
            : normalizedMode === "video"
              ? videoMocks
              : [...audioMocks, ...videoMocks];
        const now = Date.now();

        set((prev) => ({
          ...(normalizedMode === "audio"
            ? { audioLessons: fallback, audioLessonsTimestamp: now }
            : {}),
          catalogByMode: {
            ...prev.catalogByMode,
            [normalizedMode]: {
              lessons: fallback,
              timestamp: now,
              userId: effectiveUserId,
            },
          },
          isAudioLessonsLoading: false,
          audioLessonsError: err?.message || "Failed to load audio lessons",
        }));
        return fallback;
      }

      set({ isAudioLessonsLoading: false });
      return effectiveCachedLessons;
    } finally {
      cleanup();
    }
  },

  fetchAudioTopics: async (options = {}) => {
    get().hydrateTopicCachesFromSession();
    const {
      mode = "dictation",
      userId = "",
      level = "Tất cả",
      search = "",
      forceRefresh = false,
      signal: externalSignal,
    } = options;
    if (externalSignal?.aborted) {
      throw createAudioAbortError();
    }
    const effectiveUserId = isAuthenticatedUserId(userId) ? userId.trim() : null;
    const summaryKey = buildAudioTopicsSummaryKey(mode, effectiveUserId, { level, search });

    const cached = get().topicSummariesByMode[summaryKey];
    if (
      cached &&
      cached.data?.topics?.length > 0 &&
      !isAudioEntryStale(cached.timestamp) &&
      !forceRefresh &&
      cached.userId === effectiveUserId
    ) {
      return cached.data;
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerAudioEpochController(externalSignal);

    try {
      const qs = new URLSearchParams({ mode });
      if (level && level !== "Tất cả") {
        qs.set("level", level);
      }
      if (search.trim()) {
        qs.set("search", search.trim());
      }
      const res = await fetch(`/api/listening/categories?${qs.toString()}`, {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createAudioAbortError();
      }
      if (!res.ok) {
        throw new Error(`Listening categories API returned status ${res.status}`);
      }
      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createAudioAbortError();
      }
      if (!json?.success || !Array.isArray(json.topics)) {
        throw new Error(json?.error || "Invalid audio categories response");
      }

      const summary: AudioTopicSummaryResult = {
        topics: json.topics,
        totalLessons:
          typeof json.totalLessons === "number"
            ? json.totalLessons
            : json.topics.reduce((acc: number, t: AudioTopicSummary) => acc + (t.lessonsCount || 0), 0),
        completedCount: typeof json.completedCount === "number" ? json.completedCount : 0,
      };

      const now = Date.now();
      set((state) => {
        if (startEpoch !== state.requestEpoch || signal.aborted) return {};
        const nextSummaries = {
          ...state.topicSummariesByMode,
          [summaryKey]: {
            data: summary,
            timestamp: now,
            userId: effectiveUserId,
            version: AUDIO_CATALOG_CACHE_VERSION,
          },
        };
        writeSessionSwr(AUDIO_TOPICS_SESSION_KEY, nextSummaries);
        return { topicSummariesByMode: nextSummaries };
      });

      return summary;
    } finally {
      cleanup();
    }
  },

  fetchAudioTopicLessons: async (params, options = {}) => {
    get().hydrateTopicCachesFromSession();
    const { forceRefresh = false, signal: externalSignal } = options;
    if (externalSignal?.aborted) {
      throw createAudioAbortError();
    }

    const tab = params.tab || "dictation";
    const topic = normalizeAudioTopicSlug(params.topic || "all");
    const level = params.level || "Tất cả";
    const search = (params.search || "").trim();
    const sort = params.sort || "popular";
    const page = params.page && params.page > 0 ? params.page : 1;
    const limit =
      params.limit && params.limit > 0 ? params.limit : DEFAULT_AUDIO_SECTION_LIMIT;
    const effectiveUserId = isAuthenticatedUserId(params.userId) ? String(params.userId).trim() : null;

    const cacheKey = buildAudioTopicPageCacheKey({
      ...params,
      topic,
      limit,
      page,
    });
    const cached = get().topicLessonsCache[cacheKey];
    if (
      cached &&
      !isAudioEntryStale(cached.timestamp) &&
      !forceRefresh &&
      cached.userId === effectiveUserId
    ) {
      return cached.data;
    }

    const startEpoch = get().requestEpoch;
    const { signal, cleanup } = registerAudioEpochController(externalSignal);

    try {
      const qs = new URLSearchParams({
        mode: "audio",
        paged: "1",
        topic,
        tab,
        level,
        sort,
        page: String(page),
        limit: String(limit),
      });
      if (search) {
        qs.set("search", search);
      }

      const res = await fetch(`/api/listening/lessons?${qs.toString()}`, {
        signal,
        headers: { Accept: "application/json" },
      });
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createAudioAbortError();
      }
      if (!res.ok) {
        throw new Error(`Listening topic lessons API returned status ${res.status}`);
      }

      const json = await res.json();
      if (signal.aborted || startEpoch !== get().requestEpoch) {
        throw createAudioAbortError();
      }
      if (!json?.success) {
        throw new Error(json?.error || "Failed to load audio topic lessons");
      }

      const rawLessons = Array.isArray(json.lessons)
        ? json.lessons
        : Array.isArray(json.data)
          ? json.data
          : [];
      const sanitized = sanitizeLessonsForMode(rawLessons, "audio").map(pickAudioCatalogCard);
      const total = typeof json.total === "number" ? json.total : sanitized.length;
      const hasMore =
        typeof json.hasMore === "boolean"
          ? json.hasMore
          : typeof json.pagination?.hasMore === "boolean"
            ? json.pagination.hasMore
            : (page - 1) * limit + sanitized.length < total;
      const result: AudioTopicPageResult = { lessons: sanitized, total, hasMore };

      set((state) => {
        if (startEpoch !== state.requestEpoch || signal.aborted) return {};
        const nextCache = trimSessionSwrMap(
          {
            ...state.topicLessonsCache,
            [cacheKey]: {
              data: result,
              timestamp: Date.now(),
              userId: effectiveUserId,
              version: AUDIO_CATALOG_CACHE_VERSION,
            },
          },
          96
        );
        writeSessionSwr(AUDIO_TOPIC_PAGES_SESSION_KEY, nextCache);
        return { topicLessonsCache: nextCache };
      });

      return result;
    } finally {
      cleanup();
    }
  },

  /**
   * SWR Audio Lesson Detail Fetch:
   * Keyed by lessonId (supports canonical aliases).
   */
  fetchAudioLessonDetail: async (lessonId: string, options = {}) => {
    if (!lessonId) return null;
    const { forceRefresh = false } = options;
    const canonical = resolveCanonicalLessonId(lessonId) || lessonId;

    const cachedEntry = get().audioDetailCache[lessonId] || get().audioDetailCache[canonical];
    const hasCache = Boolean(cachedEntry && cachedEntry.data && Array.isArray(cachedEntry.data.transcript));
    const stale = cachedEntry ? isAudioEntryStale(cachedEntry.timestamp) : true;

    // Cache hit: 0ms instant return
    if (hasCache && !stale && !forceRefresh) {
      return cachedEntry!.data;
    }

    // Check localStorage before network fetch
    if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
      try {
        const raw =
          window.localStorage.getItem(`xp_voca_audio_detail_${canonical}`) ||
          window.localStorage.getItem(`xp_voca_audio_detail_${lessonId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.transcript) && parsed.transcript.length > 0) {
            set((state) => ({
              audioDetailCache: {
                ...state.audioDetailCache,
                [parsed.id]: { data: parsed, timestamp: Date.now() },
                [lessonId]: { data: parsed, timestamp: Date.now() },
                [canonical]: { data: parsed, timestamp: Date.now() },
              },
            }));
            if (!forceRefresh) {
              return parsed;
            }
          }
        }
      } catch {}
    }

    try {
      const res = await fetch(`/api/listening/lessons/${encodeURIComponent(canonical)}`, {
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const detail = json.data;
          set((state) => ({
            audioDetailCache: {
              ...state.audioDetailCache,
              [detail.id]: { data: detail, timestamp: Date.now() },
              [lessonId]: { data: detail, timestamp: Date.now() },
              [canonical]: { data: detail, timestamp: Date.now() },
            },
          }));

          if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
            try {
              window.localStorage.setItem(`xp_voca_audio_detail_${canonical}`, JSON.stringify(detail));
              window.localStorage.setItem(`xp_voca_audio_detail_${detail.id}`, JSON.stringify(detail));
            } catch {}
          }

          return detail;
        }
      }
    } catch (err) {
      console.warn("[AudioCatalogStore] Failed to fetch lesson detail from API:", err);
    }

    // Fallback to MOCK_LESSONS_DATA
    const mock = MOCK_LESSONS_DATA.find((m) => isSameLessonId(m.id, canonical) || isSameLessonId(m.id, lessonId));
    if (mock) {
      set((state) => ({
        audioDetailCache: {
          ...state.audioDetailCache,
          [mock.id]: { data: mock, timestamp: Date.now() },
          [lessonId]: { data: mock, timestamp: Date.now() },
        },
      }));
      return mock;
    }

    return hasCache ? cachedEntry!.data : null;
  },

  // Filter Setters
  setListingSearch: (query: string) => {
    set((state) => ({
      filters: {
        ...state.filters,
        listingSearch: query,
      },
    }));
  },

  setActiveCategoryTab: (tab: AudioCategoryTab) => {
    set((state) => ({
      filters: {
        ...state.filters,
        activeCategoryTab: tab,
      },
    }));
  },

  setAudioTopic: (topic: AudioTopicSlug) => {
    const normalizedTopic = normalizeAudioTopicSlug(topic);
    set((state) => ({
      filters: {
        ...state.filters,
        audioTopic: normalizedTopic,
      },
    }));
  },

  setAudioLevel: (level: AudioLevelFilter) => {
    set((state) => ({
      filters: {
        ...state.filters,
        audioLevel: level,
      },
    }));
  },

  setAudioSortBy: (sort: AudioSortOption) => {
    set((state) => ({
      filters: {
        ...state.filters,
        audioSortBy: sort,
      },
    }));
  },

  setShuffleSeedBasic: (seed) => {
    set((state) => ({
      filters: {
        ...state.filters,
        shuffleSeedBasic: typeof seed === "function" ? seed(state.filters.shuffleSeedBasic) : seed,
      },
    }));
  },

  setShuffleSeedIntermediate: (seed) => {
    set((state) => ({
      filters: {
        ...state.filters,
        shuffleSeedIntermediate: typeof seed === "function" ? seed(state.filters.shuffleSeedIntermediate) : seed,
      },
    }));
  },

  setShuffleSeedAdvanced: (seed) => {
    set((state) => ({
      filters: {
        ...state.filters,
        shuffleSeedAdvanced: typeof seed === "function" ? seed(state.filters.shuffleSeedAdvanced) : seed,
      },
    }));
  },

  setScrollPosition: (pos: number) => {
    set((state) => ({
      filters: {
        ...state.filters,
        scrollPosition: pos,
      },
    }));
  },

  resetFilters: () => {
    set({ filters: { ...DEFAULT_AUDIO_FILTERS } });
  },

  // Cache Invalidation
  invalidateCache: (scope = "all") => {
    if (scope === "all" || scope === "lessons") {
      abortAllInFlightAudioRequests();
    }

    set((state) => {
      const next = { ...state };
      if (scope === "all") {
        next.hasClientHydrated = false;
        next.hasSessionHydrated = false;
      }
      if (scope === "all" || scope === "lessons") {
        next.requestEpoch = state.requestEpoch + 1;
        next.audioLessons = [];
        next.audioLessonsTimestamp = 0;
        next.audioLessonsError = null;
        next.catalogByMode = createEmptyCatalogByMode();
        next.topicSummariesByMode = {};
        next.topicLessonsCache = {};
        next.hasSessionHydrated = false;
      }
      if (scope === "all" || scope === "detail") {
        next.audioDetailCache = {};
      }
      return next;
    });

    if (scope === "all" || scope === "lessons") {
      removeSessionSwr(AUDIO_TOPICS_SESSION_KEY);
      removeSessionSwr(AUDIO_TOPIC_PAGES_SESSION_KEY);
    }

    if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
      if (scope === "all" || scope === "lessons") {
        try {
          window.localStorage.removeItem(getCatalogStorageKey("audio"));
          window.localStorage.removeItem(getCatalogStorageKey("video"));
          window.localStorage.removeItem(getCatalogStorageKey("all"));
        } catch {}
      }
      if (scope === "all" || scope === "detail") {
        clearLocalStorageDetailKeys(
          (k) => k.startsWith("xp_voca_audio_detail_") || k.startsWith("xp_voca_listening_detail_")
        );
      }
    }
  },

  invalidateLessonDetailCache: (lessonId: string) => {
    if (!lessonId) return;
    const { canonical, candidates } = collectLessonIdCandidates(lessonId);

    set((state) => {
      const nextDetailCache: Record<string, CachedAudioEntry<any>> = {};
      for (const [k, entry] of Object.entries(state.audioDetailCache)) {
        const entryId = entry?.data?.id ? String(entry.data.id) : "";
        const matchesKey = candidates.has(k) || isSameLessonId(k, canonical);
        const matchesEntryId = Boolean(entryId && (candidates.has(entryId) || isSameLessonId(entryId, canonical)));
        if (matchesKey || matchesEntryId) {
          candidates.add(k);
          if (entryId) candidates.add(entryId);
          continue;
        }
        nextDetailCache[k] = entry;
      }
      return { audioDetailCache: nextDetailCache };
    });

    const candidateList = Array.from(candidates);
    clearLocalStorageDetailKeys((k) => {
      if (k.startsWith("xp_voca_audio_detail_")) {
        const suffix = k.slice("xp_voca_audio_detail_".length);
        return candidates.has(suffix) || isSameLessonId(suffix, canonical);
      }
      if (k.startsWith("xp_voca_listening_detail_")) {
        const rest = k.slice("xp_voca_listening_detail_".length);
        return candidateList.some((c) => rest === c || rest.startsWith(`${c}_`));
      }
      return false;
    });
  },
}));

registerSessionStoreHooks("audioCatalogStore", {
  onPurgeSession: () => {
    useAudioCatalogStore.getState().invalidateCache("all");
  },
  onAccountChanged: ({ isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && !isSameRealAccountF5) {
      useAudioCatalogStore.getState().invalidateCache("all");
    }
  },
});
