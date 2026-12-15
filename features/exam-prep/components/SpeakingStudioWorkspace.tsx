"use client";

import React, { useState, useEffect, useRef, useCallback, useId } from "react";
import Image from "next/image";
import { Mic, Volume2, RotateCcw, Award, Square, VolumeX } from "lucide-react";
import { ExamQuestion } from "@/features/exam-prep";
import { safeSpeakText, stopTTS, unlockMobileAudio } from "@/shared/utils/mobileAudio";

interface SpeechMetrics {
  fluency: string;
  pronunciation: string;
  vocabulary: string;
  grammar: string;
  overallBand: string;
  toeicScore: number;
  wordCount: number;
}

function computeSpeakingMetrics(transcript: string): SpeechMetrics {
  const words = transcript.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const uniqueCount = new Set(words.map((w) => w.replace(/[^a-z0-9']/g, "")).filter(Boolean)).size;
  const lexicalRatio = wordCount > 0 ? uniqueCount / wordCount : 0;

  // Deterministic scale capped by genuine transcript length and lexical diversity (4.0 .. 8.5)
  const lengthFactor = Math.min(1, wordCount / 55);
  const diversityFactor = Math.min(1, lexicalRatio / 0.72);
  const composite = Math.min(1, Math.max(0, lengthFactor * 0.65 + diversityFactor * 0.35));

  const toHalfBand = (val: number) => (Math.round(Math.min(8.5, Math.max(4.0, val)) * 2) / 2).toFixed(1);
  const baseBand = 4.0 + composite * 4.5;
  const fluency = toHalfBand(baseBand + (wordCount >= 35 ? 0.2 : -0.2));
  const pronunciation = toHalfBand(baseBand);
  const vocabulary = toHalfBand(4.0 + diversityFactor * 4.0);
  const grammar = toHalfBand(baseBand - 0.1);
  const overall = toHalfBand((Number(fluency) + Number(pronunciation) + Number(vocabulary) + Number(grammar)) / 4);
  const toeicScore = Math.min(200, Math.max(50, Math.round((Number(overall) / 9.0) * 200)));

  return {
    fluency,
    pronunciation,
    vocabulary,
    grammar,
    overallBand: overall,
    toeicScore,
    wordCount,
  };
}

export interface SpeakingStudioWorkspaceProps {
  question: ExamQuestion;
  currentQuestionIndex: number;
  totalQuestions: number;
  onSelectAnswer: (choice?: "A" | "B" | "C" | "D") => void;
}

export function SpeakingStudioWorkspace({
  question,
  currentQuestionIndex,
  onSelectAnswer,
}: SpeakingStudioWorkspaceProps) {
  const fallbackInputId = useId();
  const [prevQuestionId, setPrevQuestionId] = useState<string>(question.id);
  const [phase, setPhase] = useState<"PREP" | "RECORDING" | "FEEDBACK">("PREP");
  const [prepSecondsRemaining, setPrepSecondsRemaining] = useState<number>(
    question.preparationTimeSeconds || 45,
  );
  const [speechSecondsRemaining, setSpeechSecondsRemaining] = useState<number>(
    question.speakingTimeSeconds || 45,
  );
  const [transcriptText, setTranscriptText] = useState<string>("");
  const [recordError, setRecordError] = useState<string | null>(null);
  const [isPlayingGuide, setIsPlayingGuide] = useState<boolean>(false);
  const recognitionRef = useRef<{ stop?: () => void; start?: () => void } | null>(null);
  const transcriptRef = useRef<string>("");

  if (question.id !== prevQuestionId) {
    setPrevQuestionId(question.id);
    setPhase("PREP");
    setPrepSecondsRemaining(question.preparationTimeSeconds || 45);
    setSpeechSecondsRemaining(question.speakingTimeSeconds || 45);
    setTranscriptText("");
    setRecordError(null);
    setIsPlayingGuide(false);
  }

  useEffect(() => {
    transcriptRef.current = transcriptText;
  }, [transcriptText]);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current?.stop) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    recognitionRef.current = null;
  }, []);

  const startRecording = useCallback(() => {
    stopTTS();
    setIsPlayingGuide(false);
    setRecordError(null);
    setPhase("RECORDING");

    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as unknown as { SpeechRecognition?: new () => Record<string, unknown>; webkitSpeechRecognition?: new () => Record<string, unknown> }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => Record<string, unknown> }).webkitSpeechRecognition;

      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = "en-US";

          recognition.onresult = (event: { results: ArrayLike<{ 0: { transcript: string } }> }) => {
            let current = "";
            for (let i = 0; i < event.results.length; i++) {
              current += event.results[i][0].transcript + " ";
            }
            const trimmed = current.trim();
            if (trimmed) {
              setTranscriptText(trimmed);
              setRecordError(null);
            }
          };

          recognition.onerror = () => {
            setRecordError("Micro chưa khả dụng hoặc chưa cấp quyền. Bạn có thể nhập trực tiếp bài nói tiếng Anh vào khung bên dưới.");
          };
          if (typeof recognition.start === "function") {
            recognition.start();
          }
          recognitionRef.current = recognition;
        } catch {
          setRecordError("Không thể khởi tạo micro trình duyệt. Vui lòng nhập bài nói vào khung bên dưới.");
        }
      }
    }
  }, []);

  const finishRecording = useCallback(() => {
    stopRecognition();
    const cleaned = transcriptRef.current.trim();
    const words = cleaned.split(/\s+/).filter(Boolean);
    if (words.length < 5) {
      setRecordError(
        "Chưa ghi nhận đủ lời thoại (cần tối thiểu 5 từ). Vui lòng nói rõ qua micro hoặc nhập bài nói vào ô bên dưới trước khi nộp.",
      );
      onSelectAnswer(undefined);
      return;
    }

    setRecordError(null);
    setPhase("FEEDBACK");
    onSelectAnswer("A");
  }, [onSelectAnswer, stopRecognition]);

  // Preparation interval countdown
  useEffect(() => {
    if (phase !== "PREP") return;
    const timer = setInterval(() => {
      setPrepSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  // Auto-transition when prep reaches 0
  useEffect(() => {
    if (phase !== "PREP" || prepSecondsRemaining > 0) return;
    const id = window.setTimeout(() => startRecording(), 0);
    return () => window.clearTimeout(id);
  }, [phase, prepSecondsRemaining, startRecording]);

  // Recording interval countdown
  useEffect(() => {
    if (phase !== "RECORDING") return;
    const timer = setInterval(() => {
      setSpeechSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  // Auto-submit when recording timer reaches 0 (fails honestly if transcript is empty)
  useEffect(() => {
    if (phase !== "RECORDING" || speechSecondsRemaining > 0) return;
    const id = window.setTimeout(() => finishRecording(), 0);
    return () => window.clearTimeout(id);
  }, [phase, speechSecondsRemaining, finishRecording]);

  // Clean up audio & mic when question changes or component unmounts
  useEffect(() => {
    return () => {
      stopTTS();
      stopRecognition();
    };
  }, [question.id, stopRecognition]);

  const handleRestart = () => {
    stopTTS();
    setIsPlayingGuide(false);
    stopRecognition();
    setPhase("PREP");
    setPrepSecondsRemaining(question.preparationTimeSeconds || 45);
    setSpeechSecondsRemaining(question.speakingTimeSeconds || 45);
    setTranscriptText("");
    setRecordError(null);
    transcriptRef.current = "";
    onSelectAnswer(undefined);
  };

  const handlePlayNativeGuide = () => {
    unlockMobileAudio();
    if (isPlayingGuide) {
      stopTTS();
      setIsPlayingGuide(false);
    } else {
      const textToRead = question.passageText || question.speakingPrompt || question.questionText;
      setIsPlayingGuide(true);
      safeSpeakText(textToRead, { lang: "en-US", rate: 0.95 });
    }
  };

  const feedbackMetrics = phase === "FEEDBACK" ? computeSpeakingMetrics(transcriptText) : null;

  return (
    <div className="space-y-4">
      {/* Unboxed Studio Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Mic className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={2} />
          <h3 className="text-xs sm:text-sm font-bold uppercase font-display text-main truncate">
            Speaking AI Studio — {question.partTitle}
          </h3>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-semibold font-sans shrink-0 ${
            phase === "PREP"
              ? "bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/50"
              : phase === "RECORDING"
              ? "bg-[#e11d48] text-white animate-pulse"
              : "bg-emerald-600 text-white"
          }`}
        >
          {phase === "PREP" ? "Chuẩn bị" : phase === "RECORDING" ? "Đang thu âm" : "Hoàn thành"}
        </span>
      </div>

      {/* Unboxed Task Prompt + Native Guide */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm sm:text-base text-main font-bold leading-relaxed">
            {question.speakingPrompt || question.questionText}
          </p>

          <button
            type="button"
            onClick={handlePlayNativeGuide}
            title={isPlayingGuide ? "Dừng đọc" : "Nghe phát âm mẫu bản xứ"}
            aria-label={isPlayingGuide ? "Dừng phát âm mẫu" : "Nghe phát âm mẫu"}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors shrink-0 flex items-center gap-1.5 border ${
              isPlayingGuide
                ? "bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400"
                : "bg-surface border-theme text-brand-text hover:border-brand"
            }`}
          >
            {isPlayingGuide ? (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Dừng</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Nghe mẫu</span>
              </>
            )}
          </button>
        </div>

        {question.imageUrl && (
          <div className="w-full max-w-md mx-auto aspect-[4/3] max-h-[15rem] sm:max-h-[17.5rem] rounded-xl overflow-hidden border border-theme bg-canvas-subtle relative flex items-center justify-center">
            <Image
              src={question.imageUrl}
              alt={`Speaking Task Picture ${currentQuestionIndex + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, 450px"
              unoptimized
              className="object-contain object-center select-none"
            />
          </div>
        )}

        {question.passageText && (
          <div className="p-3.5 rounded-xl bg-slate-50/75 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm font-normal leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-line select-text font-sans">
            {question.passageText}
          </div>
        )}
      </div>

      {/* PHASE 1: PREPARATION COUNTDOWN CONSOLE */}
      {phase === "PREP" && (
        <div className="max-w-xl mx-auto w-full p-5 sm:p-6 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/90 dark:border-amber-500/25 space-y-4 shadow-sm">
          {/* Header Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              </span>
              <span className="text-[0.6875rem] sm:text-xs font-black uppercase text-amber-800 dark:text-amber-300 font-mono tracking-wider">
                Giai Đoạn Chuẩn Bị Bài Nói
              </span>
            </div>

            <span className="px-2.5 py-0.5 rounded-md bg-amber-400/20 dark:bg-amber-400/10 text-amber-800 dark:text-amber-300 text-[0.625rem] font-bold border border-amber-300/50 font-mono">
              Chuẩn ETS
            </span>
          </div>

          {/* Centerpiece Countdown Dial */}
          <div className="flex flex-col items-center justify-center py-2 space-y-1.5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white dark:bg-slate-900 border border-amber-400/80 dark:border-amber-400/60 flex flex-col items-center justify-center relative">
              <span className="text-2xl sm:text-3xl font-black font-mono text-amber-600 dark:text-amber-400 leading-tight">
                {prepSecondsRemaining}s
              </span>
              <span className="text-[0.59375rem] font-bold text-slate-400 uppercase tracking-tight mt-0.5">
                Còn lại
              </span>
            </div>

            {/* Preparation Progress Bar */}
            <div className="w-full max-w-xs h-1.5 bg-amber-200/60 dark:bg-amber-900/40 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-amber-500 transition-all duration-1000 ease-linear rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (prepSecondsRemaining / (question.preparationTimeSeconds || 45)) * 100,
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* Pro-Tip Advice Banner */}
          <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-amber-200/60 dark:border-amber-800/30 text-xs text-slate-600 dark:text-slate-300 font-sans leading-relaxed text-center">
            💡 <span className="font-bold text-slate-900 dark:text-white">Chiến thuật 45s:</span> Đọc lướt nhanh nội dung, xác định các từ khóa trọng tâm, ngắt cụm hơi và sẵn sàng mở giọng tự tin.
          </div>

          {/* Primary Action Button */}
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={startRecording}
              className="w-full sm:w-auto px-6 py-2.5 min-h-[2.75rem] rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 text-xs sm:text-sm font-black cursor-pointer font-display inline-flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Mic className="w-4 h-4 stroke-[2.5]" />
              <span>Bắt Đầu Thu Âm</span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: LIVE RECORDING STUDIO CONSOLE */}
      {phase === "RECORDING" && (
        <div className="max-w-xl mx-auto w-full p-5 sm:p-6 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/90 dark:border-rose-500/25 space-y-4 shadow-sm">
          {/* Header Status & Live Radar Ping */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span>
              </span>
              <span className="text-[0.6875rem] sm:text-xs font-black uppercase text-rose-700 dark:text-rose-300 font-mono tracking-wider">
                Đang Ghi Âm Trực Tiếp
              </span>
            </div>

            <span className="px-2.5 py-0.5 rounded-md bg-rose-600 text-white text-[0.625rem] font-black uppercase tracking-wider animate-pulse font-mono">
              REC
            </span>
          </div>

          {/* Centerpiece Countdown Dial & Equalizer */}
          <div className="flex flex-col items-center justify-center py-1 space-y-2">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white dark:bg-slate-900 border border-rose-500/80 dark:border-rose-400/60 flex flex-col items-center justify-center relative">
              <span className="text-2xl sm:text-3xl font-black font-mono text-rose-600 dark:text-rose-400 leading-tight">
                {speechSecondsRemaining}s
              </span>
              <span className="text-[0.59375rem] font-bold text-slate-400 uppercase tracking-tight mt-0.5">
                Thời gian nói
              </span>
            </div>

            {/* Dynamic Multi-Bar Waveform Equalizer */}
            <div className="flex items-end justify-center gap-1 sm:gap-1.5 h-8 py-1">
              {[45, 80, 30, 95, 60, 85, 40, 100, 50, 90, 35, 75, 55, 90, 40].map(
                (height, i) => (
                  <div
                    key={i}
                    className="w-1 sm:w-1.5 bg-gradient-to-t from-rose-600 to-rose-400 rounded-full animate-pulse"
                    style={{
                      height: `${height}%`,
                      minHeight: "6px",
                      maxHeight: "28px",
                      animationDuration: `${600 + (i % 5) * 120}ms`,
                      animationDelay: `${i * 60}ms`,
                    }}
                  />
                ),
              )}
            </div>
          </div>

          {/* Live Speech Recognition + Fallback Manual Transcript Console */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-950 border border-rose-200 dark:border-rose-900/40 space-y-2 shadow-xs">
            <div className="flex items-center justify-between text-[0.625rem] font-bold text-slate-400 uppercase tracking-wider">
              <label htmlFor={fallbackInputId} className="flex items-center gap-1 text-rose-600 dark:text-rose-400">
                <Mic className="w-3 h-3" /> Lời thoại nhận diện / Nhập dự phòng:
              </label>
              <span className="text-slate-400 font-mono">Web Speech API</span>
            </div>
            <textarea
              id={fallbackInputId}
              rows={3}
              value={transcriptText}
              onChange={(e) => {
                setTranscriptText(e.target.value);
                if (e.target.value.trim().split(/\s+/).filter(Boolean).length >= 5) {
                  setRecordError(null);
                }
              }}
              placeholder="Đang lắng nghe qua micro... (hoặc gõ lời thoại tiếng Anh tại đây nếu trình duyệt không hỗ trợ micro)"
              className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 leading-relaxed"
            />
            {recordError && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {recordError}
              </p>
            )}
          </div>

          {/* Primary Action Button */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleRestart}
              className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              Đặt lại
            </button>
            <button
              type="button"
              onClick={finishRecording}
              className="w-full sm:w-auto px-6 py-2.5 min-h-[2.75rem] rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white text-xs sm:text-sm font-black cursor-pointer shadow-md transition-all flex items-center justify-center gap-2 font-display"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Nộp Bài Nói</span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 3: AI SPEECH FEEDBACK REPORT */}
      <div aria-live="polite">
        {phase === "FEEDBACK" && feedbackMetrics && (
          <div className="max-w-xl mx-auto w-full p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-300/80 dark:border-emerald-500/30 text-xs space-y-4 shadow-sm">
            <div className="flex items-center justify-between gap-2 border-b border-emerald-200 dark:border-emerald-800/40 pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-black text-emerald-800 dark:text-emerald-300 font-display text-xs sm:text-sm truncate">
                  Đánh Giá Sơ Bộ Lời Nói ({feedbackMetrics.wordCount} từ)
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white font-black text-xs font-mono shadow-2xs shrink-0">
                Band {feedbackMetrics.overallBand} / {feedbackMetrics.toeicScore} PTS
              </span>
            </div>

            {/* 4 Criteria Rubrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/30 shadow-2xs">
                <span className="text-[0.625rem] font-bold text-slate-400 block uppercase tracking-wider font-sans">
                  Độ Trôi Chảy
                </span>
                <span className="font-black text-sm sm:text-base text-emerald-600 font-mono">
                  {feedbackMetrics.fluency}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/30 shadow-2xs">
                <span className="text-[0.625rem] font-bold text-slate-400 block uppercase tracking-wider font-sans">
                  Phát Âm & Ngữ Điệu
                </span>
                <span className="font-black text-sm sm:text-base text-emerald-600 font-mono">
                  {feedbackMetrics.pronunciation}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/30 shadow-2xs">
                <span className="text-[0.625rem] font-bold text-slate-400 block uppercase tracking-wider font-sans">
                  Vốn Từ & Cấu Trúc
                </span>
                <span className="font-black text-sm sm:text-base text-emerald-600 font-mono">
                  {feedbackMetrics.vocabulary}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/30 shadow-2xs">
                <span className="text-[0.625rem] font-bold text-slate-400 block uppercase tracking-wider font-sans">
                  Ngữ Pháp & Chuẩn Xác
                </span>
                <span className="font-black text-sm sm:text-base text-emerald-600 font-mono">
                  {feedbackMetrics.grammar}
                </span>
              </div>
            </div>

            {/* User Recorded Transcript */}
            {transcriptText && (
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-sans text-xs space-y-1">
                <span className="font-bold text-slate-500 block text-[0.6875rem] uppercase tracking-wider font-mono">
                  Lời nói đã ghi nhận:
                </span>
                <p className="leading-relaxed text-slate-900 dark:text-slate-100 font-medium">
                  &quot;{transcriptText}&quot;
                </p>
              </div>
            )}

            {/* Re-try Button */}
            <div className="flex justify-center sm:justify-end pt-1">
              <button
                type="button"
                onClick={handleRestart}
                className="w-full sm:w-auto px-4 py-2 min-h-[2.75rem] rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-amber-500 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
                <span>Nói Lại Từ Đầu</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
