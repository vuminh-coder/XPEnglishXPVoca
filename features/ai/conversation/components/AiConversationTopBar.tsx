"use client";

import React, { useState, useRef, useMemo } from "react";
import {
  Search,
  CheckCircle2,
  Bot,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  History,
  CornerDownLeft,
  X,
} from "lucide-react";
import { Topic, AiPersona, ConversationDifficulty } from "../types";
import { DEFAULT_FREE_TALK_TOPIC } from "../data/aiTopics";
import { getTopicSuggestions, normalizeSearchText } from "../utils/topicHelpers";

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
  onCyclePersona?: () => void;
  onCycleDifficulty?: () => void;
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
  onCyclePersona,
  onCycleDifficulty,
  soundEnabled = true,
  onToggleSound,
  onOpenHistoryDrawer,
  pastSessionsCount = 0,
}: AiConversationTopBarProps) {
  const [isEditingTopic, setIsEditingTopic] = useState(false);
  const [topicDraft, setTopicDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const difficultyLabel =
    currentDifficulty === "Beginner"
      ? "Dễ"
      : currentDifficulty === "Intermediate"
      ? "Vừa"
      : "Khó";

  const cleanDraft = topicDraft.trim();
  const matchingSuggestions = useMemo(
    () =>
      cleanDraft
        ? getTopicSuggestions(allTopics, cleanDraft, currentTopic.id, 0, 4)
        : [],
    [allTopics, cleanDraft, currentTopic.id]
  );

  const resetTopicEditor = () => {
    setIsEditingTopic(false);
    setTopicDraft("");
  };

  const handleSubmitTopicDraft = () => {
    if (cleanDraft.length < 2) return;
    const norm = normalizeSearchText(cleanDraft);
    if (norm === "tu do" || norm === "tro chuyen tu do" || norm === "free talk") {
      onSelectTopic?.(DEFAULT_FREE_TALK_TOPIC);
    } else if (matchingSuggestions.length === 1 && matchingSuggestions[0]) {
      onSelectTopic?.(matchingSuggestions[0]);
    } else {
      onSelectCustomTopic?.(cleanDraft);
    }
    resetTopicEditor();
    inputRef.current?.blur();
  };

  const ghostBtn =
    "h-8.5 px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer";

  return (
    <div className="relative z-30 border-b border-slate-200/80 dark:border-slate-800/80 px-3 xl:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0 bg-white dark:bg-slate-900">
      {/* Left: Unboxed Inline Topic Search + Persona + Difficulty */}
      <div className="flex items-center gap-1 xl:gap-1.5 flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-1 min-w-0 max-w-[320px] h-8.5 px-2.5 rounded-lg hover:bg-slate-100/80 focus-within:bg-slate-100/90 dark:hover:bg-slate-800/60 dark:focus-within:bg-slate-800/80 transition-colors">
          <label
            htmlFor="conv-topic-inline-input"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0 cursor-text select-none"
          >
            <Search
              className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0"
              strokeWidth={2.2}
            />
            <span>Chủ đề:</span>
          </label>

          <input
            ref={inputRef}
            id="conv-topic-inline-input"
            type="text"
            value={isEditingTopic ? topicDraft : currentTopic.name}
            onFocus={() => {
              setIsEditingTopic(true);
              setTopicDraft("");
            }}
            onChange={(e) => {
              setIsEditingTopic(true);
              setTopicDraft(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSubmitTopicDraft();
              } else if (e.key === "Escape") {
                e.preventDefault();
                resetTopicEditor();
                inputRef.current?.blur();
              }
            }}
            onBlur={() => {
              resetTopicEditor();
            }}
            placeholder="Tìm hoặc nhập chủ đề..."
            title="Nhấp để tìm hoặc nhập chủ đề bất kỳ (Enter để bắt đầu)"
            className="flex-1 min-w-0 bg-transparent border-0 p-0 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 placeholder:font-medium focus:outline-none"
          />

          {isEditingTopic && (
            <div className="flex items-center gap-0.5 shrink-0">
              {cleanDraft.length >= 2 && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleSubmitTopicDraft}
                  aria-label="Áp dụng chủ đề"
                  title="Áp dụng chủ đề (Enter)"
                  className="p-1 rounded-md text-[#0059bb] hover:bg-blue-50 dark:text-sky-400 dark:hover:bg-sky-950/50 transition-colors cursor-pointer"
                >
                  <CornerDownLeft className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  if (topicDraft) {
                    setTopicDraft("");
                    inputRef.current?.focus();
                  } else {
                    resetTopicEditor();
                    inputRef.current?.blur();
                  }
                }}
                aria-label={topicDraft ? "Xóa chữ đã nhập" : "Đóng nhập chủ đề"}
                title={topicDraft ? "Xóa chữ" : "Đóng"}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <span
          className="h-4 w-px bg-slate-200/80 dark:bg-slate-800 mx-0.5 shrink-0"
          aria-hidden="true"
        />

        {currentPersona && (
          <button
            type="button"
            onClick={() => {
              resetTopicEditor();
              onCyclePersona?.();
            }}
            className={`${ghostBtn} text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 hover:text-[#0059bb] dark:hover:bg-slate-800/70 dark:hover:text-sky-400 active:scale-[0.98]`}
            title={`Nhấn để chuyển giọng AI (${currentPersona.name} · ${currentPersona.countryName} · ${currentPersona.accent})`}
          >
            <Bot className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
            <span>{currentPersona.name}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            resetTopicEditor();
            onCycleDifficulty?.();
          }}
          className={`${ghostBtn} text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 hover:text-[#0059bb] dark:hover:bg-slate-800/70 dark:hover:text-sky-400 active:scale-[0.98]`}
          title={`Nhấn để chuyển cấp độ (hiện tại: ${difficultyLabel})`}
        >
          <SlidersHorizontal className="w-3 h-3 text-slate-500 shrink-0" />
          <span>{difficultyLabel}</span>
        </button>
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
            <span className="hidden xl:inline">{soundEnabled ? "Bật âm" : "Tắt âm"}</span>
          </button>
        )}

        {onOpenHistoryDrawer && (
          <button
            type="button"
            onClick={() => {
              resetTopicEditor();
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
              resetTopicEditor();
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
