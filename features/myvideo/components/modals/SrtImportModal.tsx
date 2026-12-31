"use client";
import React, { useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Copy,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Download,
  X,
  Video,
  Sparkles,
} from "lucide-react";
import { parseSrtContent, validateSrtContent } from "@/features/listening/services/srtParser";
import { SubtitleSentence, YouTubeVideoItem } from "@/stores/videoStore";
import { Toast } from "@/stores/notificationStore";

interface SrtImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeVideo: YouTubeVideoItem | null;
  onImportSuccess: (subtitles: SubtitleSentence[]) => void;
  addToast: (toast: Omit<Toast, "id">) => void;
}

function formatSubTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function parseDurationStrToSeconds(durationStr?: string): number | undefined {
  if (!durationStr) return undefined;
  const parts = durationStr.trim().split(":").map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return undefined;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return undefined;
}

export const SrtImportModal: React.FC<SrtImportModalProps> = ({
  isOpen,
  onClose,
  activeVideo,
  onImportSuccess,
  addToast,
}) => {
  const [srtImportTab, setSrtImportTab] = useState<"file" | "paste" | "transcript">("file");
  const [srtFileName, setSrtFileName] = useState("");
  const [srtPasteContent, setSrtPasteContent] = useState("");
  const [rawTranscriptInput, setRawTranscriptInput] = useState("");
  const [isAligningTranscript, setIsAligningTranscript] = useState(false);
  const [srtImportError, setSrtImportError] = useState<string | null>(null);
  const [srtPreviewCount, setSrtPreviewCount] = useState(0);
  const srtFileInputRef = useRef<HTMLInputElement>(null);

  const parsedSrtPreview = useMemo(() => {
    if (srtPasteContent.trim().length < 20) return [];
    return parseSrtContent(srtPasteContent);
  }, [srtPasteContent]);

  if (!isOpen) return null;

  const handleImportTranscript = async () => {
    if (!activeVideo) {
      setSrtImportError("Vui lòng chọn một video trước khi nạp transcript");
      return;
    }
    const clean = rawTranscriptInput.trim();
    if (clean.length < 10) {
      setSrtImportError("Vui lòng dán transcript thật từ video (tối thiểu 10 ký tự).");
      return;
    }
    setSrtImportError(null);
    setIsAligningTranscript(true);
    try {
      const res = await fetch("/api/youtube/ai-transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId: activeVideo.id,
          videoTitle: activeVideo.title,
          authorName: activeVideo.authorName,
          rawTranscript: clean,
          durationSeconds: parseDurationStrToSeconds(activeVideo.duration),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success || !Array.isArray(data?.subtitles) || data.subtitles.length === 0) {
        throw new Error(data?.error || "Không thể căn chỉnh transcript thành phụ đề.");
      }
      const mapped: SubtitleSentence[] = data.subtitles.map((s: any, idx: number) => {
        const startTime = Number.isFinite(s?.startSeconds) ? Number(s.startSeconds) : idx * 4;
        const duration = Number.isFinite(s?.duration) && s.duration > 0.3 ? Number(s.duration) : 3.5;
        return {
          id: `${activeVideo.id}_tr_${s?.id || idx + 1}`,
          startTime,
          endTime: parseFloat((startTime + duration).toFixed(3)),
          textEn: String(s?.english || ""),
          textVn: String(s?.vietnamese || ""),
          dictationWord: String(s?.dictationWord || ""),
        };
      });
      onImportSuccess(mapped);
      onClose();
      setRawTranscriptInput("");
      addToast({
        type: "success",
        title: `Đã đồng bộ ${mapped.length} câu phụ đề!`,
        message: `Đã căn chỉnh song ngữ cho "${activeVideo.title}".`,
      });
    } catch (err: any) {
      setSrtImportError(err?.message || "Lỗi căn chỉnh transcript.");
    } finally {
      setIsAligningTranscript(false);
    }
  };

  const handleImportSrt = () => {
    if (!activeVideo) {
      setSrtImportError("Vui lòng chọn một video trước khi nạp phụ đề");
      return;
    }
    setSrtImportError(null);

    const validationError = validateSrtContent(srtPasteContent);
    if (validationError) {
      setSrtImportError(validationError);
      return;
    }

    const parsed = parseSrtContent(srtPasteContent, activeVideo.id);
    if (parsed.length === 0) {
      setSrtImportError("Không phân tích được phụ đề. Kiểm tra lại nội dung file .srt.");
      return;
    }

    onImportSuccess(parsed);
    onClose();
    setSrtPasteContent("");
    setSrtFileName("");
    setSrtPreviewCount(0);

    addToast({
      type: "success",
      title: `Đã nạp ${parsed.length} câu phụ đề .SRT!`,
      message: "Timeline đã cập nhật vào bài học.",
    });
  };

  const handleSrtFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "srt" && ext !== "vtt" && ext !== "txt") {
      setSrtImportError("Chỉ hỗ trợ file .srt, .vtt hoặc .txt");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      if (content) {
        setSrtPasteContent(content);
        setSrtFileName(file.name);
        setSrtImportError(null);
        const preview = parseSrtContent(content);
        setSrtPreviewCount(preview.length);
      }
    };
    reader.readAsText(file, "UTF-8");

    if (srtFileInputRef.current) srtFileInputRef.current.value = "";
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center lg:pl-64 p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] select-none font-sans"
        >
          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-brand-tint text-brand-text border border-brand-subtle flex items-center justify-center shrink-0 shadow-2xs">
                <Upload className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                    Nhập Phụ Đề Song Ngữ
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-brand-tint text-brand-text text-[0.625rem] font-mono font-bold border border-brand-subtle">
                    .SRT / .VTT / .TXT
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {activeVideo
                    ? `Áp dụng vào video: ${activeVideo.title}`
                    : "Tự động đồng bộ mốc thời gian mili-giây chuẩn xác 100%"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-all cursor-pointer shrink-0"
              title="Đóng cửa sổ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1 min-h-0">
            {/* 1. Target Video Indicator Banner */}
            {activeVideo && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
                    <Video className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[0.625rem] font-bold text-slate-400 uppercase tracking-wider block">
                      Video Đích Nhận Phụ Đề
                    </span>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {activeVideo.title}
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[0.625rem] font-bold border border-emerald-500/20 shrink-0">
                  Đang chọn
                </span>
              </div>
            )}

            {/* 2. Modern 3-Tab Switcher (.SRT File | .SRT Paste | Real Transcript Align) */}
            <div className="p-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => {
                  setSrtImportTab("file");
                  setSrtImportError(null);
                }}
                className={`py-2 px-2 rounded-full text-[0.6875rem] sm:text-xs font-bold font-display transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  srtImportTab === "file"
                    ? "bg-surface text-brand-text shadow-2xs font-bold"
                    : "text-sub hover:text-main"
                }`}
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">File .SRT/.VTT</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSrtImportTab("paste");
                  setSrtImportError(null);
                }}
                className={`py-2 px-2 rounded-full text-[0.6875rem] sm:text-xs font-bold font-display transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  srtImportTab === "paste"
                    ? "bg-surface text-brand-text shadow-2xs font-bold"
                    : "text-sub hover:text-main"
                }`}
              >
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Dán SRT/VTT</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSrtImportTab("transcript");
                  setSrtImportError(null);
                }}
                className={`py-2 px-2 rounded-full text-[0.6875rem] sm:text-xs font-bold font-display transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  srtImportTab === "transcript"
                    ? "bg-surface text-brand-text shadow-2xs font-bold"
                    : "text-sub hover:text-main"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                <span className="truncate">Transcript thật</span>
              </button>
            </div>

            {/* 3. Tab Content */}
            {srtImportTab === "file" ? (
              <div className="space-y-3">
                <input
                  ref={srtFileInputRef}
                  type="file"
                  accept=".srt,.vtt,.txt"
                  onChange={handleSrtFileUpload}
                  className="hidden"
                />

                {/* Drag & Drop Card */}
                <div
                  onClick={() => srtFileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const file = e.dataTransfer.files?.[0];
                    if (file) {
                      const ext = file.name.split(".").pop()?.toLowerCase();
                      if (ext === "srt" || ext === "vtt" || ext === "txt") {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          const content = ev.target?.result as string;
                          if (content) {
                            setSrtPasteContent(content);
                            setSrtFileName(file.name);
                            setSrtImportError(null);
                            const preview = parseSrtContent(content);
                            setSrtPreviewCount(preview.length);
                          }
                        };
                        reader.readAsText(file, "UTF-8");
                      } else {
                        setSrtImportError("Chỉ hỗ trợ file có đuôi .srt, .vtt hoặc .txt");
                      }
                    }
                  }}
                  className="border-2 border-dashed border-theme hover:border-brand bg-canvas-subtle hover:bg-brand-tint rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-brand-tint text-brand-text flex items-center justify-center group-hover:scale-110 transition-transform mb-3 shadow-2xs">
                    <Upload className="w-6 h-6 stroke-[2]" />
                  </div>
                  <h4 className="text-sm font-bold font-display text-main">
                    Kéo thả file .SRT hoặc .VTT vào đây
                  </h4>
                  <p className="text-xs text-sub mt-1 max-w-sm">
                    Hoặc bấm vào khung để mở trình duyệt file trên máy tính của bạn
                  </p>
                  <div className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface text-brand-text text-xs font-bold border border-theme shadow-2xs group-hover:bg-[var(--xp-brand)] group-hover:text-white transition-all">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Chọn File từ máy tính</span>
                  </div>
                  <span className="text-[0.6875rem] text-sub mt-2 font-sans">
                    Định dạng hỗ trợ: .srt (SubRip), .vtt (WebVTT), .txt
                  </span>
                </div>

                {/* Selected File Badge */}
                {srtFileName && (
                  <div className="p-3 rounded-xl bg-brand-tint border border-brand-subtle flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-brand-text shrink-0" />
                      <span className="text-xs font-bold text-main truncate">
                        {srtFileName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSrtFileName("");
                        setSrtPasteContent("");
                        setSrtPreviewCount(0);
                      }}
                      className="w-7 h-7 rounded-full inline-flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ) : srtImportTab === "transcript" ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="transcript-textarea-input"
                    className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 font-display"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                    Dán Transcript thật từ YouTube / Ghi âm
                  </label>
                  {rawTranscriptInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setRawTranscriptInput("");
                        setSrtImportError(null);
                      }}
                      className="text-[0.6875rem] font-bold text-rose-500 hover:underline cursor-pointer"
                    >
                      Xóa trắng
                    </button>
                  )}
                </div>
                <textarea
                  id="transcript-textarea-input"
                  value={rawTranscriptInput}
                  onChange={(e) => {
                    setRawTranscriptInput(e.target.value);
                    setSrtImportError(null);
                  }}
                  placeholder="Copy trực tiếp từ 'Hiển thị bản chép lời' trên YouTube (ví dụ: 0:05\nWelcome back...) hoặc dán văn bản transcript thật (tối thiểu 10 ký tự)."
                  className="w-full h-44 p-3.5 rounded-2xl bg-surface-input border border-theme text-xs font-sans text-main resize-none focus:bg-surface focus:border-brand focus:outline-hidden transition-colors placeholder:text-muted-theme"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="srt-textarea-input"
                    className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 font-display"
                  >
                    <FileText className="w-3.5 h-3.5 text-purple-500" />
                    Nội dung phụ đề SubRip / WebVTT
                  </label>
                  {srtPasteContent && (
                    <button
                      type="button"
                      onClick={() => {
                        setSrtPasteContent("");
                        setSrtPreviewCount(0);
                      }}
                      className="text-[0.6875rem] font-bold text-rose-500 hover:underline cursor-pointer"
                    >
                      Xóa trắng
                    </button>
                  )}
                </div>

                <textarea
                  id="srt-textarea-input"
                  value={srtPasteContent}
                  onChange={(e) => {
                    setSrtPasteContent(e.target.value);
                    setSrtImportError(null);
                    if (e.target.value.trim().length > 20) {
                      const preview = parseSrtContent(e.target.value);
                      setSrtPreviewCount(preview.length);
                    } else {
                      setSrtPreviewCount(0);
                    }
                  }}
                  placeholder={`1\n00:00:01,000 --> 00:00:04,500\nWelcome to this English lesson.\n\n2\n00:00:05,000 --> 00:00:09,200\nToday we will learn key business vocabulary.`}
                  className="w-full h-44 p-3.5 rounded-2xl bg-surface-input border border-theme text-xs font-mono text-main resize-none focus:bg-surface focus:border-brand focus:outline-hidden transition-colors placeholder:text-muted-theme"
                  spellCheck={false}
                />
              </div>
            )}

            {/* 4. Live Parser Success & Preview Box */}
            {srtImportTab !== "transcript" && srtPreviewCount > 0 && (
              <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Đã nhận diện thành công {srtPreviewCount} câu phụ đề hợp lệ!</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[0.6875rem] font-sans font-bold border border-emerald-500/20">
                    Sẵn sàng nạp
                  </span>
                </div>

                {/* Preview first 2 cues */}
                <div className="space-y-1.5 pt-1">
                  {parsedSrtPreview
                    .slice(0, 2)
                    .map((cue, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-surface border border-emerald-200/60 dark:border-emerald-900/40 text-[0.6875rem] font-sans flex items-start gap-2"
                      >
                        <span className="font-sans tabular-nums font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-main font-bold truncate">
                            {cue.textEn}
                          </p>
                          <span className="text-[0.6875rem] font-sans tabular-nums text-sub">
                            {formatSubTime(cue.startTime)} → {formatSubTime(cue.endTime)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* 5. Error Alert */}
            {srtImportError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{srtImportError}</span>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 shrink-0 rounded-b-2xl">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[2.25rem] h-9 px-4 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all cursor-pointer"
            >
              Hủy Bỏ
            </button>

            {srtImportTab === "transcript" ? (
              <button
                type="button"
                onClick={handleImportTranscript}
                disabled={isAligningTranscript || rawTranscriptInput.trim().length < 10}
                className="min-h-[2.25rem] h-9 px-5 rounded-full bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer font-display active:scale-95"
              >
                {isAligningTranscript ? (
                  <span className="w-3.5 h-3.5 rounded-full bg-[var(--color-primary-contrast)]/75 animate-pulse shrink-0" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{isAligningTranscript ? "Đang căn chỉnh..." : "Căn Chỉnh & Nạp Transcript"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleImportSrt}
                disabled={srtPasteContent.trim().length < 20}
                className="min-h-[2.25rem] h-9 px-5 rounded-full bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer font-display active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>
                  Nạp {srtPreviewCount > 0 ? `${srtPreviewCount} Câu Phụ Đề` : "Vào Bài Học"}
                </span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
