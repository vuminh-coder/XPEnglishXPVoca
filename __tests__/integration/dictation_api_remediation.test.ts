import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma, mockAuth, mockExtractCaptions } = vi.hoisted(() => {
  const mPrisma: any = {
    listeningLesson: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    listeningProgress: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      upsert: vi.fn(),
      deleteMany: vi.fn(),
    },
    videoLesson: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      updateMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    videoCategory: {
      findUnique: vi.fn(),
    },
    videoPlaylist: {
      findUnique: vi.fn(),
    },
    lessonSegment: {
      deleteMany: vi.fn(),
      createMany: vi.fn(),
    },
    lessonRequest: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      count: vi.fn(),
      groupBy: vi.fn(),
    },
    ephemeralState: {
      findUnique: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
      delete: vi.fn(),
    },
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    dailySkillPractice: {
      upsert: vi.fn(),
    },
    $transaction: vi.fn(async (arg: any) => {
      if (typeof arg === "function") return arg(mPrisma);
      return Promise.all(arg);
    }),
  };

  return {
    mockPrisma: mPrisma,
    mockAuth: { userId: "auth_user_1" as string | null, role: "USER" as "USER" | "ADMIN" },
    mockExtractCaptions: vi.fn(),
  };
});

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T>(fn: () => Promise<T>) => fn(),
  withPrismaRetry: async <T>(fn: () => Promise<T>) => fn(),
  handlePrismaError: (e: any) => ({ error: e?.message || "DB Error", status: 500 }),
  safeApiErrorMessage: (e: unknown, fallback = "Server Error") =>
    e instanceof Error && e.message ? e.message : fallback,
}));

vi.mock("@/infrastructure/auth/auth", async () => {
  const { NextResponse } = await import("next/server");
  return {
    getAuthenticatedUserId: vi.fn(async () => mockAuth.userId),
    requireAdminUser: vi.fn(async () => {
      if (!mockAuth.userId || mockAuth.userId.startsWith("guest") || mockAuth.userId === "local_user") {
        return {
          authorized: false as const,
          response: NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }),
        };
      }
      if (mockAuth.role !== "ADMIN") {
        return {
          authorized: false as const,
          response: NextResponse.json(
            { success: false, error: "Forbidden: Admin privileges required" },
            { status: 403 }
          ),
        };
      }
      return { authorized: true as const, userId: mockAuth.userId };
    }),
  };
});

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(),
}));

vi.mock("@/infrastructure/security/rateLimit", () => ({
  isRateLimited: vi.fn(() => false),
}));

vi.mock("@/features/listening/services/youtubeTrackExtractor", () => ({
  extractYouTubeCaptionsOnServer: mockExtractCaptions,
}));

import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import {
  POST as postListeningProgress,
  DELETE as deleteListeningProgress,
} from "@/app/api/listening/progress/route";
import {
  GET as getListeningLessons,
  POST as postListeningLesson,
} from "@/app/api/listening/lessons/route";
import { GET as getVideoCatalogLessons } from "@/app/api/video-catalog/lessons/route";
import {
  GET as getVideoQuiz,
  POST as postVideoQuiz,
} from "@/app/api/video-catalog/lessons/[id]/quiz/route";
import {
  GET as getRequestLesson,
  POST as postRequestLesson,
} from "@/app/api/video-catalog/request-lesson/route";
import { POST as postVideoIngest } from "@/app/api/video-catalog/ingest/route";

/**
 * Evaluates a subset of Prisma `where` clauses (AND / OR / NOT / startsWith / contains / equality)
 * against in-memory rows so integration tests verify BOTH Prisma query construction AND output rows.
 */
function matchesPrismaWhere(row: any, where: any): boolean {
  if (!where || typeof where !== "object") return true;

  if (Array.isArray(where.AND)) {
    if (!where.AND.every((sub: any) => matchesPrismaWhere(row, sub))) return false;
  } else if (where.AND && typeof where.AND === "object") {
    if (!matchesPrismaWhere(row, where.AND)) return false;
  }

  if (Array.isArray(where.OR)) {
    if (!where.OR.some((sub: any) => matchesPrismaWhere(row, sub))) return false;
  }

  if (where.NOT) {
    if (Array.isArray(where.NOT)) {
      // Note: Prisma interprets array inside `NOT: [a, b]` as NOT(a AND b), not NOT(a) AND NOT(b).
      const matchesAllInNotArray = where.NOT.every((sub: any) => matchesPrismaWhere(row, sub));
      if (matchesAllInNotArray) return false;
    } else if (matchesPrismaWhere(row, where.NOT)) {
      return false;
    }
  }

  for (const [key, cond] of Object.entries(where)) {
    if (key === "AND" || key === "OR" || key === "NOT") continue;

    if (key === "segments" && cond && typeof cond === "object" && "some" in cond) {
      const segCount = row?._count?.segments ?? (Array.isArray(row?.segments) ? row.segments.length : 0);
      if (segCount <= 0) return false;
      continue;
    }

    const val = row?.[key];
    if (cond && typeof cond === "object" && !Array.isArray(cond)) {
      const c = cond as Record<string, any>;
      if ("startsWith" in c) {
        if (typeof val !== "string" || !val.startsWith(c.startsWith)) return false;
        continue;
      }
      if ("contains" in c) {
        const needle = String(c.contains).toLowerCase();
        if (typeof val !== "string" || !val.toLowerCase().includes(needle)) return false;
        continue;
      }
      if ("slug" in c && typeof val === "object" && val !== null) {
        if (val.slug !== c.slug) return false;
        continue;
      }
      if (!matchesPrismaWhere(val, c)) return false;
    } else if (val !== cond) {
      return false;
    }
  }

  return true;
}

async function loadReportsPost(): Promise<(req: NextRequest) => Promise<Response>> {
  const routePath = path.resolve(process.cwd(), "app/api/listening/reports/route.ts");
  expect(fs.existsSync(routePath), "app/api/listening/reports/route.ts must exist (M1)").toBe(true);
  const modulePath = "@/app/api/" + "listening/reports/route";
  const mod = (await import(/* @vite-ignore */ modulePath)) as {
    POST: (req: NextRequest) => Promise<Response>;
  };
  return mod.POST;
}

describe("Dictation API Remediation Integration Tests (R4)", () => {
  const originalGeminiKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    vi.clearAllMocks();
    for (const group of Object.values(mockPrisma)) {
      if (typeof group === "function") {
        (group as ReturnType<typeof vi.fn>).mockReset();
      } else if (group && typeof group === "object") {
        for (const fn of Object.values(group)) {
          if (typeof fn === "function") {
            (fn as ReturnType<typeof vi.fn>).mockReset();
          }
        }
      }
    }
    memoryCache.invalidatePattern("");
    mockAuth.userId = "auth_user_1";
    mockAuth.role = "USER";
    delete process.env.GEMINI_API_KEY;

    mockPrisma.$transaction.mockImplementation(async (arg: any) => {
      if (typeof arg === "function") return arg(mockPrisma);
      return Promise.all(arg);
    });

    // Sensible defaults for mocks
    mockPrisma.listeningLesson.findMany.mockResolvedValue([]);
    mockPrisma.listeningLesson.findUnique.mockResolvedValue({ id: "listen_001" });
    mockPrisma.listeningLesson.findFirst.mockResolvedValue({ id: "listen_001" });
    mockPrisma.listeningLesson.create.mockImplementation(async ({ data }: any) => ({
      id: "listen_created_1",
      ...data,
    }));

    mockPrisma.listeningProgress.findFirst.mockResolvedValue(null);
    mockPrisma.listeningProgress.upsert.mockImplementation(async ({ create, update }: any) => ({
      id: "prog_1",
      ...create,
      ...update,
    }));
    mockPrisma.listeningProgress.deleteMany.mockResolvedValue({ count: 1 });

    mockPrisma.videoLesson.findMany.mockResolvedValue([]);
    mockPrisma.videoLesson.findFirst.mockResolvedValue(null);
    mockPrisma.videoLesson.count.mockResolvedValue(0);
    mockPrisma.videoLesson.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.videoLesson.create.mockImplementation(async ({ data }: any) => ({
      id: "db_vid_created_1",
      ...data,
      createdAt: new Date(),
    }));
    mockPrisma.videoLesson.update.mockImplementation(async ({ where, data }: any) => ({
      id: where.id,
      ...data,
      updatedAt: new Date(),
    }));

    mockPrisma.videoCategory.findUnique.mockResolvedValue(null);
    mockPrisma.videoPlaylist.findUnique.mockResolvedValue(null);
    mockPrisma.lessonSegment.deleteMany.mockResolvedValue({ count: 0 });
    mockPrisma.lessonSegment.createMany.mockResolvedValue({ count: 2 });

    mockPrisma.lessonRequest.findMany.mockResolvedValue([]);
    mockPrisma.lessonRequest.findFirst.mockResolvedValue(null);
    mockPrisma.lessonRequest.count.mockResolvedValue(1);
    mockPrisma.lessonRequest.groupBy.mockResolvedValue([]);
    mockPrisma.lessonRequest.create.mockImplementation(async ({ data }: any) => ({
      id: "req_1",
      ...data,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    }));

    mockPrisma.ephemeralState.findUnique.mockResolvedValue(null);
    mockPrisma.ephemeralState.create.mockImplementation(async ({ data }: any) => ({
      ...data,
    }));
    mockPrisma.ephemeralState.upsert.mockImplementation(async ({ create }: any) => ({
      ...create,
    }));
    mockPrisma.ephemeralState.delete.mockResolvedValue({});

    mockPrisma.profile.findUnique.mockResolvedValue({ id: "auth_user_1", totalXp: 100 });
    mockPrisma.profile.update.mockResolvedValue({ id: "auth_user_1", totalXp: 125 });
    mockPrisma.dailySkillPractice.upsert.mockResolvedValue({ id: "dsp_1" });

    mockExtractCaptions.mockResolvedValue({
      title: "Mock Extracted Video",
      authorName: "Test Channel",
      subtitles: [],
      failureReason: "No captions",
    });
  });

  afterEach(() => {
    if (originalGeminiKey !== undefined) {
      process.env.GEMINI_API_KEY = originalGeminiKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  });

  // =========================================================================
  // 1. POST /api/listening/progress (P0-01 Partial Bookmark & Auth)
  // =========================================================================
  describe("POST /api/listening/progress", () => {
    it("returns 401 when unauthenticated and never writes to DB", async () => {
      mockAuth.userId = null;

      const req = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: "listen_001",
          bookmarkedSentences: [0],
          userId: "local_user",
        }),
      });

      const res = await postListeningProgress(req);
      expect(res.status).toBe(401);
      expect(mockPrisma.listeningProgress.upsert).not.toHaveBeenCalled();
    });

    it("preserves completedSentences, status, and inlineAiScores on partial bookmark-only update", async () => {
      mockPrisma.listeningProgress.findFirst.mockResolvedValueOnce({
        status: "COMPLETED",
        completedSentences: [0, 1, 2],
        bookmarkedSentences: [0],
        inlineAiScores: { "0": 92, "1": 88 },
        timeSpent: 120,
      });

      const req = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: "listen_001",
          bookmarkedSentences: [0, 2],
        }),
      });

      const res = await postListeningProgress(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(mockPrisma.listeningProgress.upsert).toHaveBeenCalledTimes(1);

      const upsertCall = mockPrisma.listeningProgress.upsert.mock.calls[0][0];
      expect(upsertCall.update.bookmarkedSentences).toEqual([0, 2]);
      expect(upsertCall.update).not.toHaveProperty("status");
      expect(upsertCall.update).not.toHaveProperty("completedSentences");
      expect(upsertCall.update).not.toHaveProperty("inlineAiScores");
    });

    it("preserves bookmarkedSentences on status-only update", async () => {
      mockPrisma.listeningProgress.findFirst.mockResolvedValueOnce({
        status: "IN_PROGRESS",
        completedSentences: [0],
        bookmarkedSentences: [1, 3],
        inlineAiScores: {},
        timeSpent: 45,
      });

      const req = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: "listen_001",
          status: "COMPLETED",
        }),
      });

      const res = await postListeningProgress(req);
      expect(res.status).toBe(200);

      const upsertCall = mockPrisma.listeningProgress.upsert.mock.calls[0][0];
      expect(upsertCall.update.status).toBe("COMPLETED");
      expect(upsertCall.update).not.toHaveProperty("bookmarkedSentences");
      expect(upsertCall.update).not.toHaveProperty("completedSentences");
    });

    it("clears bookmarks with explicit bookmarkedSentences: [] without touching completedSentences", async () => {
      mockPrisma.listeningProgress.findFirst.mockResolvedValueOnce({
        status: "IN_PROGRESS",
        completedSentences: [0, 1],
        bookmarkedSentences: [0],
        inlineAiScores: { "0": 95 },
        timeSpent: 60,
      });

      const req = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: "listen_001",
          bookmarkedSentences: [],
        }),
      });

      const res = await postListeningProgress(req);
      expect(res.status).toBe(200);

      const upsertCall = mockPrisma.listeningProgress.upsert.mock.calls[0][0];
      expect(upsertCall.update.bookmarkedSentences).toEqual([]);
      expect(upsertCall.update).not.toHaveProperty("completedSentences");
      expect(upsertCall.update).not.toHaveProperty("status");
      expect(upsertCall.update).not.toHaveProperty("inlineAiScores");
    });

    it("returns 400 for missing lessonId, invalid status enum, or non-array completedSentences", async () => {
      const missingLessonReq = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookmarkedSentences: [0] }),
      });
      expect((await postListeningProgress(missingLessonReq)).status).toBe(400);

      const badStatusReq = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: "listen_001", status: "HACKED_STATUS" }),
      });
      expect((await postListeningProgress(badStatusReq)).status).toBe(400);

      const badSentencesReq = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: "listen_001", completedSentences: "0,1" }),
      });
      expect((await postListeningProgress(badSentencesReq)).status).toBe(400);
      expect(mockPrisma.listeningProgress.upsert).not.toHaveBeenCalled();
    });

    it("updates status, completedSentences, inlineAiScores, and awards XP on full completion payload", async () => {
      mockPrisma.listeningProgress.findFirst.mockResolvedValueOnce({ timeSpent: 30 });

      const req = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: "listen_001",
          status: "COMPLETED",
          completedSentences: [0, 1, 2],
          bookmarkedSentences: [1],
          inlineAiScores: { "0": 95, "1": 100 },
          timeSpent: 180,
          xpEarned: 50,
          skill: "dictation",
        }),
      });

      const res = await postListeningProgress(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);

      const upsertCall = mockPrisma.listeningProgress.upsert.mock.calls[0][0];
      expect(upsertCall.update.status).toBe("COMPLETED");
      expect(upsertCall.update.completedSentences).toEqual([0, 1, 2]);
      expect(upsertCall.update.bookmarkedSentences).toEqual([1]);
      expect(upsertCall.update.inlineAiScores).toEqual({
        "0": 95,
        "1": 100,
        __dictationDone: [0, 1, 2],
      });
      expect(mockPrisma.profile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "auth_user_1" },
          data: expect.objectContaining({
            totalXp: { increment: 50 },
          }),
        })
      );
    });
  });

  // =========================================================================
  // 2. DELETE /api/listening/progress (P1-01.1 Reset Progress)
  // =========================================================================
  describe("DELETE /api/listening/progress", () => {
    it("returns 401 when unauthenticated", async () => {
      mockAuth.userId = null;

      const req = new NextRequest("http://localhost:3000/api/listening/progress?lessonId=listen_001", {
        method: "DELETE",
      });

      const res = await deleteListeningProgress(req);
      expect(res.status).toBe(401);
      expect(mockPrisma.listeningProgress.deleteMany).not.toHaveBeenCalled();
    });

    it("deletes authenticated user's progress cleanly via query param", async () => {
      mockPrisma.listeningLesson.findFirst.mockResolvedValueOnce({ id: "listen_001" });
      mockPrisma.videoLesson.findFirst.mockResolvedValueOnce(null);

      const req = new NextRequest("http://localhost:3000/api/listening/progress?lessonId=listen_001", {
        method: "DELETE",
      });

      const res = await deleteListeningProgress(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(mockPrisma.listeningProgress.deleteMany).toHaveBeenCalledWith({
        where: {
          userId: "auth_user_1",
          lessonId: { in: expect.arrayContaining(["listen_001"]) },
        },
      });
    });

    it("deletes authenticated user's progress via JSON body { lessonId } with canonical resolution", async () => {
      mockPrisma.listeningLesson.findFirst.mockResolvedValueOnce({ id: "listen_051" });
      mockPrisma.videoLesson.findFirst.mockResolvedValueOnce(null);

      const req = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: "51" }),
      });

      const res = await deleteListeningProgress(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(mockPrisma.listeningProgress.deleteMany).toHaveBeenCalledWith({
        where: {
          userId: "auth_user_1",
          lessonId: { in: expect.arrayContaining(["51", "listen_051"]) },
        },
      });
    });

    it("returns 400 when lessonId is missing", async () => {
      const req = new NextRequest("http://localhost:3000/api/listening/progress", {
        method: "DELETE",
      });

      const res = await deleteListeningProgress(req);
      expect(res.status).toBe(400);
    });
  });

  // =========================================================================
  // 3. GET /api/listening/lessons (P0-02 Mode Isolation & P0-05 IDOR)
  // =========================================================================
  describe("GET /api/listening/lessons", () => {
    it("rejects IDOR ?userId= by never querying another user's progress when unauthenticated", async () => {
      mockAuth.userId = null;
      mockPrisma.listeningLesson.findMany.mockResolvedValueOnce([
        {
          id: "listen_001",
          title: "Daily Greeting",
          category: "Basic",
          level: "A1",
          duration: "02:00",
          accent: "en-US",
          audioUrl: "tts://lesson/1",
          imageUrl: null,
          orderIndex: 1,
        },
      ]);

      const req = new NextRequest(
        "http://localhost:3000/api/listening/lessons?mode=audio&userId=victim_uuid"
      );

      const res = await getListeningLessons(req);
      expect(res.status).toBe(200);

      const findManyArg = mockPrisma.listeningLesson.findMany.mock.calls[0][0];
      expect(findManyArg.select.progresses).toBe(false);
    });

    it("rejects IDOR ?userId= by binding progress query strictly to JWT userId when authenticated", async () => {
      mockAuth.userId = "auth_user_1";
      mockPrisma.listeningLesson.findMany.mockResolvedValueOnce([]);

      const req = new NextRequest(
        "http://localhost:3000/api/listening/lessons?mode=audio&userId=victim_uuid"
      );

      const res = await getListeningLessons(req);
      expect(res.status).toBe(200);

      const findManyArg = mockPrisma.listeningLesson.findMany.mock.calls[0][0];
      expect(findManyArg.select.progresses).toEqual(
        expect.objectContaining({
          where: { userId: "auth_user_1" },
        })
      );
    });

    it("mode=audio excludes vid_, yt_, video_, mov_, youtube.com, and youtu.be even if present in listening_lessons", async () => {
      const mixedDbRows = [
        {
          id: "listen_001",
          title: "Audio Lesson Pure",
          category: "Daily",
          level: "A2",
          duration: "03:00",
          accent: "en-US",
          audioUrl: "tts://daily-1",
          imageUrl: null,
          orderIndex: 1,
          progresses: [],
        },
        {
          id: "vid_leak_01",
          title: "Leaked vid_ prefix",
          category: "Video",
          level: "B1",
          duration: "04:00",
          accent: "en-US",
          audioUrl: "https://cdn.example.com/audio.mp3",
          imageUrl: null,
          orderIndex: 2,
          progresses: [],
        },
        {
          id: "yt_leak_02",
          title: "Leaked yt_ prefix",
          category: "Video",
          level: "B1",
          duration: "04:00",
          accent: "en-US",
          audioUrl: "https://cdn.example.com/audio2.mp3",
          imageUrl: null,
          orderIndex: 3,
          progresses: [],
        },
        {
          id: "video_leak_03",
          title: "Leaked video_ prefix",
          category: "Video",
          level: "B1",
          duration: "04:00",
          accent: "en-US",
          audioUrl: "https://cdn.example.com/audio3.mp3",
          imageUrl: null,
          orderIndex: 4,
          progresses: [],
        },
        {
          id: "mov_leak_04",
          title: "Leaked mov_ prefix",
          category: "Video",
          level: "B2",
          duration: "04:00",
          accent: "en-US",
          audioUrl: "https://cdn.example.com/audio4.mp3",
          imageUrl: null,
          orderIndex: 5,
          progresses: [],
        },
        {
          id: "listen_yt_url",
          title: "Leaked youtube.com URL",
          category: "Video",
          level: "B2",
          duration: "05:00",
          accent: "en-US",
          audioUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          imageUrl: null,
          orderIndex: 6,
          progresses: [],
        },
        {
          id: "listen_youtu_be",
          title: "Leaked youtu.be URL",
          category: "Video",
          level: "B2",
          duration: "05:00",
          accent: "en-US",
          audioUrl: "https://youtu.be/dQw4w9WgXcQ",
          imageUrl: null,
          orderIndex: 7,
          progresses: [],
        },
      ];

      mockPrisma.listeningLesson.findMany.mockImplementationOnce(async ({ where }: any) => {
        return mixedDbRows.filter((row) => matchesPrismaWhere(row, where));
      });

      const req = new NextRequest("http://localhost:3000/api/listening/lessons?mode=audio");
      const res = await getListeningLessons(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(mockPrisma.videoLesson.findMany).not.toHaveBeenCalled();

      // Verify Prisma `where` uses AND of separate NOT clauses (never buggy NOT array)
      const findManyArg = mockPrisma.listeningLesson.findMany.mock.calls[0][0];
      expect(Array.isArray(findManyArg.where.NOT)).toBe(false);

      const returnedIds = json.data.map((d: any) => d.id);
      expect(returnedIds).toEqual(["listen_001"]);
      for (const item of json.data) {
        expect(item.id).not.toMatch(/^(vid_|yt_|video_|mov_)/);
        expect(item.audioUrl || "").not.toMatch(/youtube\.com|youtu\.be/i);
      }
    });

    it("mode=audio mock fallback excludes vid_, yt_, video_, mov_, youtube.com, and youtu.be when DB is empty", async () => {
      mockPrisma.listeningLesson.findMany.mockResolvedValueOnce([]);

      const req = new NextRequest("http://localhost:3000/api/listening/lessons?mode=audio&limit=200");
      const res = await getListeningLessons(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(Array.isArray(json.data)).toBe(true);
      expect(json.data.length).toBeGreaterThan(0);
      for (const item of json.data) {
        expect(String(item.id)).not.toMatch(/^(vid_|yt_|video_|mov_)/i);
        expect(String(item.audioUrl || "")).not.toMatch(/youtube\.com|youtu\.be/i);
      }
    });
  });

  // =========================================================================
  // 4. POST /api/listening/lessons (P0-05 Auth Enforcement)
  // =========================================================================
  describe("POST /api/listening/lessons", () => {
    it("rejects unauthenticated writes with 401", async () => {
      mockAuth.userId = null;

      const req = new NextRequest("http://localhost:3000/api/listening/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Unauthorized Lesson",
          transcript: [{ id: 1, text: "Hello world." }],
        }),
      });

      const res = await postListeningLesson(req);
      expect(res.status).toBe(401);
      expect(mockPrisma.listeningLesson.create).not.toHaveBeenCalled();
    });

    it('rejects "guest_user", "guest-123", and "local_user" writes with 401', async () => {
      for (const spoofedId of ["guest_user", "guest-123", "local_user"]) {
        mockAuth.userId = spoofedId;

        const req = new NextRequest("http://localhost:3000/api/listening/lessons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: `Spoofed Lesson ${spoofedId}`,
            transcript: [{ id: 1, text: "Hello world." }],
          }),
        });

        const res = await postListeningLesson(req);
        expect(res.status).toBe(401);
      }
      expect(mockPrisma.listeningLesson.create).not.toHaveBeenCalled();
    });

    it("rejects non-admin authenticated USER with 403 and never writes to DB", async () => {
      mockAuth.userId = "auth_user_1";
      mockAuth.role = "USER";

      const req = new NextRequest("http://localhost:3000/api/listening/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Unauthorized Learner Injection",
          category: "Daily",
          level: "B1",
          transcript: [{ id: 1, text: "Should be blocked for USER." }],
        }),
      });

      const res = await postListeningLesson(req);
      expect(res.status).toBe(403);
      expect(mockPrisma.listeningLesson.create).not.toHaveBeenCalled();
    });

    it("returns 400 when title or transcript is missing or malformed for ADMIN", async () => {
      mockAuth.userId = "admin_user_1";
      mockAuth.role = "ADMIN";

      const noTitleReq = new NextRequest("http://localhost:3000/api/listening/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: [{ id: 1, text: "Valid transcript sentence." }],
        }),
      });
      expect((await postListeningLesson(noTitleReq)).status).toBe(400);

      const noTranscriptReq = new NextRequest("http://localhost:3000/api/listening/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Missing Transcript",
          transcript: [],
        }),
      });
      expect((await postListeningLesson(noTranscriptReq)).status).toBe(400);

      const badTranscriptItemReq = new NextRequest("http://localhost:3000/api/listening/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Malformed Transcript",
          transcript: [{ foo: "missing_text_field" }],
        }),
      });
      expect((await postListeningLesson(badTranscriptItemReq)).status).toBe(400);
      expect(mockPrisma.listeningLesson.create).not.toHaveBeenCalled();
    });

    it("allows ADMIN to create a lesson", async () => {
      mockAuth.userId = "admin_user_1";
      mockAuth.role = "ADMIN";
      mockPrisma.listeningLesson.findFirst.mockResolvedValueOnce({ orderIndex: 10 });

      const req = new NextRequest("http://localhost:3000/api/listening/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Authenticated Custom Audio",
          category: "Daily",
          level: "B1",
          transcript: [{ id: 1, text: "Practice makes permanent." }],
        }),
      });

      const res = await postListeningLesson(req);
      const json = await res.json();
      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(mockPrisma.listeningLesson.create).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================================
  // 5. GET /api/video-catalog/lessons (P0-03 Query & Limit, P1-04.3 hasFullData)
  // =========================================================================
  describe("GET /api/video-catalog/lessons", () => {
    it("combines ?category= and ?search= inside where.AND without overwriting category", async () => {
      const dbVideoRows = [
        {
          id: "db_vid_ted_habit",
          slug: "db-ted-habit",
          title: "Atomic Habit Loops",
          description: "Habit formation in TED-Ed",
          sourceType: "YOUTUBE",
          externalId: "abc12345678",
          thumbnailUrl: "https://img.youtube.com/vi/abc12345678/hqdefault.jpg",
          durationSeconds: 240,
          durationFormatted: "04:00",
          cefrLevel: "B2",
          supportedTypes: ["DICTATION"],
          accent: "en-US",
          wpmSpeed: 130,
          viewCount: 100,
          studyCount: 10,
          isCommunityCurated: false,
          categoryId: "ted-ed",
          category: { id: "cat_ted", slug: "ted-ed", name: "TED-Ed & Tư duy", icon: "Brain" },
          playlist: null,
          _count: { segments: 12 },
          createdAt: new Date("2026-02-01T00:00:00Z"),
        },
        {
          id: "db_vid_science_habit",
          slug: "db-science-habit",
          title: "Habit of Stars",
          description: "Space science lesson",
          sourceType: "YOUTUBE",
          externalId: "xyz12345678",
          thumbnailUrl: "https://img.youtube.com/vi/xyz12345678/hqdefault.jpg",
          durationSeconds: 240,
          durationFormatted: "04:00",
          cefrLevel: "B2",
          supportedTypes: ["DICTATION"],
          accent: "en-US",
          wpmSpeed: 130,
          viewCount: 100,
          studyCount: 10,
          isCommunityCurated: false,
          categoryId: "science-tech",
          category: { id: "cat_sci", slug: "science-tech", name: "Science", icon: "Atom" },
          playlist: null,
          _count: { segments: 10 },
          createdAt: new Date("2026-02-01T00:00:00Z"),
        },
      ];

      mockPrisma.videoLesson.count.mockImplementationOnce(async ({ where }: any) => {
        return dbVideoRows.filter((row) => matchesPrismaWhere(row, where)).length;
      });
      mockPrisma.videoLesson.findMany.mockImplementationOnce(async ({ where }: any) => {
        return dbVideoRows.filter((row) => matchesPrismaWhere(row, where));
      });

      const req = new NextRequest(
        "http://localhost:3000/api/video-catalog/lessons?category=ted-ed&search=Habit&limit=150"
      );
      const res = await getVideoCatalogLessons(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);

      const findManyArg = mockPrisma.videoLesson.findMany.mock.calls[0][0];
      expect(Array.isArray(findManyArg.where.AND)).toBe(true);
      expect(findManyArg.where.AND.length).toBeGreaterThanOrEqual(2);

      const ids = json.lessons.map((l: any) => l.id);
      expect(ids).toContain("db_vid_ted_habit");
      expect(ids).not.toContain("db_vid_science_habit");
    });

    it("returns empty combined match when category matches DB rows but search does not (no category leak)", async () => {
      const dbVideoRows = [
        {
          id: "db_vid_ted_only",
          slug: "db-ted-only",
          title: "Memory Palace Technique",
          description: "TED-Ed cognitive video",
          sourceType: "YOUTUBE",
          externalId: "mem12345678",
          thumbnailUrl: "https://img.youtube.com/vi/mem12345678/hqdefault.jpg",
          durationSeconds: 200,
          durationFormatted: "03:20",
          cefrLevel: "B2",
          supportedTypes: "BOTH",
          accent: "en-US",
          wpmSpeed: 130,
          viewCount: 10,
          studyCount: 2,
          isCommunityCurated: false,
          categoryId: "ted-ed",
          category: { id: "cat_ted", slug: "ted-ed", name: "TED-Ed & Tư duy", icon: "Brain" },
          playlist: null,
          _count: { segments: 8 },
          createdAt: new Date("2026-02-01T00:00:00Z"),
        },
      ];

      mockPrisma.videoLesson.count.mockImplementationOnce(async ({ where }: any) => {
        return dbVideoRows.filter((row) => matchesPrismaWhere(row, where)).length;
      });
      mockPrisma.videoLesson.findMany.mockImplementationOnce(async ({ where }: any) => {
        return dbVideoRows.filter((row) => matchesPrismaWhere(row, where));
      });

      const req = new NextRequest(
        "http://localhost:3000/api/video-catalog/lessons?category=ted-ed&search=QuantumZebraUnmatched999&limit=150"
      );
      const res = await getVideoCatalogLessons(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.lessons).toEqual([]);
      expect(json.pagination.total).toBe(0);
    });

    it("combines category + level + search inside where.AND", async () => {
      const dbVideoRows = [
        {
          id: "db_vid_combo_b2",
          slug: "db-vid-combo-b2",
          title: "Atomic Habit Systems",
          description: "Behavioral design",
          sourceType: "YOUTUBE",
          externalId: "cmb12345678",
          thumbnailUrl: "https://img.youtube.com/vi/cmb12345678/hqdefault.jpg",
          durationSeconds: 200,
          durationFormatted: "03:20",
          cefrLevel: "B2",
          supportedTypes: "BOTH",
          accent: "en-US",
          wpmSpeed: 130,
          viewCount: 10,
          studyCount: 2,
          isCommunityCurated: false,
          categoryId: "ted-ed",
          category: { id: "cat_ted", slug: "ted-ed", name: "TED-Ed & Tư duy", icon: "Brain" },
          playlist: null,
          _count: { segments: 8 },
          createdAt: new Date("2026-02-01T00:00:00Z"),
        },
        {
          id: "db_vid_combo_c1",
          slug: "db-vid-combo-c1",
          title: "Atomic Habit Advanced",
          description: "C1 level talk",
          sourceType: "YOUTUBE",
          externalId: "cmb87654321",
          thumbnailUrl: "https://img.youtube.com/vi/cmb87654321/hqdefault.jpg",
          durationSeconds: 200,
          durationFormatted: "03:20",
          cefrLevel: "C1",
          supportedTypes: "BOTH",
          accent: "en-US",
          wpmSpeed: 145,
          viewCount: 10,
          studyCount: 2,
          isCommunityCurated: false,
          categoryId: "ted-ed",
          category: { id: "cat_ted", slug: "ted-ed", name: "TED-Ed & Tư duy", icon: "Brain" },
          playlist: null,
          _count: { segments: 8 },
          createdAt: new Date("2026-02-01T00:00:00Z"),
        },
      ];

      mockPrisma.videoLesson.count.mockImplementationOnce(async ({ where }: any) => {
        return dbVideoRows.filter((row) => matchesPrismaWhere(row, where)).length;
      });
      mockPrisma.videoLesson.findMany.mockImplementationOnce(async ({ where }: any) => {
        return dbVideoRows.filter((row) => matchesPrismaWhere(row, where));
      });

      const req = new NextRequest(
        "http://localhost:3000/api/video-catalog/lessons?category=ted-ed&level=B2&search=Atomic&limit=150"
      );
      const res = await getVideoCatalogLessons(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      const findManyArg = mockPrisma.videoLesson.findMany.mock.calls[0][0];
      expect(Array.isArray(findManyArg.where.AND)).toBe(true);
      expect(findManyArg.where.AND.length).toBeGreaterThanOrEqual(3);

      const ids = json.lessons.map((l: any) => l.id);
      expect(ids).toContain("db_vid_combo_b2");
      expect(ids).not.toContain("db_vid_combo_c1");
    });

    it("does not truncate DB results at 50 when limit=150 is requested and paginates page=2&limit=30", async () => {
      const synthetic65 = Array.from({ length: 65 }, (_, i) => ({
        id: `db_vid_bulk_${i + 1}`,
        slug: `db-vid-bulk-${i + 1}`,
        title: `Bulk Video Lesson ${i + 1}`,
        description: "Synthetic test video",
        sourceType: "YOUTUBE",
        externalId: `ext_${String(i + 1).padStart(7, "0")}`,
        thumbnailUrl: "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        durationSeconds: 180,
        durationFormatted: "03:00",
        cefrLevel: "B1",
        supportedTypes: ["DICTATION"],
        accent: "en-US",
        wpmSpeed: 120,
        viewCount: 50,
        studyCount: 5,
        isCommunityCurated: false,
        categoryId: "ted-ed",
        category: { id: "cat_ted", slug: "ted-ed", name: "TED-Ed & Tư duy", icon: "Brain" },
        playlist: null,
        _count: { segments: 8 },
        createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)),
      }));

      mockPrisma.videoLesson.count.mockResolvedValueOnce(synthetic65.length);
      mockPrisma.videoLesson.findMany.mockImplementationOnce(async ({ skip = 0, take }: any) => {
        return typeof take === "number" ? synthetic65.slice(skip, skip + take) : synthetic65;
      });

      const req = new NextRequest("http://localhost:3000/api/video-catalog/lessons?limit=150&page=1");
      const res = await getVideoCatalogLessons(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      const findManyArg = mockPrisma.videoLesson.findMany.mock.calls[0][0];
      expect(findManyArg.take === undefined || findManyArg.take >= 150).toBe(true);
      expect(json.lessons.length).toBeGreaterThanOrEqual(65);

      mockPrisma.videoLesson.count.mockResolvedValueOnce(synthetic65.length);
      mockPrisma.videoLesson.findMany.mockImplementationOnce(async ({ skip = 0, take }: any) => {
        return typeof take === "number" ? synthetic65.slice(skip, skip + take) : synthetic65;
      });
      const page2Req = new NextRequest(
        "http://localhost:3000/api/video-catalog/lessons?limit=30&page=2"
      );
      const page2Res = await getVideoCatalogLessons(page2Req);
      const page2Json = await page2Res.json();

      expect(page2Res.status).toBe(200);
      expect(page2Json.pagination.page).toBe(2);
      expect(page2Json.pagination.limit).toBe(30);
      expect(page2Json.lessons.length).toBe(30);
    });

    it("sets hasFullData: true for mov_* lessons with segments (e.g., mov_rom_08) and supports category=has-data", async () => {
      mockPrisma.videoLesson.count.mockRejectedValue(new Error("Can't reach database server"));
      mockPrisma.videoLesson.findMany.mockRejectedValue(new Error("Can't reach database server"));

      const req = new NextRequest(
        "http://localhost:3000/api/video-catalog/lessons?search=500%20Days%20of%20Summer&limit=150"
      );
      const res = await getVideoCatalogLessons(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      const summerLesson = json.lessons.find((l: any) => l.id === "mov_rom_08");
      expect(summerLesson).toBeDefined();
      expect(summerLesson.hasFullData).toBe(true);
      expect(summerLesson.segmentCount).toBeGreaterThan(2);

      const hasDataReq = new NextRequest(
        "http://localhost:3000/api/video-catalog/lessons?category=has-data&limit=150"
      );
      const hasDataRes = await getVideoCatalogLessons(hasDataReq);
      const hasDataJson = await hasDataRes.json();
      expect(hasDataRes.status).toBe(200);
      expect(hasDataJson.lessons.some((l: any) => l.id === "mov_rom_08")).toBe(true);
    });

    it("derives DB hasFullData from _count.segments (0 -> false, >0 -> true)", async () => {
      mockPrisma.videoLesson.count.mockResolvedValueOnce(2);
      mockPrisma.videoLesson.findMany.mockResolvedValueOnce([
        {
          id: "db_no_segments",
          slug: "db-no-segments",
          title: "Empty Segments Video",
          description: "No captions yet",
          sourceType: "YOUTUBE",
          externalId: "emp12345678",
          thumbnailUrl: "https://img.youtube.com/vi/emp12345678/hqdefault.jpg",
          durationSeconds: 120,
          durationFormatted: "02:00",
          cefrLevel: "A2",
          supportedTypes: "BOTH",
          accent: "en-US",
          wpmSpeed: 110,
          viewCount: 0,
          studyCount: 0,
          isCommunityCurated: false,
          category: null,
          playlist: null,
          _count: { segments: 0 },
          createdAt: new Date("2026-02-01T00:00:00Z"),
        },
        {
          id: "db_with_segments",
          slug: "db-with-segments",
          title: "Populated Segments Video",
          description: "Full captions",
          sourceType: "YOUTUBE",
          externalId: "pop12345678",
          thumbnailUrl: "https://img.youtube.com/vi/pop12345678/hqdefault.jpg",
          durationSeconds: 120,
          durationFormatted: "02:00",
          cefrLevel: "B1",
          supportedTypes: "BOTH",
          accent: "en-US",
          wpmSpeed: 120,
          viewCount: 10,
          studyCount: 1,
          isCommunityCurated: false,
          category: null,
          playlist: null,
          _count: { segments: 14 },
          createdAt: new Date("2026-02-01T00:00:00Z"),
        },
      ]);

      const req = new NextRequest("http://localhost:3000/api/video-catalog/lessons?limit=150");
      const res = await getVideoCatalogLessons(req);
      const json = await res.json();

      const emptyItem = json.lessons.find((l: any) => l.id === "db_no_segments");
      const populatedItem = json.lessons.find((l: any) => l.id === "db_with_segments");
      expect(emptyItem?.hasFullData).toBe(false);
      expect(populatedItem?.hasFullData).toBe(true);
    });
  });

  // =========================================================================
  // 6. GET/POST /api/video-catalog/lessons/[id]/quiz (P1-03.4 Canonical 25 XP)
  // =========================================================================
  describe("GET/POST /api/video-catalog/lessons/[id]/quiz", () => {
    it("returns canonical xpReward === 25 while hiding correctAnswer and explanations on GET", async () => {
      const rawMov = MOCK_VIDEO_LESSONS.find((l) => l.id === "mov_rom_08");
      const originalRawXp = rawMov?.quiz?.xpReward;

      const resMov = await getVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz"),
        { params: Promise.resolve({ id: "mov_rom_08" }) }
      );
      const jsonMov = await resMov.json();
      expect(resMov.status).toBe(200);
      expect(resMov.headers.get("cache-control")).toContain("no-store");
      expect(jsonMov.quiz.xpReward).toBe(25);
      expect(rawMov?.quiz?.xpReward).toBe(originalRawXp);
      for (const q of jsonMov.quiz.questions) {
        expect(q.correctAnswer).toBeUndefined();
        expect(q.explanation).toBeUndefined();
        expect(q.explanationEn).toBeUndefined();
        expect(q.explanationVi).toBeUndefined();
      }

      // Animation movie lesson with non-25 raw mock xpReward (200)
      const resAni = await getVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_ani_04/quiz"),
        { params: Promise.resolve({ id: "mov_ani_04" }) }
      );
      const jsonAni = await resAni.json();
      expect(resAni.status).toBe(200);
      expect(jsonAni.quiz.xpReward).toBe(25);
      for (const q of jsonAni.quiz.questions) {
        expect(q.correctAnswer).toBeUndefined();
        expect(q.explanation).toBeUndefined();
      }

      // DB-only fallback lesson
      mockPrisma.videoLesson.findFirst.mockResolvedValueOnce({
        id: "db_only_quiz_lesson",
        title: "DB Only Lesson",
        segments: [
          {
            orderIndex: 0,
            text: "Learning languages consistently builds lifelong confidence.",
            translationVi: "Học ngôn ngữ đều đặn giúp xây dựng sự tự tin suốt đời.",
            properNouns: [],
            keywords: ["consistently", "confidence"],
          },
          {
            orderIndex: 1,
            text: "Short focused daily practice beats rare marathon sessions.",
            translationVi: "Luyện tập ngắn tập trung mỗi ngày tốt hơn học dồn.",
            properNouns: [],
            keywords: ["focused", "practice"],
          },
        ],
      });

      const resDb = await getVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/db_only_quiz_lesson/quiz"),
        { params: Promise.resolve({ id: "db_only_quiz_lesson" }) }
      );
      const jsonDb = await resDb.json();
      expect(resDb.status).toBe(200);
      expect(jsonDb.quiz.xpReward).toBe(25);
      for (const q of jsonDb.quiz.questions) {
        expect(q.correctAnswer).toBeUndefined();
        expect(q.explanation).toBeUndefined();
      }
    });

    it("POST awards canonical 25 XP on 100% score for mov_rom_08 and returns explanations after submit", async () => {
      const rawMov = MOCK_VIDEO_LESSONS.find((l) => l.id === "mov_rom_08");
      const perfectAnswers = (rawMov?.quiz?.questions ?? []).map((q) => q.correctAnswer);

      const postReq = new NextRequest(
        "http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: perfectAnswers, timeSpentSeconds: 90 }),
        }
      );

      const postRes = await postVideoQuiz(postReq, {
        params: Promise.resolve({ id: "mov_rom_08" }),
      });
      const postJson = await postRes.json();

      expect(postRes.status).toBe(200);
      expect(postJson.success).toBe(true);
      expect(postJson.summary.scorePercentage).toBe(100);
      expect(postJson.summary.xpEarned).toBe(25);
      expect(postJson.results[0].correctAnswer).toBe(perfectAnswers[0]);
      expect(postJson.results[0].explanation).toBeTruthy();
      expect(mockPrisma.profile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "auth_user_1" },
          data: expect.objectContaining({
            totalXp: { increment: 25 },
          }),
        })
      );
    });

    it("POST handles 0%, 50% proportional XP scaling, 401 unauthenticated, and 400 invalid answers", async () => {
      const rawMov = MOCK_VIDEO_LESSONS.find((l) => l.id === "mov_rom_08");
      const questions = rawMov?.quiz?.questions ?? [];

      // 0% score
      const zeroAnswers = questions.map((q) => (q.correctAnswer + 1) % 4);
      const zeroRes = await postVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: zeroAnswers }),
        }),
        { params: Promise.resolve({ id: "mov_rom_08" }) }
      );
      const zeroJson = await zeroRes.json();
      expect(zeroRes.status).toBe(200);
      expect(zeroJson.summary.scorePercentage).toBe(0);
      expect(zeroJson.summary.xpEarned).toBe(0);
      expect(mockPrisma.profile.update).not.toHaveBeenCalled();

      // 50% score (half correct < 60% threshold -> LS-08: 0 XP & not passed)
      const halfCount = Math.floor(questions.length / 2);
      const halfAnswers = questions.map((q, idx) =>
        idx < halfCount ? q.correctAnswer : (q.correctAnswer + 1) % 4
      );
      const halfRes = await postVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: halfAnswers }),
        }),
        { params: Promise.resolve({ id: "mov_rom_08" }) }
      );
      const halfJson = await halfRes.json();
      expect(halfRes.status).toBe(200);
      expect(halfJson.summary.isPassed).toBe(false);
      expect(halfJson.summary.xpEarned).toBe(0);

      // Unauthenticated POST returns 401 without DB profile write
      vi.clearAllMocks();
      mockAuth.userId = null;
      const unauthRes = await postVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: questions.map((q) => q.correctAnswer) }),
        }),
        { params: Promise.resolve({ id: "mov_rom_08" }) }
      );
      expect(unauthRes.status).toBe(401);
      expect(mockPrisma.profile.update).not.toHaveBeenCalled();

      // Invalid non-array answers for authenticated user returns 400
      mockAuth.userId = "auth_user_1";
      const badRes = await postVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: "invalid" }),
        }),
        { params: Promise.resolve({ id: "mov_rom_08" }) }
      );
      expect(badRes.status).toBe(400);
    });

    it("returns 401 when unauthenticated on GET and POST check action", async () => {
      mockAuth.userId = null;

      const unauthGetRes = await getVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz"),
        { params: Promise.resolve({ id: "mov_rom_08" }) }
      );
      expect(unauthGetRes.status).toBe(401);

      const unauthCheckRes = await postVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "check", questionIndex: 0, selectedOption: 0 }),
        }),
        { params: Promise.resolve({ id: "mov_rom_08" }) }
      );
      expect(unauthCheckRes.status).toBe(401);
    });

    it("POST action=check grades a single question server-side without awarding XP", async () => {
      const rawMov = MOCK_VIDEO_LESSONS.find((l) => l.id === "mov_rom_08");
      const firstQ = rawMov!.quiz!.questions[0];

      const checkRightRes = await postVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "check",
            questionIndex: 0,
            selectedOption: firstQ.correctAnswer,
          }),
        }),
        { params: Promise.resolve({ id: "mov_rom_08" }) }
      );
      const checkRightJson = await checkRightRes.json();
      expect(checkRightRes.status).toBe(200);
      expect(checkRightJson.success).toBe(true);
      expect(checkRightJson.result.isCorrect).toBe(true);
      expect(checkRightJson.result.correctAnswer).toBe(firstQ.correctAnswer);
      expect(checkRightJson.result.explanation).toBeTruthy();
      expect(mockPrisma.profile.update).not.toHaveBeenCalled();

      const badIdxRes = await postVideoQuiz(
        new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "check", questionIndex: 99, selectedOption: 0 }),
        }),
        { params: Promise.resolve({ id: "mov_rom_08" }) }
      );
      expect(badIdxRes.status).toBe(400);
    });

    it("prevents concurrent TOCTOU duplicate 25 XP reward via atomic ephemeralState.create", async () => {
      const rawMov = MOCK_VIDEO_LESSONS.find((l) => l.id === "mov_rom_08");
      const perfectAnswers = (rawMov?.quiz?.questions ?? []).map((q) => q.correctAnswer);
      const claimedKeys = new Set<string>();

      mockPrisma.ephemeralState.findUnique.mockResolvedValue(null);
      mockPrisma.ephemeralState.create.mockImplementation(async ({ data }: any) => {
        if (claimedKeys.has(data.key)) {
          const err: any = new Error("Unique constraint failed on key");
          err.code = "P2002";
          throw err;
        }
        claimedKeys.add(data.key);
        return { ...data };
      });

      const [res1, res2] = await Promise.all([
        postVideoQuiz(
          new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ answers: perfectAnswers }),
          }),
          { params: Promise.resolve({ id: "mov_rom_08" }) }
        ),
        postVideoQuiz(
          new NextRequest("http://localhost:3000/api/video-catalog/lessons/mov_rom_08/quiz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ answers: perfectAnswers }),
          }),
          { params: Promise.resolve({ id: "mov_rom_08" }) }
        ),
      ]);

      const json1 = await res1.json();
      const json2 = await res2.json();
      expect(res1.status).toBe(200);
      expect(res2.status).toBe(200);
      expect(json1.summary.xpEarned + json2.summary.xpEarned).toBe(25);
    });
  });

  // =========================================================================
  // 7. GET/POST /api/video-catalog/request-lesson (P1-01.3 votesCount integrity)
  // =========================================================================
  describe("GET/POST /api/video-catalog/request-lesson", () => {
    it("returns 401 when unauthenticated on GET and POST", async () => {
      mockAuth.userId = null;

      const getRes = await getRequestLesson(
        new NextRequest("http://localhost:3000/api/video-catalog/request-lesson")
      );
      expect(getRes.status).toBe(401);

      const postRes = await postRequestLesson(
        new NextRequest("http://localhost:3000/api/video-catalog/request-lesson", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ youtubeUrl: "https://www.youtube.com/watch?v=9bZkp7q19f0" }),
        })
      );
      expect(postRes.status).toBe(401);
    });

    it("returns 400 on invalid non-YouTube URL", async () => {
      const res = await postRequestLesson(
        new NextRequest("http://localhost:3000/api/video-catalog/request-lesson", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ youtubeUrl: "https://example.com/not-youtube" }),
        })
      );
      expect(res.status).toBe(400);
    });

    it("returns finite numeric votesCount (never undefined or NaN) on GET", async () => {
      const sampleRows = [
        {
          id: "req_1",
          youtubeUrl: "https://www.youtube.com/watch?v=9bZkp7q19f0",
          topicCategory: "ted-ed",
          notes: "Great talk",
          status: "PENDING",
          createdAt: new Date("2026-02-01T00:00:00Z"),
          userId: "auth_user_1",
        },
      ];
      mockPrisma.lessonRequest.findMany.mockResolvedValueOnce(sampleRows);
      mockPrisma.lessonRequest.groupBy.mockResolvedValueOnce([
        { youtubeUrl: "https://www.youtube.com/watch?v=9bZkp7q19f0", _count: { _all: 3 } },
      ]);

      const req = new NextRequest("http://localhost:3000/api/video-catalog/request-lesson");
      const res = await getRequestLesson(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.requests.length).toBe(1);

      const item = json.requests[0];
      expect(typeof item.votesCount).toBe("number");
      expect(Number.isFinite(item.votesCount)).toBe(true);
      expect(Number.isNaN(item.votesCount)).toBe(false);
    });

    it("returns finite numeric votesCount on POST for new and duplicate requests (preserving alreadyRequested: true)", async () => {
      mockPrisma.lessonRequest.findFirst.mockResolvedValueOnce(null);
      mockPrisma.lessonRequest.count.mockResolvedValueOnce(1);

      const postReq = new NextRequest("http://localhost:3000/api/video-catalog/request-lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtubeUrl: "https://www.youtube.com/watch?v=x9Y8z7W6v5U",
          topicCategory: "ted-ed",
          notes: "Please add this talk",
        }),
      });

      const res = await postRequestLesson(postReq);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      const resolvedVotes = json.request?.votesCount ?? json.votesCount;
      expect(typeof resolvedVotes).toBe("number");
      expect(Number.isFinite(resolvedVotes)).toBe(true);
      expect(Number.isNaN(resolvedVotes)).toBe(false);

      // Duplicate pending request
      mockPrisma.lessonRequest.findFirst.mockResolvedValueOnce({
        id: "req_dup_1",
        youtubeUrl: "https://www.youtube.com/watch?v=x9Y8z7W6v5U",
        topicCategory: "ted-ed",
        notes: "Please add this talk",
        status: "PENDING",
        createdAt: new Date("2026-02-01T00:00:00Z"),
        userId: "auth_user_1",
      });
      mockPrisma.lessonRequest.count.mockResolvedValueOnce(4);

      const dupReq = new NextRequest("http://localhost:3000/api/video-catalog/request-lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtubeUrl: "https://www.youtube.com/watch?v=x9Y8z7W6v5U",
          topicCategory: "ted-ed",
        }),
      });

      const dupRes = await postRequestLesson(dupReq);
      const dupJson = await dupRes.json();

      expect(dupRes.status).toBe(200);
      expect(dupJson.success).toBe(true);
      expect(dupJson.alreadyRequested).toBe(true);
      const dupVotes = dupJson.request?.votesCount ?? dupJson.votesCount;
      expect(typeof dupVotes).toBe("number");
      expect(Number.isFinite(dupVotes)).toBe(true);
      expect(Number.isNaN(dupVotes)).toBe(false);
    });
  });

  // =========================================================================
  // 8. POST /api/listening/reports (P1-01.2 Sentence Report Persistence)
  // =========================================================================
  describe("POST /api/listening/reports", () => {
    it("returns 401 when unauthenticated", async () => {
      mockAuth.userId = null;
      const postReport = await loadReportsPost();

      const req = new NextRequest("http://localhost:3000/api/listening/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: "listen_001",
          sentenceIndex: 0,
          reason: "spelling",
          description: "Typo in transcript",
        }),
      });

      const res = await postReport(req);
      expect(res.status).toBe(401);
      expect(mockPrisma.ephemeralState.upsert).not.toHaveBeenCalled();
    });

    it("returns 400 when lessonId, reason, or sentenceIndex is invalid", async () => {
      const postReport = await loadReportsPost();

      const badLessonReq = new NextRequest("http://localhost:3000/api/listening/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentenceIndex: 0, reason: "spelling" }),
      });
      expect((await postReport(badLessonReq)).status).toBe(400);

      const badIndexReq = new NextRequest("http://localhost:3000/api/listening/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: "listen_001", sentenceIndex: -1, reason: "spelling" }),
      });
      expect((await postReport(badIndexReq)).status).toBe(400);

      const badReasonReq = new NextRequest("http://localhost:3000/api/listening/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: "listen_001", sentenceIndex: 0, reason: "" }),
      });
      expect((await postReport(badReasonReq)).status).toBe(400);
    });

    it("persists authenticated sentence report via EphemeralState", async () => {
      const postReport = await loadReportsPost();

      const req = new NextRequest("http://localhost:3000/api/listening/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: "listen_001",
          sentenceIndex: 2,
          reason: "audio",
          description: "Audio speed is too fast on sentence 3",
        }),
      });

      const res = await postReport(req);
      const json = await res.json();

      expect([200, 201]).toContain(res.status);
      expect(json.success).toBe(true);
      expect(mockPrisma.ephemeralState.upsert).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================================
  // 9. POST /api/video-catalog/ingest (P1-01.4 YouTube Ingestion Pipeline)
  // =========================================================================
  describe("POST /api/video-catalog/ingest", () => {
    it("returns 401 when unauthenticated", async () => {
      mockAuth.userId = null;

      const req = new NextRequest("http://localhost:3000/api/video-catalog/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtubeUrl: "https://www.youtube.com/watch?v=AS47hWRO0bw",
        }),
      });

      const res = await postVideoIngest(req);
      expect(res.status).toBe(401);
      expect(mockPrisma.videoLesson.create).not.toHaveBeenCalled();
    });

    it("returns 400 when youtubeUrl is missing", async () => {
      const req = new NextRequest("http://localhost:3000/api/video-catalog/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customTitle: "Missing URL" }),
      });

      const res = await postVideoIngest(req);
      expect(res.status).toBe(400);
    });

    it("ingests preExtractedSegments into VideoLesson + LessonSegment and returns real metadata", async () => {
      mockPrisma.videoCategory.findUnique.mockResolvedValueOnce({ id: "cat_ted" });
      mockPrisma.videoLesson.findFirst.mockResolvedValueOnce(null);

      const req = new NextRequest("http://localhost:3000/api/video-catalog/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtubeUrl: "https://www.youtube.com/watch?v=AS47hWRO0bw",
          categorySlug: "ted-ed",
          customTitle: "Imported Summer Expectations",
          cefrLevel: "B2",
          preExtractedSegments: [
            { startTime: 0, endTime: 4, text: "First realistic sentence.", translation: "Câu một." },
            { startTime: 4, endTime: 9, text: "Second realistic sentence.", translation: "Câu hai." },
          ],
        }),
      });

      const res = await postVideoIngest(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.lesson.title).toBe("Imported Summer Expectations");
      expect(json.lesson.externalId).toBe("AS47hWRO0bw");
      expect(json.segmentCount).toBe(2);
      expect(mockPrisma.videoLesson.create).toHaveBeenCalledTimes(1);
      expect(mockPrisma.lessonSegment.createMany).toHaveBeenCalledTimes(1);
    });

    it("returns 422 NO_CAPTIONS when automatic subtitle extraction returns empty subtitles", async () => {
      mockExtractCaptions.mockResolvedValueOnce({
        title: "No Subtitles Video",
        authorName: "Channel",
        subtitles: [],
        failureReason: "Disabled captions",
      });

      const req = new NextRequest("http://localhost:3000/api/video-catalog/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtubeUrl: "https://www.youtube.com/watch?v=9bZkp7q19f0",
        }),
      });

      const res = await postVideoIngest(req);
      const json = await res.json();

      expect(res.status).toBe(422);
      expect(json.success).toBe(false);
      expect(json.code).toBe("NO_CAPTIONS");
    });
  });
});
