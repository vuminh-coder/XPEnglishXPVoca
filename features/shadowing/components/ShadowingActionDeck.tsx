"use client";

import React, { useEffect, useRef } from "react";
import {
  Eye,
  EyeOff,
  Headphones,
  Mic,
  Pause,
  RotateCcw,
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
  hasHelperContent: boolean;
  hideTranslation: boolean;
  onToggleHideTranslation: () => void;
  canReset: boolean;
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
        className="w-[2.5px] h-3 rounded-full bg-white transition-transform duration-75 origin-center"
        style={{ transform: "scaleY(0.45)" }}
      />
      <span
        ref={bar1Ref}
        className="w-[2.5px] h-3.5 rounded-full bg-white transition-transform duration-75 origin-center"
        style={{ transform: "scaleY(0.75)" }}
      />
      <span
        ref={bar2Ref}
        className="w-[2.5px] h-3 rounded-full bg-white transition-transform duration-75 origin-center"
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
    hasHelperContent,
    hideTranslation,
    onToggleHideTranslation,
    canReset,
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
              className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-full text-xs font-bold text-white bg-[#0059bb] hover:bg-[#004999] transition-colors duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]/40 flex-1 sm:flex-initial"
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
              className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-full text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 flex-1 sm:flex-initial"
            >
              <LiveMicVisualizer />
              <span>Dừng thu</span>
              <span aria-hidden="true" className="text-white/60 font-normal">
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
            className={`inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]/35 disabled:opacity-40 disabled:pointer-events-none flex-1 sm:flex-initial ${
              isPlayingSample
                ? "bg-[#0059bb]/12 dark:bg-sky-500/20 text-[#0059bb] dark:text-sky-300 font-bold"
                : "bg-slate-100 hover:bg-slate-200/75 dark:bg-slate-800/85 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
            }`}
          >
            {isPlayingSample ? (
              <Pause className="w-3.5 h-3.5 fill-current shrink-0" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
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
              className={`inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]/35 flex-1 sm:flex-initial ${
                isPlayingUserAudio
                  ? "bg-emerald-500/14 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold"
                  : "bg-slate-100 hover:bg-slate-200/75 dark:bg-slate-800/85 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
              }`}
            >
              {isPlayingUserAudio ? (
                <Pause className="w-3.5 h-3.5 fill-current shrink-0" />
              ) : (
                <Headphones className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              )}
              <span>{isPlayingUserAudio ? "Đang nghe" : "Giọng bạn"}</span>
            </button>
          )}
        </div>

        {/* Tier 3 (Borderless Ghost Right Utilities — Zero Visual Clutter) */}
        <div className="flex items-center justify-end gap-1 ml-auto">
          {hasHelperContent && (
            <button
              type="button"
              aria-pressed={!hideTranslation}
              onClick={onToggleHideTranslation}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]/35"
            >
              {!hideTranslation ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 shrink-0" />
                  <span>Ẩn gợi ý</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>Dịch · IPA</span>
                </>
              )}
            </button>
          )}

          {canReset && !isRecording && (
            <button
              type="button"
              onClick={onResetSentence}
              title="Xóa bản thu & làm lại câu này"
              aria-label="Làm lại câu này"
              className="h-9 w-9 rounded-full text-slate-400 hover:text-slate-800 dark:text-slate-500 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer flex items-center justify-center active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]/35"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }
);
