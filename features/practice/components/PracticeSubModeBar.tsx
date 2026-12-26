"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Brain, Layers, PenLine, Link2, Puzzle, Sparkles } from "lucide-react";
import { SubMode } from "../types";

const SpeakingIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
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

export interface PracticeSubModeBarProps {
  subMode: SubMode;
  onSubModeChange: (mode: SubMode) => void;
  currentIndex?: number;
  totalWords?: number;
  includeContextualModes?: boolean;
}

export function PracticeSubModeBar({
  subMode,
  onSubModeChange,
  includeContextualModes = true,
}: PracticeSubModeBarProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const container = scrollContainerRef.current;
    const activeEl = activeTabRef.current;
    if (!container || !activeEl) return;
    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.offsetWidth / 2;
    if (typeof container.scrollTo === "function") {
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }
  }, [subMode]);

  const drillModes = [
    { id: "quiz" as SubMode, label: "Trắc nghiệm", icon: Brain },
    { id: "flashcard" as SubMode, label: "Flashcard", icon: Layers },
    { id: "writing" as SubMode, label: "Gõ từ", icon: PenLine },
    { id: "speaking" as SubMode, label: "Phát âm", icon: SpeakingIcon },
  ];

  const contextualModes = [
    { id: "match_pairs" as SubMode, label: "Nối từ", icon: Link2 },
    { id: "sentence_builder" as SubMode, label: "Ghép câu", icon: Puzzle },
    { id: "ai_coach" as SubMode, label: "AI Coach", icon: Sparkles },
  ];

  const renderModeTab = (m: {
    id: SubMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }) => {
    const Icon = m.icon;
    const isActive = subMode === m.id;
    return (
      <button
        key={m.id}
        ref={isActive ? activeTabRef : undefined}
        type="button"
        role="tab"
        aria-selected={isActive}
        onClick={() => onSubModeChange(m.id)}
        className={`relative min-h-[42px] sm:min-h-0 px-1.5 sm:px-0.5 pt-1 pb-2.5 text-[0.8125rem] sm:text-sm cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 sm:gap-2 transition-colors select-none shrink-0 ${
          isActive
            ? "text-main font-extrabold"
            : "text-sub hover:text-main font-semibold"
        }`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 transition-colors ${
            isActive ? "text-brand-text" : "text-muted-theme"
          }`}
        />
        <span>{m.label}</span>
        {isActive && (
          <motion.div
            layoutId="practiceStudioUnifiedUnderline"
            transition={{ type: "spring", stiffness: 450, damping: 32, mass: 0.8 }}
            className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand"
          />
        )}
      </button>
    );
  };

  return (
    <div
      ref={scrollContainerRef}
      role="tablist"
      aria-label="Chế độ thực hành trong Studio"
      className="flex items-center justify-start sm:justify-center gap-3.5 sm:gap-6 px-1 pr-7 sm:px-0 overflow-x-auto no-scrollbar shrink-0 border-b border-theme/70 [mask-image:linear-gradient(to_right,black_0%,black_calc(100%-24px),transparent_100%)] sm:[mask-image:none]"
    >
      {drillModes.map(renderModeTab)}
      {includeContextualModes && (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-px bg-theme shrink-0 mb-2 opacity-80"
          />
          {contextualModes.map(renderModeTab)}
        </>
      )}
    </div>
  );
}
