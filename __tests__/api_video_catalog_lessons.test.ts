import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const mockPrisma = vi.hoisted(() => ({
  videoLessonCount: vi.fn(),
  videoLessonFindMany: vi.fn(),
  listeningLessonCount: vi.fn(),
  listeningLessonFindMany: vi.fn(),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: {
    videoLesson: {
      count: mockPrisma.videoLessonCount,
      findMany: mockPrisma.videoLessonFindMany,
    },
    listeningLesson: {
      count: mockPrisma.listeningLessonCount,
      findMany: mockPrisma.listeningLessonFindMany,
    },
  },
  safeApiErrorMessage: (_err: unknown, fallback: string) => fallback,
}));

import { GET } from "@/app/api/video-catalog/lessons/route";

describe("GET /api/video-catalog/lessons — DB filtering, take 15 & total", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("filters by category, tab, level, search, sort directly in Prisma where/orderBy and takes 15 by default", async () => {
    mockPrisma.videoLessonCount.mockResolvedValueOnce(16);
    mockPrisma.videoLessonFindMany.mockResolvedValueOnce([
      {
        id: "vid_1",
        slug: "clip-1",
        title: "Clip 1",
        description: "Desc",
        sourceType: "YOUTUBE",
        externalId: "abc123def45",
        thumbnailUrl: "https://i.ytimg.com/vi/abc123def45/mqdefault.jpg",
        durationSeconds: 90,
        durationFormatted: "01:30",
        cefrLevel: "B2",
        supportedTypes: "SHADOWING",
        accent: "en-US",
        wpmSpeed: 130,
        viewCount: 500,
        studyCount: 10,
        isCommunityCurated: false,
        category: { id: "cat_cinema_shorts", slug: "cinema-shorts", name: "Điện ảnh & Sitcom", orderIndex: 4 },
        playlist: null,
        _count: { segments: 12 },
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    ]);

    const req = new NextRequest(
      "http://localhost:3000/api/video-catalog/lessons?category=cinema-shorts&tab=shadowing&level=B2&search=clip&sort=shortest"
    );
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.total).toBe(16);
    expect(json.hasMore).toBe(true);
    expect(json.pagination.total).toBe(16);
    expect(json.pagination.limit).toBe(15);
    expect(json.pagination.hasMore).toBe(true);
    expect(json.lessons).toHaveLength(1);

    const findCall = mockPrisma.videoLessonFindMany.mock.calls[0][0];
    expect(findCall.take).toBe(15);
    expect(findCall.skip).toBe(0);
    expect(findCall.orderBy).toEqual([{ durationSeconds: "asc" }, { id: "asc" }]);
    expect(findCall.where).toEqual({
      AND: [
        { OR: [{ categoryId: "cinema-shorts" }, { category: { slug: "cinema-shorts" } }] },
        { supportedTypes: { in: ["SHADOWING", "BOTH"] } },
        { cefrLevel: "B2" },
        {
          OR: [
            { title: { contains: "clip", mode: "insensitive" } },
            { description: { contains: "clip", mode: "insensitive" } },
            { category: { name: { contains: "clip", mode: "insensitive" } } },
          ],
        },
      ],
    });
  });

  it("returns HTTP 500 when Prisma throws a non-transient query error (section error isolation)", async () => {
    mockPrisma.videoLessonCount.mockRejectedValueOnce(new Error("Simulated SQL syntax error"));
    mockPrisma.videoLessonFindMany.mockRejectedValueOnce(new Error("Simulated SQL syntax error"));

    const req = new NextRequest(
      "http://localhost:3000/api/video-catalog/lessons?category=bbc-6-minute&tab=dictation"
    );
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(500);
    expect(json.success).toBe(false);
    expect(typeof json.error).toBe("string");
  });

  it("supports limit=300 for full '?category=<slug>' View All page", async () => {
    mockPrisma.videoLessonCount.mockResolvedValueOnce(16);
    mockPrisma.videoLessonFindMany.mockResolvedValueOnce([]);

    const req = new NextRequest(
      "http://localhost:3000/api/video-catalog/lessons?category=cinema-shorts&tab=shadowing&limit=300"
    );
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.total).toBe(16);
    expect(mockPrisma.videoLessonFindMany.mock.calls[0][0].take).toBe(300);
  });

  it("supports horizontal page=2&limit=15 pagination and returns hasMore=false on tail page", async () => {
    mockPrisma.videoLessonCount.mockResolvedValueOnce(16);
    mockPrisma.videoLessonFindMany.mockResolvedValueOnce([]);

    const req = new NextRequest(
      "http://localhost:3000/api/video-catalog/lessons?category=cinema-shorts&tab=shadowing&page=2&limit=15"
    );
    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.hasMore).toBe(false);
    expect(mockPrisma.videoLessonFindMany.mock.calls[0][0].take).toBe(15);
    expect(mockPrisma.videoLessonFindMany.mock.calls[0][0].skip).toBe(15);
  });
});
