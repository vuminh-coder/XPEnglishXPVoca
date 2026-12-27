// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  useVideoStore,
  MYVIDEO_CACHE_VERSION,
  MYVIDEO_STALE_TIME_MS,
  MYVIDEO_WORKSPACE_SESSION_KEY,
  MYVIDEO_CARDS_SESSION_KEY,
  buildMyVideoWorkspaceSwrKey,
  buildMyVideoCardsSwrKey,
  PRESET_YOUTUBE_VIDEOS,
  type YouTubeVideoItem,
} from "@/stores/videoStore";

function createMockVideo(id: string, overrides: Partial<YouTubeVideoItem> = {}): YouTubeVideoItem {
  return {
    id,
    youtubeUrl: `https://www.youtube.com/watch?v=${id}`,
    title: `Video Title ${id}`,
    authorName: "XP Channel",
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    duration: "04:15",
    category: "Communication",
    level: "Medium",
    savedAt: "2026-12-20",
    progressPercent: 30,
    lastSubIndex: 1,
    isFavorite: false,
    subtitles: [
      {
        id: "s1",
        startTime: 0,
        endTime: 3,
        textEn: "Transcript body that must never enter sessionStorage",
        textVn: "Bản dịch không được phép lưu trong sessionStorage",
        dictationWord: "Transcript",
        wordTimings: [{ word: "Transcript", start: 0, end: 1 }],
      },
    ],
    studySet: {
      flashcards: [],
      quizzes: [],
      summaryEn: "Secret summary",
      summaryVn: "Tóm tắt",
    } as any,
    ...overrides,
  };
}

describe("MyVideo 7-Rule 5-Min SWR + sessionStorage Light Cache", () => {
  const backingSession = new Map<string, string>();
  const backingLocal = new Map<string, string>();

  const installStorage = () => {
    const mk = (map: Map<string, string>): Storage => ({
      get length() {
        return map.size;
      },
      clear: () => map.clear(),
      getItem: (k: string) => map.get(k) ?? null,
      key: (i: number) => Array.from(map.keys())[i] ?? null,
      removeItem: (k: string) => {
        map.delete(k);
      },
      setItem: (k: string, v: string) => {
        map.set(k, String(v));
      },
    });
    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      writable: true,
      value: mk(backingSession),
    });
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      writable: true,
      value: mk(backingLocal),
    });
  };

  beforeEach(() => {
    backingSession.clear();
    backingLocal.clear();
    installStorage();
    useVideoStore.getState().invalidateCache("all");
    useVideoStore.getState().resetForUser(null);
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("Rule 1 & Rule 7: caches workspace + cards in Zustand and stores ONLY card metadata (no transcripts/studySet) in sessionStorage", async () => {
    const vid = createMockVideo("vidSwr11111");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("mode=workspace")) {
        return {
          ok: true,
          json: async () => ({ success: true, mode: "workspace", video: vid, totalCount: 1 }),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({
          success: true,
          mode: "cards",
          cards: [{ ...vid, subtitles: undefined, studySet: undefined }],
          total: 1,
          allTotal: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasMore: false,
        }),
      } as Response;
    });

    await useVideoStore.getState().fetchWorkspaceVideo({ userId: "user_a" });
    await useVideoStore.getState().fetchLibraryCards({ userId: "user_a", limit: 10 });
    expect(fetchSpy).toHaveBeenCalledTimes(2);

    // Re-visiting within 5 minutes resolves immediately from Zustand with 0 API calls
    const ws2 = await useVideoStore.getState().fetchWorkspaceVideo({ userId: "user_a" });
    const cards2 = await useVideoStore.getState().fetchLibraryCards({ userId: "user_a", limit: 10 });
    expect(ws2.video?.id).toBe("vidSwr11111");
    expect(cards2.cards).toHaveLength(1);
    expect(fetchSpy).toHaveBeenCalledTimes(2);

    // Verify zero subtitles/wordTimings/studySet entered sessionStorage
    const rawWs = backingSession.get(MYVIDEO_WORKSPACE_SESSION_KEY) || "";
    const rawCards = backingSession.get(MYVIDEO_CARDS_SESSION_KEY) || "";
    expect(rawWs).toContain("vidSwr11111");
    expect(rawCards).toContain("vidSwr11111");
    expect(rawWs).not.toContain("Transcript body");
    expect(rawWs).not.toContain("wordTimings");
    expect(rawWs).not.toContain("studySet");
    expect(rawCards).not.toContain("Transcript body");
    expect(rawCards).not.toContain("wordTimings");
    expect(rawCards).not.toContain("studySet");
  });

  it("Rule 2 & Rule 4: F5 reload hydrates sessionStorage cleanly post-mount without hydration leak, scoped by userId & version", async () => {
    const presetClone = { ...PRESET_YOUTUBE_VIDEOS[0], progressPercent: 75, isFavorite: true };
    const wsKey = buildMyVideoWorkspaceSwrKey("user_b", null);
    const cardsKey = buildMyVideoCardsSwrKey({
      userId: "user_b",
      category: "Tất cả",
      filter: "all",
      search: "",
      limit: 10,
    });
    const now = Date.now();

    backingSession.set(
      MYVIDEO_WORKSPACE_SESSION_KEY,
      JSON.stringify({
        [wsKey]: {
          data: {
            videoCard: {
              id: presetClone.id,
              youtubeUrl: presetClone.youtubeUrl,
              title: presetClone.title,
              authorName: presetClone.authorName,
              thumbnailUrl: presetClone.thumbnailUrl,
              duration: presetClone.duration,
              category: presetClone.category,
              level: presetClone.level,
              savedAt: presetClone.savedAt,
              progressPercent: 75,
              isFavorite: true,
            },
            totalCount: 3,
          },
          timestamp: now,
          userId: "user_b",
          version: MYVIDEO_CACHE_VERSION,
        },
      })
    );
    backingSession.set(
      MYVIDEO_CARDS_SESSION_KEY,
      JSON.stringify({
        [cardsKey]: {
          data: {
            cards: [
              {
                id: presetClone.id,
                youtubeUrl: presetClone.youtubeUrl,
                title: presetClone.title,
                authorName: presetClone.authorName,
                thumbnailUrl: presetClone.thumbnailUrl,
                duration: presetClone.duration,
                category: presetClone.category,
                level: presetClone.level,
                savedAt: presetClone.savedAt,
                progressPercent: 75,
                isFavorite: true,
              },
            ],
            total: 3,
            allTotal: 3,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasMore: false,
          },
          timestamp: now,
          userId: "user_b",
          version: MYVIDEO_CACHE_VERSION,
        },
      })
    );

    // Before client hydrate: SSR snapshot is strictly null
    expect(useVideoStore.getState().hasClientHydratedSession).toBe(false);
    expect(useVideoStore.getState().getCachedCardsSnapshot({ userId: "user_b", limit: 10 })).toBeNull();

    useVideoStore.getState().hydrateMyVideoSessionCaches();
    useVideoStore.getState().markClientHydrated();

    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const ws = await useVideoStore.getState().fetchWorkspaceVideo({ userId: "user_b" });
    const cards = await useVideoStore.getState().fetchLibraryCards({ userId: "user_b", limit: 10 });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(ws.video?.progressPercent).toBe(75);
    expect(cards.cards[0].isFavorite).toBe(true);

    // Different user must NOT see user_b cache
    expect(useVideoStore.getState().getCachedCardsSnapshot({ userId: "user_c", limit: 10 })).toBeNull();
  });

  it("Rule 3: marks cache stale after 5 minutes and keeps stale data on screen when background refresh fails", async () => {
    vi.useFakeTimers();
    const baseTime = new Date("2026-12-27T10:00:00Z").getTime();
    vi.setSystemTime(baseTime);

    const vid = createMockVideo("vidStale111");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          mode: "cards",
          cards: [{ ...vid, subtitles: undefined, studySet: undefined }],
          total: 1,
          allTotal: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasMore: false,
        }),
      } as Response)
      .mockRejectedValueOnce(new Error("Network offline"));

    await useVideoStore.getState().fetchLibraryCards({ userId: "user_stale", limit: 10 });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    vi.setSystemTime(baseTime + MYVIDEO_STALE_TIME_MS + 1000);
    const staleSnap = useVideoStore
      .getState()
      .getCachedCardsSnapshot({ userId: "user_stale", limit: 10 });
    expect(staleSnap?.isStale).toBe(true);

    // Background revalidation fails -> stale cards returned safely without crashing UI
    const fallbackRes = await useVideoStore
      .getState()
      .fetchLibraryCards({ userId: "user_stale", limit: 10 });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fallbackRes.cards[0].id).toBe("vidStale111");
  });

  it("Rule 5: resetForUser / invalidateCache aborts in-flight requests and purges Zustand & sessionStorage on account switch", async () => {
    let capturedSignal: AbortSignal | undefined;
    let resolveSlowFetch!: (val: Response) => void;
    vi.spyOn(globalThis, "fetch").mockImplementation((_input, init) => {
      capturedSignal = init?.signal as AbortSignal | undefined;
      return new Promise<Response>((resolve) => {
        resolveSlowFetch = resolve;
      });
    });

    const pending = useVideoStore.getState().fetchLibraryCards({
      userId: "user_old",
      limit: 10,
    });

    useVideoStore.getState().invalidateCache("all");
    useVideoStore.getState().resetForUser("user_new");

    expect(capturedSignal?.aborted).toBe(true);
    expect(backingSession.size).toBe(0);

    resolveSlowFetch({
      ok: true,
      json: async () => ({
        success: true,
        mode: "cards",
        cards: [createMockVideo("leakedOld")],
        total: 1,
        allTotal: 1,
      }),
    } as Response);

    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
    expect(useVideoStore.getState().getCachedCardsSnapshot({ userId: "user_old", limit: 10 })).toBeNull();
  });

  it("Rule 6 & Rule 7: mutations mark caches stale for re-sync, and throwing/corrupt sessionStorage falls back cleanly to API", async () => {
    // Broken JSON & QuotaExceededError on sessionStorage must not throw
    backingSession.set(MYVIDEO_CARDS_SESSION_KEY, "{broken-json");
    Object.defineProperty(window.sessionStorage, "setItem", {
      configurable: true,
      value: () => {
        throw new DOMException("QuotaExceededError", "QuotaExceededError");
      },
    });
    expect(() => useVideoStore.getState().hydrateMyVideoSessionCaches()).not.toThrow();

    installStorage();
    const vid = createMockVideo("vidMut11111");
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        mode: "cards",
        cards: [{ ...vid, subtitles: undefined, studySet: undefined }],
        total: 1,
        allTotal: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasMore: false,
      }),
    } as Response);

    await useVideoStore.getState().fetchLibraryCards({ userId: "user_mut", limit: 10 });
    expect(
      useVideoStore.getState().getCachedCardsSnapshot({ userId: "user_mut", limit: 10 })?.isFresh
    ).toBe(true);

    useVideoStore.getState().addVideo(createMockVideo("vidAdded222"));
    expect(
      useVideoStore.getState().getCachedCardsSnapshot({ userId: "user_mut", limit: 10 })?.isStale
    ).toBe(true);
  });
});
