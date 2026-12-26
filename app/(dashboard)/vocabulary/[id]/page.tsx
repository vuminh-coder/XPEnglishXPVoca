import { redirect } from "next/navigation";
import { BASIC_VOCABULARIES } from "@/features/vocabulary/data/basicVocabularies";
import { ADVANCED_VOCABULARIES } from "@/features/vocabulary/data/advancedVocabularies";

/**
 * Legacy `/vocabulary/[id]` deep-links permanently redirect cleanly into the unified
 * `/vocabulary` Focus Studio while preserving part partitioning.
 */
export default async function LegacyVocabularyDetailRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cleanId = String(id || "t_basic_greetings").trim() || "t_basic_greetings";

  const basicCount = BASIC_VOCABULARIES.filter((v) => v.themeId === cleanId).length;
  const advCount =
    basicCount > 0
      ? 0
      : ADVANCED_VOCABULARIES.filter((v) => v.themeId === cleanId).length;
  const poolSize = basicCount || advCount || 20;
  const totalParts = poolSize > 20 ? 2 : 1;

  redirect(
    `/vocabulary?theme=${encodeURIComponent(
      cleanId
    )}&tab=vocab&part=1&totalParts=${totalParts}&from=hub`
  );
}
