import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import {
  aggregateExamAttemptStats,
  filterExamCatalogCards,
  isTransientExamDbError,
  mergeDbAndCuratedExamPapers,
  normalizeExamCategorySlug,
} from "@/features/exam-prep/data/examCatalogTaxonomy";
import { buildExamPapersCacheKey } from "@/features/exam-prep/utils/examServerCache";

export async function GET(request: Request) {
  const startTime = Date.now();
  const { searchParams } = new URL(request.url);

  const category = normalizeExamCategorySlug(searchParams.get("category"));
  const type = (searchParams.get("type") || "ALL").trim().toUpperCase();
  const skill = (searchParams.get("skill") || "").trim().toUpperCase();
  const difficultyRaw = searchParams.get("difficulty");
  const difficultyParsed = difficultyRaw ? Number.parseInt(difficultyRaw, 10) : null;
  const difficulty =
    difficultyParsed !== null && !Number.isNaN(difficultyParsed) ? difficultyParsed : null;
  const search = (searchParams.get("search") || "").trim();
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(searchParams.get("limit") || "20", 10) || 20)
  );
  const skip = (page - 1) * limit;

  const userId = await getAuthenticatedUserId(request).catch(() => null);
  const cacheKey = buildExamPapersCacheKey({
    category,
    type,
    skill,
    difficulty,
    search,
    page,
    limit,
    userId,
  });

  const cached = memoryCache.get<Record<string, unknown>>(cacheKey);
  if (cached) {
    return NextResponse.json(cached, {
      status: 200,
      headers: {
        "X-Cache": "HIT",
        "X-Response-Time": `${Date.now() - startTime}ms`,
        "X-Total-Count": String(cached.total ?? 0),
      },
    });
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
    const filtered = filterExamCatalogCards(merged, {
      category,
      type,
      skill,
      difficulty,
      search,
    });

    const total = filtered.length;
    const paginated = filtered.slice(skip, skip + limit);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const payload = {
      success: true,
      source: "combined_bank",
      category,
      page,
      limit,
      total,
      totalPages,
      hasMore: skip + paginated.length < total,
      exams: paginated,
    };

    memoryCache.set(cacheKey, payload, 30);

    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "X-Cache": "MISS",
        "X-Response-Time": `${Date.now() - startTime}ms`,
        "X-Total-Count": String(total),
      },
    });
  } catch (error: unknown) {
    if (isTransientExamDbError(error)) {
      console.warn("[API exams] DB unavailable, using curated fallback:", error);
      const mergedFallback = mergeDbAndCuratedExamPapers([], {});
      const filteredFallback = filterExamCatalogCards(mergedFallback, {
        category,
        type,
        skill,
        difficulty,
        search,
      });
      const total = filteredFallback.length;
      const paginated = filteredFallback.slice(skip, skip + limit);
      const totalPages = Math.max(1, Math.ceil(total / limit));
      return NextResponse.json(
        {
          success: true,
          source: "curated_fallback",
          fallback: true,
          category,
          page,
          limit,
          total,
          totalPages,
          hasMore: skip + paginated.length < total,
          exams: paginated,
        },
        { status: 200 }
      );
    }

    console.error("[API exams] Query error:", error);
    return NextResponse.json(
      {
        success: false,
        error: safeApiErrorMessage(error, "Lỗi khi tải danh sách bài thi."),
      },
      { status: 500 }
    );
  }
}
