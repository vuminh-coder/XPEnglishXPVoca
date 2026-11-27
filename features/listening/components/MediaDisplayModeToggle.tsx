"use client";

import React from "react";
import { Headphones, Video } from "lucide-react";

export type MediaDisplayMode = "audio" | "video";

interface MediaDisplayModeToggleProps {
  mode: MediaDisplayMode;
  onModeChange: (mode: MediaDisplayMode) => void;
  className?: string;
  disabled?: boolean;
}

export const MediaDisplayModeToggle: React.FC<MediaDisplayModeToggleProps> = ({
  mode,
  onModeChange,
  className = "",
  disabled = false,
}) => {
  const isAudio = mode === "audio";

  return (
    <div
      className={`inline-flex items-center gap-3.5 border-l border-theme pl-3 self-stretch select-none ${className} ${
        disabled ? "opacity-50 pointer-events-none" : ""
      }`}
      role="group"
      aria-label="Chuyển chế độ hiển thị Audio hoặc Video"
    >
      {/* Audio Underline Tab */}
      <button
        type="button"
        aria-pressed={isAudio}
        onClick={() => onModeChange("audio")}
        className={`h-full py-2 inline-flex items-center gap-1.5 text-xs border-b-2 -mb-px transition-colors cursor-pointer whitespace-nowrap ${
          isAudio
            ? "border-brand text-brand-text font-extrabold"
            : "border-transparent text-sub hover:text-main font-semibold"
        }`}
        title="Chế độ Audio: Tập trung 100% thính giác vào thanh sóng âm"
      >
        <Headphones className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">Audio</span>
      </button>

      {/* Video Underline Tab */}
      <button
        type="button"
        aria-pressed={!isAudio}
        onClick={() => onModeChange("video")}
        className={`h-full py-2 inline-flex items-center gap-1.5 text-xs border-b-2 -mb-px transition-colors cursor-pointer whitespace-nowrap ${
          !isAudio
            ? "border-brand text-brand-text font-extrabold"
            : "border-transparent text-sub hover:text-main font-semibold"
        }`}
        title="Chế độ Video: Xem video YouTube kèm theo"
      >
        <Video className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">Video</span>
      </button>
    </div>
  );
};
