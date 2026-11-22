"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Play, Pause, Check, Headphones, FileText } from "lucide-react";
import { ExamQuestion } from "@/features/exam-prep";

import { speakLessonText, stopTTS } from "@/shared/utils/ttsEngine";
import { unlockMobileAudio } from "@/shared/utils/mobileAudio";

interface ListeningWorkspaceProps {
  question: ExamQuestion;
  currentQuestionIndex: number;
  totalQuestions: number;
  userChoice?: "A" | "B" | "C" | "D";
  onSelectAnswer: (choice: "A" | "B" | "C" | "D") => void;
}

export function ListeningWorkspace({
  question,
  currentQuestionIndex,
  userChoice,
  onSelectAnswer
}: ListeningWorkspaceProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);

  const speechTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Construct full spoken script for Text-to-Speech Engine
  const constructSpokenScript = (): string => {
    const qNum = currentQuestionIndex + 1;
    const cleanText = (txt?: string) => (txt || "").trim().replace(/\.+$/, "");
    
    if (question.partNumber === 1) {
      return `Part 1 Photographs. Question number ${qNum}. Look at the picture marked number ${qNum} in your test book.\nOption A: ${cleanText(question.options[0]?.text)}.\nOption B: ${cleanText(question.options[1]?.text)}.\nOption C: ${cleanText(question.options[2]?.text)}.\nOption D: ${cleanText(question.options[3]?.text)}.`;
    }
    
    if (question.partNumber === 2) {
      return `Part 2 Question-Response. Question number ${qNum}. ${cleanText(question.questionText)}.\nResponse A: ${cleanText(question.options[0]?.text)}.\nResponse B: ${cleanText(question.options[1]?.text)}.\nResponse C: ${cleanText(question.options[2]?.text)}.`;
    }

    if (question.partNumber === 3) {
      const dialogue = question.passageText || "Man: Good morning Sandra, did the bulk shipment of ergonomic office chairs arrive this morning?\nWoman: Hi Thomas. Unfortunately no, the logistics vendor reported a minor delay due to highway maintenance. The truck will reach our warehouse by 3:00 PM today.";
      return `Part 3 Conversations.\n${dialogue}\n\nQuestion number ${qNum}. ${cleanText(question.questionText)}.`;
    }

    if (question.partNumber === 4) {
      const talk = question.passageText || "Attention all passengers traveling on TransGlobal Airways flight A320 bound for London Heathrow. Boarding is now taking place at Gate 14 on Departure Level 2.";
      return `Part 4 Short Talks.\n${talk}\n\nQuestion number ${qNum}. ${cleanText(question.questionText)}.`;
    }

    return `Question number ${qNum}. ${cleanText(question.questionText)}.`;
  };

  const spokenScript = constructSpokenScript();

  // Play AI Speech Synthesis with Deterministic Voice per Question & Google TTS Fallback
  const playAiVoiceSpeech = () => {
    if (typeof window === "undefined") return;

    stopTTS();
    if (speechTimerRef.current) clearInterval(speechTimerRef.current);

    unlockMobileAudio();
    setIsPlaying(true);
    setProgressPercent(0);

    const estimatedDurationMs = Math.max(3500, (spokenScript.length / 13) * 1000 / playbackSpeed);
    const stepMs = 100;
    let elapsed = 0;
    speechTimerRef.current = setInterval(() => {
      elapsed += stepMs;
      const currentPct = Math.min(98, Math.round((elapsed / estimatedDurationMs) * 100));
      setProgressPercent(currentPct);
    }, stepMs);

    speakLessonText(spokenScript, {
      lessonId: question.id,
      speakerIndex: question.partNumber % 2,
      rate: playbackSpeed,
      onEnd: () => {
        setIsPlaying(false);
        setProgressPercent(100);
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
    } else {
      playAiVoiceSpeech();
    }
  };

  // Reset audio state when question changes
  /* eslint-disable react-hooks/set-state-in-effect -- Reset audio state on question transition */
  useEffect(() => {
    setIsPlaying(false);
    setProgressPercent(0);
    stopTTS();
    if (speechTimerRef.current) clearInterval(speechTimerRef.current);
  }, [question.id]);
  /* eslint-enable react-hooks/set-state-in-effect */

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
    setPlaybackSpeed(speed);
    if (isPlaying) {
      setTimeout(() => {
        playAiVoiceSpeech();
      }, 100);
    }
  };

  return (
    <div className="space-y-4">
      {/* UNBOXED EDITORIAL AUDIO CONTROL BAR (Direct on #fffefb canvas) */}
      <div className="pb-3.5 border-b border-slate-200/80 dark:border-slate-800 space-y-2.5">
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
          {/* Play/Pause & Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={togglePlay}
              title="Phát / Tạm dừng • Phím Space"
              aria-label={isPlaying ? "Tạm dừng âm thanh" : "Phát âm thanh"}
              className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 shrink-0 active:scale-95 bg-[#0059bb] hover:bg-[#004696] text-white ${
                isPlaying ? "ring-2 ring-[#0059bb]/30" : ""
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold uppercase font-display text-slate-900 dark:text-white">
                <Headphones className="w-4 h-4 text-[#0059bb] dark:text-sky-400 shrink-0" strokeWidth={2} />
                <span className="truncate">{question.partTitle} — Câu {currentQuestionIndex + 1}</span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hidden sm:block">
                Nhấn phím Space để phát hoặc tạm dừng audio
              </p>
            </div>
          </div>

          {/* Unboxed Speed & Transcript Controls */}
          <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0">
            <div className="flex items-center gap-1 text-xs font-sans">
              {[0.8, 1.0, 1.25].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleSpeedChange(speed)}
                  className={`px-2 py-1 rounded-lg font-semibold cursor-pointer transition-colors tabular-nums ${
                    playbackSpeed === speed
                      ? "bg-[#0059bb] text-white"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>

            <span className="h-4 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setShowTranscript(!showTranscript)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
                showTranscript
                  ? "bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-300"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{showTranscript ? "Ẩn thoại" : "Lời thoại"}</span>
            </button>
          </div>
        </div>

        {/* Hairline Audio Progress Track */}
        <div className="w-full h-1 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-[#0059bb] transition-all duration-150 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* UNBOXED TRANSCRIPT CALLOUT */}
      {showTranscript && (
        <div className="border-l-2 border-amber-400 pl-3.5 py-1 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
            <span>Lời Thoại Audio (Spoken Script)</span>
            <span className="font-medium opacity-80">Audio Tiêu Chuẩn</span>
          </div>

          <div className="text-slate-900 dark:text-amber-100 font-sans font-medium whitespace-pre-line leading-relaxed text-xs sm:text-sm tracking-normal">
            {spokenScript}
          </div>
        </div>
      )}

      {/* PART 1: PHOTOGRAPHS */}
      {question.partNumber === 1 && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400 font-mono shrink-0">
                Part 1 • Photo
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-display leading-snug break-words">
                {question.questionText || `Look at the picture marked No. ${currentQuestionIndex + 1} in your test book.`}
              </span>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 font-sans shrink-0 hidden sm:inline">
              Chọn phát biểu mô tả đúng nhất
            </span>
          </div>

          {/* Side-by-side Photo & Bordered Option Tiles */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center md:items-stretch">
            <div className="md:col-span-6 w-full max-w-md mx-auto md:max-w-none rounded-xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 relative flex items-center justify-center aspect-[4/3] sm:aspect-[16/10] md:aspect-auto md:h-full md:min-h-[250px] md:max-h-[300px] max-h-[240px] sm:max-h-[280px]">
              <Image
                src={question.imageUrl || "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80"}
                alt={`TOEIC Part 1 Photo Question ${currentQuestionIndex + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 500px"
                unoptimized
                className="object-contain object-center select-none"
              />
            </div>

            <div className="md:col-span-6 flex flex-col justify-between gap-2.5">
              {question.options.map((opt) => {
                const isSelected = userChoice === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onSelectAnswer(opt.key)}
                    className={`w-full min-h-[48px] md:flex-1 p-3 rounded-xl border text-left text-xs sm:text-[13px] transition-colors cursor-pointer flex items-center justify-between group active:scale-[0.99] ${
                      isSelected
                        ? "bg-blue-50/85 dark:bg-blue-950/55 text-[#0059bb] dark:text-sky-200 border-[#0059bb] ring-1 ring-[#0059bb]/25 font-semibold"
                        : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200/90 dark:border-slate-800 hover:border-[#0059bb]/60 hover:bg-blue-50/30 dark:hover:bg-blue-950/30 font-medium"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-1">
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 border transition-colors ${
                        isSelected
                          ? "bg-[#0059bb] text-white border-[#0059bb]"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 group-hover:border-[#0059bb]/60 group-hover:text-[#0059bb]"
                      }`}>
                        {opt.key}
                      </span>
                      <span className="leading-relaxed break-words">{opt.text}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 stroke-[2.5] shrink-0 ml-1.5 text-[#0059bb] dark:text-sky-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PART 2: UNBOXED QUESTION-RESPONSE */}
      {question.partNumber === 2 && (
        <div className="py-3 space-y-3.5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 text-center">
            Nghe câu hỏi và chọn phản hồi phù hợp nhất
          </p>
          <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto">
            {(["A", "B", "C"] as const).map((keyChoice) => {
              const isSelected = userChoice === keyChoice;
              return (
                <button
                  key={keyChoice}
                  type="button"
                  onClick={() => onSelectAnswer(keyChoice)}
                  className={`h-11 rounded-xl border text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    isSelected
                      ? "bg-blue-50/85 dark:bg-blue-950/55 text-[#0059bb] dark:text-sky-200 border-[#0059bb] ring-1 ring-[#0059bb]/25 font-bold"
                      : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200/90 dark:border-slate-800 hover:border-[#0059bb]/60 hover:bg-blue-50/30"
                  }`}
                >
                  <span>Đáp án ({keyChoice})</span>
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] text-[#0059bb] dark:text-sky-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STANDARD LISTENING QUESTIONS (PART 3, 4 — Unboxed prompt + 2-col A/B/C/D grid like Practice) */}
      {question.partNumber > 2 && (
        <div className="py-1 space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-display leading-snug">
            {question.questionText}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {question.options.map((opt) => {
              const isSelected = userChoice === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onSelectAnswer(opt.key)}
                  className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-[13px] transition-colors cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? "bg-blue-50/85 dark:bg-blue-950/55 text-[#0059bb] dark:text-sky-200 border-[#0059bb] ring-1 ring-[#0059bb]/25 font-semibold"
                      : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200/90 dark:border-slate-800 hover:border-[#0059bb]/60 hover:bg-blue-50/30 dark:hover:bg-blue-950/30 font-medium"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold border shrink-0 transition-colors ${
                      isSelected
                        ? "bg-[#0059bb] text-white border-[#0059bb]"
                        : "bg-slate-100 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 group-hover:border-[#0059bb]/60 group-hover:text-[#0059bb]"
                    }`}>
                      {opt.key}
                    </span>
                    <span className="leading-snug break-words">{opt.text}</span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 stroke-[2.5] shrink-0 ml-1.5 text-[#0059bb] dark:text-sky-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
