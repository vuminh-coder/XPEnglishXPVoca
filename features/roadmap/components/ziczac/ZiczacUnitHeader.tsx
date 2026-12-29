"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Sparkles, X, Lightbulb, Languages, CheckCircle2, Volume2 } from "lucide-react";
import { safeSpeakText } from "@/shared/utils/mobileAudio";
import { ZiczacUnitGroup } from "../../types";

interface ZiczacUnitHeaderProps {
  unit: ZiczacUnitGroup;
  sticky?: boolean;
}

const ZiczacUnitHeaderComponent: React.FC<ZiczacUnitHeaderProps> = ({
  unit,
  sticky = true,
}) => {
  const [showGuidebook, setShowGuidebook] = useState(false);

  useEffect(() => {
    if (!showGuidebook || typeof document === "undefined") return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowGuidebook(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showGuidebook]);

  // Theme colors per unit with high-contrast text and luminous badges
  const getUnitTheme = (colorTheme?: string, unitNum: number = 1) => {
    const cycleColors = ["blue", "emerald", "purple", "amber", "teal"] as const;
    const resolvedColor = colorTheme || cycleColors[(unitNum - 1) % cycleColors.length];
    switch (resolvedColor) {
      case "blue":
        return {
          bg: "bg-brand",
          border: "border-b-[3px] border-brand-lip",
          badge: "bg-amber-300 text-amber-950 font-black",
          subtitle: "text-white/90",
          buttonBg:
            "bg-surface hover:bg-surface-hover text-brand-text border-b-2 border-theme-strong shadow-sm",
        };
      case "emerald":
        return {
          bg: "bg-emerald-600 dark:bg-emerald-700/80",
          border: "border-b-[3px] border-emerald-800 dark:border-emerald-950",
          badge: "bg-amber-300 text-amber-950 font-black",
          subtitle: "text-emerald-100 dark:text-emerald-200/90",
          buttonBg:
            "bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 border-b-2 border-slate-300 dark:border-slate-700 shadow-sm",
        };
      case "purple":
        return {
          bg: "bg-purple-600 dark:bg-purple-700/80",
          border: "border-b-[3px] border-purple-800 dark:border-purple-950",
          badge: "bg-amber-300 text-amber-950 font-black",
          subtitle: "text-purple-100 dark:text-purple-200/90",
          buttonBg:
            "bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-700 text-purple-700 dark:text-purple-300 border-b-2 border-slate-300 dark:border-slate-700 shadow-sm",
        };
      case "amber":
        return {
          bg: "bg-amber-600 dark:bg-amber-700/85",
          border: "border-b-[3px] border-amber-800 dark:border-amber-950",
          badge: "bg-white/95 dark:bg-amber-100 text-amber-950 font-black",
          subtitle: "text-amber-100 dark:text-amber-200/90",
          buttonBg:
            "bg-white dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-slate-700 text-amber-800 dark:text-amber-300 border-b-2 border-slate-300 dark:border-slate-700 shadow-sm",
        };
      case "teal":
      default:
        return {
          bg: "bg-teal-600 dark:bg-teal-700/85",
          border: "border-b-[3px] border-teal-800 dark:border-teal-950",
          badge: "bg-amber-300 text-amber-950 font-black",
          subtitle: "text-teal-100 dark:text-teal-200/90",
          buttonBg:
            "bg-white dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-slate-700 text-teal-700 dark:text-teal-300 border-b-2 border-slate-300 dark:border-slate-700 shadow-sm",
        };
      case "rose":
        return {
          bg: "bg-rose-600 dark:bg-rose-700/85",
          border: "border-b-[3px] border-rose-800 dark:border-rose-950",
          badge: "bg-amber-300 text-amber-950 font-black",
          subtitle: "text-rose-100 dark:text-rose-200/90",
          buttonBg:
            "bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-slate-700 text-rose-700 dark:text-rose-300 border-b-2 border-slate-300 dark:border-slate-700 shadow-sm",
        };
    }
  };

  const theme = getUnitTheme(unit.colorTheme, unit.unitNumber);

  // Split "Unit X: Title" into distinct Unit badge & Title
  const match = unit.unitTitle.match(/^(Unit\s+\d+)(?::\s*(.*))?$/i);
  const unitTag = match ? match[1] : `Unit ${unit.unitNumber}`;
  const cleanTitle = match && match[2] ? match[2] : unit.unitTitle;

  return (
    <>
      <div
        className={
          sticky
            ? "sticky top-[50px] sm:top-[56px] lg:top-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 pt-1 sm:pt-2 lg:pt-2.5 pb-1.5 sm:pb-2 bg-gradient-to-b from-[var(--color-background)] from-85% via-[var(--color-background)]/95 to-transparent select-none"
            : "relative w-full my-4 sm:my-6 select-none"
        }
      >
        {/* Unit Section Header Banner with concentric Guidebook button */}
      <div
        className={`rounded-2xl text-white ${theme.bg} ${theme.border} shadow-sm px-4 sm:px-5 py-2.5 sm:py-3.5 min-h-[3.875rem] sm:min-h-[4.5rem] flex items-center justify-between gap-3 overflow-hidden transition-all`}
      >
        {/* Part 1: Unit Badge, Title & (Desktop/Tablet) Pedagogical Subtitle */}
        <div className="flex-1 flex flex-col justify-center space-y-0.5 sm:space-y-1 min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 sm:px-3 sm:py-0.5 rounded-full text-xs font-black tracking-wide uppercase shadow-2xs shrink-0 ${theme.badge}`}
            >
              {unitTag}
            </span>
            <h2 className="text-[0.9375rem] sm:text-lg font-bold font-display text-white leading-snug">
              {cleanTitle}
            </h2>
          </div>
          <p className={`hidden sm:block text-xs sm:text-[0.8125rem] ${theme.subtitle} font-medium leading-snug line-clamp-1`}>
            {unit.unitSubtitle}
          </p>
        </div>

        {/* Part 2: Concentric Guidebook Pill Button */}
        <button
          type="button"
          onClick={() => setShowGuidebook(true)}
          aria-label={`Mở sổ tay hướng dẫn: ${cleanTitle}`}
          className="shrink-0 h-9 w-9 sm:h-10 sm:w-auto sm:px-3.5 rounded-xl bg-white/15 hover:bg-white/25 active:bg-white/30 active:scale-95 border border-white/20 transition-all flex items-center justify-center gap-2 text-white group cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          title={`Mở sổ tay hướng dẫn: ${cleanTitle}`}
        >
          <BookOpen className="w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-white stroke-[2.2] shrink-0 group-hover:scale-105 transition-transform duration-150" />
          <span className="hidden sm:inline text-xs font-bold font-display uppercase tracking-wider whitespace-nowrap leading-none">
            HƯỚNG DẪN
          </span>
        </button>
      </div>
      </div>

      {/* Guidebook Modal / Drawer rendered via Portal so it escapes sticky z-index stacking context */}
      {showGuidebook &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuidebook(false);
            }}
            className="fixed inset-0 z-[9000] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in"
          >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Hướng dẫn ${unitTag}: ${cleanTitle}`}
            className="bg-surface border border-theme rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-theme gap-2">
              <div className="flex items-center gap-2 text-sm sm:text-base font-bold font-display text-main min-w-0">
                <Sparkles className="w-4 h-4 text-brand-text shrink-0" />
                <span className="truncate">Sổ Tay Hướng Dẫn: {unit.unitTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowGuidebook(false)}
                aria-label="Đóng hướng dẫn"
                className="w-9 h-9 rounded-full bg-surface-input hover:bg-surface-hover flex items-center justify-center text-sub hover:text-main cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-sub leading-relaxed font-sans">
              {unit.unitSubtitle}
            </p>

            {/* 1. Mục tiêu năng lực */}
            <div className="space-y-2 pt-3 border-t border-theme">
              <div className="flex items-center gap-1.5 text-xs font-bold text-main uppercase tracking-wider font-mono">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Mục tiêu năng lực:</span>
              </div>
              <ul className="text-sm text-sub space-y-1.5 list-disc pl-4 font-sans leading-relaxed">
                {unit.guidebookObjectives && unit.guidebookObjectives.length > 0 ? (
                  unit.guidebookObjectives.map((obj, idx) => (
                    <li key={`obj-${idx}`}>{obj}</li>
                  ))
                ) : (
                  <>
                    <li>Hoàn thành {unit.steps.length} chặng rèn luyện kỹ năng độc lập.</li>
                    <li>Đạt từ 70% trở lên ở Cột Mốc Tổng Hợp để mở khóa phần thưởng.</li>
                    <li>Duy trì chuỗi học tập liên tục để tăng điểm XP nhanh nhất.</li>
                  </>
                )}
              </ul>
            </div>

            {/* 2. Mẹo ngữ pháp / Quy tắc cốt lõi */}
            {unit.guidebookGrammarTip && (
              <div className="space-y-1.5 p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider font-mono">
                  <Lightbulb className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span>Bí quyết ngữ pháp & phát âm:</span>
                </div>
                <p className="text-sm text-sub leading-relaxed font-sans">
                  {unit.guidebookGrammarTip}
                </p>
              </div>
            )}

            {/* 3. Cụm từ then chốt (Key Phrases) */}
            {unit.guidebookKeyPhrases && unit.guidebookKeyPhrases.length > 0 && (
              <div className="space-y-2.5 pt-3 border-t border-theme">
                <div className="flex items-center gap-1.5 text-xs font-bold text-main uppercase tracking-wider font-mono">
                  <Languages className="w-3.5 h-3.5 text-brand-text" />
                  <span>Cụm từ then chốt (Key Phrases):</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {unit.guidebookKeyPhrases.map((item, idx) => (
                    <div
                      key={`phrase-${idx}`}
                      className="p-3 rounded-xl bg-canvas-subtle border border-theme flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-bold text-brand-text font-display break-words">
                          {item.phrase}
                        </p>
                        <p className="text-xs sm:text-[0.8125rem] text-sub font-sans leading-snug">
                          {item.translation}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          safeSpeakText(item.phrase, { lang: "en-US", rate: 0.92 })
                        }
                        aria-label={`Nghe phát âm ${item.phrase}`}
                        title="Nghe phát âm mẫu"
                        className="shrink-0 w-9 h-9 rounded-full bg-brand-tint hover:bg-brand/20 text-brand-text flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuidebook(false)}
              className="w-full h-11 rounded-full bg-brand hover:bg-brand-hover text-white font-bold text-sm font-display cursor-pointer transition-colors"
            >
              ĐÃ HIỂU
            </button>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};

const areUnitHeaderPropsEqual = (
  prev: ZiczacUnitHeaderProps,
  next: ZiczacUnitHeaderProps
): boolean => {
  return (
    prev.unit.unitNumber === next.unit.unitNumber &&
    prev.unit.unitTitle === next.unit.unitTitle &&
    prev.unit.unitSubtitle === next.unit.unitSubtitle &&
    prev.unit.colorTheme === next.unit.colorTheme &&
    prev.sticky === next.sticky
  );
};

export const MemoizedZiczacUnitHeader = React.memo(
  ZiczacUnitHeaderComponent,
  areUnitHeaderPropsEqual
);
MemoizedZiczacUnitHeader.displayName = "MemoizedZiczacUnitHeader";

export const ZiczacUnitHeader: React.FC<ZiczacUnitHeaderProps> = Object.assign(
  function ZiczacUnitHeader(props: ZiczacUnitHeaderProps) {
    return <MemoizedZiczacUnitHeader {...props} />;
  },
  MemoizedZiczacUnitHeader
);
ZiczacUnitHeader.displayName = "ZiczacUnitHeader";
