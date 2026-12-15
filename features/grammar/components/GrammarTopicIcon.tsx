import React from "react";
import {
  Clock,
  Activity,
  History,
  Timer,
  Sparkles,
  Plane,
  Boxes,
  Scale,
  Users,
  UserCheck,
  KeyRound,
  Paperclip,
  Hash,
  BarChart2,
  FileText,
  Wand2,
  SlidersHorizontal,
  Trophy,
  Calendar,
  MapPin,
  CheckCircle2,
  RotateCw,
  Rewind,
  Hourglass,
  FastForward,
  Compass,
  RefreshCw,
  Layers,
  GitFork,
  GitBranch,
  Link2,
  Target,
  FlaskConical,
  Scissors,
  Combine,
  Minimize2,
  Copy,
  Zap,
  TrendingUp,
  BarChart3,
  ShieldCheck,
  Equal,
  CheckCheck,
  Binary,
  Pin,
  Rocket,
  BookOpen,
} from "lucide-react";

export function getGrammarTopicIcon(topicId: string, sizeClass: string = "w-4 h-4") {
  switch (topicId) {
    case "present_simple":
      return <Clock className={`${sizeClass} text-brand-text`} />;
    case "present_continuous":
      return <Activity className={`${sizeClass} text-emerald-accent`} />;
    case "past_simple":
      return <History className={`${sizeClass} text-amber-accent`} />;
    case "past_continuous":
      return <Timer className={`${sizeClass} text-crimson-accent`} />;
    case "future_simple":
      return <Sparkles className={`${sizeClass} text-ai-accent`} />;
    case "future_near":
      return <Plane className={`${sizeClass} text-emerald-text`} />;
    case "singular_plural_nouns":
      return <Boxes className={`${sizeClass} text-brand-text`} />;
    case "nouns_countability":
      return <Scale className={`${sizeClass} text-brand-text`} />;
    case "subject_object_pronouns":
      return <Users className={`${sizeClass} text-[var(--color-secondary)]`} />;
    case "reflexive_demonstrative":
      return <UserCheck className={`${sizeClass} text-emerald-text`} />;
    case "possessive_adj_pronouns":
      return <KeyRound className={`${sizeClass} text-amber-text`} />;
    case "possessive_case":
      return <Paperclip className={`${sizeClass} text-sub`} />;
    case "determiners_basic":
      return <Hash className={`${sizeClass} text-ai-accent`} />;
    case "quantifiers_basic":
      return <BarChart2 className={`${sizeClass} text-crimson-accent`} />;
    case "basic_articles":
      return <FileText className={`${sizeClass} text-brand-text`} />;
    case "basic_adj_adv":
      return <Wand2 className={`${sizeClass} text-ai-accent`} />;
    case "comparatives_basic":
      return <SlidersHorizontal className={`${sizeClass} text-[var(--color-secondary)]`} />;
    case "superlatives_basic":
      return <Trophy className={`${sizeClass} text-amber-accent`} />;
    case "time_prepositions":
      return <Calendar className={`${sizeClass} text-crimson-accent`} />;
    case "place_prepositions":
      return <MapPin className={`${sizeClass} text-crimson-text`} />;

    case "perfect_present":
      return <CheckCircle2 className={`${sizeClass} text-emerald-accent`} />;
    case "perfect_present_cont":
      return <RotateCw className={`${sizeClass} text-emerald-text`} />;
    case "perfect_past":
      return <Rewind className={`${sizeClass} text-amber-text`} />;
    case "perfect_past_cont":
      return <Hourglass className={`${sizeClass} text-amber-accent`} />;
    case "perfect_future":
      return <FastForward className={`${sizeClass} text-brand-text`} />;
    case "perfect_future_cont":
      return <Compass className={`${sizeClass} text-[var(--color-secondary)]`} />;
    case "passive_basic":
      return <RefreshCw className={`${sizeClass} text-brand-text`} />;
    case "passive_modals_cont":
      return <Layers className={`${sizeClass} text-ai-accent`} />;
    case "conditionals_0_1":
      return <GitFork className={`${sizeClass} text-emerald-text`} />;
    case "conditionals_2":
      return <GitBranch className={`${sizeClass} text-emerald-accent`} />;
    case "relative_defining":
      return <Link2 className={`${sizeClass} text-brand-text`} />;
    case "relative_non_defining":
      return <Link2 className={`${sizeClass} text-brand-text`} />;
    case "gerunds_usage":
      return <Target className={`${sizeClass} text-crimson-accent`} />;
    case "infinitives_usage":
      return <Target className={`${sizeClass} text-amber-accent`} />;
    case "modal_obligation":
      return <ShieldCheck className={`${sizeClass} text-emerald-accent`} />;
    case "modal_ability":
      return <Sparkles className={`${sizeClass} text-[var(--color-secondary)]`} />;
    case "conjunctions_coordinating":
      return <Link2 className={`${sizeClass} text-ai-accent`} />;
    case "conjunctions_cause_effect":
      return <FileText className={`${sizeClass} text-brand-text`} />;
    case "reported_statements":
      return <FileText className={`${sizeClass} text-emerald-accent`} />;
    case "reported_questions":
      return <FileText className={`${sizeClass} text-[var(--color-secondary)]`} />;

    case "noun_clauses_basic":
      return <FileText className={`${sizeClass} text-[var(--color-secondary)]`} />;
    case "noun_clauses_advanced":
      return <FlaskConical className={`${sizeClass} text-brand-text`} />;
    case "conditionals_3":
      return <GitBranch className={`${sizeClass} text-ai-accent`} />;
    case "conditionals_mixed":
      return <GitFork className={`${sizeClass} text-crimson-accent`} />;
    case "conditional_inversion":
      return <RotateCw className={`${sizeClass} text-amber-accent`} />;
    case "inversion":
      return <RotateCw className={`${sizeClass} text-crimson-text`} />;
    case "subjunctive_mood":
      return <Scale className={`${sizeClass} text-brand-text`} />;
    case "reduced_relative":
      return <Scissors className={`${sizeClass} text-ai-accent`} />;
    case "participle_clauses":
      return <Combine className={`${sizeClass} text-brand-text`} />;
    case "reduced_adverbial":
      return <Minimize2 className={`${sizeClass} text-emerald-accent`} />;
    case "double_passive":
      return <Copy className={`${sizeClass} text-ai-accent`} />;
    case "cleft_sentences":
      return <Zap className={`${sizeClass} text-amber-accent`} />;
    case "double_comparatives":
      return <TrendingUp className={`${sizeClass} text-emerald-accent`} />;
    case "advanced_comparatives":
      return <BarChart3 className={`${sizeClass} text-brand-text`} />;
    case "advanced_modals":
      return <ShieldCheck className={`${sizeClass} text-emerald-text`} />;
    case "parallel_structure":
      return <Equal className={`${sizeClass} text-brand-text`} />;
    case "subject_verb_exceptions":
      return <CheckCheck className={`${sizeClass} text-emerald-accent`} />;
    case "advanced_determiners":
      return <Binary className={`${sizeClass} text-ai-accent`} />;
    case "prepositional_phrases":
      return <Pin className={`${sizeClass} text-crimson-text`} />;
    case "emphatic_fronting":
      return <Rocket className={`${sizeClass} text-crimson-accent`} />;

    default:
      return <BookOpen className={`${sizeClass} text-brand-text`} />;
  }
}
