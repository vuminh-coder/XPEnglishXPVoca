"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  PvPGameMode,
  PvPDifficulty,
  PvPMatchType,
  PvPGameState,
  Opponent,
  QuestionPackage,
} from "../types";
import {
  MOCK_OPPONENTS,
  getDifficultySettings,
  getAiDelay,
  getAiIsCorrect,
  scrambleWord,
  normalizeWordForCheck,
  DEFAULT_FALLBACK_QUESTIONS,
} from "../data/pvpData";
import { speakLessonText } from "@/shared/utils/ttsEngine";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUserStore } from "@/stores/userStore";
import { playPvPSound } from "../utils/pvpSoundEngine";

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function prepareMatchQuestions(diff: PvPDifficulty): QuestionPackage[] {
  const settings = getDifficultySettings(diff);
  const shuffled = shuffleArray(DEFAULT_FALLBACK_QUESTIONS).slice(0, settings.totalQuestions);
  return shuffled.map((pkg) => ({
    ...pkg,
    options: shuffleArray(pkg.options),
  }));
}

export function usePvPBattle() {
  const user = useUserStore((s) => s.user);
  const activeUserId = user?.id ?? null;
  const [matchType, setMatchType] = useState<PvPMatchType>("quick");
  const [gameState, setGameState] = useState<PvPGameState>("lobby");
  const [difficulty, setDifficulty] = useState<PvPDifficulty>("medium");
  const [gameMode, setGameMode] = useState<PvPGameMode>("quiz");

  // Room PIN state
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [isRoomLoading, setIsRoomLoading] = useState(false);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [roomCountdown, setRoomCountdown] = useState(3);
  const [roomGuestName, setRoomGuestName] = useState<string | null>(null);

  // Matchmaking & Battle State
  const [searchTime, setSearchTime] = useState(0);
  const [matchedOpponent, setMatchedOpponent] = useState<Opponent | null>(null);
  const [questions, setQuestions] = useState<QuestionPackage[]>(DEFAULT_FALLBACK_QUESTIONS);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timer, setTimer] = useState(10);
  const [maxTimer, setMaxTimer] = useState(10);
  const [answered, setAnswered] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  // Scores
  const [userScore, setUserScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [userResults, setUserResults] = useState<(boolean | null)[]>([]);
  const [oppResults, setOppResults] = useState<(boolean | null)[]>([]);
  const [opponentStatus, setOpponentStatus] = useState<
    "thinking" | "answered_correct" | "answered_incorrect"
  >("thinking");

  // Spelling Mode (tracks exact clicked tile indices to avoid duplicate letter bugs)
  const [spellingInput, setSpellingInput] = useState("");
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([]);
  const [usedTileIndices, setUsedTileIndices] = useState<number[]>([]);

  // Post-match rewards
  const [xpAwarded, setXpAwarded] = useState(0);
  const [coinsAwarded, setCoinsAwarded] = useState(0);
  const [levelUp, setLevelUp] = useState(false);

  // Match history & stats
  const [matchStats, setMatchStats] = useState({
    totalMatches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    winRate: 0,
    totalXpGained: 0,
  });
  const [recentMatches, setRecentMatches] = useState<
    Array<{
      id: string;
      opponent: string;
      userScore: number;
      oppScore: number;
      result: string;
      xpGained: number;
      createdAt: string;
    }>
  >([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Authoritative refs to prevent stale closures across async timers & room polls
  const userScoreRef = useRef(0);
  const oppScoreRef = useRef(0);
  const answeredRef = useRef(false);
  const questionsRef = useRef<QuestionPackage[]>(DEFAULT_FALLBACK_QUESTIONS);
  const matchedOpponentRef = useRef<Opponent | null>(null);
  const isRealPeerRoomRef = useRef(false);
  const submittedMatchRef = useRef(false);
  const battleStartedAtRef = useRef<number>(0);

  const searchTimerRef = useRef<NodeJS.Timeout | null>(null);
  const searchDoneTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const aiTimerRef = useRef<NodeJS.Timeout | null>(null);
  const roundTimerRef = useRef<NodeJS.Timeout | null>(null);
  const advanceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const roomPollRef = useRef<NodeJS.Timeout | null>(null);

  const clearAllTimers = useCallback(() => {
    if (searchTimerRef.current) {
      clearInterval(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    if (searchDoneTimeoutRef.current) {
      clearTimeout(searchDoneTimeoutRef.current);
      searchDoneTimeoutRef.current = null;
    }
    if (aiTimerRef.current) {
      clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (roundTimerRef.current) {
      clearInterval(roundTimerRef.current);
      roundTimerRef.current = null;
    }
    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (roomPollRef.current) {
      clearInterval(roomPollRef.current);
      roomPollRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const loadMatchHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const res = await fetch("/api/pvp/match-submit", { cache: "no-store" });
      const data = await res.json();
      if (data.success && data.data) {
        if (data.data.stats) setMatchStats(data.data.stats);
        if (Array.isArray(data.data.recentMatches)) setRecentMatches(data.data.recentMatches);
      }
    } catch (e) {
      console.warn("Failed to load PvP match history:", e);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadMatchHistory();
  }, [loadMatchHistory, activeUserId]);

  const prevBattleUserIdRef = useRef<string | null>(activeUserId);
  useEffect(() => {
    if (prevBattleUserIdRef.current !== activeUserId) {
      prevBattleUserIdRef.current = activeUserId;
      clearAllTimers();
      setRoomCode(null);
      setRoomGuestName(null);
      setIsHost(false);
      setRoomError(null);
      setGameState("lobby");
    }
  }, [activeUserId, clearAllTimers]);

  const playWordAudio = useCallback((word: string) => {
    speakLessonText(word, {
      lessonId: "pvp_battle_audio",
      rate: 0.95,
    });
  }, []);

  const submitMatchResult = useCallback(
    async (finalUserScore: number, finalOppScore: number) => {
      if (submittedMatchRef.current) return;
      submittedMatchRef.current = true;

      const result =
        finalUserScore > finalOppScore
          ? "WIN"
          : finalUserScore === finalOppScore
          ? "DRAW"
          : "LOSE";

      try {
        const durationSeconds =
          battleStartedAtRef.current > 0
            ? Math.max(1, Math.round((Date.now() - battleStartedAtRef.current) / 1000))
            : undefined;
        const res = await fetch("/api/pvp/match-submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            opponent: matchedOpponentRef.current?.name || "Opponent Bot",
            userScore: finalUserScore,
            oppScore: finalOppScore,
            result,
            ...(durationSeconds !== undefined ? { durationSeconds } : {}),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          console.warn("Server rejected PvP match submission:", data?.error || res.status);
          setXpAwarded(0);
          setCoinsAwarded(0);
          setLevelUp(false);
          useNotificationStore.getState().addToast({
            type: "warning",
            title: "Chưa lưu được điểm thưởng PvP",
            message: data?.error || "Máy chủ tạm bận hoặc vượt giới hạn lượt đấu.",
          });
          return;
        }

        const finalXp = Number(data.data?.xpGained ?? 0);
        const finalCoins = Number(data.coinsAwarded ?? data.data?.coinsGained ?? 0);

        setXpAwarded(finalXp);
        setCoinsAwarded(finalCoins);
        setLevelUp(Boolean(data.levelUp || data.data?.levelUp));

        // Sync returned authoritative DB profile directly without double-firing /api/user/activity-award
        if (!data.guest && data.profile) {
          useUserStore.getState().updateUserStats({
            totalXp: data.profile.totalXp,
            level: data.profile.level,
            title: data.profile.title,
            coins: data.profile.coins,
            minutesStudied: data.profile.minutesStudied,
          });
          useUserStore.getState().syncStreak(true);
        }

        void loadMatchHistory();
      } catch (err) {
        console.warn("Failed to sync match result to server:", err);
        setXpAwarded(0);
        setCoinsAwarded(0);
        setLevelUp(false);
      }
    },
    [loadMatchHistory]
  );

  const handleNextQuestion = useCallback(
    (nextIdx: number) => {
      const activeQs = questionsRef.current;
      if (nextIdx === 0) {
        battleStartedAtRef.current = Date.now();
      }
      if (nextIdx >= activeQs.length) {
        clearAllTimers();
        const finalU = userScoreRef.current;
        const finalO = oppScoreRef.current;
        setGameState("results");
        if (finalU > finalO) {
          playPvPSound("victory");
        } else if (finalU < finalO) {
          playPvPSound("defeat");
        }
        void submitMatchResult(finalU, finalO);
        return;
      }

      setCurrentQuestionIndex(nextIdx);
      const settings = getDifficultySettings(difficulty);
      setTimer(settings.timeLimit);
      setMaxTimer(settings.timeLimit);
      answeredRef.current = false;
      setAnswered(false);
      setSelectedOptionId(null);
      setSpellingInput("");
      setUsedTileIndices([]);

      const currentPkg = activeQs[nextIdx];
      if (currentPkg?.question) {
        setScrambledLetters(
          Array.isArray(currentPkg.question.scrambledLetters) &&
            currentPkg.question.scrambledLetters.length > 0
            ? currentPkg.question.scrambledLetters
            : scrambleWord(currentPkg.question.word)
        );
        if (gameMode === "listening" && currentPkg.question.word) {
          playWordAudio(currentPkg.question.word);
        }
      }

      // Bot opposition only when not facing a real joined friend in Room mode
      if (!isRealPeerRoomRef.current) {
        setOpponentStatus("thinking");
        const delay = getAiDelay(difficulty);
        const isAiCorrect = getAiIsCorrect(difficulty);

        if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
        aiTimerRef.current = setTimeout(() => {
          setOpponentStatus(isAiCorrect ? "answered_correct" : "answered_incorrect");
          setOppResults((prev) => {
            const next = [...prev];
            next[nextIdx] = isAiCorrect;
            return next;
          });
          if (isAiCorrect) {
            oppScoreRef.current += 1;
            setOpponentScore(oppScoreRef.current);
          }
        }, delay);
      } else {
        setOpponentStatus("thinking");
      }
    },
    [difficulty, gameMode, playWordAudio, submitMatchResult, clearAllTimers]
  );

  // Round Timer Loop
  useEffect(() => {
    if (gameState !== "battle") return;

    if (roundTimerRef.current) clearInterval(roundTimerRef.current);
    roundTimerRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 4 && prev > 1) {
          playPvPSound("urgent_tick");
        }
        if (prev <= 1) {
          if (!answeredRef.current) {
            answeredRef.current = true;
            playPvPSound("incorrect");
            setAnswered(true);
            setUserResults((prevRes) => {
              const next = [...prevRes];
              next[currentQuestionIndex] = false;
              return next;
            });
            if (roomCode && isRealPeerRoomRef.current) {
              void fetch("/api/pvp/room", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "submit-progress",
                  code: roomCode,
                  questionIndex: currentQuestionIndex,
                }),
              }).catch(() => {});
            }
            if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
            advanceTimeoutRef.current = setTimeout(() => {
              handleNextQuestion(currentQuestionIndex + 1);
            }, 1100);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (roundTimerRef.current) {
        clearInterval(roundTimerRef.current);
        roundTimerRef.current = null;
      }
    };
  }, [gameState, currentQuestionIndex, roomCode, handleNextQuestion]);

  const handleSelectOption = useCallback(
    (optId: string, isCorrect: boolean, spelledAnswer?: string) => {
      if (answeredRef.current) return;
      answeredRef.current = true;
      setSelectedOptionId(optId);

      const finalizeOutcome = (resolvedCorrect: boolean, correctOptionId?: string | null) => {
        if (correctOptionId) {
          setQuestions((prev) =>
            prev.map((pkg, idx) =>
              idx === currentQuestionIndex
                ? {
                    ...pkg,
                    options: pkg.options.map((o) => ({
                      ...o,
                      isCorrect: o.id === correctOptionId,
                    })),
                  }
                : pkg
            )
          );
        }
        setAnswered(true);

        if (resolvedCorrect) {
          playPvPSound("correct");
          userScoreRef.current += 1;
          setUserScore(userScoreRef.current);
        } else {
          playPvPSound("incorrect");
        }

        setUserResults((prev) => {
          const next = [...prev];
          next[currentQuestionIndex] = resolvedCorrect;
          return next;
        });

        if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
        advanceTimeoutRef.current = setTimeout(() => {
          handleNextQuestion(currentQuestionIndex + 1);
        }, 1100);
      };

      if (roomCode && isRealPeerRoomRef.current) {
        void fetch("/api/pvp/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "submit-progress",
            code: roomCode,
            questionIndex: currentQuestionIndex,
            ...(optId && optId !== "spelling_opt" ? { selectedOptionId: optId } : {}),
            ...(typeof spelledAnswer === "string" ? { spelledAnswer } : {}),
          }),
        })
          .then(async (res) => {
            const data = await res.json().catch(() => null);
            const serverCorrect = res.ok && Boolean(data?.lastTurnResult?.isCorrect);
            const correctOptId =
              typeof data?.lastTurnResult?.correctOptionId === "string"
                ? data.lastTurnResult.correctOptionId
                : null;
            finalizeOutcome(serverCorrect, correctOptId);
          })
          .catch(() => {
            finalizeOutcome(false, null);
          });
        return;
      }

      finalizeOutcome(isCorrect, null);
    },
    [currentQuestionIndex, roomCode, handleNextQuestion]
  );

  const handleLetterClick = useCallback(
    (letter: string, tileIndex?: number) => {
      if (answeredRef.current) return;
      if (typeof tileIndex === "number" && usedTileIndices.includes(tileIndex)) return;

      const resolvedIdx =
        typeof tileIndex === "number"
          ? tileIndex
          : scrambledLetters.findIndex((ch, i) => ch === letter && !usedTileIndices.includes(i));
      if (resolvedIdx === -1) return;

      const nextUsed = [...usedTileIndices, resolvedIdx];
      const nextVal = spellingInput + letter;
      setUsedTileIndices(nextUsed);
      setSpellingInput(nextVal);

      const currentQ = questionsRef.current[currentQuestionIndex]?.question;
      const targetWord = normalizeWordForCheck(currentQ?.word || "");
      const targetLength = currentQ?.wordLength ?? targetWord.length;
      if (targetLength > 0 && nextVal.length === targetLength) {
        const localCorrect = isRealPeerRoomRef.current
          ? false
          : normalizeWordForCheck(nextVal) === targetWord;
        handleSelectOption("spelling_opt", localCorrect, nextVal);
      }
    },
    [usedTileIndices, scrambledLetters, spellingInput, currentQuestionIndex, handleSelectOption]
  );

  const handleRemoveLastLetter = useCallback(() => {
    if (answeredRef.current || spellingInput.length === 0) return;
    setSpellingInput((prev) => prev.slice(0, -1));
    setUsedTileIndices((prev) => prev.slice(0, -1));
  }, [spellingInput.length]);

  const beginCountdownAndBattle = useCallback(
    (gameQs: QuestionPackage[], opponent: Opponent, isPeerRoom: boolean) => {
      clearAllTimers();
      submittedMatchRef.current = false;
      isRealPeerRoomRef.current = isPeerRoom;
      questionsRef.current = gameQs;
      matchedOpponentRef.current = opponent;

      setQuestions(gameQs);
      setMatchedOpponent(opponent);
      setUserResults(Array(gameQs.length).fill(null));
      setOppResults(Array(gameQs.length).fill(null));
      userScoreRef.current = 0;
      oppScoreRef.current = 0;
      setUserScore(0);
      setOpponentScore(0);
      setXpAwarded(0);
      setCoinsAwarded(0);
      setLevelUp(false);

      setGameState("starting_count");
      setRoomCountdown(3);

      countdownIntervalRef.current = setInterval(() => {
        setRoomCountdown((c) => {
          if (c <= 1) {
            if (countdownIntervalRef.current) {
              clearInterval(countdownIntervalRef.current);
              countdownIntervalRef.current = null;
            }
            setGameState("battle");
            handleNextQuestion(0);
            return 0;
          }
          playPvPSound("tick");
          return c - 1;
        });
      }, 1000);
    },
    [clearAllTimers, handleNextQuestion]
  );

  const startMatch = useCallback(() => {
    clearAllTimers();
    setRoomError(null);
    setGameState("searching");
    setSearchTime(0);
    setMatchedOpponent(null);

    searchTimerRef.current = setInterval(() => {
      setSearchTime((t) => t + 1);
    }, 1000);

    searchDoneTimeoutRef.current = setTimeout(() => {
      if (searchTimerRef.current) {
        clearInterval(searchTimerRef.current);
        searchTimerRef.current = null;
      }
      const chosenOpp = MOCK_OPPONENTS[Math.floor(Math.random() * MOCK_OPPONENTS.length)];
      playPvPSound("match_found");
      const gameQs = prepareMatchQuestions(difficulty);
      beginCountdownAndBattle(gameQs, chosenOpp, false);
    }, 1300);
  }, [clearAllTimers, difficulty, beginCountdownAndBattle]);

  const startRoomPolling = useCallback(
    (code: string, amHost: boolean) => {
      if (roomPollRef.current) clearInterval(roomPollRef.current);
      roomPollRef.current = setInterval(async () => {
        try {
          const res = await fetch("/api/pvp/room", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "get", code }),
          });
          if (!res.ok) return;
          const data = await res.json();
          const room = data?.room;
          if (!room) return;

          if (room.guestName) {
            setRoomGuestName(room.guestName);
          } else {
            setRoomGuestName(null);
          }

          if (amHost && room.guestId && room.guestName) {
            matchedOpponentRef.current = {
              name: room.guestName,
              avatarEmoji: room.guestAvatar || "",
              level: room.guestLevel || 1,
              title: "Đối thủ 1v1",
            };
          }

          // Sync Guest when Host starts
          if (!amHost && (room.status === "STARTING" || room.status === "BATTLE")) {
            setGameState((curr) => {
              if (curr === "room_created") {
                const hostOpp: Opponent = {
                  name: room.hostName || "Chủ phòng",
                  avatarEmoji: room.hostAvatar || "🦊",
                  level: room.hostLevel || 1,
                  title: "Chủ phòng",
                };
                const roomQs =
                  Array.isArray(room.questions) && room.questions.length > 0
                    ? (room.questions as QuestionPackage[])
                    : prepareMatchQuestions(room.difficulty || "medium");
                beginCountdownAndBattle(roomQs, hostOpp, true);
              }
              return curr;
            });
          }

          // Sync Peer Score & Progress during real room battle
          if (room.status === "BATTLE" || room.status === "FINISHED") {
            const peerScore = amHost ? room.guestScore ?? 0 : room.hostScore ?? 0;
            const peerRes = amHost ? room.guestResults : room.hostResults;
            oppScoreRef.current = peerScore;
            setOpponentScore(peerScore);
            if (Array.isArray(peerRes)) {
              setOppResults(peerRes);
            }
          }
        } catch {
          // Ignore transient polling hiccups
        }
      }, 1500);
    },
    [beginCountdownAndBattle]
  );

  const handleCreateRoom = useCallback(async () => {
    setRoomError(null);
    setIsRoomLoading(true);
    try {
      const fallbackQs = prepareMatchQuestions(difficulty);
      const res = await fetch("/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          gameMode,
          difficulty,
          userName: user?.fullName || "Chủ phòng",
          userAvatar: user?.avatarEmoji || "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.room?.code) {
        setRoomError(data?.error || "Không thể tạo phòng đấu lúc này.");
        return;
      }

      const resolvedQs =
        Array.isArray(data.room.questions) && data.room.questions.length > 0
          ? (data.room.questions as QuestionPackage[])
          : fallbackQs;

      setRoomCode(data.room.code);
      setRoomGuestName(null);
      setIsHost(true);
      questionsRef.current = resolvedQs;
      setQuestions(resolvedQs);
      setGameState("room_created");
      startRoomPolling(data.room.code, true);
    } catch {
      setRoomError("Lỗi kết nối máy chủ khi tạo phòng.");
    } finally {
      setIsRoomLoading(false);
    }
  }, [difficulty, gameMode, user?.fullName, user?.avatarEmoji, startRoomPolling]);

  const handleJoinRoom = useCallback(async () => {
    const cleanCode = roomCodeInput.trim();
    if (!cleanCode) return;

    setRoomError(null);
    setIsRoomLoading(true);
    try {
      const res = await fetch("/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "join",
          code: cleanCode,
          userName: user?.fullName || "Học viên",
          userAvatar: user?.avatarEmoji || "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.room) {
        setRoomError(data?.error || "Mã phòng không tồn tại hoặc đã hết hạn.");
        return;
      }

      const joinedRoom = data.room;
      const amHost = data.role === "host";
      setRoomCode(joinedRoom.code);
      setIsHost(amHost);
      setRoomGuestName(joinedRoom.guestName || user?.fullName || "Bạn");
      setGameMode(joinedRoom.gameMode || gameMode);
      setDifficulty(joinedRoom.difficulty || difficulty);
      setGameState("room_created");
      startRoomPolling(joinedRoom.code, amHost);
    } catch {
      setRoomError("Không thể kết nối phòng đấu. Vui lòng thử lại.");
    } finally {
      setIsRoomLoading(false);
    }
  }, [roomCodeInput, user?.fullName, user?.avatarEmoji, gameMode, difficulty, startRoomPolling]);

  const handleHostStartRoom = useCallback(async () => {
    if (!roomCode) {
      startMatch();
      return;
    }

    // If a real guest has joined, transition shared room via server; else start AI sparring immediately
    if (roomGuestName) {
      try {
        await fetch("/api/pvp/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "start", code: roomCode }),
        });
      } catch {}
      const peerOpp: Opponent = matchedOpponentRef.current || {
        name: roomGuestName,
        avatarEmoji: "",
        level: 1,
        title: "Đối thủ 1v1",
      };
      beginCountdownAndBattle(questionsRef.current, peerOpp, true);
      startRoomPolling(roomCode, true);
    } else {
      const chosenOpp = MOCK_OPPONENTS[Math.floor(Math.random() * MOCK_OPPONENTS.length)];
      beginCountdownAndBattle(questionsRef.current, chosenOpp, false);
    }
  }, [roomCode, roomGuestName, startMatch, beginCountdownAndBattle, startRoomPolling]);

  const handleCopyCode = useCallback(() => {
    if (!roomCode) return;
    navigator.clipboard.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }, [roomCode]);

  const handleGiveUp = useCallback(() => {
    clearAllTimers();
    const minWinningOpp = Math.max(oppScoreRef.current, userScoreRef.current + 1);
    oppScoreRef.current = minWinningOpp;
    setOpponentScore(minWinningOpp);
    playPvPSound("defeat");
    setGameState("results");
    void submitMatchResult(userScoreRef.current, minWinningOpp);
  }, [clearAllTimers, submitMatchResult]);

  const handleCancelLobbyAction = useCallback(() => {
    clearAllTimers();
    if (roomCode) {
      void fetch("/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "leave", code: roomCode }),
      }).catch(() => {});
    }
    setRoomCode(null);
    setRoomGuestName(null);
    setIsHost(false);
    setGameState("lobby");
  }, [clearAllTimers, roomCode]);

  const handleRematch = useCallback(() => {
    if (matchType === "room" && roomCode && isHost) {
      void handleHostStartRoom();
    } else {
      startMatch();
    }
  }, [matchType, roomCode, isHost, handleHostStartRoom, startMatch]);

  const handleReturnLobby = useCallback(() => {
    handleCancelLobbyAction();
  }, [handleCancelLobbyAction]);

  return {
    matchType,
    setMatchType,
    gameState,
    setGameState,
    difficulty,
    setDifficulty,
    gameMode,
    setGameMode,
    roomCodeInput,
    setRoomCodeInput,
    roomCode,
    isHost,
    isRoomLoading,
    roomError,
    setRoomError,
    copiedCode,
    roomCountdown,
    roomGuestName,
    searchTime,
    matchedOpponent,
    questions,
    currentQuestionIndex,
    timer,
    maxTimer,
    answered,
    selectedOptionId,
    userScore,
    opponentScore,
    userResults,
    oppResults,
    opponentStatus,
    spellingInput,
    setSpellingInput,
    scrambledLetters,
    usedTileIndices,
    xpAwarded,
    coinsAwarded,
    levelUp,
    startMatch,
    handleCreateRoom,
    handleJoinRoom,
    handleHostStartRoom,
    handleCopyCode,
    handleSelectOption,
    handleLetterClick,
    handleRemoveLastLetter,
    handleGiveUp,
    handleCancelLobbyAction,
    handleRematch,
    handleReturnLobby,
    playWordAudio,
    matchStats,
    recentMatches,
    isLoadingHistory,
    loadMatchHistory,
  };
}
