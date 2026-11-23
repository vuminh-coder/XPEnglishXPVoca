"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Loader2 } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { useGrammarProgressStore } from "@/stores/grammarProgressStore";
import {
  GRAMMAR_TOPICS,
  getGrammarTopicById,
  getGrammarLesson,
  useGrammarExercise,
  useGrammarAiChat,
  GrammarTopicHero,
  GrammarTheoryStudio,
  GrammarPracticeStudio,
  GrammarAiCompanion,
} from "@/features/grammar";

function GrammarTopicDetailWorkspace({ topicId }: { topicId: string }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"lesson" | "practice">("lesson");

  const topic = useMemo(() => getGrammarTopicById(topicId), [topicId]);
  const lessonData = useMemo(() => getGrammarLesson(topicId), [topicId]);

  const nextTopic = useMemo(() => {
    if (!topic) return null;
    const idx = GRAMMAR_TOPICS.findIndex((t) => t.id === topic.id);
    if (idx === -1 || idx + 1 >= GRAMMAR_TOPICS.length) return null;
    return GRAMMAR_TOPICS[idx + 1];
  }, [topic]);

  const completedTopicIds = useGrammarProgressStore(
    (s) => s.completedTopicIds
  );
  const quizScores = useGrammarProgressStore((s) => s.quizScores);
  const topicStatus = useMemo(
    () => ({
      completed: completedTopicIds.includes(topicId),
      score: quizScores[topicId]?.percent,
    }),
    [completedTopicIds, quizScores, topicId]
  );

  // Authoritative practice time tracker for Grammar / Writing
  useStudyTimeTracker("writing", { activeCondition: true });

  const {
    exercises,
    currentIndex,
    setCurrentIndex,
    answers,
    loading: loadingExercises,
    submitted,
    generateExercises,
    handleSelectOption,
    handleSubmitQuiz,
    handleNext,
    handlePrev,
  } = useGrammarExercise({
    topicId,
    topicLevel: topic?.level || "basic",
    isActive: activeTab === "practice",
  });

  const handleTabChange = useCallback(
    (tab: "lesson" | "practice") => {
      setActiveTab(tab);
      if (tab === "practice" && exercises.length === 0 && !loadingExercises) {
        generateExercises();
      }
    },
    [exercises.length, loadingExercises, generateExercises]
  );

  const {
    chatMessages,
    chatInput,
    setChatInput,
    chatLoading,
    handleSendChatMessage,
    handleClearChat,
    prompts,
  } = useGrammarAiChat({ topic });

  if (!topic) {
    return (
      <div className="min-h-full bg-[#fffefb] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
        <AppTopHeader
          className="lg:hidden"
          onBack={() => router.push("/study/grammar")}
          hideMobileSearch
        />
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 py-16 text-center space-y-4">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display">
            Không tìm thấy chuyên đề ngữ pháp
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Chủ điểm bạn đang tìm có thể đã đổi tên hoặc không tồn tại trong hệ thống 60 chuyên đề.
          </p>
          <Link
            href="/study/grammar"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0059bb] hover:bg-[#004696] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Kho ngữ pháp</span>
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#fffefb] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Mobile-only Compact Header */}
      <AppTopHeader
        className="lg:hidden"
        onBack={() => router.push("/study/grammar")}
        hideMobileSearch
        leftContent={
          <span className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[180px]">
            {topic.name}
          </span>
        }
        rightMobileContent={
          nextTopic ? (
            <Link
              href={`/study/grammar/${nextTopic.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors whitespace-nowrap"
            >
              <span>Bài tiếp</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          ) : undefined
        }
      />

      {/* Editorial Centered Workspace */}
      <main className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-6 lg:pb-6 space-y-6">
        <GrammarTopicHero
          topic={topic}
          lesson={lessonData}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onGenerateExercises={generateExercises}
          loadingExercises={loadingExercises}
          exerciseCount={exercises.length}
          topicStatus={topicStatus}
          rightSlot={
            nextTopic ? (
              <Link
                href={`/study/grammar/${nextTopic.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
              >
                <span className="truncate max-w-[260px] xl:max-w-[340px]">
                  Bài tiếp: {nextTopic.name}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            ) : (
              <Link
                href="/study/grammar"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
              >
                <span>Quay lại đầu lộ trình</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            )
          }
        />

        {/* 8/12 Content Column + 4/12 Sticky Hairline AI Tutor & Bottom Action Dock */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-8 min-w-0 lg:pb-8">
            {activeTab === "lesson" ? (
              <GrammarTheoryStudio
                topic={topic}
                lessonData={lessonData}
                nextTopic={nextTopic}
                onStartPractice={() => handleTabChange("practice")}
                loadingPractice={loadingExercises}
              />
            ) : (
              <GrammarPracticeStudio
                topic={topic}
                exercises={exercises}
                currentIndex={currentIndex}
                answers={answers}
                loading={loadingExercises}
                submitted={submitted}
                onGenerateExercises={generateExercises}
                onSelectOption={handleSelectOption}
                onJumpTo={setCurrentIndex}
                onNext={handleNext}
                onPrev={handlePrev}
                onSubmit={handleSubmitQuiz}
                onReviewTheory={() => handleTabChange("lesson")}
                chatMessages={chatMessages}
                chatInput={chatInput}
                setChatInput={setChatInput}
                chatLoading={chatLoading}
                onSendMessage={handleSendChatMessage}
                onClearChat={handleClearChat}
                prompts={prompts}
                hideCompanion
              />
            )}
          </div>

          <div className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-7 lg:sticky lg:top-6 lg:min-h-[calc(100dvh-235px)] flex flex-col justify-between gap-6 min-w-0 pt-5 lg:pt-0 border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800">
            <GrammarAiCompanion
              topicName={topic.name}
              chatMessages={chatMessages}
              chatInput={chatInput}
              setChatInput={setChatInput}
              chatLoading={chatLoading}
              onSendMessage={handleSendChatMessage}
              onClearChat={handleClearChat}
              prompts={prompts}
            />

            {/* Bottom-docked Progression & Primary CTA Rail */}
            <div className="mt-auto pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5 bg-[#fffefb] dark:bg-slate-950">
              {activeTab === "lesson" ? (
                <button
                  type="button"
                  onClick={() => handleTabChange("practice")}
                  disabled={loadingExercises}
                  className="w-full h-9 px-4 rounded-lg bg-[#0059bb] hover:bg-[#004696] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                >
                  {loadingExercises ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                  <span>Bắt đầu luyện tập 5 câu</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleTabChange("lesson")}
                  className="w-full h-9 px-3.5 rounded-lg bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0059bb]/40 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
                  <span>Xem lại lý thuyết</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function GrammarTopicDetailPage() {
  const params = useParams();
  const topicId = typeof params?.id === "string" ? params.id : "";
  return <GrammarTopicDetailWorkspace key={topicId} topicId={topicId} />;
}
