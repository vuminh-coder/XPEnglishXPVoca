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
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-theme">
        <div className="flex items-center gap-2.5 min-w-0">
          <AiSparkleAvatar label="AI Tutor" isActive={chatLoading} size="sm" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-main font-display">
              AI Tutor · Ngữ pháp
            </h2>
            <p className="text-xs text-sub truncate">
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
            className="min-h-[2.75rem] lg:min-h-[1.75rem] px-3 lg:px-2 rounded-lg text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Mới</span>
          </button>
        )}
      </div>

      {/* Conversation History OR Unboxed Editorial Hairline Prompt Links */}
      {chatMessages.length === 0 ? (
        <div className="space-y-1.5">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme">
            Gợi ý câu hỏi nhanh
          </p>
          <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
            {prompts.map((promptText, idx) => (
              <button
                key={`${promptText}-${idx}`}
                type="button"
                disabled={chatLoading}
                onClick={() => onSendMessage(promptText)}
                className="w-full min-h-[2.75rem] lg:min-h-0 py-2.5 flex items-center justify-between gap-2 text-left text-xs sm:text-[0.8125rem] font-medium text-sub hover:text-brand-text cursor-pointer transition-colors group disabled:opacity-50"
              >
                <span className="leading-snug">{promptText}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-muted-theme group-hover:text-brand-text shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div role="log" aria-live="polite" aria-label="Lịch sử hội thoại AI Tutor" className="space-y-3 max-h-[22.5rem] overflow-y-auto pr-1">
          {chatMessages.map((msg, idx) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={idx}
                className={`flex ${isUser ? "justify-end" : "justify-start items-start gap-2"}`}
              >
                {!isUser && <AiSparkleAvatar label="AI Tutor" size="sm" className="mt-0.5" />}
                <div
                  className={`max-w-[90%] text-xs sm:text-[0.8125rem] leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? "rounded-xl px-3.5 py-2 bg-brand text-[var(--color-primary-contrast)] font-medium"
                      : "py-0.5 text-main"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {chatLoading && (
            <div role="status" aria-live="polite" className="flex items-center gap-2 text-xs text-sub">
              <AiSparkleAvatar label="AI Tutor" isActive size="sm" />
              <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-text" />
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
              className="text-xs sm:text-[0.6875rem] font-semibold text-sub hover:text-brand-text underline underline-offset-4 cursor-pointer transition-colors"
            >
              {promptText}
            </button>
          ))}
        </div>
      )}

      {/* Accessible Bordered Composer */}
      <div className="space-y-2 pt-3 border-t border-theme">
        <label
          htmlFor="grammar-ai-input"
          className="block text-xs sm:text-[0.6875rem] font-semibold text-sub"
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
            className="w-full rounded-lg bg-surface-input border border-theme px-3 py-2 text-base sm:text-sm text-main placeholder:text-muted-theme focus:outline-none focus:border-brand resize-none transition-colors"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-[0.6875rem] text-muted-theme">
              Nhấn Enter để gửi
            </span>
            <button
              type="button"
              onClick={() => onSendMessage(chatInput)}
              disabled={!chatInput.trim() || chatLoading}
              className="min-h-[2.75rem] lg:min-h-[2rem] px-3.5 lg:px-3 rounded-lg bg-brand hover:bg-brand-hover disabled:bg-surface-hover disabled:text-muted-theme text-[var(--color-primary-contrast)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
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
