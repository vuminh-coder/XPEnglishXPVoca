"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Timer,
  Zap,
  Flame,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Badge } from "@/shared/components/ui/Badge";
import { useNotificationStore } from "@/stores/notificationStore";
import { SpeedBlitzQuestion, GameReviewItem } from "../../types";
import { gameAudio } from "../../utils/gameAudio";
import { triggerHaptic } from "../../utils/gameFx";
import { GameResultScreen } from "../shared/GameResultScreen";
import { recordGameSession } from "../../utils/recordGameSession";
import { safeSpeakText } from "@/shared/utils/mobileAudio";

export interface SpeedBlitzGameProps {
  pool: any[];
  onBack: () => void;
}

const TOTAL_TIME = 60;

export function SpeedBlitzGame({ pool, onBack }: SpeedBlitzGameProps) {
  const { addToast } = useNotificationStore();

  const [questions, setQuestions] = useState<SpeedBlitzQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [gameOver, setGameOver] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [rewards, setRewards] = useState<{ xp: number; coins: number }>({ xp: 0, coins: 0 });
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  // Review tracking
  const [reviewItems, setReviewItems] = useState<GameReviewItem[]>([]);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    setIsMuted(gameAudio.isMuted());
  }, []);

  const toggleAudio = () => {
    const next = gameAudio.toggleMute();
    setIsMuted(next);
  };

  const speakWord = (word: string) => {
    safeSpeakText(word, { lang: "en-US", rate: 0.95 });
  };

  // Generate question pool
  const generateQuestions = useCallback(() => {
    if (!pool || pool.length < 4) return;

    const validWords = pool.filter(
      (w) => w.word && w.definitionVn && /^[a-zA-Z\s-]+$/.test(w.word.trim())
    );

    const shuffled = [...validWords].sort(() => 0.5 - Math.random());
    const generated: SpeedBlitzQuestion[] = [];

    shuffled.forEach((target, i) => {
      // Pick 3 distractors
      const distractors = validWords
        .filter((w) => w.word !== target.word && w.definitionVn !== target.definitionVn)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map((w) => w.definitionVn);

      if (distractors.length >= 3) {
        const options = [...distractors, target.definitionVn].sort(
          () => 0.5 - Math.random()
        );

        generated.push({
          id: String(target.id || target.word || i),
          word: target.word.trim(),
          phonetic: target.phonetic || target.ipa,
          pos: target.pos,
          correctDef: target.definitionVn,
          options,
          example: target.examples?.[0],
        });
      }
    });

    setQuestions(generated);
    setCurrentIdx(0);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setTimeLeft(TOTAL_TIME);
    setGameOver(false);
    setSelectedOption(null);
    setFeedback(null);
    setReviewItems([]);
    setRewards({ xp: 0, coins: 0 });
    startTimeRef.current = Date.now();
  }, [pool]);

  useEffect(() => {
    generateQuestions();
  }, [generateQuestions]);

  // Handle countdown
  useEffect(() => {
    if (gameOver || questions.length === 0) return;

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 6 && t > 1) {
          gameAudio.playTimerUrgent();
        }
        if (t <= 1) {
          setGameOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameOver, questions]);

  // Handle selecting an option
  const handleSelectOption = (opt: string) => {
    if (feedback !== null || gameOver) return;
    const currentQ = questions[currentIdx];
    if (!currentQ) return;
    triggerHaptic("tap");

    setSelectedOption(opt);
    const isCorrect = opt === currentQ.correctDef;

    // Record review item
    const review: GameReviewItem = {
      id: currentQ.id,
      word: currentQ.word,
      phonetic: currentQ.phonetic,
      pos: currentQ.pos,
      definitionVn: currentQ.correctDef,
      example: currentQ.example,
      isCorrect,
      userAnswer: opt,
      correctAnswer: currentQ.correctDef,
    };
    setReviewItems((prev) => [...prev, review]);

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));

      const comboMultiplier = nextCombo >= 4 ? 3 : nextCombo >= 2 ? 2 : 1;
      const points = 10 * comboMultiplier;
      setScore((s) => s + points);

      triggerHaptic("success");
      gameAudio.playComboStreak(nextCombo);
      speakWord(currentQ.word);
      setFeedback("correct");
    } else {
      triggerHaptic("warning");
      gameAudio.playWrongBuzzer();
      setCombo(0);
      setFeedback("wrong");
    }

    setTimeout(() => {
      setSelectedOption(null);
      setFeedback(null);
      if (currentIdx + 1 < questions.length) {
        setCurrentIdx((c) => c + 1);
      } else {
        setGameOver(true);
      }
    }, 450);
  };

  // Keyboard shortcut listener (Keys 1, 2, 3, 4)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (feedback !== null || gameOver) return;
      const currentQ = questions[currentIdx];
      if (!currentQ) return;

      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 4) {
        const option = currentQ.options[num - 1];
        if (option) {
          handleSelectOption(option);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [questions, currentIdx, feedback, gameOver]);

  // Handle Game Over sync
  useEffect(() => {
    if (gameOver) {
      triggerHaptic("victory");
      gameAudio.playVictoryFanfare();
      const correctCount = reviewItems.filter((i) => i.isCorrect).length;
      const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      setDurationSeconds(duration);

      recordGameSession({
        gameType: "blitz",
        score,
        durationSeconds: duration,
        wordsCompleted: correctCount,
      }).then((res) => {
        if (res.success && (res.xpGained > 0 || res.coinsGained > 0)) {
          setRewards({ xp: res.xpGained, coins: res.coinsGained });
          addToast({
            type: "info",
            title: `+${res.xpGained} XP & +${res.coinsGained} Vàng!`,
            message: `Hoàn tất Speed Blitz: ${correctCount} từ đúng, ${score} điểm!`,
          });
        }
      });
    }
  }, [gameOver, score, addToast, reviewItems]);

  if (gameOver) {
    const correctCount = reviewItems.filter((i) => i.isCorrect).length;
    const totalAnswered = reviewItems.length;
    const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

    return (
      <GameResultScreen
        gameType="blitz"
        title="Speed Blitz Kết Thúc!"
        subtitle={`Bạn đã phản xạ ${totalAnswered} từ vựng với ${correctCount} câu trả lời chính xác trong 60 giây.`}
        score={score}
        xpEarned={rewards.xp}
        coinsEarned={rewards.coins}
        accuracy={accuracy}
        durationSeconds={durationSeconds || 1}
        maxCombo={maxCombo}
        reviewItems={reviewItems}
        onBack={onBack}
        onRestart={generateQuestions}
      />
    );
  }

  const currentQ = questions[currentIdx];

  return (
    <div className="space-y-4 sm:space-y-5 select-none w-full max-w-4xl">
      {/* 1. Header Controls Bar */}
      <div className="flex items-center justify-between">
        

        <div className="flex items-center gap-2">
          {/* Mute button */}
          <button
            type="button"
            onClick={toggleAudio}
            title={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
            className="p-2.5 rounded-xl min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center bg-surface-hover hover:bg-canvas-subtle border border-theme text-sub transition-all cursor-pointer active:scale-90"
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-crimson-text" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-brand-text" />
            )}
          </button>

          <Badge variant="primary" size="sm">
            <Zap className="w-3 h-3 mr-1 text-amber-accent stroke-[2.5]" />
            {score} điểm
          </Badge>

          {combo >= 2 && (
            <Badge variant="warning" size="sm">
              <Flame className="w-3 h-3 mr-0.5 text-amber-accent fill-[var(--color-warning)]" />
              x{combo} Combo!
            </Badge>
          )}

          <Badge variant={timeLeft <= 8 ? "danger" : "neutral"} size="sm">
            <Timer className="w-3 h-3 mr-1 stroke-[2.2]" />
            {timeLeft}s
          </Badge>

          <button
            type="button"
            onClick={generateQuestions}
            title="Làm mới ván mới"
            className="p-2.5 rounded-xl min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center bg-surface-hover hover:bg-canvas-subtle border border-theme text-sub transition-all cursor-pointer active:scale-90"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* 2. Visual Fever / Countdown Bar */}
      <div className="h-2 rounded-full bg-surface-hover overflow-hidden">
        <motion.div
          className={`h-full rounded-full transition-colors ${
            timeLeft <= 8 ? "bg-crimson-accent" : "bg-brand"
          }`}
          style={{ width: `${(timeLeft / TOTAL_TIME) * 100}%` }}
        />
      </div>

      {/* 3. Main Question Stage */}
      <AnimatePresence mode="wait">
        {currentQ && (
          <motion.div
            key={`blitz-${currentIdx}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="space-y-4"
          >
            {/* Spotlight Word Card */}
            <div
              className={`p-6 sm:p-8 rounded-2xl text-center space-y-2 bg-surface border transition-all shadow-xs ${
                feedback === "correct"
                  ? "border-emerald-accent ring-4 ring-[var(--color-success)]/15"
                  : feedback === "wrong"
                  ? "border-crimson-accent ring-4 ring-[var(--color-danger)]/15"
                  : "border-theme"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-muted-theme uppercase tracking-wider">
                <span>Câu {currentIdx + 1}</span>
                {currentQ.pos && (
                  <span className="px-2 py-0.5 rounded-md bg-surface-hover text-sub font-extrabold">
                    {currentQ.pos}
                  </span>
                )}
              </div>

              {/* Main Word + Audio */}
              <div className="flex items-center justify-center gap-2 pt-1">
                <h2 className="text-2xl sm:text-4xl font-black text-main font-display tracking-tight">
                  {currentQ.word}
                </h2>
                <button
                  type="button"
                  onClick={() => speakWord(currentQ.word)}
                  title="Nghe phát âm"
                  className="p-2.5 min-w-[2.75rem] min-h-[2.75rem] rounded-xl flex items-center justify-center bg-brand-tint text-brand-text hover:bg-brand/15 transition-colors cursor-pointer active:scale-95"
                >
                  <Volume2 className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>

              {currentQ.phonetic && (
                <p className="text-xs sm:text-sm text-muted-theme font-mono">
                  {currentQ.phonetic}
                </p>
              )}
            </div>

            {/* 4. Four Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = selectedOption === opt;
                const isCorrectOption = opt === currentQ.correctDef;

                let optStyle =
                  "bg-surface border-theme text-main hover:border-brand hover:bg-brand-tint/40";

                if (feedback !== null) {
                  if (isCorrectOption) {
                    optStyle =
                      "bg-emerald-accent border-emerald-accent text-[var(--color-primary-contrast)] shadow-md shadow-[var(--color-success)]/20";
                  } else if (isSelected && !isCorrectOption) {
                    optStyle =
                      "bg-crimson-accent border-crimson-accent text-[var(--color-primary-contrast)] shadow-md shadow-[var(--color-danger)]/20";
                  }
                }

                return (
                  <motion.button
                    key={optIdx}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectOption(opt)}
                    disabled={feedback !== null}
                    className={`p-4 min-h-[2.75rem] rounded-2xl border text-left flex items-center justify-between text-xs sm:text-[0.8125rem] font-bold transition-all duration-150 cursor-pointer shadow-2xs ${optStyle}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-surface-hover text-sub text-xs sm:text-[0.6875rem] font-black flex items-center justify-center shrink-0">
                        {optIdx + 1}
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </div>

                    {feedback !== null && isCorrectOption && (
                      <CheckCircle2 className="w-4 h-4 text-[var(--color-primary-contrast)] shrink-0 ml-1" />
                    )}
                    {feedback !== null && isSelected && !isCorrectOption && (
                      <XCircle className="w-4 h-4 text-[var(--color-primary-contrast)] shrink-0 ml-1" />
                    )}
                  </motion.button>
                );
              })}
            </div>

            <p className="hidden sm:block text-[0.6875rem] text-center text-muted-theme font-semibold">
              Mẹo: Bạn có thể nhấn phím 1, 2, 3, 4 trên bàn phím để trả lời thần tốc
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
