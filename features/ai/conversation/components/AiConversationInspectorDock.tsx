"use client";

import React from "react";
import { Target, CheckCircle2, Sparkles, Volume2, Lightbulb, Plus } from "lucide-react";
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
  onWordClick,
  onInsertPhrase,
  onSendMessage,
}: AiConversationInspectorDockProps) {
  return (
    <aside className="hidden lg:flex lg:flex-col w-[288px] xl:w-[304px] shrink-0 border-l border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 h-full min-h-0 overflow-y-auto px-4 py-4 space-y-5 scrollbar-thin select-none">
      {/* 1. MỤC TIÊU GIAO TIẾP (Flat Checklist, No Box-in-Box) */}
      <div className="space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 font-display flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
            <span>Mục tiêu giao tiếp</span>
          </h2>
          <span className="text-xs font-bold font-mono text-[#0059bb] dark:text-sky-400 tabular-nums">
            {completedGoalsCount}/{currentTopic.goals.length}
          </span>
        </div>

        <div className="space-y-1">
          {currentTopic.goals.map((goal) => {
            const isDone = completedGoalIds.includes(goal.id);
            return (
              <div
                key={goal.id}
                className={`px-2 py-2 rounded-lg flex items-start gap-2.5 transition-colors ${
                  isDone
                    ? "bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-800 dark:text-emerald-200"
                    : "text-slate-700 dark:text-slate-300"
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[2.4]" />
                  ) : (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 dark:border-slate-600 mt-0.5" />
                  )}
                </div>
                <span
                  className={`text-xs leading-snug ${
                    isDone
                      ? "font-bold text-emerald-900 dark:text-emerald-100"
                      : "font-semibold text-slate-800 dark:text-slate-200"
                  }`}
                >
                  {goal.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. TỪ VỰNG NGỮ CẢNH */}
      {currentSuggestions.words.length > 0 && (
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300 font-display uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#0059bb]" /> Từ vựng ngữ cảnh
            </span>
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              Click tra/nghe
            </span>
          </div>

          <div className="space-y-0.5">
            {currentSuggestions.words.slice(0, 3).map((w, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onWordClick(w.word)}
                className="w-full text-left px-2 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-2 cursor-pointer group"
                title={`Nghe & tra từ "${w.word}"`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#0059bb] dark:group-hover:text-sky-300 transition-colors truncate">
                    {w.word}
                  </div>
                  {w.meaning && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {w.meaning}
                    </div>
                  )}
                </div>
                <Volume2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 shrink-0 transition-colors" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. MẪU CÂU MỞ ĐẦU / GỢI Ý */}
      {currentSuggestions.phrases.length > 0 && (
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />{" "}
              {isOpeningTurn ? "Mẫu câu mở đầu" : "Mẫu câu gợi ý"}
            </span>
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              Click để chèn
            </span>
          </div>

          <div className="space-y-1.5">
            {currentSuggestions.phrases.slice(0, 2).map((ph, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => (onInsertPhrase ? onInsertPhrase(ph) : onSendMessage?.(ph))}
                title="Chèn mẫu câu vào ô nhập (chưa gửi ngay)"
                className="w-full text-left border-l-2 border-amber-400 hover:border-amber-500 hover:bg-amber-50/65 dark:hover:bg-amber-950/30 pl-2.5 pr-1.5 py-2 rounded-r-lg text-slate-800 dark:text-slate-200 transition-all flex items-center justify-between gap-2 group cursor-pointer"
              >
                <span className="text-xs font-semibold leading-snug line-clamp-2 flex-1 group-hover:text-amber-950 dark:group-hover:text-amber-100">
                  "{ph}"
                </span>
                <Plus className="w-3.5 h-3.5 text-amber-600/80 dark:text-amber-400 group-hover:text-amber-600 group-hover:scale-110 transition-all shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. MẸO GIAO TIẾP (Flat Left Accent Note) */}
      {currentTopic.advice && (
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 shrink-0">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
            <span>Mẹo giao tiếp</span>
          </span>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-l-2 border-[#0059bb]/40 dark:border-sky-400/40 pl-2.5">
            {currentTopic.advice}
          </p>
        </div>
      )}
    </aside>
  );
}
