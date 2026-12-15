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
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";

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
  const dialogRef = useRef<HTMLDivElement>(null);

  useDialogA11y({ isOpen, onClose, containerRef: dialogRef });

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
        title: `Đã đồng bộ ${mapped.length} câu từ Transcript!`,
        message: `Hệ thống đã căn chỉnh & dịch song ngữ cho "${activeVideo.title}".`,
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
      title: `Đã tự động cập nhật ${parsed.length} câu phụ đề .SRT vào web!`,
      message: "Timeline mốc mili-giây đã xuất hiện chuẩn 100% trên giao diện bài học!",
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
        className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center lg:pl-64 p-3 sm:p-4 bg-[var(--bg-modal-overlay)] backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="srt-import-modal-title"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl bg-surface rounded-2xl border border-theme shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] select-none font-sans"
        >
          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-theme flex items-center justify-between shrink-0 bg-surface">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-brand-tint text-brand-text border border-brand-subtle flex items-center justify-center shrink-0 shadow-2xs">
                <Upload className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 id="srt-import-modal-title" className="text-base font-bold font-display text-main">
                    Nhập Phụ Đề Song Ngữ
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-brand-tint text-brand-text text-[0.625rem] font-mono font-bold border border-brand-subtle">
                    .SRT / .VTT / .TXT
                  </span>
                </div>
                <p className="text-xs font-medium text-sub truncate mt-0.5">
                  {activeVideo
                    ? `Áp dụng vào video: ${activeVideo.title}`
                    : "Tự động đồng bộ mốc thời gian mili-giây chuẩn xác 100%"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ"
              className="min-w-[2.75rem] min-h-[2.75rem] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 rounded-xl bg-canvas-subtle hover:bg-surface-hover text-muted-theme hover:text-main border border-theme transition-all cursor-pointer"
              title="Đóng cửa sổ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1 min-h-0">
            {/* 1. Target Video Indicator Banner */}
            {activeVideo && (
              <div className="p-3 rounded-xl bg-canvas-subtle border border-theme flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
                    <Video className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[0.625rem] font-bold text-muted-theme uppercase tracking-wider block">
                      Video Đích Nhận Phụ Đề
                    </span>
                    <p className="text-xs font-bold text-main truncate">
                      {activeVideo.title}
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-tint text-emerald-text text-[0.625rem] font-bold border border-emerald-accent/30 shrink-0">
                  Đang chọn
                </span>
              </div>
            )}

            {/* 2. Modern 3-Tab Switcher (.SRT File | .SRT Paste | Real Transcript Align) */}
            <div className="p-1 rounded-xl bg-canvas-subtle border border-theme grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => {
                  setSrtImportTab("file");
                  setSrtImportError(null);
                }}
                className={`min-h-[2.75rem] sm:min-h-0 py-2 rounded-lg text-[0.6875rem] sm:text-xs font-bold font-display transition-all cursor-pointer flex items-center justify-center gap-1 ${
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
                className={`min-h-[2.75rem] sm:min-h-0 py-2 rounded-lg text-[0.6875rem] sm:text-xs font-bold font-display transition-all cursor-pointer flex items-center justify-center gap-1 ${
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
                className={`min-h-[2.75rem] sm:min-h-0 py-2 rounded-lg text-[0.6875rem] sm:text-xs font-bold font-display transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  srtImportTab === "transcript"
                    ? "bg-surface text-brand-text shadow-2xs font-bold"
                    : "text-sub hover:text-main"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-ai-accent shrink-0" />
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
                  <div className="mt-3.5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface text-brand-text text-xs font-bold border border-theme shadow-2xs group-hover:bg-brand group-hover:text-[var(--color-primary-contrast)] transition-all">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Chọn File từ máy tính</span>
                  </div>
                  <span className="text-[0.625rem] text-muted-theme mt-2 font-mono">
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
                      aria-label="Xóa file đã chọn"
                      className="min-w-[2.75rem] min-h-[2.75rem] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1 rounded-lg hover:bg-surface-hover text-muted-theme hover:text-main transition-colors cursor-pointer"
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
                    className="text-xs font-bold text-main flex items-center gap-1.5 font-display"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-ai-accent" />
                    Dán Transcript thật từ YouTube / Ghi âm
                  </label>
                  {rawTranscriptInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setRawTranscriptInput("");
                        setSrtImportError(null);
                      }}
                      className="text-[0.6875rem] font-bold text-crimson-text hover:underline cursor-pointer"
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
                  placeholder="Dán nội dung transcript gốc của video tại đây (tối thiểu 10 ký tự). Hệ thống sẽ tự tách câu, gán mốc thời gian và dịch song ngữ..."
                  className="w-full h-44 p-3.5 rounded-xl bg-surface-input border border-theme text-base sm:text-xs font-sans text-main resize-none focus:ring-2 focus:ring-[var(--color-primary-ring)] focus:border-brand focus:outline-hidden transition-all placeholder:text-muted-theme"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="srt-textarea-input"
                    className="text-xs font-bold text-main flex items-center gap-1.5 font-display"
                  >
                    <FileText className="w-3.5 h-3.5 text-ai-accent" />
                    Nội dung phụ đề SubRip / WebVTT
                  </label>
                  {srtPasteContent && (
                    <button
                      type="button"
                      onClick={() => {
                        setSrtPasteContent("");
                        setSrtPreviewCount(0);
                      }}
                      className="text-[0.6875rem] font-bold text-crimson-text hover:underline cursor-pointer"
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
                  className="w-full h-44 p-3.5 rounded-xl bg-surface-input border border-theme text-base sm:text-xs font-mono text-main resize-none focus:ring-2 focus:ring-[var(--color-primary-ring)] focus:border-brand focus:outline-hidden transition-all placeholder:text-muted-theme"
                  spellCheck={false}
                />
              </div>
            )}

            {/* 4. Live Parser Success & Preview Box */}
            {srtImportTab !== "transcript" && srtPreviewCount > 0 && (
              <div className="p-3.5 rounded-xl bg-emerald-tint border border-emerald-accent/30 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-text">
                    <CheckCircle2 className="w-4 h-4 text-emerald-text shrink-0" />
                    <span>Đã nhận diện thành công {srtPreviewCount} câu phụ đề hợp lệ!</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-surface text-emerald-text text-[0.625rem] font-mono font-bold border border-emerald-accent/30">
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
                        className="p-2.5 rounded-lg bg-surface border border-emerald-accent/30 text-[0.6875rem] font-sans flex items-start gap-2"
                      >
                        <span className="font-mono font-bold text-emerald-text shrink-0">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-main font-bold truncate">
                            {cue.textEn}
                          </p>
                          <span className="text-[0.625rem] font-mono text-muted-theme">
                            {formatSubTime(cue.startTime)} ➔ {formatSubTime(cue.endTime)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* 5. Error Alert */}
            {srtImportError && (
              <div
                role="alert"
                aria-live="polite"
                className="p-3 rounded-xl bg-crimson-tint border border-crimson-accent/40 text-crimson-text text-xs font-medium flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-crimson-text shrink-0" />
                <span>{srtImportError}</span>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:p-5 bg-canvas-subtle border-t border-theme flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 shrink-0 rounded-b-2xl">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[2.75rem] sm:min-h-[2.25rem] h-11 sm:h-9 px-4 rounded-xl bg-surface hover:bg-surface-hover text-main border border-theme text-xs font-bold transition-all cursor-pointer"
            >
              Hủy Bỏ
            </button>

            {srtImportTab === "transcript" ? (
              <button
                type="button"
                onClick={handleImportTranscript}
                disabled={isAligningTranscript || rawTranscriptInput.trim().length < 10}
                className="min-h-[2.75rem] sm:min-h-[2.25rem] h-11 sm:h-9 px-4 sm:px-5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-[var(--color-primary-contrast)] text-xs font-bold flex items-center gap-2 transition-all cursor-pointer font-display active:scale-95"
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
                className="min-h-[2.75rem] sm:min-h-[2.25rem] h-11 sm:h-9 px-4 sm:px-5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-[var(--color-primary-contrast)] text-xs font-bold flex items-center gap-2 transition-all cursor-pointer font-display active:scale-95"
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
