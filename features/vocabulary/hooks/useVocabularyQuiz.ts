"use client";

import { useState, useMemo, useCallback } from "react";
import { useUserStore } from "@/stores/userStore";
import { useDailyChallengeStore } from "@/stores/dailyChallengeStore";
import { useVocabularyCatalogStore } from "@/stores/vocabularyCatalogStore";

export interface UseVocabularyQuizProps {
  themeId?: string;
  vocabs: any[];
  practiceWord: (id: string, isCorrect: boolean) => void;
  awardXp: (amount: number) => void;
  showToastMsg: (title: string, body: string) => void;
}

export function useVocabularyQuiz({
  themeId,
  vocabs,
  practiceWord,
  awardXp,
  showToastMsg,
}: UseVocabularyQuizProps) {
  // Synchronous Frame 0 probe from in-memory session store
  const session = themeId
    ? useVocabularyCatalogStore.getState().themeQuizSessions[themeId]
    : undefined;

  const [quizIndex, setQuizIndexState] = useState(() => session?.quizIndex ?? 0);
  const [quizScore, setQuizScoreState] = useState(() => session?.quizScore ?? 0);
  const [selectedAnswer, setSelectedAnswerState] = useState<number | null>(
    () => session?.selectedAnswer ?? null
  );
  const [isQuizSubmitted, setIsQuizSubmittedState] = useState(
    () => session?.isQuizSubmitted ?? false
  );
  const [quizFinished, setQuizFinishedState] = useState(
    () => session?.quizFinished ?? false
  );
  const [answeredByIndex, setAnsweredByIndex] = useState<Record<number, number>>({});

  const currentQuizItem = vocabs[quizIndex] || null;
  const quizOptions = useMemo(() => {
    if (!currentQuizItem || vocabs.length < 2) return [];

    let seed = (quizIndex + 1) * 41;
    const correctDef = currentQuizItem.definitionVn;
    const distractors = vocabs
      .filter((v) => v.id !== currentQuizItem.id)
      .map((v) => v.definitionVn)
      .sort(() => {
        const valA = Math.sin(seed++) * 10000;
        const valB = Math.sin(seed++) * 10000;
        return (valA - Math.floor(valA)) - (valB - Math.floor(valB));
      })
      .slice(0, 3);

    return [correctDef, ...distractors].sort(() => {
      const valA = Math.sin(seed++) * 10000;
      const valB = Math.sin(seed++) * 10000;
      return (valA - Math.floor(valA)) - (valB - Math.floor(valB));
    });
  }, [currentQuizItem, vocabs, quizIndex]);

  const handleAnswerQuiz = useCallback(
    (optIndex: number) => {
      if (isQuizSubmitted || !currentQuizItem || answeredByIndex[quizIndex] !== undefined) {
        return;
      }
      setSelectedAnswerState(optIndex);
      setIsQuizSubmittedState(true);
      setAnsweredByIndex((prev) => ({ ...prev, [quizIndex]: optIndex }));

      const isCorrect = quizOptions[optIndex] === currentQuizItem.definitionVn;
      const nextScore = isCorrect ? quizScore + 1 : quizScore;
      if (isCorrect) {
        setQuizScoreState(nextScore);
        practiceWord(currentQuizItem.id, true);
        useDailyChallengeStore.getState().incrementProgress("review_cards", 1);
        useDailyChallengeStore.getState().incrementProgress("learn_words", 1);
      }

      if (themeId) {
        useVocabularyCatalogStore.getState().setThemeQuizSession(themeId, {
          selectedAnswer: optIndex,
          isQuizSubmitted: true,
          quizScore: nextScore,
        });
      }
    },
    [isQuizSubmitted, currentQuizItem, answeredByIndex, quizIndex, quizOptions, quizScore, practiceWord, themeId]
  );

  const handlePrevQuizQuestion = useCallback(() => {
    const nextIdx = quizIndex > 0 ? quizIndex - 1 : vocabs.length - 1;
    const prevPicked = answeredByIndex[nextIdx];
    const alreadySubmitted = prevPicked !== undefined;
    setQuizIndexState(nextIdx);
    setSelectedAnswerState(alreadySubmitted ? prevPicked : null);
    setIsQuizSubmittedState(alreadySubmitted);
    if (themeId) {
      useVocabularyCatalogStore.getState().setThemeQuizSession(themeId, {
        quizIndex: nextIdx,
        selectedAnswer: alreadySubmitted ? prevPicked : null,
        isQuizSubmitted: alreadySubmitted,
      });
    }
  }, [vocabs.length, quizIndex, answeredByIndex, themeId]);

  const handleNextQuizQuestion = useCallback(() => {
    if (quizIndex < vocabs.length - 1) {
      const nextIdx = quizIndex + 1;
      const nextPicked = answeredByIndex[nextIdx];
      const alreadySubmitted = nextPicked !== undefined;
      setQuizIndexState(nextIdx);
      setSelectedAnswerState(alreadySubmitted ? nextPicked : null);
      setIsQuizSubmittedState(alreadySubmitted);
      if (themeId) {
        useVocabularyCatalogStore.getState().setThemeQuizSession(themeId, {
          quizIndex: nextIdx,
          selectedAnswer: alreadySubmitted ? nextPicked : null,
          isQuizSubmitted: alreadySubmitted,
        });
      }
    } else if (!quizFinished) {
      setQuizFinishedState(true);
      if (themeId) {
        useVocabularyCatalogStore.getState().setThemeQuizSession(themeId, {
          quizFinished: true,
        });
      }
      const bonusXp = quizScore > 0 ? Math.min(40, quizScore * 2 + 10) : 5;
      awardXp(bonusXp);
      const isAuth = Boolean(useUserStore.getState().user?.id && useUserStore.getState().user?.id !== "local_user");
      if (isAuth) {
        useUserStore.getState().syncStreak(true);
      }
      useDailyChallengeStore.getState().incrementProgress("review_cards", 1);
      useDailyChallengeStore.getState().incrementProgress("learn_words", 1);
      showToastMsg("Hoàn thành bài kiểm tra", `Bạn đạt ${quizScore}/${vocabs.length} câu (+${bonusXp} XP).`);
    }
  }, [quizIndex, vocabs.length, answeredByIndex, quizFinished, quizScore, awardXp, showToastMsg, themeId]);

  const handleResetQuiz = useCallback(() => {
    setQuizIndexState(0);
    setQuizScoreState(0);
    setSelectedAnswerState(null);
    setIsQuizSubmittedState(false);
    setQuizFinishedState(false);
    setAnsweredByIndex({});
    if (themeId) {
      useVocabularyCatalogStore.getState().resetThemeQuizSession(themeId);
    }
  }, [themeId]);

  return {
    quizIndex,
    quizScore,
    selectedAnswer,
    isQuizSubmitted,
    quizFinished,
    answeredByIndex,
    currentQuizItem,
    quizOptions,
    handleAnswerQuiz,
    handlePrevQuizQuestion,
    handleNextQuizQuestion,
    handleResetQuiz,
  };
}
