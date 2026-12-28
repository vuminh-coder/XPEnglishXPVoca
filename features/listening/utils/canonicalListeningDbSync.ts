import type { PrismaClient, Prisma } from "@prisma/client";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import {
  AUDIO_LESSON_TOPIC_MAP,
  prioritizeCuratedLessonsFirst,
  sanitizeAudioUrlForClient,
} from "@/features/listening/data/audioCatalogTaxonomy";
import { ensureExtendedLesson } from "@/features/listening/utils/extendedTranscriptEngine";
import { getLessonCoverImage } from "@/shared/utils/lessonImageMapper";

export interface CanonicalSyncSummary {
  upsertedCount: number;
  dailyLifeUpserted: number;
  removedUnusedLegacyIds: string[];
}

function normalizeVocabForDb(rawLesson: any): Prisma.InputJsonValue {
  const rawList =
    rawLesson?.vocabulary ||
    rawLesson?.vocabList ||
    rawLesson?.vocabularyList ||
    rawLesson?.vocab ||
    [];
  if (!Array.isArray(rawList)) return [];
  return rawList.map((v: any) => ({
    word: String(v?.word || "").trim(),
    ...(v?.ipa ? { ipa: String(v.ipa).trim() } : {}),
    ...(v?.pos ? { pos: String(v.pos).trim() } : {}),
    meaning: String(v?.meaning || v?.vietnamese || "").trim(),
    vietnamese: String(v?.vietnamese || v?.meaning || "").trim(),
    ...(v?.detailMeaning ? { detailMeaning: String(v.detailMeaning) } : {}),
    ...(Array.isArray(v?.collocations) ? { collocations: v.collocations } : {}),
    ...(v?.example ? { example: String(v.example).trim() } : {}),
  }));
}

/**
 * Synchronizes all 179 curated Audio/Shadowing lessons from `MOCK_LESSONS_DATA`
 * as the single source of truth into `listening_lessons` via non-destructive `upsert`,
 * preserving user progress/notes while healing stale transcripts, IPA, levels, and audio URLs.
 */
export async function syncCuratedListeningLessons(
  prisma: PrismaClient,
  options: { dryRun?: boolean; pruneUnusedLegacyDuplicates?: boolean } = {}
): Promise<CanonicalSyncSummary> {
  const { dryRun = false, pruneUnusedLegacyDuplicates = true } = options;

  const ordered = prioritizeCuratedLessonsFirst(MOCK_LESSONS_DATA, "dictation");
  let upsertedCount = 0;
  let dailyLifeUpserted = 0;
  const removedUnusedLegacyIds: string[] = [];

  if (!dryRun) {
    const CHUNK_SIZE = 10;
    for (let start = 0; start < ordered.length; start += CHUNK_SIZE) {
      const batch = ordered.slice(start, start + CHUNK_SIZE);
      await Promise.all(
        batch.map(async (rawItem, offset) => {
          const idx = start + offset;
          const normalized = ensureExtendedLesson(rawItem as any);
          const accent = normalized.accent || "en-US";
          const audioUrl = sanitizeAudioUrlForClient(normalized.audioUrl, accent);
          const imageUrl =
            getLessonCoverImage({
              id: normalized.id,
              category: normalized.category,
              title: normalized.title,
              imageUrl: normalized.imageUrl,
            }) || `/images/audio/${normalized.id}.png`;
          const vocabJson = normalizeVocabForDb(rawItem);
          const grammarJson = (Array.isArray((rawItem as any).grammarNotes)
            ? (rawItem as any).grammarNotes
            : []) as Prisma.InputJsonValue;
          const quizzesJson = (Array.isArray(normalized.quizzes)
            ? normalized.quizzes
            : []) as unknown as Prisma.InputJsonValue;
          const transcriptJson = (normalized.transcript || []) as unknown as Prisma.InputJsonValue;

          const upsertPayload = {
            title: normalized.title,
            category: normalized.category || "Daily Life",
            level: normalized.level || "Intermediate",
            duration: String(normalized.duration || "02:00"),
            accent,
            audioUrl,
            imageUrl,
            orderIndex: idx,
            transcript: transcriptJson,
            vocabList: vocabJson,
            grammarNotes: grammarJson,
          };

          await prisma.listeningLesson.upsert({
            where: { id: normalized.id },
            create: {
              id: normalized.id,
              ...upsertPayload,
            },
            update: upsertPayload,
          });

          // Persist quizzes via parameterized SQL so sync works cleanly even when Windows file locks defer `prisma generate`
          await prisma.$executeRawUnsafe(
            `UPDATE "listening_lessons" SET "quizzes" = $1::jsonb WHERE "id" = $2`,
            JSON.stringify(quizzesJson),
            normalized.id
          );

          upsertedCount++;
          if (AUDIO_LESSON_TOPIC_MAP[normalized.id] === "daily-life-conversations") {
            dailyLifeUpserted++;
          }
        })
      );
    }

    if (pruneUnusedLegacyDuplicates) {
      for (const legacyId of ["toeic-p1-02", "toeic-p3-01"]) {
        const exists = await prisma.listeningLesson.findUnique({
          where: { id: legacyId },
          select: { id: true },
        });
        if (!exists) continue;
        const [progCount, noteCount] = await Promise.all([
          prisma.listeningProgress.count({ where: { lessonId: legacyId } }),
          prisma.listeningNote.count({ where: { lessonId: legacyId } }),
        ]);
        if (progCount === 0 && noteCount === 0) {
          await prisma.listeningLesson.delete({ where: { id: legacyId } });
          removedUnusedLegacyIds.push(legacyId);
        }
      }
    }
  } else {
    upsertedCount = ordered.length;
    dailyLifeUpserted = ordered.filter(
      (l) => AUDIO_LESSON_TOPIC_MAP[l.id] === "daily-life-conversations"
    ).length;
  }

  return { upsertedCount, dailyLifeUpserted, removedUnusedLegacyIds };
}
