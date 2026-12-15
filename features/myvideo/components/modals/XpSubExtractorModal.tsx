"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Settings2,
  Eye,
  Search,
  Volume2,
  AlertTriangle,
  FileText,
  FileCode,
  Download,
  X,
} from "lucide-react";
import { CaptionTrackInfo, TranslationLanguageInfo } from "@/features/listening/services/xpSubExtractor";
import {
  parseTimedTextAny,
  parseVnTimedTextAny,
  extractDictationWord,
} from "@/features/listening/services/youtubeSubtitleParser";
import {
  normalizeSubtitlePipeline,
  NormalizedCue,
} from "@/features/listening/services/subtitleNormalizer";
import { translateMissingVietnameseBatch } from "@/features/listening/services/subtitleTranslateHelper";
import { isAllowedYouTubeTimedTextUrl } from "@/infrastructure/security/youtubeSubtitleUrl";
import { SubtitleSentence, YouTubeVideoItem } from "@/stores/videoStore";
import { speakLessonText } from "@/shared/utils/ttsEngine";
import { Toast } from "@/stores/notificationStore";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";

interface XpSubExtractorModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeVideo: YouTubeVideoItem | null;
  onInjectSubtitles: (subtitles: SubtitleSentence[]) => void;
  addToast: (toast: Omit<Toast, "id">) => void;
}

function formatSubTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const XpSubExtractorModal: React.FC<XpSubExtractorModalProps> = ({
  isOpen,
  onClose,
  activeVideo,
  onInjectSubtitles,
  addToast,
}) => {
  const [isFetchingTracks, setIsFetchingTracks] = useState(false);
  const [xpSubTracks, setXpSubTracks] = useState<CaptionTrackInfo[]>([]);
  const [xpSubTranslations, setXpSubTranslations] = useState<TranslationLanguageInfo[]>([]);
  const [selectedTrackUrl, setSelectedTrackUrl] = useState<string>("");
  const [selectedTargetLang, setSelectedTargetLang] = useState<string>("vi");
  const [isBilingual, setIsBilingual] = useState<boolean>(true);
  const [xpSubPreviewSentences, setXpSubPreviewSentences] = useState<SubtitleSentence[]>([]);
  const [isExtractingPreview, setIsExtractingPreview] = useState<boolean>(false);
  const [xpSubError, setXpSubError] = useState<string | null>(null);
  const [searchPreviewQuery, setSearchPreviewQuery] = useState<string>("");
  const dialogRef = useRef<HTMLDivElement>(null);

  useDialogA11y({
    isOpen: Boolean(isOpen && activeVideo),
    onClose,
    containerRef: dialogRef,
  });

  const fetchPreviewSubtitles = async (baseUrl: string, targetLang: string, bilingual: boolean) => {
    if (!activeVideo || !baseUrl) return;
    setIsExtractingPreview(true);
    setXpSubError(null);

    try {
      const res = await fetch("/api/youtube/subtitles/inject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId: activeVideo.id,
          videoTitle: activeVideo.title,
          trackBaseUrl: baseUrl,
          targetLang,
          isBilingual: bilingual,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.subtitles) && data.subtitles.length > 0) {
          setXpSubPreviewSentences(data.subtitles);
          return;
        }
      }

      // Fallback Tier: Same-Origin SSRF-validated Proxy (`/api/youtube/subtitles/proxy`)
      if (isAllowedYouTubeTimedTextUrl(baseUrl)) {
        const cleanUrl = baseUrl.replace(/\\u0026/g, "&").replace(/\\\//g, "/");
        const uEn = new URL(cleanUrl);
        uEn.searchParams.set("fmt", "json3");
        const proxyEnRes = await fetch(
          `/api/youtube/subtitles/proxy?url=${encodeURIComponent(uEn.toString())}`,
          { signal: AbortSignal.timeout(6000) }
        );
        if (proxyEnRes.ok) {
          const rawEn = await proxyEnRes.text();
          const parsedEn = parseTimedTextAny(rawEn);
          if (parsedEn.length > 0) {
            let parsedVn: { startTime: number; endTime?: number; textVn: string }[] = [];
            if (bilingual && targetLang) {
              try {
                const uVn = new URL(cleanUrl);
                uVn.searchParams.set("fmt", "json3");
                uVn.searchParams.set("tlang", targetLang);
                const proxyVnRes = await fetch(
                  `/api/youtube/subtitles/proxy?url=${encodeURIComponent(uVn.toString())}`,
                  { signal: AbortSignal.timeout(5000) }
                );
                if (proxyVnRes.ok) {
                  parsedVn = parseVnTimedTextAny(await proxyVnRes.text());
                }
              } catch {}
            }

            const normalized = normalizeSubtitlePipeline(parsedEn as NormalizedCue[], parsedVn);
            const finalItems =
              bilingual && targetLang === "vi"
                ? await translateMissingVietnameseBatch(normalized)
                : normalized;

            const mapped: SubtitleSentence[] = finalItems.map((it, idx) => ({
              id: `xpsub_${activeVideo.id}_${idx + 1}`,
              startTime: it.startTime,
              endTime: it.endTime,
              textEn: it.textEn,
              textVn: bilingual ? it.textVn : "",
              dictationWord: extractDictationWord(it.textEn),
              wordTimings: it.wordTimings,
            }));
            setXpSubPreviewSentences(mapped);
            return;
          }
        }
      }

      setXpSubError("Không trích xuất được nội dung từ luồng phụ đề này. Hãy thử chọn track khác hoặc nạp .SRT.");
    } catch (e: any) {
      console.warn("Preview fetch warning:", e);
      setXpSubError("Lỗi kết nối khi trích xuất phụ đề từ YouTube.");
    } finally {
      setIsExtractingPreview(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !activeVideo) return;

    let isMounted = true;
    setIsFetchingTracks(true);
    setXpSubError(null);
    setXpSubPreviewSentences([]);

    (async () => {
      try {
        const res = await fetch(`/api/youtube/subtitles/tracks?videoId=${activeVideo.id}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success && Array.isArray(data.tracks) && data.tracks.length > 0) {
            setXpSubTracks(data.tracks);
            setXpSubTranslations(data.translationLanguages || []);

            let best = data.tracks.find((t: any) => t.languageCode === "en" && !t.isAutoGenerated);
            if (!best) best = data.tracks.find((t: any) => t.languageCode === "en");
            if (!best) best = data.tracks[0];

            if (best) {
              setSelectedTrackUrl(best.baseUrl);
              fetchPreviewSubtitles(best.baseUrl, selectedTargetLang, isBilingual);
            }
            return;
          }
        }
        if (isMounted) setXpSubError("Video YouTube này không có sẵn phụ đề từ YouTube Server.");
      } catch (err: any) {
        if (isMounted) setXpSubError("Không thể kết nối tới Server API trích xuất phụ đề.");
      } finally {
        if (isMounted) setIsFetchingTracks(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [isOpen, activeVideo?.id]);

  const handleDownloadXpSubtitle = async (format: "srt" | "vtt" | "txt" | "json") => {
    if (!activeVideo || !selectedTrackUrl) return;

    try {
      addToast({
        type: "info",
        title: `Đang tạo file .${format.toUpperCase()}...`,
        message: "Vui lòng chờ trong giây lát...",
      });

      const res = await fetch("/api/youtube/subtitles/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId: activeVideo.id,
          trackBaseUrl: selectedTrackUrl,
          format,
          isBilingual,
          targetLang: selectedTargetLang,
        }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = `[XP-Sub]_${activeVideo.id}_${isBilingual ? "bilingual" : "mono"}.${format}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(downloadUrl);

        addToast({
          type: "success",
          title: `Tải file .${format.toUpperCase()} thành công!`,
          message: `File đã được lưu vào thư mục Download của thiết bị.`,
        });
      } else {
        addToast({ type: "error", title: "Lỗi tải file", message: "Không thể tạo file tải xuống từ Server." });
      }
    } catch (e) {
      addToast({ type: "error", title: "Lỗi kết nối", message: "Không thể tải file phụ đề." });
    }
  };

  const handleApply = () => {
    if (!activeVideo || xpSubPreviewSentences.length === 0) return;
    onInjectSubtitles(xpSubPreviewSentences);
    onClose();
    addToast({
      type: "success",
      title: `Đã tự động cập nhật ${xpSubPreviewSentences.length} câu phụ đề vào web!`,
      message: "Timeline mốc mili-giây đã xuất hiện chuẩn 100% trên giao diện bài học!",
    });
  };

  if (!isOpen || !activeVideo) return null;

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
          aria-labelledby="xp-sub-extractor-title"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl lg:max-w-5xl bg-surface rounded-2xl border border-theme shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] select-none font-sans"
        >
          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-theme flex items-center justify-between shrink-0 bg-surface">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-primary-tint)] text-ai-accent border border-brand-subtle flex items-center justify-center shrink-0 shadow-2xs">
                <Sparkles className="w-5 h-5 text-ai-accent stroke-[2]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 id="xp-sub-extractor-title" className="text-base font-bold font-display text-main">
                    XP-Sub AI Extractor Engine
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--color-primary-tint)] text-ai-accent text-[0.625rem] font-mono font-bold border border-brand-subtle">
                    AI ENGINE
                  </span>
                </div>
                <p className="text-xs font-medium text-sub truncate mt-0.5">
                  Trích xuất & đồng bộ phụ đề song ngữ tự động cho video: {activeVideo.title}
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
          <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1 min-h-0 text-xs">
            {/* Stage 1: Track & Translation Selection Controls */}
            <div className="p-4 rounded-xl bg-canvas-subtle border border-theme space-y-3.5 shadow-2xs">
              <div className="flex items-center justify-between border-b border-theme pb-2.5">
                <span className="font-bold uppercase tracking-wider text-ai-accent text-[0.6875rem] flex items-center gap-1.5 font-display">
                  <Settings2 className="w-3.5 h-3.5 text-ai-accent" /> BƯỚC 1: CHỌN NGUỒN PHỤ ĐỀ & NGÔN NGỮ DỊCH
                </span>
                {isFetchingTracks && (
                  <span
                    role="status"
                    aria-label="Đang tải dữ liệu từ YouTube"
                    className="text-[0.6875rem] font-bold text-amber-text flex items-center gap-2"
                  >
                    <span className="h-2.5 w-10 rounded-full bg-amber-tint animate-pulse shrink-0" />
                    <span>Đang tải dữ liệu từ YouTube...</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Track Selection */}
                <div className="space-y-1.5">
                  <label htmlFor="xp-sub-track-select" className="font-bold text-main block text-[0.6875rem]">
                    1. Phụ đề gốc từ YouTube ({xpSubTracks.length} bản khả dụng):
                  </label>
                  <select
                    id="xp-sub-track-select"
                    value={selectedTrackUrl}
                    onChange={(e) => {
                      setSelectedTrackUrl(e.target.value);
                      fetchPreviewSubtitles(e.target.value, selectedTargetLang, isBilingual);
                    }}
                    disabled={isFetchingTracks || xpSubTracks.length === 0}
                    className="w-full p-2.5 rounded-xl bg-surface-input border border-theme text-main font-bold text-base sm:text-xs shadow-2xs focus:ring-2 focus:ring-[var(--color-primary-ring)] focus:border-brand focus:outline-hidden transition-all"
                  >
                    {xpSubTracks.length === 0 ? (
                      <option value="">-- Đang tìm phụ đề khả dụng --</option>
                    ) : (
                      xpSubTracks.map((t, i) => (
                        <option key={i} value={t.baseUrl}>
                          {t.languageName} {t.isAutoGenerated ? "(Tự động ASR)" : "(Thủ công)"}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Translation Controls */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="xp-sub-lang-select" className="font-bold text-main block text-[0.6875rem]">
                      2. Tự động dịch sang Tiếng Việt:
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isBilingual}
                        onChange={(e) => {
                          setIsBilingual(e.target.checked);
                          fetchPreviewSubtitles(selectedTrackUrl, selectedTargetLang, e.target.checked);
                        }}
                        className="rounded-md border-theme accent-[var(--xp-brand)] focus:ring-[var(--color-primary-ring)] cursor-pointer"
                      />
                      <span className="text-[0.6875rem] font-bold text-ai-accent">Song ngữ</span>
                    </label>
                  </div>

                  <select
                    id="xp-sub-lang-select"
                    value={selectedTargetLang}
                    onChange={(e) => {
                      setSelectedTargetLang(e.target.value);
                      fetchPreviewSubtitles(selectedTrackUrl, e.target.value, isBilingual);
                    }}
                    disabled={!isBilingual || isFetchingTracks}
                    className="w-full p-2.5 rounded-xl bg-surface-input border border-theme text-main font-bold text-base sm:text-xs shadow-2xs focus:ring-2 focus:ring-[var(--color-primary-ring)] focus:border-brand focus:outline-hidden disabled:opacity-50 transition-all"
                  >
                    <option value="vi">🇻🇳 Tiếng Việt (Vietnamese)</option>
                    {xpSubTranslations.map((l) => (
                      <option key={l.languageCode} value={l.languageCode}>
                        {l.languageName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Stage 2: Interactive Live Preview Terminal */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold uppercase tracking-wider text-sub text-[0.6875rem] flex items-center gap-1.5 font-display">
                  <Eye className="w-3.5 h-3.5 text-emerald-text" /> BƯỚC 2: XEM TRƯỚC VÀ KIỂM TRA PHỤ ĐỀ (LIVE PREVIEW)
                </span>

                <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                  <div className="relative flex-1 sm:flex-initial min-w-[8.75rem]">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-theme" />
                    <input
                      type="text"
                      value={searchPreviewQuery}
                      onChange={(e) => setSearchPreviewQuery(e.target.value)}
                      placeholder="Lọc từ vựng..."
                      aria-label="Lọc từ vựng xem trước"
                      className="h-11 sm:h-8 pl-8 pr-3 rounded-xl bg-surface-input border border-theme text-main placeholder:text-muted-theme text-base sm:text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-[var(--color-primary-ring)] w-full sm:w-40"
                    />
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-tint text-emerald-text font-mono text-[0.6875rem] font-bold border border-emerald-accent/30 shadow-2xs">
                    {xpSubPreviewSentences.length} Câu
                  </span>
                </div>
              </div>

              {/* Preview Container */}
              <div className="border border-theme rounded-xl min-h-[15rem] max-h-80 overflow-y-auto bg-canvas-subtle p-3 font-sans text-xs space-y-2">
                {isExtractingPreview ? (
                  <div className="space-y-2.5">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="p-3 rounded-xl bg-surface border border-theme space-y-2">
                        <ShimmerBox className="h-3.5 rounded-md w-20" />
                        <ShimmerBox className="h-4 rounded-md w-3/4" />
                        <ShimmerBox className="h-3.5 rounded-md w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : xpSubPreviewSentences.length === 0 ? (
                  <div className="py-10 text-center text-muted-theme font-medium">
                    Chưa chọn track phụ đề. Vui lòng chọn track từ danh sách ở Bước 1.
                  </div>
                ) : (
                  xpSubPreviewSentences
                    .filter(
                      (s) =>
                        !searchPreviewQuery ||
                        s.textEn.toLowerCase().includes(searchPreviewQuery.toLowerCase()) ||
                        s.textVn.toLowerCase().includes(searchPreviewQuery.toLowerCase())
                    )
                    .map((s, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-surface hover:bg-[var(--color-primary-tint)] border border-theme flex items-start gap-3 group transition-all shadow-2xs"
                      >
                        <span className="px-2 py-0.5 rounded-md bg-[var(--color-primary-tint)] text-ai-accent border border-brand-subtle text-[0.65625rem] font-mono font-bold shrink-0">
                          {formatSubTime(s.startTime)}
                        </span>
                        <div className="space-y-0.5 flex-1 min-w-0">
                          <p className="text-main font-bold leading-snug break-words">
                            {s.textEn}
                          </p>
                          {s.textVn && (
                            <p className="text-sub text-[0.6875rem] font-medium leading-relaxed">
                              {s.textVn}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakLessonText(s.textEn)}
                          aria-label={`Nghe thử câu ${idx + 1}`}
                          className="min-w-[2.75rem] min-h-[2.75rem] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 rounded-lg hover:bg-surface-hover text-muted-theme hover:text-ai-accent transition-colors cursor-pointer shrink-0 opacity-60 group-hover:opacity-100"
                          title="Nghe thử âm thanh"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Error Alert */}
            {xpSubError && (
              <div
                role="alert"
                aria-live="polite"
                className="p-3 rounded-xl bg-crimson-tint border border-crimson-accent/40 text-crimson-text text-xs font-medium flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-crimson-text shrink-0" />
                <span>{xpSubError}</span>
              </div>
            )}
          </div>

          {/* Modal Footer & Action Toolbar */}
          <div className="p-4 sm:p-5 bg-canvas-subtle border-t border-theme flex flex-wrap items-center justify-between gap-2.5 shrink-0 rounded-b-2xl">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[2.75rem] sm:min-h-0 h-11 sm:h-9 px-4 rounded-xl bg-surface hover:bg-surface-hover text-main border border-theme text-xs font-bold transition-all cursor-pointer"
            >
              Đóng
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleDownloadXpSubtitle("txt")}
                disabled={xpSubPreviewSentences.length === 0}
                className="min-h-[2.75rem] sm:min-h-0 h-11 sm:h-9 px-3 rounded-xl bg-surface hover:bg-surface-hover text-main text-xs font-bold border border-theme transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
              >
                <FileText className="w-3.5 h-3.5 text-sub" />
                <span>.TXT</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadXpSubtitle("vtt")}
                disabled={xpSubPreviewSentences.length === 0}
                className="min-h-[2.75rem] sm:min-h-0 h-11 sm:h-9 px-3 rounded-xl bg-surface hover:bg-surface-hover text-main text-xs font-bold border border-theme transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
              >
                <FileCode className="w-3.5 h-3.5 text-amber-text" />
                <span>.VTT</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadXpSubtitle("srt")}
                disabled={xpSubPreviewSentences.length === 0}
                className="min-h-[2.75rem] sm:min-h-0 h-11 sm:h-9 px-3 rounded-xl bg-emerald-accent hover:opacity-90 text-[var(--color-primary-contrast)] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải .SRT</span>
              </button>

              <button
                type="button"
                onClick={handleApply}
                disabled={xpSubPreviewSentences.length === 0}
                className="min-h-[2.75rem] sm:min-h-0 h-11 sm:h-9 px-5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-[var(--color-primary-contrast)] text-xs font-bold shadow-md flex items-center gap-2 transition-all cursor-pointer font-display active:scale-95"
              >
                <Sparkles className="w-4 h-4 text-[var(--color-primary-contrast)]" />
                <span>1-Click Nạp Vào Video (0ms)</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
