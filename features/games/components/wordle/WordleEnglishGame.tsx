"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  RotateCcw,
  Delete,
  Sparkles,
  HelpCircle,
  Volume2,
  VolumeX,
  Lightbulb,
} from "lucide-react";
import { Badge } from "@/shared/components/ui/Badge";
import { useNotificationStore } from "@/stores/notificationStore";
import { WordleLetterStatus, WordleRowState, GameReviewItem } from "../../types";
import { gameAudio } from "../../utils/gameAudio";
import { triggerHaptic } from "../../utils/gameFx";
import { GameResultScreen } from "../shared/GameResultScreen";
import { recordGameSession } from "../../utils/recordGameSession";
import { safeSpeakText } from "@/shared/utils/mobileAudio";

export interface WordleEnglishGameProps {
  pool: any[];
  onBack: () => void;
}

const WORD_LENGTH = 5;
const MAX_ATTEMPTS = 6;

const FALLBACK_WORDS = [
  { word: "BRAIN", definitionVn: "Bộ não, trí tuệ", ipa: "/breɪn/", pos: "noun" },
  { word: "SMART", definitionVn: "Thông minh, sáng dạ", ipa: "/smɑːrt/", pos: "adj" },
  { word: "LEARN", definitionVn: "Học tập, tiếp thu kiến thức", ipa: "/lɜːrn/", pos: "verb" },
  { word: "FOCUS", definitionVn: "Tập trung cao độ", ipa: "/ˈfoʊ.kəs/", pos: "verb" },
  { word: "HABIT", definitionVn: "Thói quen rèn luyện", ipa: "/ˈhæb.ɪt/", pos: "noun" },
  { word: "SKILL", definitionVn: "Kỹ năng chuyên môn", ipa: "/skɪl/", pos: "noun" },
  { word: "POWER", definitionVn: "Sức mạnh, năng lượng", ipa: "/ˈpaʊ.ɚ/", pos: "noun" },
  { word: "VOICE", definitionVn: "Tiếng nói, phát âm", ipa: "/vɔɪs/", pos: "noun" },
  { word: "PEACE", definitionVn: "Bình yên, thanh thản", ipa: "/piːs/", pos: "noun" },
  { word: "DREAM", definitionVn: "Ước mơ, hoài bão", ipa: "/driːm/", pos: "noun" },
  { word: "LIGHT", definitionVn: "Ánh sáng, sự khai sáng", ipa: "/laɪt/", pos: "noun" },
  { word: "WATER", definitionVn: "Nguồn nước trong lành", ipa: "/ˈwɑː.t̬ɚ/", pos: "noun" },
  { word: "PLANT", definitionVn: "Cây cỏ, gieo mầm", ipa: "/plænt/", pos: "noun" },
  { word: "EARTH", definitionVn: "Trái đất, mảnh đất", ipa: "/ɝːθ/", pos: "noun" },
  { word: "HEART", definitionVn: "Trái tim nhiệt huyết", ipa: "/hɑːrt/", pos: "noun" },
  { word: "SMILE", definitionVn: "Nụ cười rạng rỡ", ipa: "/smaɪl/", pos: "noun" },
  { word: "GUIDE", definitionVn: "Chỉ dẫn, người dẫn đường", ipa: "/ɡaɪd/", pos: "verb" },
  { word: "SHARE", definitionVn: "Chia sẻ, đồng hành", ipa: "/ʃer/", pos: "verb" },
  { word: "SOLVE", definitionVn: "Giải quyết bài toán khó", ipa: "/sɑːlv/", pos: "verb" },
  { word: "VALUE", definitionVn: "Giá trị cốt lõi", ipa: "/ˈvæl.juː/", pos: "noun" },
];

const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
];

export function WordleEnglishGame({ pool, onBack }: WordleEnglishGameProps) {
  const { addToast } = useNotificationStore();

  const [targetPackage, setTargetPackage] = useState<{
    id?: string;
    word: string;
    definitionVn: string;
    ipa?: string;
    pos?: string;
    example?: string;
  }>({ word: "SMART", definitionVn: "Thông minh, sáng dạ", ipa: "/smɑːrt/", pos: "adj" });

  const [guesses, setGuesses] = useState<WordleRowState[]>([]);
  const [currentGuess, setCurrentGuess] = useState("");
  const [currentRow, setCurrentRow] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [shakeRow, setShakeRow] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [revealedLetter, setRevealedLetter] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [letterStatuses, setLetterStatuses] = useState<Record<string, WordleLetterStatus>>({});
  const [rewards, setRewards] = useState<{ xp: number; coins: number }>({ xp: 0, coins: 0 });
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

  const speakTarget = (w: string) => {
    safeSpeakText(w, { lang: "en-US", rate: 0.9 });
  };

  // Initialize a new word
  const initGame = useCallback(() => {
    const fiveLetterWords = (pool || [])
      .filter(
        (item) =>
          item.word &&
          item.word.trim().length === WORD_LENGTH &&
          /^[a-zA-Z]+$/.test(item.word.trim())
      )
      .map((item) => ({
        id: String(item.id || item.word),
        word: item.word.trim().toUpperCase(),
        definitionVn: item.definitionVn || item.definition || "Từ vựng tiếng Anh thông dụng",
        ipa: item.phonetic || item.ipa || "",
        pos: item.pos,
        example: item.examples?.[0],
      }));

    const candidateList =
      fiveLetterWords.length >= 3 ? fiveLetterWords : FALLBACK_WORDS;
    const randomPick =
      candidateList[Math.floor(Math.random() * candidateList.length)];

    setTargetPackage(randomPick);
    setGuesses(
      Array.from({ length: MAX_ATTEMPTS }, () => ({
        letters: Array(WORD_LENGTH).fill(""),
        statuses: Array(WORD_LENGTH).fill("empty"),
      }))
    );
    setCurrentGuess("");
    setCurrentRow(0);
    setIsGameOver(false);
    setIsWon(false);
    setShakeRow(false);
    setShowHint(false);
    setRevealedLetter(null);
    setLetterStatuses({});
    setRewards({ xp: 0, coins: 0 });
    setReviewItems([]);
    startTimeRef.current = Date.now();
  }, [pool]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  // Hint: Reveal one random correct letter
  const handleRevealLetter = () => {
    if (revealedLetter || isGameOver) return;
    const targetWord = targetPackage.word;
    const targetChars = targetWord.split("");
    // Pick first character not yet revealed in letterStatuses as correct
    const unrevealed = targetChars.filter(
      (c) => letterStatuses[c] !== "correct"
    );
    const pick = unrevealed.length > 0 ? unrevealed[0] : targetChars[0];

    setRevealedLetter(pick);
    setLetterStatuses((prev) => ({ ...prev, [pick]: "correct" }));
    triggerHaptic("tap");
        gameAudio.playTap();
    addToast({
      type: "info",
      title: "Gợi ý ký tự!",
      message: `Từ này chắc chắn chứa ký tự "${pick}".`,
    });
  };

  // Evaluate guess when submitted
  const handleGuessSubmit = useCallback(() => {
    if (currentGuess.length !== WORD_LENGTH) {
      setShakeRow(true);
      triggerHaptic("warning");
      gameAudio.playWrongBuzzer();
      setTimeout(() => setShakeRow(false), 500);
      return;
    }

    const targetWord = targetPackage.word;
    const guessLetters = currentGuess.toUpperCase().split("");
    const targetLetters = targetWord.split("");
    const newStatuses: WordleLetterStatus[] = Array(WORD_LENGTH).fill("absent");
    const targetLetterCounts: Record<string, number> = {};

    targetLetters.forEach((l) => {
      targetLetterCounts[l] = (targetLetterCounts[l] || 0) + 1;
    });

    // First pass: mark correct positions
    guessLetters.forEach((letter, i) => {
      if (letter === targetLetters[i]) {
        newStatuses[i] = "correct";
        targetLetterCounts[letter] -= 1;
      }
    });

    // Second pass: mark present letters in wrong positions
    guessLetters.forEach((letter, i) => {
      if (newStatuses[i] !== "correct") {
        if (targetLetterCounts[letter] && targetLetterCounts[letter] > 0) {
          newStatuses[i] = "present";
          targetLetterCounts[letter] -= 1;
        } else {
          newStatuses[i] = "absent";
        }
      }
    });

    // Update keyboard statuses
    const updatedKeyboard = { ...letterStatuses };
    guessLetters.forEach((letter, i) => {
      const currentStat = updatedKeyboard[letter];
      const newStat = newStatuses[i];
      if (newStat === "correct") {
        updatedKeyboard[letter] = "correct";
      } else if (newStat === "present" && currentStat !== "correct") {
        updatedKeyboard[letter] = "present";
      } else if (!currentStat) {
        updatedKeyboard[letter] = newStat;
      }
    });
    setLetterStatuses(updatedKeyboard);

    // Update rows
    setGuesses((prev) => {
      const next = [...prev];
      next[currentRow] = {
        letters: guessLetters,
        statuses: newStatuses,
      };
      return next;
    });

    const isGuessCorrect = currentGuess.toUpperCase() === targetWord;

    if (isGuessCorrect) {
      triggerHaptic("victory");
      gameAudio.playVictoryFanfare();
      speakTarget(targetWord);
      setIsWon(true);
      setIsGameOver(true);

      const review: GameReviewItem = {
        id: targetPackage.id,
        word: targetPackage.word,
        phonetic: targetPackage.ipa,
        pos: targetPackage.pos,
        definitionVn: targetPackage.definitionVn,
        example: targetPackage.example,
        isCorrect: true,
        userAnswer: currentGuess,
        correctAnswer: targetPackage.word,
      };
      setReviewItems([review]);

      const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      setDurationSeconds(duration);
      recordGameSession({
        gameType: "wordle",
        score: (MAX_ATTEMPTS - currentRow) * 10,
        attempts: currentRow + 1,
        durationSeconds: duration,
      }).then((res) => {
        if (res.success && (res.xpGained > 0 || res.coinsGained > 0)) {
          setRewards({ xp: res.xpGained, coins: res.coinsGained });
          addToast({
            type: "info",
            title: `+${res.xpGained} XP & +${res.coinsGained} Vàng!`,
            message: `Tuyệt vời! Bạn đoán đúng từ "${targetWord}" sau ${currentRow + 1} lượt!`,
          });
        }
      });
    } else {
      if (currentRow + 1 >= MAX_ATTEMPTS) {
        // Game Over - Lost
        triggerHaptic("warning");
        gameAudio.playWrongBuzzer();
        const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        setDurationSeconds(duration);
        setIsWon(false);
        setIsGameOver(true);

        const review: GameReviewItem = {
          id: targetPackage.id,
          word: targetPackage.word,
          phonetic: targetPackage.ipa,
          pos: targetPackage.pos,
          definitionVn: targetPackage.definitionVn,
          example: targetPackage.example,
          isCorrect: false,
          userAnswer: currentGuess,
          correctAnswer: targetPackage.word,
        };
        setReviewItems([review]);

        addToast({
          type: "info",
          title: `Hết lượt đoán!`,
          message: `Từ chính xác là "${targetWord}". Hãy lưu vào sổ tay ôn tập nhé!`,
        });
      } else {
        triggerHaptic("tap");
        gameAudio.playFlipSound();
        setCurrentRow((r) => r + 1);
        setCurrentGuess("");
      }
    }
  }, [
    currentGuess,
    targetPackage,
    currentRow,
    letterStatuses,
    addToast,
  ]);

  // Key press handlers
  const handleKeyPress = useCallback(
    (key: string) => {
      if (isGameOver) return;

      if (key === "ENTER") {
        handleGuessSubmit();
      } else if (key === "BACKSPACE" || key === "DELETE") {
        triggerHaptic("tap");
        gameAudio.playTap();
        setCurrentGuess((prev) => prev.slice(0, -1));
      } else if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
        triggerHaptic("tap");
        gameAudio.playTap();
        setCurrentGuess((prev) => prev + key);
      }
    },
    [isGameOver, handleGuessSubmit, currentGuess.length]
  );

  // Physical keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (key === "ENTER") {
        e.preventDefault();
        handleKeyPress("ENTER");
      } else if (key === "BACKSPACE") {
        e.preventDefault();
        handleKeyPress("BACKSPACE");
      } else if (/^[A-Z]$/.test(key)) {
        handleKeyPress(key);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyPress]);

  if (isGameOver && isWon) {
    const xpMap = [60, 50, 40, 35, 30, 25];
    const earnedScore = xpMap[currentRow] || 25;
    const accuracy = Math.round(((MAX_ATTEMPTS - currentRow) / MAX_ATTEMPTS) * 100);

    return (
      <GameResultScreen
        gameType="wordle"
        title={`Chính Xác: ${targetPackage.word}!`}
        subtitle={`${targetPackage.definitionVn} ${targetPackage.ipa ? `(${targetPackage.ipa})` : ""} - Hoàn thành xuất sắc sau ${currentRow + 1} lượt đoán.`}
        score={earnedScore}
        xpEarned={rewards.xp}
        coinsEarned={rewards.coins}
        accuracy={accuracy}
        durationSeconds={durationSeconds || 1}
        reviewItems={reviewItems}
        onBack={onBack}
        onRestart={initGame}
      />
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 select-none w-full max-w-4xl">
      {/* 1. Top Header Bar */}
      <div className="flex flex-wrap items-center justify-end sm:justify-between gap-2">
        

        <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 w-full sm:w-auto">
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
              <Volume2 className="w-3.5 h-3.5 text-amber-text" />
            )}
          </button>

          <Badge variant="warning" size="sm">
            <Sparkles className="w-3 h-3 mr-1 text-amber-accent stroke-[2.5]" />
            Lượt {Math.min(currentRow + 1, MAX_ATTEMPTS)}/{MAX_ATTEMPTS}
          </Badge>

          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            title="Gợi ý nghĩa tiếng Việt"
            className="py-1.5 px-2.5 rounded-full bg-amber-tint hover:bg-amber-tint/80 text-amber-text border border-amber-accent/30 text-xs font-bold min-h-[2.75rem] transition-all cursor-pointer flex items-center gap-1 active:scale-95 shadow-2xs"
          >
            <HelpCircle className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>Nghĩa</span>
          </button>

          {!revealedLetter && (
            <button
              type="button"
              onClick={handleRevealLetter}
              title="Mở 1 ký tự gợi ý"
              className="py-1.5 px-2.5 rounded-full bg-brand-tint hover:bg-brand/15 text-brand-text border border-brand-subtle text-xs font-bold min-h-[2.75rem] transition-all cursor-pointer flex items-center gap-1 active:scale-95 shadow-2xs"
            >
              <Lightbulb className="w-3.5 h-3.5 stroke-[2.2]" />
              <span>Gợi ký tự</span>
            </button>
          )}

          <button
            type="button"
            onClick={initGame}
            title="Làm mới từ khác"
            className="p-2.5 rounded-xl min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center bg-surface-hover hover:bg-canvas-subtle border border-theme text-sub hover:text-main transition-all cursor-pointer active:scale-90"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* 2. Optional Hint Banner */}
      {showHint && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-2xl bg-amber-tint border border-amber-accent/30 text-center space-y-0.5 shadow-2xs"
        >
          <span className="text-[0.6875rem] font-bold text-amber-text uppercase tracking-wider">
            Nghĩa từ vựng
          </span>
          <p className="text-xs sm:text-[0.8125rem] text-main font-semibold">
            {targetPackage.definitionVn}
          </p>
        </motion.div>
      )}

      {/* 3. Main 6x5 Wordle Board */}
      <div className="flex flex-col items-center gap-1.5 sm:gap-2 py-1">
        {Array.from({ length: MAX_ATTEMPTS }).map((_, rowIndex) => {
          const isCurrentRow = rowIndex === currentRow && !isGameOver;
          const rowData = guesses[rowIndex] || {
            letters: Array(WORD_LENGTH).fill(""),
            statuses: Array(WORD_LENGTH).fill("empty"),
          };

          return (
            <motion.div
              key={rowIndex}
              animate={
                isCurrentRow && shakeRow
                  ? { x: [-6, 6, -5, 5, -2, 2, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.3 }}
              className="flex gap-1.5 sm:gap-2"
            >
              {Array.from({ length: WORD_LENGTH }).map((_, colIndex) => {
                let char = rowData.letters[colIndex] || "";
                let status = rowData.statuses[colIndex];

                // If this is active typing row
                if (isCurrentRow) {
                  char = currentGuess[colIndex] || "";
                  status = "empty";
                }

                let tileBg =
                  "bg-surface border-theme text-main";

                if (status === "correct") {
                  tileBg =
                    "bg-emerald-accent border-emerald-accent text-[var(--color-primary-contrast)] shadow-md shadow-[var(--color-success)]/20";
                } else if (status === "present") {
                  tileBg =
                    "bg-amber-accent border-amber-accent text-[var(--color-primary-contrast)] shadow-md shadow-[var(--color-warning)]/20";
                } else if (status === "absent") {
                  tileBg =
                    "bg-surface-hover border-theme text-muted-theme opacity-75";
                } else if (char) {
                  tileBg =
                    "bg-brand-tint border-brand text-brand-text scale-105";
                }

                return (
                  <motion.div
                    key={colIndex}
                    initial={status !== "empty" ? { rotateX: 90 } : {}}
                    animate={status !== "empty" ? { rotateX: 0 } : {}}
                    transition={{
                      duration: 0.35,
                      delay: colIndex * 0.08,
                      ease: "easeOut",
                    }}
                    className={`w-11 h-12 sm:w-13 sm:h-14 rounded-2xl border flex items-center justify-center text-lg sm:text-xl font-black font-display uppercase transition-all duration-200 select-none shadow-2xs ${tileBg}`}
                  >
                    {char}
                  </motion.div>
                );
              })}
            </motion.div>
          );
        })}
      </div>

      {/* 4. Lost Game Banner */}
      {isGameOver && !isWon && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          role="status"
          aria-live="polite"
          className="p-4 rounded-2xl bg-crimson-tint border border-crimson-accent/30 text-center space-y-2 shadow-2xs"
        >
          <div className="text-xs font-bold text-crimson-text uppercase tracking-wider">
            Đáp án chính xác
          </div>
          <div className="text-xl font-black text-crimson-text font-display flex items-center justify-center gap-2">
            <span>{targetPackage.word} {targetPackage.ipa ? `(${targetPackage.ipa})` : ""}</span>
            <button
              type="button"
              onClick={() => speakTarget(targetPackage.word)}
              title="Nghe phát âm"
              className="p-2.5 rounded-xl min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center bg-surface text-crimson-text border border-crimson-accent/30 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-sub font-medium">
            {targetPackage.definitionVn}
          </p>
          <div className="pt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[2.75rem] py-2 px-3 rounded-xl bg-surface text-sub border border-theme text-xs font-bold cursor-pointer"
            >
              Quay lại
            </button>
            <button
              type="button"
              onClick={initGame}
              className="min-h-[2.75rem] py-2 px-4 rounded-xl bg-crimson-accent hover:opacity-90 text-[var(--color-primary-contrast)] text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[var(--color-danger)]/20 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Thử lại từ khác</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* 5. Virtual QWERTY Keyboard */}
      <div className="space-y-1.5 pt-2 w-full max-w-md mx-auto">
        {KEYBOARD_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
            {row.map((key) => {
              const status = letterStatuses[key];
              const isAction = key === "ENTER" || key === "BACKSPACE";

              let keyStyle =
                "bg-surface hover:bg-surface-hover text-main border-theme";

              if (status === "correct") {
                keyStyle = "bg-emerald-accent text-[var(--color-primary-contrast)] border-emerald-accent";
              } else if (status === "present") {
                keyStyle = "bg-amber-accent text-[var(--color-primary-contrast)] border-amber-accent";
              } else if (status === "absent") {
                keyStyle =
                  "bg-surface-hover text-muted-theme border-transparent opacity-60";
              }

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKeyPress(key)}
                  className={`h-11 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-90 select-none shadow-2xs ${
                    isAction
                      ? "flex-[1.5] max-w-[3.375rem] px-1.5 sm:flex-none sm:max-w-none sm:px-3 text-[0.6875rem] font-black"
                      : "flex-1 max-w-[2.125rem] sm:flex-none sm:max-w-none sm:w-9"
                  } ${keyStyle}`}
                >
                  {key === "BACKSPACE" ? (
                    <Delete className="w-4 h-4 stroke-[2.2]" />
                  ) : (
                    key
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
