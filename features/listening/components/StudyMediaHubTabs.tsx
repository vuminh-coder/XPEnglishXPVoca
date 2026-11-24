"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Headphones, Video, Mic } from "lucide-react";

export interface StudyMediaHubTabsProps {
  branch: "dictation" | "shadowing";
  activeMode: "audio" | "video";
  onModeChange?: (mode: "audio" | "video") => void;
  audioCountBadge?: string;
  videoCountBadge?: string;
  subtitleText?: string;
  className?: string;
}

/**
 * StudyMediaHubTabs: Unified Unboxed Editorial underline tabs switching between Audio
 * and Curated Video hubs across Dictation and Shadowing listing views.
 */
export const StudyMediaHubTabs: React.FC<StudyMediaHubTabsProps> = React.memo(
  function StudyMediaHubTabs({
    branch,
    activeMode,
    onModeChange,
    audioCountBadge,
    videoCountBadge,
    subtitleText,
    className = "",
  }) {
    const isDictation = branch === "dictation";
    const audioHref = `/study/${branch}/audio`;
    const videoHref = `/study/${branch}/video`;
    const layoutId = `${branch}ListingModeIndicator`;

    const defaultSubtitle = isDictation
      ? "Chép chính tả theo âm thanh chuẩn & video phụ đề song ngữ"
      : "Nhại âm theo ngữ điệu bản ngữ qua sóng âm & trích đoạn video";

    return (
      <div
        className={`flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 ${className}`}
      >
        <nav
          aria-label={isDictation ? "Chế độ luyện nghe" : "Chế độ luyện nói"}
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar"
        >
          {/* TAB 1: AUDIO */}
          <Link
            href={audioHref}
            onClick={() => onModeChange?.("audio")}
            aria-current={activeMode === "audio" ? "page" : undefined}
            className={`relative pb-3 pt-1 text-[13px] sm:text-sm flex items-center gap-2 transition-colors cursor-pointer select-none whitespace-nowrap shrink-0 ${
              activeMode === "audio"
                ? "text-[#0059bb] dark:text-sky-400 font-bold"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
            }`}
          >
            {isDictation ? (
              <Headphones className="w-4 h-4 shrink-0" />
            ) : (
              <Mic className="w-4 h-4 shrink-0" />
            )}
            <span>{isDictation ? "Bài Nghe Tiêu Chuẩn" : "Nhại Âm Tiêu Chuẩn"}</span>
            {audioCountBadge && (
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {audioCountBadge}
              </span>
            )}
            {activeMode === "audio" && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-[#0059bb] dark:bg-sky-400"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            )}
          </Link>

          {/* TAB 2: VIDEO */}
          <Link
            href={videoHref}
            onClick={() => onModeChange?.("video")}
            aria-current={activeMode === "video" ? "page" : undefined}
            className={`relative pb-3 pt-1 text-[13px] sm:text-sm flex items-center gap-2 transition-colors cursor-pointer select-none whitespace-nowrap shrink-0 ${
              activeMode === "video"
                ? "text-[#0059bb] dark:text-sky-400 font-bold"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
            }`}
          >
            <Video className="w-4 h-4 shrink-0" />
            <span>{isDictation ? "Kho Video Tuyển Chọn" : "Nhại Âm Video"}</span>
            {videoCountBadge && (
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-300">
                {videoCountBadge}
              </span>
            )}
            {activeMode === "video" && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-[#0059bb] dark:bg-sky-400"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            )}
          </Link>
        </nav>

        <p className="hidden lg:block text-xs text-slate-500 dark:text-slate-400 font-medium truncate pb-2.5 max-w-md">
          {subtitleText || defaultSubtitle}
        </p>
      </div>
    );
  }
);
