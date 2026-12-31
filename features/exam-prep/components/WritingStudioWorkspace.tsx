"use client";

import React, { useId, useState } from "react";
import { Wand2, Send, RefreshCw, BookOpen, ChevronDown, ChevronUp, Award, ImageOff } from "lucide-react";
import { ExamQuestion } from "@/features/exam-prep";
import { useNotificationStore } from "@/stores/notificationStore";

interface WritingEvaluationCriteria {
  taskAchievement?: number;
  coherenceCohesion?: number;
  lexicalResource?: number;
  grammaticalAccuracy?: number;
}

interface WritingEvaluationResult {
  overallBand?: string | number;
  criteria?: WritingEvaluationCriteria;
  feedbackText?: string;
}

export interface WritingStudioWorkspaceProps {
  question: ExamQuestion;
  examType?: "IELTS" | "TOEIC";
  currentQuestionIndex: number;
  totalQuestions: number;
  onSelectAnswer: (choice?: "A" | "B" | "C" | "D") => void;
}

export function WritingStudioWorkspace({
  question,
  examType = "TOEIC",
  currentQuestionIndex,
  totalQuestions,
  onSelectAnswer,
}: WritingStudioWorkspaceProps) {
  const { addToast } = useNotificationStore();
  const essayEditorId = useId();
  const [prevQuestionId, setPrevQuestionId] = useState<string>(question.id);
  const [essayText, setEssayText] = useState<string>("");
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<WritingEvaluationResult | null>(null);
  const [showSample, setShowSample] = useState<boolean>(false);
  const [failedImageId, setFailedImageId] = useState<string | null>(null);

  if (question.id !== prevQuestionId) {
    setPrevQuestionId(question.id);
    setEssayText("");
    setEvaluation(null);
    setShowSample(false);
  }

  const wordCount = essayText.trim().split(/\s+/).filter(Boolean).length;
  const defaultWordCount =
    examType === "IELTS"
      ? question.partNumber === 1
        ? 150
        : 250
      : question.partNumber <= 5
        ? 15
        : question.partNumber === 6 || question.partNumber === 2
          ? 120
          : 300;
  const targetWordCount = question.minWordCount || defaultWordCount;
  const progressPercent = Math.min(100, Math.round((wordCount / targetWordCount) * 100));

  const handleEvaluate = async () => {
    if (wordCount < 5) {
      addToast({
        type: "warning",
        title: "Bài viết quá ngắn",
        message: "Vui lòng nhập ít nhất 5 từ để AI chấm điểm.",
      });
      return;
    }

    setIsEvaluating(true);
    try {
      const res = await fetch("/api/ai/exam-writing-grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: question.writingPrompt || question.questionText,
          userEssay: essayText,
          examType,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        throw new Error("Vui lòng đăng nhập để sử dụng chấm điểm Writing bằng Gemini AI.");
      }
      if (res.ok && data?.success && data?.evaluation) {
        setEvaluation(data.evaluation);
        onSelectAnswer("A");
        addToast({
          type: "success",
          title: `AI Chấm Điểm Bài Viết: ${data.evaluation.overallBand || "4/4"}`,
        });
      } else {
        throw new Error(data?.error || "Lỗi chấm bài AI");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Lỗi chấm bài AI";
      addToast({ type: "error", title: "Lỗi chấm bài AI", message });
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT COLUMN (6/12): UNBOXED PROMPT & SAMPLE */}
      <div className="lg:col-span-6 space-y-3.5">
        <div className="flex items-center gap-2 border-b border-theme pb-2.5">
          <Wand2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" strokeWidth={2} />
          <h3 className="text-xs sm:text-sm font-bold font-sans text-main truncate">
            Writing AI Studio — {question.partTitle}
          </h3>
        </div>

        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-bold leading-relaxed">
          {question.writingPrompt || question.questionText}
        </p>

        {question.imageUrl && (
          <div className="w-full max-w-md mx-auto aspect-[4/3] max-h-[16rem] sm:max-h-[19rem] rounded-xl overflow-hidden border border-theme bg-surface relative flex items-center justify-center p-1">
            {failedImageId !== question.id ? (
              <img
                src={question.imageUrl}
                alt={`Writing Task Visual ${currentQuestionIndex + 1} / ${totalQuestions}`}
                className="w-full h-full object-contain object-center select-none"
                onError={() => setFailedImageId(question.id)}
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 p-4 text-center text-muted-theme">
                <ImageOff className="w-7 h-7 opacity-60" />
                <span className="text-xs font-medium font-sans">
                  Không thể tải biểu đồ / hình ảnh minh họa.
                </span>
              </div>
            )}
          </div>
        )}

        {question.passageText && (
          <div className="p-4 rounded-xl bg-surface-input border border-theme text-xs sm:text-sm font-sans leading-relaxed text-main whitespace-pre-line select-text">
            {question.passageText}
          </div>
        )}

        {question.sampleEssay && (
          <div className="border-t border-theme pt-2.5 space-y-2">
            <button
              type="button"
              onClick={() => setShowSample(!showSample)}
              aria-expanded={showSample}
              className="w-full flex items-center justify-between text-xs font-semibold text-purple-700 dark:text-purple-300 cursor-pointer hover:underline"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>Tham Khảo Bài Mẫu (Khuyến nghị tự viết trước)</span>
              </span>
              {showSample ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showSample && (
              <div className="border-l-2 border-purple-400 pl-3.5 py-1 text-xs sm:text-[0.8125rem] text-main whitespace-pre-line leading-relaxed font-sans">
                {question.sampleEssay}
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT COLUMN (6/12): ESSAY EDITOR & LIVE METRICS (Only input box has crisp 1px border) */}
      <div className="lg:col-span-6 space-y-3.5">
        {/* Word Count Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold font-sans">
            <label htmlFor={essayEditorId} className="text-main">
              Bài viết ({examType}) • Số từ:{" "}
              <span className="text-purple-600 dark:text-purple-400 font-extrabold font-sans tabular-nums">{wordCount}</span> / {targetWordCount} từ
            </label>
            <span className="text-[0.6875rem] text-muted-theme font-medium font-sans tabular-nums">
              {progressPercent}% chỉ tiêu
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-surface-hover overflow-hidden">
            <div
              className="h-full bg-purple-600 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Textarea Editor */}
        <textarea
          id={essayEditorId}
          rows={8}
          placeholder="Nhập câu trả lời hoặc bài viết tiếng Anh của bạn tại đây (tối thiểu 5 từ)..."
          value={essayText}
          onChange={(e) => {
            const nextVal = e.target.value;
            setEssayText(nextVal);
            const nextWords = nextVal.trim().split(/\s+/).filter(Boolean).length;
            onSelectAnswer(nextWords >= 5 ? "A" : undefined);
          }}
          className="w-full p-4 text-xs sm:text-sm font-sans rounded-[20px] bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 leading-relaxed min-h-[10rem] sm:min-h-[13.75rem]"
        />

        {/* Evaluation Action Button */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-xs text-muted-theme font-sans hidden sm:inline">
            Tự động đánh dấu hoàn thành từ 5 từ trở lên
          </span>

          <button
            type="button"
            disabled={isEvaluating}
            onClick={handleEvaluate}
            className="px-5 py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 active:scale-95 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ml-auto disabled:opacity-50 font-sans"
          >
            {isEvaluating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>AI Đang Phân Tích...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Chấm Điểm Bằng Gemini AI</span>
              </>
            )}
          </button>
        </div>

        {/* AI Evaluation Report Card */}
        <div aria-live="polite">
          {evaluation && (
            <div className="p-4 sm:p-5 rounded-[24px] bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/40 text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-purple-200/80 dark:border-purple-800/40 pb-2.5">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="font-bold text-purple-900 dark:text-purple-300 font-sans text-xs sm:text-sm">
                    Báo Cáo Điểm Viết AI ({examType})
                  </span>
                </div>
                <span className="px-3 py-0.5 rounded-full bg-purple-600 text-white font-bold text-xs font-sans">
                  Band {evaluation.overallBand || "N/A"}
                </span>
              </div>

              {/* Criteria Score Metrics */}
              {evaluation.criteria && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-2.5 rounded-[16px] bg-surface">
                    <span className="text-[0.625rem] font-bold text-muted-theme block font-sans">Nội Dung / Đề Bài</span>
                    <span className="font-extrabold text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-sans tabular-nums">
                      {evaluation.criteria.taskAchievement ?? "--"}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-[16px] bg-surface">
                    <span className="text-[0.625rem] font-bold text-muted-theme block font-sans">Liên Kết Đoạn</span>
                    <span className="font-extrabold text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-sans tabular-nums">
                      {evaluation.criteria.coherenceCohesion ?? "--"}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-[16px] bg-surface">
                    <span className="text-[0.625rem] font-bold text-muted-theme block font-sans">Từ Vựng C1/C2</span>
                    <span className="font-extrabold text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-sans tabular-nums">
                      {evaluation.criteria.lexicalResource ?? "--"}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-[16px] bg-surface">
                    <span className="text-[0.625rem] font-bold text-muted-theme block font-sans">Ngữ Pháp</span>
                    <span className="font-extrabold text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-sans tabular-nums">
                      {evaluation.criteria.grammaticalAccuracy ?? "--"}
                    </span>
                  </div>
                </div>
              )}

              <p className="text-main font-medium leading-relaxed text-xs sm:text-[0.8125rem] font-sans">
                {evaluation.feedbackText}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

