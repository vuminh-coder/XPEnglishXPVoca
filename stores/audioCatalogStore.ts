import { create } from "zustand";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import {
  resolveCanonicalLessonId,
  isSameLessonId,
  isAuthenticatedUserId,
} from "@/features/listening/utils/lessonIdHelper";
import { isVideoLessonIdentifier } from "@/features/listening/utils/lessonMedia";

export type AudioCategoryTab = "all" | "basic" | "intermediate" | "advanced" | "completed";
export type AudioTopicSlug =
  | "all"
  | "daily-life"
  | "travel-culture"
  | "business-career"
  | "tech-academic"
  | "toeic"
  | "completed";
export type AudioLevelFilter = "Tất cả" | "A1-A2" | "B1-B2" | "C1-C2";
export type AudioSortOption = "popular" | "shortest" | "title_asc";
export type AudioCatalogMode = "audio" | "video" | "all";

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

  // Lesson Detail Cache (keyed by lessonId, pad3, or canonical ID)
  audioDetailCache: Record<string, CachedAudioEntry<any>>;
  isLoadingDetail: boolean;

  // Preserved Filter States (Survives route changes and back/forward navigation)
  filters: AudioCatalogFilters;

  // SWR Actions
  fetchAudioLessons: (options?: { forceRefresh?: boolean; userId?: string; mode?: string }) => Promise<any[]>;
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

    try {
      const res = await fetch(`/api/listening/lessons?mode=${encodeURIComponent(normalizedMode)}`, {
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        const json = await res.json();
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

          // Backup plain JSON array in mode-specific localStorage key for cold reboot
          if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
            try {
              window.localStorage.setItem(
                getCatalogStorageKey(normalizedMode),
                JSON.stringify(sanitized)
              );
            } catch {}
          }

          return sanitized;
        }
      }
      throw new Error(`Listening lessons API returned status ${res.status}`);
    } catch (err: any) {
      console.warn("[AudioCatalogStore] API fetch fallback to mock data:", err?.message);

      if (!hasCache) {
        const audioMocks = MOCK_LESSONS_DATA.filter((l: any) => !isVideoLessonIdentifier(l?.id, l));
        const videoMocks = MOCK_VIDEO_LESSONS.map(mapMockVideoLessonToCatalogItem);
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
    set((state) => ({
      filters: {
        ...state.filters,
        audioTopic: topic,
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
    set((state) => {
      const next = { ...state };
      if (scope === "all" || scope === "lessons") {
        next.audioLessons = [];
        next.audioLessonsTimestamp = 0;
        next.audioLessonsError = null;
        next.catalogByMode = createEmptyCatalogByMode();
      }
      if (scope === "all" || scope === "detail") {
        next.audioDetailCache = {};
      }
      return next;
    });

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
