"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import {
  GrammarExercise,
  GrammarChatMessage,
  GrammarTopic,
} from "../../types/grammarTypes";
import { GrammarQuizCard } from "./GrammarQuizCard";
import { GrammarResultReview } from "./GrammarResultReview";
import { GrammarAiCompanion } from "./GrammarAiCompanion";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

export interface GrammarPracticeStudioProps {
  topic: GrammarTopic;
  exercises: GrammarExercise[];
  currentIndex: number;
  answers: Record<number, string>;
  loading: boolean;
  submitted: boolean;
  onGenerateExercises: () => void;
  onSelectOption: (exerciseId: number, option: string) => void;
  onJumpTo?: (index: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onSubmit: () => void;
  onReviewTheory: () => void;
  chatMessages: GrammarChatMessage[];
  chatInput: string;
  setChatInput: (val: string) => void;
  chatLoading: boolean;
  onSendMessage: (text: string) => void;
  onClearChat?: () => void;
  prompts: string[];
  hideCompanion?: boolean;
}

function QuizSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <ShimmerText className="h-4 w-36" />
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <ShimmerBox key={i} className="w-8 h-8 sm:w-7 sm:h-7 rounded-full" />
            ))}
          </div>
        </div>
        <ShimmerBox className="h-1 w-full rounded-full" />
      </div>

      <div className="space-y-2">
        <ShimmerText className="h-6 w-11/12" />
        <ShimmerText className="h-6 w-2/3" />
      </div>

      <div className="space-y-2.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-12 w-full rounded-xl border border-theme bg-surface px-4 flex items-center gap-3"
          >
            <ShimmerCircle className="w-6 h-6 shrink-0" />
            <ShimmerText className="h-4 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function GrammarPracticeStudio({
  topic,
  exercises,
  currentIndex,
  answers,
  loading,
  submitted,
  onGenerateExercises,
  onSelectOption,
  onJumpTo,
  onNext,
  onPrev,
  onSubmit,
  onReviewTheory,
  chatMessages,
  chatInput,
  setChatInput,
  chatLoading,
  onSendMessage,
  onClearChat,
  prompts,
  hideCompanion = false,
}: GrammarPracticeStudioProps) {
  const currentExercise = exercises[currentIndex];
  const isLastQuestion = currentIndex === Math.max(0, exercises.length - 1);
  const allAnswered =
    exercises.length > 0 &&
    exercises.every((ex) => Boolean(answers[ex.id]));

  const mainPracticePane = loading ? (
    <QuizSkeleton />
  ) : exercises.length === 0 ? (
    <div className="py-12 border-y border-theme text-center space-y-3">
      <p className="text-sm font-bold text-main">
        Sẵn sàng tạo bộ 5 câu luyện tập cho {topic.name}
      </p>
      <p className="text-xs sm:text-sm text-sub">
        Câu hỏi chuẩn cấu trúc TOEIC Part 5–6 kèm giải thích song ngữ chi tiết.
      </p>
      <div className="pt-1">
        <button
          type="button"
          onClick={onGenerateExercises}
          className="h-10 sm:h-9 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Tạo bộ câu hỏi ngay</span>
        </button>
      </div>
    </div>
  ) : submitted ? (
    <GrammarResultReview
      exercises={exercises}
      answers={answers}
      topicName={topic.name}
      onRetry={onGenerateExercises}
      onReviewTheory={onReviewTheory}
      loading={loading}
    />
  ) : currentExercise ? (
    <GrammarQuizCard
      exercise={currentExercise}
      exercises={exercises}
      currentIndex={currentIndex}
      totalCount={exercises.length}
      topicName={topic.name}
      userAnswer={answers[currentExercise.id]}
      answers={answers}
      onJumpTo={onJumpTo}
      onSelectOption={onSelectOption}
      onNext={onNext}
      onPrev={onPrev}
      onSubmit={onSubmit}
      onRegenerate={onGenerateExercises}
      loading={loading}
      isLastQuestion={isLastQuestion}
      allAnswered={allAnswered}
    />
  ) : null;

  if (hideCompanion) {
    return mainPracticePane;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
      <div className="lg:col-span-8 min-w-0">{mainPracticePane}</div>
      <div className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-7 min-w-0">
        <GrammarAiCompanion
          topicName={topic.name}
          chatMessages={chatMessages}
          chatInput={chatInput}
          setChatInput={setChatInput}
          chatLoading={chatLoading}
          onSendMessage={onSendMessage}
          onClearChat={onClearChat}
          prompts={prompts}
        />
      </div>
    </div>
  );
}
