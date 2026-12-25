"use client";
import React, { useRef, useEffect } from "react";
import {
  Lightbulb,
  Sparkles,
  Mic,
  Award,
  Volume2,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";
import { YouTubeVideoItem } from "@/stores/videoStore";
import { resolveEffectiveDictationWord } from "../../hooks/useVideoExercises";

export interface DictationTabPaneProps {
  activeVideo: YouTubeVideoItem;
  currentSubIndex: number;
  setCurrentSubIndex: (idx: number) => void;
  activeSubIndex: number;
  dictationInput: string;
  setDictationInput: (val: string) => void;
  dictationAnswered: boolean;
  dictationCorrect: boolean | null;
  nearMissFeedback?: string | null;
  showHint: boolean;
  setShowHint: (show: boolean) => void;
  handleCheckDictation: () => void;
  handleNextDictation: () => void;
  isRecording: boolean;
  waveformBars: number[];
  shadowingScore: number | null;
  toggleShadowingRecord: () => void;
  handleSeekTo?: (seconds: number, index: number) => void;
}

export function maskDictationWord(textEn: string, dictationWord: string): string {
  if (!textEn) return "";
  if (!dictationWord) return textEn;
  const escaped = dictationWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const boundaryRegex = new RegExp(`\\b${escaped}\\b`, "gi");
  if (boundaryRegex.test(textEn)) {
    return textEn.replace(boundaryRegex, " [ _____ ] ");
  }
  const substringRegex = new RegExp(escaped, "gi");
  if (substringRegex.test(textEn)) {
    return textEn.replace(substringRegex, " [ _____ ] ");
  }
  return textEn;
}

function renderMaskedSentence(
  textEn: string,
  dictationWord: string,
  dictationAnswered: boolean,
  dictationCorrect: boolean | null
) {
  if (!textEn) return null;
  if (!dictationWord) {
    return <span className="font-display font-medium text-slate-800 dark:text-slate-100">{textEn}</span>;
  }

  const escaped = dictationWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(\\b${escaped}\\b)`, "gi");
  let parts = textEn.split(regex);

  if (parts.length <= 1) {
    const subRegex = new RegExp(`(${escaped})`, "gi");
    parts = textEn.split(subRegex);
  }

  if (parts.length <= 1) {
    return <span className="font-display font-medium text-slate-800 dark:text-slate-100">{textEn}</span>;
  }

  return (
    <span className="font-display font-medium text-main leading-relaxed text-[0.84375rem] sm:text-[0.875rem]">
      {parts.map((part, index) => {
        if (part.toLowerCase() === dictationWord.toLowerCase()) {
          if (!dictationAnswered) {
            return (
              <span
                key={index}
                className="inline-flex items-center px-2 py-0.5 mx-1 rounded-md bg-brand-tint border border-brand-subtle text-brand-text font-mono font-bold text-xs tracking-wider select-none"
              >
                [ _____ ]
              </span>
            );
          }
          if (dictationCorrect) {
            return (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2 py-0.5 mx-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 font-mono font-bold text-xs"
              >
                ✓ {part}
              </span>
            );
          }
          return (
            <span
              key={index}
              className="inline-flex items-center gap-1 px-2 py-0.5 mx-1 rounded-md bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 font-mono font-bold text-xs underline decoration-rose-400"
            >
              ✗ {part}
            </span>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </span>
  );
}

/**
 * Dictation cloze & shadowing pronunciation workbench inside the unboxed study rail.
 */
export function DictationTabPane({
  activeVideo,
  currentSubIndex,
  setCurrentSubIndex,
  dictationInput,
  setDictationInput,
  dictationAnswered,
  dictationCorrect,
  nearMissFeedback,
  showHint,
  setShowHint,
  handleCheckDictation,
  handleNextDictation,
  isRecording,
  waveformBars,
  shadowingScore,
  toggleShadowingRecord,
  handleSeekTo,
}: DictationTabPaneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const currentSub = activeVideo?.subtitles?.[currentSubIndex];
  const totalSubs = activeVideo?.subtitles?.length || 0;

  useEffect(() => {
    if (!dictationAnswered) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [currentSubIndex, dictationAnswered]);

  if (!currentSub) {
    return (
      <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Không có dữ liệu phụ đề cho bài tập này.
      </div>
    );
  }

  const jumpToSentence = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(totalSubs - 1, idx));
    const sub = activeVideo.subtitles[safeIdx];
    setCurrentSubIndex(safeIdx);
    if (sub && handleSeekTo) {
      handleSeekTo(sub.startTime, safeIdx);
    }
  };

  const progressPct = totalSubs > 0 ? Math.round(((currentSubIndex + 1) / totalSubs) * 100) : 0;
  const nearbyIndices = [currentSubIndex - 1, currentSubIndex, currentSubIndex + 1].filter(
    (idx) => idx >= 0 && idx < totalSubs
  );

  return (
    <div className="space-y-4">
      {/* 1. TOP META & SENTENCE NAVIGATION */}
      <div className="space-y-2 pb-2.5 border-b border-slate-200/75 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentSubIndex <= 0}
              onClick={() => jumpToSentence(currentSubIndex - 1)}
              aria-label="Câu trước"
              className="w-8 h-8 rounded-full border border-theme bg-surface-input/70 flex items-center justify-center text-sub hover:border-brand/50 hover:text-brand-text disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono font-bold text-main tabular-nums px-1">
              Câu {currentSubIndex + 1} / {totalSubs}
            </span>
            <button
              type="button"
              disabled={currentSubIndex >= totalSubs - 1}
              onClick={() => jumpToSentence(currentSubIndex + 1)}
              aria-label="Câu tiếp"
              className="w-8 h-8 rounded-full border border-theme bg-surface-input/70 flex items-center justify-center text-sub hover:border-brand/50 hover:text-brand-text disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {handleSeekTo && (
            <button
              type="button"
              onClick={() => handleSeekTo(currentSub.startTime, currentSubIndex)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-brand-text hover:bg-brand-tint transition-colors cursor-pointer"
              title="Nghe lại câu này trong video"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Nghe lại</span>
            </button>
          )}
        </div>

        <div className="h-1 w-full bg-canvas-subtle rounded-full overflow-hidden">
          <div
            className="h-full bg-brand transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 2. UNBOXED QUESTION PROMPT */}
      <div className="pl-3.5 border-l-2 border-brand/60 py-0.5 space-y-1.5 text-left">
        <div className="text-left font-display">
          “{renderMaskedSentence(
            currentSub.textEn || "",
            resolveEffectiveDictationWord(currentSub.textEn || "", currentSub.dictationWord),
            dictationAnswered,
            dictationCorrect
          )}”
        </div>
        {currentSub.textVn && (
          <p className="text-xs text-sub leading-relaxed font-sans">
            <strong className="font-semibold text-main mr-1">Dịch:</strong>
            <span>{currentSub.textVn}</span>
          </p>
        )}
      </div>

      {/* 3. INPUT ROW & FEEDBACK */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="dictation-input-field" className="text-xs font-bold text-main">
            Điền từ còn thiếu:
          </label>
          {showHint && resolveEffectiveDictationWord(currentSub.textEn || "", currentSub.dictationWord) && (() => {
            const effWord = resolveEffectiveDictationWord(currentSub.textEn || "", currentSub.dictationWord);
            return (
              <span className="text-xs font-mono font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Chữ cái đầu &quot;{effWord.charAt(0).toUpperCase()}&quot; ({effWord.length} ký tự)
              </span>
            );
          })()}
        </div>

        <div className="flex items-center gap-1.5 p-1.5 pl-4 rounded-full bg-surface-input border border-theme focus-within:bg-surface focus-within:border-brand transition-colors">
          <input
            ref={inputRef}
            id="dictation-input-field"
            type="text"
            value={dictationInput}
            onChange={(e) => {
              if (!dictationAnswered) setDictationInput(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                if (!dictationAnswered && dictationInput.trim()) {
                  handleCheckDictation();
                } else if (dictationAnswered) {
                  handleNextDictation();
                }
              }
            }}
            readOnly={dictationAnswered}
            autoComplete="off"
            spellCheck={false}
            placeholder="Nhập từ còn thiếu..."
            className="flex-1 min-w-0 py-1 text-base sm:text-sm font-medium text-main bg-transparent placeholder:text-muted-theme focus:outline-hidden read-only:opacity-70"
          />

          {dictationInput && !dictationAnswered && (
            <button
              type="button"
              onClick={() => {
                setDictationInput("");
                inputRef.current?.focus();
              }}
              aria-label="Xóa từ đã nhập"
              className="w-7 h-7 rounded-full inline-flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className={`w-8 h-8 rounded-full inline-flex items-center justify-center text-xs font-bold transition-colors cursor-pointer shrink-0 ${
              showHint
                ? "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400"
                : "text-muted-theme hover:text-amber-600 hover:bg-amber-50/70 dark:hover:bg-amber-950/30"
            }`}
            title={showHint ? "Ẩn gợi ý" : "Xem gợi ý ký tự đầu"}
            aria-label="Gợi ý"
          >
            <Lightbulb className="w-4 h-4" />
          </button>

          {!dictationAnswered ? (
            <button
              type="button"
              onClick={handleCheckDictation}
              disabled={!dictationInput.trim()}
              className="h-8 px-4 rounded-full bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer font-sans"
            >
              <span>Kiểm tra</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNextDictation}
              className="h-8 px-4 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer font-sans"
            >
              <span>Câu tiếp theo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {dictationAnswered && (
          <div
            className={`pl-3 py-1.5 border-l-2 text-xs font-semibold ${
              dictationCorrect
                ? "border-emerald-500 text-emerald-700 dark:text-emerald-300"
                : "border-rose-500 text-rose-700 dark:text-rose-300"
            }`}
          >
            <div className="flex items-center gap-1.5">
              {dictationCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Chính xác! Bắt âm rất chuẩn.</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>
                    Chưa đúng. Đáp án:{" "}
                    <strong className="font-mono text-rose-900 dark:text-rose-200 underline underline-offset-2 ml-1">
                      {resolveEffectiveDictationWord(currentSub.textEn || "", currentSub.dictationWord)}
                    </strong>
                    {nearMissFeedback && (
                      <span className="block text-[0.6875rem] font-medium text-amber-700 dark:text-amber-300 mt-1">
                        {nearMissFeedback}
                      </span>
                    )}
                  </span>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. UNBOXED HAIRLINE SHADOWING ROW WITH LIVE WAVEFORM */}
      <div className="pt-3 border-t border-slate-200/75 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={toggleShadowingRecord}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 border ${
                isRecording
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-surface text-main border-theme hover:text-rose-600 hover:border-rose-300"
              }`}
              title={isRecording ? "Dừng ghi âm và chấm điểm" : "Bắt đầu đọc nhại theo video"}
            >
              <Mic className={`w-3.5 h-3.5 ${isRecording ? "text-white" : "text-rose-500"}`} />
              <span>{isRecording ? "Dừng ghi" : "Ghi âm nhại"}</span>
            </button>

            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {isRecording ? "Đang lắng nghe..." : "Đọc nhại câu & chấm điểm"}
            </span>
          </div>

          {isRecording && (
            <div className="flex items-end gap-0.5 h-5 shrink-0" aria-hidden="true">
              {waveformBars.map((bar, idx) => (
                <span
                  key={idx}
                  className="w-1 rounded-full bg-rose-500 transition-all duration-100"
                  style={{ height: `${Math.max(20, bar)}%` }}
                />
              ))}
            </div>
          )}

          {!isRecording && shadowingScore !== null && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-mono text-xs font-bold shrink-0 tabular-nums">
              <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{shadowingScore}/100</span>
            </span>
          )}
        </div>

        {/* Nearby Sentences Context Switcher */}
        <div className="pt-2.5 border-t border-slate-200/75 dark:border-slate-800 space-y-1.5">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Ngữ cảnh lân cận
          </p>
          <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
            {nearbyIndices.map((idx) => {
              const item = activeVideo.subtitles[idx];
              const isCur = idx === currentSubIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpToSentence(idx)}
                  className={`w-full py-1.5 px-1 text-left text-xs flex items-baseline gap-2 transition-colors cursor-pointer ${
                    isCur
                      ? "font-semibold text-brand-text"
                      : "text-sub hover:text-main"
                  }`}
                >
                  <span className="font-mono text-[0.6875rem] shrink-0 tabular-nums">#{idx + 1}</span>
                  <span className="truncate">{item.textEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
