"use client";
import React, { useState, useEffect } from "react";
import {
  Link as LinkIcon,
  X,
  Plus,
  HelpCircle,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

export interface YouTubeImportDeckProps {
  youtubeInput: string;
  setYoutubeInput: (val: string) => void;
  isImporting: boolean;
  importError: string | null;
  setImportError: (err: string | null) => void;
  onImport: (e: React.FormEvent) => void;
  hasActiveVideo?: boolean;
  onRescueShellImport?: () => void;
}

/**
 * Sleek single-line YouTube import toolbar: URL input + Primary CTA with automatic AI topic & difficulty detection.
 */
export function YouTubeImportDeck({
  youtubeInput,
  setYoutubeInput,
  isImporting,
  importError,
  setImportError,
  onImport,
  hasActiveVideo,
  onRescueShellImport,
}: YouTubeImportDeckProps) {
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  useEffect(() => {
    if (isImporting) {
      setIsMobileExpanded(true);
    }
  }, [isImporting]);

  useEffect(() => {
    const handleOpen = () => setIsMobileExpanded(true);
    window.addEventListener("open-youtube-import", handleOpen);
    return () => window.removeEventListener("open-youtube-import", handleOpen);
  }, []);

  return (
    <div className="space-y-2">
      {hasActiveVideo && !isMobileExpanded && (
        <div className="md:hidden">
          <button
            type="button"
            onClick={() => setIsMobileExpanded(true)}
            className="w-full min-h-[2.5rem] px-3.5 py-2 rounded-full border border-theme bg-surface-input/70 hover:bg-surface flex items-center justify-between text-xs font-semibold text-sub hover:text-brand-text transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 text-brand-text">
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Nhập video YouTube khác</span>
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-theme" />
          </button>
        </div>
      )}

      <div
        className={`${
          hasActiveVideo && !isMobileExpanded ? "hidden md:block " : ""
        }pb-3.5 border-b border-theme space-y-2`}
      >
        <form onSubmit={onImport} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 md:hidden">
            <span className="text-xs font-bold text-main flex items-center gap-1.5 font-display">
              <LinkIcon className="w-3.5 h-3.5 text-brand-text" />
              <span>Nhập video YouTube mới</span>
            </span>
            {hasActiveVideo && (
              <button
                type="button"
                onClick={() => setIsMobileExpanded(false)}
                className="text-xs text-sub hover:text-main font-semibold py-1 px-3 rounded-full hover:bg-surface-hover cursor-pointer transition-colors"
              >
                Thu gọn
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            {/* Single Bordered URL Input */}
            <div className="flex-1 min-w-0">
              <label htmlFor="youtube-url-input" className="sr-only">
                Đường dẫn video YouTube cần học
              </label>
              <div className="relative flex-1 min-w-0">
                <LinkIcon className="w-3.5 h-3.5 text-brand-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="youtube-url-input"
                  type="text"
                  inputMode="url"
                  value={youtubeInput}
                  onChange={(e) => {
                    setYoutubeInput(e.target.value);
                    setImportError(null);
                  }}
                  placeholder="Dán link YouTube để tạo bài học (youtube.com/watch?v=...)"
                  className="w-full h-10 pl-10 pr-10 rounded-full bg-surface-input border border-theme text-main text-xs sm:text-[0.8125rem] font-medium focus:bg-surface focus:border-brand focus:outline-hidden transition-colors placeholder:text-muted-theme"
                />
                {youtubeInput && (
                  <button
                    type="button"
                    onClick={() => setYoutubeInput("")}
                    aria-label="Xóa đường dẫn"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full inline-flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Single Primary CTA */}
            <button
              type="submit"
              disabled={isImporting || !youtubeInput.trim()}
              className="w-full sm:w-auto h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {isImporting ? (
                <>
                  <span className="w-3 h-3 rounded-full bg-[var(--color-primary-contrast)]/80 animate-pulse shrink-0" />
                  <span>Đang tải...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Nhập Video</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[0.6875rem] sm:text-xs text-sub flex items-center gap-1.5 pl-1">
            <Sparkles className="w-3 h-3 text-purple-600 dark:text-violet-400 shrink-0" aria-hidden="true" />
            <span>AI tự động nhận diện chủ đề &amp; độ khó (Dễ · Trung bình · Khó) từ nội dung video.</span>
          </p>
        </form>

        {/* Skeleton Loading Preview during YouTube caption extraction (Rule 1) */}
        {isImporting && (
          <div
            role="status"
            aria-label="Đang kết nối YouTube và trích xuất phụ đề song ngữ"
            className="py-2.5 pl-3 border-l-2 border-brand space-y-2 select-none"
          >
            <div className="flex items-center justify-between gap-3">
              <ShimmerText className="h-3.5 w-64 max-w-full bg-brand/25" />
              <ShimmerText className="h-3 w-20 shrink-0" />
            </div>
            <div className="space-y-1.5">
              <ShimmerText className="h-3 w-full max-w-xl" />
              <ShimmerText className="h-3 w-4/5 max-w-md" />
            </div>
          </div>
        )}

        {importError && (
          <div className="py-2 pl-3 border-l-2 border-rose-500 text-rose-700 dark:text-rose-300 text-xs font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-1.5">
              <HelpCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{importError}</span>
            </div>
            {onRescueShellImport && (
              <button
                type="button"
                onClick={onRescueShellImport}
                className="px-3.5 py-1.5 rounded-full border border-theme bg-surface-input/70 hover:bg-surface text-main hover:border-brand text-xs font-bold shrink-0 cursor-pointer transition-colors"
              >
                Vẫn thêm video để tự nạp .SRT →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
