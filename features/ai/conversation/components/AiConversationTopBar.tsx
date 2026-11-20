"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  ChevronDown,
  CheckCircle2,
  Bot,
  SlidersHorizontal,
  PencilLine,
  Volume2,
  VolumeX,
  History,
} from "lucide-react";
import { Topic, AiPersona, ConversationDifficulty } from "../types";
import { TOPIC_ICONS } from "../data/aiTopics";
import { AiConversationTopicPicker } from "./AiConversationTopicPicker";

interface AiConversationTopBarProps {
  currentTopic: Topic;
  allTopics?: Topic[];
  selectedTopicId?: string;
  onSelectTopic?: (topic: Topic) => void;
  onSelectCustomTopic?: (title: string) => void;
  isFinishing?: boolean;
  onFinishConversation?: () => void;
  currentPersona?: AiPersona;
  currentDifficulty?: ConversationDifficulty;
  onOpenAiSettings?: () => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onOpenHistoryDrawer?: () => void;
  pastSessionsCount?: number;
}

export function AiConversationTopBar({
  currentTopic,
  allTopics = [],
  onSelectTopic,
  onSelectCustomTopic,
  isFinishing = false,
  onFinishConversation,
  currentPersona,
  currentDifficulty = "Beginner",
  onOpenAiSettings,
  soundEnabled = true,
  onToggleSound,
  onOpenHistoryDrawer,
  pastSessionsCount = 0,
}: AiConversationTopBarProps) {
  const [isTopicOpen, setIsTopicOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const difficultyLabel =
    currentDifficulty === "Beginner"
      ? "Dễ"
      : currentDifficulty === "Intermediate"
      ? "Vừa"
      : "Khó";

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsTopicOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const ghostBtn =
    "h-8.5 px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer";

  return (
    <div
      ref={containerRef}
      className="relative z-30 border-b border-slate-200/80 dark:border-slate-800/80 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0 bg-white dark:bg-slate-900"
    >
      {/* Left: Topic + Persona + Difficulty (flat, unboxed) */}
      <div className="flex items-center gap-1 min-w-0">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsTopicOpen(!isTopicOpen)}
            className={`${ghostBtn} text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 max-w-[260px]`}
            title="Đổi chủ đề hội thoại"
            aria-expanded={isTopicOpen}
          >
            <span className="shrink-0 flex items-center">
              {TOPIC_ICONS[currentTopic.id] || (
                <MessageSquare className="w-3.5 h-3.5 text-[#0059bb]" strokeWidth={2.2} />
              )}
            </span>
            <span className="truncate">{currentTopic.name}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                isTopicOpen ? "rotate-180 text-[#0059bb]" : ""
              }`}
              strokeWidth={2.2}
            />
          </button>

          {isTopicOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-[22rem] max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl p-3 z-50">
              <AiConversationTopicPicker
                allTopics={allTopics}
                currentTopicId={currentTopic.id}
                onSelectTopic={(topic) => {
                  setIsTopicOpen(false);
                  onSelectTopic?.(topic);
                }}
                onSelectCustomTopic={(title) => {
                  setIsTopicOpen(false);
                  onSelectCustomTopic?.(title);
                }}
              />
            </div>
          )}
        </div>

        {currentPersona && (
          <span
            className={`${ghostBtn} text-slate-700 dark:text-slate-300 cursor-default select-none`}
            title={`Huấn luyện viên AI: ${currentPersona.name} - ${currentPersona.roleTitle}`}
          >
            <Bot className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
            <span>{currentPersona.name}</span>
          </span>
        )}

        <span
          className={`${ghostBtn} text-slate-700 dark:text-slate-300 cursor-default select-none`}
          title={`Độ khó phản xạ: ${difficultyLabel}`}
        >
          <SlidersHorizontal className="w-3 h-3 text-slate-500 shrink-0" />
          <span>{difficultyLabel}</span>
        </span>

        {onOpenAiSettings && (
          <button
            type="button"
            onClick={() => {
              setIsTopicOpen(false);
              onOpenAiSettings();
            }}
            className={`${ghostBtn} text-[#0059bb] hover:bg-blue-50 dark:text-sky-400 dark:hover:bg-sky-950/40`}
            title="Thay đổi Huấn luyện viên AI & Độ khó"
          >
            <PencilLine className="w-3.5 h-3.5 shrink-0" />
            <span>Thay đổi</span>
          </button>
        )}
      </div>

      {/* Right: Studio Controls (Lightweight Ghost History & Sound + Raised 3D Evaluate) */}
      <div className="flex items-center gap-1.5 shrink-0">
        {onToggleSound && (
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? "Tắt tự động phát âm" : "Bật tự động phát âm"}
            className={`h-8.5 px-2.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              soundEnabled
                ? "text-[#0059bb] hover:bg-blue-50 dark:text-sky-400 dark:hover:bg-sky-950/40"
                : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{soundEnabled ? "Bật âm" : "Tắt âm"}</span>
          </button>
        )}

        {onOpenHistoryDrawer && (
          <button
            type="button"
            onClick={() => {
              setIsTopicOpen(false);
              onOpenHistoryDrawer();
            }}
            className="h-8.5 px-2.5 rounded-lg text-slate-600 hover:text-[#0059bb] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-sky-400 dark:hover:bg-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            title="Xem lịch sử hội thoại AI"
          >
            <History className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
            <span>Lịch sử</span>
            {pastSessionsCount > 0 && (
              <span className="text-xs font-extrabold text-[#0059bb] dark:text-sky-300 font-mono">
                ({pastSessionsCount})
              </span>
            )}
          </button>
        )}

        {onFinishConversation && (
          <button
            type="button"
            onClick={() => {
              setIsTopicOpen(false);
              onFinishConversation();
            }}
            disabled={isFinishing}
            className="h-8.5 sm:h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-70 dark:bg-emerald-600/90 dark:hover:bg-emerald-600 border-b-[3px] border-emerald-800 active:translate-y-[1px] active:border-b-[2px] text-white font-extrabold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer disabled:cursor-wait whitespace-nowrap"
            title="Hoàn thành và xem trang đánh giá chi tiết"
          >
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.4] shrink-0" />
            <span>{isFinishing ? "Đang chấm..." : "Chấm điểm"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
