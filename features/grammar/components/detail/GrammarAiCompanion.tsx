"use client";

import React from "react";
import { ArrowUpRight, Loader2, RotateCcw, Send } from "lucide-react";
import { AiSparkleAvatar } from "@/shared/components/ui/AiSparkleIcon";
import { GrammarChatMessage } from "../../types/grammarTypes";

export interface GrammarAiCompanionProps {
  topicName: string;
  chatMessages: GrammarChatMessage[];
  chatInput: string;
  setChatInput: (val: string) => void;
  chatLoading: boolean;
  onSendMessage: (text: string) => void;
  onClearChat?: () => void;
  prompts: string[];
  className?: string;
}

export function GrammarAiCompanion({
  topicName,
  chatMessages,
  chatInput,
  setChatInput,
  chatLoading,
  onSendMessage,
  onClearChat,
  prompts,
  className = "",
}: GrammarAiCompanionProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (chatInput.trim() && !chatLoading) {
        onSendMessage(chatInput);
      }
    }
  };

  return (
    <aside
      aria-label="Trợ lý AI Tutor ngữ pháp"
      className={`space-y-4 ${className}`}
    >
      {/* Unboxed Header with 4-point Diamond Mark matching AI Conversation */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <AiSparkleAvatar label="AI Tutor" isActive={chatLoading} size="sm" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white font-display">
              AI Tutor · Ngữ pháp
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Hỏi đáp trực tiếp về {topicName}
            </p>
          </div>
        </div>

        {chatMessages.length > 0 && onClearChat && (
          <button
            type="button"
            onClick={onClearChat}
            title="Xóa đoạn hội thoại"
            aria-label="Xóa hội thoại AI Tutor"
            className="h-7 px-2 rounded-lg text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Mới</span>
          </button>
        )}
      </div>

      {/* Conversation History OR Unboxed Editorial Hairline Prompt Links */}
      {chatMessages.length === 0 ? (
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Gợi ý câu hỏi nhanh
          </p>
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80 border-t border-slate-200/75 dark:border-slate-800">
            {prompts.map((promptText, idx) => (
              <button
                key={`${promptText}-${idx}`}
                type="button"
                disabled={chatLoading}
                onClick={() => onSendMessage(promptText)}
                className="w-full py-2.5 flex items-center justify-between gap-2 text-left text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-sky-400 cursor-pointer transition-colors group disabled:opacity-50"
              >
                <span className="leading-snug">{promptText}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
          {chatMessages.map((msg, idx) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={idx}
                className={`flex ${isUser ? "justify-end" : "justify-start items-start gap-2"}`}
              >
                {!isUser && <AiSparkleAvatar label="AI Tutor" size="sm" className="mt-0.5" />}
                <div
                  className={`max-w-[90%] text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? "rounded-xl px-3.5 py-2 bg-[#0059bb] text-white font-medium"
                      : "py-0.5 text-slate-800 dark:text-slate-200"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {chatLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <AiSparkleAvatar label="AI Tutor" isActive size="sm" />
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0059bb] dark:text-sky-400" />
              <span>AI Tutor đang phân tích...</span>
            </div>
          )}
        </div>
      )}

      {/* Subtle inline follow-up suggestions when thread is active */}
      {chatMessages.length > 0 && !chatLoading && (
        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
          {prompts.slice(0, 2).map((promptText, idx) => (
            <button
              key={`mini-${idx}`}
              type="button"
              onClick={() => onSendMessage(promptText)}
              className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 underline underline-offset-4 cursor-pointer transition-colors"
            >
              {promptText}
            </button>
          ))}
        </div>
      )}

      {/* Accessible Bordered Composer */}
      <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-800">
        <label
          htmlFor="grammar-ai-input"
          className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
        >
          Đặt câu hỏi ngữ pháp
        </label>
        <div className="space-y-2">
          <textarea
            id="grammar-ai-input"
            rows={2}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={chatLoading}
            placeholder="Ví dụ: Khi nào dùng câu này trong Part 5 TOEIC?"
            className="w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-sky-400 resize-none transition-colors"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              Nhấn Enter để gửi
            </span>
            <button
              type="button"
              onClick={() => onSendMessage(chatInput)}
              disabled={!chatInput.trim() || chatLoading}
              className="h-8 px-3 rounded-lg bg-[#0059bb] hover:bg-[#004696] disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              {chatLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>Hỏi AI</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
