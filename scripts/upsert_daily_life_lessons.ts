import type { Prisma } from "@prisma/client";
import { loadLocalEnvFiles } from "../infrastructure/database/envLoader";
import { sanitizeSecretOutput } from "../infrastructure/database/schemaDriftChecker";
import { assertSafeSeedEnvironment } from "../prisma/seedGuard";
import { DAILY_LIFE_NEW_LESSONS } from "../features/listening/data/dailyLifeNewLessons";
import { buildDailyLifeLesson } from "../features/listening/data/dailyLifeConversations";
import { ensureExtendedLesson } from "../features/listening/utils/extendedTranscriptEngine";
import { getLessonCoverImage } from "../shared/utils/lessonImageMapper";

async function main() {
  loadLocalEnvFiles(process.cwd(), process.env);
  assertSafeSeedEnvironment(process.env);

  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();

  try {
    const existingMax = await prisma.listeningLesson.aggregate({
      _max: { orderIndex: true },
    });
    let nextOrder = (existingMax._max.orderIndex ?? 0) + 1;

    const existingRows = await prisma.listeningLesson.findMany({
      where: { id: { in: DAILY_LIFE_NEW_LESSONS.map((l) => l.id) } },
      select: { id: true, orderIndex: true },
    });
    const existingOrderById = new Map(existingRows.map((r) => [r.id, r.orderIndex]));

    let upsertedCount = 0;

    for (const spec of DAILY_LIFE_NEW_LESSONS) {
      const normalized = ensureExtendedLesson(buildDailyLifeLesson(spec));
      const orderIndex = existingOrderById.get(normalized.id) ?? nextOrder++;
      const audioUrl = normalized.audioUrl || `tts://${normalized.accent || "en-US"}`;
      const imageUrl = normalized.imageUrl || getLessonCoverImage(normalized);

      const transcriptPayload = (normalized.transcript || []).map((s) => ({
        ...s,
        timestamp: [s.startTime, s.endTime],
      })) as unknown as Prisma.InputJsonValue;

      const vocabPayload = (normalized.vocabList ||
        normalized.vocabularyList ||
        []) as unknown as Prisma.InputJsonValue;

      const basePayload = {
        title: normalized.title,
        category: normalized.category || "Daily Life",
        level: normalized.level || "Intermediate",
        duration: normalized.duration || "0:45",
        accent: normalized.accent || "en-US",
        audioUrl,
        imageUrl,
        orderIndex,
        transcript: transcriptPayload,
        vocabList: vocabPayload,
        grammarNotes: [] as unknown as Prisma.InputJsonValue,
      };

      await prisma.listeningLesson.upsert({
        where: { id: normalized.id },
        update: basePayload,
        create: {
          id: normalized.id,
          ...basePayload,
        },
      });

      upsertedCount++;
    }

    const totalInDb = await prisma.listeningLesson.count();
    console.log(
      `[upsert-daily-life] Upserted ${upsertedCount} lessons (${DAILY_LIFE_NEW_LESSONS[0]?.id}..${DAILY_LIFE_NEW_LESSONS[DAILY_LIFE_NEW_LESSONS.length - 1]?.id}). Total listening_lessons in DB: ${totalInDb}`
    );
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

main().catch((err) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error("[upsert-daily-life] Error:", sanitizeSecretOutput(msg));
  process.exit(1);
});
