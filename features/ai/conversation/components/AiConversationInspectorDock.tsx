"use client";

import React from "react";
import { Target, CheckCircle2, Sparkles, Volume2, Lightbulb, Plus } from "lucide-react";
import { topDown } from "@/shared/lib/topDown";
import { ConversationInspectorSkeleton } from "./skeletons";
import { Topic, SuggestedWord } from "../types";

interface AiConversationInspectorDockProps {
  currentTopic: Topic;
  completedGoalIds: string[];
  completedGoalsCount: number;
  currentSuggestions: {
    words: SuggestedWord[];
    phrases: string[];
  };
  isOpeningTurn?: boolean;
  embeddedInModal?: boolean;
  isHydrating?: boolean;
  onWordClick: (word: string) => void;
  onInsertPhrase?: (phrase: string) => void;
  onSendMessage?: (phrase: string) => void;
}

export function AiConversationInspectorDock({
  currentTopic,
  completedGoalIds,
  completedGoalsCount,
  currentSuggestions,
  isOpeningTurn = false,
  embeddedInModal = false,
  isHydrating = false,
  onWordClick,
  onInsertPhrase,
  onSendMessage,
}: AiConversationInspectorDockProps) {
  const show = topDown([isHydrating, isHydrating, isHydrating, isHydrating]);
  return (
    <aside
      className={
        embeddedInModal
          ? "flex flex-col w-full space-y-5 select-none"
          : "hidden lg:flex lg:flex-col w-[18rem] xl:w-[19rem] shrink-0 border-l border-theme bg-surface h-full min-h-0 overflow-y-auto px-4 py-4 space-y-5 scrollbar-thin select-none"
      }
    >
      {/* 1. Mục tiêu cuộc hội thoại (Sentence-case, flat checklist) */}
      <div className="space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-theme">
          <h2 className="text-xs font-semibold text-main flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
            <span>Mục tiêu cuộc hội thoại</span>
          </h2>
          <span className="text-xs font-semibold text-brand-text tabular-nums">
            {completedGoalsCount}/{currentTopic.goals.length}
          </span>
        </div>

        {!show(0) ? (
          <ConversationInspectorSkeleton sectionOnly="goals" />
        ) : (
          <div className="space-y-1 animate-section-reveal">
            {currentTopic.goals.map((goal) => {
              const isDone = completedGoalIds.includes(goal.id);
              return (
                <div
                  key={goal.id}
                  className={`px-2 py-2 rounded-lg flex items-start gap-2.5 transition-colors ${
                    isDone ? "bg-emerald-tint text-emerald-text" : "text-sub"
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-text stroke-[2.2]" aria-hidden="true" />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border border-theme-strong mt-0.5" />
                    )}
                  </div>
                  <span
                    className={`text-xs leading-snug ${
                      isDone ? "font-semibold text-emerald-text" : "font-medium text-main"
                    }`}
                  >
                    {goal.name}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Từ vựng ngữ cảnh */}
      {currentSuggestions.words.length > 0 && (
        <div className="pt-4 border-t border-theme space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-main flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
              <span>Từ vựng ngữ cảnh</span>
            </span>
            <span className="text-xs font-normal text-muted-theme">
              Click tra/nghe
            </span>
          </div>

          {!show(1) ? (
            <ConversationInspectorSkeleton sectionOnly="vocab" />
          ) : (
            <div className="space-y-0.5 animate-section-reveal">
              {currentSuggestions.words.slice(0, 3).map((w, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onWordClick(w.word)}
                  className="w-full text-left px-2 py-2 rounded-lg hover:bg-surface-hover transition-colors flex items-center justify-between gap-2 cursor-pointer group"
                  title={`Nghe và tra từ "${w.word}"`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-main group-hover:text-brand-text transition-colors truncate font-display">
                      {w.word}
                    </div>
                    {w.meaning && (
                      <div className="text-xs text-sub truncate mt-0.5">
                        {w.meaning}
                      </div>
                    )}
                  </div>
                  <Volume2 className="w-3.5 h-3.5 text-muted-theme group-hover:text-brand-text shrink-0 transition-colors" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Mẫu câu gợi ý */}
      {currentSuggestions.phrases.length > 0 && (
        <div className="pt-4 border-t border-theme space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-main flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-text" aria-hidden="true" />
              <span>{isOpeningTurn ? "Mẫu câu mở đầu" : "Mẫu câu gợi ý"}</span>
            </span>
            <span className="text-xs font-normal text-muted-theme">
              Click để chèn
            </span>
          </div>

          {!show(2) ? (
            <ConversationInspectorSkeleton sectionOnly="phrases" />
          ) : (
            <div className="space-y-1.5 animate-section-reveal">
              {currentSuggestions.phrases.slice(0, 2).map((ph, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => (onInsertPhrase ? onInsertPhrase(ph) : onSendMessage?.(ph))}
                  title="Chèn mẫu câu vào ô nhập (chưa gửi ngay)"
                  className="w-full text-left border-l-2 border-amber-accent hover:bg-amber-tint/50 pl-2.5 pr-1.5 py-2 rounded-r-lg text-main transition-colors flex items-center justify-between gap-2 group cursor-pointer"
                >
                  <span className="text-xs font-medium leading-snug line-clamp-2 flex-1 font-display">
                    &ldquo;{ph}&rdquo;
                  </span>
                  <Plus className="w-3.5 h-3.5 text-amber-text shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. Mẹo giao tiếp */}
      {currentTopic.advice && (
        <div className="pt-4 border-t border-theme space-y-1.5 shrink-0">
          <span className="text-xs font-semibold text-main flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
            <span>Mẹo giao tiếp</span>
          </span>
          {!show(3) ? (
            <ConversationInspectorSkeleton sectionOnly="advice" />
          ) : (
            <p className="text-xs text-sub leading-relaxed border-l-2 border-brand pl-2.5 animate-section-reveal">
              {currentTopic.advice}
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
