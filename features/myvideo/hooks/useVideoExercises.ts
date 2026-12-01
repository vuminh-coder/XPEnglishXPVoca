"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { YouTubeVideoItem, useVideoStore } from "@/stores/videoStore";
import {
  checkEquivalenceMatch,
  analyzeNearMissFeedback,
} from "@/features/listening/utils/dictationEngine";

export type VideoExerciseSkill =
  | "vocab"
  | "grammar"
  | "listening"
  | "speaking"
  | "reading"
  | "writing"
  | "dictation"
  | "shadowing";

export interface UseVideoExercisesProps {
  activeVideo: YouTubeVideoItem | null;
  activeSubIndex: number;
  jumpToSubtitleIndex: (index: number) => void;
  updateProgress: (id: string, progress: number) => void;
  awardXp: (amount: number, skill?: VideoExerciseSkill) => void;
  addToast: (toast: { type: "info" | "success" | "warning" | "error"; title: string; message: string }) => void;
  userId?: string | null;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: any) => void) | null;
  start: () => void;
  stop: () => void;
}

/**
 * Resolves the real dictation target word inside `textEn`.
 * Prevents placeholder fallbacks (e.g. "vocabulary") from creating an un-blankable sentence.
 */
export function resolveEffectiveDictationWord(textEn: string, candidate?: string): string {
  const sentence = (textEn || "").trim();
  if (!sentence) return "";

  const cleanCandidate = (candidate || "").trim();
  if (cleanCandidate) {
    const escaped = cleanCandidate.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (
      new RegExp(`\\b${escaped}\\b`, "i").test(sentence) ||
      sentence.toLowerCase().includes(cleanCandidate.toLowerCase())
    ) {
      return cleanCandidate;
    }
  }

  const tokens = sentence
    .replace(/[^a-zA-Z'\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^'+|'+$/g, ""))
    .filter(Boolean);

  if (tokens.length === 0) return cleanCandidate;
  const sorted = [...tokens].sort((a, b) => b.length - a.length);
  return sorted[0];
}

function readStoredSet(key: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function writeStoredSet(key: string, setVal: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    const arr = Array.from(setVal).slice(-500);
    localStorage.setItem(key, JSON.stringify(arr));
  } catch {}
}

export function useVideoExercises({
  activeVideo,
  activeSubIndex,
  jumpToSubtitleIndex,
  updateProgress,
  awardXp,
  addToast,
  userId,
}: UseVideoExercisesProps) {
  const uid = userId?.trim() || "local_user";
  const dictRewardStorageKey = `xp_voca_video_dict_rewards_${uid}`;
  const shadowRewardStorageKey = `xp_voca_video_shadow_rewards_${uid}`;
  const completedCuesStorageKey = `xp_voca_video_dict_done_${uid}`;

  const [currentSubIndex, setCurrentSubIndexState] = useState(() => {
    if (activeVideo?.id) {
      return useVideoStore.getState().session.videoExercisePositions[activeVideo.id] || 0;
    }
    return 0;
  });

  const currentVideoIdRef = useRef<string | null>(activeVideo?.id || null);

  // Sync saved position cleanly when activeVideo changes WITHOUT overwriting new video with stale index
  useEffect(() => {
    const nextVideoId = activeVideo?.id || null;
    if (nextVideoId && nextVideoId !== currentVideoIdRef.current) {
      currentVideoIdRef.current = nextVideoId;
      const savedPos =
        useVideoStore.getState().session.videoExercisePositions[nextVideoId] ||
        activeVideo?.lastSubIndex ||
        0;
      const maxValidIdx = Math.max(0, (activeVideo?.subtitles?.length || 1) - 1);
      setCurrentSubIndexState(Math.max(0, Math.min(savedPos, maxValidIdx)));
    } else if (!nextVideoId) {
      currentVideoIdRef.current = null;
      setCurrentSubIndexState(0);
    }
  }, [activeVideo?.id, activeVideo?.lastSubIndex, activeVideo?.subtitles?.length]);

  const setCurrentSubIndex = useCallback(
    (updater: number | ((prev: number) => number)) => {
      setCurrentSubIndexState((prev) => {
        const nextIdx = typeof updater === "function" ? updater(prev) : updater;
        const vidId = currentVideoIdRef.current;
        if (vidId && nextIdx >= 0) {
          useVideoStore.getState().setVideoExercisePosition(vidId, nextIdx);
        }
        return nextIdx;
      });
    },
    []
  );

  const [dictationInput, setDictationInput] = useState("");
  const [dictationAnswered, setDictationAnswered] = useState(false);
  const [dictationCorrect, setDictationCorrect] = useState<boolean | null>(null);
  const [nearMissFeedback, setNearMissFeedback] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Shadowing Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [shadowingScore, setShadowingScore] = useState<number | null>(null);
  const [waveformBars, setWaveformBars] = useState<number[]>([40, 65, 30, 85, 50, 95, 70, 45, 60]);
  const speechRecognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const recordedTranscriptRef = useRef<string>("");

  const rewardedDictationKeysRef = useRef<Set<string>>(readStoredSet(dictRewardStorageKey));
  const rewardedShadowingKeysRef = useRef<Set<string>>(readStoredSet(shadowRewardStorageKey));
  const completedCuesRef = useRef<Set<string>>(readStoredSet(completedCuesStorageKey));

  useEffect(() => {
    rewardedDictationKeysRef.current = readStoredSet(dictRewardStorageKey);
    rewardedShadowingKeysRef.current = readStoredSet(shadowRewardStorageKey);
    completedCuesRef.current = readStoredSet(completedCuesStorageKey);
  }, [dictRewardStorageKey, shadowRewardStorageKey, completedCuesStorageKey]);

  // Reset exercise inputs/verdicts whenever sentence or video changes
  useEffect(() => {
    setDictationInput("");
    setDictationAnswered(false);
    setDictationCorrect(null);
    setNearMissFeedback(null);
    setShowHint(false);
    setShadowingScore(null);
  }, [activeVideo?.id, currentSubIndex]);

  // Waveform animation during recording
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    if (isRecording) {
      timer = setInterval(() => {
        setWaveformBars(
          Array.from({ length: 9 }, () => Math.floor(Math.random() * 70) + 30)
        );
      }, 120);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRecording]);

  // Dictation Check Answer (uses equivalence + near-miss feedback + persistent anti-farming)
  const handleCheckDictation = useCallback(() => {
    if (!activeVideo || dictationAnswered) return;
    const currentSub = activeVideo.subtitles[currentSubIndex];
    if (!currentSub) return;

    const effectiveTargetWord = resolveEffectiveDictationWord(
      currentSub.textEn,
      currentSub.dictationWord
    );
    const trimmedInput = dictationInput.trim();
    const userClean = trimmedInput.toLowerCase().replace(/[^a-z0-9]/g, "");
    const targetClean = effectiveTargetWord.trim().toLowerCase().replace(/[^a-z0-9]/g, "");

    const isRight =
      Boolean(targetClean) &&
      (userClean === targetClean || checkEquivalenceMatch(trimmedInput, effectiveTargetWord));

    setDictationAnswered(true);
    setDictationCorrect(isRight);

    if (!isRight) {
      const analysis = analyzeNearMissFeedback(trimmedInput, effectiveTargetWord);
      setNearMissFeedback(
        analysis.isNearMiss ? analysis.hintLabel || analysis.reason || null : null
      );
      return;
    }

    setNearMissFeedback(null);
    const rewardKey = `${activeVideo.id}:${currentSubIndex}`;
    const isFirstReward = !rewardedDictationKeysRef.current.has(rewardKey);
    if (isFirstReward) {
      rewardedDictationKeysRef.current.add(rewardKey);
      writeStoredSet(dictRewardStorageKey, rewardedDictationKeysRef.current);
      awardXp(20, "dictation");
    }

    completedCuesRef.current.add(rewardKey);
    writeStoredSet(completedCuesStorageKey, completedCuesRef.current);

    const completedCount = Array.from(completedCuesRef.current).filter((k) =>
      k.startsWith(`${activeVideo.id}:`)
    ).length;
    const totalCues = Math.max(1, activeVideo.subtitles.length);
    const ratioPercent = Math.round((completedCount / totalCues) * 100);
    const cappedProgress =
      completedCount >= totalCues ? 100 : Math.min(99, Math.max(1, ratioPercent));
    updateProgress(activeVideo.id, cappedProgress);

    addToast({
      type: "success",
      title: isFirstReward ? "Chính xác! +20 XP" : "Chính xác!",
      message: `Bạn đã nghe đúng từ "${effectiveTargetWord}"!`,
    });
  }, [
    activeVideo,
    dictationAnswered,
    currentSubIndex,
    dictationInput,
    dictRewardStorageKey,
    completedCuesStorageKey,
    awardXp,
    updateProgress,
    addToast,
  ]);

  const handleNextDictation = useCallback(() => {
    if (!activeVideo) return;
    const nextIdx = currentSubIndex + 1;
    if (nextIdx < activeVideo.subtitles.length) {
      setDictationInput("");
      setDictationAnswered(false);
      setDictationCorrect(null);
      setNearMissFeedback(null);
      setShowHint(false);
      useVideoStore.getState().setVideoExercisePosition(activeVideo.id, nextIdx);
      setCurrentSubIndexState(nextIdx);
      jumpToSubtitleIndex(nextIdx);
    } else {
      const completedCount = Array.from(completedCuesRef.current).filter((k) =>
        k.startsWith(`${activeVideo.id}:`)
      ).length;
      const minRequired = Math.max(1, Math.ceil(activeVideo.subtitles.length * 0.5));
      if (completedCount >= minRequired) {
        updateProgress(activeVideo.id, 100);
        addToast({
          type: "success",
          title: "Hoàn thành Dictation!",
          message: `Bạn đã hoàn tất ${completedCount}/${activeVideo.subtitles.length} câu chép chính tả!`,
        });
      } else {
        addToast({
          type: "info",
          title: "Đã tới câu cuối!",
          message: `Bạn mới hoàn thành ${completedCount}/${activeVideo.subtitles.length} câu. Hãy điền ít nhất ${minRequired} câu để hoàn tất 100%!`,
        });
      }
    }
  }, [activeVideo, currentSubIndex, jumpToSubtitleIndex, updateProgress, addToast]);

  // Shadowing Toggle
  const toggleShadowingRecord = useCallback(() => {
    if (isRecording) {
      setIsRecording(false);
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch {}
        speechRecognitionRef.current = null;
      }

      const targetSentence =
        activeVideo?.subtitles[activeSubIndex]?.textEn ||
        activeVideo?.subtitles[currentSubIndex]?.textEn ||
        "";

      const spoken = recordedTranscriptRef.current.trim();
      if (!spoken) {
        setShadowingScore(0);
        addToast({
          type: "warning",
          title: "Chưa thu được giọng nói",
          message: "Micro chưa nhận được giọng nói tiếng Anh của bạn. Hãy thử đọc rõ hơn nhé!",
        });
        return;
      }

      const normalize = (s: string) =>
        s
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, "")
          .split(/\s+/)
          .filter(Boolean);
      const targetWords = normalize(targetSentence);
      const spokenWords = normalize(spoken);

      let matchedCount = 0;
      const remainingTargetWords = [...targetWords];
      for (const sw of spokenWords) {
        const idx = remainingTargetWords.indexOf(sw);
        if (idx !== -1) {
          matchedCount++;
          remainingTargetWords.splice(idx, 1);
        }
      }

      const wordAccuracy = targetWords.length > 0 ? matchedCount / targetWords.length : 0;
      const lengthRatio =
        targetWords.length > 0
          ? Math.max(0, 1 - Math.abs(spokenWords.length - targetWords.length) / targetWords.length)
          : 0;

      const calculatedScore =
        matchedCount === 0
          ? 0
          : Math.min(100, Math.round((wordAccuracy * 0.75 + lengthRatio * 0.25) * 100));

      setShadowingScore(calculatedScore);
      const activeIdx = activeVideo?.subtitles[activeSubIndex] ? activeSubIndex : currentSubIndex;
      const shadowKey = `${activeVideo?.id || "video"}:${activeIdx}`;
      const isEligible = matchedCount > 0 && calculatedScore >= 50;
      const isFirstReward = isEligible && !rewardedShadowingKeysRef.current.has(shadowKey);
      const xpEarned = !isEligible ? 0 : calculatedScore >= 75 ? 15 : 5;

      if (isFirstReward && xpEarned > 0) {
        rewardedShadowingKeysRef.current.add(shadowKey);
        writeStoredSet(shadowRewardStorageKey, rewardedShadowingKeysRef.current);
        awardXp(xpEarned, "shadowing");
      }

      addToast({
        type: calculatedScore >= 70 ? "success" : calculatedScore >= 50 ? "info" : "warning",
        title:
          isFirstReward && xpEarned > 0
            ? `Phát âm đạt ${calculatedScore}%! (+${xpEarned} XP)`
            : `Phát âm đạt ${calculatedScore}%!`,
        message: `Bạn vừa đọc: "${spoken}". ${
          calculatedScore >= 70
            ? "Rất chuẩn xác!"
            : calculatedScore >= 50
            ? "Khá tốt, hãy đọc thêm để chuẩn hơn!"
            : "Độ khớp chưa đủ 50% để nhận XP — hãy nghe lại câu mẫu và thử lại!"
        }`,
      });
    } else {
      recordedTranscriptRef.current = "";
      setShadowingScore(null);

      if (typeof window !== "undefined") {
        const SpeechRec =
          (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        if (SpeechRec) {
          try {
            const rec = new SpeechRec();
            rec.lang = "en-US";
            rec.continuous = true;
            rec.interimResults = true;
            rec.onresult = (event: any) => {
              let fullText = "";
              for (let i = 0; i < event.results.length; i++) {
                fullText += event.results[i][0].transcript + " ";
              }
              recordedTranscriptRef.current = fullText;
            };
            rec.start();
            speechRecognitionRef.current = rec;
            setIsRecording(true);
            return;
          } catch {}
        }
      }

      addToast({
        type: "warning",
        title: "Trình duyệt chưa hỗ trợ thu âm",
        message: "Tính năng Web Speech API chưa khả dụng trên trình duyệt này (khuyên dùng Chrome/Edge).",
      });
    }
  }, [
    isRecording,
    activeVideo,
    activeSubIndex,
    currentSubIndex,
    shadowRewardStorageKey,
    awardXp,
    addToast,
  ]);

  // Cleanup SpeechRecognition on unmount to release microphone
  useEffect(() => {
    return () => {
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch {}
        speechRecognitionRef.current = null;
      }
    };
  }, []);

  const resetExercises = useCallback(() => {
    setCurrentSubIndex(0);
    setDictationInput("");
    setDictationAnswered(false);
    setDictationCorrect(null);
    setNearMissFeedback(null);
    setShowHint(false);
    setShadowingScore(null);
  }, [setCurrentSubIndex]);

  return {
    currentSubIndex,
    setCurrentSubIndex,
    dictationInput,
    setDictationInput,
    dictationAnswered,
    setDictationAnswered,
    dictationCorrect,
    setDictationCorrect,
    nearMissFeedback,
    showHint,
    setShowHint,
    handleCheckDictation,
    handleNextDictation,
    isRecording,
    shadowingScore,
    waveformBars,
    toggleShadowingRecord,
    resetExercises,
  };
}
