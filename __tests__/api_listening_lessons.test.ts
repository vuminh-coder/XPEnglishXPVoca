import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const mockState = vi.hoisted(() => ({
  userId: null as string | null,
  listeningLessonCount: vi.fn(),
  listeningLessonFindMany: vi.fn(),
  videoLessonFindMany: vi.fn(),
}));

vi.mock("@/infrastructure/database/prisma", async () => {
  const actual = await vi.importActual<typeof import("@/infrastructure/database/prisma")>(
    "@/infrastructure/database/prisma"
  );
  return {
    ...actual,
    prisma: {
      listeningLesson: {
        count: mockState.listeningLessonCount,
        findMany: mockState.listeningLessonFindMany,
      },
      videoLesson: {
        findMany: mockState.videoLessonFindMany,
      },
    },
  };
});

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(async () => mockState.userId),
  requireAdminUser: vi.fn(async () => null),
}));

import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { GET as GET_CATEGORIES } from "@/app/api/listening/categories/route";
import { GET as GET_LESSONS } from "@/app/api/listening/lessons/route";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { isVideoLessonIdentifier } from "@/features/listening/utils/lessonMedia";
import {
  AUDIO_TOPIC_META,
  DICTATION_AUDIO_TOPIC_ORDER,
  SHADOWING_AUDIO_TOPIC_ORDER,
  buildAudioLevelPrismaWhere,
  buildAudioTopicPrismaWhere,
  matchesAudioLevelFilter,
  parseDurationToSeconds,
  resolveAudioTopicSlug,
  type AudioSectionSlug,
} from "@/features/listening/data/audioCatalogTaxonomy";

function makeDbLesson(overrides: Record<string, any> = {}) {
  return {
    id: overrides.id ?? "listen_a1_001",
    title: overrides.title ?? "Morning Coffee",
    category: overrides.category ?? "Daily Conversations",
    level: overrides.level ?? "A1",
    duration: overrides.duration ?? "02:15",
    accent: overrides.accent ?? "en-US",
    audioUrl: overrides.audioUrl ?? "/audio/listen_a1_001.mp3",
    imageUrl: overrides.imageUrl ?? null,
    orderIndex: overrides.orderIndex ?? 1,
    progresses: overrides.progresses ?? [],
  };
}

describe("GET /api/listening/categories & /api/listening/lessons (Audio DB-first & Paged)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockState.userId = null;
    memoryCache.invalidatePattern("listening_");
  });

  describe("GET /api/listening/categories", () => {
    it("returns Dictation vs Shadowing topic order with DB counts and user completedCount", async () => {
      mockState.userId = "user_real_123";
      mockState.listeningLessonFindMany.mockResolvedValue([
        { id: "l1", title: "Coffee Order", category: "Daily Conversations", progresses: [{ id: "p1" }] },
        { id: "l2", title: "Airport Check-in", category: "Travel", progresses: [] },
        { id: "l3", title: "TOEIC Part 4 Talk", category: "TOEIC Part 4", progresses: [{ id: "p2" }] },
        { id: "l4", title: "Client Meeting", category: "Business", progresses: [] },
        { id: "l5", title: "Cloud DevOps", category: "Software Engineering & Cloud", progresses: [] },
      ]);

      const resDict = await GET_CATEGORIES(
        new NextRequest("http://localhost:3000/api/listening/categories?mode=dictation")
      );
      const jsonDict = await resDict.json();

      expect(resDict.status).toBe(200);
      expect(jsonDict.success).toBe(true);
      expect(jsonDict.totalLessons).toBe(5);
      expect(jsonDict.completedCount).toBe(2);
      expect(jsonDict.topics.map((t: { slug: string }) => t.slug)).toEqual(
        DICTATION_AUDIO_TOPIC_ORDER
      );

      const resShad = await GET_CATEGORIES(
        new NextRequest("http://localhost:3000/api/listening/categories?mode=shadowing")
      );
      const jsonShad = await resShad.json();

      expect(resShad.status).toBe(200);
      expect(jsonShad.topics.map((t: { slug: string }) => t.slug)).toEqual(
        SHADOWING_AUDIO_TOPIC_ORDER
      );
    });

    it("returns HTTP 500 on non-transient DB query errors", async () => {
      mockState.listeningLessonFindMany.mockRejectedValueOnce(
        new Error("Simulated SQL syntax error")
      );

      const res = await GET_CATEGORIES(
        new NextRequest("http://localhost:3000/api/listening/categories?mode=dictation")
      );
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
    });

    it("uses curated audio mock fallback ONLY on transient DB unavailable error", async () => {
      mockState.listeningLessonFindMany.mockRejectedValueOnce(
        new Error("Can't reach database server")
      );

      const res = await GET_CATEGORIES(
        new NextRequest("http://localhost:3000/api/listening/categories?mode=dictation")
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.fallback).toBe(true);
      expect(json.topics).toHaveLength(8);
      const expectedTotal = MOCK_LESSONS_DATA.filter(
        (l) => !isVideoLessonIdentifier(l.id, l)
      ).length;
      expect(json.totalLessons).toBe(expectedTotal);
    });
  });

  describe("GET /api/listening/lessons (paged=1 / topic=...)", () => {
    it("filters topic, level group, search, and sort=title_asc in Prisma and defaults to take 15 + total", async () => {
      mockState.listeningLessonCount.mockResolvedValueOnce(21);
      mockState.listeningLessonFindMany.mockResolvedValueOnce([
        makeDbLesson({ id: "listen_a1_001", title: "Alpha Coffee", level: "A1" }),
      ]);

      const req = new NextRequest(
        "http://localhost:3000/api/listening/lessons?mode=audio&paged=1&topic=daily-life-conversations&tab=shadowing&level=A1-A2&search=coffee&sort=title_asc"
      );
      const res = await GET_LESSONS(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.total).toBe(21);
      expect(json.hasMore).toBe(true);
      expect(json.pagination).toEqual({
        total: 21,
        page: 1,
        limit: 15,
        totalPages: 2,
        hasMore: true,
      });
      expect(json.lessons).toHaveLength(1);

      const findCall = mockState.listeningLessonFindMany.mock.calls[0][0];
      expect(findCall.take).toBe(15);
      expect(findCall.skip).toBe(0);
      expect(findCall.orderBy).toEqual([{ title: "asc" }, { id: "asc" }]);
      expect(findCall.where.AND).toEqual(
        expect.arrayContaining([
          buildAudioTopicPrismaWhere("daily-life-conversations"),
          buildAudioLevelPrismaWhere("A1-A2"),
          {
            OR: [
              { title: { contains: "coffee", mode: "insensitive" } },
              { category: { contains: "coffee", mode: "insensitive" } },
              { level: { contains: "coffee", mode: "insensitive" } },
            ],
          },
        ])
      );
    });

    it("prioritizes curated dialogs before listen_toeic_* for sort=popular and respects limit=300", async () => {
      mockState.listeningLessonCount.mockResolvedValueOnce(19);
      mockState.listeningLessonFindMany.mockResolvedValueOnce([
        makeDbLesson({ id: "listen_toeic_01", title: "TOEIC Drill 1", duration: "01:10", orderIndex: 0 }),
        makeDbLesson({ id: "listen_a1_002", title: "Curated Dialog", duration: "03:00", orderIndex: 5 }),
      ]);

      const req = new NextRequest(
        "http://localhost:3000/api/listening/lessons?mode=audio&paged=1&topic=travel-hospitality&sort=popular&limit=300"
      );
      const res = await GET_LESSONS(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.total).toBe(19);
      expect(json.lessons.map((l: { id: string }) => l.id)).toEqual([
        "listen_a1_002",
        "listen_toeic_01",
      ]);
      expect(mockState.listeningLessonFindMany.mock.calls[0][0].take).toBe(300);
    });

    it("sorts accurately by duration seconds for sort=shortest (M:SS & MM:SS)", async () => {
      mockState.listeningLessonCount.mockResolvedValueOnce(3);
      mockState.listeningLessonFindMany.mockResolvedValueOnce([
        makeDbLesson({ id: "l_long", title: "Long Talk", duration: "03:45" }),
        makeDbLesson({ id: "l_short", title: "Quick Clip", duration: "0:42" }),
        makeDbLesson({ id: "l_mid", title: "Medium Clip", duration: "01:55" }),
      ]);

      const req = new NextRequest(
        "http://localhost:3000/api/listening/lessons?mode=audio&paged=1&topic=toeic-logistics-supply-chain&sort=shortest"
      );
      const res = await GET_LESSONS(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.lessons.map((l: { id: string }) => l.id)).toEqual([
        "l_short",
        "l_mid",
        "l_long",
      ]);
    });

    it("handles topic=completed safely for guest vs authenticated userId and isolates Dictation vs Shadowing", async () => {
      mockState.userId = null;
      const resGuest = await GET_LESSONS(
        new NextRequest("http://localhost:3000/api/listening/lessons?mode=audio&paged=1&topic=completed")
      );
      const jsonGuest = await resGuest.json();

      expect(resGuest.status).toBe(200);
      expect(jsonGuest.total).toBe(0);
      expect(jsonGuest.lessons).toEqual([]);
      expect(mockState.listeningLessonFindMany).not.toHaveBeenCalled();

      mockState.userId = "user_auth_99";
      mockState.listeningLessonFindMany.mockResolvedValueOnce([
        makeDbLesson({
          id: "listen_done_dict",
          progresses: [
            {
              status: "COMPLETED",
              completedSentences: [0, 1],
              inlineAiScores: { __dictationDone: true },
              bookmarkedSentences: [],
            },
          ],
        }),
        makeDbLesson({
          id: "listen_done_shadow_only",
          progresses: [
            {
              status: "COMPLETED",
              completedSentences: [],
              inlineAiScores: { __shadowingDone: true, "0": { overall: 92 } },
              bookmarkedSentences: [],
            },
          ],
        }),
      ]);

      const resAuth = await GET_LESSONS(
        new NextRequest(
          "http://localhost:3000/api/listening/lessons?mode=audio&paged=1&topic=completed&tab=dictation&userId=attacker_id"
        )
      );
      const jsonAuth = await resAuth.json();

      expect(resAuth.status).toBe(200);
      expect(jsonAuth.total).toBe(1);
      expect(jsonAuth.lessons.map((l: { id: string }) => l.id)).toEqual(["listen_done_dict"]);
      expect(jsonAuth.lessons[0].userStatus).toBe("COMPLETED");
      const findCall = mockState.listeningLessonFindMany.mock.calls[0][0];
      expect(findCall.where.AND).toContainEqual({
        progresses: { some: { userId: "user_auth_99" } },
      });
    });

    it("returns HTTP 500 when Prisma throws non-transient error in paged mode (section error isolation)", async () => {
      mockState.listeningLessonCount.mockRejectedValueOnce(
        new Error("Simulated SQL syntax error")
      );

      const res = await GET_LESSONS(
        new NextRequest("http://localhost:3000/api/listening/lessons?mode=audio&paged=1&topic=workplace-hr-leadership")
      );
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
    });

    it("falls back to filtered curated mock lessons ONLY on transient DB unavailable error", async () => {
      mockState.listeningLessonCount.mockRejectedValueOnce(
        new Error("Can't reach database server")
      );
      mockState.listeningLessonFindMany.mockRejectedValueOnce(
        new Error("Can't reach database server")
      );

      const res = await GET_LESSONS(
        new NextRequest("http://localhost:3000/api/listening/lessons?mode=audio&paged=1&topic=daily-life-conversations&limit=15")
      );
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.fallback).toBe(true);
      expect(json.lessons.length).toBeLessThanOrEqual(15);
      expect(json.total).toBeGreaterThanOrEqual(json.lessons.length);
      for (const item of json.lessons) {
        expect(String(item.audioUrl || "")).not.toContain("soundhelix.com");
      }
    });

    it("caches mode-scoped server memoryCache across repeat Dictation/Shadowing requests without leaking progress", async () => {
      mockState.listeningLessonFindMany.mockResolvedValue([
        { id: "c1", title: "Coffee Order", category: "Daily Conversations", progresses: [] },
      ]);
      const catDict1 = await GET_CATEGORIES(
        new NextRequest("http://localhost:3000/api/listening/categories?mode=dictation")
      );
      expect(catDict1.headers.get("X-Cache")).toBe("MISS");
      const catDict2 = await GET_CATEGORIES(
        new NextRequest("http://localhost:3000/api/listening/categories?mode=dictation")
      );
      expect(catDict2.headers.get("X-Cache")).toBe("HIT");

      const catShad = await GET_CATEGORIES(
        new NextRequest("http://localhost:3000/api/listening/categories?mode=shadowing")
      );
      expect(catShad.headers.get("X-Cache")).toBe("MISS");
      const catShadJson = await catShad.json();
      expect(catShadJson.topics.map((t: { slug: string }) => t.slug)).toEqual(
        SHADOWING_AUDIO_TOPIC_ORDER
      );

      mockState.listeningLessonCount.mockResolvedValueOnce(1);
      mockState.listeningLessonFindMany.mockResolvedValueOnce([makeDbLesson({ id: "aud_shared_1" })]);

      const lesDict1 = await GET_LESSONS(
        new NextRequest(
          "http://localhost:3000/api/listening/lessons?mode=audio&paged=1&topic=daily-life-conversations&tab=dictation"
        )
      );
      expect(lesDict1.headers.get("X-Cache")).toBe("MISS");

      const lesDict2 = await GET_LESSONS(
        new NextRequest(
          "http://localhost:3000/api/listening/lessons?mode=audio&paged=1&topic=daily-life-conversations&tab=dictation"
        )
      );
      expect(lesDict2.headers.get("X-Cache")).toBe("HIT");
    });
  });

  describe("Audio Taxonomy Helpers", () => {
    it("categorizes all 195 non-video MOCK_LESSONS_DATA into 8 balanced AudioSectionSlug buckets (>= 19 each)", () => {
      const counts = Object.fromEntries(
        Object.keys(AUDIO_TOPIC_META).map((slug) => [slug, 0])
      ) as Record<AudioSectionSlug, number>;
      const audioOnly = MOCK_LESSONS_DATA.filter((l) => !isVideoLessonIdentifier(l.id, l));
      for (const lesson of audioOnly) {
        expect(String(lesson.audioUrl || "")).not.toContain("soundhelix.com");
        const slug = resolveAudioTopicSlug({
          id: lesson.id,
          category: lesson.category,
          title: lesson.title,
        });
        counts[slug] += 1;
      }

      const sum = Object.values(counts).reduce((a, b) => a + b, 0);
      expect(sum).toBe(audioOnly.length);
      expect(Object.keys(counts)).toHaveLength(8);
      for (const slug of Object.keys(AUDIO_TOPIC_META) as AudioSectionSlug[]) {
        expect(counts[slug]).toBeGreaterThanOrEqual(19);
      }
    });

    it("matches CEFR level groups (A1-A2, B1-B2, C1-C2) and duration formatting consistently", () => {
      expect(matchesAudioLevelFilter("Easy", "A1-A2")).toBe(true);
      expect(matchesAudioLevelFilter("Basic", "A1-A2")).toBe(true);
      expect(matchesAudioLevelFilter("Intermediate", "B1-B2")).toBe(true);
      expect(matchesAudioLevelFilter("B2", "B1-B2")).toBe(true);
      expect(matchesAudioLevelFilter("Hard", "C1-C2")).toBe(true);
      expect(matchesAudioLevelFilter("Advanced", "C1-C2")).toBe(true);
      expect(matchesAudioLevelFilter("A1", "C1-C2")).toBe(false);

      expect(parseDurationToSeconds("0:42")).toBe(42);
      expect(parseDurationToSeconds("03:45")).toBe(225);
    });
  });
});
