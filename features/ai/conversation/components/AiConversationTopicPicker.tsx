"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { MessageSquare, Search, Shuffle, Sparkles, X, CornerDownLeft } from "lucide-react";
import type { Topic } from "../types";
import { DEFAULT_FREE_TALK_TOPIC, TOPIC_ICONS } from "../data/aiTopics";
import { getCustomTopicIdeas, getTopicSuggestions } from "../utils/topicHelpers";

export type TopicPickerOption =
  | { id: string; kind: "topic"; topic: Topic; group: "free" | "suggestion" }
  | { id: string; kind: "custom"; title: string; group: "query" | "idea" };

export function getTopicPickerViewModel({
  allTopics,
  currentTopicId,
  query,
  seed,
  idPrefix = "conv-topic-opt",
}: {
  allTopics: Topic[];
  currentTopicId: string;
  query: string;
  seed: number;
  idPrefix?: string;
}) {
  const cleanQuery = query.trim();
  const topicSuggestions = getTopicSuggestions(allTopics, cleanQuery, currentTopicId, seed, 4);
  const customIdeas = cleanQuery ? [] : getCustomTopicIdeas("", seed, 3);

  const options: TopicPickerOption[] = [];
  if (cleanQuery.length < 2 && currentTopicId !== DEFAULT_FREE_TALK_TOPIC.id) {
    options.push({
      id: `${idPrefix}-free-talk`,
      kind: "topic",
      topic: DEFAULT_FREE_TALK_TOPIC,
      group: "free",
    });
  }
  if (cleanQuery.length >= 2) {
    options.push({
      id: `${idPrefix}-custom-query`,
      kind: "custom",
      title: cleanQuery,
      group: "query",
    });
  }
  for (const topic of topicSuggestions) {
    options.push({
      id: `${idPrefix}-topic-${topic.id}`,
      kind: "topic",
      topic,
      group: "suggestion",
    });
  }
  customIdeas.forEach((idea, idx) => {
    options.push({
      id: `${idPrefix}-idea-${idx}`,
      kind: "custom",
      title: idea,
      group: "idea",
    });
  });

  return {
    cleanQuery,
    topicSuggestions,
    customIdeas,
    options,
  };
}

interface AiConversationTopicPickerProps {
  allTopics: Topic[];
  currentTopicId: string;
  onSelectTopic: (topic: Topic) => void;
  onSelectCustomTopic: (title: string) => void;
  autoFocus?: boolean;
  externalQuery?: string;
  hideSearchInput?: boolean;
  listboxId?: string;
  activeOptionId?: string | null;
  onHoverOptionId?: (id: string | null) => void;
  seed?: number;
  onRotateSeed?: () => void;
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
  listboxId,
  activeOptionId = null,
  onHoverOptionId,
  seed: controlledSeed,
  onRotateSeed,
}: AiConversationTopicPickerProps) {
  const [query, setQuery] = useState("");
  const [internalSeed, setInternalSeed] = useState(0);
  const listboxRef = useRef<HTMLDivElement>(null);

  const seed = controlledSeed !== undefined ? controlledSeed : internalSeed;
  const handleRotateSeed = () => {
    if (onRotateSeed) {
      onRotateSeed();
    } else {
      setInternalSeed((s) => s + 1);
    }
  };

  const effectiveQuery = externalQuery !== undefined ? externalQuery : query;
  const { cleanQuery, topicSuggestions, customIdeas, options } = useMemo(
    () =>
      getTopicPickerViewModel({
        allTopics,
        currentTopicId,
        query: effectiveQuery,
        seed,
      }),
    [allTopics, currentTopicId, effectiveQuery, seed]
  );

  useEffect(() => {
    if (!activeOptionId || !listboxRef.current) return;
    const escapedId =
      typeof CSS !== "undefined" && typeof CSS.escape === "function"
        ? CSS.escape(activeOptionId)
        : activeOptionId.replace(/["\\]/g, "\\$&");
    const activeEl = listboxRef.current.querySelector<HTMLElement>(`#${escapedId}`);
    if (activeEl && typeof activeEl.scrollIntoView === "function") {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [activeOptionId]);

  const submitCustom = (title: string) => {
    const t = title.trim();
    if (t.length < 2) return;
    onSelectCustomTopic(t);
  };

  const freeTalkOption = options.find((o) => o.group === "free");
  const customQueryOption = options.find((o) => o.group === "query");
  const suggestionOptions = options.filter(
    (o): o is Extract<TopicPickerOption, { kind: "topic" }> => o.group === "suggestion"
  );
  const ideaOptions = options.filter(
    (o): o is Extract<TopicPickerOption, { kind: "custom" }> => o.group === "idea"
  );

  return (
    <div className="space-y-2.5">
      {!hideSearchInput && (
        <div className="space-y-1">
          <label
            htmlFor="conv-topic-search"
            className="text-xs font-bold text-sub"
          >
            Chủ đề hội thoại
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="conv-topic-search"
              name="xp_modal_topic_filter"
              type="text"
              autoFocus={autoFocus}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              data-form-type="other"
              data-lpignore="true"
              data-1p-ignore="true"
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
              className={`w-full h-9 pl-9 ${
                query ? "pr-9" : "pr-4"
              } text-base sm:text-xs font-semibold bg-surface-input border border-theme rounded-full text-main placeholder:text-muted-theme focus:outline-none focus:bg-surface focus:border-brand transition-colors`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa nội dung tìm kiếm"
                className="w-7 h-7 inline-flex items-center justify-center rounded-full absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div
        ref={listboxRef}
        id={listboxId}
        role={listboxId ? "listbox" : undefined}
        aria-label={listboxId ? "Danh sách chủ đề hội thoại" : undefined}
        className="space-y-2.5"
      >
        {freeTalkOption && freeTalkOption.kind === "topic" && (
          <button
            id={freeTalkOption.id}
            type="button"
            role={listboxId ? "option" : undefined}
            aria-selected={
              listboxId ? activeOptionId === freeTalkOption.id : undefined
            }
            onMouseEnter={() => onHoverOptionId?.(freeTalkOption.id)}
            onClick={() => onSelectTopic(DEFAULT_FREE_TALK_TOPIC)}
            className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-colors ${
              activeOptionId === freeTalkOption.id
                ? "bg-brand-tint ring-1 ring-[var(--color-primary-ring)] text-brand-text"
                : "bg-brand-tint hover:bg-brand-tint/80 text-brand-text"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="min-w-0">
              <span className="block text-xs font-bold truncate">
                Trò chuyện tự do (Nói mọi chủ đề)
              </span>
              <span className="block text-xs opacity-80 truncate">
                Muốn nói về chủ đề nào thì nói về chủ đề ấy
              </span>
            </span>
          </button>
        )}

        {customQueryOption && customQueryOption.kind === "custom" && (
          <button
            id={customQueryOption.id}
            type="button"
            role={listboxId ? "option" : undefined}
            aria-selected={
              listboxId ? activeOptionId === customQueryOption.id : undefined
            }
            onMouseEnter={() => onHoverOptionId?.(customQueryOption.id)}
            onClick={() => submitCustom(cleanQuery)}
            className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 cursor-pointer transition-colors ${
              activeOptionId === customQueryOption.id
                ? "bg-brand-tint ring-1 ring-[var(--color-primary-ring)] text-brand-text"
                : "bg-brand-tint hover:bg-brand-tint/80 text-brand-text"
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="text-xs font-bold truncate">
                Hội thoại về &ldquo;{cleanQuery}&rdquo;
              </span>
            </span>
            <span className="text-xs font-semibold opacity-80 shrink-0 inline-flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" /> Enter
            </span>
          </button>
        )}

        <div
          role={listboxId ? "group" : undefined}
          aria-labelledby={listboxId ? `${listboxId}-suggestions-label` : undefined}
          className="space-y-1"
        >
          <div
            role={listboxId ? "presentation" : undefined}
            className="flex items-center justify-between gap-2 pt-0.5"
          >
            <span
              id={listboxId ? `${listboxId}-suggestions-label` : undefined}
              className="text-xs font-extrabold uppercase tracking-wider text-muted-theme"
            >
              {cleanQuery ? "Chủ đề có sẵn phù hợp" : "Gợi ý chủ đề"}
            </span>
          </div>

          <div role={listboxId ? "presentation" : undefined} className="space-y-0.5">
            {topicSuggestions.length === 0 ? (
              <p className="text-xs text-muted-theme font-medium px-1 py-2">
                Chưa có chủ đề sẵn khớp. Nhấn Enter để tạo hội thoại riêng với từ khóa của bạn.
              </p>
            ) : (
              suggestionOptions.map((opt) => {
                const { topic } = opt;
                const isSelected = activeOptionId === opt.id;
                const isCurrent = topic.id === currentTopicId;
                return (
                  <button
                    key={topic.id}
                    id={opt.id}
                    type="button"
                    role={listboxId ? "option" : undefined}
                    aria-selected={listboxId ? isSelected : undefined}
                    onMouseEnter={() => onHoverOptionId?.(opt.id)}
                    onClick={() => onSelectTopic(topic)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-brand-tint/80 ring-1 ring-[var(--color-primary-ring)]"
                        : isCurrent
                        ? "bg-surface-hover"
                        : "hover:bg-surface-hover"
                    }`}
                  >
                    <span className="shrink-0">
                      {TOPIC_ICONS[topic.id] || (
                        <MessageSquare className="w-4 h-4 text-brand-text" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-main truncate">
                        {topic.name}
                      </span>
                      <span className="block text-xs text-muted-theme font-medium truncate">
                        {topic.nameEn} · {topic.level}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {customIdeas.length > 0 && (
          <div
            role={listboxId ? "group" : undefined}
            aria-labelledby={listboxId ? `${listboxId}-ideas-label` : undefined}
            className="pt-1 space-y-1"
          >
            <span
              id={listboxId ? `${listboxId}-ideas-label` : undefined}
              className="text-xs font-extrabold uppercase tracking-wider text-muted-theme"
            >
              Hoặc thử tình huống mới
            </span>
            <div
              role={listboxId ? "presentation" : undefined}
              className="flex flex-wrap gap-1.5"
            >
              {ideaOptions.map((opt) => {
                const isSelected = activeOptionId === opt.id;
                return (
                  <button
                    key={opt.title}
                    id={opt.id}
                    type="button"
                    role={listboxId ? "option" : undefined}
                    aria-selected={listboxId ? isSelected : undefined}
                    onMouseEnter={() => onHoverOptionId?.(opt.id)}
                    onClick={() => submitCustom(opt.title)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors text-left ${
                      isSelected
                        ? "bg-brand-tint text-brand-text ring-1 ring-[var(--color-primary-ring)]"
                        : "bg-canvas-subtle hover:bg-brand-tint text-sub hover:text-brand-text"
                    }`}
                  >
                    {opt.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {!cleanQuery && (
        <div className="pt-1 border-t border-theme/60 flex items-center justify-end">
          <button
            type="button"
            onClick={handleRotateSeed}
            className="text-xs font-bold text-brand-text hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Shuffle className="w-3 h-3" /> Gợi ý khác
          </button>
        </div>
      )}
    </div>
  );
}
