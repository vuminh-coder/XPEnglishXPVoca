"use client";
import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileCode,
  Download,
  Copy,
  X,
  Sparkles,
  Clock,
  Layers,
  FileText,
  CheckCircle2,
  Globe,
  Code2,
} from "lucide-react";
import { SubtitleExtractionResult } from "@/features/listening/services/youtubeSubtitleService";
import { Toast } from "@/stores/notificationStore";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";

interface SubtitleExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSubtitleResult: SubtitleExtractionResult | null;
  videoTitle: string;
  addToast: (toast: Omit<Toast, "id">) => void;
}

function sanitizeExportFilename(raw: string): string {
  const clean = (raw || "subtitles")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
    .replace(/\s+/g, " ")
    .trim();
  return clean.slice(0, 120) || "subtitles";
}

function downloadTextFile(content: string, filename: string, mimeType: string) {
  if (typeof window === "undefined") return;
  const payload = mimeType.startsWith("text/") ? `\uFEFF${content}` : content;
  const blob = new Blob([payload], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = sanitizeExportFilename(filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const SubtitleExportModal: React.FC<SubtitleExportModalProps> = ({
  isOpen,
  onClose,
  activeSubtitleResult,
  videoTitle,
  addToast,
}) => {
  const [exportActiveTab, setExportActiveTab] = useState<"json" | "srt" | "webvtt" | "all">("json");
  const [exportFontSize, setExportFontSize] = useState<"sm" | "base" | "lg">("base");
  const dialogRef = useRef<HTMLDivElement>(null);

  useDialogA11y({
    isOpen: Boolean(isOpen && activeSubtitleResult),
    onClose,
    containerRef: dialogRef,
  });

  if (!isOpen || !activeSubtitleResult) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center lg:pl-64 p-3 sm:p-4 bg-[var(--bg-modal-overlay)] backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="subtitle-export-modal-title"
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-5xl rounded-2xl bg-surface text-main border border-theme shadow-2xl p-4 sm:p-7 space-y-5 sm:space-y-6 select-none font-sans max-h-[90dvh] overflow-y-auto"
        >
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-theme">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-emerald-tint text-emerald-text border border-emerald-accent/30 flex items-center justify-center shrink-0 shadow-2xs">
              <FileCode className="w-6 h-6 stroke-[2]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 id="subtitle-export-modal-title" className="text-base sm:text-lg font-bold font-display tracking-tight text-main">
                  Báo Cáo & Xuất Phụ Đề Song Ngữ
                </h2>
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-tint text-emerald-text border border-emerald-accent/30 text-[0.65625rem] font-mono font-bold flex items-center gap-1 shadow-2xs">
                  <Sparkles className="w-3 h-3" /> VERIFIED 100%
                </span>
              </div>
              <p className="text-xs font-medium text-sub truncate mt-0.5">
                Video: {videoTitle || "YouTube Subtitle Target"}
              </p>
            </div>
          </div>

          {/* Quick Actions & Exit Button */}
          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => {
                downloadTextFile(
                  JSON.stringify(activeSubtitleResult.json, null, 2),
                  `${videoTitle || "subtitles"}.json`,
                  "application/json"
                );
                addToast({ type: "success", title: "Đã tải file JSON!", message: "File JSON đã được tải về máy thành công." });
              }}
              className="min-h-[2.75rem] sm:min-h-0 h-11 sm:h-9 px-3 sm:px-3.5 rounded-xl bg-surface-hover hover:bg-canvas-subtle text-main border border-theme text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-95"
            >
              <Download className="w-3.5 h-3.5 text-emerald-text" />
              <span>.JSON</span>
            </button>
            <button
              type="button"
              onClick={() => {
                downloadTextFile(
                  activeSubtitleResult.srtBilingual,
                  `${videoTitle || "subtitles"}.srt`,
                  "text/plain"
                );
                addToast({ type: "success", title: "Đã tải file SRT!", message: "File SRT Song Ngữ đã tải về máy." });
              }}
              className="min-h-[2.75rem] sm:min-h-0 h-11 sm:h-9 px-3 sm:px-3.5 rounded-xl bg-surface-hover hover:bg-canvas-subtle text-main border border-theme text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-95"
            >
              <Download className="w-3.5 h-3.5 text-brand-text" />
              <span>.SRT</span>
            </button>
            <button
              type="button"
              onClick={() => {
                downloadTextFile(
                  activeSubtitleResult.webvttBilingual,
                  `${videoTitle || "subtitles"}.vtt`,
                  "text/vtt"
                );
                addToast({ type: "success", title: "Đã tải file WEBVTT!", message: "File WEBVTT Song Ngữ đã tải về máy." });
              }}
              className="min-h-[2.75rem] sm:min-h-0 h-11 sm:h-9 px-3 sm:px-3.5 rounded-xl bg-surface-hover hover:bg-canvas-subtle text-main border border-theme text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-95"
            >
              <Download className="w-3.5 h-3.5 text-amber-text" />
              <span>.VTT</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[2.75rem] sm:min-h-0 h-11 sm:h-9 px-3.5 sm:px-4 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold shadow-md flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <X className="w-4 h-4" />
              <span>Quay Lại (ESC)</span>
            </button>
          </div>
        </div>

        {/* Section A: 4 Double-Bezel Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-canvas-subtle border border-theme flex flex-col justify-between shadow-2xs">
            <div className="flex items-center justify-between text-sub text-xs font-bold">
              <span>Tổng thời lượng</span>
              <div className="w-7 h-7 rounded-lg bg-brand-tint text-brand-text flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-brand-text">
                {activeSubtitleResult.stats.totalDurationStr}
              </span>
              <span className="text-[0.65625rem] text-muted-theme block mt-1 font-mono">Chuẩn ISO/LRC</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-canvas-subtle border border-theme flex flex-col justify-between shadow-2xs">
            <div className="flex items-center justify-between text-sub text-xs font-bold">
              <span>Tổng số câu EN/VN</span>
              <div className="w-7 h-7 rounded-lg bg-emerald-tint text-emerald-text flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-emerald-text">
                {activeSubtitleResult.stats.totalEnglishSentences} <span className="text-xs font-bold text-muted-theme">câu</span>
              </span>
              <span className="text-[0.65625rem] text-muted-theme block mt-1 font-mono">Phân đoạn tự nhiên</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-canvas-subtle border border-theme flex flex-col justify-between shadow-2xs">
            <div className="flex items-center justify-between text-sub text-xs font-bold">
              <span>Tổng từ Tiếng Anh</span>
              <div className="w-7 h-7 rounded-lg bg-amber-tint text-amber-text flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-amber-text">
                {activeSubtitleResult.stats.totalEnglishWords} <span className="text-xs font-bold text-muted-theme">từ</span>
              </span>
              <span className="text-[0.65625rem] text-muted-theme block mt-1 font-mono">Kho từ vựng trích xuất</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-canvas-subtle border border-theme flex flex-col justify-between shadow-2xs">
            <div className="flex items-center justify-between text-sub text-xs font-bold">
              <span>Tỷ lệ dịch chuẩn</span>
              <div className="w-7 h-7 rounded-lg bg-brand-tint text-brand-text flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-brand-text">
                {activeSubtitleResult.stats.translationSuccessRate}
              </span>
              <span className="text-[0.65625rem] text-muted-theme block mt-1 font-mono">Google Server Neural API</span>
            </div>
          </div>
        </div>

        {/* Technical Audit Badge Notice */}
        <div className="p-3.5 rounded-xl bg-emerald-tint border border-emerald-accent/30 text-emerald-text font-sans text-xs flex items-center justify-between gap-3 flex-wrap shadow-2xs">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-emerald-text shrink-0" />
            <span className="break-words"><strong>BÁO CÁO KIỂM THỬ KỸ THUẬT:</strong> {activeSubtitleResult.errorReport[0]}</span>
          </div>
          <span className="text-[0.625rem] text-emerald-text font-mono uppercase font-bold tracking-wider hidden sm:inline-block shrink-0">
            ZERO OVERLAP CHECKED
          </span>
        </div>

        {/* Section B: Tab Navigation & Code Inspector Views */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
            <div className="p-1 rounded-xl bg-canvas-subtle border border-theme flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setExportActiveTab("srt")}
                className={`h-8 px-3.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  exportActiveTab === "srt"
                    ? "bg-surface text-brand-text shadow-2xs"
                    : "text-sub hover:text-main"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>1. File .SRT Song Ngữ</span>
              </button>
              <button
                type="button"
                onClick={() => setExportActiveTab("webvtt")}
                className={`h-8 px-3.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  exportActiveTab === "webvtt"
                    ? "bg-surface text-brand-text shadow-2xs"
                    : "text-sub hover:text-main"
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>2. File .WebVTT Song Ngữ</span>
              </button>
              <button
                type="button"
                onClick={() => setExportActiveTab("json")}
                className={`h-8 px-3.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  exportActiveTab === "json"
                    ? "bg-surface text-brand-text shadow-2xs"
                    : "text-sub hover:text-main"
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>3. Dữ Liệu .JSON (Mili-giây)</span>
              </button>
              <button
                type="button"
                onClick={() => setExportActiveTab("all")}
                className={`h-8 px-3.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  exportActiveTab === "all"
                    ? "bg-surface text-brand-text shadow-2xs"
                    : "text-sub hover:text-main"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>4. Xem Tất Cả (Full View)</span>
              </button>
            </div>

            {/* Font Size Adjuster Toolbar */}
            <div className="p-1 rounded-xl bg-canvas-subtle border border-theme flex flex-wrap items-center gap-1 self-start md:self-auto max-w-full">
              <span className="text-xs sm:text-[0.6875rem] font-bold text-sub px-2 uppercase font-mono">
                Cỡ chữ:
              </span>
              <button
                type="button"
                onClick={() => setExportFontSize("sm")}
                className={`h-7 px-2.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  exportFontSize === "sm"
                    ? "bg-surface text-brand-text shadow-2xs"
                    : "text-sub hover:text-main"
                }`}
              >
                12px
              </button>
              <button
                type="button"
                onClick={() => setExportFontSize("base")}
                className={`h-7 px-2.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  exportFontSize === "base"
                    ? "bg-surface text-brand-text shadow-2xs"
                    : "text-sub hover:text-main"
                }`}
              >
                14.5px (Chuẩn)
              </button>
              <button
                type="button"
                onClick={() => setExportFontSize("lg")}
                className={`h-7 px-2.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  exportFontSize === "lg"
                    ? "bg-surface text-brand-text shadow-2xs"
                    : "text-sub hover:text-main"
                }`}
              >
                17px (Lớn)
              </button>
            </div>
          </div>

          {/* 1. SRT Tab View */}
          {(exportActiveTab === "srt" || exportActiveTab === "all") && (
            <div className="space-y-2.5 rounded-2xl border border-theme bg-canvas-subtle p-4 sm:p-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-brand-text shrink-0" />
                  <span className="text-xs font-bold text-main font-display">
                    NỘI DUNG FILE .SRT SONG NGỮ (SUBRIP FORMAT)
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-brand-tint text-brand-text text-[0.65625rem] font-mono font-bold border border-brand-subtle">
                    {activeSubtitleResult.stats.totalEnglishSentences} CÂU
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(activeSubtitleResult.srtBilingual);
                      addToast({ type: "success", title: "Đã copy SRT!", message: "Nội dung SRT đã lưu vào clipboard." });
                    }}
                    className="h-8 px-3.5 rounded-xl bg-surface hover:bg-surface-hover border border-theme text-xs font-bold text-main flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95"
                  >
                    <Copy className="w-3.5 h-3.5 text-muted-theme" />
                    <span>Copy SRT</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadTextFile(
                        activeSubtitleResult.srtBilingual,
                        `${videoTitle || "subtitles"}.srt`,
                        "text/plain"
                      );
                      addToast({ type: "success", title: "Đã tải SRT!", message: "Tải file .srt về máy thành công." });
                    }}
                    className="h-8 px-3.5 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải .SRT</span>
                  </button>
                </div>
              </div>
              <pre
                className={`p-4 sm:p-5 rounded-xl bg-surface text-main font-mono max-h-96 overflow-y-auto border border-theme shadow-inner whitespace-pre-wrap break-words ${
                  exportFontSize === "sm"
                    ? "text-xs leading-relaxed"
                    : exportFontSize === "lg"
                    ? "text-base sm:text-[1.0625rem] leading-loose"
                    : "text-sm sm:text-[0.90625rem] leading-relaxed font-medium"
                }`}
              >
                {activeSubtitleResult.srtBilingual}
              </pre>
            </div>
          )}

          {/* 2. WebVTT Tab View */}
          {(exportActiveTab === "webvtt" || exportActiveTab === "all") && (
            <div className="space-y-2.5 rounded-2xl border border-theme bg-canvas-subtle p-4 sm:p-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Globe className="w-4 h-4 text-amber-text shrink-0" />
                  <span className="text-xs font-bold text-main font-display">
                    NỘI DUNG FILE .VTT SONG NGỮ (WEB VIDEO TEXT TRACKS)
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-tint text-amber-text text-[0.65625rem] font-mono font-bold border border-amber-accent/30">
                    HTML5 TRACK
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(activeSubtitleResult.webvttBilingual);
                      addToast({ type: "success", title: "Đã copy WEBVTT!", message: "Nội dung WEBVTT đã lưu vào clipboard." });
                    }}
                    className="h-8 px-3.5 rounded-xl bg-surface hover:bg-surface-hover border border-theme text-xs font-bold text-main flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95"
                  >
                    <Copy className="w-3.5 h-3.5 text-muted-theme" />
                    <span>Copy WEBVTT</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadTextFile(
                        activeSubtitleResult.webvttBilingual,
                        `${videoTitle || "subtitles"}.vtt`,
                        "text/vtt"
                      );
                      addToast({ type: "success", title: "Đã tải WEBVTT!", message: "Tải file .vtt về máy thành công." });
                    }}
                    className="h-8 px-3.5 rounded-xl bg-amber-accent hover:opacity-90 text-[var(--text-inverse)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải .VTT</span>
                  </button>
                </div>
              </div>
              <pre
                className={`p-4 sm:p-5 rounded-xl bg-surface text-amber-text font-mono max-h-96 overflow-y-auto border border-theme shadow-inner whitespace-pre-wrap break-words ${
                  exportFontSize === "sm"
                    ? "text-xs leading-relaxed"
                    : exportFontSize === "lg"
                    ? "text-base sm:text-[1.0625rem] leading-loose"
                    : "text-sm sm:text-[0.90625rem] leading-relaxed font-medium"
                }`}
              >
                {activeSubtitleResult.webvttBilingual}
              </pre>
            </div>
          )}

          {/* 3. JSON Tab View */}
          {(exportActiveTab === "json" || exportActiveTab === "all") && (
            <div className="space-y-2.5 rounded-2xl border border-theme bg-canvas-subtle p-4 sm:p-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Code2 className="w-4 h-4 text-emerald-text shrink-0" />
                  <span className="text-xs font-bold text-main font-display">
                    DỮ LIỆU .JSON CẤU TRÚC (MỐC MILI-GIÂY CHÍNH XÁC)
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-tint text-emerald-text text-[0.65625rem] font-mono font-bold border border-emerald-accent/30">
                    PARSED OBJECTS
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(activeSubtitleResult.json, null, 2));
                      addToast({ type: "success", title: "Đã copy JSON!", message: "Dữ liệu JSON đã lưu vào clipboard." });
                    }}
                    className="h-8 px-3.5 rounded-xl bg-surface hover:bg-surface-hover border border-theme text-xs font-bold text-main flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-95"
                  >
                    <Copy className="w-3.5 h-3.5 text-muted-theme" />
                    <span>Copy JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadTextFile(
                        JSON.stringify(activeSubtitleResult.json, null, 2),
                        `${videoTitle || "subtitles"}.json`,
                        "application/json"
                      );
                      addToast({ type: "success", title: "Đã tải JSON!", message: "Tải file .json về máy thành công." });
                    }}
                    className="h-8 px-3.5 rounded-xl bg-emerald-accent hover:bg-[var(--color-success-hover)] text-[var(--text-inverse)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md transition-all active:scale-95"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải .JSON</span>
                  </button>
                </div>
              </div>
              <pre
                className={`p-4 sm:p-5 rounded-xl bg-surface text-emerald-text font-mono max-h-96 overflow-y-auto border border-theme shadow-inner whitespace-pre-wrap break-words ${
                  exportFontSize === "sm"
                    ? "text-xs leading-relaxed"
                    : exportFontSize === "lg"
                    ? "text-base sm:text-[1.0625rem] leading-loose"
                    : "text-sm sm:text-[0.90625rem] leading-relaxed font-medium"
                }`}
              >
                {JSON.stringify(activeSubtitleResult.json, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </motion.div>
      </div>
    </AnimatePresence>
  );
};
