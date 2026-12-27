"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useVocabularyCatalogStore } from "@/stores/vocabularyCatalogStore";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useDailyChallengeStore } from "@/stores/dailyChallengeStore";
import { speakLessonText } from "@/shared/utils/ttsEngine";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import { partitionVocabularyPool } from "@/features/vocabulary/utils/vocabularyPartition";
import { syncRoadmapSessionProgress } from "@/features/roadmap/utils/roadmapSessionSync";
import {
  saveStageMatchedVocab,
  getStageMatchedVocab,
  resolveActiveRoadmapContext,
} from "@/features/roadmap/utils/roadmapVocabBridge";
import { gameAudio } from "@/features/games/utils/gameAudio";
import { usePracticeCatalogStore, INITIAL_PRACTICE_VOCABS } from "@/stores/practiceCatalogStore";
import { PracticeWord, SubMode, QuizOption, FlashcardRating } from "../types";
import { getBookmarkedWords, getBookmarkStorageKey, setBookmarkedWord } from "../utils/bookmark";
import { seededShuffle } from "../utils/shuffle";
import {
  stripParentheses,
  extractConciseMeaning,
} from "../utils/cleanText";
import {
  isValidSmartDeckId,
  resolveSmartDeck,
  resolveThemeDeck,
} from "../utils/vocabDeckResolver";
import { usePracticeSpeech } from "./usePracticeSpeech";

const QUESTION_TIME_LIMIT = 30;
export const CHECKPOINT_PASS_PERCENT = 70;

export function usePracticeSession() {
  const searchParams = useSearchParams();
  const dateParam = searchParams.get("date");
  const themeParam = searchParams.get("themeId") || searchParams.get("theme");
  const unitParam = searchParams.get("unit");
  const fromParam = searchParams.get("from");
  const partParam = searchParams.get("part");
  const totalPartsParam = searchParams.get("totalParts");
  const levelParam = searchParams.get("level");
  const deckParam = searchParams.get("deck");
  const seedParam = searchParams.get("seed");
  const modeParam = searchParams.get("subMode") || searchParams.get("mode");
  const isCheckpoint = searchParams.get("mode") === "checkpoint" || modeParam === "checkpoint";

  const { submitReview, learned: learnedVocabs } = useVocabularyStore();
  const activeSessionUserId = useUserStore((s) => s.user?.id || "local_user");
  const { addToast } = useNotificationStore();
  const { awardXp } = useAuthStore();
  const { incrementProgress } = useDailyChallengeStore();

  // SWR In-Memory Store & Persistent Session State
  const {
    practiceVocabs,
    fetchPracticeVocabs,
    subMode,
    setSubMode,
    currentIndex,
    setCurrentIndex,
    elapsedTime,
    setElapsedTime,
    isCompleted,
    setIsCompleted,
    restartSession,
  } = usePracticeCatalogStore();

  const [isLoading, setIsLoading] = useState(false);

  // Sync modeParam from URL (Checkpoints strictly force Quiz mode to prevent Flashcard bypass)
  const explicitUrlSubMode: SubMode | null = isCheckpoint
    ? "quiz"
    : modeParam === "flashcard" ||
      modeParam === "writing" ||
      modeParam === "speaking" ||
      modeParam === "quiz" ||
      modeParam === "match_pairs" ||
      modeParam === "sentence_builder" ||
      modeParam === "ai_coach"
    ? (modeParam as SubMode)
    : modeParam === "ai" || searchParams.get("tab") === "ai"
    ? "ai_coach"
    : null;

  useEffect(() => {
    if (explicitUrlSubMode) {
      setSubMode(explicitUrlSubMode);
    }
  }, [explicitUrlSubMode, setSubMode]);

  // Resolve active Roadmap context (from URL params if present, or active Roadmap step in localStorage)
  const resolvedContext = useMemo(
    () =>
      resolveActiveRoadmapContext({
        themeId: themeParam,
        unit: unitParam,
        part: partParam,
        totalParts: totalPartsParam,
        skillType: isCheckpoint ? "CHECKPOINT" : "VOCAB",
      }),
    [themeParam, unitParam, partParam, totalPartsParam, isCheckpoint]
  );

  // Resolve full 215-theme deck OR Smart Deck (`mistakes` | `bookmarks` | `random`)
  const resolvedDeck = useMemo(() => {
    if (isValidSmartDeckId(deckParam) && !isCheckpoint) {
      return resolveSmartDeck(
        deckParam,
        useVocabularyStore.getState().learned,
        seedParam
      );
    }
    if (resolvedContext.isExplicitUrl || isCheckpoint) {
      return resolveThemeDeck(
        themeParam || resolvedContext.themeId,
        unitParam || (isCheckpoint ? resolvedContext.unitNumber : null)
      );
    }
    return null;
  }, [
    deckParam,
    seedParam,
    resolvedContext.isExplicitUrl,
    resolvedContext.themeId,
    resolvedContext.unitNumber,
    themeParam,
    unitParam,
    isCheckpoint,
  ]);

  const rawThemeVocabs = resolvedDeck?.pool ?? null;

  const effectiveTotalParts = useMemo(() => {
    if (isCheckpoint) return 1;
    const parsedTotal = totalPartsParam ? parseInt(totalPartsParam, 10) : NaN;
    if (!Number.isNaN(parsedTotal) && parsedTotal >= 1) return parsedTotal;
    if (resolvedDeck) return resolvedDeck.defaultTotalParts;
    return resolvedContext.totalParts;
  }, [isCheckpoint, totalPartsParam, resolvedDeck, resolvedContext.totalParts]);

  const effectivePart = useMemo(() => {
    if (isCheckpoint) return 1;
    const parsedPart = partParam ? parseInt(partParam, 10) : NaN;
    if (!Number.isNaN(parsedPart) && parsedPart >= 1) {
      return Math.min(parsedPart, effectiveTotalParts);
    }
    return Math.min(resolvedContext.part, effectiveTotalParts);
  }, [isCheckpoint, partParam, effectiveTotalParts, resolvedContext.part]);

  // Partition vocabulary pool according to resolved part and totalParts
  const partitionResult = useMemo(() => {
    if (!rawThemeVocabs || rawThemeVocabs.length === 0) {
      return {
        items: [] as typeof rawThemeVocabs,
        currentPart: effectivePart,
        totalParts: effectiveTotalParts,
        hasNextPart: effectivePart < effectiveTotalParts,
        nextPartNumber:
          effectivePart < effectiveTotalParts
            ? effectivePart + 1
            : (undefined as number | undefined),
        hasPrevPart: effectivePart > 1,
        prevPartNumber:
          effectivePart > 1 ? effectivePart - 1 : (undefined as number | undefined),
      };
    }
    if (isCheckpoint) {
      // Checkpoint mode: 15 curated questions balanced across Part 1 & Part 2, prioritizing past mistakes
      const unitNum = resolvedDeck?.roadmapUnitNumber ?? resolvedContext.unitNumber;
      const b1 = getStageMatchedVocab({
        themeId: resolvedDeck?.themeId ?? resolvedContext.themeId,
        unitNumber: unitNum,
        part: 1,
      });
      const b2 = getStageMatchedVocab({
        themeId: resolvedDeck?.themeId ?? resolvedContext.themeId,
        unitNumber: unitNum,
        part: 2,
      });
      const priorityMistakes = new Set([...(b1.mistakeIds || []), ...(b2.mistakeIds || [])]);
      const mistakePool = rawThemeVocabs.filter((v) => priorityMistakes.has(v.id));

      const mid = Math.ceil(rawThemeVocabs.length / 2);
      const part1Pool = rawThemeVocabs.slice(0, mid);
      const part2Pool = rawThemeVocabs.slice(mid);
      const interleaved: typeof rawThemeVocabs = [];
      const seenIds = new Set<string>();

      for (const m of mistakePool) {
        if (!seenIds.has(m.id)) {
          seenIds.add(m.id);
          interleaved.push(m);
        }
      }
      const maxHalf = Math.max(part1Pool.length, part2Pool.length);
      for (let i = 0; i < maxHalf && interleaved.length < 15; i++) {
        if (part1Pool[i] && !seenIds.has(part1Pool[i].id)) {
          seenIds.add(part1Pool[i].id);
          interleaved.push(part1Pool[i]);
        }
        if (interleaved.length < 15 && part2Pool[i] && !seenIds.has(part2Pool[i].id)) {
          seenIds.add(part2Pool[i].id);
          interleaved.push(part2Pool[i]);
        }
      }

      return {
        items: interleaved.slice(0, 15),
        currentPart: 1,
        totalParts: 1,
        hasNextPart: false,
        nextPartNumber: undefined,
        hasPrevPart: false,
        prevPartNumber: undefined,
      };
    }
    return partitionVocabularyPool(rawThemeVocabs, {
      part: effectivePart,
      totalParts: effectiveTotalParts,
    });
  }, [rawThemeVocabs, effectivePart, effectiveTotalParts, resolvedDeck, resolvedContext, isCheckpoint]);

  // Derive partition-scoped session identity so re-entering /study/practice from Dashboard/Roadmap
  // never flashes or gets stuck on a stale `isCompleted: true` / `currentIndex` from Zustand store.
  const sessionPartitionKey = `${themeParam || ""}_${deckParam || ""}_${seedParam || ""}_${unitParam || ""}_${partitionResult.currentPart}_${isCheckpoint ? "cp" : ""}`;
  const [initializedSessionKey, setInitializedSessionKey] = useState<string | null>(null);
  const isPendingSessionReset = initializedSessionKey !== sessionPartitionKey;

  const effectiveCurrentIndex = isPendingSessionReset ? 0 : currentIndex;
  const effectiveIsCompleted = isPendingSessionReset ? false : isCompleted;
  const effectiveElapsedTime = isPendingSessionReset ? 0 : elapsedTime;

  const sessionModeKey = `${sessionPartitionKey}_${modeParam || ""}`;
  const [subModeOverride, setSubModeOverride] = useState<{
    key: string;
    mode: SubMode;
  } | null>(null);
  const effectiveSubMode: SubMode = isCheckpoint
    ? "quiz"
    : subModeOverride && subModeOverride.key === sessionModeKey
    ? subModeOverride.mode
    : explicitUrlSubMode || subMode;

  // Timer tracking reference
  const elapsedTimeRef = useRef(0);

  // Active study time tracker for analytics (stops when completed)
  useStudyTimeTracker("vocab", {
    activeCondition: !isLoading && practiceVocabs.length > 0 && !effectiveIsCompleted,
  });

  useEffect(() => {
    elapsedTimeRef.current = effectiveElapsedTime;
  }, [effectiveElapsedTime]);

  // Timer runs continuously without restarting on sub-mode switches
  useEffect(() => {
    if (effectiveIsCompleted) return;
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [effectiveIsCompleted, setElapsedTime]);

  // Record practice time on page exit only if session was not completed
  const subModeRef = useRef(effectiveSubMode);
  useEffect(() => {
    subModeRef.current = effectiveSubMode;
  }, [effectiveSubMode]);

  useEffect(() => {
    return () => {
      if (!effectiveIsCompleted && elapsedTimeRef.current > 10) {
        const mins = Math.max(1, Math.ceil(elapsedTimeRef.current / 60));
        const targetSkill =
          subModeRef.current === "writing"
            ? "writing"
            : subModeRef.current === "speaking"
            ? "speaking"
            : "vocab";
        useUserStore.getState().addPracticeTime(mins, targetSkill);
      }
    };
  }, [effectiveIsCompleted]);

  // Load vocabularies from Backend API via SWR Store (only when no themeParam or deckParam provided)
  useEffect(() => {
    if (themeParam || isValidSmartDeckId(deckParam)) return;
    let isCancelled = false;
    fetchPracticeVocabs({ themeId: themeParam, level: levelParam }).then((items) => {
      if (!isCancelled && items && items.length > 0) {
        setIsLoading(false);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [dateParam, themeParam, deckParam, levelParam, fetchPracticeVocabs]);

  // Guaranteed partitioned or 25 items session with 0ms Frame-0 render
  const vocabs: PracticeWord[] = useMemo(() => {
    if (rawThemeVocabs && partitionResult.items && partitionResult.items.length > 0) {
      return partitionResult.items.map((item, idx) => ({
        id: item.id || `practice_vocab_${idx}`,
        word: item.word,
        meaning: extractConciseMeaning(item.definitionVn || item.definition),
        ipa: item.phonetic || "/.../",
        type: item.pos === "adj" ? "adjective" : item.pos || "noun",
        level:
          (item as any).level ||
          (item.difficulty === 1 ? "A1" : item.difficulty === 2 ? "A2" : "B1"),
        topic: stripParentheses(
          (item as any).themeNameVn || (item as any).themeId || "Từ vựng theo chủ đề"
        ),
        example: item.examples?.[0] || `Practice using ${item.word}.`,
        exampleVi: item.exampleTranslations?.[0] || `Luyện tập từ ${item.word}.`,
      }));
    }
    if (practiceVocabs && practiceVocabs.length >= 25) return practiceVocabs.slice(0, 25);
    if (practiceVocabs && practiceVocabs.length > 0) {
      const combined = [...practiceVocabs, ...INITIAL_PRACTICE_VOCABS];
      const uniqueMap = new Map<string, PracticeWord>();
      combined.forEach((w) => uniqueMap.set(w.word.toLowerCase(), w));
      return Array.from(uniqueMap.values()).slice(0, 25);
    }
    return INITIAL_PRACTICE_VOCABS;
  }, [rawThemeVocabs, partitionResult.items, practiceVocabs]);

  const currentWord = vocabs[effectiveCurrentIndex] || vocabs[0];

  // Bookmarks synchronized with SM-2 Vocabulary Store & /api/user/vocab (0 XP to prevent bookmark farming)
  const [bookmarkedList, setBookmarkedList] = useState<string[]>([]);
  useEffect(() => {
    setBookmarkedList(getBookmarkedWords());
  }, [activeSessionUserId]);

  const isCurrentBookmarked = Boolean(
    currentWord &&
      (bookmarkedList.includes(currentWord.id || currentWord.word) ||
        learnedVocabs.some(
          (item) =>
            Boolean(item.isFavorite) &&
            ((item.vocabId && item.vocabId === (currentWord.id || currentWord.word)) ||
              (item.word && item.word.toLowerCase() === currentWord.word.toLowerCase()))
        ))
  );

  const handleToggleBookmark = useCallback(async () => {
    if (!currentWord) return;
    const wordKey = currentWord.id || currentWord.word;
    const wordLower = currentWord.word.trim().toLowerCase();
    const activeUser = useUserStore.getState().user;
    const activeUserId = activeUser?.id || "local_user";
    const authenticated = isAuthenticatedUserId(activeUserId);

    const prevLearned = useVocabularyStore.getState().learned;
    const existingItem = prevLearned.find(
      (item) =>
        (item.vocabId && item.vocabId === wordKey) ||
        (item.word && item.word.toLowerCase() === wordLower)
    );
    const wasSaved = Boolean(bookmarkedList.includes(wordKey) || existingItem?.isFavorite);
    const nextSaved = !wasSaved;

    const bookmarkKey = getBookmarkStorageKey(activeUserId);
    const learnedStorageKey = `xp_voca_learned_${activeUserId}`;
    const prevBookmarkRaw =
      typeof window !== "undefined" ? localStorage.getItem(bookmarkKey) : null;
    const prevLearnedRaw =
      typeof window !== "undefined" ? localStorage.getItem(learnedStorageKey) : null;
    const prevUserSnapshot = activeUser;

    // 1. Optimistic local bookmark + SM-2 store update (0 XP awarded)
    setBookmarkedWord(wordKey, nextSaved);
    setBookmarkedList(getBookmarkedWords());

    const nowIso = new Date().toISOString();
    const updatedLearned = existingItem
      ? prevLearned.map((item) =>
          item === existingItem ? { ...item, isFavorite: nextSaved } : item
        )
      : nextSaved
      ? [
          {
            userId: activeUserId,
            vocabId: wordKey,
            word: currentWord.word,
            phonetic: currentWord.ipa || `/${wordLower}/`,
            pos: currentWord.type || "vocabulary",
            definitionVn: currentWord.meaning,
            proficiency: 0,
            isFavorite: true,
            lastPracticed: null,
            nextReview: null,
          },
          ...prevLearned,
        ]
      : prevLearned;

    useVocabularyStore.setState({ learned: updatedLearned });
    useVocabularyCatalogStore
      .getState()
      .markVocabularyCachesStale(resolvedDeck?.themeId || themeParam || resolvedContext.themeId);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(learnedStorageKey, JSON.stringify(updatedLearned));
      } catch {}
    }
    if (prevUserSnapshot) {
      const savedCount = updatedLearned.filter(
        (l) => l.userId === prevUserSnapshot.id && (l.isFavorite || (l.proficiency && l.proficiency > 0))
      ).length;
      useUserStore.setState({ user: { ...prevUserSnapshot, wordsLearned: savedCount } });
    }

    const rollbackBookmark = () => {
      if (typeof window !== "undefined") {
        try {
          if (prevBookmarkRaw === null) {
            localStorage.removeItem(bookmarkKey);
          } else {
            localStorage.setItem(bookmarkKey, prevBookmarkRaw);
          }
          if (prevLearnedRaw === null) {
            localStorage.removeItem(learnedStorageKey);
          } else {
            localStorage.setItem(learnedStorageKey, prevLearnedRaw);
          }
        } catch {}
      }
      setBookmarkedList(getBookmarkedWords());
      useVocabularyStore.setState({ learned: prevLearned });
      const latestUser = useUserStore.getState().user;
      if (latestUser && prevUserSnapshot && latestUser.id === prevUserSnapshot.id) {
        useUserStore.setState({
          user: { ...latestUser, wordsLearned: prevUserSnapshot.wordsLearned || 0 },
        });
      }
    };

    if (authenticated && typeof fetch === "function") {
      try {
        const res = await fetch("/api/user/vocab", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vocabId: wordKey,
            word: currentWord.word,
            phonetic: currentWord.ipa || undefined,
            pos: currentWord.type || undefined,
            definition: currentWord.meaning,
            definitionVn: currentWord.meaning,
            isFavorite: nextSaved,
            ...(nextSaved ? { lastPracticed: nowIso } : {}),
          }),
        });
        if (!res.ok) {
          rollbackBookmark();
          addToast({
            type: "error",
            title: "Không thể đồng bộ Sổ tay",
            message: `Máy chủ trả lỗi (${res.status}). Trạng thái lưu từ đã được hoàn tác.`,
          });
          return;
        }
      } catch {
        rollbackBookmark();
        addToast({
          type: "error",
          title: "Lỗi kết nối máy chủ",
          message: "Không thể đồng bộ từ vựng lên Sổ tay. Đã hoàn tác thay đổi.",
        });
        return;
      }
    }

    addToast({
      type: nextSaved ? "success" : "info",
      title: nextSaved ? "Đã lưu vào Sổ tay từ vựng (SM-2)" : "Đã bỏ lưu từ vựng",
      message: nextSaved
        ? `Từ "${currentWord.word}" đã được đồng bộ vào danh sách ôn tập.`
        : `Đã gỡ "${currentWord.word}" khỏi danh sách lưu.`,
    });
  }, [currentWord, bookmarkedList, addToast]);

  // Mute-aware Audio helper
  const playWordAudio = useCallback(
    (word: string, rate: number = 0.95, accent: string = "en-US") => {
      if (!word || gameAudio.isMuted()) return;
      speakLessonText(word, {
        speakerIndex: 1,
        accent,
        rate,
      });
    },
    []
  );

  // Session-wide mistake & mastery tracking for Roadmap Bridge and accurate ScoreCard
  const mistakeIdsRef = useRef<Set<string>>(new Set());
  const correctWordIdsRef = useRef<Set<string>>(new Set());
  const [lastEarnedXp, setLastEarnedXp] = useState<number>(10);

  // 1. QUIZ SUB-MODE STATE
  const [qSelectedOpt, setQSelectedOpt] = useState<string | null>(null);
  const [qIsAnswered, setQIsAnswered] = useState(false);
  const [qIsCorrect, setQIsCorrect] = useState(false);
  const [qXp, setQXp] = useState(0);
  const [qCorrectCount, setQCorrectCount] = useState(0);

  // Deterministic 2x2 quiz options with strict meaning deduplication & Fisher-Yates shuffle
  const quizOptions: QuizOption[] = useMemo(() => {
    if (!currentWord) return [];
    const correctText = stripParentheses(currentWord.meaning);
    const correctOpt: QuizOption = {
      id: "correct",
      text: correctText,
      isCorrect: true,
    };
    const otherVocabs = vocabs.filter(
      (v) => (v.id || v.word) !== (currentWord.id || currentWord.word)
    );

    const seed = `${currentWord.id || currentWord.word}_${effectiveCurrentIndex}`;
    const seenMeanings = new Set<string>([correctText.toLowerCase().trim()]);
    const uniqueCandidates: PracticeWord[] = [];

    for (const v of seededShuffle([...otherVocabs, ...INITIAL_PRACTICE_VOCABS], seed + "_others")) {
      const mClean = stripParentheses(v.meaning).toLowerCase().trim();
      if (!mClean || seenMeanings.has(mClean)) continue;
      seenMeanings.add(mClean);
      uniqueCandidates.push(v);
      if (uniqueCandidates.length >= 3) break;
    }

    const wrongOpts: QuizOption[] = uniqueCandidates.map((v, i) => ({
      id: `wrong_${i}`,
      text: stripParentheses(v.meaning),
      isCorrect: false,
    }));

    return seededShuffle([correctOpt, ...wrongOpts], seed + "_final");
  }, [currentWord, vocabs, effectiveCurrentIndex]);

  const evaluateQuizOption = useCallback(
    (opt: QuizOption) => {
      if (qIsAnswered || !currentWord) return;
      const wordKey = currentWord.id || currentWord.word;
      setQSelectedOpt(opt.id);
      setQIsAnswered(true);
      setQIsCorrect(opt.isCorrect);

      if (opt.isCorrect) {
        gameAudio.playCorrectDing();
        correctWordIdsRef.current.add(wordKey);
        setLastEarnedXp(10);
        awardXp(10, "vocab");
        setQXp((prev) => prev + 10);
        setQCorrectCount((prev) => prev + 1);
        incrementProgress("practice_words", 1);
        incrementProgress("learn_words", 1);
        submitReview(wordKey, 4);
        playWordAudio(currentWord.word);
      } else {
        gameAudio.playWrongBuzzer();
        mistakeIdsRef.current.add(wordKey);
        submitReview(wordKey, 1);
      }
    },
    [qIsAnswered, currentWord, awardXp, incrementProgress, submitReview, playWordAudio]
  );

  // Clicking an option selects it (lighting up "KIỂM TRA"); clicking the already-selected option grades immediately
  const handleSelectQuizOption = useCallback(
    (opt: QuizOption) => {
      if (qIsAnswered || !currentWord) return;
      if (qSelectedOpt === opt.id) {
        evaluateQuizOption(opt);
        return;
      }
      gameAudio.playTap();
      setQSelectedOpt(opt.id);
    },
    [qIsAnswered, currentWord, qSelectedOpt, evaluateQuizOption]
  );

  const handleCheckQuiz = useCallback(() => {
    if (qIsAnswered || !qSelectedOpt || !currentWord) return;
    const selected = quizOptions.find((o) => o.id === qSelectedOpt);
    if (selected) {
      evaluateQuizOption(selected);
    }
  }, [qIsAnswered, qSelectedOpt, currentWord, quizOptions, evaluateQuizOption]);

  // 2. FLASHCARD SUB-MODE STATE
  const [fIsFlipped, setFIsFlipped] = useState(false);
  const [fXp, setFXp] = useState(0);
  const [fCorrectCount, setFCorrectCount] = useState(0);

  // 3. WRITING SUB-MODE STATE
  const writingInputRef = useRef<HTMLInputElement | null>(null);
  const [wInput, setWInput] = useState("");
  const [wIsAnswered, setWIsAnswered] = useState(false);
  const [wIsCorrect, setWIsCorrect] = useState(false);
  const [wXp, setWXp] = useState(0);
  const [wShowHint, setWShowHint] = useState(false);
  const [wCorrectCount, setWCorrectCount] = useState(0);

  const handleCheckWriting = useCallback(() => {
    if (wIsAnswered || !wInput.trim() || !currentWord) return;
    const wordKey = currentWord.id || currentWord.word;
    const cleanInput = wInput.trim().toLowerCase();
    const cleanTarget = currentWord.word.trim().toLowerCase();
    const isPassed = cleanInput === cleanTarget;

    setWIsAnswered(true);
    setWIsCorrect(isPassed);

    if (isPassed) {
      gameAudio.playCorrectDing();
      correctWordIdsRef.current.add(wordKey);
      const earned = wShowHint ? 8 : 15;
      setLastEarnedXp(earned);
      awardXp(earned, "writing");
      setWXp((prev) => prev + earned);
      setWCorrectCount((prev) => prev + 1);
      incrementProgress("write_practice", 1);
      incrementProgress("practice_words", 1);
      submitReview(wordKey, 4);
      playWordAudio(currentWord.word);
    } else {
      gameAudio.playWrongBuzzer();
      mistakeIdsRef.current.add(wordKey);
      submitReview(wordKey, 1);
    }
  }, [
    wIsAnswered,
    wInput,
    currentWord,
    wShowHint,
    awardXp,
    incrementProgress,
    submitReview,
    playWordAudio,
  ]);

  // 4. SPEAKING SUB-MODE STATE
  const [sXp, setSXp] = useState(0);
  const [sCorrectCount, setSCorrectCount] = useState(0);

  const handleSpeechSuccess = useCallback(
    (_accuracyScore: number) => {
      if (!currentWord) return;
      gameAudio.playCorrectDing();
      correctWordIdsRef.current.add(currentWord.id || currentWord.word);
      setLastEarnedXp(15);
      awardXp(15, "speaking");
      setSXp((prev) => prev + 15);
      setSCorrectCount((prev) => prev + 1);
      incrementProgress("speak_practice", 1);
      incrementProgress("review_cards", 1);
      incrementProgress("learn_words", 1);
      submitReview(currentWord.id || currentWord.word, 4);
    },
    [currentWord, awardXp, incrementProgress, submitReview]
  );

  const handleSpeechFail = useCallback(
    (_accuracyScore: number) => {
      if (!currentWord) return;
      gameAudio.playWrongBuzzer();
      const wordKey = currentWord.id || currentWord.word;
      mistakeIdsRef.current.add(wordKey);
      submitReview(wordKey, 1);
    },
    [currentWord, submitReview]
  );

  const speech = usePracticeSpeech({
    onSuccess: handleSpeechSuccess,
    onFail: handleSpeechFail,
  });

  // Per-question countdown timer (30s)
  const [questionTimeLeft, setQuestionTimeLeft] = useState(QUESTION_TIME_LIMIT);

  const handleStartSpeaking = useCallback(() => {
    if (!currentWord) return;
    // Retrying after a failed / timed-out attempt gets a fresh countdown.
    if (speech.isAnswered) {
      setQuestionTimeLeft(QUESTION_TIME_LIMIT);
    }
    speech.startSpeaking(currentWord.word);
  }, [currentWord, speech]);

  useEffect(() => {
    setQuestionTimeLeft(QUESTION_TIME_LIMIT);
  }, [effectiveCurrentIndex, effectiveSubMode]);

  useEffect(() => {
    if (
      (effectiveSubMode !== "quiz" && effectiveSubMode !== "writing" && effectiveSubMode !== "speaking") ||
      (effectiveSubMode === "quiz" && qIsAnswered) ||
      (effectiveSubMode === "writing" && wIsAnswered) ||
      (effectiveSubMode === "speaking" && (speech.isAnswered || speech.isListening)) ||
      effectiveIsCompleted
    )
      return;

    const timer = setInterval(() => {
      setQuestionTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [
    effectiveSubMode,
    qIsAnswered,
    wIsAnswered,
    speech.isAnswered,
    speech.isListening,
    effectiveIsCompleted,
  ]);

  // Trigger timeout on 0s
  useEffect(() => {
    if (questionTimeLeft !== 0) return;
    if (
      (effectiveSubMode !== "quiz" && effectiveSubMode !== "writing" && effectiveSubMode !== "speaking") ||
      (effectiveSubMode === "quiz" && qIsAnswered) ||
      (effectiveSubMode === "writing" && wIsAnswered) ||
      (effectiveSubMode === "speaking" && speech.isAnswered) ||
      effectiveIsCompleted ||
      !currentWord
    )
      return;

    const wordKey = currentWord.id || currentWord.word;
    mistakeIdsRef.current.add(wordKey);
    gameAudio.playWrongBuzzer();

    if (effectiveSubMode === "quiz") {
      setQIsAnswered(true);
      setQIsCorrect(false);
      submitReview(wordKey, 1);
      addToast({
        type: "warning",
        title: "Hết thời gian!",
        message: `Đáp án đúng là: ${currentWord.meaning}`,
      });
    } else if (effectiveSubMode === "writing") {
      setWIsAnswered(true);
      setWIsCorrect(false);
      submitReview(wordKey, 1);
      playWordAudio(currentWord.word);
      addToast({
        type: "warning",
        title: "Hết thời gian!",
        message: `Từ vựng chính xác là: "${currentWord.word}"`,
      });
    } else if (effectiveSubMode === "speaking") {
      speech.setIsAnswered(true);
      speech.setIsCorrect(false);
      speech.setAccuracy(0);
      submitReview(wordKey, 1);
      playWordAudio(currentWord.word);
      addToast({
        type: "warning",
        title: "Hết thời gian!",
        message: `Từ vựng chính xác là: "${currentWord.word}"`,
      });
    }
  }, [
    questionTimeLeft,
    effectiveSubMode,
    qIsAnswered,
    wIsAnswered,
    speech,
    effectiveIsCompleted,
    currentWord,
    submitReview,
    addToast,
    playWordAudio,
  ]);

  // Autofocus writing input
  useEffect(() => {
    if (effectiveSubMode === "writing" && !wIsAnswered) {
      setTimeout(() => {
        writingInputRef.current?.focus();
      }, 100);
    }
  }, [effectiveCurrentIndex, effectiveSubMode, wIsAnswered]);

  // Navigation handlers
  const resetCurrentQuestionState = useCallback(() => {
    setQSelectedOpt(null);
    setQIsAnswered(false);
    setQIsCorrect(false);
    setFIsFlipped(false);
    setWInput("");
    setWIsAnswered(false);
    setWIsCorrect(false);
    setWShowHint(false);
    speech.resetSpeech();
  }, [speech]);

  const handlePrevQuestion = useCallback(() => {
    if (effectiveCurrentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      resetCurrentQuestionState();
    }
  }, [effectiveCurrentIndex, setCurrentIndex, resetCurrentQuestionState]);

  const totalEarnedXp = qXp + fXp + wXp + sXp;
  const sessionCorrectCount = Math.min(
    vocabs.length,
    qCorrectCount + fCorrectCount + wCorrectCount + sCorrectCount
  );
  const accuracyPercent =
    vocabs.length > 0 ? Math.round((sessionCorrectCount / vocabs.length) * 100) : 0;
  const isCheckpointPassed = !isCheckpoint || accuracyPercent >= CHECKPOINT_PASS_PERCENT;

  const finishSession = useCallback(async () => {
    const mins = Math.max(1, Math.ceil(elapsedTimeRef.current / 60));
    const finalCorrect = Math.min(
      vocabs.length,
      Math.max(sessionCorrectCount, correctWordIdsRef.current.size)
    );
    const finalAccuracyPercent =
      vocabs.length > 0 ? Math.round((finalCorrect / vocabs.length) * 100) : 0;
    const passedCheckpoint =
      !isCheckpoint || finalAccuracyPercent >= CHECKPOINT_PASS_PERCENT;

    const targetSkill =
      subModeRef.current === "writing"
        ? "writing"
        : subModeRef.current === "speaking"
        ? "speaking"
        : "vocab";

    // 1. Record practice minutes via the unified telemetry pipeline (addPracticeTime already syncs
    // SkillChart localStorage and queues authenticated minutes without double-posting XP via /skill-practice).
    useUserStore.getState().addPracticeTime(mins, targetSkill);

    const activeBridgeTheme = resolvedDeck?.themeId || themeParam || resolvedContext.themeId;
    useVocabularyCatalogStore.getState().markVocabularyCachesStale(activeBridgeTheme);
    useVocabularyStore.getState().invalidateVocabCache();
    const activeRoadmapUnit = resolvedDeck?.roadmapUnitNumber;

    saveStageMatchedVocab({
      themeId: activeBridgeTheme,
      unitNumber: activeRoadmapUnit,
      part: partitionResult.currentPart || 1,
      matchedIds: vocabs.map((v) => v.id).filter(Boolean),
      matchedWords: vocabs.map((v) => v.word).filter(Boolean),
      mistakeIds: Array.from(mistakeIdsRef.current),
      mergeExistingMistakes: true,
    });

    if (
      fromParam !== "hub" &&
      fromParam !== "vocab" &&
      !deckParam &&
      (Boolean(unitParam) || isCheckpoint)
    ) {
      syncRoadmapSessionProgress({
        themeId: activeBridgeTheme,
        unitNumber: activeRoadmapUnit ?? resolvedContext.unitNumber,
        skillType: isCheckpoint ? "CHECKPOINT" : "VOCAB",
        completedPart: partitionResult.currentPart,
        totalParts: partitionResult.totalParts,
        checkpointScore: isCheckpoint ? finalAccuracyPercent : undefined,
        checkpointPassed: isCheckpoint ? passedCheckpoint : undefined,
      });
    }

    setIsCompleted(true);

    if (isCheckpoint && !passedCheckpoint) {
      addToast({
        type: "warning",
        title: `Chưa đạt chuẩn Cột mốc (${finalAccuracyPercent}%)`,
        message: `Cần tối thiểu ${CHECKPOINT_PASS_PERCENT}% để mở khóa Unit tiếp theo. Hãy thử lại ngay!`,
      });
    } else {
      addToast({
        type: "success",
        title: isCheckpoint
          ? "Vượt qua Cột mốc Unit thành công!"
          : partitionResult.totalParts > 1
          ? `Hoàn thành Phần ${partitionResult.currentPart}/${partitionResult.totalParts}!`
          : "Hoàn thành buổi ôn tập từ vựng!",
        message: `Tổng điểm thưởng: +${totalEarnedXp} XP • ${mins} phút thực hành!`,
      });
    }
  }, [
    setIsCompleted,
    totalEarnedXp,
    addToast,
    resolvedDeck,
    themeParam,
    deckParam,
    resolvedContext.themeId,
    resolvedContext.unitNumber,
    fromParam,
    unitParam,
    isCheckpoint,
    partitionResult.currentPart,
    partitionResult.totalParts,
    vocabs,
    sessionCorrectCount,
  ]);

  // Reset stale Zustand session state on studio mount and whenever partition or deck params change
  const prevPartitionKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (prevPartitionKeyRef.current !== sessionPartitionKey) {
      restartSession();
      setQXp(0);
      setQCorrectCount(0);
      setFXp(0);
      setFCorrectCount(0);
      setWXp(0);
      setWCorrectCount(0);
      setSXp(0);
      setSCorrectCount(0);
      mistakeIdsRef.current.clear();
      correctWordIdsRef.current.clear();
      resetCurrentQuestionState();
      setInitializedSessionKey(sessionPartitionKey);
      prevPartitionKeyRef.current = sessionPartitionKey;
    }
  }, [
    sessionPartitionKey,
    restartSession,
    resetCurrentQuestionState,
  ]);

  const handleNextQuestion = useCallback(() => {
    if (effectiveCurrentIndex + 1 < vocabs.length) {
      setCurrentIndex((prev) => prev + 1);
      resetCurrentQuestionState();
    } else {
      finishSession();
    }
  }, [effectiveCurrentIndex, vocabs.length, setCurrentIndex, resetCurrentQuestionState, finishSession]);

  const handleFlashcardRating = useCallback(
    (quality: FlashcardRating) => {
      if (!currentWord) return;
      const wordKey = currentWord.id || currentWord.word;
      setFIsFlipped(false);
      const xp = quality === "easy" ? 15 : quality === "good" ? 10 : 5;
      const qualityNum = quality === "easy" ? 5 : quality === "good" ? 4 : 1;
      setLastEarnedXp(xp);
      awardXp(xp, "vocab");
      setFXp((prev) => prev + xp);
      if (quality === "easy" || quality === "good") {
        gameAudio.playCorrectDing();
        correctWordIdsRef.current.add(wordKey);
        setFCorrectCount((prev) => prev + 1);
      } else {
        gameAudio.playTap();
        mistakeIdsRef.current.add(wordKey);
      }
      incrementProgress("review_cards", 1);
      submitReview(wordKey, qualityNum);

      handleNextQuestion();
    },
    [currentWord, awardXp, incrementProgress, submitReview, handleNextQuestion]
  );

  const handleRestartSession = useCallback(() => {
    restartSession();
    setQXp(0);
    setQCorrectCount(0);
    setFXp(0);
    setFCorrectCount(0);
    setWXp(0);
    setWCorrectCount(0);
    setSXp(0);
    setSCorrectCount(0);
    mistakeIdsRef.current.clear();
    correctWordIdsRef.current.clear();
    resetCurrentQuestionState();
  }, [restartSession, resetCurrentQuestionState]);

  const formatElapsedTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }, []);

  const setSubModeWithUrl = useCallback(
    (newMode: SubMode) => {
      setSubModeOverride({ key: sessionModeKey, mode: newMode });
      setSubMode(newMode);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("subMode", newMode);
        window.history.replaceState(null, "", url.toString());
      }
    },
    [sessionModeKey, setSubMode]
  );

  return {
    vocabs,
    isLoading,
    subMode: effectiveSubMode,
    setSubMode: setSubModeWithUrl,
    currentIndex: effectiveCurrentIndex,
    currentWord,
    isCompleted: effectiveIsCompleted,
    setIsCompleted,
    elapsedTime: effectiveElapsedTime,
    formatElapsedTime,
    questionTimeLeft,
    isCurrentBookmarked,
    handleToggleBookmark,
    playWordAudio,
    totalEarnedXp,
    lastEarnedXp,
    sessionCorrectCount,
    // Partition & Roadmap Sync
    themeParam: themeParam || resolvedDeck?.themeId || resolvedContext.themeId,
    unitParam: unitParam || (resolvedDeck?.roadmapUnitNumber ? String(resolvedDeck.roadmapUnitNumber) : ""),
    deckParam,
    topicLabel: resolvedDeck?.topicLabel,
    levelLabel: resolvedDeck?.levelLabel,
    roadmapUnitNumber: resolvedDeck?.roadmapUnitNumber,
    currentPart: partitionResult.currentPart,
    totalParts: partitionResult.totalParts,
    hasNextPart: partitionResult.hasNextPart,
    nextPartNumber: partitionResult.nextPartNumber,
    isCheckpoint,
    isCheckpointPassed,
    // Quiz
    qSelectedOpt,
    qIsAnswered,
    qIsCorrect,
    qCorrectCount,
    quizOptions,
    handleSelectQuizOption,
    handleCheckQuiz,
    // Flashcard
    fIsFlipped,
    setFIsFlipped,
    fCorrectCount,
    handleFlashcardRating,
    // Writing
    writingInputRef,
    wInput,
    setWInput,
    wIsAnswered,
    wIsCorrect,
    wShowHint,
    setWShowHint,
    wCorrectCount,
    handleCheckWriting,
    // Speaking
    speech,
    sCorrectCount,
    handleStartSpeaking,
    // Navigation
    handlePrevQuestion,
    handleNextQuestion,
    handleRestartSession,
    finishSession,
  };
}
