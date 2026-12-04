import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { calculateSM2 } from "@/shared/utils/sm2";
import { ensureVocabularyExists } from "@/infrastructure/database/vocabHelper";

function computeNextSrsProficiency(rawCurrent: number | undefined | null, rating: number): number {
  const current =
    typeof rawCurrent === "number" && rawCurrent > 5
      ? Math.min(5, Math.max(1, Math.round(rawCurrent / 20)))
      : Math.min(5, Math.max(0, Number(rawCurrent) || 0));

  if (rating >= 3) {
    return Math.min(5, current + 1);
  }
  return Math.max(0, current - 1);
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { vocabId, quality } = body;

    if (!vocabId || quality === undefined) {
      return NextResponse.json(
        { error: "Missing vocabId or quality rating" },
        { status: 400 }
      );
    }

    const rating = Math.min(5, Math.max(0, parseInt(quality) || 3));
    const sm2Result = calculateSM2(rating, 1, 2.5, 0);
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + sm2Result.interval);
    const fallbackProficiency = computeNextSrsProficiency(1, rating);

    // 1. Handle local or guest users without database foreign key violation
    const isLocalUser =
      userId === "guest_user" ||
      userId === "local_user" ||
      userId.startsWith("local_user");

    if (isLocalUser) {
      return NextResponse.json({
        success: true,
        data: {
          userId,
          vocabId,
          proficiency: fallbackProficiency,
          interval: sm2Result.interval,
          easeFactor: sm2Result.easeFactor,
          repetitions: sm2Result.repetitions,
          lastPracticed: new Date().toISOString(),
          nextReview: nextReviewDate.toISOString(),
          isLocal: true,
        },
      });
    }

    // 2. Check if user profile actually exists in PostgreSQL
    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({
        success: true,
        data: {
          userId,
          vocabId,
          proficiency: fallbackProficiency,
          interval: sm2Result.interval,
          easeFactor: sm2Result.easeFactor,
          repetitions: sm2Result.repetitions,
          lastPracticed: new Date().toISOString(),
          nextReview: nextReviewDate.toISOString(),
          isLocal: true,
        },
      });
    }

    // 3. Resolve or auto-seed curated vocabulary in PostgreSQL before recording SM-2 review
    const targetVocab = await ensureVocabularyExists(vocabId, {
      word: body.word,
      phonetic: body.phonetic,
      definition: body.definition,
      definitionVn: body.definitionVn,
      pos: body.pos,
      themeId: body.themeId,
    });

    if (!targetVocab) {
      // Word is from a client-side mock or offline list (not in DB)
      return NextResponse.json({
        success: true,
        data: {
          userId,
          vocabId,
          proficiency: fallbackProficiency,
          interval: sm2Result.interval,
          easeFactor: sm2Result.easeFactor,
          repetitions: sm2Result.repetitions,
          lastPracticed: new Date().toISOString(),
          nextReview: nextReviewDate.toISOString(),
          isLocal: true,
        },
      });
    }

    // 4. Fetch existing repetition info for real vocab
    const existing = await prisma.userVocabulary.findUnique({
      where: {
        userId_vocabId: {
          userId: userId,
          vocabId: targetVocab.id,
        },
      },
      select: {
        interval: true,
        easeFactor: true,
        repetitions: true,
        proficiency: true,
      },
    });

    const prevInterval = existing?.interval ?? 1;
    const prevEaseFactor = existing?.easeFactor ?? 2.5;
    const prevRepetitions = existing?.repetitions ?? 0;

    const realSm2Result = calculateSM2(
      rating,
      prevInterval,
      prevEaseFactor,
      prevRepetitions
    );

    const realNextReviewDate = new Date();
    realNextReviewDate.setDate(realNextReviewDate.getDate() + realSm2Result.interval);

    const realNewProficiency = computeNextSrsProficiency(existing?.proficiency, rating);

    const updated = await prisma.userVocabulary.upsert({
      where: {
        userId_vocabId: {
          userId: userId,
          vocabId: targetVocab.id,
        },
      },
      update: {
        proficiency: realNewProficiency,
        lastPracticed: new Date(),
        nextReview: realNextReviewDate,
        interval: realSm2Result.interval,
        easeFactor: realSm2Result.easeFactor,
        repetitions: realSm2Result.repetitions,
      },
      create: {
        userId: userId,
        vocabId: targetVocab.id,
        proficiency: realNewProficiency,
        lastPracticed: new Date(),
        nextReview: realNextReviewDate,
        interval: realSm2Result.interval,
        easeFactor: realSm2Result.easeFactor,
        repetitions: realSm2Result.repetitions,
        isFavorite: false,
      },
      select: {
        userId: true,
        vocabId: true,
        proficiency: true,
        interval: true,
        easeFactor: true,
        repetitions: true,
        lastPracticed: true,
        nextReview: true,
      },
    });

    memoryCache.invalidatePattern(`user_vocab:${userId}`);
    invalidateDashboardCache(userId);

    return NextResponse.json({
      success: true,
      data: {
        userId: updated.userId,
        vocabId: updated.vocabId,
        proficiency: updated.proficiency,
        interval: updated.interval,
        easeFactor: updated.easeFactor,
        repetitions: updated.repetitions,
        lastPracticed: updated.lastPracticed ? updated.lastPracticed.toISOString() : null,
        nextReview: updated.nextReview ? updated.nextReview.toISOString() : null,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể cập nhật tiến độ ôn tập SRS.") },
      { status: 500 }
    );
  }
}
