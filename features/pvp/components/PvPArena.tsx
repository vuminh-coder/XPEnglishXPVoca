"use client";

import React, { useEffect } from "react";
import { CheckCircle2, Delete, Flag, Volume2, VolumeX, XCircle } from "lucide-react";
import { Opponent, PvPGameMode, QuestionPackage } from "../types";

interface PvPArenaProps {
  currentQuestionIndex: number;
  totalQuestions: number;
  currentPackage: QuestionPackage;
  gameMode: PvPGameMode;
  timer: number;
  maxTimer: number;
  userScore: number;
  opponentScore: number;
  opponent: Opponent | null;
  opponentStatus: "thinking" | "answered_correct" | "answered_incorrect";
  userResults: (boolean | null)[];
  oppResults: (boolean | null)[];
  selectedOptionId: string | null;
  answered: boolean;
  onSelectOption: (optId: string, isCorrect: boolean) => void;
  onPlayAudio: () => void;
  onGiveUp: () => void;
  spellingInput: string;
  onRemoveLastLetter: () => void;
  scrambledLetters: string[];
  usedTileIndices?: number[];
  onLetterClick: (letter: string, tileIndex?: number) => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
}

export function PvPArena({
  currentQuestionIndex,
  totalQuestions,
  currentPackage,
  gameMode,
  timer,
  maxTimer,
  userScore,
  opponentScore,
  opponent,
  opponentStatus,
  userResults,
  oppResults,
  selectedOptionId,
  answered,
  onSelectOption,
  onPlayAudio,
  onGiveUp,
  spellingInput,
  onRemoveLastLetter,
  scrambledLetters,
  usedTileIndices = [],
  onLetterClick,
  soundEnabled = true,
  onToggleSound,
}: PvPArenaProps) {
  const timerPercentage = Math.max(0, Math.min(100, (timer / Math.max(1, maxTimer)) * 100));

  // Keyboard support: 1-4 / A-D for quiz & listening; A-Z + Backspace for spelling
  useEffect(() => {
    if (answered) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (gameMode === "spelling") {
        if (e.key === "Backspace") {
          e.preventDefault();
          onRemoveLastLetter();
          return;
        }
        const letter = e.key.toLowerCase();
        if (/^[a-z0-9]$/.test(letter)) {
          const availableIdx = scrambledLetters.findIndex(
            (ch, idx) => ch === letter && !usedTileIndices.includes(idx)
          );
          if (availableIdx !== -1) {
            e.preventDefault();
            onLetterClick(letter, availableIdx);
          }
        }
        return;
      }

      const key = e.key.toUpperCase();
      let index = -1;
      if (key === "1" || key === "A") index = 0;
      else if (key === "2" || key === "B") index = 1;
      else if (key === "3" || key === "C") index = 2;
      else if (key === "4" || key === "D") index = 3;

      if (index >= 0 && index < currentPackage.options.length) {
        e.preventDefault();
        const opt = currentPackage.options[index];
        if (opt) onSelectOption(opt.id, opt.isCorrect);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    answered,
    gameMode,
    currentPackage,
    scrambledLetters,
    usedTileIndices,
    onSelectOption,
    onLetterClick,
    onRemoveLastLetter,
  ]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Unboxed Scoreboard & Timer Strip */}
      <div className="pb-5 border-b border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Bạn
            </span>
            <span className="text-2xl font-display font-bold text-[#0059bb] dark:text-sky-400 font-mono tabular-nums">
              {userScore}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              Câu {currentQuestionIndex + 1} / {totalQuestions}
            </span>
            <span className="text-rose-500 font-bold">VS</span>
            {onToggleSound && (
              <button
                type="button"
                onClick={onToggleSound}
                aria-label="Bật/tắt âm thanh"
                className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#0059bb]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-2xl font-display font-bold text-rose-500 font-mono tabular-nums">
              {opponentScore}
            </span>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">
              {opponent?.name || "Đối thủ"} {opponent?.avatarEmoji || "🤖"}
            </span>
          </div>
        </div>

        {/* Round Dots + Live Opponent Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex gap-1.5">
            {Array.from({ length: totalQuestions }).map((_, idx) => {
              const res = userResults[idx];
              return (
                <span
                  key={`user_dot_${idx}`}
                  className={`w-2.5 h-2.5 rounded-full ${
                    idx === currentQuestionIndex
                      ? "bg-[#0059bb] ring-2 ring-[#0059bb]/30"
                      : res === true
                      ? "bg-[#10b981]"
                      : res === false
                      ? "bg-rose-500"
                      : "bg-slate-200 dark:bg-slate-800"
                  }`}
                />
              );
            })}
          </div>

          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {opponentStatus === "thinking"
              ? "Đối thủ đang trả lời..."
              : opponentStatus === "answered_correct"
              ? "Đối thủ vừa ghi điểm"
              : "Đối thủ trả lời sai"}
          </span>

          <div className="flex gap-1.5">
            {Array.from({ length: totalQuestions }).map((_, idx) => {
              const res = oppResults[idx];
              return (
                <span
                  key={`opp_dot_${idx}`}
                  className={`w-2.5 h-2.5 rounded-full ${
                    idx === currentQuestionIndex
                      ? "bg-rose-500 ring-2 ring-rose-500/30"
                      : res === true
                      ? "bg-[#10b981]"
                      : res === false
                      ? "bg-rose-500"
                      : "bg-slate-200 dark:bg-slate-800"
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Countdown Bar */}
        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              timer <= 3 ? "bg-rose-500" : timer <= 6 ? "bg-amber-500" : "bg-[#0059bb]"
            }`}
            style={{ width: `${timerPercentage}%` }}
          />
        </div>
      </div>

      {/* Focused Question Arena */}
      <div className="py-2 text-center space-y-6">
        {gameMode === "listening" ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={onPlayAudio}
              className="w-16 h-16 rounded-full bg-[#0059bb] hover:bg-[#004a9f] text-white flex items-center justify-center mx-auto transition-colors cursor-pointer"
            >
              <Volume2 className="w-7 h-7" />
            </button>
            <p className="text-xs text-slate-500 font-medium">
              Nhấn để nghe lại từ vựng (Phím 1–4 để chọn nhanh)
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {gameMode === "spelling"
                ? `Nghĩa: "${currentPackage.question.meaning}" — Ghép chữ cái thành từ đúng`
                : "Chọn nghĩa tiếng Việt chính xác (Phím 1–4 hoặc A–D)"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
              {gameMode === "spelling"
                ? "*".repeat(currentPackage.question.word.length)
                : currentPackage.question.word}
            </h2>
            {currentPackage.question.ipa && (
              <span className="text-sm font-mono text-slate-500 dark:text-slate-400 block">
                {currentPackage.question.ipa}
              </span>
            )}
          </div>
        )}

        {/* Spelling Interactive Letter Tiles */}
        {gameMode === "spelling" ? (
          <div className="space-y-5 max-w-lg mx-auto">
            <div className="min-h-12 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between px-4">
              <div className="font-mono text-xl font-bold tracking-widest text-[#0059bb] dark:text-sky-400 mx-auto uppercase">
                {spellingInput || "—"}
              </div>
              {spellingInput && !answered && (
                <button
                  type="button"
                  onClick={onRemoveLastLetter}
                  aria-label="Xóa ký tự cuối"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-rose-500 cursor-pointer"
                >
                  <Delete className="w-3.5 h-3.5" />
                  Xóa
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {scrambledLetters.map((letter, idx) => {
                const isUsed = usedTileIndices.includes(idx);
                return (
                  <button
                    key={`letter_${idx}`}
                    type="button"
                    disabled={answered || isUsed}
                    onClick={() => onLetterClick(letter, idx)}
                    className={`w-10 h-10 rounded-xl border font-mono text-base font-bold uppercase transition-all cursor-pointer ${
                      isUsed
                        ? "border-slate-200/50 dark:border-slate-800 text-slate-300 dark:text-slate-700 bg-slate-50 dark:bg-slate-900/40"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-[#0059bb] hover:text-[#0059bb]"
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
            {currentPackage.options.map((opt, optIdx) => {
              const isSelected = selectedOptionId === opt.id;
              let btnStyle =
                "bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-[#0059bb]";

              if (answered) {
                if (opt.isCorrect) {
                  btnStyle =
                    "bg-emerald-50/70 dark:bg-emerald-950/50 border-[#10b981] text-emerald-800 dark:text-emerald-300";
                } else if (isSelected && !opt.isCorrect) {
                  btnStyle =
                    "bg-rose-50/70 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-300";
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={answered}
                  onClick={() => onSelectOption(opt.id, opt.isCorrect)}
                  className={`p-4 rounded-xl border font-semibold text-sm transition-colors cursor-pointer flex items-center justify-between gap-3 ${btnStyle}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="truncate">{opt.text}</span>
                  </div>
                  {answered && opt.isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0" />
                  )}
                  {answered && isSelected && !opt.isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="pt-4 flex justify-center">
          <button
            type="button"
            onClick={onGiveUp}
            className="text-xs font-semibold text-slate-500 hover:text-rose-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Đầu hàng &amp; Thoát trận</span>
          </button>
        </div>
      </div>
    </div>
  );
}
