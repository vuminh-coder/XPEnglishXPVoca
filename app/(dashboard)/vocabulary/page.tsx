import { BASIC_VOCABULARY_THEMES } from "@/features/vocabulary/data/themes";
import { ADVANCED_VOCABULARY_THEMES } from "@/features/vocabulary/data/advancedVocabularies";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import VocabularyThemesClientList from "./VocabularyThemesClientList";

// Render at request-time so Prisma is never invoked during `next build`
// (DATABASE_URL may be empty in the build environment)
export const dynamic = "force-dynamic";

export default async function VocabularyPage() {
  const dbCountByTheme = new Map<string, number>();
  const groupedCounts = await safeDbExecute(async () => {
    if (typeof (prisma.vocabulary as any)?.groupBy === "function") {
      return await prisma.vocabulary.groupBy({
        by: ["themeId"],
        _count: { id: true },
      });
    }
    return [];
  }, "Vocabulary theme counts");

  if (Array.isArray(groupedCounts)) {
    for (const row of groupedCounts as Array<{ themeId?: string; _count?: { id?: number } }>) {
      if (row.themeId && typeof row._count?.id === "number") {
        dbCountByTheme.set(row.themeId, row._count.id);
      }
    }
  }

  const basicThemes = BASIC_VOCABULARY_THEMES.map((t) => ({
    id: t.id,
    name: t.name,
    nameEn: t.nameEn,
    icon: t.icon,
    totalVocabs: Math.max(t.totalVocabs || 20, dbCountByTheme.get(t.id) || 0),
    difficulty: t.difficulty,
  }));

  const advancedThemes = ADVANCED_VOCABULARY_THEMES.map((t) => ({
    id: t.id,
    name: t.name,
    nameEn: t.nameEn,
    icon: t.icon,
    totalVocabs: Math.max(t.totalVocabs || 35, dbCountByTheme.get(t.id) || 0),
    difficulty: t.difficulty,
  }));

  return (
    <VocabularyThemesClientList
      initialBasicThemes={basicThemes}
      initialAdvancedThemes={advancedThemes}
    />
  );
}
