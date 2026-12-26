"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { Volume2, VolumeX, RotateCcw, X, Snail, Check } from "lucide-react";
import { useNotificationStore } from "@/stores/notificationStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { GameReviewItem } from "../../types";
import { gameAudio } from "../../utils/gameAudio";
import { triggerHaptic } from "../../utils/gameFx";
import { GameResultScreen } from "../shared/GameResultScreen";
import { recordGameSession } from "../../utils/recordGameSession";
import { syncRoadmapSessionProgress } from "@/features/roadmap/utils/roadmapSessionSync";
import {
  saveStageMatchedVocab,
  getStageMatchedVocab,
} from "@/features/roadmap/utils/roadmapVocabBridge";
import { safeSpeakText } from "@/shared/utils/mobileAudio";
import {
  XP_CHARACTERS,
  pickRandomCharacterIndex,
} from "../../data/characterRoster";
import {
  CompanionMascot3D,
  useMascotAnimation,
  useMascotSpeakingPulse,
} from "@/shared/components/feedback";

export interface WordLinkGameProps {
  pool: any[];
  onBack: () => void;
  backLabel?: string;
  themeId?: string;
  topicLabel?: string;
  levelLabel?: string;
  unitNumber?: number;
  currentPart?: number;
  totalParts?: number;
  onNextPart?: () => void;
  subHeaderSlot?: React.ReactNode;
}

const PAIR_COUNT = 4;

interface LinkItem {
  pairId: string;
  vocabId?: string;
  word: string;
  meaning: string;
  phonetic?: string;
  review: GameReviewItem;
}

const shuffle = <T,>(arr: T[]): T[] => {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/**
 * Extracts a concise single-concept Vietnamese word/meaning (1-3 syllables),
 * stripping parenthetical notes and secondary clauses after commas/slashes/exclamations.
 * Example: "xin lỗi, tôi rất tiếc" -> "Xin lỗi"
 * Example: "cạn ly! / cảm ơn nhé / tạm biệt nhé" -> "Cạn ly"
 */
export function extractConciseMeaning(text: string): string {
  if (!text) return "";
  const withoutParens = text.replace(/\s*\([^)]*\)/g, "").trim();
  if (!withoutParens) return "";

  const segments = withoutParens
    .split(/[,;/?!—–]+|\s+-\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  let primary = segments[0] || withoutParens;
  // Strip trailing conversational filler particles on multi-word segments
  const words = primary.split(/\s+/);
  if (words.length >= 2) {
    primary = primary.replace(/\s+(nhé|nha|ạ|rồi)$/i, "").trim();
  }

  return primary.charAt(0).toUpperCase() + primary.slice(1);
}

/**
 * Checks if a vocabulary entry is a pure single English word (not a clause or multi-word sentence)
 */
export function isPureSingleWordItem(item: any): boolean {
  if (!item?.word || typeof item.word !== "string") return false;
  const w = item.word.trim();
  if (!w || w.includes(" ") || w.includes("'") || w.includes("’")) return false;
  if (item.pos && String(item.pos).toLowerCase() === "phrase") return false;
  return true;
}

export function WordLinkGame({
  pool,
  onBack,
  backLabel,
  themeId,
  topicLabel,
  levelLabel,
  unitNumber,
  currentPart,
  totalParts,
  onNextPart,
  subHeaderSlot,
}: WordLinkGameProps) {
  const { addToast } = useNotificationStore();

  const pairCount = PAIR_COUNT;
  const [items, setItems] = useState<LinkItem[]>([]);
  const [leftOrder, setLeftOrder] = useState<string[]>([]);
  const [rightOrder, setRightOrder] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [linked, setLinked] = useState<string[]>([]);
  const [justMatchedId, setJustMatchedId] = useState<string | null>(null);
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [mistakeIds, setMistakeIds] = useState<Set<string>>(new Set());
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [comboAlert, setComboAlert] = useState<"X3" | "X4" | "X5" | null>(null);
  const [characterIdx, setCharacterIdx] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [finalDurationSeconds, setFinalDurationSeconds] = useState(1);
  const [rewards, setRewards] = useState({ xp: 0, coins: 0 });
  const startRef = useRef(0);

  useEffect(() => {
    if (!comboAlert) return;
    const t = setTimeout(() => {
      setComboAlert(null);
    }, 1500);
    return () => clearTimeout(t);
  }, [comboAlert]);

  useEffect(() => {
    setIsMuted(gameAudio.isMuted());
  }, []);

  const initGame = useCallback(() => {
    if (!pool || pool.length === 0) return;

    const validPool = pool.filter((w) => w.word && w.definitionVn);
    const bridged = getStageMatchedVocab({
      themeId,
      unitNumber,
      part: currentPart || 1,
    });
    const mistakePrioritySet = new Set(bridged.mistakeIds || []);
    const practicedPrioritySet = new Set(bridged.priorityVocabIds || []);

    // Strictly prioritize single words (1 word, no spaces/contractions/clauses)
    // Within single words, prioritize weak words (mistakeIds) from Stage 1 first!
    const allSingleWords = validPool.filter(isPureSingleWordItem);
    const mistakeSingleWords = shuffle(
      allSingleWords.filter((w) => w.id && mistakePrioritySet.has(w.id))
    );
    const practicedSingleWords = shuffle(
      allSingleWords.filter(
        (w) => w.id && !mistakePrioritySet.has(w.id) && practicedPrioritySet.has(w.id)
      )
    );
    const remainingSingleWords = shuffle(
      allSingleWords.filter(
        (w) => !w.id || (!mistakePrioritySet.has(w.id) && !practicedPrioritySet.has(w.id))
      )
    );

    const twoWordFallbackCandidates = shuffle(
      validPool.filter(
        (w) =>
          !isPureSingleWordItem(w) &&
          w.word.trim().split(/\s+/).length <= 2 &&
          !w.word.includes("'") &&
          !w.word.includes("’")
      )
    );
    const orderedCandidates = [
      ...mistakeSingleWords,
      ...practicedSingleWords,
      ...remainingSingleWords,
      ...twoWordFallbackCandidates,
    ];

    const picked: any[] = [];
    const seenMeaningRoots = new Set<string>();
    const seenExactMeanings = new Set<string>();

    const getMeaningRoots = (text: string) => {
      return text
        .toLowerCase()
        .replace(/[,/;\-.]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 3);
    };

    for (const w of orderedCandidates) {
      const cleanVn = extractConciseMeaning(w.definitionVn);
      const lowerVn = cleanVn.toLowerCase();
      if (seenExactMeanings.has(lowerVn)) continue;

      const roots = getMeaningRoots(cleanVn);
      const hasRootOverlap = roots.some((r) => seenMeaningRoots.has(r));
      if (!hasRootOverlap || roots.length === 0) {
        roots.forEach((r) => seenMeaningRoots.add(r));
        seenExactMeanings.add(lowerVn);
        picked.push(w);
      }

      if (picked.length >= pairCount) break;
    }

    // Fallback: fill remaining from orderedCandidates if strict root filter had fewer than pairCount
    if (picked.length < pairCount) {
      for (const w of orderedCandidates) {
        const cleanVn = extractConciseMeaning(w.definitionVn).toLowerCase();
        if (
          !seenExactMeanings.has(cleanVn) &&
          !picked.some((p) => p.id === w.id || p.word.toLowerCase() === w.word.toLowerCase())
        ) {
          seenExactMeanings.add(cleanVn);
          picked.push(w);
          if (picked.length >= pairCount) break;
        }
      }
    }

    const next: LinkItem[] = picked.map((w, i) => {
      const cleanVn = extractConciseMeaning(w.definitionVn) || w.definitionVn;
      return {
        pairId: `p${i}`,
        vocabId: w.id,
        word: w.word,
        meaning: cleanVn,
        phonetic: w.phonetic,
        review: {
          id: w.id,
          word: w.word,
          phonetic: w.phonetic,
          definitionVn: cleanVn,
          pos: w.pos,
          example: w.examples?.[0],
          isCorrect: true,
        },
      };
    });

    // Save the selected words into the Roadmap Vocab Bridge immediately so Stage 3 (Sentence Builder)
    // is guaranteed to build sentences using these exact words while preserving Stage 1 mistakes!
    saveStageMatchedVocab({
      themeId,
      unitNumber,
      part: currentPart || 1,
      matchedIds: next.map((n) => n.vocabId || "").filter(Boolean),
      matchedWords: next.map((n) => n.word),
      mistakeIds: [],
      mergeExistingMistakes: true,
    });

    setItems(next);
    setLeftOrder(shuffle(next.map((n) => n.pairId)));
    setRightOrder(shuffle(next.map((n) => n.pairId)));
    setSelectedLeft(null);
    setSelectedRight(null);
    setLinked([]);
    setJustMatchedId(null);
    setWrongPair(null);
    setMistakes(0);
    setMistakeIds(new Set());
    setCombo(0);
    setMaxCombo(0);
    setComboAlert(null);
    setCharacterIdx((idx) => pickRandomCharacterIndex(idx));
    setGameOver(false);
    setFinalScore(0);
    setFinalDurationSeconds(1);
    setRewards({ xp: 0, coins: 0 });
    startRef.current = Date.now();
  }, [pool, pairCount, themeId, unitNumber, currentPart]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const finish = useCallback(
    (mistakeCount: number) => {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));
      const base = pairCount * 12;
      const score = Math.max(20, base - mistakeCount * 4 + Math.max(0, Math.round(40 - durationSeconds / 2)));
      setFinalDurationSeconds(durationSeconds);
      setFinalScore(score);
      setRewards({ xp: 0, coins: 0 });
      setGameOver(true);
      triggerHaptic("victory");
      gameAudio.playVictoryFanfare();

      // Update Roadmap Vocab Bridge with mistake vocab IDs prioritized first for Stage 3 Sentence Builder
      const mistakeVocabIds: string[] = [];
      items.forEach((item) => {
        const isMistake = mistakeIds.has(item.pairId);
        if (isMistake && item.vocabId) {
          mistakeVocabIds.push(item.vocabId);
        }
        if (item.review.id) {
          useVocabularyStore.getState().practiceWord(item.review.id, !isMistake);
        }
      });

      saveStageMatchedVocab({
        themeId,
        unitNumber,
        part: currentPart || 1,
        matchedIds: items.map((n) => n.vocabId || "").filter(Boolean),
        matchedWords: items.map((n) => n.word),
        mistakeIds: mistakeVocabIds,
        mergeExistingMistakes: true,
      });

      recordGameSession({
        gameType: "wordlink",
        score,
        durationSeconds,
        wordsCompleted: pairCount,
        attempts: pairCount + mistakeCount,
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
            message: `Hoàn thành Nối Từ (${pairCount} cặp) với ${mistakeCount} lần nối sai!`,
          });
        } else if (res.message) {
          addToast({
            type: "info",
            title: "Hoàn thành Nối Từ",
            message: res.message,
          });
        }
      });

      // Automatically synchronize session progress with the Roadmap S-Curve pathway when linked to a Unit
      if (unitNumber) {
        syncRoadmapSessionProgress({
          themeId,
          unitNumber,
          skillType: "MATCH",
          completedPart: currentPart || 1,
          totalParts: totalParts || 2,
        });
      }
    },
    [pairCount, addToast, themeId, unitNumber, currentPart, totalParts, items, mistakeIds]
  );

  const evaluatePair = useCallback(
    (leftId: string, rightId: string) => {
      if (leftId === rightId) {
        triggerHaptic("success");
        gameAudio.playCorrectDing();
        setCombo((c) => {
          const next = c + 1;
          setMaxCombo((m) => Math.max(m, next));
          if (next === 3) {
            setComboAlert("X3");
            gameAudio.playComboStreak(3);
            triggerHaptic("victory");
          } else if (next === 4) {
            setComboAlert("X4");
            gameAudio.playComboStreak(5);
            triggerHaptic("victory");
          }
          return next;
        });
        const nextLinked = [...linked, leftId];
        setLinked(nextLinked);
        setJustMatchedId(leftId);
        setSelectedLeft(null);
        setSelectedRight(null);

        setTimeout(() => {
          setJustMatchedId((curr) => (curr === leftId ? null : curr));
        }, 360);

        if (nextLinked.length >= items.length) {
          setTimeout(() => {
            finish(mistakes);
          }, 950);
        }
      } else {
        triggerHaptic("warning");
        gameAudio.playWrongBuzzer();
        setCombo(0);
        setComboAlert(null);
        setMistakes((m) => m + 1);
        setMistakeIds((prev) => new Set(prev).add(leftId));
        setWrongPair({ left: leftId, right: rightId });
        setTimeout(() => {
          setWrongPair(null);
          setSelectedLeft(null);
          setSelectedRight(null);
        }, 550);
      }
    },
    [linked, items.length, finish, mistakes]
  );

  const pickLeft = useCallback(
    (pairId: string) => {
      if (linked.includes(pairId) || wrongPair) return;
      triggerHaptic("tap");
      gameAudio.playFlipSound();
      const item = items.find((i) => i.pairId === pairId);
      if (item) safeSpeakText(item.word, { lang: "en-US", rate: 0.9 });

      if (selectedRight) {
        evaluatePair(pairId, selectedRight);
      } else {
        setSelectedLeft((prev) => (prev === pairId ? null : pairId));
      }
    },
    [linked, wrongPair, items, selectedRight, evaluatePair]
  );

  const pickRight = useCallback(
    (pairId: string) => {
      if (linked.includes(pairId) || wrongPair) return;
      triggerHaptic("tap");
      gameAudio.playFlipSound();

      if (selectedLeft) {
        evaluatePair(selectedLeft, pairId);
      } else {
        setSelectedRight((prev) => (prev === pairId ? null : pairId));
      }
    },
    [linked, wrongPair, selectedLeft, evaluatePair]
  );

  const toggleAudio = () => setIsMuted(gameAudio.toggleMute());

  const progressPct = items.length ? (linked.length / items.length) * 100 : 0;
  const byId = (id: string) => items.find((i) => i.pairId === id);

  const activeCharacter = XP_CHARACTERS[characterIdx] || XP_CHARACTERS[0];
  const { isSpeaking, triggerSpeaking } = useMascotSpeakingPulse();

  const mascotAction = useMascotAnimation({
    baseAction:
      Boolean(selectedLeft || selectedRight) && !justMatchedId && !wrongPair
        ? "curious"
        : "idle",
    isSpeaking,
    isAnswered: Boolean(justMatchedId || wrongPair),
    isCorrect: Boolean(justMatchedId),
    comboCount: combo,
    roundKey: linked.length,
    greetOnMount: true,
  });

  const promptState = useMemo(() => {
    if (wrongPair) {
      return {
        tone: "wrong" as const,
        subtitle: "Chưa khớp nhau, thử chọn lại nhé!",
        focusText: undefined as string | undefined,
        phonetic: undefined as string | undefined,
      };
    }
    if (selectedLeft) {
      const it = items.find((i) => i.pairId === selectedLeft);
      if (it?.word) {
        return {
          tone: "active" as const,
          subtitle: "Chọn nghĩa tiếng Việt cho:",
          focusText: it.word,
          phonetic: it.phonetic,
        };
      }
    }
    if (selectedRight) {
      const it = items.find((i) => i.pairId === selectedRight);
      if (it?.meaning) {
        return {
          tone: "active" as const,
          subtitle: "Chọn từ tiếng Anh mang nghĩa:",
          focusText: `"${it.meaning}"`,
          phonetic: undefined as string | undefined,
        };
      }
    }
    return {
      tone: "idle" as const,
      subtitle: "Nối nhanh các cặp từ Anh – Việt",
      focusText: undefined as string | undefined,
      phonetic: undefined as string | undefined,
    };
  }, [wrongPair, selectedLeft, selectedRight, items]);

  const speakCurrent = useCallback(
    (rate: number = 0.9) => {
      const targetItem = selectedLeft
        ? items.find((i) => i.pairId === selectedLeft)
        : items.find((i) => !linked.includes(i.pairId));
      if (targetItem?.word) {
        triggerSpeaking();
        safeSpeakText(targetItem.word, { lang: "en-US", rate });
      }
    },
    [selectedLeft, items, linked, triggerSpeaking]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        speakCurrent(0.9);
      } else if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        speakCurrent(0.65);
      } else if (e.key >= "1" && e.key <= "4") {
        const idx = parseInt(e.key, 10) - 1;
        if (leftOrder[idx]) {
          e.preventDefault();
          pickLeft(leftOrder[idx]);
        }
      } else if (e.key >= "5" && e.key <= "8") {
        const idx = parseInt(e.key, 10) - 5;
        if (rightOrder[idx]) {
          e.preventDefault();
          pickRight(rightOrder[idx]);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [speakCurrent, leftOrder, rightOrder, pickLeft, pickRight]);

  const tileClass = (state: "idle" | "selected" | "matched" | "linked" | "wrong") => {
    const base =
      "group relative w-full min-w-0 min-h-[3.5rem] sm:min-h-[3.75rem] px-3.5 sm:px-9 py-2 rounded-[20px] border text-center flex items-center justify-center transition-all duration-150 select-none ";

    switch (state) {
      case "matched":
        return (
          base +
          "border-emerald-500 dark:border-emerald-500/80 bg-emerald-50/90 dark:bg-emerald-950/45 text-emerald-700 dark:text-emerald-200 scale-[1.015] cursor-default"
        );
      case "linked":
        return (
          base +
          "border-theme bg-canvas-subtle text-muted-theme opacity-55 cursor-default pointer-events-none"
        );
      case "selected":
        return (
          base +
          "border-brand ring-1 ring-[var(--color-primary-ring)] bg-brand-tint text-brand-text active:scale-[0.985] cursor-pointer"
        );
      case "wrong":
        return (
          base +
          "border-rose-500 dark:border-rose-500/80 bg-rose-50/90 dark:bg-rose-950/45 text-rose-700 dark:text-rose-200 animate-shake cursor-default"
        );
      default:
        return (
          base +
          "border-theme bg-surface-input text-main hover:border-theme-strong hover:bg-surface active:scale-[0.985] cursor-pointer"
        );
    }
  };

  if (gameOver) {
    const total = pairCount + mistakes;
    const accuracy = Math.round((pairCount / Math.max(1, total)) * 100);
    const durationSeconds = finalDurationSeconds;
    const reviewItems: GameReviewItem[] = items.map((i) => ({
      ...i.review,
      isCorrect: !mistakeIds.has(i.pairId),
    }));
    return (
      <GameResultScreen
        gameType="wordlink"
        character={activeCharacter}
        title={
          totalParts && totalParts > 1
            ? `Nối Từ: Hoàn Thành Phần ${currentPart || 1}!`
            : "Nối Từ Xuất Sắc!"
        }
        subtitle={
          currentPart && totalParts && currentPart < totalParts
            ? `Bạn đã nối chuẩn xác ${pairCount} cặp từ của Phần ${currentPart}. Hãy chuyển sang thử thách Phần ${currentPart + 1} nhé!`
            : `Bạn đã nối đúng ${pairCount} cặp từ Anh - Việt với ${mistakes} lần nối sai trong ${durationSeconds} giây.`
        }
        score={finalScore}
        xpEarned={rewards.xp}
        coinsEarned={rewards.coins}
        accuracy={accuracy}
        durationSeconds={durationSeconds}
        maxCombo={maxCombo || pairCount}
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
        onRestart={initGame}
      />
    );
  }

  return (
    <div className="select-none w-full flex-1 flex flex-col min-h-0">
      {/* 1. Minimalist Focus Top Studio Header */}
      <div className="w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 pt-2.5 sm:pt-3.5 pb-1 shrink-0 space-y-2">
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
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300 relative"
              style={{ width: `${Math.max(progressPct, 4)}%` }}
            >
              <div className="absolute inset-x-2 top-[3px] h-[3px] rounded-full bg-white/40" />
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2 sm:gap-2.5">
            {topicLabel && (
              <div
                data-testid="wordlink-topic-badge"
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

            {/* Audio toggle button */}
            <button
              type="button"
              onClick={toggleAudio}
              title={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
              aria-label={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover cursor-pointer transition-colors active:scale-90"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-muted-theme" />
              ) : (
                <Volume2 className="w-5 h-5 text-sub" />
              )}
            </button>

            {/* Unboxed Part Indicator */}
            {currentPart && totalParts && totalParts > 1 && (
              <span className="text-brand-text font-bold text-xs tabular-nums shrink-0">
                Phần {currentPart}/{totalParts}
              </span>
            )}

            {/* Unboxed Progress Counter */}
            <div className="flex items-center gap-0.5 text-sub font-extrabold font-sans text-xs sm:text-sm tabular-nums px-1">
              <span className="text-brand-text">{linked.length}</span>
              <span className="text-muted-theme/60 font-medium">/</span>
              <span>{items.length}</span>
            </div>

            {/* Reset button */}
            <button
              type="button"
              onClick={initGame}
              title="Chơi lại ván mới"
              aria-label="Chơi lại ván mới"
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover cursor-pointer transition-colors active:scale-90"
            >
              <RotateCcw className="w-5 h-5 text-sub stroke-[2.2]" />
            </button>
          </div>
        </div>
        {subHeaderSlot}
      </div>

      {/* 2. BALANCED CENTER ARENA VIEWPORT */}
      <div className="flex-1 w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 flex flex-col justify-start pt-4 pb-3 sm:justify-center sm:py-4 min-h-0 overflow-y-auto">
        <div className="w-full flex flex-col justify-center gap-4 sm:gap-6 sm:my-auto">
          {/* Unboxed Companion Prompt Strip (No boxed bubble, no tail, no dashed underlines) */}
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
                  onClick={() => speakCurrent(0.9)}
                  title="Nghe phát âm chuẩn (Phím A)"
                  aria-label="Nghe phát âm chuẩn"
                  className="p-2 rounded-full text-sky-500 hover:text-sky-600 hover:bg-sky-50/80 dark:text-sky-400 dark:hover:text-sky-300 dark:hover:bg-sky-950/40 transition-all active:scale-90 cursor-pointer focus:outline-none"
                >
                  <Volume2 className="w-7 h-7 sm:w-8 sm:h-8 fill-sky-500/15 stroke-[2.2]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => speakCurrent(0.65)}
                  title="Nghe phát âm chậm rãi (Phím S)"
                  aria-label="Nghe phát âm chậm rãi"
                  className="p-2 rounded-full text-sky-500 hover:text-sky-600 hover:bg-sky-50/80 dark:text-sky-400 dark:hover:text-sky-300 dark:hover:bg-sky-950/40 transition-all active:scale-90 cursor-pointer focus:outline-none"
                >
                  <Snail className="w-7 h-7 sm:w-8 sm:h-8 fill-sky-500/15 stroke-[2.2]" aria-hidden="true" />
                </button>
              </div>

              <div className="h-7 sm:h-8 w-px bg-slate-200/80 dark:bg-slate-800 shrink-0" />

              <div className="min-w-0 flex-1">
                <p
                  className={`font-semibold leading-snug ${
                    promptState.tone === "wrong"
                      ? "text-sm sm:text-base text-rose-600 dark:text-rose-400"
                      : promptState.focusText
                      ? "text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate"
                      : "text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100"
                  }`}
                >
                  {promptState.subtitle}
                </p>

                {promptState.focusText ? (
                  <div className="flex items-baseline gap-2 flex-wrap pt-0.5">
                    <span className="text-2xl sm:text-3xl font-extrabold font-sans text-main tracking-tight leading-none">
                      {promptState.focusText}
                    </span>
                    {promptState.phonetic && (
                      <span className="text-sm sm:text-base font-sans font-semibold text-slate-500 dark:text-slate-400">
                        {promptState.phonetic}
                      </span>
                    )}
                  </div>
                ) : (
                  promptState.tone === "idle" && (
                    <p className="text-xs text-slate-400 dark:text-slate-500 pt-0.5 hidden sm:block">
                      Chạm 1 từ cột trái và 1 nghĩa cột phải (hoặc dùng phím 1–4, 5–8)
                    </p>
                  )
                )}
              </div>
            </div>
          </div>

          {/* 3. Symmetric Two-Column Match Grid (4 Pairs = 8 Flat 1px-Border Cards) */}
          <div className="w-full max-w-3xl mx-auto space-y-2">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 px-1 text-[0.6875rem] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <span>Tiếng Anh</span>
              <span>Tiếng Việt</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 items-stretch">
              {leftOrder.map((leftId, rowIdx) => {
                const rightId = rightOrder[rowIdx];
                const leftItem = byId(leftId);
                const rightItem = rightId ? byId(rightId) : undefined;

                const leftIsMatched = justMatchedId === leftId;
                const leftIsLinked = linked.includes(leftId);
                const leftIsWrong = wrongPair?.left === leftId;
                const leftIsSelected = selectedLeft === leftId;
                const leftState = leftIsMatched
                  ? "matched"
                  : leftIsLinked
                  ? "linked"
                  : leftIsWrong
                  ? "wrong"
                  : leftIsSelected
                  ? "selected"
                  : "idle";

                const rightIsMatched = rightId ? justMatchedId === rightId : false;
                const rightIsLinked = rightId ? linked.includes(rightId) : false;
                const rightIsWrong = rightId ? wrongPair?.right === rightId : false;
                const rightIsSelected = rightId ? selectedRight === rightId : false;
                const rightState = rightIsMatched
                  ? "matched"
                  : rightIsLinked
                  ? "linked"
                  : rightIsWrong
                  ? "wrong"
                  : rightIsSelected
                  ? "selected"
                  : "idle";

                return (
                  <React.Fragment key={`${leftId}-${rightId || rowIdx}`}>
                    {/* Left Tile: English Single Word + IPA */}
                    {leftItem ? (
                      <button
                        type="button"
                        data-pair-id={leftId}
                        data-side="left"
                        disabled={leftIsLinked && !leftIsMatched}
                        onClick={() => pickLeft(leftId)}
                        className={tileClass(leftState)}
                      >
                        <span
                          className={`hidden sm:inline-block absolute left-3.5 top-1/2 -translate-y-1/2 text-[0.6875rem] font-sans font-semibold tabular-nums ${
                            leftIsSelected
                              ? "text-brand-text"
                              : "text-muted-theme/70"
                          }`}
                        >
                          {rowIdx + 1}
                        </span>
                        <span className="flex flex-wrap sm:flex-nowrap items-baseline justify-center gap-1 sm:gap-1.5 min-w-0 max-w-full">
                          <span className="text-sm sm:text-[1.0625rem] font-bold sm:font-extrabold font-sans tracking-tight leading-snug break-words sm:whitespace-nowrap text-center">
                            {leftItem.word}
                          </span>
                          {leftItem.phonetic && (
                            <span
                              className={`text-[0.6875rem] sm:text-[0.8125rem] font-sans font-medium leading-snug py-0.5 truncate min-w-0 ${
                                leftIsSelected
                                  ? "text-brand-text/80"
                                  : leftIsLinked
                                  ? "text-muted-theme/50"
                                  : "text-muted-theme"
                              }`}
                            >
                              {leftItem.phonetic}
                            </span>
                          )}
                        </span>
                      </button>
                    ) : (
                      <div />
                    )}

                    {/* Right Tile: Concise Vietnamese Meaning (Generous leading-snug + natural 2-line wrap on long meanings so Vietnamese diacritics/words never clip) */}
                    {rightItem && rightId ? (
                      <button
                        type="button"
                        data-pair-id={rightId}
                        data-side="right"
                        disabled={rightIsLinked && !rightIsMatched}
                        onClick={() => pickRight(rightId)}
                        className={tileClass(rightState)}
                      >
                        <span
                          className={`hidden sm:inline-block absolute left-3.5 top-1/2 -translate-y-1/2 text-[0.6875rem] font-sans font-semibold tabular-nums ${
                            rightIsSelected
                              ? "text-brand-text"
                              : "text-muted-theme/70"
                          }`}
                        >
                          {rowIdx + 5}
                        </span>
                        <span className="w-full text-[0.9375rem] sm:text-[1.0625rem] font-bold sm:font-extrabold font-sans tracking-tight leading-snug text-center break-words">
                          {rightItem.meaning}
                        </span>
                        {rightIsLinked && !rightIsMatched && (
                          <Check className="hidden sm:block absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500/70" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      <div />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4. FULL-BLEED STICKY BOTTOM STATUS BAR */}
      <div
        data-testid="wordlink-bottom-bar"
        className="sticky bottom-0 z-20 w-full border-t border-slate-200/60 dark:border-slate-800/70 bg-transparent shrink-0"
      >
        <div className="w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Đã ghép đúng:</span>
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {linked.length} / {items.length} cặp
            </span>
            {combo >= 2 && (
              <span className="text-amber-600 dark:text-amber-400 font-bold tabular-nums">
                · Chuỗi x{combo}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span>Nối sai:</span>
            <span
              className={`font-extrabold tabular-nums transition-colors ${
                mistakes > 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              {mistakes}
            </span>
          </div>
        </div>
      </div>

      {/* 5. Floating Combo Text */}
      {comboAlert && (
        <div
          key={comboAlert}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center select-none"
        >
          <div className="animate-combo-float-fade flex flex-col items-center select-none pointer-events-none">
            <span className="font-black font-display text-8xl sm:text-9xl md:text-[10rem] tracking-tight bg-gradient-to-b from-amber-300 via-orange-500 to-amber-600 bg-clip-text text-transparent drop-shadow-[0_12px_28px_rgba(245,158,11,0.65)] filter">
              {comboAlert}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
