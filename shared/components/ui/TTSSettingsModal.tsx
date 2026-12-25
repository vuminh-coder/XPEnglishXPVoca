"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Play, Shuffle, Sliders, Users, Volume2, X } from "lucide-react";
import {
  getCategorizedVoices,
  getTTSSettings,
  saveTTSSettings,
  speakLessonText,
  TTSMode,
  TTSSettings,
} from "@/shared/utils/ttsEngine";

interface TTSSettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const TTS_MODE_OPTIONS: Array<{
  id: TTSMode;
  label: string;
  desc: string;
  badge?: string;
  Icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}> = [
  {
    id: "lesson_random",
    label: "Ngẫu nhiên theo bài",
    desc: "Tự động gán giọng nhất quán cho từng bài",
    Icon: Shuffle,
  },
  {
    id: "multi_speaker",
    label: "Phân vai hội thoại A/B",
    desc: "Xoay giọng Nam/Nữ và US/UK theo hội thoại",
    Icon: Users,
  },
  {
    id: "us",
    label: "Ưu tiên giọng Mỹ (en-US)",
    desc: "Phát âm chuẩn Anh-Mỹ cho từ vựng & bài nghe",
    badge: "US",
  },
  {
    id: "uk",
    label: "Ưu tiên giọng Anh (en-GB)",
    desc: "Phát âm chuẩn Anh-Anh rõ ràng",
    badge: "UK",
  },
  {
    id: "au",
    label: "Ưu tiên giọng Úc (en-AU)",
    desc: "Giọng đọc bản xứ Úc tự nhiên",
    badge: "AU",
  },
];

const FALLBACK_TTS_SETTINGS: TTSSettings = {
  mode: "lesson_random",
  speed: 1.0,
  pitchShift: true,
  fallbackAccent: "en-US",
};

function readSafeTTSSettings(): TTSSettings {
  return typeof getTTSSettings === "function" ? getTTSSettings() : FALLBACK_TTS_SETTINGS;
}

function readSafeVoiceCount(): number {
  return typeof getCategorizedVoices === "function" ? getCategorizedVoices().length : 0;
}

function useTTSSettingsController(isOpen: boolean, onClose: () => void) {
  const [settings, setSettings] = useState<TTSSettings>(() => readSafeTTSSettings());
  const [voiceCount, setVoiceCount] = useState<number>(() => readSafeVoiceCount());
  const [isPlayingTest, setIsPlayingTest] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;

    const refreshFromStorage = () => {
      setSettings(readSafeTTSSettings());
      setVoiceCount(readSafeVoiceCount());
    };

    const rafId = window.requestAnimationFrame(refreshFromStorage);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        setVoiceCount(readSafeVoiceCount());
      };
    }

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, onClose]);

  const handleModeChange = (mode: TTSMode) => {
    setSettings(saveTTSSettings({ mode }));
  };

  const handleSpeedChange = (speed: number) => {
    setSettings(saveTTSSettings({ speed }));
  };

  const handlePitchToggle = (pitchShift: boolean) => {
    setSettings(saveTTSSettings({ pitchShift }));
  };

  const handleTestVoice = () => {
    if (isPlayingTest) return;
    setIsPlayingTest(true);

    const sampleTexts: Record<TTSMode, string> = {
      lesson_random: "Welcome to XP English! This lesson voice is dynamically generated for you.",
      us: "Hello! This is a natural American English voice profile.",
      uk: "Brilliant! You are listening to a clear British English accent.",
      au: "G'day mate! Experience learning with an Australian accent.",
      multi_speaker: "Speaker one: Good morning! Speaker two: Hello, how can I help you today?",
    };

    speakLessonText(sampleTexts[settings.mode], {
      lessonId: "test_demo_lesson",
      speakerIndex: 0,
      rate: settings.speed,
      onEnd: () => setIsPlayingTest(false),
      onError: () => setIsPlayingTest(false),
    });
  };

  return {
    settings,
    voiceCount,
    isPlayingTest,
    handleModeChange,
    handleSpeedChange,
    handlePitchToggle,
    handleTestVoice,
  };
}

interface TTSSettingsBodyProps {
  settings: TTSSettings;
  isPlayingTest: boolean;
  onModeChange: (mode: TTSMode) => void;
  onSpeedChange: (speed: number) => void;
  onPitchToggle: (pitchShift: boolean) => void;
  onTestVoice: () => void;
  onClose: () => void;
  inline?: boolean;
}

function TTSSettingsBody({
  settings,
  isPlayingTest,
  onModeChange,
  onSpeedChange,
  onPitchToggle,
  onTestVoice,
  onClose,
  inline = false,
}: TTSSettingsBodyProps) {
  return (
    <>
      <div className="space-y-4">
        <div>
          <span className="block text-xs font-semibold text-sub mb-2">
            Chế độ phát âm
          </span>
          <div className={inline ? "grid grid-cols-1 sm:grid-cols-2 gap-2" : "space-y-1.5"}>
            {TTS_MODE_OPTIONS.map((m) => {
              const isSelected = settings.mode === m.id;
              const Icon = m.Icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onModeChange(m.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-start gap-2.5 cursor-pointer ${
                    isSelected
                      ? "border-brand bg-brand-tint/70"
                      : "border-theme bg-transparent hover:border-theme-strong hover:bg-surface-hover"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      isSelected
                        ? "bg-brand text-[var(--color-primary-contrast)]"
                        : "bg-canvas-subtle text-sub border border-theme"
                    }`}
                  >
                    {Icon ? <Icon className="w-3.5 h-3.5" aria-hidden /> : m.badge}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-semibold text-xs sm:text-sm ${
                          isSelected ? "text-brand-text" : "text-main"
                        }`}
                      >
                        {m.label}
                      </span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-xs text-sub mt-0.5 line-clamp-1">{m.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Speed slider & natural pitch switch */}
        <div
          className={
            inline
              ? "pt-3 border-t border-theme grid grid-cols-1 sm:grid-cols-2 gap-4 items-center"
              : "space-y-3"
          }
        >
          <div className={inline ? "space-y-2" : "pt-3 border-t border-theme space-y-2"}>
            <div className="flex items-center justify-between">
              <label
                htmlFor="tts-speed-range"
                className="text-xs font-semibold text-main inline-flex items-center gap-1.5"
              >
                <Sliders className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                Tốc độ đọc
              </label>
              <span className="text-xs font-bold text-brand-text tabular-nums">
                {settings.speed.toFixed(2)}x
              </span>
            </div>
            <input
              id="tts-speed-range"
              type="range"
              min="0.75"
              max="1.25"
              step="0.05"
              value={settings.speed}
              onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-theme-strong rounded-lg appearance-none cursor-pointer accent-[var(--color-primary)]"
            />
            <div className="flex justify-between text-xs text-sub font-medium tabular-nums">
              <span>0.75x</span>
              <span>1.0x</span>
              <span>1.25x</span>
            </div>
          </div>

          <div
            className={
              inline
                ? "flex items-center justify-between gap-4 sm:border-l sm:border-theme sm:pl-4"
                : "pt-3 border-t border-theme flex items-center justify-between gap-4"
            }
          >
            <div>
              <span className="font-semibold text-sm text-main block">
                Ngữ điệu tự nhiên
              </span>
              <span className="text-xs text-sub">
                Điều chỉnh cao độ nhẹ khi đọc câu
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.pitchShift}
              aria-label="Ngữ điệu tự nhiên"
              onClick={() => onPitchToggle(!settings.pitchShift)}
              className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                settings.pitchShift ? "bg-brand" : "bg-[var(--color-track)]"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-[var(--color-primary-contrast)] shadow-xs transition-transform ${
                  settings.pitchShift ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-theme pt-3.5 shrink-0">
        <button
          type="button"
          onClick={onTestVoice}
          disabled={isPlayingTest}
          className="h-10 sm:h-9 px-4 rounded-full border border-theme bg-transparent hover:border-theme-strong hover:bg-surface-hover text-main text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Play
            className={`h-3.5 w-3.5 text-brand-text ${isPlayingTest ? "animate-pulse" : ""}`}
            aria-hidden="true"
          />
          {isPlayingTest ? "Đang phát thử..." : "Nghe thử giọng mẫu"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-10 sm:h-9 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-semibold transition-colors cursor-pointer"
        >
          Đã xong
        </button>
      </div>
    </>
  );
}

/**
 * Unboxed inline TTS settings panel for `/settings` (directly on canvas, zero floating modal).
 */
export function TTSSettingsInlinePanel({ isOpen, onClose }: TTSSettingsPanelProps) {
  const {
    settings,
    voiceCount,
    isPlayingTest,
    handleModeChange,
    handleSpeedChange,
    handlePitchToggle,
    handleTestVoice,
  } = useTTSSettingsController(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      role="region"
      aria-label="Cài đặt giọng đọc"
      className="mt-4 pt-4 border-t border-theme space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-sub">
          {voiceCount > 0
            ? `Đã phát hiện ${voiceCount} giọng đọc trên thiết bị`
            : "Sử dụng giọng đọc mặc định của trình duyệt"}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng cài đặt giọng đọc"
          className="w-8 h-8 flex items-center justify-center rounded-full text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <TTSSettingsBody
        settings={settings}
        isPlayingTest={isPlayingTest}
        onModeChange={handleModeChange}
        onSpeedChange={handleSpeedChange}
        onPitchToggle={handlePitchToggle}
        onTestVoice={handleTestVoice}
        onClose={onClose}
        inline
      />
    </div>
  );
}

export function TTSSettingsModal({ isOpen, onClose }: TTSSettingsPanelProps) {
  const {
    settings,
    voiceCount,
    isPlayingTest,
    handleModeChange,
    handleSpeedChange,
    handlePitchToggle,
    handleTestVoice,
  } = useTTSSettingsController(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cài đặt giọng đọc"
        className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-[var(--bg-modal-overlay)] backdrop-blur-sm p-3 sm:p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.16 }}
          className="relative w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden rounded-xl border border-theme bg-surface shadow-xl p-4 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-theme pb-3.5 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-base text-main truncate">
                  Cài đặt giọng đọc
                </h3>
                <p className="text-xs text-sub truncate">
                  {voiceCount > 0
                    ? `Đã phát hiện ${voiceCount} giọng đọc trên thiết bị`
                    : "Đang kết nối hệ thống giọng đọc thiết bị"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cài đặt giọng đọc"
              className="w-8 h-8 flex items-center justify-center rounded-full text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="my-4 space-y-4 flex-1 min-h-0 overflow-y-auto pr-0.5">
            <TTSSettingsBody
              settings={settings}
              isPlayingTest={isPlayingTest}
              onModeChange={handleModeChange}
              onSpeedChange={handleSpeedChange}
              onPitchToggle={handlePitchToggle}
              onTestVoice={handleTestVoice}
              onClose={onClose}
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
