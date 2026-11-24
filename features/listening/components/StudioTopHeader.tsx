"use client";

import React, { useEffect, useState } from "react";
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
} from "lucide-react";
import { formatLevelBadge } from "./InteractiveTranscriptSidebar";
import { useUserStore } from "@/stores/userStore";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";

interface StudioTopHeaderProps {
  title: string;
  level?: string;
  currentMode: "listening" | "shadowing";
  lessonQueryId: string | number;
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
  lessonQueryId,
  isBookmarked = false,
  accent = "en-US",
  onAccentChange,
  showAccentSwitcher = true,
  onToggleBookmark,
  onBack,
  rightExtraActions,
}: StudioTopHeaderProps) {
  const isListening = currentMode === "listening" || (currentMode as string) === "dictation";
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showKeyboardModal, setShowKeyboardModal] = useState(false);

  const user = useUserStore((s) => s.user);
  const userName = formatCleanName(user?.fullName || user?.username || user?.email || "Học viên");

  const isVideoLesson =
    String(lessonQueryId).startsWith("vid_") ||
    String(lessonQueryId).startsWith("yt_") ||
    String(lessonQueryId).startsWith("video_");

  const dictationTargetUrl = isVideoLesson
    ? `/study/dictation/video?id=${lessonQueryId}`
    : `/study/dictation/audio?id=${lessonQueryId}`;

  const shadowingTargetUrl = isVideoLesson
    ? `/study/shadowing/video?id=${lessonQueryId}`
    : `/study/shadowing/audio?id=${lessonQueryId}`;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    if (!showKeyboardModal) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setShowKeyboardModal(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [showKeyboardModal]);

  return (
    <div className="relative z-30 w-full px-3.5 sm:px-5 lg:px-6 h-14 bg-[#fffefb]/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2 sm:gap-4 min-w-0 select-none">
      {/* 1. Left side: Back button, Level Badge, Title, Bookmark, Mode Switcher & Accent Switcher */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 h-full overflow-hidden">
        <button
          type="button"
          onClick={onBack}
          className="h-8 px-2 -ml-1 rounded-xl text-slate-600 hover:text-[#0059bb] dark:text-slate-300 dark:hover:text-sky-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0 active:scale-95 flex items-center gap-1.5 font-bold text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
          title="Quay lại danh sách bài học"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
          <span className="hidden sm:inline">Quay lại</span>
        </button>

        {level && (
          <span className="text-xs font-bold font-mono text-[#0059bb] dark:text-sky-400 shrink-0 pl-2 sm:pl-2.5 border-l border-slate-200/80 dark:border-slate-800 leading-none">
            {formatLevelBadge(level)}
          </span>
        )}

        <h2
          className="text-sm sm:text-base lg:text-[15px] font-bold font-display text-slate-900 dark:text-white truncate min-w-0 max-w-[170px] xs:max-w-[240px] sm:max-w-none"
          title={title}
        >
          {title}
        </h2>

        {onToggleBookmark && (
          <button
            type="button"
            onClick={onToggleBookmark}
            className="p-1.5 rounded-xl text-slate-400 hover:text-amber-500 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors shrink-0 cursor-pointer hidden xs:inline-flex"
            title={isBookmarked ? "Bỏ lưu bài học" : "Lưu bài học yêu thích"}
            aria-label={isBookmarked ? "Bỏ lưu bài học" : "Lưu bài học yêu thích"}
          >
            <Star
              className={`w-4 h-4 ${
                isBookmarked
                  ? "text-amber-500 fill-amber-500"
                  : "hover:stroke-amber-500"
              }`}
            />
          </button>
        )}

        {/* Mode Switcher — Dashboard Underline Tab Grammar */}
        <div
          role="navigation"
          aria-label="Chọn chế độ luyện tập"
          className="hidden sm:inline-flex items-center gap-4 border-l border-slate-200/80 dark:border-slate-800 pl-3 ml-0.5 self-stretch shrink-0"
        >
          {/* Dictation Tab Link */}
          <Link
            href={dictationTargetUrl}
            aria-current={isListening ? "page" : undefined}
            className={`h-full inline-flex items-center gap-1.5 text-xs sm:text-[13px] border-b-2 -mb-px transition-colors cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
              isListening
                ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
            }`}
            title="Phòng luyện nghe chép chính tả Dictation"
          >
            <Headphones className="w-3.5 sm:w-4 h-3.5 sm:h-4 shrink-0" />
            <span className="hidden sm:inline">Dictation</span>
          </Link>

          {/* Shadowing Tab Link */}
          <Link
            href={shadowingTargetUrl}
            aria-current={!isListening ? "page" : undefined}
            className={`h-full inline-flex items-center gap-1.5 text-xs sm:text-[13px] border-b-2 -mb-px transition-colors cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
              !isListening
                ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
            }`}
            title="Chuyển sang phòng luyện nói Shadowing"
          >
            <Mic className="w-3.5 sm:w-4 h-3.5 sm:h-4 shrink-0" />
            <span className="hidden sm:inline">Shadowing</span>
          </Link>
        </div>

        {/* Accent Switcher — Dashboard Underline Filter Grammar */}
        {showAccentSwitcher && onAccentChange && (
          <div
            role="group"
            aria-label="Chọn giọng đọc tiếng Anh"
            className="hidden md:inline-flex items-center gap-1.5 lg:gap-2 border-l border-slate-200/80 dark:border-slate-800 pl-3.5 self-stretch shrink-0"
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
                  className={`h-full inline-flex items-center justify-center px-2 text-sm tracking-wide border-b-2 -mb-px transition-colors cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                    isSelected
                      ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
                      : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold"
                  }`}
                  title={`Đổi giọng đọc tiếng Anh ${label === "US" ? "Mỹ" : label === "UK" ? "Anh" : "Úc"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Right side: Extra actions, Toolbar Icons & User Avatar */}
      <div className="flex items-center gap-2 shrink-0">
        {rightExtraActions}

        {/* 3. Studio Toolbar Icons (Unboxed Clean Flat Controls) */}
        <div className="hidden md:flex items-center gap-1 border-l border-slate-200/80 dark:border-slate-800 pl-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-8 h-8 rounded-xl text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
            title="Toàn màn hình"
            aria-label="Toàn màn hình"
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
            className={`w-8 h-8 rounded-xl transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
              showKeyboardModal
                ? "bg-[#0059bb]/10 text-[#0059bb] dark:bg-sky-500/15 dark:text-sky-400 font-bold"
                : "text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
            }`}
            title="Phím tắt luyện tập"
            aria-label="Phím tắt luyện tập"
          >
            <Keyboard className="w-4 h-4" />
          </button>
        </div>

        {/* 4. User Profile Avatar Link */}
        <Link
          href="/profile"
          className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full hover:ring-2 hover:ring-[#0059bb]/30 transition-all cursor-pointer active:scale-95 shrink-0"
          title="Hồ sơ cá nhân"
        >
          <UserAvatar
            avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
            imageUrl={user?.imageUrl}
            avatar={(user as any)?.avatar}
            emoji={user?.avatarEmoji}
            name={userName}
            size="w-7 h-7 sm:w-8 sm:h-8"
            className="ring-1.5 ring-slate-200/90 dark:ring-slate-700"
          />
        </Link>
      </div>

      {/* KEYBOARD SHORTCUTS MODAL (Portaled out of backdrop-blur header so fixed inset-0 is never clipped) */}
      {showKeyboardModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowKeyboardModal(false);
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="studio-keyboard-modal-title"
              className="w-full max-w-md max-h-[90vh] overflow-y-auto p-5 rounded-2xl bg-[#fffefb] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xl space-y-4 font-sans"
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-3">
                <h3
                  id="studio-keyboard-modal-title"
                  className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base font-display"
                >
                  <Keyboard className="w-4.5 h-4.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
                  <span>Bảng Phím Tắt Luyện Tập Studio</span>
                </h3>
                <button
                  type="button"
                  aria-label="Đóng"
                  onClick={() => setShowKeyboardModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                {(currentMode === "shadowing"
                  ? [
                      { key: "Space", desc: "Phát / Tạm dừng âm thanh hoặc video mẫu" },
                      { key: "W", desc: "Bật / Dừng thu âm & chấm điểm AI" },
                      { key: "Enter", desc: "Chuyển sang câu tiếp theo" },
                      { key: "Ctrl", desc: "Nghe lại câu hiện tại" },
                      { key: "← / →", desc: "Tua lùi 5s / Tua tiến 5s" },
                    ]
                  : [
                      { key: "Space", desc: "Phát / Tạm dừng âm thanh hoặc video" },
                      { key: "W", desc: "Trỏ nhanh vào ô viết chính tả" },
                      { key: "Ctrl", desc: "Nghe lại câu hiện tại" },
                      { key: "Enter", desc: "Kiểm tra từ (trong ô) / Câu tiếp (ngoài ô)" },
                      { key: "Alt + H", desc: "Gợi ý chữ cái đầu của từ tiếp theo" },
                      { key: "Alt + R", desc: "Hiển thị từ tiếp theo" },
                      { key: "Alt + A", desc: "Hiển thị toàn bộ các từ trong câu" },
                      { key: "← / →", desc: "Tua lùi 5s / Tua tiến 5s" },
                      { key: "Shift + ← / →", desc: "Chuyển câu trước / câu tiếp theo" },
                    ]
                ).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-2"
                  >
                    <span className="text-slate-600 dark:text-slate-300 font-medium">{item.desc}</span>
                    <kbd className="font-mono font-bold text-[#0059bb] dark:text-sky-400">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowKeyboardModal(false)}
                className="w-full py-2.5 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white font-bold text-xs transition-colors cursor-pointer"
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
