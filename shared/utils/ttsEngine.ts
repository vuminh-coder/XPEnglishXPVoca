/**
 * XP English / XP Voca - Smart Multi-Voice TTS Engine
 * Provides deterministic seed-based voice randomization per lesson/card,
 * accent filtering (US, UK, AU), multi-speaker dialogue support,
 * cancel protection, and mobile-safe fallbacks via /api/tts.
 */

import {
  unlockMobileAudio,
  getSharedPlaybackAudio,
  primeSharedPlaybackAudio,
  getSharedAudioContext,
  markSharedAudioPrimed,
  isMobileBrowser,
} from "./mobileAudio";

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

function stopActiveWebAudio() {
  if (typeof window === "undefined") return;
  if ((window as any)._activeWebAudioTimer) {
    try {
      clearInterval((window as any)._activeWebAudioTimer);
    } catch {}
    (window as any)._activeWebAudioTimer = null;
  }
  if ((window as any)._activeWebAudioSource) {
    try {
      const src = (window as any)._activeWebAudioSource as AudioBufferSourceNode;
      src.onended = null;
      src.stop(0);
      src.disconnect();
    } catch {}
    (window as any)._activeWebAudioSource = null;
  }
}

/**
 * Cleanly stop all active SpeechSynthesis, HTMLAudio, and Web Audio fallback playback
 */
export function stopTTS() {
  if (typeof window === "undefined") return;

  // 0. Invalidate any in-flight /api/tts fetch requests & pending chunk playback
  (window as any)._ttsRequestSeq = ((window as any)._ttsRequestSeq || 0) + 1;
  if ((window as any)._ttsAbortController) {
    try {
      (window as any)._ttsAbortController.abort();
    } catch {}
    (window as any)._ttsAbortController = null;
  }

  // 1. Clear any pending delay or speech startup timers
  if ((window as any)._speechDelayTimer) {
    try {
      clearTimeout((window as any)._speechDelayTimer);
    } catch {}
    (window as any)._speechDelayTimer = null;
  }

  // 2. Immediately cancel SpeechSynthesis only if active/pending (avoids idle cancel race in Chromium)
  if ("speechSynthesis" in window) {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending || (window as any)._activeUtterance) {
        synth.cancel();
      }
    } catch {}
  }

  // 3. Mark active utterance as canceled & remove handlers
  if ((window as any)._activeUtterance) {
    try {
      const activeUtterance = (window as any)._activeUtterance;
      activeUtterance._isCanceled = true;
      activeUtterance.onstart = null;
      activeUtterance.onboundary = null;
      activeUtterance.onend = null;
      activeUtterance.onerror = null;
    } catch {}
    (window as any)._activeUtterance = null;
  }

  // 4. Stop active HTML5 Audio cleanly while keeping shared unlocked element intact
  if ((window as any)._activeAudio) {
    try {
      const activeAudio = (window as any)._activeAudio as HTMLAudioElement;
      (activeAudio as any)._isCanceled = true;
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.ontimeupdate = null;
      activeAudio.onplaying = null;
      activeAudio.onloadedmetadata = null;
      activeAudio.muted = false;
      activeAudio.pause();
      if (activeAudio !== getSharedPlaybackAudio()) {
        activeAudio.currentTime = 0;
        activeAudio.src = "";
      }
    } catch {}
    (window as any)._activeAudio = null;
  }

  // 5. Stop any active Web Audio fallback buffer playback
  stopActiveWebAudio();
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
 * Detects mobile/tablet browsers where Web Speech is unreliable (silent without `onerror`)
 * and where media playback is strictly gated by user gestures.
 */
export function isMobileAudioDevice(): boolean {
  return isMobileBrowser();
}

/** Max characters per /api/tts request (the server route hard-caps text at 300 chars). */
export const MAX_TTS_CHUNK_CHARS = 280;

/**
 * Splits long text into /api/tts-sized chunks at sentence → comma → word boundaries,
 * so long sentences are read completely instead of being truncated at 300 chars.
 */
export function splitTextForTts(text: string, maxChars: number = MAX_TTS_CHUNK_CHARS): string[] {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const chunks: string[] = [];
  let remaining = clean;
  while (remaining.length > maxChars) {
    const windowText = remaining.slice(0, maxChars + 1);
    const minCut = Math.floor(maxChars * 0.4);
    let cut = Math.max(
      windowText.lastIndexOf(". "),
      windowText.lastIndexOf("? "),
      windowText.lastIndexOf("! ")
    );
    if (cut < minCut) cut = Math.max(cut, windowText.lastIndexOf(", "));
    if (cut < minCut) cut = windowText.lastIndexOf(" ");
    cut = cut > 0 ? cut + 1 : maxChars;

    const piece = remaining.slice(0, cut).trim();
    if (piece) chunks.push(piece);
    remaining = remaining.slice(cut).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

export function buildTtsStreamUrl(text: string, lang: string): string {
  return `/api/tts?text=${encodeURIComponent(text)}&lang=${lang}`;
}

function resolveTargetLang(accent: string | undefined, settings: TTSSettings): string {
  let targetLang = normalizeLanguageCode(accent || settings.fallbackAccent);
  if (settings.mode === "us") targetLang = "en-US";
  if (settings.mode === "uk") targetLang = "en-GB";
  if (settings.mode === "au") targetLang = "en-AU";
  return targetLang;
}

export function cleanSpeechText(text: string): string {
  return (text || "")
    .replace(/([a-zA-Z])[—–/]([a-zA-Z])/g, "$1 $2")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/[^a-zA-Z0-9\s,.?!':$%€£&-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Client-side MP3 cache: prefetched sentences play with 0ms wait & zero network latency on tap
const CLIENT_TTS_CACHE_MAX = 40;
interface CachedClientAudioEntry {
  objectUrl: string | null;
  buffer: ArrayBuffer | null;
}
const clientTtsAudioCache = new Map<string, CachedClientAudioEntry>();

function rememberClientAudio(
  streamUrl: string,
  objectUrl: string | null,
  buffer: ArrayBuffer | null
) {
  const existing = clientTtsAudioCache.get(streamUrl);
  if (existing) {
    if (objectUrl && existing.objectUrl && existing.objectUrl !== objectUrl) {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {}
    } else if (objectUrl && !existing.objectUrl) {
      existing.objectUrl = objectUrl;
    }
    if (buffer && !existing.buffer) {
      existing.buffer = buffer;
    }
    return;
  }

  clientTtsAudioCache.set(streamUrl, { objectUrl, buffer });

  while (clientTtsAudioCache.size > CLIENT_TTS_CACHE_MAX) {
    const oldestKey = clientTtsAudioCache.keys().next().value;
    if (!oldestKey) break;
    const oldEntry = clientTtsAudioCache.get(oldestKey);
    clientTtsAudioCache.delete(oldestKey);
    const shared = getSharedPlaybackAudio();
    if (oldEntry?.objectUrl && shared?.getAttribute("src") !== oldEntry.objectUrl) {
      try {
        URL.revokeObjectURL(oldEntry.objectUrl);
      } catch {}
    }
  }
}

/**
 * Central speak function with seed-based voice randomization, cancel protection and mobile-safe playback.
 * Playback starts synchronously inside the caller's tap handler (no timers / awaits before `play()`),
 * which is what Mobile Chrome & iOS WebKit require to allow audible playback.
 */
export function speakLessonText(text: string, options: SpeakOptions = {}) {
  if (typeof window === "undefined") return;

  const cleanText = cleanSpeechText(text);
  if (!cleanText) {
    options.onEnd?.();
    return;
  }

  // Stop prior audio cleanly
  stopTTS();

  // 1. Unlock mobile AudioContext & speech state synchronously inside the user gesture
  unlockMobileAudio();

  // 2. Start immediately by default: any delay would drop the mobile user-gesture token
  const delayMs = options.delayMs ?? 0;
  if (delayMs > 0) {
    primeSharedPlaybackAudio();
    (window as any)._speechDelayTimer = setTimeout(() => {
      (window as any)._speechDelayTimer = null;
      executeSpeech(cleanText, options);
    }, delayMs);
  } else {
    executeSpeech(cleanText, options);
  }
}

/** If Desktop Web Speech has not started within this window, treat as silent and switch to MP3. */
const SPEECH_START_TIMEOUT_MS = 850;

function executeSpeech(cleanText: string, options: SpeakOptions) {
  const settings = getTTSSettings();

  // Mobile Chrome/Safari: Web Speech frequently stays silent without firing onerror → stream server MP3 directly
  if (isMobileAudioDevice() || !("speechSynthesis" in window)) {
    fallbackStreamAudio(cleanText, options, settings);
    return;
  }

  const rawRate = Number(options.rate ?? settings.speed);
  const safeRate = Number.isFinite(rawRate) && rawRate > 0 ? Math.max(0.25, rawRate) : 1.0;

  // Pitch micro-variation
  const seed = stringToSeed(cleanText + (options.lessonId || ""));
  const pitchDelta = settings.pitchShift ? ((seed % 11) - 5) * 0.01 : 0;
  const effectivePitch = Math.max(0.8, Math.min((options.pitch ?? 1.0) + pitchDelta, 1.2));

  // Keep the shared <audio> element playable in case desktop Web Speech times out asynchronously
  primeSharedPlaybackAudio();

  // Desktop: try Web Speech API first (native word boundaries), MP3 stream as safety net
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

    // Prevent GC purge
    (window as any)._activeUtterance = utterance;

    let hasStarted = false;
    let watchdog: ReturnType<typeof setTimeout> | null = null;
    const isStale = () =>
      Boolean((utterance as any)._isCanceled) || (window as any)._activeUtterance !== utterance;

    const switchToServerAudio = () => {
      (utterance as any)._isCanceled = true;
      utterance.onstart = null;
      utterance.onboundary = null;
      utterance.onend = null;
      utterance.onerror = null;
      (window as any)._activeUtterance = null;
      try {
        synth.cancel();
      } catch {}
      fallbackStreamAudio(cleanText, options, settings);
    };

    // Engine stayed silent (no onstart): switch to server MP3 instead of faking completion
    const startupTimer = setTimeout(() => {
      if (hasStarted || isStale()) return;
      console.warn("WebSpeech did not start, falling back to server TTS stream");
      switchToServerAudio();
    }, SPEECH_START_TIMEOUT_MS);

    const markStarted = () => {
      if (hasStarted) return;
      hasStarted = true;
      clearTimeout(startupTimer);

      // Watchdog to auto-cleanup if the browser hangs onend after speaking started
      const baseEstimatedMs = Math.max(1500, (cleanText.length / 10) * 1000 + 1000);
      const estimatedDurationMs = Math.round((baseEstimatedMs / safeRate) * 1.5);
      watchdog = setTimeout(() => {
        if (isStale()) return;
        (utterance as any)._isCanceled = true;
        (window as any)._activeUtterance = null;
        options.onEnd?.();
      }, estimatedDurationMs);
    };

    const clearTimers = () => {
      clearTimeout(startupTimer);
      if (watchdog) clearTimeout(watchdog);
    };

    utterance.onstart = () => {
      markStarted();
    };

    utterance.onboundary = (event: any) => {
      markStarted();
      if (event.name === "word" || event.name === "") {
        const textBefore = cleanText.substring(0, event.charIndex);
        const wordIdx = textBefore.trim().split(/\s+/).filter(Boolean).length;
        options.onWordBoundary?.(event.charIndex, wordIdx);
      }
    };

    utterance.onend = () => {
      clearTimers();
      if (isStale()) return;
      if (!hasStarted) {
        // Chromium cancel()→speak() race: utterance "ended" without ever speaking
        switchToServerAudio();
        return;
      }
      (window as any)._activeUtterance = null;
      options.onEnd?.();
    };

    utterance.onerror = (err: any) => {
      clearTimers();
      if (isStale()) return;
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

  // 3. Fallback to Server-Side Audio Stream with selected accent
  fallbackStreamAudio(cleanText, options, settings);
}

/**
 * Server MP3 player (/api/tts proxy) on ONE shared, gesture-unlocked <audio> element,
 * with Web Audio API (`decodeAudioData`) recovery when <audio>.play() is blocked or stalls.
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

  const sharedAudio = getSharedPlaybackAudio();

  const detachHandlers = () => {
    if (!sharedAudio) return;
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.ontimeupdate = null;
    sharedAudio.onplaying = null;
    sharedAudio.onloadedmetadata = null;
  };

  const finishError = (err: any) => {
    if (settled || isCanceled()) return;
    settled = true;
    detachHandlers();
    stopActiveWebAudio();
    (window as any)._activeAudio = null;
    console.warn("[TTS] Audio playback failed:", err);
    if (options.onError) {
      options.onError(err);
    } else {
      options.onEnd?.();
    }
  };

  const chunks = splitTextForTts(text);
  if (chunks.length === 0) {
    settled = true;
    options.onEnd?.();
    return;
  }

  const targetLang = resolveTargetLang(options.accent, settings);
  const rawRate = Number(options.rate ?? settings.speed);
  const safeRate = Number.isFinite(rawRate) && rawRate > 0 ? Math.max(0.25, rawRate) : 1.0;
  const playbackRate = Math.max(0.5, Math.min(safeRate, 1.8));
  const volume = Math.max(0, Math.min(1, options.volume ?? 1.0));

  // Word-boundary emulation (MP3 playback has no native boundary events)
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wordEndOffsets: number[] = [];
  let wordCharsTotal = 0;
  for (const word of words) {
    wordCharsTotal += word.length + 1;
    wordEndOffsets.push(wordCharsTotal);
  }
  const totalChunkChars = Math.max(1, chunks.reduce((sum, chunk) => sum + chunk.length, 0));

  let chunkIndex = 0;
  let charsBeforeChunk = 0;
  let lastWordIdx = -1;

  const emitWordProgress = (currentTimeSec: number, durationSec: number) => {
    if (!options.onWordBoundary || isCanceled() || words.length === 0) return;
    if (!Number.isFinite(durationSec) || durationSec <= 0) return;

    const chunk = chunks[chunkIndex] || "";
    const ratioInChunk = Math.min(1, Math.max(0, currentTimeSec / durationSec));
    const spokenChars = charsBeforeChunk + ratioInChunk * chunk.length;
    const target = (spokenChars / totalChunkChars) * wordCharsTotal;
    let wordIdx = wordEndOffsets.findIndex((end) => target < end);
    if (wordIdx < 0) wordIdx = words.length - 1;

    if (wordIdx !== lastWordIdx) {
      lastWordIdx = wordIdx;
      options.onWordBoundary(Math.round(target), wordIdx);
    }
  };

  const advanceOrFinish = () => {
    if (settled || isCanceled()) return;
    charsBeforeChunk += (chunks[chunkIndex] || "").length;
    chunkIndex += 1;
    if (chunkIndex < chunks.length) {
      playCurrentChunk();
      return;
    }
    settled = true;
    detachHandlers();
    stopActiveWebAudio();
    (window as any)._activeAudio = null;
    options.onEnd?.();
  };

  // Web Audio API recovery when HTMLAudioElement is blocked or fails (uses pre-unlocked AudioContext)
  const playCurrentChunkViaWebAudio = async (streamUrl: string, originalErr: any) => {
    if (isCanceled() || settled) return;
    const ctx = getSharedAudioContext();
    if (!ctx || typeof fetch !== "function") {
      finishError(originalErr);
      return;
    }

    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      let rawBuffer = clientTtsAudioCache.get(streamUrl)?.buffer ?? null;
      if (!rawBuffer) {
        const res = await fetch(streamUrl, controller ? { signal: controller.signal } : undefined);
        if (isCanceled() || settled) return;
        if (!res || !res.ok) {
          throw new Error(`TTS HTTP ${res?.status ?? "unknown"}`);
        }
        rawBuffer = await res.arrayBuffer();
        if (isCanceled() || settled) return;
        if (!rawBuffer || rawBuffer.byteLength === 0) {
          throw new Error("Empty TTS audio payload");
        }
        const blob = new Blob([rawBuffer], { type: "audio/mpeg" });
        const objectUrl =
          typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
            ? URL.createObjectURL(blob)
            : null;
        rememberClientAudio(streamUrl, objectUrl, rawBuffer);
      }

      const decoded = await ctx.decodeAudioData(rawBuffer.slice(0));
      if (isCanceled() || settled) return;

      stopActiveWebAudio();

      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.playbackRate.value = playbackRate;

      const gainNode = ctx.createGain();
      gainNode.gain.value = volume;

      source.connect(gainNode);
      gainNode.connect(ctx.destination);

      (window as any)._activeWebAudioSource = source;
      const startedAt = ctx.currentTime;
      const effectiveDurationSec = Math.max(0.2, decoded.duration / playbackRate);

      if (options.onWordBoundary) {
        (window as any)._activeWebAudioTimer = setInterval(() => {
          if (isCanceled() || settled) return;
          const elapsed = Math.max(0, ctx.currentTime - startedAt);
          emitWordProgress(elapsed, effectiveDurationSec);
        }, 90);
      }

      source.onended = () => {
        stopActiveWebAudio();
        if (settled || isCanceled()) return;
        advanceOrFinish();
      };

      source.start(0);
    } catch (webAudioErr) {
      if ((webAudioErr as any)?.name === "AbortError" || isCanceled()) return;
      finishError(webAudioErr || originalErr);
    }
  };

  const playCurrentChunk = () => {
    if (isCanceled() || settled) return;
    const streamUrl = buildTtsStreamUrl(chunks[chunkIndex], targetLang);
    const cached = clientTtsAudioCache.get(streamUrl);
    const src = cached?.objectUrl || streamUrl;

    if (!sharedAudio) {
      void playCurrentChunkViaWebAudio(streamUrl, new Error("HTMLAudioElement not available"));
      return;
    }

    const audio: HTMLAudioElement = sharedAudio;
    let chunkRecovered = false;
    const triggerRecovery = (err: any) => {
      if (chunkRecovered || isCanceled() || settled) return;
      chunkRecovered = true;
      detachHandlers();
      (window as any)._activeAudio = null;
      void playCurrentChunkViaWebAudio(streamUrl, err);
    };

    const enforceSpeedAndGain = () => {
      try {
        audio.muted = false;
        audio.defaultPlaybackRate = playbackRate;
        audio.playbackRate = playbackRate;
        audio.volume = volume;
      } catch {}
    };

    audio.onended = () => {
      if (chunkRecovered) return;
      advanceOrFinish();
    };
    audio.onerror = () => {
      triggerRecovery(audio.error || new Error("Audio element error"));
    };
    audio.ontimeupdate = () => {
      emitWordProgress(audio.currentTime, audio.duration);
    };
    audio.onloadedmetadata = enforceSpeedAndGain;
    audio.onplaying = () => {
      enforceSpeedAndGain();
      markSharedAudioPrimed();
    };

    (window as any)._activeAudio = audio;

    try {
      markSharedAudioPrimed();
      enforceSpeedAndGain();
      audio.src = src;

      // Called synchronously (zero await before play) to keep the Mobile Chrome/WebKit user gesture
      const playResult = audio.play();
      if (playResult && typeof (playResult as Promise<void>).then === "function") {
        (playResult as Promise<void>)
          .then(() => {
            if (!isCanceled() && !settled && !chunkRecovered) {
              enforceSpeedAndGain();
            }
          })
          .catch((err) => {
            if (isCanceled() || settled) return;
            triggerRecovery(err);
          });
      }
    } catch (err) {
      triggerRecovery(err);
    }
  };

  playCurrentChunk();
}

/**
 * Prefetches sentence audio into an in-memory MP3 + ArrayBuffer cache (0ms playback on tap)
 */
export function prefetchAudioSentence(text: string, accent?: string) {
  if (typeof window === "undefined" || !text || typeof fetch !== "function") return;
  try {
    const settings = getTTSSettings();
    const targetLang = resolveTargetLang(accent, settings);
    const chunks = splitTextForTts(cleanSpeechText(text)).slice(0, 2);

    chunks.forEach((chunk) => {
      const streamUrl = buildTtsStreamUrl(chunk, targetLang);
      if (clientTtsAudioCache.has(streamUrl)) return;

      const request = fetch(streamUrl, { priority: "low" } as RequestInit);
      if (!request || typeof request.then !== "function") return;

      request
        .then((res: any) =>
          res && res.ok && typeof res.blob === "function" ? res.blob() : null
        )
        .then(async (blob: Blob | null) => {
          if (!blob || blob.size === 0) return;

          const objectUrl =
            typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
              ? URL.createObjectURL(blob)
              : null;
          let buffer: ArrayBuffer | null = null;
          if (typeof blob.arrayBuffer === "function") {
            try {
              buffer = await blob.arrayBuffer();
            } catch {}
          }
          rememberClientAudio(streamUrl, objectUrl, buffer);
        })
        .catch(() => {});
    });
  } catch {}
}
