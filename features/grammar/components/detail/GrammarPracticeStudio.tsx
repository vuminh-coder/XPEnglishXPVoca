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
    <div className="space-y-6 animate-pulse">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-4 w-36 rounded bg-slate-200/80 dark:bg-slate-800" />
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-lg bg-slate-200/80 dark:bg-slate-800"
              />
            ))}
          </div>
        </div>
        <div className="h-1 w-full rounded-full bg-slate-200/80 dark:bg-slate-800" />
      </div>

      <div className="space-y-2">
        <div className="h-6 w-11/12 rounded bg-slate-200/85 dark:bg-slate-800" />
        <div className="h-6 w-2/3 rounded bg-slate-200/75 dark:bg-slate-800" />
      </div>

      <div className="space-y-2.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-12 w-full rounded-xl bg-slate-200/70 dark:bg-slate-800/80"
          />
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
    <div className="py-12 border-y border-slate-200/80 dark:border-slate-800 text-center space-y-3">
      <p className="text-sm font-bold text-slate-900 dark:text-white">
        Sẵn sàng tạo bộ 5 câu luyện tập cho {topic.name}
      </p>
      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
        Câu hỏi chuẩn cấu trúc TOEIC Part 5–6 kèm giải thích song ngữ chi tiết.
      </p>
      <div className="pt-1">
        <button
          type="button"
          onClick={onGenerateExercises}
          className="h-9 px-4 rounded-lg bg-[#0059bb] hover:bg-[#004696] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
