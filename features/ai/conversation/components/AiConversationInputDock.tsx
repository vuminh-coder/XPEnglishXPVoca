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
      } sm:pb-4 pt-2 border-t border-theme bg-canvas shrink-0 select-none`}
    >
      <div className="w-full max-w-3xl mx-auto space-y-2">
        {/* Mobile inline unboxed suggestions (< lg) */}
        {!isCompactKeyboard && (topPhrases.length > 0 || topWords.length > 0) && (
          <div className="lg:hidden relative">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none px-0.5 pr-4 py-0.5">
              <span className="text-xs font-semibold text-brand-text shrink-0 flex items-center gap-1 pr-0.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Gợi ý:
              </span>

              {topPhrases.map((phrase, idx) => (
                <button
                  key={`sug_p_${idx}`}
                  type="button"
                  onClick={() => handlePickPhrase(phrase)}
                  className="min-h-[2.25rem] px-2.5 py-1 rounded-t-lg bg-transparent hover:bg-surface-hover active:bg-surface-hover border-b-2 border-brand-subtle hover:border-brand text-xs font-medium text-main hover:text-brand-text whitespace-nowrap transition-colors cursor-pointer shrink-0"
                  title={`Chèn vào ô nhập: "${phrase}"`}
                >
                  &ldquo;{phrase}&rdquo;
                </button>
              ))}

              {topWords.map((w, idx) => (
                <button
                  key={`sug_w_${idx}`}
                  type="button"
                  onClick={() => handlePickWord(w.word)}
                  className="min-h-[2.25rem] px-2.5 py-1 rounded-t-lg bg-transparent hover:bg-surface-hover active:bg-surface-hover border-b-2 border-amber-accent/60 hover:border-amber-accent text-xs font-semibold text-amber-text whitespace-nowrap transition-colors cursor-pointer shrink-0 flex items-center gap-1"
                  title={w.meaning ? `${w.word} — ${w.meaning} (nhấp để chèn)` : w.word}
                >
                  <span>{w.word}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messenger-Style Single-Row Pill Composer */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMicrophoneToggle}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer active:scale-95 ${
              isRecording
                ? "bg-[var(--color-danger)] hover:bg-[var(--color-danger-hover)] text-[var(--color-primary-contrast)] animate-pulse"
                : hasTextToSubmit
                ? "bg-surface-input hover:bg-surface border border-theme text-main"
                : "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)]"
            }`}
            title={
              isRecording
                ? "Đang thu âm, bấm lại để dừng và gửi câu"
                : "Bấm Micro để nói tiếng Anh"
            }
          >
            {isRecording ? (
              <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Mic className="w-4 h-4 stroke-[2]" aria-hidden="true" />
            )}
          </button>

          <div className="flex-1 min-w-0 h-10 rounded-full bg-surface-input border border-theme focus-within:bg-surface focus-within:border-brand px-4 flex items-center gap-1.5 transition-colors">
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
                  ? "Gia sư đang trả lời..."
                  : isRecording
                  ? "Đang nghe giọng nói của bạn..."
                  : "Nhập câu trả lời bằng tiếng Anh..."
              }
              aria-label="Nội dung hội thoại tiếng Anh"
              className="flex-1 min-w-0 h-full bg-transparent border-0 p-0 text-base sm:text-sm font-normal text-main placeholder:text-muted-theme focus:outline-none"
            />
            {(inputText || spokenText) && (
              <button
                type="button"
                onClick={() => {
                  setInputText("");
                  onResetSpeech();
                }}
                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-muted-theme hover:text-crimson-text hover:bg-surface-hover transition-colors cursor-pointer shrink-0 -mr-1.5"
                title="Xóa văn bản"
                aria-label="Xóa văn bản"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSendMessage()}
            disabled={!hasTextToSubmit || isAiTyping}
            aria-label={isAiTyping ? "Đang gửi câu trả lời" : "Gửi câu trả lời"}
            className={`w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
              hasTextToSubmit && !isAiTyping
                ? "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] cursor-pointer active:scale-95"
                : "bg-surface-input border border-theme text-muted-theme cursor-not-allowed"
            }`}
            title={isAiTyping ? "Đang gửi..." : "Gửi câu trả lời (Enter)"}
          >
            <Send className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
