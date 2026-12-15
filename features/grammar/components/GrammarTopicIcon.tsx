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
      return <Clock className={`${sizeClass} text-blue-500`} />;
    case "present_continuous":
      return <Activity className={`${sizeClass} text-emerald-500`} />;
    case "past_simple":
      return <History className={`${sizeClass} text-amber-500`} />;
    case "past_continuous":
      return <Timer className={`${sizeClass} text-rose-500`} />;
    case "future_simple":
      return <Sparkles className={`${sizeClass} text-purple-500`} />;
    case "future_near":
      return <Plane className={`${sizeClass} text-teal-500`} />;
    case "singular_plural_nouns":
      return <Boxes className={`${sizeClass} text-indigo-500`} />;
    case "nouns_countability":
      return <Scale className={`${sizeClass} text-brand-text`} />;
    case "subject_object_pronouns":
      return <Users className={`${sizeClass} text-sky-500`} />;
    case "reflexive_demonstrative":
      return <UserCheck className={`${sizeClass} text-emerald-600`} />;
    case "possessive_adj_pronouns":
      return <KeyRound className={`${sizeClass} text-amber-600`} />;
    case "possessive_case":
      return <Paperclip className={`${sizeClass} text-slate-500`} />;
    case "determiners_basic":
      return <Hash className={`${sizeClass} text-purple-600`} />;
    case "quantifiers_basic":
      return <BarChart2 className={`${sizeClass} text-rose-500`} />;
    case "basic_articles":
      return <FileText className={`${sizeClass} text-blue-600`} />;
    case "basic_adj_adv":
      return <Wand2 className={`${sizeClass} text-violet-500`} />;
    case "comparatives_basic":
      return <SlidersHorizontal className={`${sizeClass} text-sky-500`} />;
    case "superlatives_basic":
      return <Trophy className={`${sizeClass} text-amber-500`} />;
    case "time_prepositions":
      return <Calendar className={`${sizeClass} text-rose-500`} />;
    case "place_prepositions":
      return <MapPin className={`${sizeClass} text-red-500`} />;

    case "perfect_present":
      return <CheckCircle2 className={`${sizeClass} text-emerald-500`} />;
    case "perfect_present_cont":
      return <RotateCw className={`${sizeClass} text-teal-500`} />;
    case "perfect_past":
      return <Rewind className={`${sizeClass} text-amber-600`} />;
    case "perfect_past_cont":
      return <Hourglass className={`${sizeClass} text-orange-500`} />;
    case "perfect_future":
      return <FastForward className={`${sizeClass} text-indigo-500`} />;
    case "perfect_future_cont":
      return <Compass className={`${sizeClass} text-sky-500`} />;
    case "passive_basic":
      return <RefreshCw className={`${sizeClass} text-blue-600`} />;
    case "passive_modals_cont":
      return <Layers className={`${sizeClass} text-purple-500`} />;
    case "conditionals_0_1":
      return <GitFork className={`${sizeClass} text-emerald-600`} />;
    case "conditionals_2":
      return <GitBranch className={`${sizeClass} text-teal-600`} />;
    case "relative_defining":
      return <Link2 className={`${sizeClass} text-blue-500`} />;
    case "relative_non_defining":
      return <Link2 className={`${sizeClass} text-brand-text`} />;
    case "gerunds_usage":
      return <Target className={`${sizeClass} text-rose-500`} />;
    case "infinitives_usage":
      return <Target className={`${sizeClass} text-amber-500`} />;
    case "modal_obligation":
      return <ShieldCheck className={`${sizeClass} text-emerald-500`} />;
    case "modal_ability":
      return <Sparkles className={`${sizeClass} text-sky-500`} />;
    case "conjunctions_coordinating":
      return <Link2 className={`${sizeClass} text-purple-500`} />;
    case "conjunctions_cause_effect":
      return <FileText className={`${sizeClass} text-blue-500`} />;
    case "reported_statements":
      return <FileText className={`${sizeClass} text-teal-500`} />;
    case "reported_questions":
      return <FileText className={`${sizeClass} text-indigo-500`} />;

    case "noun_clauses_basic":
      return <FileText className={`${sizeClass} text-sky-500`} />;
    case "noun_clauses_advanced":
      return <FlaskConical className={`${sizeClass} text-blue-600`} />;
    case "conditionals_3":
      return <GitBranch className={`${sizeClass} text-purple-600`} />;
    case "conditionals_mixed":
      return <GitFork className={`${sizeClass} text-rose-500`} />;
    case "conditional_inversion":
      return <RotateCw className={`${sizeClass} text-amber-500`} />;
    case "inversion":
      return <RotateCw className={`${sizeClass} text-red-500`} />;
    case "subjunctive_mood":
      return <Scale className={`${sizeClass} text-indigo-500`} />;
    case "reduced_relative":
      return <Scissors className={`${sizeClass} text-pink-500`} />;
    case "participle_clauses":
      return <Combine className={`${sizeClass} text-indigo-500`} />;
    case "reduced_adverbial":
      return <Minimize2 className={`${sizeClass} text-teal-500`} />;
    case "double_passive":
      return <Copy className={`${sizeClass} text-purple-500`} />;
    case "cleft_sentences":
      return <Zap className={`${sizeClass} text-amber-500`} />;
    case "double_comparatives":
      return <TrendingUp className={`${sizeClass} text-emerald-500`} />;
    case "advanced_comparatives":
      return <BarChart3 className={`${sizeClass} text-indigo-600`} />;
    case "advanced_modals":
      return <ShieldCheck className={`${sizeClass} text-emerald-600`} />;
    case "parallel_structure":
      return <Equal className={`${sizeClass} text-blue-500`} />;
    case "subject_verb_exceptions":
      return <CheckCheck className={`${sizeClass} text-emerald-500`} />;
    case "advanced_determiners":
      return <Binary className={`${sizeClass} text-purple-500`} />;
    case "prepositional_phrases":
      return <Pin className={`${sizeClass} text-red-500`} />;
    case "emphatic_fronting":
      return <Rocket className={`${sizeClass} text-rose-500`} />;

    default:
      return <BookOpen className={`${sizeClass} text-brand-text`} />;
  }
}
