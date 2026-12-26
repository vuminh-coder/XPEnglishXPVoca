import { create } from "zustand";
import { extractYouTubeVideoId } from "@/features/listening/utils/videoUrlHelper";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { useNotificationStore } from "@/stores/notificationStore";
import { VideoStudySetResponse } from "@/shared/types";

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
}

export interface MyVideoSessionState {
  activeVideoId: string | null;
  rightPanelTab: "subtitles" | "dictation" | "study-set";
  subViewMode: "rolling" | "full";
  searchQuery: string;
  selectedCategory: string;
  selectedFilter: "all" | "learning" | "done" | "favorite";
  videoExercisePositions: Record<string, number>;
}

export const DEFAULT_MYVIDEO_SESSION: MyVideoSessionState = {
  activeVideoId: null,
  rightPanelTab: "subtitles",
  subViewMode: "rolling",
  searchQuery: "",
  selectedCategory: "Tất cả",
  selectedFilter: "all",
  videoExercisePositions: {},
};

import { PRESET_YOUTUBE_VIDEOS } from "@/features/listening/data/defaultVideoPresets";
export { PRESET_YOUTUBE_VIDEOS };

export function getMyVideosStorageKey(userId?: string | null): string {
  const uid = userId?.trim() || "guest";
  return `xp_voca_my_videos_${uid}`;
}

function getDeletedVideosStorageKey(userId?: string | null): string {
  const uid = userId?.trim() || "guest";
  return `xp_voca_my_videos_deleted_${uid}`;
}

export function clearUserMyVideoLocalStorage(userId?: string | null): void {
  const uid = userId?.trim();
  if (!uid) return;
  if (typeof window !== "undefined") {
    const keysToRemove = [
      getMyVideosStorageKey(uid),
      getDeletedVideosStorageKey(uid),
      `xp_voca_video_dict_rewards_${uid}`,
      `xp_voca_video_shadow_rewards_${uid}`,
      `xp_voca_video_dict_done_${uid}`,
      `xp_voca_video_quiz_done_${uid}`,
    ];
    for (const key of keysToRemove) {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
    try {
      const studySetSuffix = `_${uid}`;
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const sKey = sessionStorage.key(i);
        if (sKey && sKey.startsWith("xp_video_study_set_") && sKey.endsWith(studySetSuffix)) {
          sessionStorage.removeItem(sKey);
        }
      }
    } catch {}
  }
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
        ? (v.subtitles || []).map(({ wordTimings: _wt, ...compactSub }) => compactSub)
        : [],
    };
  });
}

function writeVideosToLocalStorage(userId: string, videos: YouTubeVideoItem[], deletedIds?: string[]) {
  if (typeof window === "undefined") return;
  const key = getMyVideosStorageKey(userId);
  try {
    localStorage.setItem(key, JSON.stringify(compactVideosForStorage(videos)));
  } catch {
    try {
      // Retry keeping subtitles only on top 8 videos if storage quota is tight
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
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getDeletedVideosStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

const positionSyncTimers = new Map<string, ReturnType<typeof setTimeout>>();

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
          title: "Đồng bộ thư viện video bị gián đoạn",
          message: "Thay đổi đã được giữ cục bộ nhưng chưa thể đồng bộ lên máy chủ.",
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
        message: "Thay đổi thư viện video tạm thời chỉ được lưu cục bộ.",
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
  session: MyVideoSessionState;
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
}

export const useVideoStore = create<VideoState>((set, get) => ({
  activeUserId: "guest",
  savedVideos: PRESET_YOUTUBE_VIDEOS,
  isHydratingVideos: false,
  deletedVideoIds: [],
  session: { ...DEFAULT_MYVIDEO_SESSION },

  setSession: (session) =>
    set((state) => ({
      session: { ...state.session, ...session },
    })),

  resetSession: () =>
    set({
      session: { ...DEFAULT_MYVIDEO_SESSION },
    }),

  resetForUser: (nextUserId = null) => {
    for (const timer of positionSyncTimers.values()) {
      clearTimeout(timer);
    }
    positionSyncTimers.clear();
    const uid = nextUserId?.trim() || "guest";
    set({
      activeUserId: uid,
      savedVideos: uid === "guest" ? PRESET_YOUTUBE_VIDEOS : [],
      isHydratingVideos: false,
      deletedVideoIds: [],
      session: { ...DEFAULT_MYVIDEO_SESSION },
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

  loadSavedVideos: (userId) => {
    const uid = userId?.trim() || get().activeUserId || "guest";
    const isSwitchingUser = uid !== get().activeUserId;
    const deletedIds = readDeletedIds(uid);
    if (isSwitchingUser) {
      set({
        activeUserId: uid,
        deletedVideoIds: deletedIds,
        session: { ...DEFAULT_MYVIDEO_SESSION },
      });
    } else {
      set({ deletedVideoIds: deletedIds });
    }

    if (typeof window !== "undefined") {
      try {
        const scopedKey = getMyVideosStorageKey(uid);
        let stored = localStorage.getItem(scopedKey);

        // One-time safe migration only for guest or uninitialized cache from legacy global key
        if (stored === null && uid === "guest") {
          stored = localStorage.getItem("xp_voca_my_videos");
        }

        if (stored !== null) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            if (parsed.length === 0) {
              // Respect intentional deletion of every video ("[]") without resurrecting presets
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
              for (const v of parsed) {
                if (typeof v?.lastSubIndex === "number" && v.lastSubIndex >= 0) {
                  positions[v.id] = v.lastSubIndex;
                }
              }
              set((state) => ({
                savedVideos: parsed,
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

        // First-run defaults excluding any user-deleted preset IDs
        const initialPresets = PRESET_YOUTUBE_VIDEOS.filter((p) => !deletedIds.includes(p.id));
        writeVideosToLocalStorage(uid, initialPresets, deletedIds);
        set({ savedVideos: initialPresets });
      } catch (e) {
        console.error("Error loading saved videos:", e);
      }
    }
  },

  hydrateUserVideos: async (userId) => {
    const uid = userId?.trim() || "guest";
    get().loadSavedVideos(uid);

    if (!isAuthenticatedUserId(uid) || typeof window === "undefined" || typeof fetch !== "function") {
      return;
    }

    try {
      set({ isHydratingVideos: true });
      const res = await fetch("/api/myvideo", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (!data?.success || !Array.isArray(data.videos)) return;

      const deletedIds = readDeletedIds(uid);
      const dbVideos = data.videos as YouTubeVideoItem[];
      const dbById = new Map(dbVideos.map((v) => [v.id, v]));

      // Hydrate preset wordTimings back onto DB preset overrides so Karaoke stays smooth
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

      // Keep local unsynced custom videos or non-deleted presets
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
      for (const v of mergedList) {
        if (typeof v.lastSubIndex === "number" && v.lastSubIndex >= 0) {
          positions[v.id] = v.lastSubIndex;
        }
      }

      writeVideosToLocalStorage(uid, mergedList, deletedIds);
      set((state) => ({
        savedVideos: mergedList,
        session: { ...state.session, videoExercisePositions: positions },
      }));
    } catch {
    } finally {
      set({ isHydratingVideos: false });
    }
  },

  addVideo: (video) => {
    const uid = get().activeUserId || "guest";
    const current = get().savedVideos;
    if (current.some((v) => v.id === video.id)) return;
    const nextDeleted = get().deletedVideoIds.filter((id) => id !== video.id);
    const next = [video, ...current];
    set({ savedVideos: next, deletedVideoIds: nextDeleted });
    writeVideosToLocalStorage(uid, next, nextDeleted);

    if (isAuthenticatedUserId(uid)) {
      void syncVideoToApi("POST", video, true);
    }
  },

  removeVideo: (id) => {
    const uid = get().activeUserId || "guest";
    const nextDeleted = Array.from(new Set([...get().deletedVideoIds, id]));
    const next = get().savedVideos.filter((v) => v.id !== id);
    set({ savedVideos: next, deletedVideoIds: nextDeleted });
    writeVideosToLocalStorage(uid, next, nextDeleted);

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
    set({ savedVideos: next });
    writeVideosToLocalStorage(uid, next);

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
    set({ savedVideos: next });
    writeVideosToLocalStorage(uid, next);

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
    set({ savedVideos: next });
    writeVideosToLocalStorage(uid, next);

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
    set({ savedVideos: next });
    writeVideosToLocalStorage(uid, next);

    if (isAuthenticatedUserId(uid)) {
      void syncVideoToApi("PATCH", {
        videoId: id,
        studySet,
        fallbackVideo: target,
      });
    }
  },
}));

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
