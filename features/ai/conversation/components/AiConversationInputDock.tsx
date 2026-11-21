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
    <div className="px-3 sm:px-6 pb-2.5 sm:pb-4 pt-2 bg-gradient-to-t from-[#f8fafc] via-[#f8fafc]/95 to-transparent dark:from-slate-950 dark:via-slate-950/95 shrink-0 select-none">
      <div className="w-full max-w-3xl mx-auto space-y-2">
        {/* Inline Suggestion Strip Directly Above Composer Pill */}
        {(topPhrases.length > 0 || topWords.length > 0) && (
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none px-0.5 py-0.5">
            <span className="text-[11px] font-bold text-[#0059bb] dark:text-sky-400 uppercase tracking-wider shrink-0 flex items-center gap-1 pr-0.5">
              <Sparkles className="w-3 h-3" />
              Gợi ý:
            </span>

            {topPhrases.map((phrase, idx) => (
              <button
                key={`sug_p_${idx}`}
                type="button"
                onClick={() => handlePickPhrase(phrase)}
                className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/50 border border-slate-200/80 dark:border-slate-700 hover:border-[#0059bb]/50 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0059bb] dark:hover:text-sky-300 transition-colors cursor-pointer shrink-0 max-w-[230px] truncate shadow-2xs"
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
                className="px-2.5 py-1 rounded-full bg-amber-50/90 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-900/40 border border-amber-200/80 dark:border-amber-800/50 text-xs font-bold text-amber-800 dark:text-amber-200 transition-colors cursor-pointer shrink-0 flex items-center gap-1"
                title={w.meaning ? `${w.word} — ${w.meaning} (nhấp để chèn)` : w.word}
              >
                <span>{w.word}</span>
              </button>
            ))}
          </div>
        )}

        {/* Single-Layer Floating Composer Pill (Raised 3D Micro & Send) */}
        <div className="flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm focus-within:border-[#0059bb]/50 focus-within:ring-2 focus-within:ring-[#0059bb]/10 transition-all">
          <button
            type="button"
            onClick={onMicrophoneToggle}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer ${
              isRecording
                ? "bg-rose-500 hover:bg-rose-600 border-b-[3px] border-rose-700 active:translate-y-[1px] active:border-b-[2px] text-white animate-pulse shadow-sm"
                : hasTextToSubmit
                ? "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 border-b-[3px] border-b-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 active:translate-y-[1px] active:border-b-[2px]"
                : "bg-[#0059bb] hover:bg-[#004899] border-b-[3px] border-[#003b7e] active:translate-y-[1px] active:border-b-[2px] text-white shadow-xs"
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
              } text-xs sm:text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none`}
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
                ? "bg-[#0059bb] hover:bg-[#004899] border-b-[3px] border-[#003b7e] active:translate-y-[1px] active:border-b-[2px] text-white font-extrabold shadow-xs cursor-pointer"
                : "bg-slate-100 dark:bg-slate-800 border border-slate-200/80 border-b-[2px] border-b-slate-300/80 dark:border-slate-700 text-slate-400 font-bold opacity-60 cursor-not-allowed"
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
