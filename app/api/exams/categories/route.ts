import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import {
  EXAM_CATEGORY_META,
  EXAM_CATEGORY_ORDER,
  ExamCategorySummary,
  aggregateExamAttemptStats,
  getDefaultExamCategories,
  isTransientExamDbError,
  mergeDbAndCuratedExamPapers,
} from "@/features/exam-prep/data/examCatalogTaxonomy";
import { buildExamCategoriesCacheKey } from "@/features/exam-prep/utils/examServerCache";

export async function GET(request: Request) {
  const userId = await getAuthenticatedUserId(request).catch(() => null);
  const cacheKey = buildExamCategoriesCacheKey({ userId });

  const cached = memoryCache.get<{
    categories: ExamCategorySummary[];
    totalExams: number;
    attemptedExamsCount: number;
  }>(cacheKey);
  if (cached) {
    return NextResponse.json(
      {
        success: true,
        ...cached,
      },
      { status: 200, headers: { "X-Cache": "HIT" } }
    );
  }

  try {
    const [dbExams, attempts] = await Promise.all([
      prisma.exam.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          description: true,
          duration: true,
          totalQuestions: true,
          difficulty: true,
          isFullTest: true,
          examType: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      userId
        ? prisma.examAttempt.findMany({
            where: { userId, status: "COMPLETED" },
            select: {
              examId: true,
              totalScore: true,
            },
          })
        : Promise.resolve([]),
    ]);

    const attemptStatsByExam = aggregateExamAttemptStats(attempts);

    const merged = mergeDbAndCuratedExamPapers(dbExams, attemptStatsByExam);
    const categories: ExamCategorySummary[] = EXAM_CATEGORY_ORDER.map((slug) => ({
      slug,
      ...EXAM_CATEGORY_META[slug],
      examsCount: merged.filter((item) => item.categorySlug === slug).length,
    }));

    const payload = {
      categories,
      totalExams: merged.length,
      attemptedExamsCount: Object.keys(attemptStatsByExam).length,
    };

    memoryCache.set(cacheKey, payload, 30);

    return NextResponse.json(
      {
        success: true,
        ...payload,
      },
      { status: 200, headers: { "X-Cache": "MISS" } }
    );
  } catch (error: unknown) {
    if (isTransientExamDbError(error)) {
      console.warn("[API exams/categories] DB unavailable, using curated fallback:", error);
      const fallbackCategories = getDefaultExamCategories();
      return NextResponse.json(
        {
          success: true,
          fallback: true,
          categories: fallbackCategories,
          totalExams: fallbackCategories.reduce((s, c) => s + c.examsCount, 0),
          attemptedExamsCount: 0,
        },
        { status: 200 }
      );
    }

    console.error("[API exams/categories] Query error:", error);
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Không thể tải danh mục bài thi."),
      },
      { status: 500 }
    );
  }
}
