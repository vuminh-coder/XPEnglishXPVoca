"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Sparkles, X, Lightbulb, Languages, CheckCircle2, Volume2 } from "lucide-react";
import { safeSpeakText } from "@/shared/utils/mobileAudio";
import { ZiczacUnitGroup } from "../../types";

interface ZiczacUnitHeaderProps {
  unit: ZiczacUnitGroup;
  sticky?: boolean;
  isActiveUnit?: boolean;
  completedInUnitCount?: number;
}

const ZiczacUnitHeaderComponent: React.FC<ZiczacUnitHeaderProps> = ({
  unit,
  sticky = true,
  isActiveUnit = false,
  completedInUnitCount,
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

  // Desaturated Folio tint tokens per unit (aligned with Dashboard 60-30-10 & dark mode safety)
  const getUnitTheme = (colorTheme?: string, unitNum: number = 1) => {
    const cycleColors = ["blue", "emerald", "purple", "amber", "teal"] as const;
    const resolvedColor = colorTheme || cycleColors[(unitNum - 1) % cycleColors.length];
    switch (resolvedColor) {
      case "blue":
        return {
          rail: "bg-brand",
          badge: "bg-brand-tint text-brand-text border-brand-subtle",
        };
      case "emerald":
        return {
          rail: "bg-emerald-accent",
          badge: "bg-emerald-tint text-emerald-text border-[var(--color-success)]/25",
        };
      case "purple":
        return {
          rail: "bg-purple-500 dark:bg-purple-400",
          badge:
            "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/70 dark:border-purple-800/50",
        };
      case "amber":
        return {
          rail: "bg-amber-accent",
          badge: "bg-amber-tint text-amber-text border-amber-accent/30",
        };
      case "teal":
      default:
        return {
          rail: "bg-teal-500 dark:bg-teal-400",
          badge:
            "bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200/70 dark:border-teal-800/50",
        };
      case "rose":
        return {
          rail: "bg-crimson-accent",
          badge: "bg-crimson-tint text-crimson-text border-crimson-accent/30",
        };
    }
  };

  const theme = getUnitTheme(unit.colorTheme, unit.unitNumber);

  // Split "Unit X: Title" into distinct Unit badge & Title
  const match = unit.unitTitle.match(/^(Unit\s+\d+)(?::\s*(.*))?$/i);
  const unitTag = match ? match[1] : `Unit ${unit.unitNumber}`;
  const cleanTitle = match && match[2] ? match[2] : unit.unitTitle;
  const totalInUnit = unit.steps.length;
  const hasProgressProp = typeof completedInUnitCount === "number";

  return (
    <>
      <div
        className={
          sticky
            ? "sticky top-[50px] sm:top-[56px] lg:top-0 z-20 pt-2 sm:pt-3 pb-2 bg-canvas/95 backdrop-blur-xs select-none"
            : "relative w-full my-4 sm:my-6 select-none"
        }
      >
        {/* Folio Unboxed-Desk Unit Banner: Clean paper surface with hairline accent & tonal guidebook CTA */}
        <div
          className={`relative rounded-2xl bg-surface flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5 overflow-hidden transition-colors ${
            isActiveUnit
              ? "border border-brand/45 shadow-2xs"
              : "border border-theme-strong"
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full ${theme.rail}`}
          />

          <div className="flex-1 min-w-0 pl-1.5 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums border ${theme.badge}`}
              >
                {unitTag}
              </span>
              {hasProgressProp && (
                <span className="text-xs font-medium text-muted-theme tabular-nums">
                  {completedInUnitCount}/{totalInUnit} chặng
                </span>
              )}
              {isActiveUnit && (
                <span className="text-xs font-semibold text-brand-text whitespace-nowrap">
                  · Đang học
                </span>
              )}
            </div>

            <h2 className="text-sm sm:text-base lg:text-lg font-bold font-display text-main leading-snug truncate">
              {cleanTitle}
            </h2>

            <p className="hidden sm:block text-xs text-sub font-normal leading-snug line-clamp-1">
              {unit.unitSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowGuidebook(true)}
            aria-label={`Mở sổ tay hướng dẫn: ${cleanTitle}`}
            className="h-9 px-2.5 sm:px-3.5 rounded-full bg-surface-input hover:bg-surface-hover border border-theme hover:border-theme-strong text-main text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            title={`Mở sổ tay hướng dẫn: ${cleanTitle}`}
          >
            <BookOpen className="w-4 h-4 text-brand-text stroke-[2] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline whitespace-nowrap">HƯỚNG DẪN</span>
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
            className="bg-surface border border-theme-strong rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-xl space-y-4 max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-theme gap-2">
              <div className="flex items-center gap-2 text-sm sm:text-base font-bold font-display text-main min-w-0">
                <Sparkles className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
                <span className="truncate">Sổ tay hướng dẫn: {unit.unitTitle}</span>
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

            <p className="text-xs sm:text-sm text-sub leading-relaxed font-sans">
              {unit.unitSubtitle}
            </p>

            {/* 1. Mục tiêu năng lực */}
            <div className="space-y-2 pt-2.5 border-t border-theme">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-main">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-text" aria-hidden="true" />
                <span>Mục tiêu năng lực</span>
              </div>
              <ul className="text-xs text-sub space-y-1.5 list-disc pl-4 font-sans">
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
              <div className="space-y-1.5 p-3 rounded-xl bg-amber-tint border border-amber-accent/30">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-text">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-text" aria-hidden="true" />
                  <span>Bí quyết ngữ pháp & phát âm</span>
                </div>
                <p className="text-xs text-sub leading-relaxed font-sans">
                  {unit.guidebookGrammarTip}
                </p>
              </div>
            )}

            {/* 3. Cụm từ then chốt (Key Phrases) */}
            {unit.guidebookKeyPhrases && unit.guidebookKeyPhrases.length > 0 && (
              <div className="space-y-2 pt-2.5 border-t border-theme">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-main">
                  <Languages className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
                  <span>Cụm từ then chốt (Key Phrases)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {unit.guidebookKeyPhrases.map((item, idx) => (
                    <div
                      key={`phrase-${idx}`}
                      className="p-2.5 rounded-xl bg-canvas-subtle border border-theme text-xs flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-bold text-brand-text font-display break-words">
                          {item.phrase}
                        </p>
                        <p className="text-xs text-sub font-sans">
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
                        className="shrink-0 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-brand-tint hover:bg-brand/15 text-brand-text flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuidebook(false)}
              className="w-full h-11 rounded-full bg-brand hover:bg-brand-hover text-white font-semibold text-sm font-display cursor-pointer transition-colors"
            >
              Đã hiểu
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
    prev.sticky === next.sticky &&
    prev.isActiveUnit === next.isActiveUnit &&
    prev.completedInUnitCount === next.completedInUnitCount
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
