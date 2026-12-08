"use client";

import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  Headphones,
  Mic,
  Star,
  Maximize2,
  Minimize2,
  Keyboard,
  X,
} from "lucide-react";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";
import { formatLevelBadge } from "./InteractiveTranscriptSidebar";
import { isLikelyVideoLessonId } from "./AdaptiveMediaSkeletons";

interface StudioTopHeaderProps {
  title: string;
  level?: string;
  currentMode: "listening" | "dictation" | "shadowing";
  onModeChange?: (mode: "dictation" | "shadowing") => void;
  lessonQueryId: string | number;
  isVideoLesson?: boolean;
  isVideo?: boolean;
  isBookmarked?: boolean;
  accent?: string;
  onAccentChange?: (accent: string) => void;
  showAccentSwitcher?: boolean;
  onToggleBookmark?: () => void;
  onBack: () => void;
  rightExtraActions?: React.ReactNode;
}

export function StudioTopHeader({
  title,
  level = "B2",
  currentMode,
  onModeChange,
  lessonQueryId,
  isVideoLesson: isVideoLessonProp,
  isVideo: isVideoProp,
  isBookmarked = false,
  accent = "en-US",
  onAccentChange,
  showAccentSwitcher = true,
  onToggleBookmark,
  onBack,
  rightExtraActions,
}: StudioTopHeaderProps) {
  const isListening = currentMode === "listening" || currentMode === "dictation";
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showKeyboardModal, setShowKeyboardModal] = useState(false);

  const isVideoLesson = Boolean(
    isVideoLessonProp ?? isVideoProp ?? isLikelyVideoLessonId(String(lessonQueryId))
  );

  const dictationTargetUrl = isVideoLesson
    ? `/study/listening-speaking/video?mode=dictation&id=${lessonQueryId}`
    : `/study/listening-speaking/audio?mode=dictation&id=${lessonQueryId}`;

  const shadowingTargetUrl = isVideoLesson
    ? `/study/listening-speaking/video?mode=shadowing&id=${lessonQueryId}`
    : `/study/listening-speaking/audio?mode=shadowing&id=${lessonQueryId}`;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const keyboardModalRef = useRef<HTMLDivElement>(null);

  useDialogA11y({
    isOpen: showKeyboardModal,
    onClose: () => setShowKeyboardModal(false),
    containerRef: keyboardModalRef,
  });

  return (
    <div className="relative z-30 w-full px-3.5 sm:px-5 lg:px-6 h-14 bg-navbar/95 backdrop-blur-md border-b border-theme flex items-center justify-between gap-2 sm:gap-4 min-w-0 select-none">
      {/* 1. Left side: Back button, Level Badge, Title, Bookmark, Mode Switcher & Accent Switcher */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 h-full overflow-hidden">
        <button
          type="button"
          onClick={onBack}
          className="h-8 px-2 -ml-1 rounded-xl text-sub hover:text-brand-text hover:bg-surface-hover transition-colors cursor-pointer shrink-0 active:scale-95 flex items-center gap-1.5 font-bold text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          title="Quay lại danh sách bài học"
          aria-label="Quay lại danh sách bài học"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
          <span className="hidden sm:inline">Quay lại</span>
        </button>

        {level && (
          <span className="text-xs font-bold font-mono text-brand-text shrink-0 pl-2 sm:pl-2.5 border-l border-theme leading-none">
            {formatLevelBadge(level)}
          </span>
        )}

        <h1
          className="text-sm sm:text-base lg:text-[0.9375rem] font-bold font-display text-main truncate min-w-0 max-w-[7.1875rem] min-[380px]:max-w-[11.25rem] sm:max-w-none"
          title={title}
        >
          {title}
        </h1>

        {onToggleBookmark && (
          <button
            type="button"
            onClick={onToggleBookmark}
            className="p-1.5 rounded-xl text-muted-theme hover:text-amber-text hover:bg-surface-hover transition-colors shrink-0 cursor-pointer hidden sm:inline-flex"
            title={isBookmarked ? "Bỏ lưu câu" : "Lưu câu yêu thích"}
            aria-label={isBookmarked ? "Bỏ lưu câu" : "Lưu câu yêu thích"}
          >
            <Star
              className={`w-4 h-4 ${
                isBookmarked
                  ? "text-amber-text fill-current"
                  : ""
              }`}
            />
          </button>
        )}

        {/* Mode Switcher — 0ms In-Place Switcher (or Link fallback) accessible on both Mobile & Desktop */}
        <div
          role={onModeChange ? "tablist" : "navigation"}
          aria-label="Chọn chế độ luyện tập"
          className="inline-flex items-center gap-2.5 sm:gap-4 border-l border-theme pl-2.5 sm:pl-3 ml-0.5 self-stretch shrink-0"
        >
          {onModeChange ? (
            <>
              <button
                type="button"
                role="tab"
                aria-selected={isListening}
                onClick={() => onModeChange("dictation")}
                className={`h-full inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-[0.8125rem] border-b-2 -mb-px transition-colors cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  isListening
                    ? "border-brand text-brand-text font-extrabold"
                    : "border-transparent text-sub hover:text-main font-semibold"
                }`}
                title="Chế độ nghe chép chính tả Dictation"
              >
                <Headphones className="w-3.5 sm:w-4 h-3.5 sm:h-4 shrink-0" />
                <span>Dictation</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={!isListening}
                onClick={() => onModeChange("shadowing")}
                className={`h-full inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-[0.8125rem] border-b-2 -mb-px transition-colors cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  !isListening
                    ? "border-brand text-brand-text font-extrabold"
                    : "border-transparent text-sub hover:text-main font-semibold"
                }`}
                title="Chế độ nhại âm & chấm phát âm Shadowing"
              >
                <Mic className="w-3.5 sm:w-4 h-3.5 sm:h-4 shrink-0" />
                <span>Shadowing</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href={dictationTargetUrl}
                aria-current={isListening ? "page" : undefined}
                className={`h-full inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-[0.8125rem] border-b-2 -mb-px transition-colors cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  isListening
                    ? "border-brand text-brand-text font-extrabold"
                    : "border-transparent text-sub hover:text-main font-semibold"
                }`}
                title="Phòng luyện nghe chép chính tả Dictation"
              >
                <Headphones className="w-3.5 sm:w-4 h-3.5 sm:h-4 shrink-0" />
                <span>Dictation</span>
              </Link>

              <Link
                href={shadowingTargetUrl}
                aria-current={!isListening ? "page" : undefined}
                className={`h-full inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-[0.8125rem] border-b-2 -mb-px transition-colors cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  !isListening
                    ? "border-brand text-brand-text font-extrabold"
                    : "border-transparent text-sub hover:text-main font-semibold"
                }`}
                title="Chuyển sang phòng luyện nói Shadowing"
              >
                <Mic className="w-3.5 sm:w-4 h-3.5 sm:h-4 shrink-0" />
                <span>Shadowing</span>
              </Link>
            </>
          )}
        </div>

        {/* Accent Switcher — Dashboard Underline Filter Grammar */}
        {showAccentSwitcher && onAccentChange && (
          <div
            role="group"
            aria-label="Chọn giọng đọc tiếng Anh"
            className="hidden md:inline-flex items-center gap-1.5 lg:gap-2 border-l border-theme pl-3.5 self-stretch shrink-0"
          >
            {(["en-US", "en-GB", "en-AU"] as const).map((acc) => {
              const label = acc === "en-US" ? "US" : acc === "en-GB" ? "UK" : "AU";
              const isSelected =
                (accent || "en-US").toLowerCase().includes(label.toLowerCase()) ||
                (accent || "en-US").toLowerCase() === acc.toLowerCase();
              return (
                <button
                  key={acc}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onAccentChange(acc)}
                  className={`h-full inline-flex items-center justify-center px-2 text-sm tracking-wide border-b-2 -mb-px transition-colors cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                    isSelected
                      ? "border-brand text-brand-text font-extrabold"
                      : "border-transparent text-sub hover:text-main font-bold"
                  }`}
                  title={`Đổi giọng đọc tiếng Anh ${label === "US" ? "Mỹ" : label === "UK" ? "Anh" : "Úc"}`}
                  aria-label={`Đổi giọng đọc tiếng Anh ${label === "US" ? "Mỹ" : label === "UK" ? "Anh" : "Úc"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Right side: Extra actions, Toolbar Icons, Theme Switcher & User Avatar */}
      <div className="flex items-center gap-2 shrink-0">
        {rightExtraActions}

        {/* 3. Studio Toolbar Icons (Unboxed Clean Flat Controls) */}
        <div className="hidden md:flex items-center gap-1 border-l border-theme pl-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-8 h-8 rounded-xl text-sub hover:text-brand-text hover:bg-surface-hover transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
            aria-label={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowKeyboardModal((p) => !p)}
            className={`w-8 h-8 rounded-xl transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              showKeyboardModal
                ? "bg-brand-tint text-brand-text font-bold"
                : "text-sub hover:text-brand-text hover:bg-surface-hover"
            }`}
            title="Phím tắt luyện tập"
            aria-label="Phím tắt luyện tập"
          >
            <Keyboard className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KEYBOARD SHORTCUTS MODAL (Portaled out of backdrop-blur header so fixed inset-0 is never clipped) */}
      {showKeyboardModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 bg-[var(--bg-modal-overlay)] backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowKeyboardModal(false);
              }
            }}
          >
            <div
              ref={keyboardModalRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="studio-keyboard-modal-title"
              className="w-full max-w-md max-h-[90dvh] overflow-y-auto p-5 rounded-2xl bg-surface border border-theme shadow-2xl space-y-4 font-sans outline-none"
            >
              <div className="flex items-center justify-between border-b border-theme pb-3">
                <h3
                  id="studio-keyboard-modal-title"
                  className="flex items-center gap-2 text-main font-bold text-sm sm:text-base font-display"
                >
                  <Keyboard className="w-4.5 h-4.5 text-brand-text shrink-0" />
                  <span>Bảng Phím Tắt Luyện Tập Studio</span>
                </h3>
                <button
                  type="button"
                  aria-label="Đóng"
                  onClick={() => setShowKeyboardModal(false)}
                  className="p-1.5 rounded-lg text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="divide-y divide-[var(--xp-border)] text-xs">
                {(currentMode === "shadowing"
                  ? [
                      { key: "Space", desc: "Phát / Tạm dừng âm thanh hoặc video mẫu" },
                      { key: "W", desc: "Bật / Dừng thu âm & chấm điểm AI" },
                      { key: "Enter", desc: "Chuyển sang câu tiếp theo" },
                      { key: "← / →", desc: "Tua lùi 5s / Tua tiến 5s" },
                    ]
                  : [
                      { key: "Space", desc: "Phát / Tạm dừng âm thanh hoặc video" },
                      { key: "W", desc: "Trỏ nhanh vào ô viết chính tả" },
                      { key: "Enter", desc: "Kiểm tra từ (trong ô) / Câu tiếp (ngoài ô)" },
                      { key: "Alt + H", desc: "Gợi ý chữ cái đầu của từ tiếp theo" },
                      { key: "Alt + R", desc: "Hiển thị từ tiếp theo" },
                      { key: "Alt + A", desc: "Hiển thị toàn bộ các từ trong câu" },
                      { key: "← / →", desc: "Tua lùi 5s / Tua tiến 5s" },
                    ]
                ).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-2"
                  >
                    <span className="text-sub font-medium">{item.desc}</span>
                    <kbd className="font-mono font-bold text-brand-text">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowKeyboardModal(false)}
                className="w-full py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-bold text-xs transition-colors cursor-pointer"
              >
                Đã hiểu & Đóng
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
