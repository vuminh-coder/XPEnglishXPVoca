"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";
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
  Gauge,
} from "lucide-react";
import { Topic, AiPersona, ConversationDifficulty } from "../types";
import { DEFAULT_FREE_TALK_TOPIC } from "../data/aiTopics";
import { getTopicSuggestions, normalizeSearchText } from "../utils/topicHelpers";
import {
  AiConversationTopicPicker,
  getTopicPickerViewModel,
} from "./AiConversationTopicPicker";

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
  onSelectDifficulty?: (diff: ConversationDifficulty) => void;
  speechSpeed?: number;
  onChangeSpeechSpeed?: (speed: number) => void;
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
  onSelectDifficulty,
  speechSpeed = 1.0,
  onChangeSpeechSpeed,
  soundEnabled = true,
  onToggleSound,
  onOpenHistoryDrawer,
  pastSessionsCount = 0,
}: AiConversationTopBarProps) {
  const [isEditingTopic, setIsEditingTopic] = useState(false);
  const [topicDraft, setTopicDraft] = useState("");
  const [pickerSeed, setPickerSeed] = useState(0);
  const [activeOptionId, setActiveOptionId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const comboboxContainerRef = useRef<HTMLDivElement>(null);
  const suppressFocusOpenRef = useRef(false);
  const suppressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const { options: comboboxOptions } = useMemo(
    () =>
      getTopicPickerViewModel({
        allTopics,
        currentTopicId: currentTopic.id,
        query: topicDraft,
        seed: pickerSeed,
      }),
    [allTopics, currentTopic.id, topicDraft, pickerSeed]
  );

  const resetTopicEditor = () => {
    setIsEditingTopic(false);
    setTopicDraft("");
    setActiveOptionId(null);
  };

  useEffect(() => {
    if (!isEditingTopic) return;
    const handleOutsideMouseDown = (e: MouseEvent) => {
      if (
        comboboxContainerRef.current &&
        !comboboxContainerRef.current.contains(e.target as Node)
      ) {
        resetTopicEditor();
      }
    };
    document.addEventListener("mousedown", handleOutsideMouseDown);
    return () => document.removeEventListener("mousedown", handleOutsideMouseDown);
  }, [isEditingTopic]);

  useEffect(() => {
    const clearSuppressOnIntentionalNav = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        suppressFocusOpenRef.current = false;
      }
    };
    window.addEventListener("keydown", clearSuppressOnIntentionalNav, true);
    return () => {
      window.removeEventListener("keydown", clearSuppressOnIntentionalNav, true);
      if (suppressTimerRef.current) {
        clearTimeout(suppressTimerRef.current);
      }
    };
  }, []);

  const commitTopicSelection = (applySelection: () => void) => {
    suppressFocusOpenRef.current = true;
    if (suppressTimerRef.current) {
      clearTimeout(suppressTimerRef.current);
    }
    applySelection();
    resetTopicEditor();
    inputRef.current?.blur();
    suppressTimerRef.current = setTimeout(() => {
      suppressFocusOpenRef.current = false;
      suppressTimerRef.current = null;
    }, 250);
  };

  const selectComboboxOptionById = (optionId: string): boolean => {
    const matched = comboboxOptions.find((opt) => opt.id === optionId);
    if (!matched) return false;
    commitTopicSelection(() => {
      if (matched.kind === "topic") {
        onSelectTopic?.(matched.topic);
      } else {
        onSelectCustomTopic?.(matched.title);
      }
    });
    return true;
  };

  const handleSubmitTopicDraft = () => {
    if (activeOptionId && selectComboboxOptionById(activeOptionId)) {
      return;
    }
    if (cleanDraft.length < 2) return;
    const norm = normalizeSearchText(cleanDraft);
    commitTopicSelection(() => {
      if (norm === "tu do" || norm === "tro chuyen tu do" || norm === "free talk") {
        onSelectTopic?.(DEFAULT_FREE_TALK_TOPIC);
      } else if (matchingSuggestions.length === 1 && matchingSuggestions[0]) {
        onSelectTopic?.(matchingSuggestions[0]);
      } else {
        onSelectCustomTopic?.(cleanDraft);
      }
    });
  };

  const ghostBtn =
    "h-8.5 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer";

  return (
    <div className="relative z-30 border-b border-theme px-3 xl:px-5 py-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 shrink-0 bg-surface">
      {/* Left: Inline Topic Search + Dropdown Suggestions + Persona + Difficulty */}
      <div className="flex flex-wrap items-center gap-1 xl:gap-1.5 flex-1 min-w-0">
        <div
          ref={comboboxContainerRef}
          onMouseDown={() => {
            suppressFocusOpenRef.current = false;
          }}
          onBlur={(e) => {
            if (
              isEditingTopic &&
              !comboboxContainerRef.current?.contains(e.relatedTarget as Node | null)
            ) {
              resetTopicEditor();
            }
          }}
          onKeyDown={(e) => {
            if (isEditingTopic && e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              resetTopicEditor();
              inputRef.current?.focus();
            }
          }}
          className="relative flex items-center gap-1.5 flex-1 min-w-[9.5rem] max-w-[15.5rem] 2xl:max-w-[20rem] h-9 px-2 rounded-lg hover:bg-surface-hover focus-within:bg-surface-hover focus-within:ring-1 focus-within:ring-[var(--color-primary-ring)] transition-colors"
        >
          <label
            htmlFor="conv-topic-inline-input"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sub whitespace-nowrap shrink-0 cursor-text select-none"
          >
            <Search
              className="w-3.5 h-3.5 text-brand-text shrink-0"
              strokeWidth={2}
            />
            <span>Chủ đề:</span>
          </label>

          <input
            ref={inputRef}
            id="conv-topic-inline-input"
            name="xp_studio_topic_filter"
            type="text"
            role="combobox"
            aria-expanded={isEditingTopic}
            aria-controls="conv-topic-listbox"
            aria-haspopup="listbox"
            aria-autocomplete="list"
            aria-activedescendant={
              isEditingTopic && activeOptionId ? activeOptionId : undefined
            }
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            data-form-type="other"
            data-lpignore="true"
            data-1p-ignore="true"
            value={isEditingTopic ? topicDraft : currentTopic.name}
            onFocus={() => {
              if (suppressFocusOpenRef.current) {
                inputRef.current?.blur();
                return;
              }
              setIsEditingTopic(true);
              setTopicDraft("");
              setActiveOptionId(null);
            }}
            onClick={() => {
              suppressFocusOpenRef.current = false;
              if (!isEditingTopic) {
                setIsEditingTopic(true);
                setTopicDraft("");
                setActiveOptionId(null);
              }
            }}
            onChange={(e) => {
              setIsEditingTopic(true);
              setTopicDraft(e.target.value);
              setActiveOptionId(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                if (!isEditingTopic) {
                  setIsEditingTopic(true);
                  setTopicDraft("");
                  if (comboboxOptions[0]) {
                    setActiveOptionId(comboboxOptions[0].id);
                  }
                  return;
                }
                if (comboboxOptions.length === 0) return;
                const currentIdx = activeOptionId
                  ? comboboxOptions.findIndex((o) => o.id === activeOptionId)
                  : -1;
                const nextIdx =
                  currentIdx < 0 || currentIdx >= comboboxOptions.length - 1
                    ? 0
                    : currentIdx + 1;
                setActiveOptionId(comboboxOptions[nextIdx]?.id ?? null);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (!isEditingTopic || comboboxOptions.length === 0) return;
                const currentIdx = activeOptionId
                  ? comboboxOptions.findIndex((o) => o.id === activeOptionId)
                  : -1;
                const prevIdx =
                  currentIdx <= 0 ? comboboxOptions.length - 1 : currentIdx - 1;
                setActiveOptionId(comboboxOptions[prevIdx]?.id ?? null);
              } else if (e.key === "Enter") {
                e.preventDefault();
                handleSubmitTopicDraft();
              } else if (e.key === "Escape") {
                e.preventDefault();
                resetTopicEditor();
                inputRef.current?.focus();
              }
            }}
            placeholder={`Tìm hoặc nhập mới (${currentTopic.name})...`}
            title="Nhấp để tìm, chọn từ danh sách hoặc nhập chủ đề bất kỳ (Enter để bắt đầu)"
            className="w-0 flex-1 min-w-0 h-full bg-transparent border-0 p-0 text-xs font-semibold text-main placeholder:text-muted-theme placeholder:font-normal focus:outline-none truncate"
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
                  className="w-8 h-8 inline-flex items-center justify-center rounded-md text-brand-text hover:bg-brand-tint transition-colors cursor-pointer"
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
                    setActiveOptionId(null);
                    inputRef.current?.focus();
                  } else {
                    resetTopicEditor();
                    inputRef.current?.focus();
                  }
                }}
                aria-label={topicDraft ? "Xóa chữ đã nhập" : "Đóng nhập chủ đề"}
                title={topicDraft ? "Xóa chữ" : "Đóng"}
                className="w-8 h-8 inline-flex items-center justify-center rounded-md text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Single bounded Topic Combobox Listbox */}
          {isEditingTopic && (
            <div
              onMouseDown={(e) => e.preventDefault()}
              className="absolute left-0 top-full mt-1.5 w-[min(360px,90vw)] max-h-[min(22rem,calc(100dvh-7.5rem))] overflow-y-auto overscroll-contain rounded-2xl bg-surface border border-theme shadow-xl p-3 z-[var(--z-dropdown)]"
            >
              <AiConversationTopicPicker
                allTopics={allTopics}
                currentTopicId={currentTopic.id}
                externalQuery={topicDraft}
                hideSearchInput
                listboxId="conv-topic-listbox"
                activeOptionId={activeOptionId}
                onHoverOptionId={setActiveOptionId}
                seed={pickerSeed}
                onRotateSeed={() => {
                  setPickerSeed((s) => s + 1);
                  setActiveOptionId(null);
                }}
                onSelectTopic={(topic) => {
                  commitTopicSelection(() => onSelectTopic?.(topic));
                }}
                onSelectCustomTopic={(title) => {
                  commitTopicSelection(() => onSelectCustomTopic?.(title));
                }}
              />
            </div>
          )}
        </div>

        <span
          className="h-4 w-px bg-[var(--xp-border)] mx-0.5 shrink-0"
          aria-hidden="true"
        />

        {currentPersona && (
          <button
            type="button"
            onClick={() => {
              resetTopicEditor();
              onCyclePersona?.();
            }}
            className={`${ghostBtn} bg-brand-tint border border-brand-subtle text-brand-text hover:opacity-90 active:scale-[0.98]`}
            title={`Nhấn để chuyển giọng AI (${currentPersona.name} · ${currentPersona.countryName} · ${currentPersona.accent})`}
          >
            <Bot className="w-3.5 h-3.5 text-ai-accent shrink-0" />
            <span>{currentPersona.name}</span>
          </button>
        )}

        {/* Direct 3-Value Difficulty Pills (AGENTS.md #14) */}
        {onSelectDifficulty ? (
          <div
            role="group"
            aria-label="Độ khó hội thoại"
            className="inline-flex items-center p-0.5 rounded-lg bg-canvas-subtle border border-theme shrink-0"
          >
            {(
              [
                { value: "Beginner" as ConversationDifficulty, label: "Dễ" },
                { value: "Intermediate" as ConversationDifficulty, label: "Vừa" },
                { value: "Advanced" as ConversationDifficulty, label: "Khó" },
              ] as const
            ).map((opt) => {
              const active = currentDifficulty === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    resetTopicEditor();
                    onSelectDifficulty(opt.value);
                  }}
                  className={`h-7 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-surface text-brand-text shadow-2xs border border-theme"
                      : "text-sub hover:text-main"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              resetTopicEditor();
              onCycleDifficulty?.();
            }}
            className={`${ghostBtn} text-main hover:bg-surface-hover hover:text-brand-text active:scale-[0.98]`}
            title={`Nhấn để chuyển cấp độ (hiện tại: ${difficultyLabel})`}
          >
            <SlidersHorizontal className="w-3 h-3 text-muted-theme shrink-0" />
            <span>{difficultyLabel}</span>
          </button>
        )}

        {/* Desktop AI Voice Speed Pills (AC-UX-02) */}
        {onChangeSpeechSpeed && (
          <div
            role="group"
            aria-label="Tốc độ giọng nói AI"
            className="inline-flex items-center p-0.5 rounded-lg bg-canvas-subtle border border-theme shrink-0"
            title="Chỉnh tốc độ đọc của gia sư AI"
          >
            <Gauge className="w-3 h-3 text-muted-theme ml-1.5 mr-1 shrink-0 hidden xl:block" aria-hidden="true" />
            {[0.75, 1.0, 1.25].map((spd) => {
              const active = Math.abs(speechSpeed - spd) < 0.05;
              return (
                <button
                  key={spd}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    resetTopicEditor();
                    onChangeSpeechSpeed(spd);
                  }}
                  className={`h-7 px-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    active
                      ? "bg-surface text-brand-text shadow-2xs border border-theme"
                      : "text-sub hover:text-main"
                  }`}
                >
                  {spd === 1 ? "1.0x" : `${spd}x`}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Controls + Evaluate Action */}
      <div className="flex items-center gap-1.5 shrink-0">
        {onToggleSound && (
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Tắt tự động phát âm" : "Bật tự động phát âm"}
            title={soundEnabled ? "Tắt tự động phát âm" : "Bật tự động phát âm"}
            className={`h-8.5 px-2 2xl:px-2.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              soundEnabled
                ? "text-brand-text hover:bg-brand-tint"
                : "text-sub hover:bg-surface-hover"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden 2xl:inline">{soundEnabled ? "Bật âm" : "Tắt âm"}</span>
          </button>
        )}

        {onOpenHistoryDrawer && (
          <button
            type="button"
            onClick={() => {
              resetTopicEditor();
              onOpenHistoryDrawer();
            }}
            className="h-8.5 px-2 2xl:px-2.5 rounded-lg text-sub hover:text-brand-text hover:bg-surface-hover font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            title="Xem lịch sử hội thoại AI"
          >
            <History className="w-3.5 h-3.5 text-brand-text shrink-0" />
            <span>Lịch sử</span>
            {pastSessionsCount > 0 && (
              <span className="text-xs font-semibold text-brand-text tabular-nums">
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
            className="h-9 px-3 2xl:px-3.5 rounded-lg bg-emerald-accent hover:bg-[var(--color-success-hover)] disabled:opacity-70 text-[var(--color-primary-contrast)] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-wait whitespace-nowrap"
            title="Hoàn thành và xem trang đánh giá chi tiết"
          >
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2] shrink-0" />
            <span>{isFinishing ? "Đang chấm..." : "Chấm điểm bài nói"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
