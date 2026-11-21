"use client";

import React, { useMemo, useState } from "react";
import { MessageSquare, Search, Shuffle, Sparkles, X, CornerDownLeft } from "lucide-react";
import type { Topic } from "../types";
import { DEFAULT_FREE_TALK_TOPIC, TOPIC_ICONS } from "../data/aiTopics";
import { getCustomTopicIdeas, getTopicSuggestions } from "../utils/topicHelpers";

interface AiConversationTopicPickerProps {
  allTopics: Topic[];
  currentTopicId: string;
  onSelectTopic: (topic: Topic) => void;
  onSelectCustomTopic: (title: string) => void;
  autoFocus?: boolean;
  externalQuery?: string;
  hideSearchInput?: boolean;
}

/**
 * Search-first topic picker: shows only a few curated suggestions at a time.
 * Any typed text can become a brand-new topic that is fed into the AI as scenario context.
 */
export function AiConversationTopicPicker({
  allTopics,
  currentTopicId,
  onSelectTopic,
  onSelectCustomTopic,
  autoFocus = true,
  externalQuery,
  hideSearchInput = false,
}: AiConversationTopicPickerProps) {
  const [query, setQuery] = useState("");
  const [seed, setSeed] = useState(0);

  const effectiveQuery = externalQuery !== undefined ? externalQuery : query;
  const cleanQuery = effectiveQuery.trim();

  const topicSuggestions = useMemo(
    () => getTopicSuggestions(allTopics, cleanQuery, currentTopicId, seed, 4),
    [allTopics, cleanQuery, currentTopicId, seed]
  );
  const customIdeas = useMemo(
    () => (cleanQuery ? [] : getCustomTopicIdeas("", seed, 3)),
    [cleanQuery, seed]
  );

  const submitCustom = (title: string) => {
    const t = title.trim();
    if (t.length < 2) return;
    onSelectCustomTopic(t);
  };

  return (
    <div className="space-y-2.5">
      {!hideSearchInput && (
        <div className="space-y-1">
          <label
            htmlFor="conv-topic-search"
            className="text-xs font-bold text-slate-700 dark:text-slate-300"
          >
            Chủ đề hội thoại
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="conv-topic-search"
              type="text"
              autoFocus={autoFocus}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && cleanQuery.length >= 2) {
                  e.preventDefault();
                  if (topicSuggestions.length === 1 && topicSuggestions[0]) {
                    onSelectTopic(topicSuggestions[0]);
                  } else {
                    submitCustom(cleanQuery);
                  }
                }
              }}
              placeholder="Gõ bất kỳ chủ đề nào: Nhà hàng, Phỏng vấn, Đi khám..."
              className="w-full h-9 pl-8 pr-8 text-xs font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa nội dung tìm kiếm"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {cleanQuery.length < 2 && currentTopicId !== DEFAULT_FREE_TALK_TOPIC.id && (
        <button
          type="button"
          onClick={() => onSelectTopic(DEFAULT_FREE_TALK_TOPIC)}
          className="w-full text-left px-2.5 py-2 rounded-xl bg-blue-50/75 hover:bg-blue-100/80 dark:bg-blue-950/40 dark:hover:bg-blue-950/60 text-[#0059bb] dark:text-sky-300 flex items-center gap-2 cursor-pointer transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span className="min-w-0">
            <span className="block text-xs font-bold truncate">
              Trò chuyện tự do (Nói mọi chủ đề)
            </span>
            <span className="block text-[11px] opacity-80 truncate">
              Muốn nói về chủ đề nào thì nói về chủ đề ấy
            </span>
          </span>
        </button>
      )}

      {cleanQuery.length >= 2 && (
        <button
          type="button"
          onClick={() => submitCustom(cleanQuery)}
          className="w-full text-left px-2.5 py-2 rounded-xl bg-blue-50/80 hover:bg-blue-100/80 dark:bg-blue-950/40 dark:hover:bg-blue-950/60 text-[#0059bb] dark:text-sky-300 flex items-center justify-between gap-2 cursor-pointer transition-colors"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-bold truncate">
              Hội thoại về &ldquo;{cleanQuery}&rdquo;
            </span>
          </span>
          <span className="text-[11px] font-semibold opacity-80 shrink-0 inline-flex items-center gap-1">
            <CornerDownLeft className="w-3 h-3" /> Enter
          </span>
        </button>
      )}

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
          {cleanQuery ? "Chủ đề có sẵn phù hợp" : "Gợi ý chủ đề"}
        </span>
        {!cleanQuery && (
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="text-[11px] font-bold text-[#0059bb] dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Shuffle className="w-3 h-3" /> Gợi ý khác
          </button>
        )}
      </div>

      <div className="space-y-0.5">
        {topicSuggestions.length === 0 ? (
          <p className="text-xs text-slate-400 font-medium px-1 py-2">
            Chưa có chủ đề sẵn khớp. Nhấn Enter để tạo hội thoại riêng với từ khóa của bạn.
          </p>
        ) : (
          topicSuggestions.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectTopic(topic)}
              className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-slate-800/60 flex items-center gap-2.5 cursor-pointer transition-colors"
            >
              <span className="shrink-0">
                {TOPIC_ICONS[topic.id] || <MessageSquare className="w-4 h-4 text-[#0059bb]" />}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  {topic.name}
                </span>
                <span className="block text-[11px] text-slate-400 font-medium truncate">
                  {topic.nameEn} · {topic.level}
                </span>
              </span>
            </button>
          ))
        )}
      </div>

      {customIdeas.length > 0 && (
        <div className="pt-1 space-y-1">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Hoặc thử tình huống mới
          </span>
          <div className="flex flex-wrap gap-1.5">
            {customIdeas.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => submitCustom(idea)}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-blue-950/50 text-slate-700 hover:text-[#0059bb] dark:text-slate-200 dark:hover:text-sky-300 text-xs font-semibold cursor-pointer transition-colors text-left"
              >
                {idea}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
