"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Sparkles, X, Lightbulb, Languages, CheckCircle2, Volume2 } from "lucide-react";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";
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
  const dialogContainerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useDialogA11y({
    isOpen: showGuidebook,
    onClose: () => setShowGuidebook(false),
    containerRef: dialogContainerRef,
    initialFocusRef: closeButtonRef,
  });

  useEffect(() => {
    if (!showGuidebook || typeof document === "undefined") return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [showGuidebook]);

  // Semantic Folio Paper unit themes with guaranteed Light/Dark WCAG AA contrast
  const getUnitTheme = (colorTheme?: string, unitNum: number = 1) => {
    const cycleColors = ["blue", "emerald", "purple", "amber", "teal"] as const;
    const resolvedColor = colorTheme || cycleColors[(unitNum - 1) % cycleColors.length];
    switch (resolvedColor) {
      case "emerald":
        return {
          bg: "bg-emerald-accent text-[var(--color-primary-contrast)]",
          border: "border-b-4 border-[var(--color-success-lip)]",
          badge: "bg-amber-tint text-amber-text font-black",
          titleText: "text-[var(--color-primary-contrast)]",
          subtitle: "text-[var(--color-primary-contrast)]/90",
          guideBtn:
            "bg-[var(--color-primary-contrast)]/10 hover:bg-[var(--color-primary-contrast)]/20 active:bg-[var(--color-primary-contrast)]/25 text-[var(--color-primary-contrast)]",
        };
      case "purple":
        return {
          bg: "bg-[var(--color-secondary)] text-[var(--color-primary-contrast)]",
          border: "border-b-4 border-brand-lip",
          badge: "bg-amber-tint text-amber-text font-black",
          titleText: "text-[var(--color-primary-contrast)]",
          subtitle: "text-[var(--color-primary-contrast)]/90",
          guideBtn:
            "bg-[var(--color-primary-contrast)]/10 hover:bg-[var(--color-primary-contrast)]/20 active:bg-[var(--color-primary-contrast)]/25 text-[var(--color-primary-contrast)]",
        };
      case "amber":
        return {
          bg: "bg-amber-accent text-[var(--text-inverse)]",
          border: "border-b-4 border-[var(--warning-600)]",
          badge: "bg-surface text-amber-text font-black",
          titleText: "text-[var(--text-inverse)]",
          subtitle: "text-[var(--text-inverse)]/90",
          guideBtn:
            "bg-[var(--text-inverse)]/10 hover:bg-[var(--text-inverse)]/20 active:bg-[var(--text-inverse)]/25 text-[var(--text-inverse)]",
        };
      case "teal":
        return {
          bg: "bg-surface text-main border border-theme",
          border: "border-b-4 border-theme-strong",
          badge: "bg-brand-tint text-brand-text border border-brand-subtle font-black",
          titleText: "text-main",
          subtitle: "text-sub",
          guideBtn:
            "bg-canvas-subtle hover:bg-surface-hover active:bg-surface-hover border-l border-theme text-brand-text",
        };
      case "rose":
        return {
          bg: "bg-crimson-accent text-[var(--color-primary-contrast)]",
          border: "border-b-4 border-[var(--color-danger-lip)]",
          badge: "bg-amber-tint text-amber-text font-black",
          titleText: "text-[var(--color-primary-contrast)]",
          subtitle: "text-[var(--color-primary-contrast)]/90",
          guideBtn:
            "bg-[var(--color-primary-contrast)]/10 hover:bg-[var(--color-primary-contrast)]/20 active:bg-[var(--color-primary-contrast)]/25 text-[var(--color-primary-contrast)]",
        };
      case "blue":
      default:
        return {
          bg: "bg-brand text-[var(--color-primary-contrast)]",
          border: "border-b-4 border-brand-lip",
          badge: "bg-amber-tint text-amber-text font-black",
          titleText: "text-[var(--color-primary-contrast)]",
          subtitle: "text-[var(--color-primary-contrast)]/90",
          guideBtn:
            "bg-[var(--color-primary-contrast)]/10 hover:bg-[var(--color-primary-contrast)]/20 active:bg-[var(--color-primary-contrast)]/25 text-[var(--color-primary-contrast)]",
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
            ? "sticky top-[50px] sm:top-[56px] lg:top-0 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 pt-1 sm:pt-2.5 lg:pt-4 pb-1.5 sm:pb-2 bg-gradient-to-b from-[var(--color-background)] from-80% via-[var(--color-background)]/95 to-transparent select-none"
            : "relative w-full my-6 sm:my-8 select-none"
        }
      >
        {/* Duolingo Section Header Banner: Split into Unit Content & Guidebook Interactive Block */}
      <div
        className={`rounded-2xl sm:rounded-3xl ${theme.bg} ${theme.border} shadow-lg flex items-stretch overflow-hidden transition-all`}
      >
        {/* Part 1: Unit Badge, Title & (Desktop/Tablet) Pedagogical Subtitle */}
        <div className="flex-1 px-4 sm:px-6 lg:px-7 py-3.5 sm:py-5 flex flex-col justify-center space-y-0.5 sm:space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 sm:px-4 sm:py-1.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-black tracking-wider uppercase shadow-xs ${theme.badge}`}
            >
              {unitTag}
            </span>
            <h2 className={`text-base sm:text-xl lg:text-2xl font-black font-display ${theme.titleText} leading-tight`}>
              {cleanTitle}
            </h2>
          </div>
          <p className={`hidden sm:block text-sm ${theme.subtitle} font-medium leading-snug line-clamp-1`}>
            {unit.unitSubtitle}
          </p>
        </div>

        {/* Part 2: Integrated Guidebook Interactive Block */}
        <button
          type="button"
          onClick={() => setShowGuidebook(true)}
          aria-label={`Mở sổ tay hướng dẫn: ${cleanTitle}`}
          className={`w-14 sm:w-[15%] sm:min-w-[7.25rem] shrink-0 transition-all flex flex-col items-center justify-center px-2 py-2.5 sm:p-3.5 group cursor-pointer text-center select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${theme.guideBtn}`}
          title={`Mở sổ tay hướng dẫn: ${cleanTitle}`}
        >
          <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 stroke-[2.2] sm:mb-1 group-hover:scale-110 transition-transform duration-200" />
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
            className="fixed inset-0 z-[9000] bg-[var(--bg-modal-overlay)] backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in"
          >
          <div
            ref={dialogContainerRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Hướng dẫn ${unitTag}: ${cleanTitle}`}
            tabIndex={-1}
            className="bg-surface border border-theme rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[90dvh] overflow-y-auto focus:outline-none"
          >
            <div className="flex items-center justify-between pb-2 border-b border-theme gap-2">
              <div className="flex items-center gap-2 text-sm font-bold font-display text-main min-w-0">
                <Sparkles className="w-4 h-4 text-brand-text shrink-0" />
                <span className="truncate">Sổ Tay Hướng Dẫn: {unit.unitTitle}</span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setShowGuidebook(false)}
                aria-label="Đóng hướng dẫn"
                className="w-11 h-11 sm:w-10 sm:h-10 rounded-xl bg-surface-hover flex items-center justify-center text-sub hover:text-main cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-sub leading-relaxed font-sans">
              {unit.unitSubtitle}
            </p>

            {/* 1. Mục tiêu năng lực */}
            <div className="space-y-2 pt-2 border-t border-theme">
              <div className="flex items-center gap-1.5 text-xs font-bold text-main uppercase tracking-wider font-mono">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-text" />
                <span>Mục tiêu năng lực:</span>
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
              <div className="space-y-1.5 p-3 rounded-2xl bg-amber-tint border border-amber-accent/35">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-text uppercase tracking-wider font-mono">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-accent" />
                  <span>Bí quyết ngữ pháp &amp; phát âm:</span>
                </div>
                <p className="text-xs text-sub leading-relaxed font-sans">
                  {unit.guidebookGrammarTip}
                </p>
              </div>
            )}

            {/* 3. Cụm từ then chốt (Key Phrases) */}
            {unit.guidebookKeyPhrases && unit.guidebookKeyPhrases.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-theme">
                <div className="flex items-center gap-1.5 text-xs font-bold text-main uppercase tracking-wider font-mono">
                  <Languages className="w-3.5 h-3.5 text-brand-text" />
                  <span>Cụm từ then chốt (Key Phrases):</span>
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
                        className="shrink-0 w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-brand-tint hover:bg-brand/20 text-brand-text flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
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
              className="w-full min-h-[2.75rem] h-11 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-bold text-xs font-display cursor-pointer transition-colors"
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
