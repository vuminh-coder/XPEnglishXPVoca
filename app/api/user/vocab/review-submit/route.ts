import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { invalidateVocabularyServerCaches } from "@/features/vocabulary/utils/vocabServerCache";
import { calculateSM2 } from "@/shared/utils/sm2";
import { ensureVocabularyExists } from "@/infrastructure/database/vocabHelper";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getLocalDateString } from "@/shared/utils/dateUtils";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
    }

    if (await isDistributedRateLimited(`user_vocab_review_${userId}`, 60, 60_000)) {
      return NextResponse.json(
        { error: "Too many review submissions. Please slow down." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const { vocabId, quality } = body || {};

    if (typeof vocabId !== "string" || !vocabId.trim() || vocabId.trim().length > 120) {
      return NextResponse.json(
        { error: "Missing or invalid vocabId" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (quality === undefined || quality === null || quality === "") {
      return NextResponse.json(
        { error: "Missing vocabId or quality rating" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const parsedQuality = typeof quality === "boolean" ? Number.NaN : Number(quality);
    if (!Number.isFinite(parsedQuality)) {
      return NextResponse.json(
        { error: "Invalid quality rating (must be a number between 0 and 5)" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const safeVocabId = vocabId.trim();
    const rating = Math.min(5, Math.max(0, Math.trunc(parsedQuality)));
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
      return NextResponse.json(
        {
          success: true,
          data: {
            userId,
            vocabId: safeVocabId,
            proficiency: fallbackProficiency,
            interval: sm2Result.interval,
            easeFactor: sm2Result.easeFactor,
            repetitions: sm2Result.repetitions,
            lastPracticed: new Date().toISOString(),
            nextReview: nextReviewDate.toISOString(),
            isLocal: true,
          },
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // 2. Check if user profile actually exists in PostgreSQL
    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json(
        {
          success: true,
          data: {
            userId,
            vocabId: safeVocabId,
            proficiency: fallbackProficiency,
            interval: sm2Result.interval,
            easeFactor: sm2Result.easeFactor,
            repetitions: sm2Result.repetitions,
            lastPracticed: new Date().toISOString(),
            nextReview: nextReviewDate.toISOString(),
            isLocal: true,
          },
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // 3. Resolve or auto-seed curated vocabulary in PostgreSQL before recording SM-2 review
    const targetVocab = await ensureVocabularyExists(safeVocabId, {
      word: typeof body.word === "string" ? body.word.trim().slice(0, 120) : undefined,
      phonetic: typeof body.phonetic === "string" ? body.phonetic.trim().slice(0, 80) : undefined,
      definition: typeof body.definition === "string" ? body.definition.trim().slice(0, 500) : undefined,
      definitionVn: typeof body.definitionVn === "string" ? body.definitionVn.trim().slice(0, 500) : undefined,
      pos: typeof body.pos === "string" ? body.pos.trim().slice(0, 40) : undefined,
      themeId: typeof body.themeId === "string" ? body.themeId.trim().slice(0, 80) : undefined,
    });

    if (!targetVocab) {
      // Word is from a client-side mock or offline list (not in DB)
      return NextResponse.json(
        {
          success: true,
          data: {
            userId,
            vocabId: safeVocabId,
            proficiency: fallbackProficiency,
            interval: sm2Result.interval,
            easeFactor: sm2Result.easeFactor,
            repetitions: sm2Result.repetitions,
            lastPracticed: new Date().toISOString(),
            nextReview: nextReviewDate.toISOString(),
            isLocal: true,
          },
        },
        { headers: NO_STORE_HEADERS }
      );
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
        lastPracticed: true,
        nextReview: true,
      },
    });

    const serverNow = new Date();
    const prevInterval = existing?.interval ?? 1;
    const prevEaseFactor = existing?.easeFactor ?? 2.5;
    const prevRepetitions = existing?.repetitions ?? 0;
    const prevProficiency =
      typeof existing?.proficiency === "number" && existing.proficiency > 5
        ? Math.min(5, Math.max(1, Math.round(existing.proficiency / 20)))
        : Math.min(5, Math.max(0, Number(existing?.proficiency) || 0));

    // VR2-01: Prevent same-day (+07:00) positive SM-2 spamming from escalating interval/repetitions/proficiency.
    // Downgrades (quality < 3, e.g. forgotten card) still reset immediately.
    const todayVn = getLocalDateString(serverNow);
    const lastPracticedVn = existing?.lastPracticed
      ? getLocalDateString(new Date(existing.lastPracticed))
      : null;
    const isSameDayPositiveRepeat = Boolean(
      existing &&
        rating >= 3 &&
        lastPracticedVn === todayVn &&
        prevRepetitions >= 1 &&
        prevProficiency >= 1
    );

    const realSm2Result = isSameDayPositiveRepeat
      ? {
          interval: prevInterval,
          easeFactor: prevEaseFactor,
          repetitions: prevRepetitions,
        }
      : calculateSM2(rating, prevInterval, prevEaseFactor, prevRepetitions);

    const realNextReviewDate =
      isSameDayPositiveRepeat && existing?.nextReview
        ? new Date(existing.nextReview)
        : (() => {
            const d = new Date(serverNow);
            d.setDate(d.getDate() + realSm2Result.interval);
            return d;
          })();

    const realNewProficiency = isSameDayPositiveRepeat
      ? prevProficiency
      : computeNextSrsProficiency(existing?.proficiency, rating);

    const updated = await prisma.userVocabulary.upsert({
      where: {
        userId_vocabId: {
          userId: userId,
          vocabId: targetVocab.id,
        },
      },
      update: {
        proficiency: realNewProficiency,
        lastPracticed: serverNow,
        nextReview: realNextReviewDate,
        interval: realSm2Result.interval,
        easeFactor: realSm2Result.easeFactor,
        repetitions: realSm2Result.repetitions,
      },
      create: {
        userId: userId,
        vocabId: targetVocab.id,
        proficiency: realNewProficiency,
        lastPracticed: serverNow,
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
    invalidateVocabularyServerCaches(userId);
    invalidateDashboardCache(userId);

    return NextResponse.json(
      {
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
          ...(isSameDayPositiveRepeat ? { cooldownApplied: true } : {}),
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json(
      { error: errorMsg },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
