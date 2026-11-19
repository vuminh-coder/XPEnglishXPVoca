/**
 * XP English / XP Voca - Smart Multi-Voice TTS Engine
 * Provides deterministic seed-based voice randomization per lesson/card,
 * accent filtering (US, UK, AU), multi-speaker dialogue support,
 * cancel protection, and mobile-safe fallbacks via /api/tts.
 */

import { unlockMobileAudio } from "./mobileAudio";

export type TTSMode = "lesson_random" | "us" | "uk" | "au" | "multi_speaker";

export interface TTSSettings {
  mode: TTSMode;
  speed: number; // 0.75 - 1.25
  pitchShift: boolean;
  fallbackAccent: "en-US" | "en-GB" | "en-AU";
}

export interface VoiceProfile {
  voice: SpeechSynthesisVoice;
  accent: "US" | "UK" | "AU" | "OTHER";
  gender: "MALE" | "FEMALE" | "NEUTRAL";
  isHighQuality: boolean;
}

export interface SpeakOptions {
  lessonId?: string;
  speakerIndex?: number; // 0 for Speaker A, 1 for Speaker B, etc.
  accent?: string; // "en-US", "en-GB", "en-AU", "US", "UK", "AU"
  rate?: number;
  pitch?: number;
  volume?: number;
  delayMs?: number; // Pre-speech silence pause (default: 300ms for clear listening)
  onWordBoundary?: (charIndex: number, wordIndex: number) => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

const DEFAULT_SETTINGS: TTSSettings = {
  mode: "lesson_random",
  speed: 1.0,
  pitchShift: true,
  fallbackAccent: "en-US",
};

const SETTINGS_KEY = "xp_tts_settings";

/**
 * Get current TTS settings from localStorage
 */
export function getTTSSettings(): TTSSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.warn("Failed to read TTS settings:", e);
  }
  return DEFAULT_SETTINGS;
}

/**
 * Save TTS settings to localStorage and dispatch update event
 */
export function saveTTSSettings(settings: Partial<TTSSettings>): TTSSettings {
  const current = getTTSSettings();
  const updated = { ...current, ...settings };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("tts-settings-changed", { detail: updated }));
    } catch (e) {
      console.warn("Failed to save TTS settings:", e);
    }
  }
  return updated;
}

/**
 * Normalize language code to standard BCP-47 tag for Google Translate / SpeechSynthesis
 */
export function normalizeLanguageCode(accent?: string): string {
  if (!accent) return "en-US";
  const l = accent.trim().toLowerCase();
  if (l === "us" || l.includes("us")) return "en-US";
  if (l === "uk" || l.includes("gb") || l.includes("uk")) return "en-GB";
  if (l === "au" || l.includes("au")) return "en-AU";
  if (l.startsWith("en-") || l.startsWith("en_")) return l.replace("_", "-");
  return "en-US";
}

/**
 * DJB2 Hash function for deterministic seed generation
 */
export function stringToSeed(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return Math.abs(hash);
}

function revokeActiveAudioUrl() {
  if (typeof window === "undefined") return;
  const activeUrl = (window as any)._activeAudioObjectUrl;
  if (activeUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
    try {
      URL.revokeObjectURL(activeUrl);
    } catch {}
  }
  (window as any)._activeAudioObjectUrl = null;
}

/**
 * Cleanly stop all active SpeechSynthesis and fallback audio playback
 */
export function stopTTS() {
  if (typeof window === "undefined") return;

  // 0. Invalidate any in-flight /api/tts fetch requests
  (window as any)._ttsRequestSeq = ((window as any)._ttsRequestSeq || 0) + 1;
  if ((window as any)._ttsAbortController) {
    try {
      (window as any)._ttsAbortController.abort();
    } catch {}
    (window as any)._ttsAbortController = null;
  }

  // 1. Clear any pending pre-speech 0.3s silence delay timer
  if ((window as any)._speechDelayTimer) {
    try {
      clearTimeout((window as any)._speechDelayTimer);
    } catch {}
    (window as any)._speechDelayTimer = null;
  }

  // 2. Immediately cancel and silence browser SpeechSynthesis
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }

  // 3. Mark active utterance as canceled & remove handlers
  if ((window as any)._activeUtterance) {
    try {
      const activeUtterance = (window as any)._activeUtterance;
      activeUtterance._isCanceled = true;
      activeUtterance.onend = null;
      activeUtterance.onerror = null;
    } catch {}
    (window as any)._activeUtterance = null;
  }

  // 4. Stop active fallback HTML5 Audio & revoke any blob URL
  if ((window as any)._activeAudio) {
    try {
      const activeAudio = (window as any)._activeAudio as HTMLAudioElement;
      (activeAudio as any)._isCanceled = true;
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio.src = "";
    } catch {}
    (window as any)._activeAudio = null;
  }
  revokeActiveAudioUrl();
}

// Auto-attach browser listeners to stop speech when user switches tabs, minimizes window, or navigates away
if (typeof window !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopTTS();
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
    }
  });
  window.addEventListener("pagehide", stopTTS);
  window.addEventListener("popstate", stopTTS);
}

/**
 * Categorize available browser voices into Accent, Gender, and Quality
 */
export function getCategorizedVoices(): VoiceProfile[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];

  const rawVoices = window.speechSynthesis.getVoices() || [];
  const englishVoices = rawVoices.filter((v) => v.lang && v.lang.toLowerCase().startsWith("en"));

  return englishVoices.map((v) => {
    const lang = v.lang.toLowerCase();
    const name = v.name.toLowerCase();

    // Accent determination
    let accent: "US" | "UK" | "AU" | "OTHER" = "OTHER";
    if (lang.includes("us") || name.includes("united states") || name.includes("american")) {
      accent = "US";
    } else if (lang.includes("gb") || lang.includes("uk") || name.includes("british") || name.includes("united kingdom")) {
      accent = "UK";
    } else if (lang.includes("au") || name.includes("australian")) {
      accent = "AU";
    } else {
      accent = "US";
    }

    // Gender determination
    let gender: "MALE" | "FEMALE" | "NEUTRAL" = "NEUTRAL";
    const femaleKeywords = ["female", "jenny", "samantha", "zira", "sonia", "victoria", "karen", "aria", "microsoft zira", "microsoft jenny", "google us english female"];
    const maleKeywords = ["male", "guy", "david", "george", "ryan", "daniel", "alex", "thomas", "microsoft david", "microsoft guy", "google us english male"];

    if (femaleKeywords.some((kw) => name.includes(kw))) {
      gender = "FEMALE";
    } else if (maleKeywords.some((kw) => name.includes(kw))) {
      gender = "MALE";
    } else {
      gender = name.length % 2 === 0 ? "FEMALE" : "MALE";
    }

    const isHighQuality = name.includes("natural") || name.includes("google") || name.includes("premium") || name.includes("enhanced") || v.localService;

    return {
      voice: v,
      accent,
      gender,
      isHighQuality,
    };
  });
}

/**
 * Select best matching voice for a given lesson and speaker
 */
export function selectVoiceForContext(lessonId?: string, speakerIndex: number = 0, overrideAccent?: string): VoiceProfile | null {
  const profiles = getCategorizedVoices();
  if (profiles.length === 0) return null;

  const settings = getTTSSettings();
  let targetLang = normalizeLanguageCode(overrideAccent || settings.fallbackAccent);

  if (settings.mode === "us") targetLang = "en-US";
  if (settings.mode === "uk") targetLang = "en-GB";
  if (settings.mode === "au") targetLang = "en-AU";

  let candidateProfiles = profiles;

  // Filter by accent
  if (targetLang === "en-US") {
    const pool = profiles.filter((p) => p.accent === "US");
    if (pool.length > 0) candidateProfiles = pool;
  } else if (targetLang === "en-GB") {
    const pool = profiles.filter((p) => p.accent === "UK");
    if (pool.length > 0) candidateProfiles = pool;
  } else if (targetLang === "en-AU") {
    const pool = profiles.filter((p) => p.accent === "AU");
    if (pool.length > 0) candidateProfiles = pool;
  }

  // Multi-speaker gender alternation
  const seed = stringToSeed((lessonId || "default_lesson") + "_" + speakerIndex);
  
  if (settings.mode === "multi_speaker" || speakerIndex > 0) {
    const targetGender = speakerIndex % 2 === 0 ? "FEMALE" : "MALE";
    const genderPool = candidateProfiles.filter((p) => p.gender === targetGender);
    if (genderPool.length > 0) {
      candidateProfiles = genderPool;
    }
  }

  const selectedIndex = seed % candidateProfiles.length;
  return candidateProfiles[selectedIndex] || profiles[0];
}

/**
 * Central speak function with seed-based voice randomization, cancel protection, 0.3s pre-speech silence pause, and mobile fallback
 */
export function speakLessonText(text: string, options: SpeakOptions = {}) {
  if (typeof window === "undefined") return;

  const cleanText = text.replace(/[^a-zA-Z0-9\s,.?!']/g, "").trim();
  if (!cleanText) {
    options.onEnd?.();
    return;
  }

  // Stop prior audio cleanly
  stopTTS();

  // 1. Unlock mobile audio synchronously
  unlockMobileAudio();

  const isMobileDevice =
    typeof window !== "undefined" &&
    (window.innerWidth < 768 ||
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent || ""
      ));

  // 30ms silence cushion on mobile prevents AudioContext pop/buffer underrun, 0ms on desktop
  const defaultDelay = isMobileDevice ? 30 : 0;
  const delayMs = options.delayMs ?? defaultDelay;

  if (delayMs > 0) {
    (window as any)._speechDelayTimer = setTimeout(() => {
      (window as any)._speechDelayTimer = null;
      executeSpeech(cleanText, options);
    }, delayMs);
  } else {
    executeSpeech(cleanText, options);
  }
}

function executeSpeech(cleanText: string, options: SpeakOptions) {
  const settings = getTTSSettings();
  const rawRate = Number(options.rate ?? settings.speed);
  const safeRate = Number.isFinite(rawRate) && rawRate > 0 ? Math.max(0.25, rawRate) : 1.0;

  // Pitch micro-variation
  const seed = stringToSeed(cleanText + (options.lessonId || ""));
  const pitchDelta = settings.pitchShift ? ((seed % 11) - 5) * 0.01 : 0;
  const effectivePitch = Math.max(0.8, Math.min((options.pitch ?? 1.0) + pitchDelta, 1.2));

  // 2. Try Web Speech API
  if ("speechSynthesis" in window) {
    try {
      const synth = window.speechSynthesis;

      if (synth.paused) {
        synth.resume();
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = Math.max(0.5, Math.min(safeRate, 1.8));
      utterance.pitch = effectivePitch;
      utterance.volume = options.volume ?? 1.0;

      const selectedProfile = selectVoiceForContext(options.lessonId, options.speakerIndex, options.accent);
      if (selectedProfile) {
        utterance.voice = selectedProfile.voice;
        utterance.lang = selectedProfile.voice.lang;
      } else {
        utterance.lang = normalizeLanguageCode(options.accent || settings.fallbackAccent);
      }

      // Prevent GC purge on Mobile Safari
      (window as any)._activeUtterance = utterance;

      utterance.onboundary = (event: any) => {
        if (event.name === "word" || event.name === "") {
          const textBefore = cleanText.substring(0, event.charIndex);
          const wordIdx = textBefore.trim().split(/\s+/).filter(Boolean).length;
          options.onWordBoundary?.(event.charIndex, wordIdx);
        }
      };

      // Watchdog timer to auto-cleanup in case mobile browser hangs onend (scaled inversely by safeRate)
      const baseEstimatedMs = Math.max(1500, (cleanText.length / 10) * 1000 + 1000);
      const estimatedDurationMs = Math.round(baseEstimatedMs / safeRate);
      const watchdog = setTimeout(() => {
        if ((window as any)._activeUtterance === utterance) {
          (utterance as any)._isCanceled = true;
          (window as any)._activeUtterance = null;
          options.onEnd?.();
        }
      }, estimatedDurationMs);

      utterance.onend = () => {
        clearTimeout(watchdog);
        if ((utterance as any)._isCanceled) return;
        (window as any)._activeUtterance = null;
        options.onEnd?.();
      };

      utterance.onerror = (err: any) => {
        clearTimeout(watchdog);
        if ((utterance as any)._isCanceled) return;
        (window as any)._activeUtterance = null;

        const errorType = err?.error || "";
        if (errorType === "canceled" || errorType === "interrupted") {
          return;
        }

        console.warn("WebSpeech error, falling back to server TTS stream:", err);
        fallbackStreamAudio(cleanText, options, settings);
      };

      synth.speak(utterance);
      return;
    } catch (err) {
      console.warn("Speech synthesis error, fallback to server TTS stream:", err);
    }
  }

  // 3. Fallback to Server-Side Audio Stream with selected accent
  fallbackStreamAudio(cleanText, options, settings);
}

/**
 * Fallback MP3 audio stream player using high-res Server TTS Proxy with normalized accent parameters
 */
function fallbackStreamAudio(text: string, options: SpeakOptions, settings: TTSSettings) {
  const requestSeq = ((window as any)._ttsRequestSeq || 0) + 1;
  (window as any)._ttsRequestSeq = requestSeq;

  if ((window as any)._ttsAbortController) {
    try {
      (window as any)._ttsAbortController.abort();
    } catch {}
    (window as any)._ttsAbortController = null;
  }

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  if (controller) {
    (window as any)._ttsAbortController = controller;
  }

  let settled = false;
  const isCanceled = () =>
    (window as any)._ttsRequestSeq !== requestSeq || Boolean(controller?.signal.aborted);

  const finishError = (err: any) => {
    if (settled || isCanceled()) return;
    settled = true;
    (window as any)._activeAudio = null;
    revokeActiveAudioUrl();
    if (options.onError) {
      options.onError(err);
    } else {
      options.onEnd?.();
    }
  };

  try {
    let targetLang = normalizeLanguageCode(options.accent || settings.fallbackAccent);
    if (settings.mode === "us") targetLang = "en-US";
    if (settings.mode === "uk") targetLang = "en-GB";
    if (settings.mode === "au") targetLang = "en-AU";

    const rawRate = Number(options.rate ?? settings.speed);
    const safeRate = Number.isFinite(rawRate) && rawRate > 0 ? Math.max(0.25, rawRate) : 1.0;
    const playbackRate = Math.max(0.5, Math.min(safeRate, 1.8));

    // Use our ultra-reliable, CORS-free Next.js TTS proxy
    const streamUrl = `/api/tts?text=${encodeURIComponent(text.slice(0, 300))}&lang=${targetLang}`;

    const attachAndPlay = (audioSrc: string) => {
      if (isCanceled()) {
        revokeActiveAudioUrl();
        return;
      }

      const audio = new Audio(audioSrc);
      audio.playbackRate = playbackRate;
      audio.volume = options.volume ?? 1.0;

      (window as any)._activeAudio = audio;

      audio.onended = () => {
        if ((audio as any)._isCanceled || settled || isCanceled()) return;
        settled = true;
        (window as any)._activeAudio = null;
        revokeActiveAudioUrl();
        options.onEnd?.();
      };

      audio.onerror = (err) => {
        if ((audio as any)._isCanceled) return;
        finishError(err);
      };

      try {
        const playResult = audio.play();
        if (playResult && typeof (playResult as Promise<void>).catch === "function") {
          (playResult as Promise<void>).catch((err) => {
            if ((audio as any)._isCanceled) return;
            console.warn("Server audio stream playback failed:", err);
            finishError(err);
          });
        }
      } catch (err) {
        if ((audio as any)._isCanceled) return;
        console.warn("Server audio stream playback threw:", err);
        finishError(err);
      }
    };

    if (
      typeof fetch === "function" &&
      typeof URL !== "undefined" &&
      typeof URL.createObjectURL === "function"
    ) {
      void (async () => {
        try {
          const res = await fetch(streamUrl, controller ? { signal: controller.signal } : undefined);
          if (isCanceled()) return;
          if (!res || !res.ok) {
            throw new Error(`TTS HTTP ${res?.status ?? "unknown"}`);
          }
          const blob = await res.blob();
          if (isCanceled()) return;
          if (!blob || blob.size === 0) {
            throw new Error("Empty TTS audio payload");
          }
          const objectUrl = URL.createObjectURL(blob);
          if (isCanceled()) {
            try {
              URL.revokeObjectURL(objectUrl);
            } catch {}
            return;
          }
          revokeActiveAudioUrl();
          (window as any)._activeAudioObjectUrl = objectUrl;
          attachAndPlay(objectUrl);
        } catch (err: any) {
          if (err?.name === "AbortError" || isCanceled()) return;
          console.warn("Server audio stream fetch failed:", err);
          finishError(err);
        }
      })();
      return;
    }

    attachAndPlay(streamUrl);
  } catch (err) {
    console.warn("Fallback audio failed:", err);
    finishError(err);
  }
}

/**
 * Prefetches and warms the audio cache for an upcoming sentence (0ms next sentence playback)
 */
export function prefetchAudioSentence(text: string, accent?: string) {
  if (typeof window === "undefined" || !text) return;
  try {
    const targetLang = normalizeLanguageCode(accent || "en-US");
    const streamUrl = `/api/tts?text=${encodeURIComponent(text.slice(0, 300))}&lang=${targetLang}`;
    const p = fetch(streamUrl, { priority: "low" as any });
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  } catch {}
}
