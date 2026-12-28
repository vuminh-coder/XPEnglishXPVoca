import type { GrammarLevel, GrammarTopic } from "../types/grammarTypes";

/**
 * Complete set of 60 curated grammar topics with bundled 16:10 (640x400) `.png` covers
 * stored locally under `public/images/grammar/<id>.png` for instant loading.
 */
export const BUNDLED_GRAMMAR_IMAGE_IDS = new Set<string>([
  "present_simple",
  "present_continuous",
  "past_simple",
  "past_continuous",
  "future_simple",
  "future_near",
  "singular_plural_nouns",
  "nouns_countability",
  "subject_object_pronouns",
  "reflexive_demonstrative",
  "possessive_adj_pronouns",
  "possessive_case",
  "determiners_basic",
  "quantifiers_basic",
  "basic_articles",
  "basic_adj_adv",
  "comparatives_basic",
  "superlatives_basic",
  "time_prepositions",
  "place_prepositions",
  "perfect_present",
  "perfect_present_cont",
  "perfect_past",
  "perfect_past_cont",
  "perfect_future",
  "perfect_future_cont",
  "passive_basic",
  "passive_modals_cont",
  "conditionals_0_1",
  "conditionals_2",
  "relative_defining",
  "relative_non_defining",
  "gerunds_usage",
  "infinitives_usage",
  "modal_obligation",
  "modal_ability",
  "conjunctions_coordinating",
  "conjunctions_cause_effect",
  "reported_statements",
  "reported_questions",
  "noun_clauses_basic",
  "noun_clauses_advanced",
  "conditionals_3",
  "conditionals_mixed",
  "conditional_inversion",
  "inversion",
  "subjunctive_mood",
  "reduced_relative",
  "participle_clauses",
  "reduced_adverbial",
  "double_passive",
  "cleft_sentences",
  "double_comparatives",
  "advanced_comparatives",
  "advanced_modals",
  "parallel_structure",
  "subject_verb_exceptions",
  "advanced_determiners",
  "prepositional_phrases",
  "emphatic_fronting",
]);

const LEVEL_FALLBACK_COVERS: Record<GrammarLevel, string> = {
  basic: "/images/grammar/present_simple.png",
  intermediate: "/images/grammar/perfect_present.png",
  advanced: "/images/grammar/noun_clauses_advanced.png",
};

/**
 * Resolves the fast local `.png` cover URL for a grammar topic,
 * falling back by CEFR tier for dynamically added DB topics.
 */
export function getGrammarCoverImage(
  topic: Pick<GrammarTopic, "id"> & { level?: GrammarLevel }
): string {
  const normalizedId = (topic.id || "").trim().replace(/-/g, "_");
  if (BUNDLED_GRAMMAR_IMAGE_IDS.has(normalizedId)) {
    return `/images/grammar/${normalizedId}.png`;
  }
  return LEVEL_FALLBACK_COVERS[topic.level || "basic"] || LEVEL_FALLBACK_COVERS.basic;
}
