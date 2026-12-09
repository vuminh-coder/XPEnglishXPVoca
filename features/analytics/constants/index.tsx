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
    color: "var(--color-primary-text)",
    darkColor: "var(--color-primary-text)",
    gradientId: "dictationAnalyticsGradient",
    Icon: Headphones,
  },
  Shadowing: {
    label: "Shadowing",
    color: "var(--color-secondary)",
    darkColor: "var(--color-secondary)",
    gradientId: "shadowingAnalyticsGradient",
    Icon: Mic,
  },
  "Nói": {
    label: "Hội thoại AI",
    color: "var(--color-accent-ai)",
    darkColor: "var(--color-accent-ai)",
    gradientId: "speakingAnalyticsGradient",
    Icon: Wand2,
  },
  "Từ vựng": {
    label: "Luyện từ vựng",
    color: "var(--color-success-text)",
    darkColor: "var(--color-success-text)",
    gradientId: "vocabAnalyticsGradient",
    Icon: BookOpen,
  },
  "Viết": {
    label: "Ghép câu",
    color: "var(--color-warning-text)",
    darkColor: "var(--color-warning-text)",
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
    title: "Luyện nghe chép chính tả",
    ctaLabel: "Nghe ngay",
    href: "/study/listening-speaking?mode=dictation",
    Icon: Headphones,
    iconBoxClass: "bg-brand-tint text-brand-text",
    buttonClass:
      "bg-brand-tint text-brand-text border border-brand-subtle hover:bg-brand hover:text-[var(--color-primary-contrast)]",
    linkClass: "text-brand-text hover:text-brand",
  },
  shadowing: {
    title: "Nhại giọng Shadowing",
    ctaLabel: "Tập nói",
    href: "/study/listening-speaking?mode=shadowing",
    Icon: Mic,
    iconBoxClass: "bg-[var(--color-secondary-tint)] text-[var(--color-secondary)]",
    buttonClass:
      "bg-[var(--color-secondary-tint)] text-[var(--color-secondary)] border border-[var(--color-primary-border)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-primary-contrast)]",
    linkClass: "text-[var(--color-secondary)] hover:opacity-80",
  },
  speaking: {
    title: "Hội thoại tự do cùng AI",
    ctaLabel: "Trò chuyện",
    href: "/ai/conversation",
    Icon: Wand2,
    iconBoxClass: "bg-brand-tint text-[var(--color-accent-ai)]",
    buttonClass:
      "bg-brand-tint text-[var(--color-accent-ai)] border border-brand-subtle hover:bg-brand hover:text-[var(--color-primary-contrast)]",
    linkClass: "text-[var(--color-accent-ai)] hover:opacity-80",
  },
  vocab: {
    title: "Luyện từ vựng phản xạ",
    ctaLabel: "Luyện ngay",
    href: "/study/practice",
    Icon: BookOpen,
    iconBoxClass: "bg-[var(--color-success-tint)] text-[var(--color-success-text)]",
    buttonClass:
      "bg-[var(--color-success-tint)] text-[var(--color-success-text)] border border-[var(--color-success)]/30 hover:bg-[var(--color-success)] hover:text-[var(--color-primary-contrast)]",
    linkClass: "text-[var(--color-success-text)] hover:opacity-80",
  },
  writing: {
    title: "Ghép câu chuẩn ngữ pháp",
    ctaLabel: "Ghép câu",
    href: "/study/practice?tab=sentence",
    Icon: Puzzle,
    iconBoxClass: "bg-[var(--color-warning-tint)] text-[var(--color-warning-text)]",
    buttonClass:
      "bg-[var(--color-warning-tint)] text-[var(--color-warning-text)] border border-[var(--color-warning)]/30 hover:opacity-90",
    linkClass: "text-[var(--color-warning-text)] hover:opacity-80",
  },
};
