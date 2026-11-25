import "dotenv/config";
import { prisma } from "../infrastructure/database/prisma";
import {
  CURATED_VIDEO_CATEGORIES,
  CURATED_VIDEO_LESSONS,
} from "../features/listening/data/curatedVideoCatalog";

const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

async function main() {
  console.log("=== Rebuilding Clean Video Catalog in Neon PostgreSQL ===");
  const curatedSlugs = CURATED_VIDEO_CATEGORIES.map((c) => c.slug);
  const curatedIds = CURATED_VIDEO_LESSONS.map((l) => l.id);
  const curatedExts = CURATED_VIDEO_LESSONS.map((l) => l.externalId);

  // 1. Delete broken non-YouTube VideoLesson rows and uncurated non-community VideoLesson rows
  const deletedLessons = await prisma.videoLesson.deleteMany({
    where: {
      OR: [
        { id: { in: ["6d1aba07-81df-41ad-8879-28856860bb7c", "c976977f-d096-4374-92d5-72f03dd48570"] } },
        { isCommunityCurated: false, id: { notIn: curatedIds } },
      ],
    },
  });
  console.log("Removed stale/invalid VideoLesson rows:", deletedLessons.count);

  // Check if any remaining non-community rows have invalid 11-char YT IDs
  const allRemaining = await prisma.videoLesson.findMany({
    select: { id: true, externalId: true, isCommunityCurated: true },
  });
  for (const row of allRemaining) {
    if (!row.isCommunityCurated && !YT_ID_RE.test(row.externalId || "")) {
      await prisma.videoLesson.delete({ where: { id: row.id } });
      console.log("Deleted invalid externalId VideoLesson:", row.id, row.externalId);
    }
  }

  // 2. Clean stale VideoCategory rows and upsert the 5 clean categories
  const deletedCats = await prisma.videoCategory.deleteMany({
    where: { slug: { notIn: curatedSlugs } },
  });
  console.log("Removed stale/empty VideoCategory rows:", deletedCats.count);

  const categoryIdBySlug = new Map<string, string>();
  for (const cat of CURATED_VIDEO_CATEGORIES) {
    const savedCat = await prisma.videoCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description || "",
        icon: cat.icon || "Film",
        orderIndex: cat.orderIndex,
        isFeatured: true,
      },
      create: {
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        description: cat.description || "",
        icon: cat.icon || "Film",
        orderIndex: cat.orderIndex,
        isFeatured: true,
      },
    });
    categoryIdBySlug.set(cat.slug, savedCat.id);
  }
  console.log("Upserted curated VideoCategories:", categoryIdBySlug.size);

  // 3. Upsert all curated VideoLessons & full verified LessonSegments in fast batches
  for (let idx = 0; idx < CURATED_VIDEO_LESSONS.length; idx++) {
    const l = CURATED_VIDEO_LESSONS[idx];
    const dbCategoryId = categoryIdBySlug.get(l.categorySlug) || l.categoryId;

    await prisma.videoLesson.upsert({
      where: { id: l.id },
      update: {
        slug: l.slug,
        title: l.title,
        description: l.description,
        sourceType: l.sourceType,
        externalId: l.externalId,
        thumbnailUrl: l.thumbnailUrl,
        durationSeconds: l.durationSeconds,
        durationFormatted: l.durationFormatted,
        cefrLevel: l.cefrLevel,
        supportedTypes: l.supportedTypes,
        categoryId: dbCategoryId,
        accent: l.accent || "en-US",
        wpmSpeed: l.wpmSpeed || 130,
        viewCount: l.viewCount || 0,
        studyCount: l.studyCount || 0,
        isCommunityCurated: false,
      },
      create: {
        id: l.id,
        slug: l.slug,
        title: l.title,
        description: l.description,
        sourceType: l.sourceType,
        externalId: l.externalId,
        thumbnailUrl: l.thumbnailUrl,
        durationSeconds: l.durationSeconds,
        durationFormatted: l.durationFormatted,
        cefrLevel: l.cefrLevel,
        supportedTypes: l.supportedTypes,
        categoryId: dbCategoryId,
        accent: l.accent || "en-US",
        wpmSpeed: l.wpmSpeed || 130,
        viewCount: l.viewCount || 0,
        studyCount: l.studyCount || 0,
        isCommunityCurated: false,
      },
    });
    if ((idx + 1) % 10 === 0 || idx === CURATED_VIDEO_LESSONS.length - 1) {
      console.log(`Upserted VideoLessons: ${idx + 1}/${CURATED_VIDEO_LESSONS.length}`);
    }
  }

  await prisma.lessonSegment.deleteMany({
    where: { lessonId: { in: curatedIds } },
  });

  const allSegments = CURATED_VIDEO_LESSONS.flatMap((l) =>
    (l.segments || []).map((seg, idx) => ({
      lessonId: l.id,
      orderIndex: seg.orderIndex ?? idx + 1,
      startTime: seg.startTime,
      endTime: seg.endTime,
      text: seg.text,
      normalizedText: (seg.normalizedText || seg.text)
        .toLowerCase()
        .replace(/[^a-z0-9\s']/g, "")
        .trim(),
      ipaUs: seg.ipaUs || null,
      translationVi: seg.translationVi || "",
      explanationAi: seg.explanationAi || null,
      properNouns: seg.properNouns || [],
      keywords: seg.keywords || [],
      tokenCount: seg.tokenCount ?? seg.text.trim().split(/\s+/).filter(Boolean).length,
    }))
  );

  const SEGMENT_BATCH_SIZE = 300;
  for (let i = 0; i < allSegments.length; i += SEGMENT_BATCH_SIZE) {
    const batch = allSegments.slice(i, i + SEGMENT_BATCH_SIZE);
    await prisma.lessonSegment.createMany({ data: batch });
  }
  console.log(
    `Synced ${CURATED_VIDEO_LESSONS.length} curated VideoLessons (${allSegments.length} segments).`
  );

  // 4. Clean up unreferenced duplicate seed clones inside ListeningLesson (legacy YouTube rows)
  const ytListeningCandidates = await prisma.listeningLesson.findMany({
    where: {
      OR: [
        { id: { in: curatedIds } },
        { id: { startsWith: "vid_" } },
        { id: { startsWith: "mov_" } },
        ...curatedExts.map((ext) => ({ audioUrl: { contains: ext } })),
      ],
    },
    select: {
      id: true,
      title: true,
      _count: { select: { progresses: true, notes: true } },
    },
  });

  let cleanedListening = 0;
  for (const row of ytListeningCandidates) {
    if (row._count.progresses === 0 && row._count.notes === 0) {
      await prisma.listeningLesson.delete({ where: { id: row.id } });
      cleanedListening++;
    }
  }
  console.log(
    `Cleaned ${cleanedListening} unreferenced duplicate YouTube ListeningLessons (preserved ${
      ytListeningCandidates.length - cleanedListening
    } with user progress/notes).`
  );

  // Final DB verification
  const finalCats = await prisma.videoCategory.findMany({
    orderBy: { orderIndex: "asc" },
    include: { _count: { select: { lessons: true } } },
  });
  console.log("Final DB VideoCategories:", finalCats.map((c) => `${c.slug}:${c._count.lessons}`));
  const finalCount = await prisma.videoLesson.count();
  console.log("Final DB VideoLesson count:", finalCount);
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to rebuild clean video catalog:", err);
  process.exit(1);
});
