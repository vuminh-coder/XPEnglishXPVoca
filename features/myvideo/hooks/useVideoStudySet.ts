"use client";

import { useState, useCallback, useEffect } from "react";
import { YouTubeVideoItem } from "@/stores/videoStore";
import {
  fetchOrGenerateVideoStudySet,
  batchSaveFlashcardsToNotebook,
  BatchSaveResult,
} from "../services/videoAiStudySetService";
import { GeneratedFlashcard, GeneratedQuiz, VideoStudySetResponse } from "@/shared/types";
import { speakLessonText } from "@/shared/utils/ttsEngine";
import { useVideoStore } from "@/stores/videoStore";

export interface UseVideoStudySetProps {
  activeVideo: YouTubeVideoItem | null;
  user: { id?: string } | null;
  awardXp: (
    amount: number,
    skill?: "vocab" | "grammar" | "listening" | "speaking" | "reading" | "writing" | "dictation" | "shadowing"
  ) => void;
  addToast: (toast: { type: "info" | "success" | "warning" | "error"; title: string; message: string }) => void;
}

export function useVideoStudySet({
  activeVideo,
  user,
  awardXp,
  addToast,
}: UseVideoStudySetProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [studySet, setStudySet] = useState<VideoStudySetResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Sub-tabs: 'flashcards' | 'quiz' | 'summary'
  const [subTab, setSubTab] = useState<"flashcards" | "quiz" | "summary">("flashcards");

  // Flashcards state
  const [selectedCardIds, setSelectedCardIds] = useState<Set<string>>(new Set());
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [isSavedAll, setIsSavedAll] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number; xp: number } | null>(null);

  // Restore cached DB study set when switching videos, otherwise reset
  useEffect(() => {
    const persisted = activeVideo?.studySet || null;
    setStudySet(persisted);
    setError(null);
    setSelectedCardIds(persisted ? new Set(persisted.flashcards.map((c) => c.id)) : new Set());
    setFlippedCards({});
    setIsSavedAll(false);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  }, [activeVideo?.id, activeVideo?.studySet]);

  // Generate or Load Study Set
  const handleGenerateStudySet = useCallback(async () => {
    if (!activeVideo) return;
    if (!activeVideo.subtitles || activeVideo.subtitles.length === 0) {
      addToast({
        type: "warning",
        title: "Chưa có phụ đề",
        message: "Video này chưa có dữ liệu phụ đề để AI phân tích. Hãy dán phụ đề SRT hoặc trích xuất trước!",
      });
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchOrGenerateVideoStudySet(activeVideo);
      setStudySet(data);
      useVideoStore.getState().updateVideoStudySet(activeVideo.id, data);
      // Select all cards by default
      const allIds = new Set(data.flashcards.map((c) => c.id));
      setSelectedCardIds(allIds);
      setIsSavedAll(false);
      addToast({
        type: "success",
        title: "Đã tạo bộ bài học AI thành công!",
        message: `Đã trích xuất ${data.flashcards.length} thẻ từ vựng và ${data.quizzes.length} câu trắc nghiệm từ video.`,
      });
    } catch (err: any) {
      const msg = err?.message || "Không thể sinh bộ thẻ từ video này.";
      setError(msg);
      addToast({
        type: "error",
        title: "Tạo bộ thẻ thất bại",
        message: msg,
      });
    } finally {
      setIsLoading(false);
    }
  }, [activeVideo, addToast]);

  // Toggle card selection for saving
  const toggleCardSelection = useCallback((id: string) => {
    setSelectedCardIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  // Select all or deselect all
  const toggleSelectAll = useCallback(() => {
    if (!studySet) return;
    if (selectedCardIds.size === studySet.flashcards.length) {
      setSelectedCardIds(new Set());
    } else {
      setSelectedCardIds(new Set(studySet.flashcards.map((c) => c.id)));
    }
  }, [studySet, selectedCardIds.size]);

  // Flip card
  const toggleFlipCard = useCallback((id: string) => {
    setFlippedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  // Speak word TTS
  const speakWord = useCallback((word: string) => {
    speakLessonText(word, { lessonId: "video_flashcard", rate: 1.0 });
  }, []);

  // Save selected flashcards to notebook & spaced repetition
  const handleBatchSave = useCallback(() => {
    if (!studySet || selectedCardIds.size === 0) return;
    const cardsToSave = studySet.flashcards.filter((c) => selectedCardIds.has(c.id));
    const result: BatchSaveResult = batchSaveFlashcardsToNotebook(
      cardsToSave,
      user?.id || "local_user",
      awardXp
    );

    setIsSavedAll(true);
    addToast({
      type: "success",
      title: `Đã lưu ${result.savedCount} từ mới vào Sổ Từ!`,
      message: result.skippedCount > 0
        ? `Đã nạp ${result.savedCount} từ mới (${result.skippedCount} từ đã có trước đó) vào hệ thống ôn tập Spaced Repetition.`
        : `Tất cả ${result.savedCount} từ vựng từ video đã được đồng bộ vào sổ từ của bạn!`,
    });
  }, [studySet, selectedCardIds, user?.id, awardXp, addToast]);

  // Quiz answer selection
  const handleSelectQuizAnswer = useCallback((quizId: string, optionIndex: number) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({
      ...prev,
      [quizId]: optionIndex,
    }));
  }, [quizSubmitted]);

  // Submit Quiz with anti-XP-farming guard per user + video
  const handleSubmitQuiz = useCallback(() => {
    if (!studySet || studySet.quizzes.length === 0) return;

    let correctCount = 0;
    for (const quiz of studySet.quizzes) {
      if (quizAnswers[quiz.id] === quiz.correctAnswerIndex) {
        correctCount++;
      }
    }

    const accuracyPct = Math.round((correctCount / studySet.quizzes.length) * 100);
    const isPassedQuiz = correctCount > 0 && accuracyPct >= 60;
    const userId = user?.id || "local_user";
    const rewardKey = `xp_voca_video_quiz_done_${userId}`;
    let alreadyRewarded = false;
    const videoKey = activeVideo?.id || studySet.sourceVideoId || "unknown";
    if (typeof window !== "undefined") {
      try {
        const doneList = JSON.parse(localStorage.getItem(rewardKey) || "[]");
        alreadyRewarded = Array.isArray(doneList) && doneList.includes(videoKey);
        if (!alreadyRewarded && isPassedQuiz) {
          localStorage.setItem(rewardKey, JSON.stringify([...(Array.isArray(doneList) ? doneList : []), videoKey]));
        }
      } catch {}
    }

    const rawXp = isPassedQuiz
      ? correctCount * 5 + (correctCount === studySet.quizzes.length ? 10 : 0)
      : 0;
    const xpEarned = alreadyRewarded ? 0 : rawXp;
    if (xpEarned > 0) {
      awardXp(xpEarned, "vocab");
    }

    setQuizSubmitted(true);
    setQuizScore({
      correct: correctCount,
      total: studySet.quizzes.length,
      xp: xpEarned,
    });

    addToast({
      type: correctCount === studySet.quizzes.length ? "success" : "info",
      title:
        xpEarned > 0
          ? `Hoàn thành Quiz Video! (+${xpEarned} XP)`
          : "Hoàn thành luyện tập Quiz Video!",
      message:
        alreadyRewarded
          ? `Bạn đúng ${correctCount}/${studySet.quizzes.length} câu (Đã nhận XP bài quiz video này trước đó).`
          : `Bạn đã trả lời đúng ${correctCount}/${studySet.quizzes.length} câu hỏi comprehension.`,
    });
  }, [studySet, quizAnswers, user?.id, activeVideo?.id, awardXp, addToast]);

  // Retry Quiz
  const handleRetryQuiz = useCallback(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  }, []);

  return {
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
  };
}
