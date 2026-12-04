"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Headphones, Video, Mic } from "lucide-react";

export interface StudyMediaHubTabsProps {
  branch: "listening-speaking" | "dictation" | "shadowing";
  practiceMode?: "dictation" | "shadowing";
  activeMode: "audio" | "video";
  onModeChange?: (mode: "audio" | "video") => void;
  audioCountBadge?: string;
  videoCountBadge?: string;
  subtitleText?: string;
  className?: string;
}

/**
 * StudyMediaHubTabs: Unified Unboxed Editorial underline tabs switching between Audio
 * and Curated Video hubs across Listening-Speaking (Dictation & Shadowing) listing views.
 */
export const StudyMediaHubTabs: React.FC<StudyMediaHubTabsProps> = React.memo(
  function StudyMediaHubTabs({
    branch,
    practiceMode,
    activeMode,
    onModeChange,
    audioCountBadge,
    videoCountBadge,
    subtitleText,
    className = "",
  }) {
    const effectivePractice =
      practiceMode || (branch === "shadowing" ? "shadowing" : "dictation");
    const isDictation = effectivePractice === "dictation";
    const modeSuffix =
      branch === "listening-speaking" && practiceMode ? `?mode=${practiceMode}` : "";
    const audioHref = `/study/${branch}/audio${modeSuffix}`;
    const videoHref = `/study/${branch}/video${modeSuffix}`;
    const layoutId = `${branch}ListingModeIndicator`;

    const defaultSubtitle = isDictation
      ? "Chép chính tả theo âm thanh chuẩn & video phụ đề song ngữ"
      : "Nhại âm theo ngữ điệu bản ngữ qua sóng âm & trích đoạn video";

    return (
      <div
        className={`flex items-center justify-between gap-4 border-b border-theme ${className}`}
      >
        <nav
          aria-label="Định dạng học liệu Audio hoặc Video"
          className="flex items-center gap-3.5 sm:gap-7 overflow-x-auto no-scrollbar min-w-0"
        >
          {/* TAB 1: AUDIO */}
          <Link
            href={audioHref}
            onClick={() => onModeChange?.("audio")}
            aria-current={activeMode === "audio" ? "page" : undefined}
            className={`relative pb-3 pt-1 text-[0.8125rem] sm:text-sm flex items-center gap-2 transition-colors cursor-pointer select-none whitespace-nowrap shrink-0 ${
              activeMode === "audio"
                ? "text-brand-text font-bold"
                : "text-sub hover:text-main font-semibold"
            }`}
          >
            {isDictation ? (
              <Headphones className="w-4 h-4 shrink-0" />
            ) : (
              <Mic className="w-4 h-4 shrink-0" />
            )}
            <span>Bài Audio Tiêu Chuẩn</span>
            {audioCountBadge && (
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[0.625rem] font-mono font-bold rounded-md bg-surface-hover text-sub">
                {audioCountBadge}
              </span>
            )}
            {activeMode === "audio" && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            )}
          </Link>

          {/* TAB 2: VIDEO */}
          <Link
            href={videoHref}
            onClick={() => onModeChange?.("video")}
            aria-current={activeMode === "video" ? "page" : undefined}
            className={`relative pb-3 pt-1 text-[0.8125rem] sm:text-sm flex items-center gap-2 transition-colors cursor-pointer select-none whitespace-nowrap shrink-0 ${
              activeMode === "video"
                ? "text-brand-text font-bold"
                : "text-sub hover:text-main font-semibold"
            }`}
          >
            <Video className="w-4 h-4 shrink-0" />
            <span>Kho Video Tuyển Chọn</span>
            {videoCountBadge && (
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[0.625rem] font-mono font-bold rounded-md bg-brand-tint text-brand-text">
                {videoCountBadge}
              </span>
            )}
            {activeMode === "video" && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            )}
          </Link>
        </nav>

        <p className="hidden lg:block text-xs text-sub font-medium truncate pb-2.5 max-w-md">
          {subtitleText || defaultSubtitle}
        </p>
      </div>
    );
  }
);
