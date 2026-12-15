/**
 * Ultimate Mobile Web Audio & Speech Synthesis Engine
 * Solves iOS/Android WebKit Autoplay policies, Web Audio Context suspension,
 * Garbage Collection bug, User Gesture Token Loss, and SpeechSynthesis freezes.
 */

import { speakLessonText, stopTTS, type SpeakOptions } from "./ttsEngine";
export { stopTTS };

const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

let sharedAudioContext: AudioContext | null = null;
let sharedPlaybackAudio: HTMLAudioElement | null = null;
let isSharedAudioElementPrimed = false;
let globalUnlockListenersAttached = false;

// Global reference to prevent iOS Safari Garbage Collection from destroying active utterance
if (typeof window !== "undefined") {
  (window as any)._activeUtterance = null;
  (window as any)._activeAudio = null;
}

/**
 * Reliable mobile/tablet browser detection (covers Android Chrome, iOS Chrome/Safari, iPadOS).
 */
export function isMobileBrowser(): boolean {
  if (typeof window === "undefined") return false;
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  const isTouchMac =
    typeof navigator !== "undefined" &&
    navigator.maxTouchPoints > 1 &&
    /Macintosh/i.test(ua);
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
    isTouchMac ||
    window.innerWidth < 768
  );
}

/**
 * Return (or lazily create) a single reusable AudioContext across the entire app session
 * so hardware audio slots are never leaked.
 */
export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext || sharedAudioContext.state === "closed") {
    try {
      sharedAudioContext = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedAudioContext;
}

/**
 * Return (or lazily create) a single reusable HTMLAudioElement for TTS playback.
 * Reusing the same element preserves the user-gesture unlock grant on Mobile Chrome/WebKit.
 */
export function getSharedPlaybackAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined" || typeof Audio === "undefined") return null;
  if (!sharedPlaybackAudio) {
    const audio = new Audio();
    audio.preload = "auto";
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("webkit-playsinline", "true");
    sharedPlaybackAudio = audio;
  }
  return sharedPlaybackAudio;
}

/**
 * Synchronously prime the shared HTMLAudioElement inside an active user gesture
 * when playback needs to start asynchronously (e.g. fallback or Web Speech timeout).
 */
let primeSeq = 0;

export function primeSharedPlaybackAudio(): void {
  const audio = getSharedPlaybackAudio();
  if (!audio || isSharedAudioElementPrimed) return;

  // Do not interrupt if caller is actively playing real content on the shared element
  if (!audio.paused && audio.currentSrc && audio.currentSrc !== SILENT_WAV_DATA_URI) {
    isSharedAudioElementPrimed = true;
    return;
  }

  const currentPrimeSeq = ++primeSeq;

  try {
    audio.muted = true;
    audio.src = SILENT_WAV_DATA_URI;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          isSharedAudioElementPrimed = true;
          // Guard against racing with a synchronous click handler that already assigned real TTS src
          if (primeSeq === currentPrimeSeq && audio.src === SILENT_WAV_DATA_URI) {
            try {
              audio.pause();
              audio.currentTime = 0;
            } catch {}
            audio.muted = false;
          }
        })
        .catch(() => {
          if (audio.src === SILENT_WAV_DATA_URI) {
            audio.muted = false;
          }
        });
    } else {
      isSharedAudioElementPrimed = true;
      audio.muted = false;
    }
  } catch {
    audio.muted = false;
  }
}

export function cancelPendingPrime(): void {
  primeSeq += 1;
}

export function markSharedAudioPrimed(): void {
  isSharedAudioElementPrimed = true;
  cancelPendingPrime();
}

// Backward-compatible aliases
export const getSharedAudioElement = getSharedPlaybackAudio;
export const primeSharedAudioElement = primeSharedPlaybackAudio;

/**
 * Unlock Web Audio, SpeechSynthesis, and shared HTMLAudioElement synchronously on user gesture.
 * Never locks permanently on scroll-only touches where AudioContext stays suspended.
 */
export function unlockMobileAudio(): boolean {
  if (typeof window === "undefined") return false;

  let unlocked = false;

  try {
    // 1. Resume singleton Web Audio Context & play 1-sample silent buffer
    const ctx = getSharedAudioContext();
    if (ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      if (ctx.state === "running") {
        unlocked = true;
      }

      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      } catch {}
    }

    // 2. Warm up SpeechSynthesis safely
    if ("speechSynthesis" in window) {
      try {
        const synth = window.speechSynthesis;
        if (synth.paused) {
          synth.resume();
        }
        synth.getVoices();
      } catch {}
    }
  } catch (err) {
    console.warn("Mobile audio unlock warning:", err);
  }

  return unlocked;
}

// Attach valid click/touchend unlock listeners (skip passive touchstart/scroll which cannot unlock audio)
if (
  typeof window !== "undefined" &&
  typeof document !== "undefined" &&
  typeof document.addEventListener === "function" &&
  !globalUnlockListenersAttached
) {
  globalUnlockListenersAttached = true;

  const detachUnlockListeners = () => {
    document.removeEventListener("pointerup", handleValidGesture);
    document.removeEventListener("touchend", handleValidGesture);
    document.removeEventListener("click", handleValidGesture);
  };

  const handleValidGesture = (event?: Event) => {
    const running = unlockMobileAudio();
    // Prime <audio> on bubble `click` only (after React button handlers run) to avoid interrupting real `src` on `touchend`
    if (event?.type === "click") {
      primeSharedPlaybackAudio();
    }
    if ((running || !getSharedAudioContext()) && isSharedAudioElementPrimed) {
      detachUnlockListeners();
    }
  };

  document.addEventListener("pointerup", handleValidGesture, { passive: true });
  document.addEventListener("touchend", handleValidGesture, { passive: true });
  document.addEventListener("click", handleValidGesture, { passive: true });
}

export function safeSpeakText(
  text: string,
  options: SpeakOptions & { lang?: string } = {}
) {
  const { lang, rate, pitch, volume, lessonId, speakerIndex, onEnd, onError, delayMs, onWordBoundary } = options;
  speakLessonText(text, {
    lessonId,
    speakerIndex,
    accent: lang as any,
    rate,
    pitch,
    volume,
    onEnd,
    onError,
    delayMs,
    onWordBoundary,
  });
}

/**
 * Mobile-safe HTML5 Audio Playback with catch error prevention & stream fallback
 */
export function safePlayAudio(audioUrl: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !audioUrl) {
      resolve();
      return;
    }

    try {
      unlockMobileAudio();
      const audio = new Audio(audioUrl);
      audio.setAttribute("playsinline", "true");
      audio.volume = 1.0;

      // Keep reference to prevent GC
      (window as any)._activeAudio = audio;

      audio.onended = () => {
        if ((window as any)._activeAudio === audio) {
          (window as any)._activeAudio = null;
        }
        resolve();
      };

      audio.onerror = () => {
        if ((window as any)._activeAudio === audio) {
          (window as any)._activeAudio = null;
        }
        resolve();
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            // Audio playing successfully
          })
          .catch((err) => {
            console.warn("Mobile audio play blocked:", err);
            if ((window as any)._activeAudio === audio) {
              (window as any)._activeAudio = null;
            }
            resolve();
          });
      } else {
        resolve();
      }
    } catch (e) {
      console.warn("safePlayAudio error:", e);
      resolve();
    }
  });
}
