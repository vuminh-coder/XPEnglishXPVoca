"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Shared non-blocking speaking pulse timer so any practice/game prompt can animate
 * the 3D mascot while TTS audio plays cleanly without leaking timeouts on unmount.
 */
export function useMascotSpeakingPulse(durationMs: number = 1350) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerSpeaking = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsSpeaking(true);
    timerRef.current = setTimeout(() => {
      setIsSpeaking(false);
    }, durationMs);
  }, [durationMs]);

  return { isSpeaking, triggerSpeaking };
}
