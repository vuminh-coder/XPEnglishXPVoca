"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Sparkles,
  Volume2,
  Snail,
  Check,
} from "lucide-react";
import { useNotificationStore } from "@/stores/notificationStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { SentenceScramblePackage, GameReviewItem } from "../../types";
import { gameAudio } from "../../utils/gameAudio";
import { triggerHaptic } from "../../utils/gameFx";
import { GameResultScreen } from "../shared/GameResultScreen";
import { recordGameSession } from "../../utils/recordGameSession";
import { syncRoadmapSessionProgress } from "@/features/roadmap/utils/roadmapSessionSync";
import {
  getStageMatchedVocab,
  saveStageMatchedVocab,
} from "@/features/roadmap/utils/roadmapVocabBridge";
import { safeSpeakText } from "@/shared/utils/mobileAudio";
import {
  CompanionMascot3D,
  useMascotAnimation,
  useMascotSpeakingPulse,
} from "@/shared/components/feedback";
import {
  XP_CHARACTERS,
  buildShuffledCharacterIndices,
  CompanionCharacter,
} from "../../data/characterRoster";
import { synthesizeThemeSentences, fisherYatesShuffle } from "../../utils/themeSentenceSynthesizer";

export interface SentenceBuilderGameProps {
  pool: any[];
  onBack: () => void;
  backLabel?: string;
  fullWidth?: boolean;
  themeId?: string;
  topicLabel?: string;
  levelLabel?: string;
  unitNumber?: number;
  currentPart?: number;
  totalParts?: number;
  onNextPart?: () => void;
  subHeaderSlot?: React.ReactNode;
}

interface WordToken {
  id: number;
  word: string;
  isUsed: boolean;
}

const TOTAL_ROUNDS = 5;

export function SentenceBuilderGame({
  pool,
  onBack,
  backLabel,
  fullWidth = false,
  themeId,
  topicLabel,
  levelLabel,
  unitNumber,
  currentPart,
  totalParts,
  onNextPart,
  subHeaderSlot,
}: SentenceBuilderGameProps) {
  const { addToast } = useNotificationStore();

  const [packages, setPackages] = useState<SentenceScramblePackage[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [availableTokens, setAvailableTokens] = useState<WordToken[]>([]);
  const [placedTokens, setPlacedTokens] = useState<WordToken[]>([]);

  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [rewards, setRewards] = useState<{ xp: number; coins: number }>({ xp: 0, coins: 0 });

  // Deep review tracking
  const [reviewItems, setReviewItems] = useState<GameReviewItem[]>([]);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const startTimeRef = useRef<number>(0);

  const currentPkg = packages[currentIdx];
  const slotCount = currentPkg ? currentPkg.tokens.length : 0;
  const canSubmit =
    slotCount > 0 && placedTokens.length >= 1 && feedback === null;

  // Client-shuffled companion order so every Sentence Builder session mixes all 7 characters randomly
  const [companionOrder, setCompanionOrder] = useState<number[]>(() =>
    XP_CHARACTERS.map((_, i) => i)
  );
  useEffect(() => {
    setCompanionOrder(buildShuffledCharacterIndices());
  }, [themeId, unitNumber, currentPart]);

  // Active Character Companion for the current sentence round
  const activeCharacter: CompanionCharacter = useMemo(() => {
    const idx = companionOrder[currentIdx % companionOrder.length] ?? 0;
    return XP_CHARACTERS[idx] || XP_CHARACTERS[0];
  }, [currentIdx, companionOrder]);

  const { isSpeaking, triggerSpeaking } = useMascotSpeakingPulse();

  const mascotAction = useMascotAnimation({
    baseAction: placedTokens.length > 0 && feedback === null ? "thinking" : "idle",
    isSpeaking,
    isAnswered: feedback !== null,
    isCorrect: feedback === "correct",
    roundKey: currentIdx,
    greetOnMount: true,
  });

  const speakSentence = useCallback(
    (sentence: string) => {
      triggerSpeaking();
      safeSpeakText(sentence, {
        lang: activeCharacter.voice.accent,
        rate: activeCharacter.voice.rate,
        pitch: activeCharacter.voice.pitch,
        speakerIndex: activeCharacter.voice.speakerIndex,
        lessonId: `round_${currentIdx}_${activeCharacter.id}`,
      });
    },
    [activeCharacter, currentIdx, triggerSpeaking]
  );

  const speakSentenceSlow = useCallback(
    (sentence: string) => {
      triggerSpeaking();
      safeSpeakText(sentence, {
        lang: activeCharacter.voice.accent,
        rate: Math.max(0.6, activeCharacter.voice.rate * 0.7),
        pitch: activeCharacter.voice.pitch,
        speakerIndex: activeCharacter.voice.speakerIndex,
        lessonId: `round_${currentIdx}_${activeCharacter.id}_slow`,
      });
    },
    [activeCharacter, currentIdx, triggerSpeaking]
  );

  // Generate sentences using Theme-Aware Synthesizer
  const generateSentences = useCallback(() => {
    const bridged = getStageMatchedVocab({
      themeId,
      unitNumber,
      part: currentPart || 1,
    });
    const candidates = synthesizeThemeSentences(pool, {
      themeId,
      unitNumber,
      targetCount: TOTAL_ROUNDS,
      part: currentPart,
      totalParts,
      priorityVocabIds: bridged.priorityVocabIds,
      priorityWords: bridged.priorityWords,
    });

    const pkgs: SentenceScramblePackage[] = candidates.map((item, idx) => {
      // Tokenize cleanly while preserving internal colons/hyphens (e.g. "8:00", "check-in")
      const rawTokens = item.sentence
        .trim()
        .split(/\s+/)
        .map((t) => t.replace(/^[.?!,;:""''()—–-]+|[.?!,;:""''()—–-]+$/g, ""))
        .filter(Boolean);
      return {
        id: String(idx),
        vocabId: item.vocabId,
        originalSentence: item.sentence,
        translationVn: item.translationVn,
        tokens: rawTokens,
        distractors: item.distractors || [],
        hintWord: item.word,
      };
    });

    setPackages(pkgs);
    setCurrentIdx(0);
    setScore(0);
    setFeedback(null);
    setGameOver(false);
    setReviewItems([]);
    setRewards({ xp: 0, coins: 0 });
    startTimeRef.current = Date.now();
  }, [pool, themeId, unitNumber, currentPart, totalParts]);

  useEffect(() => {
    generateSentences();
  }, [generateSentences]);

  // Setup current round tokens
  const setupTokens = useCallback((pkg?: SentenceScramblePackage) => {
    if (!pkg) return;
    const allWords = [...pkg.tokens, ...(pkg.distractors || [])];
    const raw = allWords.map((word, id) => ({
      id,
      word,
      isUsed: false,
    }));
    // Shuffle available tokens using Fisher-Yates
    setAvailableTokens(fisherYatesShuffle(raw));
    setPlacedTokens([]);
    setFeedback(null);
  }, []);

  useEffect(() => {
    if (packages[currentIdx]) {
      setupTokens(packages[currentIdx]);
    }
  }, [currentIdx, packages, setupTokens]);

  // Click available token
  const handleSelectToken = (token: WordToken) => {
    if (feedback !== null || token.isUsed) return;
    triggerHaptic("tap");
    gameAudio.playTap();

    setAvailableTokens((prev) =>
      prev.map((t) => (t.id === token.id ? { ...t, isUsed: true } : t))
    );
    setPlacedTokens((prev) => [...prev, token]);
  };

  // Remove placed token
  const handleRemovePlacedToken = (token: WordToken, index: number) => {
    if (feedback !== null) return;
    triggerHaptic("tap");
    gameAudio.playTap();

    setPlacedTokens((prev) => prev.filter((_, i) => i !== index));
    setAvailableTokens((prev) =>
      prev.map((t) => (t.id === token.id ? { ...t, isUsed: false } : t))
    );
  };

  // Clear all placed tokens back to word bank
  const handleClearPlaced = () => {
    if (feedback !== null || placedTokens.length === 0) return;
    triggerHaptic("tap");
    gameAudio.playTap();
    setPlacedTokens([]);
    setAvailableTokens((prev) => prev.map((t) => ({ ...t, isUsed: false })));
  };

  // Check Answer
  const handleSubmit = useCallback(() => {
    const pkg = packages[currentIdx];
    if (!pkg || feedback !== null) return;

    const userSentence = placedTokens.map((t) => t.word).join(" ");
    const expectedSentence = pkg.tokens.join(" ");

    const isCorrect =
      userSentence.toLowerCase().trim() === expectedSentence.toLowerCase().trim();

    if (pkg.vocabId) {
      useVocabularyStore.getState().practiceWord(pkg.vocabId, isCorrect);
    }

    const review: GameReviewItem = {
      id: pkg.id,
      word: pkg.originalSentence,
      definitionVn: pkg.translationVn,
      isCorrect,
      userAnswer: userSentence,
      correctAnswer: pkg.originalSentence,
    };
    setReviewItems((prev) => [...prev, review]);

    if (isCorrect) {
      triggerHaptic("success");
      gameAudio.playCorrectDing();
      speakSentence(pkg.originalSentence);
      setScore((s) => s + 20);
      setFeedback("correct");
    } else {
      triggerHaptic("warning");
      gameAudio.playWrongBuzzer();
      setFeedback("wrong");
    }
  }, [currentIdx, packages, placedTokens, feedback, speakSentence]);

  // Continue to next sentence (người học tự bấm sau khi đọc đáp án)
  const handleContinue = useCallback(() => {
    if (feedback === null) return;
    if (currentIdx + 1 < packages.length) {
      setCurrentIdx((c) => c + 1);
    } else {
      setGameOver(true);
    }
  }, [feedback, currentIdx, packages.length]);

  // Keyboard navigation for desktop web (Enter, Backspace, 1-9)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is inside an input/textarea
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "Enter") {
        if (feedback !== null) {
          e.preventDefault();
          handleContinue();
        } else if (canSubmit) {
          e.preventDefault();
          handleSubmit();
        }
      } else if (e.key === "Backspace" && feedback === null && placedTokens.length > 0) {
        e.preventDefault();
        const lastIdx = placedTokens.length - 1;
        handleRemovePlacedToken(placedTokens[lastIdx], lastIdx);
      } else if (e.key >= "1" && e.key <= "9" && feedback === null) {
        const num = parseInt(e.key, 10) - 1;
        const activeUnused = availableTokens.filter((tk) => !tk.isUsed);
        if (activeUnused[num]) {
          e.preventDefault();
          handleSelectToken(activeUnused[num]);
        }
      } else if ((e.key === "a" || e.key === "A") && currentPkg) {
        speakSentence(currentPkg.originalSentence);
      } else if ((e.key === "s" || e.key === "S") && currentPkg) {
        speakSentenceSlow(currentPkg.originalSentence);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [feedback, canSubmit, handleContinue, handleSubmit, placedTokens, availableTokens, currentPkg, speakSentence, speakSentenceSlow]);

  // Game over sync
  useEffect(() => {
    if (gameOver) {
      triggerHaptic("victory");
      gameAudio.playVictoryFanfare();
      const correctCount = reviewItems.filter((i) => i.isCorrect).length;
      const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      setDurationSeconds(duration);
      setRewards({ xp: 0, coins: 0 });

      recordGameSession({
        gameType: "sentence",
        score,
        durationSeconds: duration,
        wordsCompleted: correctCount,
      }).then((res) => {
        if (!res.success) {
          setRewards({ xp: 0, coins: 0 });
          addToast({
            type: "warning",
            title: "Chưa ghi nhận được phần thưởng",
            message: res.message || "Máy chủ tạm bận hoặc đang trong thời gian chờ giữa các ván.",
          });
          return;
        }
        setRewards({ xp: res.xpGained, coins: res.coinsGained });
        if (res.xpGained > 0 || res.coinsGained > 0) {
          addToast({
            type: "info",
            title: `+${res.xpGained} XP & +${res.coinsGained} Vàng!`,
            message: `Hoàn tất Sentence Builder: Ghép đúng ${correctCount}/${packages.length} câu!`,
          });
        } else if (res.message) {
          addToast({
            type: "info",
            title: "Hoàn thành lượt luyện tập",
            message: res.message,
          });
        }
      });

      // Merge any sentence-level vocab mistakes into the Roadmap Vocab Bridge for Stage 6 Checkpoint
      const sentenceMistakeVocabIds = packages
        .filter((pkg, idx) => reviewItems[idx] && !reviewItems[idx].isCorrect && pkg.vocabId)
        .map((pkg) => pkg.vocabId as string);
      const sentencePracticedVocabIds = packages
        .map((pkg) => pkg.vocabId || "")
        .filter(Boolean);
      const sentencePracticedWords = packages
        .map((pkg) => pkg.hintWord || "")
        .filter(Boolean);

      if (sentencePracticedVocabIds.length > 0 || sentenceMistakeVocabIds.length > 0) {
        saveStageMatchedVocab({
          themeId,
          unitNumber,
          part: currentPart || 1,
          matchedIds: sentencePracticedVocabIds,
          matchedWords: sentencePracticedWords,
          mistakeIds: sentenceMistakeVocabIds,
          mergeExistingMistakes: true,
        });
      }

      // Automatically synchronize session progress with the Roadmap S-Curve pathway when linked to a Unit
      if (unitNumber) {
        syncRoadmapSessionProgress({
          themeId,
          unitNumber,
          skillType: "SENTENCE",
          completedPart: currentPart || 1,
          totalParts: totalParts || 2,
        });
      }
    }
  }, [gameOver, score, addToast, reviewItems, packages, themeId, unitNumber, currentPart, totalParts]);

  if (gameOver) {
    const correctCount = reviewItems.filter((i) => i.isCorrect).length;
    const accuracy = packages.length > 0 ? Math.round((correctCount / packages.length) * 100) : 100;

    return (
      <GameResultScreen
        gameType="sentence"
        character={activeCharacter}
        title={
          totalParts && totalParts > 1
            ? `Ghép Câu: Hoàn Thành Phần ${currentPart || 1}!`
            : "Sentence Builder Hoàn Thành!"
        }
        subtitle={
          currentPart && totalParts && currentPart < totalParts
            ? `Bạn đã hoàn tất Phần ${currentPart}. Hãy tiếp tục thử thách Phần ${currentPart + 1} nhé!`
            : `Bạn đã sắp xếp chính xác ${correctCount}/${packages.length} câu tiếng Anh chuẩn cấu trúc và ngữ pháp.`
        }
        score={score}
        xpEarned={rewards.xp}
        coinsEarned={rewards.coins}
        accuracy={accuracy}
        durationSeconds={durationSeconds || 1}
        maxCombo={correctCount}
        reviewItems={reviewItems}
        backLabel={
          currentPart && totalParts && currentPart < totalParts && onNextPart
            ? `Sang Phần ${currentPart + 1}`
            : backLabel
        }
        onBack={
          currentPart && totalParts && currentPart < totalParts && onNextPart
            ? onNextPart
            : onBack
        }
        onRestart={generateSentences}
      />
    );
  }

  const progressPct = packages.length
    ? ((currentIdx + (feedback ? 1 : 0)) / packages.length) * 100
    : 0;

  // Vị trí các từ đặt sai (để tô riêng khi chấm sai)
  const wrongPositions = new Set<number>();
  if (feedback === "wrong" && currentPkg) {
    placedTokens.forEach((tk, i) => {
      if (tk.word.toLowerCase() !== (currentPkg.tokens[i] || "").toLowerCase()) {
        wrongPositions.add(i);
      }
    });
  }

  // ── Flat 2D Messenger-pill tokens (Crisp 1px border, zero 3D bottom ledge) ──
  const chipBase =
    "h-10 sm:h-11 px-4 rounded-full border text-sm sm:text-base font-bold font-sans leading-snug transition-all duration-150 select-none flex items-center justify-center";
  const chipIdle =
    "border-slate-200/90 dark:border-slate-700/80 bg-surface-input hover:bg-surface text-main cursor-pointer hover:border-slate-300 dark:hover:border-slate-600 active:scale-[0.98]";
  const chipPlacedTone =
    feedback === "correct"
      ? "border-emerald-500/80 bg-emerald-50/90 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-600"
      : feedback === "wrong"
      ? "border-rose-400 bg-rose-50/90 text-rose-700 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-600"
      : chipIdle;

  const ROW_PITCH = 52;
  const ruledStyle: React.CSSProperties = {
    minHeight: ROW_PITCH * 2,
    backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${ROW_PITCH - 1}px, rgba(148,163,184,0.28) ${ROW_PITCH - 1}px, rgba(148,163,184,0.28) ${ROW_PITCH}px)`,
  };

  const footerTone =
    feedback === "correct"
      ? "bg-emerald-50/95 dark:bg-[#133818] border-emerald-200/80 dark:border-[#1e5a27]"
      : feedback === "wrong"
      ? "bg-rose-50/95 dark:bg-[#3d1417] border-rose-200/80 dark:border-[#631e24]"
      : "bg-transparent border-theme/60";

  return (
    <div className="select-none w-full flex-1 flex flex-col min-h-0">
      {/* 1. Minimalist Focus Top Studio Header */}
      <div
        className={
          fullWidth
            ? "w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 pt-2.5 sm:pt-3.5 pb-1 shrink-0 space-y-2"
            : "w-full pb-2 shrink-0 space-y-2"
        }
      >
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={onBack}
            title="Thoát bài"
            aria-label="Thoát bài"
            className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover cursor-pointer transition-colors active:scale-90"
          >
            <X className="w-6 h-6 stroke-[2.6]" />
          </button>

          <div className="relative flex-1 h-3.5 sm:h-4 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(progressPct, 6)}%` }}
              transition={{ type: "spring", stiffness: 80, damping: 15 }}
            >
              <div className="absolute inset-x-2 top-[3px] h-[3px] rounded-full bg-white/40" />
            </motion.div>
          </div>

          {/* Unboxed Context Metadata & Progress Counter */}
          <div className="shrink-0 flex items-center gap-2 sm:gap-2.5">
            {topicLabel && (
              <div
                data-testid="sentencebuilder-topic-badge"
                title={`${levelLabel ? `${levelLabel} · ` : ""}${topicLabel}`}
                className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-sub max-w-[13.125rem] shrink-0"
              >
                {levelLabel && (
                  <span className="font-sans font-extrabold text-brand-text shrink-0">
                    {levelLabel}
                  </span>
                )}
                {levelLabel && <span className="text-muted-theme/50">·</span>}
                <span className="truncate">{topicLabel}</span>
              </div>
            )}

            {score > 0 && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="hidden sm:flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-black text-xs tabular-nums"
              >
                <Sparkles className="w-3.5 h-3.5 fill-current" />
                <span>+{score} XP</span>
              </motion.div>
            )}

            {currentPart && totalParts && totalParts > 1 && (
              <span className="text-brand-text font-bold text-xs tabular-nums shrink-0">
                Phần {currentPart}/{totalParts}
              </span>
            )}

            <div className="flex items-center gap-0.5 text-sub font-extrabold font-sans text-xs sm:text-sm tabular-nums px-1">
              <span className="text-brand-text">{currentIdx + 1}</span>
              <span className="text-muted-theme/60 font-medium">/</span>
              <span>{packages.length || TOTAL_ROUNDS}</span>
            </div>
          </div>
        </div>
        {subHeaderSlot}
      </div>

      {/* 2. BALANCED CENTER ARENA VIEWPORT */}
      <div
        className={
          fullWidth
            ? "flex-1 w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 flex flex-col justify-start pt-4 pb-3 sm:justify-center sm:py-4 min-h-0 overflow-y-auto"
            : "w-full flex flex-col justify-center min-h-0 py-2"
        }
      >
        <AnimatePresence mode="wait">
          {currentPkg && (
            <motion.div
              key={`sentence-${currentIdx}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="w-full flex flex-col justify-center gap-5 sm:gap-6 sm:my-auto"
            >
              {/* Unboxed Companion Prompt Row (No speech bubble box, no tail, no dashed underlines) */}
              <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0 w-full">
                <CompanionMascot3D
                  characterId={activeCharacter.id}
                  name={activeCharacter.name}
                  action={mascotAction}
                  size="sm"
                />

                <div className="flex-1 min-w-0 flex items-center gap-2.5 sm:gap-3.5 px-0.5 py-1">
                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakSentence(currentPkg.originalSentence)}
                      title={`Nghe giọng ${activeCharacter.name} - Tốc độ chuẩn (Phím A)`}
                      aria-label={`Nghe giọng ${activeCharacter.name} tốc độ chuẩn`}
                      className="p-2 rounded-full text-sky-500 hover:text-sky-600 hover:bg-sky-50/80 dark:text-sky-400 dark:hover:text-sky-300 dark:hover:bg-sky-950/40 transition-all active:scale-90 cursor-pointer focus:outline-none"
                    >
                      <Volume2 className="w-7 h-7 sm:w-8 sm:h-8 fill-sky-500/15 stroke-[2.2]" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speakSentenceSlow(currentPkg.originalSentence)}
                      title="Nghe phát âm chậm rãi (Phím S)"
                      aria-label="Nghe phát âm chậm rãi"
                      className="p-2 rounded-full text-sky-500 hover:text-sky-600 hover:bg-sky-50/80 dark:text-sky-400 dark:hover:text-sky-300 dark:hover:bg-sky-950/40 transition-all active:scale-90 cursor-pointer focus:outline-none"
                    >
                      <Snail className="w-7 h-7 sm:w-8 sm:h-8 fill-sky-500/15 stroke-[2.2]" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="h-7 sm:h-8 w-px bg-slate-200/80 dark:bg-slate-800 shrink-0" />

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h2 className="text-xs sm:text-sm font-semibold text-sub leading-snug">
                      Dịch câu này sang tiếng Anh:
                    </h2>
                    <p className="text-lg sm:text-xl lg:text-[1.375rem] font-bold font-sans text-main leading-snug break-words">
                      {currentPkg.translationVn}
                    </p>
                  </div>
                </div>
              </div>

              {/* Ruled Answer Lines Zone */}
              <motion.div
                animate={feedback === "wrong" ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
                transition={{ duration: 0.35 }}
                style={ruledStyle}
                className="flex flex-wrap content-start gap-x-2 gap-y-2.5 pt-1.5 pb-2 shrink-0"
              >
                {placedTokens.map((token, i) => (
                  <motion.button
                    key={`placed-${token.id}-${i}`}
                    type="button"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={() => handleRemovePlacedToken(token, i)}
                    className={`${chipBase} ${
                      wrongPositions.has(i)
                        ? "border-rose-500 bg-rose-50/90 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700 underline decoration-wavy decoration-rose-400 underline-offset-4"
                        : chipPlacedTone
                    }`}
                  >
                    {token.word}
                  </motion.button>
                ))}
              </motion.div>

              {/* Word Bank (Flat 2D 1px-border word chips) */}
              <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 px-1 py-1 shrink-0">
                {availableTokens.map((token) => (
                  <motion.button
                    key={`avail-${token.id}`}
                    type="button"
                    whileTap={{ scale: token.isUsed ? 1 : 0.97 }}
                    onClick={() => handleSelectToken(token)}
                    disabled={token.isUsed || feedback !== null}
                    className={`${chipBase} ${
                      token.isUsed
                        ? "border-dashed border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/40 text-transparent cursor-default"
                        : `${chipIdle} disabled:cursor-default`
                    }`}
                  >
                    {token.word}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. FULL-BLEED STICKY BOTTOM ACTION & FEEDBACK BAR */}
      {currentPkg && (
        <div
          data-testid="sentencebuilder-bottom-bar"
          className={`sticky bottom-0 z-20 w-full border-t transition-colors shrink-0 ${footerTone}`}
        >
          <div
            className={
              fullWidth
                ? "w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 pt-2 pb-2 sm:pt-3 sm:pb-3"
                : "w-full pt-3 pb-1"
            }
          >
            {feedback === null ? (
              <div className="flex items-center justify-between gap-3">
                {placedTokens.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleClearPlaced}
                    className="h-9 px-3.5 rounded-full text-xs sm:text-[0.8125rem] font-semibold text-sub hover:text-main hover:bg-surface-input cursor-pointer active:scale-95 transition-all shrink-0"
                  >
                    <span>Xóa hết</span>
                  </button>
                ) : (
                  <span className="hidden sm:inline text-xs font-medium text-muted-theme">
                    Chạm từ hoặc nhấn phím 1–9
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className={`flex-1 sm:max-w-xs h-10 sm:h-11 px-6 rounded-full text-sm font-bold font-sans flex items-center justify-center gap-2 transition-all ml-auto ${
                    canSubmit
                      ? "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] cursor-pointer active:scale-[0.98]"
                      : "bg-surface-input border border-theme text-muted-theme cursor-not-allowed"
                  }`}
                >
                  <span>Kiểm tra</span>
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                role="status"
                aria-live="polite"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4"
              >
                <div className="flex-1 min-w-0 flex items-center gap-3 w-full">
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full flex items-center justify-center text-white ${
                      feedback === "correct"
                        ? "bg-[#00b533] dark:bg-[#22c55e]"
                        : "bg-[#ff4b4b] dark:bg-[#f43f5e]"
                    }`}
                  >
                    {feedback === "correct" ? (
                      <Check className="w-5.5 h-5.5 sm:w-6 sm:h-6 stroke-[3.5]" />
                    ) : (
                      <X className="w-5.5 h-5.5 sm:w-6 sm:h-6 stroke-[3.5]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div
                      className={`flex items-center gap-2 leading-tight text-base sm:text-lg font-extrabold font-sans ${
                        feedback === "correct"
                          ? "text-[#15803d] dark:text-[#86efac]"
                          : "text-[#be123c] dark:text-[#fda4af]"
                      }`}
                    >
                      <span>{feedback === "correct" ? "Chính xác!" : "Đáp án đúng:"}</span>
                      {feedback === "correct" && (
                        <span className="px-2 py-0.5 rounded-full bg-[#fcd34d] text-[#78350f] text-[0.6875rem] font-black">
                          +20 XP
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs sm:text-sm font-semibold leading-snug pt-0.5 line-clamp-2 ${
                        feedback === "correct"
                          ? "text-[#166534] dark:text-[#bbf7d0]"
                          : "text-[#be123c] dark:text-[#fecdd3]"
                      }`}
                    >
                      {currentPkg.originalSentence}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakSentence(currentPkg.originalSentence)}
                    title="Nghe cả câu"
                    aria-label="Nghe cả câu"
                    className={`p-2 transition-transform cursor-pointer hover:scale-110 active:scale-95 shrink-0 ${
                      feedback === "correct"
                        ? "text-[#15803d] dark:text-[#86efac]"
                        : "text-[#be123c] dark:text-[#fda4af]"
                    }`}
                  >
                    <Volume2 className="w-6 h-6 stroke-[2.3]" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleContinue}
                  autoFocus
                  className={`w-full sm:w-auto h-10 sm:h-11 min-w-[7.5rem] sm:min-w-[8.75rem] px-5 sm:px-7 rounded-full text-white text-sm font-bold font-sans flex items-center justify-center cursor-pointer transition-all active:scale-[0.98] shrink-0 ${
                    feedback === "correct"
                      ? "bg-[#00b533] hover:bg-[#009e2c]"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  <span>{currentIdx + 1 < packages.length ? "Tiếp tục" : "Xem kết quả"}</span>
                </button>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
