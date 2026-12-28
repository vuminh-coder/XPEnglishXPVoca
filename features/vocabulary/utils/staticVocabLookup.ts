import { getVocabToThemeMap } from "@/features/vocabulary/utils/themeProgressUtils";

/**
 * Server-side O(1) lookup mapping static vocabulary IDs to their canonical themeId.
 * Kept separate from `vocabularyCatalogTaxonomy` so catalog taxonomy and routes do not
 * depend on heavyweight vocabulary word-array modules during cold client bundles.
 */
export function getStaticVocabToThemeLookup(): Map<string, string> {
  return getVocabToThemeMap();
}
