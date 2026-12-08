import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { ensureVocabularyExists } from "@/infrastructure/database/vocabHelper";
import { isRateLimited } from "@/infrastructure/security/rateLimit";

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const favoriteParam = searchParams.get("favorite");
    const dueParam = searchParams.get("due");
    const limit = Math.min(1000, Math.max(1, parseInt(searchParams.get("limit") || "500", 10) || 500));
    const offset = Math.max(0, parseInt(searchParams.get("offset") || "0", 10) || 0);

    const cacheKey = `user_vocab:${userId}:${favoriteParam || "all"}:${dueParam || "all"}:${limit}:${offset}`;
    const cached = memoryCache.get<any[]>(cacheKey);
    if (cached) {
      return NextResponse.json(
        { success: true, data: cached },
        {
          headers: {
            "Cache-Control": "private, s-maxage=30, stale-while-revalidate=60",
            "X-Cache": "HIT",
          },
        }
      );
    }

    // Leverage composite indexes: @@index([userId, isFavorite]), @@index([userId, nextReview]), @@index([userId, lastPracticed(sort: Desc)])
    const whereClause: any = { userId };
    if (favoriteParam === "true") {
      whereClause.isFavorite = true;
    }
    if (dueParam === "true") {
      whereClause.nextReview = { lte: new Date() };
    }

    const vocabList = await prisma.userVocabulary.findMany({
      where: whereClause,
      orderBy: { lastPracticed: "desc" },
      select: {
        userId: true,
        vocabId: true,
        proficiency: true,
        isFavorite: true,
        lastPracticed: true,
        nextReview: true,
        vocabulary: {
          select: {
            word: true,
            phonetic: true,
            definition: true,
            definitionVn: true,
            pos: true,
            difficulty: true,
            frequency: true,
            themeId: true,
            examples: true,
            synonyms: true,
            antonyms: true,
          },
        },
      },
      take: limit,
      ...(offset > 0 ? { skip: offset } : {}),
    });

    // Convert BigInt id to String/Number for JSON serialization and normalize legacy >5 proficiency
    const serializedData = vocabList
      .filter(v => v.vocabulary !== null)
      .map(v => ({
        userId: v.userId,
        vocabId: v.vocabId,
        proficiency:
          v.proficiency > 5
            ? Math.min(5, Math.max(1, Math.round(v.proficiency / 20)))
            : Math.max(0, v.proficiency),
        isFavorite: v.isFavorite,
        lastPracticed: v.lastPracticed ? v.lastPracticed.toISOString() : null,
        nextReview: v.nextReview ? v.nextReview.toISOString() : null,
        // Embedded vocabulary fields
        word: v.vocabulary.word,
        phonetic: v.vocabulary.phonetic,
        definition: v.vocabulary.definition,
        definitionVn: v.vocabulary.definitionVn,
        pos: v.vocabulary.pos,
        difficulty: v.vocabulary.difficulty,
        frequency: v.vocabulary.frequency,
        themeId: v.vocabulary.themeId,
        examples: v.vocabulary.examples,
        synonyms: v.vocabulary.synonyms,
        antonyms: v.vocabulary.antonyms,
      }));

    memoryCache.set(cacheKey, serializedData, 30);

    return NextResponse.json(
      { success: true, data: serializedData },
      {
        headers: {
          "Cache-Control": "private, s-maxage=30, stale-while-revalidate=60",
          "X-Cache": "MISS",
        },
      }
    );
  } catch (error: unknown) {
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json({ error: errorMsg }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (isRateLimited(`user_vocab_post_${userId}`, 15, 30_000)) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { vocabId, proficiency, isFavorite, lastPracticed, nextReview } = body;

    if (typeof vocabId !== "string" || !vocabId.trim() || vocabId.trim().length > 120) {
      return NextResponse.json({ error: "Invalid or missing vocabId" }, { status: 400 });
    }

    const parseOptionalIsoDate = (rawVal: unknown): Date | null | "invalid" => {
      if (rawVal === undefined || rawVal === null || rawVal === "") return null;
      if (typeof rawVal !== "string" && typeof rawVal !== "number") return "invalid";
      const parsed = new Date(rawVal);
      return Number.isNaN(parsed.getTime()) ? "invalid" : parsed;
    };

    const parsedLastPracticed = parseOptionalIsoDate(lastPracticed);
    if (parsedLastPracticed === "invalid") {
      return NextResponse.json({ error: "Invalid lastPracticed date format" }, { status: 400 });
    }
    const parsedNextReview = parseOptionalIsoDate(nextReview);
    if (parsedNextReview === "invalid") {
      return NextResponse.json({ error: "Invalid nextReview date format" }, { status: 400 });
    }

    const safeVocabId = vocabId.trim();

    const isLocalUser =
      userId === "guest_user" ||
      userId === "local_user" ||
      userId.startsWith("local_user");

    const clampedProficiency =
      proficiency !== undefined
        ? Math.min(5, Math.max(0, Math.round(Number(proficiency) || 0)))
        : undefined;

    if (isLocalUser) {
      return NextResponse.json({
        success: true,
        data: {
          userId,
          vocabId: safeVocabId,
          proficiency: clampedProficiency ?? 0,
          isFavorite: Boolean(isFavorite),
          lastPracticed: parsedLastPracticed ? parsedLastPracticed.toISOString() : new Date().toISOString(),
          nextReview: parsedNextReview ? parsedNextReview.toISOString() : null,
          isLocal: true,
        },
      });
    }

    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({
        success: true,
        data: {
          userId,
          vocabId: safeVocabId,
          proficiency: proficiency ?? 0,
          isFavorite: Boolean(isFavorite),
          lastPracticed: parsedLastPracticed ? parsedLastPracticed.toISOString() : new Date().toISOString(),
          nextReview: parsedNextReview ? parsedNextReview.toISOString() : null,
          isLocal: true,
        },
      });
    }

    const targetVocab = await ensureVocabularyExists(safeVocabId, {
      word: typeof body.word === "string" ? body.word.trim().slice(0, 120) : undefined,
      phonetic: typeof body.phonetic === "string" ? body.phonetic.trim().slice(0, 80) : undefined,
      definition: typeof body.definition === "string" ? body.definition.trim().slice(0, 500) : undefined,
      definitionVn: typeof body.definitionVn === "string" ? body.definitionVn.trim().slice(0, 500) : undefined,
      pos: typeof body.pos === "string" ? body.pos.trim().slice(0, 40) : undefined,
      themeId: typeof body.themeId === "string" ? body.themeId.trim().slice(0, 80) : undefined,
      examples: Array.isArray(body.examples)
        ? body.examples.slice(0, 5).map((e: unknown) => String(e).slice(0, 300))
        : undefined,
      synonyms: Array.isArray(body.synonyms)
        ? body.synonyms.slice(0, 6).map((s: unknown) => String(s).slice(0, 60))
        : undefined,
      antonyms: Array.isArray(body.antonyms)
        ? body.antonyms.slice(0, 6).map((a: unknown) => String(a).slice(0, 60))
        : undefined,
    });

    if (!targetVocab) {
      return NextResponse.json({
        success: true,
        data: {
          userId,
          vocabId: safeVocabId,
          proficiency: proficiency ?? 0,
          isFavorite: Boolean(isFavorite),
          lastPracticed: parsedLastPracticed ? parsedLastPracticed.toISOString() : new Date().toISOString(),
          nextReview: parsedNextReview ? parsedNextReview.toISOString() : null,
          isLocal: true,
        },
      });
    }

    const upsertedVocab = await prisma.userVocabulary.upsert({
      where: {
        userId_vocabId: {
          userId: userId,
          vocabId: targetVocab.id,
        },
      },
      update: {
        proficiency: clampedProficiency,
        isFavorite: isFavorite !== undefined ? isFavorite : undefined,
        lastPracticed: parsedLastPracticed ?? undefined,
        nextReview: parsedNextReview ?? undefined,
      },
      create: {
        userId: userId,
        vocabId: targetVocab.id,
        proficiency: clampedProficiency ?? 0,
        isFavorite: isFavorite !== undefined ? isFavorite : false,
        lastPracticed: parsedLastPracticed,
        nextReview: parsedNextReview,
      },
      select: {
        userId: true,
        vocabId: true,
        proficiency: true,
        isFavorite: true,
        lastPracticed: true,
        nextReview: true,
      },
    });

    const serializedData = {
      userId: upsertedVocab.userId,
      vocabId: upsertedVocab.vocabId,
      proficiency: upsertedVocab.proficiency,
      isFavorite: upsertedVocab.isFavorite,
      lastPracticed: upsertedVocab.lastPracticed ? upsertedVocab.lastPracticed.toISOString() : null,
      nextReview: upsertedVocab.nextReview ? upsertedVocab.nextReview.toISOString() : null,
    };

    memoryCache.invalidatePattern(`user_vocab:${userId}`);
    invalidateDashboardCache(userId);

    return NextResponse.json({ success: true, data: serializedData });
  } catch (error: unknown) {
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json({ error: errorMsg }, { status });
  }
}
