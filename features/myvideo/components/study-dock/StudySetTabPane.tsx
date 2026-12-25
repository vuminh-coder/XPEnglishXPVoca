"use client";

import React from "react";
import {
  Sparkles,
  Layers,
  HelpCircle,
  FileText,
  Volume2,
  CheckCircle2,
  BookmarkCheck,
  RotateCw,
  Award,
  Zap,
  Check,
  AlertCircle,
} from "lucide-react";
import { YouTubeVideoItem } from "@/stores/videoStore";
import { useVideoStudySet } from "../../hooks/useVideoStudySet";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export interface StudySetTabPaneProps {
  activeVideo: YouTubeVideoItem;
  studySetHook: ReturnType<typeof useVideoStudySet>;
}

export const StudySetTabPane: React.FC<StudySetTabPaneProps> = ({
  activeVideo,
  studySetHook,
}) => {
  const {
    isLoading,
    studySet,
    error,
    subTab,
    setSubTab,
    selectedCardIds,
    flippedCards,
    isSavedAll,
    quizAnswers,
    quizSubmitted,
    quizScore,
    handleGenerateStudySet,
    toggleCardSelection,
    toggleSelectAll,
    toggleFlipCard,
    speakWord,
    handleBatchSave,
    handleSelectQuizAnswer,
    handleSubmitQuiz,
    handleRetryQuiz,
  } = studySetHook;

  // RULE 1: SKELETON LOADING INSTEAD OF CLASSIC SPINNER
  if (isLoading) {
    return (
      <div className="space-y-4 py-2" aria-busy="true" aria-label="Đang phân tích video">
        <div className="p-4 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200/80 dark:border-purple-800/50 flex items-center gap-3">
          <ShimmerBox className="w-10 h-10 rounded-xl shrink-0" />
          <div className="space-y-2 flex-1">
            <ShimmerBox className="h-4 rounded w-3/4" />
            <ShimmerBox className="h-3 rounded w-1/2" />
          </div>
        </div>

        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-surface border border-theme space-y-3"
            >
              <div className="flex items-center justify-between">
                <ShimmerBox className="h-5 rounded w-1/3" />
                <ShimmerBox className="h-4 rounded w-16" />
              </div>
              <ShimmerBox className="h-4 rounded w-5/6" />
              <ShimmerBox className="h-3 rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // EMPTY STATE: VIDEO READY TO BE ANALYZED
  if (!studySet) {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 dark:from-purple-500/30 dark:to-indigo-500/30 border border-purple-300 dark:border-purple-700 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-inner">
          <Sparkles className="w-8 h-8 animate-bounce" />
        </div>

        <div className="space-y-1.5 max-w-sm">
          <h4 className="text-base font-bold text-main font-display">
            AI Trích Xuất Flashcards & Quiz
          </h4>
          <p className="text-xs text-sub leading-relaxed">
            Tự động quét toàn bộ {activeVideo.subtitles?.length || 0} câu phụ đề trong video, lọc ra các từ vựng đắt giá nhất kèm phiên âm IPA, nghĩa tiếng Việt chuẩn và sinh bài tập trắc nghiệm.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="w-full max-w-sm p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* RULE 18: SINGLE PROMINENT PRIMARY BUTTON */}
        <button
          type="button"
          onClick={handleGenerateStudySet}
          className="w-full max-w-xs py-3 px-5 rounded-full bg-brand hover:bg-brand-hover active:scale-[0.98] text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Tạo Bộ Thẻ & Bài Tập AI Ngay</span>
        </button>

        <div className="flex items-center gap-4 text-[0.6875rem] text-muted-theme pt-2">
          <span className="flex items-center gap-1">
            <Check className="w-3.5 h-3.5 text-emerald-500" /> 8-12 Thẻ từ vựng cốt lõi
          </span>
          <span className="flex items-center gap-1">
            <Check className="w-3.5 h-3.5 text-emerald-500" /> 3-5 Câu hỏi Quiz video
          </span>
        </div>
      </div>
    );
  }

  // ACTIVE STUDY SET VIEW
  return (
    <div className="space-y-3.5">
      {/* 1. SUB-TABS SELECTOR */}
      <div className="flex items-center justify-between gap-1.5 p-1 bg-canvas-subtle rounded-full border border-theme overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setSubTab("flashcards")}
          className={`flex-1 shrink-0 whitespace-nowrap min-h-[2.25rem] sm:min-h-0 py-1.5 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === "flashcards"
              ? "bg-surface text-brand-text border border-theme"
              : "text-sub hover:text-main"
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span>Thẻ Từ ({studySet.flashcards.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab("quiz")}
          className={`flex-1 shrink-0 whitespace-nowrap min-h-[2.25rem] sm:min-h-0 py-1.5 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === "quiz"
              ? "bg-surface text-purple-600 dark:text-purple-400 border border-theme"
              : "text-sub hover:text-main"
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Video Quiz ({studySet.quizzes.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab("summary")}
          className={`flex-1 shrink-0 whitespace-nowrap min-h-[2.25rem] sm:min-h-0 py-1.5 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === "summary"
              ? "bg-surface text-amber-600 dark:text-amber-400 border border-theme"
              : "text-sub hover:text-main"
          }`}
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>Tóm Tắt</span>
        </button>
      </div>

      {/* 2. SUB-TAB CONTENT: FLASHCARDS */}
      {subTab === "flashcards" && (
        <div className="space-y-3">
          {/* Action Bar for Batch Save */}
          <div className="p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200/80 dark:border-purple-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="select-all-cards"
                checked={selectedCardIds.size === studySet.flashcards.length && studySet.flashcards.length > 0}
                onChange={toggleSelectAll}
                className="w-4 h-4 accent-[var(--xp-brand)] rounded border-theme focus:ring-[var(--color-primary-ring)] cursor-pointer"
              />
              <label htmlFor="select-all-cards" className="text-xs font-bold text-main cursor-pointer">
                Đã chọn {selectedCardIds.size}/{studySet.flashcards.length} từ
              </label>
            </div>

            {/* RULE 18: SINGLE PROMINENT PRIMARY BUTTON */}
            <button
              type="button"
              onClick={handleBatchSave}
              disabled={selectedCardIds.size === 0}
              className={`w-full sm:w-auto py-2 px-4 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                isSavedAll
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : selectedCardIds.size > 0
                  ? "bg-brand hover:bg-brand-hover text-white"
                  : "bg-canvas-subtle text-muted-theme cursor-not-allowed"
              }`}
            >
              {isSavedAll ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5" /> Đã Lưu Vào Sổ Từ
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  Lưu {selectedCardIds.size} Từ Vào Sổ Từ
                </>
              )}
            </button>
          </div>

          {/* Flashcard Items List */}
          <div className="space-y-2.5 max-h-[31.25rem] overflow-y-auto pr-1">
            {studySet.flashcards.map((card) => {
              const isSelected = selectedCardIds.has(card.id);
              const isFlipped = Boolean(flippedCards[card.id]);

              return (
                <div
                  key={card.id}
                  className={`group relative rounded-xl border transition-all duration-200 overflow-hidden ${
                    isSelected
                      ? "border-purple-300 dark:border-purple-800 bg-surface shadow-sm"
                      : "border-theme bg-canvas-subtle opacity-75"
                  }`}
                >
                  <div className="p-3.5 space-y-2.5">
                    {/* Top row: Checkbox, Word, IPA, POS, Audio */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleCardSelection(card.id)}
                          className="w-4 h-4 accent-[var(--xp-brand)] rounded border-theme focus:ring-[var(--color-primary-ring)] cursor-pointer shrink-0"
                          aria-label={`Chọn từ ${card.word}`}
                        />
                        <div className="truncate">
                          <span className="text-sm font-extrabold text-main tracking-tight mr-2 font-display">
                            {card.word}
                          </span>
                          <span className="text-xs text-purple-600 dark:text-purple-400 font-mono mr-2">
                            {card.phonetic}
                          </span>
                          <span className="text-[0.625rem] uppercase font-bold px-1.5 py-0.5 rounded bg-canvas-subtle text-sub">
                            {card.pos}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakWord(card.word)}
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center text-sub hover:text-brand-text hover:bg-brand-tint transition-colors cursor-pointer"
                          title="Nghe phát âm chuẩn"
                          aria-label={`Phát âm ${card.word}`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleFlipCard(card.id)}
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center text-slate-500 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Lật thẻ xem chi tiết"
                          aria-label="Lật thẻ"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Middle row: Definition in Vietnamese */}
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {card.definitionVn}
                    </p>

                    {/* Detailed contextual drawer (shown on click flip or expanded) */}
                    {isFlipped && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs">
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
                          <p className="text-slate-800 dark:text-slate-200 italic font-serif">
                            &ldquo;{card.contextSentence}&rdquo;
                          </p>
                          {card.contextTranslation && (
                            <p className="text-[0.6875rem] text-slate-500 dark:text-slate-400 mt-1">
                              👉 {card.contextTranslation}
                            </p>
                          )}
                        </div>

                        {card.memoryTip && (
                          <p className="text-[0.6875rem] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 px-2 py-1 rounded border border-amber-200 dark:border-amber-800/40">
                            💡 <strong>Mẹo nhớ:</strong> {card.memoryTip}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. SUB-TAB CONTENT: QUIZ */}
      {subTab === "quiz" && (
        <div className="space-y-4">
          {quizSubmitted && quizScore && (
            <div
              role="status"
              aria-live="polite"
              className="p-4 rounded-xl bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950/30 dark:to-blue-950/30 border border-purple-200 dark:border-purple-800 text-center space-y-2"
            >
              <div className="inline-flex p-2 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-600 dark:text-purple-300">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white font-display">
                Kết Quả: {quizScore.correct}/{quizScore.total} Câu Đúng
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {quizScore.xp > 0 ? (
                  <>
                    Bạn đã nhận được{" "}
                    <strong className="text-amber-600 dark:text-amber-400 font-bold">+{quizScore.xp} XP</strong> thành tích học tập!
                  </>
                ) : quizScore.correct * 100 < quizScore.total * 60 ? (
                  "Hãy đạt tối thiểu 60% số câu đúng để nhận thưởng XP!"
                ) : (
                  "Bạn đã hoàn thành ôn tập thành công!"
                )}
              </p>
              <button
                type="button"
                onClick={handleRetryQuiz}
                className="mt-2 py-2 px-4 rounded-full bg-surface border border-theme hover:bg-surface-hover text-main text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" /> Làm lại bài trắc nghiệm
              </button>
            </div>
          )}

          <div className="space-y-3.5 max-h-[31.25rem] overflow-y-auto pr-1">
            {studySet.quizzes.map((quiz, qIdx) => {
              const selectedOpt = quizAnswers[quiz.id];

              return (
                <div
                  key={quiz.id}
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3"
                >
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                      {qIdx + 1}
                    </span>
                    <h5 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">
                      {quiz.question}
                    </h5>
                  </div>

                  <div className="grid grid-cols-1 gap-2 pt-1">
                    {quiz.options.map((opt, oIdx) => {
                      let btnStyle = "border-theme bg-canvas-subtle text-sub hover:bg-surface-hover";

                      if (quizSubmitted) {
                        if (oIdx === quiz.correctAnswerIndex) {
                          btnStyle = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold";
                        } else if (selectedOpt === oIdx) {
                          btnStyle = "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 line-through";
                        }
                      } else if (selectedOpt === oIdx) {
                        btnStyle = "border-brand bg-brand-tint text-brand-text font-bold";
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => handleSelectQuizAnswer(quiz.id, oIdx)}
                          className={`p-2.5 rounded-lg border text-left text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[0.6875rem] text-muted-theme">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            <span>{opt}</span>
                          </div>
                          {quizSubmitted && oIdx === quiz.correctAnswerIndex && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="pt-2 border-t border-theme text-[0.6875rem] text-sub bg-canvas-subtle p-2 rounded-lg">
                      <strong className="text-purple-600 dark:text-purple-400">Giải thích:</strong> {quiz.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!quizSubmitted && (
            <button
              type="button"
              onClick={handleSubmitQuiz}
              disabled={Object.keys(quizAnswers).length < studySet.quizzes.length}
              className={`w-full py-2.5 px-4 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                Object.keys(quizAnswers).length === studySet.quizzes.length
                  ? "bg-brand hover:bg-brand-hover text-white"
                  : "bg-canvas-subtle text-muted-theme cursor-not-allowed"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>Nộp Bài & Chấm Điểm ({Object.keys(quizAnswers).length}/{studySet.quizzes.length})</span>
            </button>
          )}
        </div>
      )}

      {/* 4. SUB-TAB CONTENT: SUMMARY */}
      {subTab === "summary" && (
        <div className="p-4 rounded-xl bg-canvas-subtle border border-theme space-y-3 text-xs leading-relaxed">
          <div className="space-y-1">
            <h6 className="font-bold text-main flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-brand-text" /> English Summary:
            </h6>
            <p className="text-sub font-serif italic bg-surface p-3 rounded-lg border border-theme">
              {studySet.summary.en}
            </p>
          </div>

          <div className="space-y-1">
            <h6 className="font-bold text-main flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-500" /> Bản Dịch Tiếng Việt:
            </h6>
            <p className="text-sub bg-surface p-3 rounded-lg border border-theme">
              {studySet.summary.vn}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
