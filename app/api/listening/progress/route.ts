import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { EXTENDED_SHADOWING_LESSONS } from "@/features/shadowing/data/extendedShadowingData";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import { isAuthenticatedUserId, resolveCanonicalLessonId } from "@/features/listening/utils/lessonIdHelper";

export async function POST(request: Request) {
  try {
    // Progress changes XP and personal records; the request body must not choose
    // which account is written to.
    const userId = await getAuthenticatedUserId(request);
    if (!userId || !isAuthenticatedUserId(userId)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON payload" }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: "Invalid progress payload" }, { status: 400 });
    }

    const {
      lessonId: rawLessonId,
      xpEarned = 0,
      skill = "dictation",
    } = body;

    const lessonId = typeof rawLessonId === "string" ? rawLessonId.trim() : "";
    if (!lessonId) {
      return NextResponse.json(
        { success: false, error: "Thiếu userId hoặc lessonId" },
        { status: 400 }
      );
    }

    const safeSkill =
      typeof skill === "string" && skill.trim() ? skill.trim().slice(0, 50) : "dictation";

    if (
      (body.status !== undefined &&
        (typeof body.status !== "string" ||
          !["NOT_STARTED", "IN_PROGRESS", "COMPLETED"].includes(body.status))) ||
      (body.completedSentences !== undefined && !Array.isArray(body.completedSentences)) ||
      (body.bookmarkedSentences !== undefined && !Array.isArray(body.bookmarkedSentences)) ||
      (body.inlineAiScores !== undefined &&
        (typeof body.inlineAiScores !== "object" ||
          body.inlineAiScores === null ||
          Array.isArray(body.inlineAiScores))) ||
      (body.timeSpent !== undefined &&
        ((typeof body.timeSpent !== "number" &&
          (typeof body.timeSpent !== "string" || body.timeSpent.trim() === "")) ||
          !Number.isFinite(Number(body.timeSpent))))
    ) {
      return NextResponse.json({ success: false, error: "Invalid progress payload" }, { status: 400 });
    }

    const todayStr = getLocalDateString(new Date());
    const hasTimeSpent = body.timeSpent !== undefined;
    const safeTimeSpent = hasTimeSpent
      ? Math.min(14_400, Math.max(0, Number(body.timeSpent) || 0))
      : 0;
    const safeXpEarned = Math.min(100, Math.max(0, Math.floor(Number(xpEarned) || 0)));

    const result = await prisma.$transaction(async (tx) => {
        // 0. Ensure foreign key constraint is satisfied: Self-heal if lesson is a video lesson or known mock/shadowing lesson
        const canonicalInputId = resolveCanonicalLessonId(lessonId);
        let targetLessonId = canonicalInputId || lessonId;
        let existingLesson = await tx.listeningLesson.findUnique({
          where: { id: lessonId },
          select: { id: true },
        });
        if (!existingLesson && canonicalInputId && canonicalInputId !== lessonId) {
          existingLesson = await tx.listeningLesson.findUnique({
            where: { id: canonicalInputId },
            select: { id: true },
          });
        }

        if (existingLesson) {
          targetLessonId = existingLesson.id;
        } else {
          // Check if it's a VideoLesson in DB (match by id, slug, or externalId)
          const videoLesson = await tx.videoLesson.findFirst({
            where: {
              OR: [
                { id: lessonId },
                { slug: lessonId },
                { externalId: lessonId },
                ...(canonicalInputId && canonicalInputId !== lessonId
                  ? [{ id: canonicalInputId }, { slug: canonicalInputId }]
                  : []),
              ],
            },
            include: { category: true, segments: { orderBy: { orderIndex: "asc" } } },
          });

          if (videoLesson) {
            targetLessonId = videoLesson.id;
            const existingVideoInListening = await tx.listeningLesson.findUnique({
              where: { id: videoLesson.id },
              select: { id: true },
            });

            if (!existingVideoInListening) {
              await tx.listeningLesson.create({
                data: {
                  id: videoLesson.id,
                  title: videoLesson.title,
                  category: videoLesson.category?.name || "Video Catalog",
                  level: videoLesson.cefrLevel || "Intermediate",
                  duration: videoLesson.durationFormatted || "05:00",
                  accent: videoLesson.accent || "en-US",
                  audioUrl: videoLesson.externalId ? `https://www.youtube.com/watch?v=${videoLesson.externalId}` : "",
                  imageUrl: videoLesson.thumbnailUrl || "",
                  transcript: videoLesson.segments.map((seg, idx) => ({
                    id: seg.id || `seg_${idx + 1}`,
                    startTime: seg.startTime,
                    endTime: seg.endTime,
                    text: seg.text,
                    ipaUs: seg.ipaUs || "",
                    ipaUk: seg.ipaUk || "",
                    translationVi: seg.translationVi,
                    explanationVi: seg.explanationAi || "",
                    properNouns: seg.properNouns || [],
                    keywords: seg.keywords || [],
                  })),
                  vocabList: [],
                  grammarNotes: [],
                  orderIndex: 9999,
                },
              });
            }
          } else {
            const known =
              MOCK_LESSONS_DATA.find((l) => l.id === lessonId || l.id === canonicalInputId) ||
              (EXTENDED_SHADOWING_LESSONS as any[]).find(
                (l) => l.id === lessonId || l.id === canonicalInputId
              );

            const mockVideo = MOCK_VIDEO_LESSONS.find(
              (v) =>
                v.id === lessonId ||
                v.slug === lessonId ||
                v.externalId === lessonId ||
                (canonicalInputId && (v.id === canonicalInputId || v.slug === canonicalInputId))
            );

            if (known) {
              targetLessonId = known.id;
              const existingKnownInListening = await tx.listeningLesson.findUnique({
                where: { id: known.id },
                select: { id: true },
              });
              if (!existingKnownInListening) {
                await tx.listeningLesson.create({
                  data: {
                    id: known.id,
                    title: known.title,
                    category: (known as any).category || "General",
                    level: known.level || "Intermediate",
                    duration: known.duration || "03:00",
                    accent: (known as any).accent || "en-US",
                    audioUrl: (known as any).audioUrl || (known as any).audio_url || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                    imageUrl: (known as any).imageUrl || "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800",
                    transcript: (known as any).transcript || [],
                    vocabList: (known as any).vocabList || (known as any).vocabularyList || [],
                    grammarNotes: (known as any).grammarNotes || [],
                    orderIndex: 9999,
                  },
                });
              }
            } else if (mockVideo) {
              targetLessonId = mockVideo.id;
              const existingMockInListening = await tx.listeningLesson.findUnique({
                where: { id: mockVideo.id },
                select: { id: true },
              });
              if (!existingMockInListening) {
                await tx.listeningLesson.create({
                  data: {
                    id: mockVideo.id,
                    title: mockVideo.title,
                    category: mockVideo.categoryName || "Video Catalog",
                    level: mockVideo.cefrLevel || "Intermediate",
                    duration: mockVideo.durationFormatted || "05:00",
                    accent: mockVideo.accent || "en-US",
                    audioUrl: `https://www.youtube.com/watch?v=${mockVideo.externalId}`,
                    imageUrl: mockVideo.thumbnailUrl || "",
                    transcript: mockVideo.segments.map((seg, idx) => ({
                      id: `seg_${idx + 1}`,
                      startTime: seg.startTime,
                      endTime: seg.endTime,
                      text: seg.text,
                      ipaUs: seg.ipaUs || "",
                      ipaUk: "",
                      translationVi: seg.translationVi,
                      explanationVi: seg.explanationAi || "",
                      properNouns: seg.properNouns || [],
                      keywords: seg.keywords || [],
                    })),
                    vocabList: [],
                    grammarNotes: [],
                    orderIndex: 9999,
                  },
                });
              }
            }
          }
        }

        // Fetch previous progress to calculate session delta and preserve dual-mode sentence progress
        const prevProgress = await tx.listeningProgress.findFirst({
          where: {
            userId,
            OR: [
              { lessonId: targetLessonId },
              ...(targetLessonId !== lessonId ? [{ lessonId }] : []),
            ],
          },
          select: {
            timeSpent: true,
            completedSentences: true,
            inlineAiScores: true,
          },
        });

        const prevTime = prevProgress?.timeSpent || 0;
        const updatedTime = hasTimeSpent ? Math.max(prevTime, safeTimeSpent) : prevTime;
        const deltaSeconds = hasTimeSpent ? Math.max(0, updatedTime - prevTime) : 0;
        const dynamicAddedMinutes = Math.floor(deltaSeconds / 60);

        const prevScoresObj =
          prevProgress?.inlineAiScores &&
          typeof prevProgress.inlineAiScores === "object" &&
          !Array.isArray(prevProgress.inlineAiScores)
            ? { ...(prevProgress.inlineAiScores as Record<string, any>) }
            : {};

        const isShadowingSkill = safeSkill.toLowerCase().includes("shadow");

        if (
          body.inlineAiScores !== undefined &&
          typeof body.inlineAiScores === "object" &&
          body.inlineAiScores !== null &&
          !Array.isArray(body.inlineAiScores)
        ) {
          for (const [scoreKey, scoreVal] of Object.entries(body.inlineAiScores)) {
            if (scoreKey.startsWith("__")) continue;
            prevScoresObj[scoreKey] = scoreVal;
          }
        }

        let nextCompletedUnion: any[] | undefined = undefined;
        if (body.completedSentences !== undefined) {
          const incomingArr = Array.isArray(body.completedSentences) ? body.completedSentences : [];
          if (isShadowingSkill) {
            prevScoresObj.__shadowingDone = incomingArr;
          } else {
            prevScoresObj.__dictationDone = incomingArr;
          }
          const dictArr = Array.isArray(prevScoresObj.__dictationDone)
            ? prevScoresObj.__dictationDone
            : !isShadowingSkill
              ? incomingArr
              : Array.isArray(prevProgress?.completedSentences)
                ? (prevProgress.completedSentences as any[])
                : [];
          const shadArr = Array.isArray(prevScoresObj.__shadowingDone)
            ? prevScoresObj.__shadowingDone
            : isShadowingSkill
              ? incomingArr
              : [];
          nextCompletedUnion = Array.from(new Set([...dictArr, ...shadArr]));
        }

        const hasScoresMutation =
          body.inlineAiScores !== undefined || body.completedSentences !== undefined;

        const updateData: Prisma.ListeningProgressUpdateInput = {
          lastPracticedAt: new Date(),
        };
        if (body.status !== undefined) updateData.status = body.status;
        if (nextCompletedUnion !== undefined) {
          updateData.completedSentences = nextCompletedUnion as Prisma.InputJsonValue;
        }
        if (body.bookmarkedSentences !== undefined) {
          updateData.bookmarkedSentences = body.bookmarkedSentences as Prisma.InputJsonValue;
        }
        if (hasScoresMutation) {
          updateData.inlineAiScores = prevScoresObj as Prisma.InputJsonValue;
        }
        if (hasTimeSpent) {
          updateData.timeSpent = updatedTime;
        }

        // 1. Upsert ListeningProgress
        const progress = await tx.listeningProgress.upsert({
          where: {
            userId_lessonId: { userId, lessonId: targetLessonId },
          },
          update: updateData,
          create: {
            userId,
            lessonId: targetLessonId,
            status: body.status ?? "IN_PROGRESS",
            completedSentences: (nextCompletedUnion ?? body.completedSentences ?? []) as Prisma.InputJsonValue,
            bookmarkedSentences: (body.bookmarkedSentences ?? []) as Prisma.InputJsonValue,
            inlineAiScores: (hasScoresMutation ? prevScoresObj : body.inlineAiScores ?? {}) as Prisma.InputJsonValue,
            timeSpent: hasTimeSpent ? updatedTime : 0,
          },
        });

        // Increment videoLesson studyCount if this is a video lesson
        if (body.status === "COMPLETED") {
          try {
            await tx.videoLesson.updateMany({
              where: {
                OR: [
                  { id: targetLessonId },
                  { id: lessonId },
                ],
              },
              data: { studyCount: { increment: 1 } },
            });
          } catch {}
        }

        // 2. Award XP and update profile metrics for real authenticated users
        if (isAuthenticatedUserId(userId)) {
          // Update Profile
          if (safeXpEarned > 0 || dynamicAddedMinutes > 0) {
            await tx.profile.update({
              where: { id: userId },
              data: {
                ...(safeXpEarned > 0 ? { totalXp: { increment: safeXpEarned } } : {}),
                ...(dynamicAddedMinutes > 0 ? { minutesStudied: { increment: dynamicAddedMinutes } } : {}),
                updatedAt: new Date(),
              },
            });
          }

          // Upsert DailySkillPractice for "dictation" or "shadowing"
          if (dynamicAddedMinutes > 0 || safeXpEarned > 0) {
            await tx.dailySkillPractice.upsert({
              where: {
                userId_skill_date: {
                  userId,
                  skill: safeSkill,
                  date: todayStr,
                },
              },
              update: {
                ...(dynamicAddedMinutes > 0 ? { minutes: { increment: dynamicAddedMinutes } } : {}),
                ...(safeXpEarned > 0 ? { xpEarned: { increment: safeXpEarned } } : {}),
                updatedAt: new Date(),
              },
              create: {
                userId,
                skill: safeSkill,
                date: todayStr,
                minutes: Math.max(1, dynamicAddedMinutes),
                xpEarned: safeXpEarned,
              },
            });
          }
        }

        return { ...progress, targetLessonId };
    });

    if (isAuthenticatedUserId(userId)) {
      invalidateDashboardCache(userId);
    }

    // Invalidate detail cache for both input lessonId and canonical targetLessonId
    const resolvedId = String((result as any)?.targetLessonId || lessonId);
    const escapedLessonId = lessonId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const escapedResolvedId = resolvedId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    memoryCache.delete(`listening_lesson_detail:${lessonId}:${userId}`);
    memoryCache.delete(`listening_lesson_detail:${resolvedId}:${userId}`);
    memoryCache.invalidatePattern(new RegExp(`listening_lesson_detail:${escapedLessonId}`));
    memoryCache.invalidatePattern(new RegExp(`listening_lesson_detail:${escapedResolvedId}`));
    memoryCache.invalidatePattern(/listening_lessons/);

    return NextResponse.json({
      success: true,
      data: result,
      message: "Tiến độ bài nghe đã được lưu vào CSDL thành công.",
    });
  } catch (error) {
    const prismaErr = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: prismaErr.error },
      { status: prismaErr.status }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || !isAuthenticatedUserId(userId)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    let bodyLessonId: string | null = null;

    try {
      const body = await request.json();
      if (body && typeof body.lessonId === "string") {
        bodyLessonId = body.lessonId;
      }
    } catch {
      // Body may be empty if passing query parameters
    }

    const { searchParams } = new URL(request.url);
    const queryLessonId = searchParams.get("lessonId");

    const lessonId = (bodyLessonId || queryLessonId || "").trim();

    if (!lessonId) {
      return NextResponse.json(
        { success: false, error: "Thiếu userId hoặc lessonId" },
        { status: 400 }
      );
    }

    const canonicalId = resolveCanonicalLessonId(lessonId);
    let targetLessonId = canonicalId || lessonId;

    const existing = await prisma.listeningLesson.findFirst({
      where: {
        OR: [
          { id: lessonId },
          ...(canonicalId && canonicalId !== lessonId ? [{ id: canonicalId }] : []),
        ],
      },
      select: { id: true },
    });
    if (existing) {
      targetLessonId = existing.id;
    } else {
      const video = await prisma.videoLesson.findFirst({
        where: {
          OR: [{ id: lessonId }, { slug: lessonId }, { externalId: lessonId }],
        },
        select: { id: true },
      });
      if (video) targetLessonId = video.id;
    }

    const lessonIdsToDelete = Array.from(
      new Set([lessonId, targetLessonId, ...(canonicalId ? [canonicalId] : [])].filter(Boolean))
    );

    const deleteResult = await prisma.listeningProgress.deleteMany({
      where: {
        userId,
        lessonId: { in: lessonIdsToDelete },
      },
    });

    for (const idToClear of lessonIdsToDelete) {
      memoryCache.delete(`listening_lesson_detail:${idToClear}:${userId}`);
      const escaped = idToClear.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      memoryCache.invalidatePattern(new RegExp(`listening_lesson_detail:${escaped}`));
    }
    memoryCache.invalidatePattern(/listening_lessons/);
    invalidateDashboardCache(userId);

    return NextResponse.json({
      success: true,
      data: deleteResult,
      message: "Đã tự động xóa bản ghi tiến độ bài nghe trong CSDL thành công.",
    });
  } catch (error) {
    const prismaErr = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: prismaErr.error },
      { status: prismaErr.status }
    );
  }
}
