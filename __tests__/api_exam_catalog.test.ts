import { beforeEach, describe, expect, it, vi } from "vitest";
import { invalidateExamServerCaches } from "@/features/exam-prep/utils/examServerCache";

const mockFindManyExam = vi.fn();
const mockFindManyAttempt = vi.fn();
const mockGetAuthUserId = vi.fn();
const mockInvalidateDashboard = vi.fn();

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: {
    exam: {
      findMany: (...args: unknown[]) => mockFindManyExam(...args),
    },
    examAttempt: {
      findMany: (...args: unknown[]) => mockFindManyAttempt(...args),
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: (...args: unknown[]) => mockGetAuthUserId(...args),
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: (...args: unknown[]) => mockInvalidateDashboard(...args),
}));

describe("GET /api/exams/categories & /api/exams (DB-first, light payload, cache invalidation)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    invalidateExamServerCaches();
    mockGetAuthUserId.mockResolvedValue(null);
    mockFindManyExam.mockResolvedValue([
      {
        id: "toeic_lr_2026_01",
        title: "ETS TOEIC 2026 Official Test #01 (DB)",
        description: "DB synced exam",
        duration: 120,
        totalQuestions: 200,
        difficulty: 3,
        isFullTest: true,
        examType: { id: "et_1", name: "TOEIC" },
      },
    ]);
    mockFindManyAttempt.mockResolvedValue([]);
  });

  it("returns 3 ordered categories and authenticates attempt counts for logged-in user", async () => {
    mockGetAuthUserId.mockResolvedValue("user_exam_1");
    mockFindManyAttempt.mockResolvedValue([
      { examId: "toeic_lr_2026_01", totalScore: 845 },
    ]);

    const { GET } = await import("@/app/api/exams/categories/route");
    const res = await GET(new Request("http://localhost/api/exams/categories"));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.categories.map((c: { slug: string }) => c.slug)).toEqual([
      "toeic-lr",
      "ielts-academic",
      "speaking-writing",
    ]);
    expect(json.totalExams).toBe(39);
    expect(json.attemptedExamsCount).toBe(1);
    const counts = json.categories.map((c: { examsCount: number }) => c.examsCount);
    expect(counts).toEqual([14, 16, 9]);
  });

  it("filters by category/type/search before slicing limit=8 and strips questions arrays", async () => {
    mockGetAuthUserId.mockResolvedValue("user_exam_2");
    mockFindManyAttempt.mockResolvedValue([
      { examId: "toeic_lr_2026_01", totalScore: 790 },
    ]);

    const { GET } = await import("@/app/api/exams/route");
    const res = await GET(
      new Request("http://localhost/api/exams?category=toeic-lr&limit=8")
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.category).toBe("toeic-lr");
    expect(json.total).toBe(14);
    expect(json.hasMore).toBe(true);
    expect(json.exams).toHaveLength(8);
    expect(json.exams[0].title).toContain("(DB)");
    expect(json.exams[0].isCompleted).toBe(true);
    expect(json.exams[0].bestScore).toBe(790);
    expect("questions" in json.exams[0]).toBe(false);
  });

  it("returns HTTP 500 on non-transient SQL error and falls back only on transient DB outage", async () => {
    const { GET } = await import("@/app/api/exams/route");

    mockFindManyExam.mockRejectedValueOnce(new Error("Simulated SQL syntax error"));
    const errRes = await GET(
      new Request("http://localhost/api/exams?category=ielts-academic&limit=8")
    );
    expect(errRes.status).toBe(500);

    const outage = Object.assign(
      new Error("Can't reach database server at localhost:5432"),
      { code: "P1001" }
    );
    mockFindManyExam.mockRejectedValueOnce(outage);
    const fbRes = await GET(
      new Request("http://localhost/api/exams?category=ielts-academic&limit=8")
    );
    expect(fbRes.status).toBe(200);
    const fbJson = await fbRes.json();
    expect(fbJson.fallback).toBe(true);
    expect(fbJson.total).toBe(16);
    expect(fbJson.exams).toHaveLength(8);
  });
});
