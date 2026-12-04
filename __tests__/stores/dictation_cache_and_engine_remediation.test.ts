// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import {
  useAudioCatalogStore,
  AUDIO_CATALOG_STALE_TIME_MS,
  isAudioEntryStale,
} from "@/stores/audioCatalogStore";
import {
  useVideoCatalogStore,
  VIDEO_CATALOG_STALE_TIME_MS,
  buildLessonQueryKey,
  isEntryStale,
} from "@/stores/videoCatalogStore";
import * as dictationEngineModule from "@/features/listening/utils/dictationEngine";
import {
  isAuthenticatedUserId,
  resolveCanonicalLessonId,
  isSameLessonId,
} from "@/features/listening/utils/lessonIdHelper";
import {
  isVideoLessonIdentifier,
  resolveLessonMedia,
  buildEffectiveSentence,
} from "@/features/listening/utils/lessonMedia";
import {
  getLessonCoverImage,
  UNIQUE_UNSPLASH_PHOTOS,
} from "@/shared/utils/lessonImageMapper";
import { getLessonCoverImage as getListeningCoverImage } from "@/features/listening/utils/lessonImageMapper";
import { speakLessonText, stopTTS } from "@/shared/utils/ttsEngine";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";

type ExtendedAudioCatalogState = ReturnType<typeof useAudioCatalogStore.getState>;

type ExtendedDictationEngineModule = typeof dictationEngineModule & {
  MIN_DICTATION_XP_ACCURACY_RATIO?: number;
  isEligibleForDictationXp?: (matchedCount: number, totalCount: number) => boolean;
};

const dictationEngine = dictationEngineModule as ExtendedDictationEngineModule;

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => {
      store.clear();
    },
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
}

function installMemoryStorages() {
  const localMock = createMemoryStorage();
  const sessionMock = createMemoryStorage();

  Object.defineProperty(window, "localStorage", {
    writable: true,
    configurable: true,
    value: localMock,
  });
  Object.defineProperty(globalThis, "localStorage", {
    writable: true,
    configurable: true,
    value: localMock,
  });
  Object.defineProperty(window, "sessionStorage", {
    writable: true,
    configurable: true,
    value: sessionMock,
  });
  Object.defineProperty(globalThis, "sessionStorage", {
    writable: true,
    configurable: true,
    value: sessionMock,
  });

  return { localMock, sessionMock };
}

describe("Dictation Store Cache Separation, Engine & Media Utils Remediation (R4)", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    installMemoryStorages();
    useAudioCatalogStore.getState().invalidateCache("all");
    useVideoCatalogStore.getState().invalidateCache("all");
    useVideoCatalogStore.getState().resetFilters();
    stopTTS();
  });

  afterEach(() => {
    stopTTS();
    vi.useRealTimers();
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 1. P0-04 / P0-05: Audio & Video Catalog Store Mode Isolation & SWR
  // =========================================================================
  describe("useAudioCatalogStore Mode-Partitioned Cache & Shadowing Compatibility", () => {
    it("separates audio, video, and all mode caches and writes mode-specific localStorage keys without ?userId=", async () => {
      const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("mode=video")) {
          return new Response(
            JSON.stringify({
              success: true,
              data: [
                {
                  id: "vid_ted_01",
                  title: "Video TED Talk",
                  audioUrl: "https://www.youtube.com/watch?v=abc12345678",
                  isVideo: true,
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: [
              {
                id: "listen_001",
                title: "Audio Greeting",
                audioUrl: "tts://lesson/1",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      });
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      const audioList = await useAudioCatalogStore
        .getState()
        .fetchAudioLessons({ userId: "auth_user_1", mode: "audio", forceRefresh: true });

      expect(audioList.map((l: any) => l.id)).toEqual(["listen_001"]);
      expect(useAudioCatalogStore.getState().audioLessons.map((l: any) => l.id)).toEqual([
        "listen_001",
      ]);

      const stateAfterAudio = useAudioCatalogStore.getState() as ExtendedAudioCatalogState;
      const audioModeEntry = stateAfterAudio.catalogByMode?.audio as
        | { lessons?: any[]; data?: any[]; timestamp: number }
        | undefined;
      expect(audioModeEntry).toBeDefined();
      const audioBucket = audioModeEntry?.lessons ?? audioModeEntry?.data;
      expect(audioBucket?.map((l: any) => l.id)).toEqual(["listen_001"]);

      const videoList = await useAudioCatalogStore
        .getState()
        .fetchAudioLessons({ userId: "auth_user_1", mode: "video", forceRefresh: true });

      expect(videoList.map((l: any) => l.id)).toEqual(["vid_ted_01"]);

      const stateAfterVideo = useAudioCatalogStore.getState() as ExtendedAudioCatalogState;
      expect(stateAfterVideo.catalogByMode?.video).toBeDefined();
      expect(window.localStorage.getItem("xp_voca_listening_catalog_audio")).toBeTruthy();
      expect(window.localStorage.getItem("xp_voca_listening_catalog_video")).toBeTruthy();

      // Sequential return to audio must never serve video lessons
      const audioAgain = await useAudioCatalogStore
        .getState()
        .fetchAudioLessons({ userId: "auth_user_1", mode: "audio" });
      expect(audioAgain.map((l: any) => l.id)).toEqual(["listen_001"]);
      expect(audioAgain.some((l: any) => String(l.id).startsWith("vid_"))).toBe(false);

      // Verify ShadowingPageContent backward-compatible fields remain present
      expect(Array.isArray(useAudioCatalogStore.getState().audioLessons)).toBe(true);
      expect(typeof useAudioCatalogStore.getState().isAudioLessonsLoading).toBe("boolean");
      expect(useAudioCatalogStore.getState().filters).toHaveProperty("listingSearch");
      expect(useAudioCatalogStore.getState().audioDetailCache).toBeDefined();

      // Verify all mode works and uses _all key
      await useAudioCatalogStore
        .getState()
        .fetchAudioLessons({ userId: "auth_user_1", mode: "all", forceRefresh: true });
      expect(window.localStorage.getItem("xp_voca_listening_catalog_all")).toBeTruthy();

      // Verify ?userId= is omitted from fetch URLs (P0-05 IDOR hardening)
      for (const call of fetchMock.mock.calls) {
        expect(String(call[0])).not.toContain("userId=");
      }
    });

    it("omits ?userId= in fetchAudioLessonDetail and respects SWR TTL + invalidateCache", async () => {
      const fetchMock = vi.fn<(...args: any[]) => Promise<Response>>(async () => {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: "listen_001",
              title: "Detail Lesson 1",
              transcript: [{ id: 1, text: "Hello world." }],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      });
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      const detail1 = await useAudioCatalogStore
        .getState()
        .fetchAudioLessonDetail("1", { userId: "auth_user_1" });
      expect(detail1?.id).toBe("listen_001");
      expect(String(fetchMock.mock.calls[0][0])).not.toContain("userId=");

      // SWR hit avoids second fetch
      const detail2 = await useAudioCatalogStore
        .getState()
        .fetchAudioLessonDetail("listen_001", { userId: "auth_user_1" });
      expect(detail2?.id).toBe("listen_001");
      expect(fetchMock).toHaveBeenCalledTimes(1);

      // forceRefresh bypasses cache
      await useAudioCatalogStore
        .getState()
        .fetchAudioLessonDetail("listen_001", { forceRefresh: true });
      expect(fetchMock).toHaveBeenCalledTimes(2);

      // invalidateCache("lessons") clears timestamps
      useAudioCatalogStore.getState().invalidateCache("lessons");
      const invalidatedState = useAudioCatalogStore.getState() as ExtendedAudioCatalogState;
      expect(invalidatedState.audioLessonsTimestamp).toBe(0);
    });

    it("detects stale timestamps accurately via isAudioEntryStale", () => {
      const now = Date.now();
      expect(isAudioEntryStale(now)).toBe(false);
      expect(isAudioEntryStale(now - AUDIO_CATALOG_STALE_TIME_MS - 1000)).toBe(true);
      expect(isAudioEntryStale(0)).toBe(true);
    });

    it("recovers safely to empty arrays when localStorage contains corrupted JSON on cold store init", async () => {
      window.localStorage.setItem("xp_voca_listening_catalog_audio", "{corrupted_json!!!");
      window.localStorage.setItem("xp_voca_listening_catalog_video", "not-valid-json[");

      vi.resetModules();
      const freshStoreModule = await import("@/stores/audioCatalogStore");
      const freshState = freshStoreModule.useAudioCatalogStore.getState();
      expect(Array.isArray(freshState.audioLessons)).toBe(true);
      expect(freshState.audioLessons).toEqual([]);
    });
  });

  describe("useVideoCatalogStore Query Key, Combined Filters & Detail Cache", () => {
    it("builds deterministic query keys and checks VIDEO_CATALOG_STALE_TIME_MS", () => {
      const key1 = buildLessonQueryKey({
        selectedCategory: "ted-ed",
        selectedLevel: "B2",
        searchQuery: "Habit",
        sortBy: "newest",
      });
      const key2 = buildLessonQueryKey({
        selectedCategory: "ted-ed",
        selectedLevel: "B2",
        searchQuery: "habit",
        sortBy: "newest",
      });
      expect(key1).toBe(key2);
      expect(isEntryStale(Date.now())).toBe(false);
      expect(isEntryStale(Date.now() - VIDEO_CATALOG_STALE_TIME_MS - 1000)).toBe(true);
    });

    it("sends limit=150 with combined category, level, and search query params and caches mov_rom_08 detail", async () => {
      const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/video-catalog/lessons/mov_rom_08")) {
          return new Response(
            JSON.stringify({
              success: true,
              lesson: {
                id: "mov_rom_08",
                title: "500 Days of Summer",
                segments: [{ orderIndex: 1, text: "Segment 1" }],
              },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            lessons: [
              {
                id: "mov_rom_08",
                title: "500 Days of Summer",
                cefrLevel: "B2",
                hasFullData: true,
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      });
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      const list = await useVideoCatalogStore.getState().fetchLessons({
        selectedCategory: "romance-cinema",
        selectedLevel: "B2",
        searchQuery: "Summer",
      });
      expect(list.some((l) => l.id === "mov_rom_08")).toBe(true);
      const calledUrl = String(fetchMock.mock.calls[0][0]);
      expect(calledUrl).toContain("limit=150");
      expect(calledUrl).toContain("category=romance-cinema");
      expect(calledUrl).toContain("level=B2");
      expect(calledUrl).toContain("search=Summer");

      const detail = await useVideoCatalogStore.getState().fetchLessonDetail("mov_rom_08");
      expect(detail?.id).toBe("mov_rom_08");
    });
  });

  // =========================================================================
  // 2. P1-02.2 & P1-02.3: Dictation Engine XP Gating & EQUIVALENCE_MAP
  // =========================================================================
  describe("dictationEngine XP Eligibility, EQUIVALENCE_MAP & Drafts", () => {
    it("exports MIN_DICTATION_XP_ACCURACY_RATIO === 0.5 and gates XP via isEligibleForDictationXp", () => {
      expect(dictationEngine.MIN_DICTATION_XP_ACCURACY_RATIO).toBe(0.5);
      expect(typeof dictationEngine.isEligibleForDictationXp).toBe("function");

      const fn = dictationEngine.isEligibleForDictationXp!;
      expect(fn(0, 10)).toBe(false); // Alt+A reveal all
      expect(fn(10, 10)).toBe(true);
      expect(fn(5, 10)).toBe(true);
      expect(fn(1, 4)).toBe(false); // 0.25 < 0.5
      expect(fn(2, 4)).toBe(true); // 0.50 >= 0.5
      expect(fn(3, 5)).toBe(true); // 0.60 >= 0.5
      expect(fn(0, 0)).toBe(false);
      expect(fn(-1, 5)).toBe(false);
    });

    it("rejects erroneous we/were equivalence and removes non-English EQUIVALENCE_MAP entries", () => {
      expect(dictationEngine.checkEquivalenceMatch("we", "were")).toBe(false);
      expect(dictationEngine.checkEquivalenceMatch("are", "were")).toBe(false);
      expect(dictationEngine.checkEquivalenceMatch("we're", "we")).toBe(true);
      expect(dictationEngine.checkEquivalenceMatch("we're", "are")).toBe(true);

      for (const nonEnglishKey of ["si", "hui", "yes", "ni", "shuo", "zhongwen", "ma"]) {
        expect(dictationEngine.EQUIVALENCE_MAP[nonEnglishKey]).toBeUndefined();
      }
      expect(dictationEngine.checkEquivalenceMatch("si", "yes")).toBe(false);
    });

    it("handles case-insensitive contractions, punctuation stripping, near-miss typos, and sessionStorage drafts", () => {
      expect(dictationEngine.checkEquivalenceMatch("Don't", "do")).toBe(true);
      expect(dictationEngine.checkEquivalenceMatch("don't!", "do")).toBe(true);
      expect(dictationEngine.checkEquivalenceMatch("", "hello")).toBe(false);
      expect(dictationEngine.checkEquivalenceMatch("   ", "hello")).toBe(false);

      expect(dictationEngine.checkNearMissTypo("unforseen", "unforeseen").isNearMiss).toBe(true);
      expect(dictationEngine.checkNearMissTypo("unforseen", "unforeseen").hint).toBeTruthy();
      expect(dictationEngine.checkNearMissTypo("caat", "cats").isNearMiss).toBe(false);

      dictationEngine.saveSentenceDraft("listen_001", 2, "draft text");
      expect(dictationEngine.loadSentenceDraft("listen_001", 2)).toBe("draft text");
      dictationEngine.clearSentenceDraft("listen_001", 2);
      expect(dictationEngine.loadSentenceDraft("listen_001", 2)).toBe("");
    });
  });

  // =========================================================================
  // 3. P0-01 / P0-02 / P1-03.1: lessonIdHelper & lessonMedia
  // =========================================================================
  describe("lessonIdHelper & lessonMedia Identification", () => {
    it("enforces isAuthenticatedUserId against local_user and guest* identifiers", () => {
      expect(isAuthenticatedUserId(null)).toBe(false);
      expect(isAuthenticatedUserId(undefined)).toBe(false);
      expect(isAuthenticatedUserId("")).toBe(false);
      expect(isAuthenticatedUserId("   ")).toBe(false);
      expect(isAuthenticatedUserId("local_user")).toBe(false);
      expect(isAuthenticatedUserId("guest_123")).toBe(false);
      expect(isAuthenticatedUserId("guest-abc")).toBe(false);
      expect(isAuthenticatedUserId("user_uuid_1")).toBe(true);
    });

    it("resolves canonical IDs and distinguishes video identifiers from 11-char audio IDs", () => {
      const firstAudioId = String(MOCK_LESSONS_DATA[0].id);
      expect(resolveCanonicalLessonId("1")).toBe(firstAudioId);
      expect(resolveCanonicalLessonId("mov_rom_08")).toBe("mov_rom_08");
      expect(resolveCanonicalLessonId("500-days-of-summer-expectations-vs-reality")).toBe(
        "mov_rom_08"
      );
      const uuid = "1481dc60-fe8a-4fa9-830b-9a227ede9b6e";
      expect(resolveCanonicalLessonId(uuid)).toBe(uuid);
      expect(isSameLessonId("1", firstAudioId)).toBe(true);
      expect(isSameLessonId("listen_dl_001", "listen_toeic_q3_001")).toBe(false);
      expect(isSameLessonId("listen_dl_001", "listen_a1_001")).toBe(false);
      expect(isSameLessonId("listen_dl_001", "listen_dl_001")).toBe(true);

      // Video identifiers
      expect(isVideoLessonIdentifier("mov_rom_08")).toBe(true);
      expect(isVideoLessonIdentifier("vid_ted_bilingual_brain")).toBe(true);
      expect(isVideoLessonIdentifier("yt_abc")).toBe(true);
      expect(isVideoLessonIdentifier("video_1")).toBe(true);
      expect(isVideoLessonIdentifier(uuid, { isVideo: true })).toBe(true);
      expect(isVideoLessonIdentifier(uuid, { sourceType: "YOUTUBE" })).toBe(true);
      expect(
        isVideoLessonIdentifier(uuid, { videoMetadata: { externalId: "AS47hWRO0bw" } })
      ).toBe(true);

      // Critical negative: 11-char audio ID "listen_0001" must NOT be flagged as YouTube video
      expect(isVideoLessonIdentifier("listen_0001")).toBe(false);
    });

    it("resolves lesson media accurately and merges sentences cleanly", () => {
      const audioMedia = resolveLessonMedia(MOCK_LESSONS_DATA[0]);
      expect(audioMedia.isVideoLesson).toBe(false);
      expect(audioMedia.youtubeId).toBeNull();

      const videoMedia = resolveLessonMedia({
        id: "mov_rom_08",
        externalId: "AS47hWRO0bw",
        sourceType: "YOUTUBE",
      });
      expect(videoMedia.isVideoLesson).toBe(true);
      expect(videoMedia.youtubeId).toBe("AS47hWRO0bw");

      const merged = buildEffectiveSentence(
        { id: 1, text: "First part.", translation: "Phần 1.", ipa: "/fɜːrst/", startTime: 0, endTime: 3 },
        { id: 2, text: "Second part.", translation: "Phần 2.", ipa: "/ˈsɛkənd/", startTime: 3, endTime: 7 },
        true
      );
      expect(merged?.text).toBe("First part. Second part.");
      expect(merged?.duration).toBe(7);
    });
  });

  // =========================================================================
  // 4. P1-04.3: Category-Aware Lesson Cover Image Mapper
  // =========================================================================
  describe("lessonImageMapper Category & URL Integrity", () => {
    it("re-exports identical getLessonCoverImage and selects category-appropriate HTTPS covers", () => {
      expect(getListeningCoverImage).toBe(getLessonCoverImage);

      const travelCover = getLessonCoverImage({
        id: "same_id_test",
        title: "Same Title",
        category: "Travel",
      });
      const techCover = getLessonCoverImage({
        id: "same_id_test",
        title: "Same Title",
        category: "Technology",
      });

      expect(travelCover).toMatch(/^https:\/\//);
      expect(techCover).toMatch(/^https:\/\//);
      expect(travelCover).not.toBe(techCover);
      expect(
        getLessonCoverImage({
          id: "same_id_test",
          title: "Same Title",
          category: "Travel",
        })
      ).toBe(travelCover);
    });

    it("preserves custom non-Unsplash imageUrl, handles empty inputs, and keeps all UNIQUE_UNSPLASH_PHOTOS valid", () => {
      expect(
        getLessonCoverImage({
          id: "custom_1",
          imageUrl: "https://cdn.example.com/custom.jpg",
        })
      ).toBe("https://cdn.example.com/custom.jpg");

      expect(getLessonCoverImage({})).toMatch(/^https:\/\//);
      expect(UNIQUE_UNSPLASH_PHOTOS.length).toBeGreaterThan(20);
      for (const url of UNIQUE_UNSPLASH_PHOTOS) {
        expect(url).toMatch(/^https:\/\//);
      }
    });
  });

  // =========================================================================
  // 5. P1-03.2: TTS Engine Rate-Scaled Watchdog
  // =========================================================================
  describe("ttsEngine speakLessonText Rate-Scaled Watchdog", () => {
    function setupMockSpeechSynthesis() {
      const spokenUtterances: any[] = [];

      class MockSpeechSynthesisUtterance {
        text: string;
        lang = "en-US";
        rate = 1;
        pitch = 1;
        volume = 1;
        voice: any = null;
        onstart: (() => void) | null = null;
        onend: (() => void) | null = null;
        onerror: ((e: any) => void) | null = null;
        _isCanceled = false;

        constructor(text: string) {
          this.text = text;
        }
      }

      const speechSynthesisMock = {
        paused: false,
        speaking: false,
        pending: false,
        getVoices: vi.fn(() => []),
        cancel: vi.fn(),
        resume: vi.fn(),
        speak: vi.fn((utt: any) => {
          spokenUtterances.push(utt);
          setTimeout(() => {
            utt.onstart?.();
          }, 0);
        }),
      };

      Object.defineProperty(window, "speechSynthesis", {
        writable: true,
        configurable: true,
        value: speechSynthesisMock,
      });
      Object.defineProperty(window, "SpeechSynthesisUtterance", {
        writable: true,
        configurable: true,
        value: MockSpeechSynthesisUtterance,
      });
      Object.defineProperty(globalThis, "SpeechSynthesisUtterance", {
        writable: true,
        configurable: true,
        value: MockSpeechSynthesisUtterance,
      });

      return { speechSynthesisMock, spokenUtterances };
    }

    it("fires onEnd on normal utterance completion and cancels cleanly via stopTTS", () => {
      vi.useFakeTimers();
      const { speechSynthesisMock, spokenUtterances } = setupMockSpeechSynthesis();
      const onEnd = vi.fn();

      speakLessonText("Hello world from XP English.", { rate: 1.0, onEnd });
      vi.advanceTimersByTime(50);

      expect(speechSynthesisMock.speak).toHaveBeenCalledTimes(1);
      expect(spokenUtterances).toHaveLength(1);
      spokenUtterances[0].onend?.();
      expect(onEnd).toHaveBeenCalledTimes(1);

      const onEndCanceled = vi.fn();
      speakLessonText("Another test sentence.", { rate: 1.0, onEnd: onEndCanceled });
      vi.advanceTimersByTime(50);
      stopTTS();
      vi.advanceTimersByTime(10000);
      expect(onEndCanceled).not.toHaveBeenCalled();
    });

    it("scales watchdog timeout inversely with slower speech rate (0.5x does not cut off at 1.0x timeout)", () => {
      vi.useFakeTimers();
      setupMockSpeechSynthesis();
      const onEnd = vi.fn();
      const hundredCharSentence =
        "Consistent daily listening practice transforms comprehension and builds effortless fluency over many weeks.";
      expect(hundredCharSentence.length).toBeGreaterThanOrEqual(100);

      speakLessonText(hundredCharSentence, { rate: 0.5, onEnd });

      // Start utterance synchronously & verify 11,500ms does NOT prematurely end 0.5x playback
      vi.advanceTimersByTime(11500);
      expect(onEnd).not.toHaveBeenCalled();

      // Advancing past (11300 / 0.5) * 1.5 = 33,900ms triggers the rate-scaled watchdog cleanly
      vi.advanceTimersByTime(24000);
      expect(onEnd).toHaveBeenCalledTimes(1);
    });
  });
});
