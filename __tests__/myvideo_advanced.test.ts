import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => "user_myvideo_test",
}));
import { GET as tracksGet } from "@/app/api/youtube/subtitles/tracks/route";
import { GET as proxyGet } from "@/app/api/youtube/subtitles/proxy/route";
import { GET as captionsGet } from "@/app/api/youtube/captions/route";
import { POST as studySetPost } from "@/app/api/youtube/study-set/route";
import {
  fetchLrclibSyncedLyrics,
  fetchCompilationTracklistLyrics,
} from "@/features/listening/services/lrclibLyricsService";
import {
  useVideoStore,
  getMyVideosStorageKey,
  PRESET_YOUTUBE_VIDEOS,
} from "@/stores/videoStore";

describe("MyVideo Hardened Backend Security, Anti-Hallucination & Storage Isolation", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects path traversal and invalid videoId in GET /api/youtube/subtitles/tracks with 400", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    const req = new NextRequest(
      "http://localhost:3000/api/youtube/subtitles/tracks?videoId=" +
        encodeURIComponent("../../admin?inject=1")
    );
    const res = await tracksGet(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("blocks cross-site hotlink requests in GET /api/youtube/subtitles/proxy with 403", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/youtube/subtitles/proxy?url=" +
        encodeURIComponent("https://www.youtube.com/api/timedtext?v=UF8uR6Z6KLc&lang=en"),
      {
        headers: {
          "sec-fetch-site": "cross-site",
          origin: "https://evil-scraper.example",
          host: "localhost:3000",
        },
      }
    );
    const res = await proxyGet(req);
    expect(res.status).toBe(403);
  });

  it("does NOT hallucinate LRCLIB pop lyrics from YouTube video chapters on non-music/tech talks", async () => {
    const fetchSpy = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/youtubei/v1/player")) {
        return new Response(
          JSON.stringify({
            videoDetails: {
              title: "Complete TypeScript Deep Dive Course",
              shortDescription: "00:00 Intro\n04:15 Type Inference Basics\n12:30 Setup Compiler",
            },
          }),
          { status: 200 }
        );
      }
      if (url.includes("lrclib.net")) {
        return new Response(
          JSON.stringify([
            {
              id: 999,
              name: "Love Story",
              artistName: "Random Pop Star",
              duration: 210,
              syncedLyrics: "[00:10.00] Fake lyric line one\n[00:15.00] Fake lyric line two",
            },
          ]),
          { status: 200 }
        );
      }
      return new Response("", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchSpy);

    const directRes = await fetchCompilationTracklistLyrics(
      "chap0000001",
      "Complete TypeScript Deep Dive Course",
      "Tech Academy"
    );
    expect(directRes).toEqual([]);

    const topLevelRes = await fetchLrclibSyncedLyrics(
      "Complete TypeScript Deep Dive Course",
      "Tech Academy",
      "chap0000001",
      1800
    );
    expect(topLevelRes).toEqual([]);
    expect(fetchSpy.mock.calls.some((c) => String(c[0]).includes("lrclib.net"))).toBe(false);
  });

  it("returns consistent 404 status on coalesced concurrent /api/youtube/captions failures", async () => {
    let callCount = 0;
    const fetchSpy = vi.fn(async () => {
      callCount++;
      await new Promise((r) => setTimeout(r, 25));
      return new Response(JSON.stringify({ playabilityStatus: { status: "OK" } }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchSpy);

    const req1 = new NextRequest("http://localhost:3000/api/youtube/captions?videoId=coa00000001");
    const req2 = new NextRequest("http://localhost:3000/api/youtube/captions?videoId=coa00000001");
    const [res1, res2] = await Promise.all([captionsGet(req1), captionsGet(req2)]);

    expect(res1.status).toBe(404);
    expect(res2.status).toBe(404);
    expect(callCount).toBeGreaterThan(0);
  });

  it("validates and clamps out-of-range Gemini quiz options/indices in POST /api/youtube/study-set", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "test-key-only";
    try {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () =>
          new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          summary: { en: "Summary EN", vn: "Tóm tắt VN", keyTakeaways: ["Key 1"] },
                          flashcards: [
                            {
                              word: "Fluency",
                              phonetic: "/ˈfluː.ən.si/",
                              pos: "noun",
                              definitionVn: "Sự trôi chảy",
                              contextSentence: "Practice builds fluency.",
                              contextTranslation: "Luyện tập tạo sự trôi chảy.",
                            },
                          ],
                          quizzes: [
                            {
                              question: "What builds confidence?",
                              options: ["Practice", "Nothing"],
                              correctAnswerIndex: 99,
                              explanation: "Practice is key.",
                            },
                          ],
                        }),
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        )
      );

      const req = new NextRequest("http://localhost:3000/api/youtube/study-set", {
        method: "POST",
        body: JSON.stringify({
          videoId: "qzClamp0001",
          videoTitle: "Fluency Skills",
          subtitles: [{ textEn: "Practice builds fluency every day.", textVn: "Luyện tập mỗi ngày.", startTime: 0 }],
        }),
      });
      const res = await studySetPost(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.quizzes[0].options.length).toBe(4);
      expect(data.quizzes[0].correctAnswerIndex).toBe(3);
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it("isolates video localStorage per userId, strips bulky wordTimings, and never resurrects deleted presets", () => {
    const mem = new Map<string, string>();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, String(v));
      },
      removeItem: (k: string) => mem.delete(k),
      clear: () => mem.clear(),
    });

    useVideoStore.getState().loadSavedVideos("user_alpha");
    useVideoStore.getState().addVideo({
      id: "alphaOnly11",
      youtubeUrl: "https://www.youtube.com/watch?v=alphaOnly11",
      title: "Alpha Video",
      authorName: "Alpha",
      thumbnailUrl: "https://i.ytimg.com/vi/alphaOnly11/hqdefault.jpg",
      duration: "01:00",
      category: "General",
      level: "Easy",
      savedAt: "2026-11-30",
      progressPercent: 10,
      isFavorite: true,
      subtitles: [
        {
          id: "1",
          startTime: 0,
          endTime: 2,
          textEn: "Hello world.",
          textVn: "Xin chào.",
          dictationWord: "world",
          wordTimings: [
            { word: "Hello", start: 0, end: 1 },
            { word: "world.", start: 1, end: 2 },
          ],
        },
      ],
    });

    const alphaStored = mem.get(getMyVideosStorageKey("user_alpha")) || "";
    expect(alphaStored).toContain("alphaOnly11");
    expect(alphaStored).not.toContain("wordTimings");

    // Switching to User B loads User B cleanly without leaking alphaOnly11
    useVideoStore.getState().loadSavedVideos("user_beta");
    expect(useVideoStore.getState().savedVideos.some((v) => v.id === "alphaOnly11")).toBe(false);

    // Deleting every preset in User B stays empty ("[]") on reload instead of resurrecting presets
    for (const p of PRESET_YOUTUBE_VIDEOS) {
      useVideoStore.getState().removeVideo(p.id);
    }
    expect(useVideoStore.getState().savedVideos.length).toBe(0);
    useVideoStore.getState().loadSavedVideos("user_beta");
    expect(useVideoStore.getState().savedVideos.length).toBe(0);
  });
});
