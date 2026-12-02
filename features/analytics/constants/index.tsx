import React from "react";
import { Headphones, Mic, BookOpen, Wand2, Puzzle } from "lucide-react";
import { SkillMode, SkillThemeConfig } from "../types";
import type { SkillType } from "@/stores/skillChartStore";

export const SpeakingIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M14 15a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v2" />
    <circle cx="9" cy="7" r="3" />
    <path d="M17 9a3 3 0 0 1 0 6" />
    <path d="M20 7a6 6 0 0 1 0 10" />
  </svg>
);

export const SKILL_THEMES: Record<SkillMode, SkillThemeConfig> = {
  Dictation: {
    label: "Dictation",
    color: "#0059bb",
    darkColor: "#38bdf8",
    gradientId: "dictationAnalyticsGradient",
    Icon: Headphones,
  },
  Shadowing: {
    label: "Shadowing",
    color: "#06b6d4",
    darkColor: "#22d3ee",
    gradientId: "shadowingAnalyticsGradient",
    Icon: Mic,
  },
  "Nói": {
    label: "Hội thoại AI",
    color: "#8b5cf6",
    darkColor: "#a78bfa",
    gradientId: "speakingAnalyticsGradient",
    Icon: Wand2,
  },
  "Từ vựng": {
    label: "Luyện từ vựng",
    color: "#10b981",
    darkColor: "#34d399",
    gradientId: "vocabAnalyticsGradient",
    Icon: BookOpen,
  },
  "Viết": {
    label: "Ghép câu",
    color: "#f59e0b",
    darkColor: "#fbbf24",
    gradientId: "writingAnalyticsGradient",
    Icon: Puzzle,
  },
};

export interface SkillPracticeActionMeta {
  title: string;
  ctaLabel: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
  iconBoxClass: string;
  buttonClass: string;
  linkClass: string;
}

export const SKILL_SUB_ACTIONS: Record<SkillType, SkillPracticeActionMeta> = {
  dictation: {
    title: "Luyện Nghe Chép Chính Tả",
    ctaLabel: "Nghe ngay",
    href: "/study/listening-speaking?mode=dictation",
    Icon: Headphones,
    iconBoxClass: "bg-brand-tint text-brand-text",
    buttonClass:
      "bg-brand-tint text-brand-text border border-brand-subtle hover:bg-brand hover:text-white",
    linkClass: "text-brand-text hover:text-brand",
  },
  shadowing: {
    title: "Nhại giọng Shadowing",
    ctaLabel: "Tập nói",
    href: "/study/listening-speaking?mode=shadowing",
    Icon: Mic,
    iconBoxClass: "bg-cyan-500/12 dark:bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
    buttonClass:
      "bg-cyan-50 dark:bg-cyan-950/70 text-cyan-700 dark:text-cyan-300 border border-cyan-200/80 dark:border-cyan-800/70 hover:bg-cyan-600 hover:text-white",
    linkClass: "text-cyan-700 dark:text-cyan-400 hover:text-cyan-600 dark:hover:text-cyan-300",
  },
  speaking: {
    title: "Hội thoại tự do cùng AI",
    ctaLabel: "Trò chuyện",
    href: "/ai/conversation",
    Icon: Wand2,
    iconBoxClass: "bg-purple-500/12 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400",
    buttonClass:
      "bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/70 hover:bg-purple-600 hover:text-white",
    linkClass: "text-purple-700 dark:text-purple-400 hover:text-purple-600 dark:hover:text-purple-300",
  },
  vocab: {
    title: "Luyện từ vựng phản xạ",
    ctaLabel: "Luyện ngay",
    href: "/study/practice",
    Icon: BookOpen,
    iconBoxClass: "bg-emerald-500/12 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    buttonClass:
      "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70 hover:bg-emerald-600 hover:text-white",
    linkClass: "text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300",
  },
  writing: {
    title: "Ghép câu chuẩn ngữ pháp",
    ctaLabel: "Ghép câu",
    href: "/study/sentence-builder",
    Icon: Puzzle,
    iconBoxClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    buttonClass:
      "bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/70 hover:bg-amber-500 hover:text-white",
    linkClass: "text-amber-700 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300",
  },
};
