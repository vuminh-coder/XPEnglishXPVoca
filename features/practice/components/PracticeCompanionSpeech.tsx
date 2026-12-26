"use client";

import React, { useEffect, useMemo, useCallback, useState } from "react";
import { Volume2, Snail } from "lucide-react";
import {
  XP_CHARACTERS,
  pickRandomCharacterIndex,
} from "@/features/games/data/characterRoster";
import { safeSpeakText } from "@/shared/utils/mobileAudio";
import {
  CompanionMascot3D,
  useMascotAnimation,
  useMascotSpeakingPulse,
} from "@/shared/components/feedback";
import { PracticeWord, SubMode } from "../types";
import { formatPartOfSpeechVi } from "../utils/cleanText";

interface PracticeCompanionSpeechProps {
  currentWord: PracticeWord;
  subMode: SubMode;
  characterIdx?: number;
  isAnswered?: boolean;
  isCorrect?: boolean;
  fIsFlipped?: boolean;
  isListeningMic?: boolean;
  isUserTyping?: boolean;
  isHintVisible?: boolean;
  hasPendingSelection?: boolean;
  comboCount?: number;
  onPlayAudio?: (word: string, rate?: number) => void;
}

export function PracticeCompanionSpeech({
  currentWord,
  subMode,
  characterIdx,
  isAnswered = false,
  isCorrect = false,
  fIsFlipped = false,
  isListeningMic = false,
  isUserTyping = false,
  isHintVisible = false,
  hasPendingSelection = false,
  comboCount = 0,
  onPlayAudio,
}: PracticeCompanionSpeechProps) {
  const [fallbackIdx, setFallbackIdx] = useState(0);

  useEffect(() => {
    if (characterIdx === undefined) {
      setFallbackIdx((prev) => pickRandomCharacterIndex(prev));
    }
  }, [characterIdx, currentWord.id]);

  const resolvedIdx = characterIdx ?? fallbackIdx;
  const activeCharacter = XP_CHARACTERS[resolvedIdx % XP_CHARACTERS.length] || XP_CHARACTERS[0];
  const { isSpeaking, triggerSpeaking } = useMascotSpeakingPulse();

  const speak = useCallback(
    (rate: number = 0.9) => {
      triggerSpeaking();
      if (onPlayAudio) {
        onPlayAudio(currentWord.word, rate);
      } else {
        safeSpeakText(currentWord.word, { lang: "en-US", rate });
      }
    },
    [currentWord.word, onPlayAudio, triggerSpeaking]
  );

  const mascotAction = useMascotAnimation({
    baseAction: isUserTyping
      ? "writing"
      : hasPendingSelection
      ? "thinking"
      : "idle",
    isSpeaking,
    isRecording: isListeningMic,
    isAnswered,
    isCorrect,
    comboCount,
    isHintVisible,
    roundKey: `${subMode}-${currentWord.id}`,
  });

  const showAudioControls =
    subMode !== "flashcard" && !(subMode === "writing" && !isAnswered);

  // Keyboard hotkeys: 'A' for normal, 'S' for slow turtle (suppressed before answering in writing mode to avoid audio spoilers)
  useEffect(() => {
    if (!showAudioControls) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        speak(0.9);
      } else if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        speak(0.65);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [speak, showAudioControls]);

  const posLabelVi = formatPartOfSpeechVi(currentWord.type);

  // Contextual speech text based on mode and answered state
  const speechData = useMemo(() => {
    if (isAnswered) {
      if (isCorrect) {
        return {
          prompt: "Xuất sắc! Bạn đã trả lời hoàn toàn chính xác.",
          targetWord: currentWord.word,
          ipa: currentWord.ipa,
          posBadge: undefined as string | undefined,
        };
      }
      return {
        prompt: "Chưa đúng rồi! Cùng nghe lại để ghi nhớ nhé.",
        targetWord: currentWord.word,
        ipa: currentWord.ipa,
        posBadge: undefined as string | undefined,
      };
    }

    switch (subMode) {
      case "quiz":
        return {
          prompt: "Chọn nghĩa đúng:",
          targetWord: currentWord.word,
          ipa: currentWord.ipa,
          posBadge: undefined as string | undefined,
        };
      case "flashcard":
        return {
          prompt: fIsFlipped
            ? "Đánh giá mức độ ghi nhớ để xếp lịch ôn tập ngắt quãng!"
            : "Hãy thử nhớ nghĩa và phát âm trước khi lật thẻ nhé!",
          targetWord: undefined,
          ipa: undefined,
          posBadge: undefined as string | undefined,
        };
      case "writing":
        return {
          prompt: "Gõ từ mang nghĩa:",
          targetWord: `"${currentWord.meaning}"`,
          ipa: undefined,
          posBadge: posLabelVi || undefined,
        };
      case "speaking":
        return {
          prompt: "Phát âm chuẩn từ:",
          targetWord: currentWord.word,
          ipa: currentWord.ipa,
          posBadge: undefined as string | undefined,
        };
      default:
        return {
          prompt: "Luyện từ vựng:",
          targetWord: currentWord.word,
          ipa: currentWord.ipa,
          posBadge: undefined as string | undefined,
        };
    }
  }, [subMode, currentWord, isAnswered, isCorrect, fIsFlipped, posLabelVi]);

  return (
    <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0 w-full select-none">
      {/* 1. 3D Code-Built Companion Mascot (0ms instant load, contextual actions & accessories) */}
      <CompanionMascot3D
        characterId={activeCharacter.id}
        name={activeCharacter.name}
        action={mascotAction}
        size="sm"
      />

      {/* 2. Unboxed Prompt & Audio Strip (Clean flat typography directly on Warm Paper canvas) */}
      <div className="flex-1 min-w-0 flex items-center gap-2.5 sm:gap-3.5 px-0.5 py-1">
        {/* Direct Audio Controls: Hidden in flashcard and in writing before answer to prevent spoilers */}
        {showAudioControls && (
          <>
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => speak(0.9)}
                title={`Nghe giọng ${activeCharacter.name} - Tốc độ chuẩn (Phím A)`}
                aria-label="Nghe phát âm chuẩn"
                className="p-1.5 rounded-full text-sky-500 hover:text-sky-600 hover:bg-sky-50/80 dark:text-sky-400 dark:hover:text-sky-300 dark:hover:bg-sky-950/40 transition-all active:scale-90 cursor-pointer focus:outline-none"
              >
                <Volume2 className="w-7 h-7 sm:w-8 sm:h-8 fill-sky-500/15 stroke-[2.2]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => speak(0.65)}
                title="Nghe phát âm chậm rãi (Phím S)"
                aria-label="Nghe phát âm chậm rãi"
                className="p-1.5 rounded-full text-sky-500 hover:text-sky-600 hover:bg-sky-50/80 dark:text-sky-400 dark:hover:text-sky-300 dark:hover:bg-sky-950/40 transition-all active:scale-90 cursor-pointer focus:outline-none"
              >
                <Snail className="w-7 h-7 sm:w-8 sm:h-8 fill-sky-500/15 stroke-[2.2]" aria-hidden="true" />
              </button>
            </div>

            {/* Subtle vertical divider */}
            <div className="h-7 sm:h-8 w-px bg-[var(--xp-border)] shrink-0" />
          </>
        )}

        {/* Speech text & target word */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p
              className={`font-semibold leading-snug ${
                isAnswered
                  ? isCorrect
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-rose-700 dark:text-rose-400"
                  : speechData.targetWord
                  ? "text-xs sm:text-sm text-sub truncate"
                  : "text-sm sm:text-base md:text-lg text-main"
              }`}
            >
              {speechData.prompt}
            </p>
            {speechData.posBadge && (
              <span className="px-2.5 py-0.5 rounded-full bg-brand-tint text-brand-text text-[0.6875rem] font-bold shrink-0">
                {speechData.posBadge}
              </span>
            )}
          </div>
          {speechData.targetWord && (
            <div className="flex items-baseline gap-2 sm:gap-2.5 flex-wrap pt-0.5">
              <span className="text-2xl sm:text-3xl lg:text-[2.125rem] font-extrabold font-sans text-main tracking-tight leading-none">
                {speechData.targetWord}
              </span>
              {speechData.ipa && (
                <span className="text-base sm:text-lg lg:text-xl font-sans font-semibold tracking-wide text-sub">
                  {speechData.ipa}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
