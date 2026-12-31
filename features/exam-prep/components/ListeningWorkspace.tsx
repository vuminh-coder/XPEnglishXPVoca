"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Play, Pause, Check, Headphones, FileText, Lock, ImageOff } from "lucide-react";
import { ExamQuestion } from "@/features/exam-prep";

import { speakLessonText, stopTTS } from "@/shared/utils/ttsEngine";
import { unlockMobileAudio } from "@/shared/utils/mobileAudio";

interface ListeningWorkspaceProps {
  question: ExamQuestion;
  examType?: "IELTS" | "TOEIC";
  currentQuestionIndex: number;
  totalQuestions: number;
  userChoice?: "A" | "B" | "C" | "D";
  onSelectAnswer: (choice: "A" | "B" | "C" | "D") => void;
}

const isPart2PlaceholderQuestion = (text?: string): boolean => {
  if (!text) return true;
  const trimmed = text.trim().toLowerCase();
  return (
    trimmed.startsWith("listen to the question") ||
    trimmed.startsWith("nghe câu hỏi") ||
    trimmed.startsWith("question ") ||
    trimmed === "mark your answer on your answer sheet."
  );
};

const extractPart2SpokenQuestion = (question: ExamQuestion): string => {
  if (!isPart2PlaceholderQuestion(question.questionText)) {
    return question.questionText.trim();
  }
  const passage = (question.passageText || "").trim();
  if (!passage) return question.questionText.trim();

  const lines = passage
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !/^\[?audio transcript\]?$/i.test(l));

  for (const line of lines) {
    if (/^(?:\(?[A-D]\)|(?:Response|Option)\s+[A-D]\s*:)/i.test(line)) break;
    const stripped = line.replace(/^(?:Speaker|Question|Q\d*|Man|Woman)\s*:\s*/i, "").trim();
    if (stripped) return stripped;
  }
  return question.questionText.trim();
};

const isNotApplicableOption = (opt: { key: string; text?: string }) =>
  /\(not applicable in part 2\)/i.test(opt.text || "");

export function ListeningWorkspace({
  question,
  examType = "TOEIC",
  currentQuestionIndex,
  userChoice,
  onSelectAnswer
}: ListeningWorkspaceProps) {
  const [prevQuestionId, setPrevQuestionId] = useState<string>(question.id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [listeningMode, setListeningMode] = useState<"EXAM" | "PRACTICE">("EXAM");
  const [completedAudioIds, setCompletedAudioIds] = useState<Record<string, boolean>>({});
  const [failedImageId, setFailedImageId] = useState<string | null>(null);

  const speechTimerRef = useRef<NodeJS.Timeout | null>(null);

  if (question.id !== prevQuestionId) {
    setPrevQuestionId(question.id);
    setIsPlaying(false);
    setProgressPercent(0);
    setShowTranscript(false);
  }

  const isIelts = examType === "IELTS";
  const isToeicPart1 = !isIelts && question.partNumber === 1;
  const isToeicPart2 = !isIelts && question.partNumber === 2;
  const isAudioLockedInExam = listeningMode === "EXAM" && !!completedAudioIds[question.id] && !isPlaying;
  const effectiveSpeed = listeningMode === "EXAM" ? 1.0 : playbackSpeed;

  // Construct full spoken script for Text-to-Speech Engine
  const constructSpokenScript = (): string => {
    const qNum = currentQuestionIndex + 1;
    const cleanText = (txt?: string) => (txt || "").trim().replace(/\.+$/, "");

    if (isIelts) {
      const passage = cleanText(question.passageText);
      const qLine = `Question ${qNum}. ${cleanText(question.questionText)}.`;
      return passage
        ? `IELTS Listening. Part ${question.partNumber}.\n${passage}\n\n${qLine}`
        : `IELTS Listening. Part ${question.partNumber}. ${qLine}`;
    }

    if (isToeicPart1) {
      return `Part 1 Photographs. Question number ${qNum}. Look at the picture marked number ${qNum} in your test book.\nOption A: ${cleanText(question.options[0]?.text)}.\nOption B: ${cleanText(question.options[1]?.text)}.\nOption C: ${cleanText(question.options[2]?.text)}.\nOption D: ${cleanText(question.options[3]?.text)}.`;
    }

    if (isToeicPart2) {
      const spokenQ = extractPart2SpokenQuestion(question);
      const visibleOptions = question.options.filter((opt) => !isNotApplicableOption(opt)).slice(0, 3);
      return `Part 2 Question-Response. Question number ${qNum}. ${cleanText(spokenQ)}.\nResponse A: ${cleanText(visibleOptions[0]?.text)}.\nResponse B: ${cleanText(visibleOptions[1]?.text)}.\nResponse C: ${cleanText(visibleOptions[2]?.text)}.`;
    }

    if (question.partNumber === 3 || question.partNumber === 4) {
      const partLabel = question.partNumber === 3 ? "Part 3 Conversations." : "Part 4 Short Talks.";
      const contextText = cleanText(question.passageText);
      return contextText
        ? `${partLabel}\n${contextText}\n\nQuestion number ${qNum}. ${cleanText(question.questionText)}.`
        : `${partLabel} Question number ${qNum}. ${cleanText(question.questionText)}.`;
    }

    return `Question number ${qNum}. ${cleanText(question.questionText)}.`;
  };

  const spokenScript = constructSpokenScript();

  // Play AI Speech Synthesis with Deterministic Voice per Question & Google TTS Fallback
  const playAiVoiceSpeech = () => {
    if (typeof window === "undefined") return;
    if (listeningMode === "EXAM" && completedAudioIds[question.id]) return;

    stopTTS();
    if (speechTimerRef.current) clearInterval(speechTimerRef.current);

    unlockMobileAudio();
    setIsPlaying(true);
    setProgressPercent(0);

    const estimatedDurationMs = Math.max(3500, (spokenScript.length / 13) * 1000 / effectiveSpeed);
    const stepMs = 100;
    let elapsed = 0;
    speechTimerRef.current = setInterval(() => {
      elapsed += stepMs;
      const currentPct = Math.min(98, Math.round((elapsed / estimatedDurationMs) * 100));
      setProgressPercent(currentPct);
    }, stepMs);

    const activeQuestionId = question.id;
    speakLessonText(spokenScript, {
      lessonId: activeQuestionId,
      speakerIndex: question.partNumber % 2,
      rate: effectiveSpeed,
      onEnd: () => {
        setIsPlaying(false);
        setProgressPercent(100);
        setCompletedAudioIds((prev) => ({ ...prev, [activeQuestionId]: true }));
        if (speechTimerRef.current) clearInterval(speechTimerRef.current);
      },
      onError: () => {
        setIsPlaying(false);
        if (speechTimerRef.current) clearInterval(speechTimerRef.current);
      }
    });
  };

  const togglePlay = () => {
    if (typeof window === "undefined") return;

    if (isPlaying) {
      stopTTS();
      setIsPlaying(false);
      if (speechTimerRef.current) clearInterval(speechTimerRef.current);
    } else if (!isAudioLockedInExam) {
      playAiVoiceSpeech();
    }
  };

  // Stop audio & timer cleanly on question switch or unmount
  useEffect(() => {
    return () => {
      stopTTS();
      if (speechTimerRef.current) {
        clearInterval(speechTimerRef.current);
        speechTimerRef.current = null;
      }
    };
  }, [question.id]);

  const togglePlayRef = useRef(togglePlay);
  useEffect(() => {
    togglePlayRef.current = togglePlay;
  });

  // Handle Spacebar hotkey to toggle audio Play/Pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        const activeTag = document.activeElement?.tagName?.toLowerCase();
        if (activeTag === "input" || activeTag === "textarea" || (document.activeElement as HTMLElement)?.isContentEditable) {
          return;
        }
        e.preventDefault();
        togglePlayRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSpeedChange = (speed: number) => {
    if (listeningMode === "EXAM") return;
    setPlaybackSpeed(speed);
    if (isPlaying) {
      setTimeout(() => {
        playAiVoiceSpeech();
      }, 100);
    }
  };

  const handleSwitchListeningMode = (nextMode: "EXAM" | "PRACTICE") => {
    setListeningMode(nextMode);
    if (nextMode === "EXAM") {
      setShowTranscript(false);
      setPlaybackSpeed(1.0);
    }
  };

  return (
    <div className="space-y-4">
      {/* UNBOXED EDITORIAL AUDIO CONTROL BAR (Direct on theme canvas) */}
      <div className="pb-3.5 border-b border-theme space-y-2.5">
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
          {/* Play/Pause & Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              disabled={isAudioLockedInExam}
              onClick={togglePlay}
              title={
                isAudioLockedInExam
                  ? "Đã phát đủ 1 lượt theo chuẩn thi thật. Chuyển sang Tự luyện để nghe lại."
                  : "Phát / Tạm dừng • Phím Space"
              }
              aria-label={isPlaying ? "Tạm dừng âm thanh" : isAudioLockedInExam ? "Đã phát 1 lượt" : "Phát âm thanh"}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 shrink-0 ${
                isAudioLockedInExam
                  ? "bg-surface-input border border-theme text-muted-theme cursor-not-allowed opacity-70"
                  : `cursor-pointer active:scale-95 bg-brand hover:bg-brand-hover text-white ${
                      isPlaying ? "ring-2 ring-[var(--color-primary-ring)]" : ""
                    }`
              }`}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : isAudioLockedInExam ? (
                <Lock className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-main font-sans">
                <Headphones className="w-4 h-4 text-brand-text shrink-0" strokeWidth={2} />
                <span className="truncate">{question.partTitle} — Câu {currentQuestionIndex + 1}</span>
              </div>
              <p className="text-[0.6875rem] font-medium text-sub hidden sm:block">
                {isAudioLockedInExam
                  ? "Đã phát xong 1/1 lượt (Thi chuẩn)"
                  : listeningMode === "EXAM"
                    ? "Chế độ thi chuẩn • Nghe 1 lượt ở tốc độ 1.0x • Phím Space"
                    : "Chế độ tự luyện • Tự do tốc độ & mở lời thoại"}
              </p>
            </div>
          </div>

          {/* Mode Segmented Pill + Unboxed Speed & Transcript Controls */}
          <div className="flex flex-wrap items-center justify-end gap-2 shrink-0 ml-auto sm:ml-0">
            {/* Simulation Mode Switch (Thi chuẩn vs Tự luyện) */}
            <div
              role="group"
              aria-label="Chế độ nghe"
              className="inline-flex items-center p-0.5 rounded-full bg-surface-input border border-theme text-[0.6875rem] font-semibold font-sans"
            >
              <button
                type="button"
                onClick={() => handleSwitchListeningMode("EXAM")}
                className={`px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                  listeningMode === "EXAM"
                    ? "bg-brand text-[var(--color-primary-contrast)] font-bold"
                    : "text-sub hover:text-main"
                }`}
              >
                Thi chuẩn
              </button>
              <button
                type="button"
                onClick={() => handleSwitchListeningMode("PRACTICE")}
                className={`px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                  listeningMode === "PRACTICE"
                    ? "bg-brand text-[var(--color-primary-contrast)] font-bold"
                    : "text-sub hover:text-main"
                }`}
              >
                Tự luyện
              </button>
            </div>

            <div className="flex items-center gap-1 text-xs font-sans">
              {[0.8, 1.0, 1.25].map((speed) => {
                const isDisabled = listeningMode === "EXAM";
                return (
                  <button
                    key={speed}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSpeedChange(speed)}
                    title={isDisabled ? "Chuyển sang Tự luyện để đổi tốc độ" : `Tốc độ ${speed}x`}
                    className={`px-2.5 py-1 rounded-full font-semibold transition-colors tabular-nums ${
                      effectiveSpeed === speed
                        ? "bg-brand text-[var(--color-primary-contrast)]"
                        : isDisabled
                          ? "text-muted-theme opacity-50 cursor-not-allowed"
                          : "text-sub hover:bg-surface-input hover:text-main cursor-pointer"
                    }`}
                  >
                    {speed}x
                  </button>
                );
              })}
            </div>

            <span className="h-4 w-px bg-[var(--xp-border)]" aria-hidden="true" />

            <button
              type="button"
              disabled={listeningMode === "EXAM"}
              onClick={() => {
                if (listeningMode === "PRACTICE") setShowTranscript(!showTranscript);
              }}
              title={
                listeningMode === "EXAM"
                  ? "Lời thoại được khóa khi thi chuẩn. Chọn Tự luyện để xem."
                  : showTranscript
                    ? "Ẩn lời thoại"
                    : "Xem lời thoại"
              }
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                listeningMode === "EXAM"
                  ? "text-muted-theme opacity-60 cursor-not-allowed bg-surface-input/60"
                  : showTranscript
                    ? "bg-brand-tint text-brand-text cursor-pointer"
                    : "text-sub hover:bg-surface-input hover:text-main cursor-pointer"
              }`}
            >
              {listeningMode === "EXAM" ? <Lock className="w-3 h-3" /> : <FileText className="w-3.5 h-3.5" />}
              <span>{listeningMode === "EXAM" ? "Thoại (Khóa)" : showTranscript ? "Ẩn thoại" : "Lời thoại"}</span>
            </button>
          </div>
        </div>

        {/* Hairline Audio Progress Track */}
        <div className="w-full h-1 rounded-full bg-surface-hover overflow-hidden">
          <div
            className="h-full bg-brand transition-all duration-150 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* UNBOXED TRANSCRIPT CALLOUT (Practice mode only) */}
      {listeningMode === "PRACTICE" && showTranscript && (
        <div className="border-l-2 border-amber-400 pl-3.5 py-1 space-y-1.5">
          <div className="flex items-center justify-between text-[0.6875rem] font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
            <span>Lời Thoại Audio (Spoken Script)</span>
            <span className="font-medium opacity-80">Chế Độ Tự Luyện</span>
          </div>

          <div className="text-main font-sans font-medium whitespace-pre-line leading-relaxed text-xs sm:text-sm tracking-normal">
            {spokenScript}
          </div>
        </div>
      )}

      {/* TOEIC PART 1: PHOTOGRAPHS */}
      {isToeicPart1 && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-brand-text font-sans shrink-0">
                Part 1 • Photo
              </span>
              <span className="text-muted-theme/50">·</span>
              <span className="text-xs sm:text-sm font-bold text-main font-sans leading-snug break-words">
                {question.questionText || `Look at the picture marked No. ${currentQuestionIndex + 1} in your test book.`}
              </span>
            </div>
            <span className="text-xs font-medium text-sub font-sans shrink-0 hidden sm:inline">
              Chọn phát biểu mô tả đúng nhất
            </span>
          </div>

          {/* Side-by-side Photo & Bordered Option Tiles */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center md:items-stretch">
            <div className="md:col-span-6 w-full max-w-md mx-auto md:max-w-none rounded-xl overflow-hidden border border-theme bg-canvas-subtle relative flex items-center justify-center aspect-[4/3] sm:aspect-[16/10] md:aspect-auto md:h-full md:min-h-[15.625rem] md:max-h-[18.75rem] max-h-[15rem] sm:max-h-[17.5rem]">
              {question.imageUrl && failedImageId !== question.id ? (
                <Image
                  src={question.imageUrl}
                  alt={`TOEIC Part 1 Photo Question ${currentQuestionIndex + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 500px"
                  unoptimized
                  onError={() => setFailedImageId(question.id)}
                  className="object-contain object-center select-none"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 p-4 text-center text-muted-theme">
                  <ImageOff className="w-7 h-7 opacity-60" />
                  <span className="text-xs font-medium font-sans">
                    Hình ảnh Part 1 tạm thời chưa tải được. Hãy nghe mô tả âm thanh để chọn đáp án.
                  </span>
                </div>
              )}
            </div>

            <div className="md:col-span-6 flex flex-col justify-between gap-2.5">
              {question.options.map((opt) => {
                const isSelected = userChoice === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onSelectAnswer(opt.key)}
                    className={`w-full min-h-[3.125rem] md:flex-1 px-4 py-3 rounded-[20px] border text-left text-xs sm:text-[0.875rem] transition-colors cursor-pointer flex items-center justify-between group active:scale-[0.99] ${
                      isSelected
                        ? "bg-brand-tint text-brand-text border-brand ring-1 ring-[var(--color-primary-ring)] font-semibold"
                        : "bg-surface-input text-main border-theme hover:border-brand/60 hover:bg-surface font-medium"
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0 pr-1">
                      <span className={`text-[0.9375rem] sm:text-base font-extrabold font-sans shrink-0 tabular-nums transition-colors ${
                        isSelected
                          ? "text-brand-text"
                          : "text-sub group-hover:text-brand-text"
                      }`}>
                        {opt.key}
                      </span>
                      <span className="leading-relaxed break-words">{opt.text}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 stroke-[2.5] shrink-0 ml-1.5 text-brand-text" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TOEIC PART 2: UNBOXED QUESTION-RESPONSE */}
      {isToeicPart2 && (
        <div className="py-3 space-y-3.5">
          <p className="text-sm font-medium text-sub text-center">
            Nghe câu hỏi và chọn phản hồi phù hợp nhất (Part 2 • 3 phương án A / B / C)
          </p>
          <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
            {(["A", "B", "C"] as const).map((keyChoice) => {
              const isSelected = userChoice === keyChoice;
              return (
                <button
                  key={keyChoice}
                  type="button"
                  onClick={() => onSelectAnswer(keyChoice)}
                  className={`h-11 rounded-full border text-xs sm:text-[0.8125rem] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    isSelected
                      ? "bg-brand-tint text-brand-text border-brand ring-1 ring-[var(--color-primary-ring)] font-bold"
                      : "bg-surface-input text-main border-theme hover:border-brand/60 hover:bg-surface"
                  }`}
                >
                  <span>Đáp án ({keyChoice})</span>
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] text-brand-text" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STANDARD LISTENING QUESTIONS (IELTS PART 1-4 & TOEIC PART 3-4) */}
      {!isToeicPart1 && !isToeicPart2 && (
        <div className="py-1 space-y-4">
          {question.imageUrl && failedImageId !== question.id && (
            <div className="w-full max-w-md mx-auto aspect-[4/3] max-h-[15rem] rounded-xl overflow-hidden border border-theme bg-canvas-subtle relative flex items-center justify-center">
              <Image
                src={question.imageUrl}
                alt={`Listening Diagram Question ${currentQuestionIndex + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 450px"
                unoptimized
                onError={() => setFailedImageId(question.id)}
                className="object-contain object-center select-none"
              />
            </div>
          )}

          <h3 className="text-sm sm:text-base font-bold text-main font-sans leading-snug">
            {question.questionText}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {question.options
              .filter((opt) => !isNotApplicableOption(opt))
              .map((opt) => {
                const isSelected = userChoice === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onSelectAnswer(opt.key)}
                    className={`w-full px-4 py-3.5 rounded-[20px] border text-left text-xs sm:text-[0.875rem] transition-colors cursor-pointer flex items-center justify-between group ${
                      isSelected
                        ? "bg-brand-tint text-brand-text border-brand ring-1 ring-[var(--color-primary-ring)] font-semibold"
                        : "bg-surface-input text-main border-theme hover:border-brand/60 hover:bg-surface font-medium"
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className={`text-[0.9375rem] sm:text-base font-extrabold font-sans shrink-0 tabular-nums transition-colors ${
                        isSelected
                          ? "text-brand-text"
                          : "text-sub group-hover:text-brand-text"
                      }`}>
                        {opt.key}
                      </span>
                      <span className="leading-snug break-words">{opt.text}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 stroke-[2.5] shrink-0 ml-1.5 text-brand-text" />}
                  </button>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
