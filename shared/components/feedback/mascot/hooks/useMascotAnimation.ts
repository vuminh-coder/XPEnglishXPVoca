"use client";

import { useEffect, useRef, useState } from "react";
import type { MascotAction } from "../types";

export interface UseMascotAnimationInput {
  /** Context-derived base study pose (e.g. "idle", "writing", "curious", "reading") */
  baseAction?: MascotAction;
  /** Audio playback pulse (Bot speaking out) */
  isSpeaking?: boolean;
  /** Active microphone recording (Learner speaking in) */
  isRecording?: boolean;
  /** Whether current round/question has been submitted */
  isAnswered?: boolean;
  /** Correctness of submitted answer */
  isCorrect?: boolean;
  /** Current consecutive streak/combo count */
  comboCount?: number;
  /** Active hint drawer or hint button toggle */
  isHintVisible?: boolean;
  /** Number of consecutive mistakes on current round */
  mistakeCount?: number;
  /** Identifier that resets timers when moving to a new item/question */
  roundKey?: string | number;
  /** Enable playful back-and-forth waiting walk after initial idle settle (0 disables) */
  idlePacingMs?: number;
  /** Enable automatic transition to thinking after idleThinkingMs of inactivity */
  idleThinkingMs?: number;
  /** Duration of initial brief oops recoil before comforting encourage state */
  oopsDurationMs?: number;
  /** Enable brief waving greet on initial mount */
  greetOnMount?: boolean;
}

/**
 * Priority-driven Companion Mascot State Machine (5 priority levels, zero conflicting animations,
 * leak-free timer cleanup on unmount or question switch).
 * While waiting for the learner's answer (`baseAction === "idle"`):
 * settles calmly -> waddles playfully left/right (`pacing`) -> reflects (`thinking`).
 */
export function useMascotAnimation({
  baseAction = "idle",
  isSpeaking = false,
  isRecording = false,
  isAnswered = false,
  isCorrect = false,
  comboCount = 0,
  isHintVisible = false,
  mistakeCount = 0,
  roundKey,
  idlePacingMs = 2000,
  idleThinkingMs = 11500,
  oopsDurationMs = 550,
  greetOnMount = false,
}: UseMascotAnimationInput): MascotAction {
  const [isGreeting, setIsGreeting] = useState(greetOnMount);
  const [settledWrongKey, setSettledWrongKey] = useState<string | null>(null);
  const [pacedIdleKey, setPacedIdleKey] = useState<string | null>(null);
  const [timedOutIdleKey, setTimedOutIdleKey] = useState<string | null>(null);

  const oopsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const paceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const thinkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const greetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeWrongKey =
    isAnswered && !isCorrect ? `${String(roundKey ?? "current")}:${mistakeCount}` : null;
  const activeWaitingKey =
    !isAnswered &&
    !isRecording &&
    !isSpeaking &&
    baseAction === "idle"
      ? String(roundKey ?? "current")
      : null;

  // Brief greeting wave on initial mount
  useEffect(() => {
    if (!greetOnMount) return;
    greetTimerRef.current = setTimeout(() => setIsGreeting(false), 1200);
    return () => {
      if (greetTimerRef.current) clearTimeout(greetTimerRef.current);
    };
  }, [greetOnMount]);

  // Brief oops recoil (starts on frame 0ms) -> smooth transition to warm encourage
  useEffect(() => {
    if (oopsTimerRef.current) {
      clearTimeout(oopsTimerRef.current);
      oopsTimerRef.current = null;
    }

    if (!activeWrongKey) {
      const clearId = setTimeout(() => setSettledWrongKey(null), 0);
      return () => clearTimeout(clearId);
    }

    oopsTimerRef.current = setTimeout(() => {
      setSettledWrongKey(activeWrongKey);
    }, oopsDurationMs);

    return () => {
      if (oopsTimerRef.current) clearTimeout(oopsTimerRef.current);
    };
  }, [activeWrongKey, oopsDurationMs]);

  // Gentle idle settle -> playful pacing/waddling back and forth while waiting for choice
  useEffect(() => {
    if (paceTimerRef.current) {
      clearTimeout(paceTimerRef.current);
      paceTimerRef.current = null;
    }

    if (!activeWaitingKey || idlePacingMs <= 0) {
      const clearId = setTimeout(() => setPacedIdleKey(null), 0);
      return () => clearTimeout(clearId);
    }

    paceTimerRef.current = setTimeout(() => {
      setPacedIdleKey(activeWaitingKey);
    }, idlePacingMs);

    return () => {
      if (paceTimerRef.current) clearTimeout(paceTimerRef.current);
    };
  }, [activeWaitingKey, idlePacingMs]);

  // Extended inactivity -> curious thinking cue
  useEffect(() => {
    if (thinkTimerRef.current) {
      clearTimeout(thinkTimerRef.current);
      thinkTimerRef.current = null;
    }

    if (!activeWaitingKey || idleThinkingMs <= 0) {
      const clearId = setTimeout(() => setTimedOutIdleKey(null), 0);
      return () => clearTimeout(clearId);
    }

    thinkTimerRef.current = setTimeout(() => {
      setTimedOutIdleKey(activeWaitingKey);
    }, idleThinkingMs);

    return () => {
      if (thinkTimerRef.current) clearTimeout(thinkTimerRef.current);
    };
  }, [activeWaitingKey, idleThinkingMs]);

  const isOopsActive = Boolean(activeWrongKey && settledWrongKey !== activeWrongKey);
  const isPacingIdle = Boolean(activeWaitingKey && pacedIdleKey === activeWaitingKey);
  const isThinkingIdle = Boolean(activeWaitingKey && timedOutIdleKey === activeWaitingKey);

  // ── 5-Tier Strict Priority Resolution ──
  // 1. Answered Correct / Streak Celebration
  if (isAnswered && isCorrect) {
    return comboCount >= 3 ? "celebrating" : "happy";
  }

  // 2. Answered Wrong (Oops -> Encourage/Hint) or Explicit Hint
  if (isAnswered && !isCorrect) {
    if (isOopsActive) return "oops";
    return mistakeCount >= 2 ? "giving_hint" : "encourage";
  }
  if (isHintVisible) {
    return "giving_hint";
  }

  // 3. Learner Recording Mic vs Bot Speaking Audio (Strictly Separate)
  if (isRecording) return "recording";
  if (isSpeaking) return "speaking";

  // 4. Active Contextual Poses / Greeting / Extended Thinking
  if (isGreeting) return "waving";
  if (baseAction !== "idle") return baseAction;
  if (isThinkingIdle) return "thinking";

  // 5. Playful Waiting Walk ("đi đi lại lại" when waiting) vs Calm Breath Idle
  if (isPacingIdle) return "pacing";
  return "idle";
}
