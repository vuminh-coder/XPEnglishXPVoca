"use client";

import React, { useRef } from "react";
import { Sparkles, Square, Mic, RotateCcw, Send } from "lucide-react";
import { SuggestedWord } from "../types";

interface AiConversationInputDockProps {
  inputText: string;
  setInputText: (text: string) => void;
  spokenText: string;
  isRecording: boolean;
  recordingTime: number;
  isSpeaking: boolean;
  isAiTyping: boolean;
  currentSuggestions: {
    words: SuggestedWord[];
    phrases: string[];
  };
  inputRef?: React.RefObject<HTMLInputElement | null>;
  isCompactKeyboard?: boolean;
  onInputFocusChange?: (focused: boolean) => void;
  onMicrophoneToggle: () => void;
  onResetSpeech: () => void;
  onSendMessage: (textToSend?: string) => void;
  onInsertWord?: (word: string) => void;
  onInsertPhrase?: (phrase: string) => void;
}

export function AiConversationInputDock({
  inputText,
  setInputText,
  spokenText,
  isRecording,
  isAiTyping,
  currentSuggestions,
  inputRef,
  isCompactKeyboard = false,
  onInputFocusChange,
  onMicrophoneToggle,
  onResetSpeech,
  onSendMessage,
  onInsertWord,
  onInsertPhrase,
}: AiConversationInputDockProps) {
  const internalInputRef = useRef<HTMLInputElement>(null);
  const resolvedInputRef = inputRef || internalInputRef;
  const hasTextToSubmit = Boolean(inputText.trim() || spokenText.trim());
  const topWords = currentSuggestions.words.slice(0, 3);
  const topPhrases = currentSuggestions.phrases.slice(0, 2);

  const handlePickPhrase = (phrase: string) => {
    if (onInsertPhrase) {
      onInsertPhrase(phrase);
    } else {
      const prepared = phrase.trim().endsWith("...")
        ? `${phrase.trim().slice(0, -3).trimEnd()} `
        : phrase.trim();
      setInputText(prepared);
    }
    requestAnimationFrame(() => resolvedInputRef.current?.focus());
  };

  const handlePickWord = (word: string) => {
    if (onInsertWord) {
      onInsertWord(word);
    } else {
      setInputText(inputText.trim() ? `${inputText.trim()} ${word}` : word);
    }
    requestAnimationFrame(() => resolvedInputRef.current?.focus());
  };

  return (
    <div
      className={`px-2.5 sm:px-6 ${
        isCompactKeyboard
          ? "pb-[max(0.5rem,env(safe-area-inset-bottom))]"
          : "pb-2"
      } sm:pb-4 pt-1.5 sm:pt-2 bg-gradient-to-t from-canvas via-canvas/95 to-transparent shrink-0 select-none`}
    >
      <div className="w-full max-w-3xl mx-auto space-y-1.5 sm:space-y-2">
        {/* Inline Suggestion Strip on Mobile (< lg; Desktop shows suggestions cleanly in Right Inspector Dock) */}
        {!isCompactKeyboard && (topPhrases.length > 0 || topWords.length > 0) && (
          <div className="lg:hidden relative">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none px-0.5 pr-6 py-0.5">
              <span className="text-xs font-bold text-brand-text shrink-0 flex items-center gap-1 pr-0.5">
                <Sparkles className="w-3.5 h-3.5" />
                Gợi ý:
              </span>

              {topPhrases.map((phrase, idx) => (
                <button
                  key={`sug_p_${idx}`}
                  type="button"
                  onClick={() => handlePickPhrase(phrase)}
                  className="min-h-[2.25rem] px-2.5 py-1 rounded-t-lg bg-transparent hover:bg-surface-hover active:bg-surface-hover border-b-2 border-brand/35 hover:border-brand text-xs font-semibold text-main hover:text-brand-text whitespace-nowrap transition-colors cursor-pointer shrink-0"
                  title={`Chèn vào ô nhập: "${phrase}"`}
                >
                  "{phrase}"
                </button>
              ))}

              {topWords.map((w, idx) => (
                <button
                  key={`sug_w_${idx}`}
                  type="button"
                  onClick={() => handlePickWord(w.word)}
                  className="min-h-[2.25rem] px-2.5 py-1 rounded-t-lg bg-transparent hover:bg-surface-hover active:bg-surface-hover border-b-2 border-amber-400/60 dark:border-amber-500/45 hover:border-amber-500 text-xs font-bold text-amber-800 dark:text-amber-300 whitespace-nowrap transition-colors cursor-pointer shrink-0 flex items-center gap-1"
                  title={w.meaning ? `${w.word} — ${w.meaning} (nhấp để chèn)` : w.word}
                >
                  <span>{w.word}</span>
                </button>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-canvas to-transparent"
            />
          </div>
        )}

        {/* Single-Layer Floating Composer Pill (Raised 3D Micro & Send) */}
        <div className="flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-surface border border-theme shadow-sm focus-within:border-brand focus-within:ring-2 focus-within:ring-[var(--color-primary-ring)] transition-all">
          <button
            type="button"
            onClick={onMicrophoneToggle}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer ${
              isRecording
                ? "bg-rose-500 hover:bg-rose-600 border-b-[3px] border-rose-700 active:translate-y-[1px] active:border-b-[2px] text-white animate-pulse shadow-sm"
                : hasTextToSubmit
                ? "bg-canvas-subtle hover:bg-surface-hover border border-theme border-b-[3px] text-main active:translate-y-[1px] active:border-b-[2px]"
                : "bg-brand hover:bg-brand-hover border-b-[3px] border-[var(--xp-brand-lip)] active:translate-y-[1px] active:border-b-[2px] text-white shadow-xs"
            }`}
            title={
              isRecording
                ? "Đang thu âm • Bấm lại Micro để DỪNG VÀ GỬI ĐI"
                : "Nhấn Micro để nói tiếng Anh"
            }
          >
            {isRecording ? (
              <Square className="w-3.5 h-3.5 fill-white" />
            ) : (
              <Mic className="w-4 h-4 stroke-[2.2]" />
            )}
          </button>

          <div className="relative flex-1 min-w-0">
            <input
              ref={resolvedInputRef}
              type="text"
              disabled={isAiTyping}
              value={isRecording ? spokenText : inputText}
              onChange={(e) => setInputText(e.target.value)}
              onFocus={() => onInputFocusChange?.(true)}
              onBlur={() => onInputFocusChange?.(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !isAiTyping) {
                  e.preventDefault();
                  onSendMessage();
                }
              }}
              placeholder={
                isAiTyping
                  ? "AI đang phản hồi..."
                  : isRecording
                  ? "Đang nghe giọng nói..."
                  : "Nhập tiếng Anh hoặc bấm Micro..."
              }
              aria-label="Nội dung hội thoại tiếng Anh"
              className={`w-full h-9 sm:h-10 bg-transparent border-0 pl-1.5 sm:pl-2 ${
                inputText || spokenText ? "pr-7" : "pr-2"
              } text-base sm:text-sm font-medium text-main placeholder:text-sub/75 focus:outline-none`}
            />
            {(inputText || spokenText) && (
              <button
                type="button"
                onClick={() => {
                  setInputText("");
                  onResetSpeech();
                }}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
                title="Xóa văn bản"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSendMessage()}
            disabled={!hasTextToSubmit || isAiTyping}
            className={`h-9 sm:h-10 px-3 sm:px-4 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shrink-0 transition-all ${
              hasTextToSubmit && !isAiTyping
                ? "bg-brand hover:bg-brand-hover border-b-[3px] border-[var(--xp-brand-lip)] active:translate-y-[1px] active:border-b-[2px] text-white font-extrabold shadow-xs cursor-pointer"
                : "bg-canvas-subtle border border-theme border-b-[2px] text-sub font-bold opacity-75 cursor-not-allowed"
            }`}
            title="Gửi câu trả lời (Phím Enter)"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Gửi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
