"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Languages,
  Eye,
  Search,
  Volume2,
  AlertTriangle,
  FileText,
  FileCode,
  Download,
  X,
  Check,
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
  const modalContainerRef = useRef<HTMLDivElement>(null);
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

  useDialogA11y({
    isOpen: isOpen && Boolean(activeVideo),
    onClose,
    containerRef: modalContainerRef,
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

      // Fallback Tier: Same-Origin SSRF-validated Proxy (`/api/youtube/subtitles/proxy`) across json3 -> srv1 -> raw
      if (isAllowedYouTubeTimedTextUrl(baseUrl)) {
        const cleanUrl = baseUrl.replace(/\\u0026/g, "&").replace(/\\\//g, "/");
        const formats: Array<string | null> = ["json3", "srv1", null];
        let parsedEn: ReturnType<typeof parseTimedTextAny> = [];

        for (const fmt of formats) {
          const uEn = new URL(cleanUrl);
          if (fmt) uEn.searchParams.set("fmt", fmt);
          else uEn.searchParams.delete("fmt");

          const proxyEnRes = await fetch(
            `/api/youtube/subtitles/proxy?url=${encodeURIComponent(uEn.toString())}`,
            { signal: AbortSignal.timeout(5500) }
          ).catch(() => null);

          if (proxyEnRes?.status === 429) break;
          if (proxyEnRes?.ok) {
            const rawEn = await proxyEnRes.text();
            const candidate = parseTimedTextAny(rawEn);
            if (candidate.length > 0) {
              parsedEn = candidate;
              break;
            }
          }
        }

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

      setXpSubError("Không trích xuất được nội dung từ luồng phụ đề này. Hãy thử track khác hoặc nạp .SRT.");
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

            const best =
              data.tracks.find((t: any) => t.lang?.startsWith("en") && !t.isAutoGenerated) ||
              data.tracks.find((t: any) => t.lang?.startsWith("en")) ||
              data.tracks.find((t: any) => t.languageCode === "en" && !t.isAutoGenerated) ||
              data.tracks[0];

            if (best) {
              setSelectedTrackUrl(best.baseUrl);
              void fetchPreviewSubtitles(best.baseUrl, selectedTargetLang, isBilingual);
            }
            return;
          }
        }
        if (isMounted) {
          setXpSubTracks([]);
          setXpSubError("Video này không có danh sách track CC khả dụng từ YouTube Server.");
        }
      } catch {
        if (isMounted) {
          setXpSubError("Không thể kết nối tới máy chủ để liệt kê track phụ đề.");
        }
      } finally {
        if (isMounted) setIsFetchingTracks(false);
      }
    })();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeVideo?.id]);

  const handleDownloadXpSubtitle = async (format: "srt" | "vtt" | "txt" | "json") => {
    if (!activeVideo || !selectedTrackUrl) return;

    try {
      addToast({
        type: "info",
        title: `Đang tạo file .${format.toUpperCase()}...`,
        message: "Vui lòng chờ trong giây lát.",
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
        a.download = `XP-Sub_${activeVideo.id}_${isBilingual ? "bilingual" : "mono"}.${format}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(downloadUrl);

        addToast({
          type: "success",
          title: `Đã tải file .${format.toUpperCase()}!`,
          message: "Đã lưu vào thư mục Tải xuống.",
        });
      } else {
        addToast({ type: "error", title: "Lỗi tải file", message: "Không thể tạo file từ máy chủ." });
      }
    } catch {
      addToast({ type: "error", title: "Lỗi kết nối", message: "Không thể tải file phụ đề." });
    }
  };

  const handleApply = () => {
    if (!activeVideo || xpSubPreviewSentences.length === 0) return;
    onInjectSubtitles(xpSubPreviewSentences);
    onClose();
    addToast({
      type: "success",
      title: `Đã nạp ${xpSubPreviewSentences.length} câu phụ đề!`,
      message: "Timeline bài học đã được cập nhật theo track đã chọn.",
    });
  };

  if (!isOpen || !activeVideo) return null;

  const filteredPreview = xpSubPreviewSentences.filter(
    (s) =>
      !searchPreviewQuery ||
      s.textEn.toLowerCase().includes(searchPreviewQuery.toLowerCase()) ||
      s.textVn.toLowerCase().includes(searchPreviewQuery.toLowerCase())
  );

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
        onClick={onClose}
      >
        <motion.div
          ref={modalContainerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="xpsub-modal-title"
          initial={{ opacity: 0, scale: 0.97, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 8 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl bg-surface rounded-2xl border border-theme shadow-xl overflow-hidden flex flex-col max-h-[90dvh] select-none font-sans"
        >
          {/* Folio Header */}
          <div className="p-4 sm:p-5 border-b border-theme flex items-center justify-between gap-3 shrink-0 bg-surface">
            <div className="flex items-center gap-2.5 min-w-0">
              <Languages className="w-5 h-5 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <div className="min-w-0">
                <h2 id="xpsub-modal-title" className="text-base sm:text-lg font-bold font-display text-main truncate">
                  Chọn nguồn phụ đề YouTube & dịch song ngữ
                </h2>
                <p className="text-xs text-sub truncate mt-0.5">
                  {activeVideo.title}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại chọn track phụ đề"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-surface-input hover:bg-surface-hover text-sub hover:text-main border border-theme transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-5 space-y-5 overflow-y-auto flex-1 min-h-0 text-xs">
            {/* Step 1: Track & Target Language */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-theme">
              <div className="space-y-1.5">
                <label htmlFor="xpsub-track-select" className="font-semibold text-main block text-xs">
                  Phụ đề gốc trên YouTube ({xpSubTracks.length} track)
                </label>
                <select
                  id="xpsub-track-select"
                  value={selectedTrackUrl}
                  onChange={(e) => {
                    setSelectedTrackUrl(e.target.value);
                    void fetchPreviewSubtitles(e.target.value, selectedTargetLang, isBilingual);
                  }}
                  disabled={isFetchingTracks || xpSubTracks.length === 0}
                  className="w-full px-3 py-2.5 rounded-xl bg-surface-input border border-theme text-main font-semibold text-xs focus:border-brand focus:outline-hidden transition-colors cursor-pointer"
                >
                  {xpSubTracks.length === 0 ? (
                    <option value="">
                      {isFetchingTracks ? "Đang quét danh sách phụ đề..." : "Không có track khả dụng"}
                    </option>
                  ) : (
                    xpSubTracks.map((t, i) => (
                      <option key={i} value={t.baseUrl}>
                        {t.languageName} {t.isAutoGenerated ? "(Tự động ASR)" : "(Thủ công)"}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="xpsub-target-lang" className="font-semibold text-main block text-xs">
                    Ngôn ngữ dịch kèm
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isBilingual}
                      onChange={(e) => {
                        setIsBilingual(e.target.checked);
                        void fetchPreviewSubtitles(selectedTrackUrl, selectedTargetLang, e.target.checked);
                      }}
                      className="rounded border-theme text-brand focus:ring-brand cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-brand-text">Hiển thị song ngữ</span>
                  </label>
                </div>

                <select
                  id="xpsub-target-lang"
                  value={selectedTargetLang}
                  onChange={(e) => {
                    setSelectedTargetLang(e.target.value);
                    void fetchPreviewSubtitles(selectedTrackUrl, e.target.value, isBilingual);
                  }}
                  disabled={!isBilingual || isFetchingTracks}
                  className="w-full px-3 py-2.5 rounded-xl bg-surface-input border border-theme text-main font-semibold text-xs focus:border-brand focus:outline-hidden disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <option value="vi">Tiếng Việt (Vietnamese)</option>
                  {xpSubTranslations.map((l) => (
                    <option key={l.languageCode} value={l.languageCode}>
                      {l.languageName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 2: Preview List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-main">
                  <Eye className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
                  <span>Xem trước câu thoại ({xpSubPreviewSentences.length} câu)</span>
                </div>

                <div className="relative w-full sm:w-56">
                  <label htmlFor="xpsub-preview-search" className="sr-only">
                    Lọc câu thoại xem trước
                  </label>
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-sub pointer-events-none" aria-hidden="true" />
                  <input
                    id="xpsub-preview-search"
                    type="text"
                    value={searchPreviewQuery}
                    onChange={(e) => setSearchPreviewQuery(e.target.value)}
                    placeholder="Lọc từ khóa..."
                    className="h-9 pl-8 pr-8 rounded-full bg-surface-input border border-theme text-xs font-medium text-main placeholder:text-sub focus:bg-surface focus:border-brand focus:outline-hidden w-full transition-colors"
                  />
                  {searchPreviewQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchPreviewQuery("")}
                      aria-label="Xóa từ khóa tìm kiếm"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center text-sub hover:text-main hover:bg-surface-hover cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="border border-theme rounded-xl min-h-[14rem] max-h-80 overflow-y-auto bg-canvas-subtle divide-y divide-[var(--xp-border)] font-sans text-xs">
                {isFetchingTracks || isExtractingPreview ? (
                  <div className="p-3 space-y-2.5">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="py-2 space-y-1.5">
                        <ShimmerBox className="h-3 rounded w-16" />
                        <ShimmerBox className="h-4 rounded w-3/4" />
                        <ShimmerBox className="h-3 rounded w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : filteredPreview.length === 0 ? (
                  <div className="py-12 px-4 text-center text-sub font-medium">
                    {xpSubPreviewSentences.length === 0
                      ? "Chưa có dữ liệu xem trước. Hãy chọn một track phụ đề ở trên."
                      : "Không tìm thấy câu nào khớp từ khóa."}
                  </div>
                ) : (
                  filteredPreview.map((s, idx) => (
                    <div
                      key={idx}
                      className="px-3.5 py-2.5 hover:bg-surface flex items-start gap-3 transition-colors"
                    >
                      <span className="text-xs font-semibold text-brand-text tabular-nums shrink-0 mt-0.5">
                        {formatSubTime(s.startTime)}
                      </span>
                      <div className="space-y-0.5 flex-1 min-w-0">
                        <p className="text-main font-semibold leading-snug break-words">
                          {s.textEn}
                        </p>
                        {s.textVn && (
                          <p className="text-sub text-xs leading-relaxed">
                            {s.textVn}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakLessonText(s.textEn)}
                        aria-label={`Nghe mẫu câu ${s.textEn}`}
                        className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-surface-hover text-sub hover:text-brand-text transition-colors cursor-pointer shrink-0"
                        title="Nghe thử phát âm"
                      >
                        <Volume2 className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {xpSubError && (
              <div className="border-l-2 border-[var(--color-danger)] pl-3 py-1 text-crimson-text text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                <span>{xpSubError}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 sm:p-5 bg-surface border-t border-theme flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-full bg-surface-input border border-theme hover:border-theme-strong text-main text-xs font-semibold transition-colors cursor-pointer"
            >
              Đóng
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleDownloadXpSubtitle("txt")}
                disabled={xpSubPreviewSentences.length === 0}
                className="h-9 px-3 rounded-full bg-surface-input hover:bg-surface-hover text-main text-xs font-semibold border border-theme transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
              >
                <FileText className="w-3.5 h-3.5 text-sub" strokeWidth={1.85} aria-hidden="true" />
                <span>.TXT</span>
              </button>

              <button
                type="button"
                onClick={() => void handleDownloadXpSubtitle("vtt")}
                disabled={xpSubPreviewSentences.length === 0}
                className="h-9 px-3 rounded-full bg-surface-input hover:bg-surface-hover text-main text-xs font-semibold border border-theme transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
              >
                <FileCode className="w-3.5 h-3.5 text-sub" strokeWidth={1.85} aria-hidden="true" />
                <span>.VTT</span>
              </button>

              <button
                type="button"
                onClick={() => void handleDownloadXpSubtitle("srt")}
                disabled={xpSubPreviewSentences.length === 0}
                className="h-9 px-3.5 rounded-full bg-surface-input hover:bg-surface-hover text-emerald-text text-xs font-semibold border border-theme transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                <span>Tải .SRT</span>
              </button>

              <button
                type="button"
                onClick={handleApply}
                disabled={xpSubPreviewSentences.length === 0}
                className="h-9 px-5 rounded-full bg-brand hover:bg-brand-hover disabled:opacity-40 disabled:cursor-not-allowed text-[var(--color-primary-contrast)] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>Áp dụng vào video</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
