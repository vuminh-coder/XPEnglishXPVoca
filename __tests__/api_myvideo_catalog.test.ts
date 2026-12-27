import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma, mockAuth, mockMemoryStore, mockRateLimit } = vi.hoisted(() => ({
  mockPrisma: {
    userSavedVideo: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      upsert: vi.fn(),
      updateMany: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
  mockAuth: {
    userId: "user_api_test_1" as string | null,
    throwDbDown: false,
  },
  mockMemoryStore: new Map<string, unknown>(),
  mockRateLimit: { blocked: false },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  DB_UNAVAILABLE_MESSAGE:
    "Không thể kết nối cơ sở dữ liệu lúc này. Vui lòng thử lại sau ít phút.",
  isDatabaseUnavailableError: (error: unknown) => {
    const code = (error as { code?: string } | null)?.code;
    return code === "P1001" || code === "P1002";
  },
  resolveApiErrorStatus: (_error: unknown, fallback = 500) => fallback,
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => {
    if (mockAuth.throwDbDown) {
      throw Object.assign(new Error("Can't reach database server"), { code: "P1001" });
    }
    return mockAuth.userId;
  },
}));

vi.mock("@/infrastructure/cache/memoryCache", () => ({
  memoryCache: {
    get: vi.fn((k: string) => mockMemoryStore.get(k) ?? null),
    set: vi.fn((k: string, v: unknown) => {
      mockMemoryStore.set(k, v);
    }),
    del: vi.fn((k: string) => {
      mockMemoryStore.delete(k);
    }),
    delete: vi.fn((k: string) => {
      mockMemoryStore.delete(k);
    }),
    invalidatePattern: vi.fn((pattern: string | RegExp) => {
      for (const k of mockMemoryStore.keys()) {
        if (typeof pattern === "string" ? k.includes(pattern) : pattern.test(k)) {
          mockMemoryStore.delete(k);
        }
      }
    }),
  },
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => mockRateLimit.blocked),
}));

import {
  GET as getMyVideo,
  POST as postMyVideo,
  PATCH as patchMyVideo,
  DELETE as deleteMyVideo,
} from "@/app/api/myvideo/route";

describe("/api/myvideo Split Modes (workspace, cards, detail, invalidation)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMemoryStore.clear();
    mockAuth.userId = "user_api_test_1";
    mockAuth.throwDbDown = false;
    mockRateLimit.blocked = false;
  });

  it("GET ?mode=workspace fetches only 1 active video with subtitles plus totalCount and caches in memoryCache", async () => {
    const sampleRow = {
      id: "row_1",
      videoId: "dQw4w9WgXcQ",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      title: "Talk One",
      authorName: "Channel A",
      thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
      category: "Communication",
      level: "Medium",
      durationStr: "03:20",
      progressPercent: 40,
      lastSubIndex: 2,
      isFavorite: true,
      subtitlesJson: [{ id: "1", startTime: 0, endTime: 3, textEn: "Hello", textVn: "Chào", dictationWord: "Hello" }],
      studySetJson: null,
      createdAt: new Date("2026-12-01T00:00:00Z"),
      updatedAt: new Date("2026-12-20T00:00:00Z"),
    };

    mockPrisma.userSavedVideo.findMany.mockResolvedValueOnce([sampleRow]);
    mockPrisma.userSavedVideo.count.mockResolvedValueOnce(14);

    const res1 = await getMyVideo(new NextRequest("http://localhost/api/myvideo?mode=workspace"));
    expect(res1.status).toBe(200);
    const json1 = await res1.json();
    expect(json1.success).toBe(true);
    expect(json1.mode).toBe("workspace");
    expect(json1.totalCount).toBe(14);
    expect(json1.video.id).toBe("dQw4w9WgXcQ");
    expect(json1.video.subtitles).toHaveLength(1);
    expect(mockPrisma.userSavedVideo.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 1 })
    );

    // Second call hits server memoryCache with zero extra DB queries
    const res2 = await getMyVideo(new NextRequest("http://localhost/api/myvideo?mode=workspace"));
    expect(res2.status).toBe(200);
    expect(res2.headers.get("X-Cache")).toBe("HIT");
    expect(mockPrisma.userSavedVideo.findMany).toHaveBeenCalledTimes(1);
  });

  it("GET ?mode=cards omits subtitlesJson/studySetJson, filters in DB, slices limit, and reports hasMore accurately", async () => {
    const dbCardRows = Array.from({ length: 10 }, (_, idx) => ({
      id: `r_${idx}`,
      videoId: `vid0000000${idx}`,
      youtubeUrl: `https://www.youtube.com/watch?v=vid0000000${idx}`,
      title: `Business Talk ${idx}`,
      authorName: "TED",
      thumbnailUrl: `https://i.ytimg.com/vi/vid0000000${idx}/hqdefault.jpg`,
      category: "Business",
      level: "Medium",
      durationStr: "04:10",
      progressPercent: 50,
      lastSubIndex: 1,
      isFavorite: true,
      createdAt: new Date("2026-12-01T00:00:00Z"),
      updatedAt: new Date("2026-12-20T00:00:00Z"),
    }));

    mockPrisma.userSavedVideo.count
      .mockResolvedValueOnce(12) // filtered total
      .mockResolvedValueOnce(18); // allTotal
    mockPrisma.userSavedVideo.findMany.mockResolvedValueOnce(dbCardRows);

    const res = await getMyVideo(
      new NextRequest(
        "http://localhost/api/myvideo?mode=cards&category=Business&filter=favorite&search=Talk&limit=10"
      )
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.mode).toBe("cards");
    expect(json.total).toBe(12);
    expect(json.allTotal).toBe(18);
    expect(json.hasMore).toBe(true);
    expect(json.cards).toHaveLength(10);
    expect(json.cards[0].subtitles).toBeUndefined();
    expect(json.cards[0].studySet).toBeUndefined();

    const findManyArg = mockPrisma.userSavedVideo.findMany.mock.calls[0][0];
    expect(findManyArg.select.subtitlesJson).toBeUndefined();
    expect(findManyArg.select.studySetJson).toBeUndefined();
    expect(findManyArg.where.category).toBe("Business");
    expect(findManyArg.where.isFavorite).toBe(true);
    expect(findManyArg.take).toBe(10);
  });

  it("POST / PATCH / DELETE invalidate workspace, cards, and legacy server caches cleanly", async () => {
    mockPrisma.userSavedVideo.findUnique.mockResolvedValueOnce(null);
    mockPrisma.userSavedVideo.count.mockResolvedValueOnce(0);
    mockPrisma.userSavedVideo.upsert.mockResolvedValueOnce({
      id: "r1",
      videoId: "abc12345678",
      youtubeUrl: "https://www.youtube.com/watch?v=abc12345678",
      title: "New Vid",
      authorName: "Creator",
      thumbnailUrl: "https://i.ytimg.com/vi/abc12345678/hqdefault.jpg",
      category: "General",
      level: "Easy",
      durationStr: "02:00",
      progressPercent: 0,
      lastSubIndex: 0,
      isFavorite: false,
      subtitlesJson: [],
      studySetJson: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    mockMemoryStore.set("myvideo_library:user_api_test_1", []);
    mockMemoryStore.set("myvideo_workspace_v1:user_api_test_1:latest", { video: null });
    mockMemoryStore.set("myvideo_cards_v1:user_api_test_1:cat=Tất cả:f=all:q=:p=1:l=10", {
      cards: [],
    });
    mockMemoryStore.set("myvideo_cards_v1:other_user:cat=Tất cả", { cards: ["keep"] });

    const postRes = await postMyVideo(
      new NextRequest("http://localhost/api/myvideo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId: "abc12345678", title: "New Vid" }),
      })
    );
    expect(postRes.status).toBe(200);
    expect(mockMemoryStore.has("myvideo_library:user_api_test_1")).toBe(false);
    expect(mockMemoryStore.has("myvideo_workspace_v1:user_api_test_1:latest")).toBe(false);
    expect(
      mockMemoryStore.has("myvideo_cards_v1:user_api_test_1:cat=Tất cả:f=all:q=:p=1:l=10")
    ).toBe(false);
    expect(mockMemoryStore.has("myvideo_cards_v1:other_user:cat=Tất cả")).toBe(true);

    mockPrisma.userSavedVideo.updateMany.mockResolvedValueOnce({ count: 1 });
    mockMemoryStore.set("myvideo_cards_v1:user_api_test_1:p2", { cards: [] });
    const patchRes = await patchMyVideo(
      new NextRequest("http://localhost/api/myvideo", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId: "abc12345678", isFavorite: true }),
      })
    );
    expect(patchRes.status).toBe(200);
    expect(mockMemoryStore.has("myvideo_cards_v1:user_api_test_1:p2")).toBe(false);

    mockPrisma.userSavedVideo.deleteMany.mockResolvedValueOnce({ count: 1 });
    mockMemoryStore.set("myvideo_workspace_v1:user_api_test_1:abc12345678", { video: {} });
    const delRes = await deleteMyVideo(
      new NextRequest("http://localhost/api/myvideo?videoId=abc12345678", {
        method: "DELETE",
      })
    );
    expect(delRes.status).toBe(200);
    expect(mockMemoryStore.has("myvideo_workspace_v1:user_api_test_1:abc12345678")).toBe(false);
  });

  it("GET ?videoId=... returns 400 on invalid ID and 404 when missing", async () => {
    const badRes = await getMyVideo(new NextRequest("http://localhost/api/myvideo?videoId=bad*"));
    expect(badRes.status).toBe(400);

    mockPrisma.userSavedVideo.findUnique.mockResolvedValueOnce(null);
    const missingRes = await getMyVideo(
      new NextRequest("http://localhost/api/myvideo?videoId=validId1234")
    );
    expect(missingRes.status).toBe(404);
  });
});
