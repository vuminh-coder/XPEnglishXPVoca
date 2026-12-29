import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { EXTENDED_SHADOWING_LESSONS } from "@/features/shadowing/data/extendedShadowingData";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import { isAuthenticatedUserId, resolveCanonicalLessonId } from "@/features/listening/utils/lessonIdHelper";
import { invalidateListeningLessonCaches } from "@/features/listening/utils/lessonCacheKey";

const MAX_DAILY_LISTENING_XP = 600;
const MAX_DAILY_LISTENING_MINUTES = 180;
const MAX_MINUTES_PER_REQUEST = 30;
const LOCK_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const DAILY_CAP_TTL_MS = 2 * 24 * 60 * 60 * 1000;

interface LessonXpLockState {
  awardedSentences: number[];
  completionBonusAwarded: boolean;
  maxTimeSpent: number;
}

interface DailyListeningCapState {
  xp: number;
  minutes: number;
}

export async function POST(request: Request) {
  try {
    // Progress changes XP and personal records; the request body must not choose
    // which account is written to.
    const userId = await getAuthenticatedUserId(request);
    if (!userId || !isAuthenticatedUserId(userId)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (
      isRateLimited(`listening_progress_${userId}`, 25, 60_000) ||
      (await isDistributedRateLimited(`listening_progress_${userId}`, 25, 60_000))
    ) {
      return NextResponse.json(
        { success: false, error: "Bạn đang đồng bộ tiến độ quá nhanh. Vui lòng thử lại sau giây lát." },
        { status: 429 }
      );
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

    const rawSkillNormalized =
      typeof skill === "string" && skill.trim().toLowerCase().includes("shadow")
        ? "shadowing"
        : "dictation";
    const safeSkill = rawSkillNormalized;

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
          !Number.isFinite(Number(body.timeSpent)))) ||
      (body.quizSubmission !== undefined &&
        (typeof body.quizSubmission !== "object" ||
          body.quizSubmission === null ||
          Array.isArray(body.quizSubmission) ||
          typeof body.quizSubmission.correctCount !== "number" ||
          typeof body.quizSubmission.totalQuestions !== "number" ||
          !Number.isInteger(body.quizSubmission.correctCount) ||
          !Number.isInteger(body.quizSubmission.totalQuestions) ||
          body.quizSubmission.totalQuestions <= 0 ||
          body.quizSubmission.correctCount < 0 ||
          body.quizSubmission.correctCount > body.quizSubmission.totalQuestions))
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
                    audioUrl: (known as any).audioUrl || (known as any).audio_url || "tts://en-US",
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

        // Acquire per-user row lock on Profile inside real PostgreSQL transactions to prevent concurrent burst races
        if (typeof (tx as any).$queryRaw === "function") {
          await (tx as any).$queryRaw`SELECT id FROM "profiles" WHERE id = ${userId} FOR UPDATE`;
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
            status: true,
            timeSpent: true,
            completedSentences: true,
            inlineAiScores: true,
          },
        });

        const skillBucket = safeSkill === "shadowing" ? "shadowing" : "dictation";
        const xpLockKey = `listening_xp_lock:${userId}:${targetLessonId}:${skillBucket}`;
        const quizLockKey = `listening_quiz_lock:${userId}:${targetLessonId}`;
        const timeLockKey = `listening_time_lock:${userId}:${targetLessonId}`;
        const dailyCapKey = `listening_daily_cap:${userId}:${todayStr}`;

        const hasQuizSubmission =
          body.quizSubmission !== undefined &&
          body.quizSubmission !== null &&
          typeof body.quizSubmission === "object";
        const quizScorePercent = hasQuizSubmission
          ? Math.round((body.quizSubmission.correctCount / body.quizSubmission.totalQuestions) * 100)
          : 0;
        const quizPassed = hasQuizSubmission && quizScorePercent >= 60;

        const hasEphemeralTx = Boolean((tx as any).ephemeralState?.findUnique);
        const [rawXpLock, rawTimeLock, rawDailyCap, rawQuizLock] = hasEphemeralTx
          ? await Promise.all([
              tx.ephemeralState.findUnique({ where: { key: xpLockKey }, select: { valueJson: true } }),
              tx.ephemeralState.findUnique({ where: { key: timeLockKey }, select: { valueJson: true } }),
              tx.ephemeralState.findUnique({ where: { key: dailyCapKey }, select: { valueJson: true } }),
              quizPassed
                ? tx.ephemeralState.findUnique({ where: { key: quizLockKey }, select: { valueJson: true } })
                : Promise.resolve(null),
            ])
          : [null, null, null, null];

        let lockState: LessonXpLockState = {
          awardedSentences: [],
          completionBonusAwarded: false,
          maxTimeSpent: 0,
        };
        if (rawXpLock?.valueJson) {
          try {
            const parsed = JSON.parse(rawXpLock.valueJson);
            lockState = {
              awardedSentences: Array.isArray(parsed.awardedSentences)
                ? parsed.awardedSentences.filter((n: unknown) => typeof n === "number" && Number.isInteger(n) && n >= 0)
                : [],
              completionBonusAwarded: Boolean(parsed.completionBonusAwarded),
              maxTimeSpent: Math.max(0, Number(parsed.maxTimeSpent) || 0),
            };
          } catch {}
        }
        if (rawTimeLock?.valueJson) {
          try {
            const parsedTime = JSON.parse(rawTimeLock.valueJson);
            lockState.maxTimeSpent = Math.max(lockState.maxTimeSpent, Number(parsedTime.maxTimeSpent) || 0);
          } catch {}
        }

        let dailyCapState: DailyListeningCapState = { xp: 0, minutes: 0 };
        if (rawDailyCap?.valueJson) {
          try {
            const parsedDaily = JSON.parse(rawDailyCap.valueJson);
            dailyCapState = {
              xp: Math.max(0, Number(parsedDaily.xp) || 0),
              minutes: Math.max(0, Number(parsedDaily.minutes) || 0),
            };
          } catch {}
        }

        const prevTime = prevProgress?.timeSpent || 0;
        const authoritativeBaselineTime = Math.max(prevTime, lockState.maxTimeSpent);
        const updatedTime = hasTimeSpent ? Math.max(prevTime, safeTimeSpent) : prevTime;
        const deltaSeconds = hasTimeSpent ? Math.max(0, updatedTime - authoritativeBaselineTime) : 0;
        const uncappedAddedMinutes = Math.min(MAX_MINUTES_PER_REQUEST, Math.floor(deltaSeconds / 60));
        const dynamicAddedMinutes = Math.min(
          uncappedAddedMinutes,
          Math.max(0, MAX_DAILY_LISTENING_MINUTES - dailyCapState.minutes)
        );

        const prevScoresObj =
          prevProgress?.inlineAiScores &&
          typeof prevProgress.inlineAiScores === "object" &&
          !Array.isArray(prevProgress.inlineAiScores)
            ? { ...(prevProgress.inlineAiScores as Record<string, any>) }
            : {};

        const isShadowingSkill = safeSkill === "shadowing";
        const prevSkillDone: number[] = Array.isArray(
          isShadowingSkill ? prevScoresObj.__shadowingDone : prevScoresObj.__dictationDone
        )
          ? (isShadowingSkill ? prevScoresObj.__shadowingDone : prevScoresObj.__dictationDone).filter(
              (n: unknown) => typeof n === "number" && Number.isInteger(n) && n >= 0
            )
          : [];

        const alreadyAwardedSet = new Set<number>([...prevSkillDone, ...lockState.awardedSentences]);
        const incomingIndices: number[] = Array.isArray(body.completedSentences)
          ? Array.from(
              new Set(
                body.completedSentences.filter(
                  (n: unknown): n is number =>
                    typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 10_000
                )
              )
            )
          : [];

        const newlyCompletedIndices = incomingIndices.filter((idx) => !alreadyAwardedSet.has(idx));
        const perSentenceRate = isShadowingSkill ? 15 : 20;
        const sentenceXpBudget = newlyCompletedIndices.length * perSentenceRate;
        const isEligibleCompletionBonus =
          body.status === "COMPLETED" &&
          !lockState.completionBonusAwarded &&
          (newlyCompletedIndices.length > 0 || incomingIndices.length > 0 || prevSkillDone.length > 0);
        const completionXpBudget = isEligibleCompletionBonus ? 50 : 0;
        const authoritativeMaxXp = Math.min(100, sentenceXpBudget + completionXpBudget);
        const boundedRequestedXp = Math.min(safeXpEarned, authoritativeMaxXp);
        const grantedListeningXp = Math.min(
          boundedRequestedXp,
          Math.max(0, MAX_DAILY_LISTENING_XP - dailyCapState.xp)
        );

        let quizLockAwarded = false;
        if (rawQuizLock?.valueJson) {
          try {
            quizLockAwarded = Boolean(JSON.parse(rawQuizLock.valueJson)?.awarded);
          } catch {}
        }
        const alreadyQuizAwarded = Boolean(prevScoresObj.__quizCompleted) || quizLockAwarded;
        const quizXpBudget = quizPassed && !alreadyQuizAwarded ? 20 : 0;
        const grantedQuizXp = Math.min(
          quizXpBudget,
          Math.max(0, MAX_DAILY_LISTENING_XP - dailyCapState.xp - grantedListeningXp)
        );
        const totalGrantedXp = grantedListeningXp + grantedQuizXp;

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

        if (hasQuizSubmission) {
          const prevBest = Number(prevScoresObj.__quizBestScore) || 0;
          prevScoresObj.__quizBestScore = Math.max(prevBest, quizScorePercent);
          if (quizPassed) {
            prevScoresObj.__quizCompleted = true;
          }
        }

        const hasScoresMutation =
          body.inlineAiScores !== undefined ||
          body.completedSentences !== undefined ||
          hasQuizSubmission;

        const updateData: Prisma.ListeningProgressUpdateInput = {
          lastPracticedAt: new Date(),
        };
        if (body.status !== undefined) {
          // Never downgrade an already COMPLETED lesson back to IN_PROGRESS
          updateData.status =
            prevProgress?.status === "COMPLETED" && body.status === "IN_PROGRESS"
              ? "COMPLETED"
              : body.status;
        }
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

        // 2. Award XP and update profile metrics for real authenticated users (server-authoritative & replay-locked)
        if (isAuthenticatedUserId(userId)) {
          const lockExpiresAt = new Date(Date.now() + LOCK_TTL_MS);
          const dailyExpiresAt = new Date(Date.now() + DAILY_CAP_TTL_MS);

          if (hasEphemeralTx && quizPassed && !alreadyQuizAwarded) {
            await tx.ephemeralState.upsert({
              where: { key: quizLockKey },
              update: {
                valueJson: JSON.stringify({
                  awarded: grantedQuizXp > 0,
                  scorePercent: quizScorePercent,
                  awardedAt: new Date().toISOString(),
                }),
                expiresAt: lockExpiresAt,
              },
              create: {
                key: quizLockKey,
                valueJson: JSON.stringify({
                  awarded: grantedQuizXp > 0,
                  scorePercent: quizScorePercent,
                  awardedAt: new Date().toISOString(),
                }),
                expiresAt: lockExpiresAt,
              },
            });
          }

          if (hasEphemeralTx && (totalGrantedXp > 0 || newlyCompletedIndices.length > 0 || isEligibleCompletionBonus || deltaSeconds > 0)) {
            const nextAwardedSentences = Array.from(
              new Set([...lockState.awardedSentences, ...newlyCompletedIndices])
            );
            const nextLockState: LessonXpLockState = {
              awardedSentences: nextAwardedSentences,
              completionBonusAwarded: lockState.completionBonusAwarded || (isEligibleCompletionBonus && grantedListeningXp > 0),
              maxTimeSpent: Math.max(lockState.maxTimeSpent, updatedTime),
            };

            await tx.ephemeralState.upsert({
              where: { key: xpLockKey },
              update: { valueJson: JSON.stringify(nextLockState), expiresAt: lockExpiresAt },
              create: { key: xpLockKey, valueJson: JSON.stringify(nextLockState), expiresAt: lockExpiresAt },
            });

            if (nextLockState.maxTimeSpent > lockState.maxTimeSpent) {
              await tx.ephemeralState.upsert({
                where: { key: timeLockKey },
                update: {
                  valueJson: JSON.stringify({ maxTimeSpent: nextLockState.maxTimeSpent }),
                  expiresAt: lockExpiresAt,
                },
                create: {
                  key: timeLockKey,
                  valueJson: JSON.stringify({ maxTimeSpent: nextLockState.maxTimeSpent }),
                  expiresAt: lockExpiresAt,
                },
              });
            }

            if (totalGrantedXp > 0 || dynamicAddedMinutes > 0) {
              await tx.ephemeralState.upsert({
                where: { key: dailyCapKey },
                update: {
                  valueJson: JSON.stringify({
                    xp: dailyCapState.xp + totalGrantedXp,
                    minutes: dailyCapState.minutes + dynamicAddedMinutes,
                  }),
                  expiresAt: dailyExpiresAt,
                },
                create: {
                  key: dailyCapKey,
                  valueJson: JSON.stringify({
                    xp: dailyCapState.xp + totalGrantedXp,
                    minutes: dailyCapState.minutes + dynamicAddedMinutes,
                  }),
                  expiresAt: dailyExpiresAt,
                },
              });
            }
          }

          // Update Profile
          if (totalGrantedXp > 0 || dynamicAddedMinutes > 0) {
            await tx.profile.update({
              where: { id: userId },
              data: {
                ...(totalGrantedXp > 0 ? { totalXp: { increment: totalGrantedXp } } : {}),
                ...(dynamicAddedMinutes > 0 ? { minutesStudied: { increment: dynamicAddedMinutes } } : {}),
                updatedAt: new Date(),
              },
            });
          }

          // Upsert DailySkillPractice for "dictation" or "shadowing"
          if (dynamicAddedMinutes > 0 || totalGrantedXp > 0) {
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
                ...(totalGrantedXp > 0 ? { xpEarned: { increment: totalGrantedXp } } : {}),
                updatedAt: new Date(),
              },
              create: {
                userId,
                skill: safeSkill,
                date: todayStr,
                minutes: Math.max(1, dynamicAddedMinutes),
                xpEarned: totalGrantedXp,
              },
            });
          }
        }

        return {
          ...progress,
          targetLessonId,
          awardedXp: totalGrantedXp,
          quizAwardedXp: grantedQuizXp,
          quizPassed,
          quizCompleted: Boolean(prevScoresObj.__quizCompleted),
          addedMinutes: dynamicAddedMinutes,
        };
    });

    if (isAuthenticatedUserId(userId)) {
      invalidateDashboardCache(userId);
    }

    // Invalidate unified v7+ detail and list caches for both input and canonical IDs
    const resolvedId = String((result as any)?.targetLessonId || lessonId);
    invalidateListeningLessonCaches(memoryCache, [lessonId, resolvedId], userId);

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

    if (
      isRateLimited(`listening_progress_del_${userId}`, 15, 60_000) ||
      (await isDistributedRateLimited(`listening_progress_del_${userId}`, 15, 60_000))
    ) {
      return NextResponse.json(
        { success: false, error: "Bạn thao tác đặt lại tiến độ quá nhanh. Vui lòng thử lại sau." },
        { status: 429 }
      );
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

    invalidateListeningLessonCaches(memoryCache, lessonIdsToDelete, userId);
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
