"use client";

import React, { useEffect, useRef } from "react";
import {
  Headphones,
  Languages,
  Mic,
  Pause,
  RotateCcw,
  Speech,
  Volume2,
} from "lucide-react";

export interface ShadowingActionDeckProps {
  isRecording: boolean;
  recordingTime: number;
  isPlayingSample: boolean;
  userAudioUrl: string | null;
  isPlayingUserAudio: boolean;
  setIsPlayingUserAudio: (playing: boolean) => void;
  userAudioPlayerRef: React.RefObject<HTMLAudioElement | null>;
  hasHelperContent?: boolean;
  hasTranslation?: boolean;
  hasIpa?: boolean;
  hideTranslation: boolean;
  onToggleHideTranslation: () => void;
  showIpa?: boolean;
  onToggleShowIpa?: () => void;
  canReset: boolean;
  hideReset?: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onToggleSampleAudio: () => void;
  onResetSentence: () => void;
}

function formatRecordingTimer(seconds: number): string {
  const safeSec = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safeSec / 60);
  const secs = safeSec % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

/**
 * Hardware-accelerated 3-bar microphone visualizer driven directly by
 * `xp:audio-energy` DOM CustomEvents (60fps GPU scaleY, zero React re-renders).
 */
const LiveMicVisualizer: React.FC = React.memo(function LiveMicVisualizer() {
  const bar0Ref = useRef<HTMLSpanElement | null>(null);
  const bar1Ref = useRef<HTMLSpanElement | null>(null);
  const bar2Ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const applyLevel = (energy: number) => {
      const clamped = Math.max(0, Math.min(1, energy * 3.2));
      const s0 = 0.38 + clamped * 0.52;
      const s1 = 0.55 + clamped * 0.45;
      const s2 = 0.36 + clamped * 0.56;
      if (bar0Ref.current) bar0Ref.current.style.transform = `scaleY(${s0.toFixed(2)})`;
      if (bar1Ref.current) bar1Ref.current.style.transform = `scaleY(${s1.toFixed(2)})`;
      if (bar2Ref.current) bar2Ref.current.style.transform = `scaleY(${s2.toFixed(2)})`;
    };

    const handleEnergy = (event: Event) => {
      const detail = (event as CustomEvent<number>).detail;
      applyLevel(typeof detail === "number" ? detail : 0);
    };

    applyLevel(0.14);
    window.addEventListener("xp:audio-energy", handleEnergy);
    return () => window.removeEventListener("xp:audio-energy", handleEnergy);
  }, []);

  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center gap-[2px] w-3.5 h-3.5 shrink-0"
    >
      <span
        ref={bar0Ref}
        className="w-[2.5px] h-3 rounded-full bg-current transition-transform duration-75 origin-center"
        style={{ transform: "scaleY(0.45)" }}
      />
      <span
        ref={bar1Ref}
        className="w-[2.5px] h-3.5 rounded-full bg-current transition-transform duration-75 origin-center"
        style={{ transform: "scaleY(0.75)" }}
      />
      <span
        ref={bar2Ref}
        className="w-[2.5px] h-3 rounded-full bg-current transition-transform duration-75 origin-center"
        style={{ transform: "scaleY(0.42)" }}
      />
    </span>
  );
});

export const ShadowingActionDeck: React.FC<ShadowingActionDeckProps> = React.memo(
  function ShadowingActionDeck({
    isRecording,
    recordingTime,
    isPlayingSample,
    userAudioUrl,
    isPlayingUserAudio,
    setIsPlayingUserAudio,
    userAudioPlayerRef,
    hasHelperContent = false,
    hasTranslation,
    hasIpa = false,
    hideTranslation,
    onToggleHideTranslation,
    showIpa = false,
    onToggleShowIpa,
    canReset,
    hideReset = false,
    onStartRecording,
    onStopRecording,
    onToggleSampleAudio,
    onResetSentence,
  }) {
    const formattedTimer = formatRecordingTimer(recordingTime);

    const handleToggleUserAudio = () => {
      const player = userAudioPlayerRef.current;
      if (!player || !userAudioUrl) return;

      if (isPlayingUserAudio) {
        player.pause();
        player.currentTime = 0;
        setIsPlayingUserAudio(false);
        return;
      }

      if (isPlayingSample) {
        onToggleSampleAudio();
      }
      player.currentTime = 0;
      setIsPlayingUserAudio(true);
      try {
        const playResult = player.play();
        if (playResult && typeof playResult.catch === "function") {
          playResult.catch(() => {
            setIsPlayingUserAudio(false);
          });
        }
      } catch {
        setIsPlayingUserAudio(false);
      }
    };

    return (
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {/* Tier 1 (Primary) + Tier 2 (Soft Tonal Secondary Pills — Zero inner keycap boxes) */}
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          {!isRecording ? (
            <button
              type="button"
              onClick={onStartRecording}
              aria-label="Thu âm & Chấm điểm (Phím W)"
              title="Bắt đầu thu âm & chấm điểm AI (Phím W)"
              className="inline-flex items-center justify-center gap-2 h-11 sm:h-9 px-4 rounded-full text-xs font-bold text-[var(--color-primary-contrast)] bg-brand hover:bg-brand-hover transition-colors duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] flex-1 sm:flex-initial"
            >
              <Mic className="w-3.5 h-3.5 shrink-0 stroke-[2.2]" />
              <span>Thu âm</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStopRecording}
              aria-label={`Dừng thu (${recordingTime}s) (Phím W)`}
              title="Dừng thu âm & chấm điểm (Phím W)"
              className="inline-flex items-center justify-center gap-2 h-11 sm:h-9 px-4 rounded-full text-xs font-bold text-[var(--text-inverse)] bg-crimson-accent hover:bg-[var(--color-danger-hover)] transition-colors duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-danger)]/40 flex-1 sm:flex-initial"
            >
              <LiveMicVisualizer />
              <span>Dừng thu</span>
              <span aria-hidden="true" className="opacity-70 font-normal">
                ·
              </span>
              <span className="font-sans font-bold tabular-nums min-w-[2.6ch] text-left">
                {formattedTimer}
              </span>
            </button>
          )}

          {/* Soft Tonal Secondary: Sample Audio */}
          <button
            type="button"
            disabled={isRecording}
            onClick={onToggleSampleAudio}
            aria-label={
              isPlayingSample
                ? "Tạm dừng nghe câu mẫu (Phím Space)"
                : "Nghe câu mẫu (Phím Space)"
            }
            title="Phát / Tạm dừng câu mẫu (Phím Space)"
            className={`inline-flex items-center justify-center gap-1.5 h-11 sm:h-9 px-3.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] disabled:opacity-40 disabled:pointer-events-none flex-1 sm:flex-initial ${
              isPlayingSample
                ? "bg-brand-tint text-brand-text font-bold"
                : "bg-surface-hover border border-theme text-main hover:bg-surface"
            }`}
          >
            {isPlayingSample ? (
              <Pause className="w-3.5 h-3.5 fill-current shrink-0" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-sub shrink-0" />
            )}
            <span>{isPlayingSample ? "Đang phát" : "Nghe mẫu"}</span>
          </button>

          {/* Soft Tonal Secondary: Replay Learner's Own Voice */}
          {userAudioUrl && !isRecording && (
            <button
              type="button"
              onClick={handleToggleUserAudio}
              aria-pressed={isPlayingUserAudio}
              aria-label={
                isPlayingUserAudio
                  ? "Tạm dừng nghe lại giọng bạn"
                  : "Nghe lại giọng bạn"
              }
              title={
                isPlayingUserAudio
                  ? "Tạm dừng bản thu của bạn"
                  : "Nghe lại bản thu giọng nói của bạn"
              }
              className={`inline-flex items-center justify-center gap-1.5 h-11 sm:h-9 px-3.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] flex-1 sm:flex-initial ${
                isPlayingUserAudio
                  ? "bg-emerald-tint text-emerald-text font-bold"
                  : "bg-surface-hover border border-theme text-main hover:bg-surface"
              }`}
            >
              {isPlayingUserAudio ? (
                <Pause className="w-3.5 h-3.5 fill-current shrink-0" />
              ) : (
                <Headphones className="w-3.5 h-3.5 text-sub shrink-0" />
              )}
              <span>{isPlayingUserAudio ? "Đang nghe" : "Giọng bạn"}</span>
            </button>
          )}
        </div>

        {/* Tier 3 (Borderless Ghost Right Utilities — Zero Visual Clutter) */}
        <div className="flex items-center justify-end gap-1 ml-auto">
          {(hasTranslation ?? hasHelperContent) && (
            <button
              type="button"
              aria-pressed={!hideTranslation}
              onClick={onToggleHideTranslation}
              title={!hideTranslation ? "Ẩn bản dịch tiếng Việt" : "Hiện bản dịch tiếng Việt"}
              className={`inline-flex items-center justify-center gap-1.5 h-11 sm:h-9 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                !hideTranslation
                  ? "bg-brand-tint/65 text-brand-text hover:bg-brand-tint"
                  : "text-sub hover:text-main hover:bg-surface-hover"
              }`}
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span>{!hideTranslation ? "Ẩn dịch" : "Hiện dịch"}</span>
            </button>
          )}

          {hasIpa && onToggleShowIpa && (
            <button
              type="button"
              aria-pressed={showIpa}
              onClick={onToggleShowIpa}
              title={showIpa ? "Ẩn phiên âm IPA" : "Xem phiên âm IPA của câu"}
              className={`inline-flex items-center justify-center gap-1.5 h-11 sm:h-9 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                showIpa
                  ? "bg-brand-tint/65 text-brand-text hover:bg-brand-tint"
                  : "text-sub hover:text-main hover:bg-surface-hover"
              }`}
            >
              <Speech className="w-3.5 h-3.5 shrink-0" />
              <span>{showIpa ? "Ẩn IPA" : "Xem IPA"}</span>
            </button>
          )}

          {canReset && !hideReset && !isRecording && (
            <button
              type="button"
              onClick={onResetSentence}
              title="Xóa bản thu & làm lại câu này"
              aria-label="Làm lại câu này"
              className="h-11 w-11 sm:h-9 sm:w-9 rounded-full text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer flex items-center justify-center active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }
);
