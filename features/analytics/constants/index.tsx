import React from "react";
import { Headphones, Mic, BookOpen, Wand2, Puzzle } from "lucide-react";
import { SkillMode, SkillThemeConfig } from "../types";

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
    color: "#8b5cf6",
    darkColor: "#a78bfa",
    gradientId: "shadowingAnalyticsGradient",
    Icon: Mic,
  },
  "Nói": {
    label: "Hội thoại AI",
    color: "#10b981",
    darkColor: "#34d399",
    gradientId: "speakingAnalyticsGradient",
    Icon: Wand2,
  },
  "Từ vựng": {
    label: "Luyện từ vựng",
    color: "#f59e0b",
    darkColor: "#fbbf24",
    gradientId: "vocabAnalyticsGradient",
    Icon: BookOpen,
  },
  "Viết": {
    label: "Ghép câu",
    color: "#ec4899",
    darkColor: "#f472b6",
    gradientId: "writingAnalyticsGradient",
    Icon: Puzzle,
  },
};
