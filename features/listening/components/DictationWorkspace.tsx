"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  Info,
  CheckCircle2,
  X,
  Languages,
  PenLine,
  Copy,
  Check,
  Speech,
} from "lucide-react";
import { useUiStore } from "@/stores/uiStore";
import { useSmartHorizontalWordTrack } from "@/shared/hooks/useSmartHorizontalWordTrack";
import {
  analyzeNearMissFeedback,
  checkEquivalenceMatch,
  playSyntheticAudioFeedback,
  loadSentenceDraft,
  saveSentenceDraft,
  clearSentenceDraft,
} from "@/features/listening/utils/dictationEngine";

export interface WordToken {
  id: string;
  original: string;
  clean: string;
  leadingPunc: string;
  trailingPunc: string;
  length: number;
  dots: string;
  isProperNoun: boolean;
  status: "masked" | "first-letter" | "revealed" | "matched";
  hintLength?: number;
}

interface DictationWorkspaceProps {
  sentenceText: string;
  sentenceId: string | number;
  translation?: string;
  ipa?: string;
  onWordMatched?: (word: string, index: number) => void;
  onSentenceCompleted?: (stats?: { matchedCount: number; totalCount: number }) => void;
  onPlayAudio?: () => void;
  onWordClick?: (word: string) => void;
  isActive?: boolean;
  customProperNouns?: string[];
  showTranslationByDefault?: boolean;
  playbackSpeed?: number;
  onSpeedChange?: (speed: number) => void;
  fontSizeLevel?: number;
  hideTranslation?: boolean;
  onToggleTranslation?: () => void;
  isSidebarCollapsed?: boolean;
  lessonId?: string;
  sentenceIndex?: number;
}

// Well-known proper nouns, months, days for robust extraction
const COMMON_PROPER_NOUNS = new Set([
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "january", "february", "march", "april", "may", "june", "july", "august",
  "september", "october", "november", "december",
  "ali", "sarah", "john", "mary", "david", "emma", "alex", "michael",
  "london", "tokyo", "paris", "new york", "vietnam", "hanoi", "saigon",
  "france", "germany", "spain", "italy",
  "english", "vietnamese", "american", "british", "french", "japanese",
]);

/**
 * Extracts proper nouns from an English sentence
 */
export function extractProperNouns(sentence: string, customList?: string[]): string[] {
  if (Array.isArray(customList) && customList.length > 0) return customList;
  if (!sentence) return [];

  const words = sentence.trim().split(/\s+/);
  const properNouns = new Set<string>();

  words.forEach((w, idx) => {
    const clean = w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, "");
    if (!clean) return;

    // Skip standalone 'I'
    if (clean === "I") return;

    const prevWord = idx > 0 ? words[idx - 1] : "";
    const isAfterSentenceEnd = /[.!?]["'”’]?$/.test(prevWord) || /:[“"'’]?$/.test(prevWord);

    // Words starting with uppercase that are NOT the first word or start of a new sentence
    const isCapitalized = /^[A-Z][a-zA-Z0-9]*$/.test(clean);
    const isKnownProper = COMMON_PROPER_NOUNS.has(clean.toLowerCase());

    if ((isCapitalized && idx > 0 && !isAfterSentenceEnd) || isKnownProper) {
      properNouns.add(clean);
    }
  });

  return Array.from(properNouns);
}

const COMMON_STOP_WORDS = new Set([
  "the", "a", "an", "of", "in", "on", "at", "to", "for", "and", "or", "but", "by",
  "from", "with", "about", "me", "my", "our", "your", "its", "his", "her", "their",
  "is", "was", "are", "were", "it", "this", "that"
]);

/**
 * Tokenizes sentence text into individual interactive word tokens
 */
export function tokenizeSentence(sentence: string, properNouns: string[]): WordToken[] {
  if (!sentence) return [];
  const rawWords = sentence.trim().split(/\s+/);
  const properNounSet = new Set<string>();

  properNouns.forEach((p) => {
    const fullClean = p.toLowerCase().trim();
    if (fullClean) properNounSet.add(fullClean);

    // Also index individual words for multi-word proper nouns (e.g. "Steve Jobs" -> "steve", "jobs")
    // Skip common grammatical stop words so "the" or "of" aren't erroneously marked as proper nouns elsewhere
    fullClean.split(/\s+/).forEach((w) => {
      const cleanW = w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, "");
      if (cleanW && cleanW.length > 1 && !COMMON_STOP_WORDS.has(cleanW)) {
        properNounSet.add(cleanW);
      }
    });
  });

  const tokens: WordToken[] = [];
  rawWords.forEach((rawWord) => {
    // Separate punctuation (with Unicode letters support)
    const leadingMatch = rawWord.match(/^([^a-zA-Z0-9\p{L}]*)/u);
    const trailingMatch = rawWord.match(/([^a-zA-Z0-9\p{L}]*)$/u);

    const leadingPunc = leadingMatch ? leadingMatch[1] : "";
    const trailingPunc = trailingMatch ? trailingMatch[1] : "";
    const clean = rawWord.slice(
      leadingPunc.length,
      rawWord.length - trailingPunc.length
    );

    if (
      clean.length === 0 ||
      /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(clean)
    ) {
      if (tokens.length > 0) {
        tokens[tokens.length - 1].trailingPunc += " " + rawWord;
        tokens[tokens.length - 1].original += " " + rawWord;
      }
      return;
    }

    const length = clean.length;
    const dots = "•".repeat(Math.max(1, length));
    const isProperNoun = properNounSet.has(clean.toLowerCase());

    tokens.push({
      id: `word-${tokens.length}-${clean}`,
      original: rawWord,
      clean,
      leadingPunc,
      trailingPunc,
      length,
      dots,
      isProperNoun,
      status: "masked",
    });
  });

  return tokens;
}

export function DictationWorkspace({
  sentenceText,
  sentenceId,
  translation,
  ipa,
  onWordMatched,
  onSentenceCompleted,
  onPlayAudio,
  onWordClick,
  isActive = true,
  customProperNouns,
  showTranslationByDefault = false,
  fontSizeLevel = 0,
  hideTranslation,
  onToggleTranslation,
  isSidebarCollapsed,
  lessonId,
  sentenceIndex,
}: DictationWorkspaceProps) {
  const { sidebarCollapsed: globalSidebarCollapsed } = useUiStore();
  const isCollapsed = isSidebarCollapsed !== undefined ? isSidebarCollapsed : globalSidebarCollapsed;
  const [inputValue, setInputValue] = useState("");
  const [inputStatus, setInputStatus] = useState<"idle" | "correct" | "near-miss" | "shake">("idle");
  const [focusPulse, setFocusPulse] = useState(false);
  const [showTranslation, setShowTranslation] = useState(
    hideTranslation !== undefined ? !hideTranslation : showTranslationByDefault
  );
  const [isCompleted, setIsCompleted] = useState(false);

  // Active Tab for Helper Card: "translation" | "ipa" (with persistent user preference)
  const [activeHelperTab, setActiveHelperTab] = useState<"translation" | "ipa">(() => {
    if (typeof window === "undefined") return "translation";
    try {
      const saved = localStorage.getItem("xp_dictation_helper_tab");
      if (saved === "ipa" || saved === "translation") return saved;
    } catch {}
    return "translation";
  });
  const [copiedHelperText, setCopiedHelperText] = useState(false);

  const handleSelectHelperTab = useCallback((tab: "translation" | "ipa") => {
    setActiveHelperTab(tab);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("xp_dictation_helper_tab", tab);
      } catch {}
    }
  }, []);

  const handleCopyHelperText = useCallback((text: string) => {
    if (!text) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedHelperText(true);
      setTimeout(() => setCopiedHelperText(false), 1500);
    }
  }, []);

  // Web Audio Synthetic Dopamine Sound Feedback Toggle
  const [isSoundFeedbackEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      const saved = localStorage.getItem("xp_sound_feedback");
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  // Contraction equivalence note
  const [equivalenceNote, setEquivalenceNote] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const tokenContainerRef = useRef<HTMLDivElement>(null);
  const tokenItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const autoFocusTimerRef = useRef<number | null>(null);
  const blockSpaceUntilRef = useRef<number>(0);
  const blockWUntilRef = useRef<number>(0);
  const lastSpaceToggleAtRef = useRef<number>(0);
  const onPlayAudioRef = useRef(onPlayAudio);
  useEffect(() => {
    onPlayAudioRef.current = onPlayAudio;
  }, [onPlayAudio]);

  const lastDraftLoadedKeyRef = useRef<string>("");
  // Hydrate sentence draft from sessionStorage
  /* eslint-disable react-hooks/set-state-in-effect -- Hydrating draft from external sessionStorage */
  useEffect(() => {
    if (lessonId && sentenceIndex !== undefined) {
      const draftKey = `${lessonId}_${sentenceIndex}`;
      if (lastDraftLoadedKeyRef.current !== draftKey) {
        lastDraftLoadedKeyRef.current = draftKey;
        const draft = loadSentenceDraft(lessonId, sentenceIndex);
        if (draft) {
          setInputValue(draft);
        }
      }
    }
  }, [lessonId, sentenceIndex]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Sync hideTranslation prop changes
  /* eslint-disable react-hooks/set-state-in-effect -- Prop synchronization */
  useEffect(() => {
    if (hideTranslation !== undefined) {
      setShowTranslation(!hideTranslation);
    }
  }, [hideTranslation]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Dynamic font sizing classes based on fontSizeLevel (to rõ, dễ đọc)
  const tokenSizeClass = useMemo(() => {
    switch (fontSizeLevel) {
      case 1:
        return "min-h-[38px] sm:min-h-[40px] px-3.5 sm:px-4 py-1.5 text-base sm:text-[17px] font-bold";
      case 2:
        return "min-h-[42px] sm:min-h-[44px] px-4 sm:px-4.5 py-2 text-[17px] sm:text-lg font-bold";
      case 3:
        return "min-h-[46px] sm:min-h-[48px] px-4.5 sm:px-5 py-2.5 text-lg sm:text-xl font-bold";
      default:
        return "min-h-[34px] sm:min-h-[36px] px-3 sm:px-3.5 py-1 sm:py-1.5 text-sm sm:text-base font-bold";
    }
  }, [fontSizeLevel]);

  const inputSizeClass = useMemo(() => {
    switch (fontSizeLevel) {
      case 1:
        return "h-12 sm:h-13 text-base sm:text-lg font-medium";
      case 2:
        return "h-13 sm:h-14 text-lg sm:text-xl font-medium";
      case 3:
        return "h-14 sm:h-15 text-xl sm:text-2xl font-medium";
      default:
        return "h-10 sm:h-11 text-sm sm:text-base font-medium";
    }
  }, [fontSizeLevel]);

  // Stable key for custom proper nouns to prevent referential re-computation
  const customProperNounsKey = customProperNouns && customProperNouns.length > 0 ? customProperNouns.join("|") : "";

  // Extract proper nouns
  const properNouns = useMemo(
    () => extractProperNouns(sentenceText, customProperNouns && customProperNouns.length > 0 ? customProperNouns : undefined),
    [sentenceText, customProperNounsKey] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Tokenize words
  const [tokens, setTokens] = useState<WordToken[]>(() =>
    tokenizeSentence(sentenceText, properNouns)
  );


  // Track last rendered sentence key to prevent clearing input or resetting tokens on parent re-renders
  const lastSentenceKeyRef = useRef<string>(`${lessonId ?? ""}_${sentenceIndex ?? ""}_${sentenceText}`);

  // Reset tokens ONLY when the active sentence genuinely changes
  /* eslint-disable react-hooks/set-state-in-effect -- Resetting workspace state on genuine sentence change */
  useEffect(() => {
    const currentSentenceKey = `${lessonId ?? ""}_${sentenceIndex ?? ""}_${sentenceText}`;
    if (lastSentenceKeyRef.current !== currentSentenceKey) {
      lastSentenceKeyRef.current = currentSentenceKey;
      setTokens(tokenizeSentence(sentenceText, properNouns));
      setInputValue("");
      setInputStatus("idle");
      setIsCompleted(false);
      setEquivalenceNote(null);
    }
  }, [sentenceText, sentenceIndex, lessonId, properNouns]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Tự động xác định từ mục tiêu đang giải quyết để làm nổi bật tâm điểm (Rule 20 Royal Blue)
  const activeUnsolvedIndex = tokens.findIndex(
    (t) => t.status === "masked" || t.status === "first-letter"
  );

  // Điều phối dải từ 1 dòng trượt ngang thông minh: Lookahead 30%, Snap-Back và Edge Fade Mask
  const {
    scrollActiveIntoView,
    resetScrollToStart,
    handleTrackScroll,
    edgeMaskStyle,
  } = useSmartHorizontalWordTrack({
    containerRef: tokenContainerRef,
    itemRefs: tokenItemRefs,
    activeIndex: activeUnsolvedIndex,
    resetKey: `${lessonId ?? ""}_${sentenceIndex ?? ""}_${sentenceId}_${sentenceText}`,
    layoutDeps: [fontSizeLevel, isCollapsed, tokens.length],
  });

  // Auto-focus dictation input whenever sentence changes or mounts
  useEffect(() => {
    if (isActive && inputRef.current) {
      autoFocusTimerRef.current = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
      return () => {
        if (autoFocusTimerRef.current !== null) {
          clearTimeout(autoFocusTimerRef.current);
          autoFocusTimerRef.current = null;
        }
      };
    }
  }, [sentenceId, sentenceText, isActive]);

  // Handle sentence completion
  const checkCompletion = useCallback(
    (currentTokens: WordToken[]) => {
      const allSolved = currentTokens.every(
        (t) => t.status === "matched" || t.status === "revealed"
      );

      if (allSolved && !isCompleted) {
        setIsCompleted(true);
        if (isSoundFeedbackEnabled) {
          playSyntheticAudioFeedback("sentence_complete");
        }
        if (lessonId && sentenceIndex !== undefined) {
          clearSentenceDraft(lessonId, sentenceIndex);
        }
        if (!hideTranslation) {
          setShowTranslation(true);
        }
        if (onSentenceCompleted) {
          const matchedCount = currentTokens.filter((t) => t.status === "matched").length;
          const totalCount = currentTokens.length;
          onSentenceCompleted({ matchedCount, totalCount });
        }
      }
    },
    [isCompleted, hideTranslation, onSentenceCompleted, isSoundFeedbackEnabled, lessonId, sentenceIndex]
  );

  // Handle typing matching strictly left-to-right (complete previous word before next)
  const handleCheckWord = useCallback(
    (val: string): boolean => {
      const trimmed = val.trim();
      if (!trimmed) return false;

      const rawParts = trimmed.split(/\s+/).filter(Boolean);
      if (rawParts.length === 0) return false;

      const nextTokens = [...tokens];
      let cursorIdx = nextTokens.findIndex(
        (t) => t.status === "masked" || t.status === "first-letter"
      );
      if (cursorIdx === -1) return false;

      let matchedCountThisCall = 0;
      let detectedEquiv: string | null = null;
      let stoppedPartIndex = -1;
      let failedStatus: "near-miss" | "shake" = "shake";

      for (let partIdx = 0; partIdx < rawParts.length; partIdx++) {
        cursorIdx = nextTokens.findIndex(
          (t) => t.status === "masked" || t.status === "first-letter"
        );
        if (cursorIdx === -1) break;

        const typedRaw = rawParts[partIdx];
        const typedClean = typedRaw.replace(/[^a-zA-Z0-9'\p{L}]/gu, "").toLowerCase();
        if (!typedClean) continue;

        const targetToken = nextTokens[cursorIdx];
        const tokenClean = targetToken.clean.toLowerCase();
        const normTokenClean = tokenClean.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const normTypedClean = typedClean.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

        const isDirect = tokenClean === typedClean || normTokenClean === normTypedClean;
        const isEquiv = !isDirect && checkEquivalenceMatch(typedClean, tokenClean);

        if (isDirect || isEquiv) {
          nextTokens[cursorIdx] = { ...targetToken, status: "matched" as const };
          matchedCountThisCall++;
          if (isEquiv) {
            detectedEquiv = `Đã chuẩn hóa: "${typedRaw}" tương đương "${targetToken.clean}"`;
          }
          onWordMatched?.(targetToken.clean, cursorIdx);
          continue;
        }

        // Strict sequential enforcement: STOP on first mismatch for targetToken (no skipping ahead!)
        stoppedPartIndex = partIdx;
        const analysis = analyzeNearMissFeedback(typedClean, tokenClean);
        failedStatus = analysis.isNearMiss ? "near-miss" : "shake";
        break;
      }

      if (matchedCountThisCall > 0) {
        setTokens(nextTokens);
        if (detectedEquiv) {
          setEquivalenceNote(detectedEquiv);
          setTimeout(() => setEquivalenceNote(null), 3000);
        }
        checkCompletion(nextTokens);
      }

      if (stoppedPartIndex === -1 && matchedCountThisCall > 0) {
        // Every typed part matched sequentially!
        setInputValue("");
        setInputStatus("correct");
        if (isSoundFeedbackEnabled) {
          playSyntheticAudioFeedback("correct");
        }
        if (lessonId && sentenceIndex !== undefined) {
          clearSentenceDraft(lessonId, sentenceIndex);
        }
        setTimeout(() => {
          setInputStatus("idle");
        }, 700);
        return true;
      }

      // Preserve un-matched typed text in input so user only fixes typos cleanly
      const remainingVal =
        stoppedPartIndex >= 0 ? rawParts.slice(stoppedPartIndex).join(" ") : trimmed;
      setInputValue(remainingVal);
      if (lessonId && sentenceIndex !== undefined) {
        saveSentenceDraft(lessonId, sentenceIndex, remainingVal);
      }
      setInputStatus(failedStatus);
      scrollActiveIntoView({ onlyIfOutOfSafeZone: true });

      if (isSoundFeedbackEnabled) {
        playSyntheticAudioFeedback(failedStatus === "near-miss" ? "near_miss" : "incorrect");
      }

      if (failedStatus === "shake") {
        setTimeout(() => {
          setInputStatus((prev) => (prev === "shake" ? "idle" : prev));
        }, 650);
      }

      return matchedCountThisCall > 0;
    },
    [
      tokens,
      onWordMatched,
      checkCompletion,
      isSoundFeedbackEnabled,
      lessonId,
      sentenceIndex,
      scrollActiveIntoView,
    ]
  );

  // Input key bindings: Space = Play/Pause audio or video, Enter = Check current word, Escape = Blur
  // Native capture listeners guarantee Space & shortcut-W never leak characters into <input> under IME or CDP.
  useEffect(() => {
    const el = inputRef.current;
    if (!el || !isActive) return;

    const handleNativeKeyDown = (e: KeyboardEvent) => {
      if ((e.key === " " || e.code === "Space") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        const now = performance.now();
        blockSpaceUntilRef.current = now + 220;
        if (now - lastSpaceToggleAtRef.current > 60) {
          lastSpaceToggleAtRef.current = now;
          onPlayAudioRef.current?.();
        }
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        if (autoFocusTimerRef.current !== null) {
          clearTimeout(autoFocusTimerRef.current);
          autoFocusTimerRef.current = null;
        }
        el.blur();
        window.setTimeout(() => {
          if (document.activeElement === el) {
            el.blur();
          }
        }, 0);
      }
    };

    const handleNativeBeforeInput = (e: Event) => {
      const inputEvt = e as InputEvent;
      const data = inputEvt.data;
      const now = performance.now();
      if (data === " " && inputEvt.inputType !== "insertFromPaste") {
        e.preventDefault();
        e.stopPropagation();
      } else if (
        data &&
        data.toLowerCase() === "w" &&
        now < blockWUntilRef.current
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    el.addEventListener("keydown", handleNativeKeyDown, { capture: true });
    el.addEventListener("beforeinput", handleNativeBeforeInput, { capture: true });
    return () => {
      el.removeEventListener("keydown", handleNativeKeyDown, { capture: true });
      el.removeEventListener("beforeinput", handleNativeBeforeInput, { capture: true });
    };
  }, [isActive]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === " " || e.code === "Space") && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (autoFocusTimerRef.current !== null) {
        clearTimeout(autoFocusTimerRef.current);
        autoFocusTimerRef.current = null;
      }
      inputRef.current?.blur();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      const trimmed = inputValue.trim();
      if (trimmed) {
        handleCheckWord(trimmed);
      }
    }
  };

  // Action: Hint first letter of the word (Alt + H) - Hiển thị chữ cái đầu tiên của từ
  const handleHintFirstLetter = useCallback(() => {
    // 1. Tìm từ chưa giải quyết đầu tiên còn đang che hoàn toàn (status === "masked")
    // Nếu từ trước đó đã mở chữ cái đầu, sẽ tiếp tục mở chữ cái đầu cho từ tiếp theo
    const targetIndex = tokens.findIndex((t) => t.status === "masked");

    if (targetIndex === -1) return;

    const targetToken = tokens[targetIndex];
    const cleanWord = targetToken.clean;
    if (!cleanWord) return;

    const nextTokens = [...tokens];
    if (cleanWord.length <= 1) {
      // Từ chỉ có 1 ký tự: xem chữ cái đầu tức là giải quyết trọn vẹn từ đó
      nextTokens[targetIndex] = {
        ...targetToken,
        status: "revealed" as const,
      };
      setTokens(nextTokens);
      checkCompletion(nextTokens);
    } else {
      // Hiển thị chữ cái đầu tiên duy nhất của từ (không hiển thị từng ký tự lũy tiến)
      nextTokens[targetIndex] = {
        ...targetToken,
        status: "first-letter" as const,
        hintLength: 1,
      };
      setTokens(nextTokens);
    }

    if (inputRef.current) {
      inputRef.current.focus();
    }
    scrollActiveIntoView({ onlyIfOutOfSafeZone: true });

  }, [tokens, checkCompletion, scrollActiveIntoView]);

  // Action: Reveal next word (Alt + R) - Mở từ ngay lập tức, dọn sạch ô nhập liệu, kích hoạt hoàn thành
  const handleRevealNextWord = useCallback(() => {
    const targetIndex = tokens.findIndex(
      (t) => t.status === "masked" || t.status === "first-letter"
    );

    if (targetIndex === -1) return;

    const targetToken = tokens[targetIndex];
    const nextTokens = [...tokens];
    nextTokens[targetIndex] = {
      ...targetToken,
      status: "revealed" as const,
      hintLength: targetToken.length,
    };
    setTokens(nextTokens);

    // Dọn sạch ô input để người học không bị dính chữ cũ khi gõ từ tiếp theo
    setInputValue("");
    if (lessonId && sentenceIndex !== undefined) {
      clearSentenceDraft(lessonId, sentenceIndex);
    }
    setInputStatus("idle");

    // Luôn giữ focus trong ô input để người học tiếp tục thao tác không bị gián đoạn
    if (inputRef.current) {
      inputRef.current.focus();
    }


    // Kích hoạt kiểm tra hoàn thành nếu tất cả từ đã được giải quyết
    checkCompletion(nextTokens);
  }, [tokens, checkCompletion, lessonId, sentenceIndex]);

  // Action: Reveal all words (Alt + A)
  const handleRevealAll = useCallback(() => {
    const nextTokens = tokens.map((token) => ({
      ...token,
      status:
        token.status === "matched" ? ("matched" as const) : ("revealed" as const),
    }));
    setTokens(nextTokens);
    setShowTranslation(true);
    checkCompletion(nextTokens);
  }, [tokens, checkCompletion]);

  // Action: Reset this sentence
  const handleResetSentence = useCallback(() => {
    setTokens(tokenizeSentence(sentenceText, properNouns));
    setInputValue("");
    if (lessonId && sentenceIndex !== undefined) {
      clearSentenceDraft(lessonId, sentenceIndex);
    }
    setInputStatus("idle");
    setIsCompleted(false);
    resetScrollToStart("auto");
  }, [sentenceText, properNouns, lessonId, sentenceIndex, resetScrollToStart]);

  // Global Keyboard Shortcuts: W -> focus Input, Alt+H/R/A, Alt+P / Ctrl+Space
  useEffect(() => {
    if (!isActive) return;

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      const isAnyInputFocused = Boolean(
        activeEl &&
          (activeEl.tagName === "INPUT" ||
            activeEl.tagName === "TEXTAREA" ||
            activeEl.tagName === "SELECT" ||
            activeEl.isContentEditable)
      );
      const isInsideDialog = Boolean(activeEl?.closest?.('[role="dialog"]'));

      if (
        !isAnyInputFocused &&
        !isInsideDialog &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.shiftKey &&
        (e.key === "w" || e.key === "W" || e.code === "KeyW")
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        blockWUntilRef.current = performance.now() + 220;
        if (autoFocusTimerRef.current !== null) {
          clearTimeout(autoFocusTimerRef.current);
          autoFocusTimerRef.current = null;
        }
        const focusInputCleanly = () => {
          const el = inputRef.current;
          if (!el) return;
          el.focus();
          const len = el.value.length;
          try {
            el.setSelectionRange(len, len);
          } catch {}
          setFocusPulse(true);
          setTimeout(() => setFocusPulse(false), 600);
          scrollActiveIntoView({ onlyIfOutOfSafeZone: true });
        };
        if (typeof window !== "undefined") {
          window.setTimeout(focusInputCleanly, 0);
        } else {
          focusInputCleanly();
        }
        return;
      }

      const isOtherInputFocused = Boolean(
        isAnyInputFocused && activeEl !== inputRef.current
      );
      if (isOtherInputFocused || isInsideDialog) return;

      if (e.altKey && (e.key === "h" || e.key === "H")) {
        e.preventDefault();
        handleHintFirstLetter();
      } else if (e.altKey && (e.key === "r" || e.key === "R")) {
        e.preventDefault();
        handleRevealNextWord();
      } else if (e.altKey && (e.key === "a" || e.key === "A")) {
        e.preventDefault();
        handleRevealAll();
      } else if ((e.altKey && (e.key === "p" || e.key === "P")) || (e.ctrlKey && e.code === "Space")) {
        e.preventDefault();
        if (onPlayAudio) onPlayAudio();
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", handleGlobalKeyDown, { capture: true });
  }, [
    isActive,
    handleHintFirstLetter,
    handleRevealNextWord,
    handleRevealAll,
    onPlayAudio,
    scrollActiveIntoView,
  ]);

  // Single word click handler (reveal or pronunciation)
  const handleTokenClick = (index: number) => {
    const token = tokens[index];
    if (token.status === "masked" || token.status === "first-letter") {
      // Nhấp vào khối từ bị che: hiển thị từ, dọn sạch input, focus và kiểm tra hoàn thành
      const nextTokens = [...tokens];
      nextTokens[index] = { ...token, status: "revealed", hintLength: token.length };
      setTokens(nextTokens);

      setInputValue("");
      if (lessonId && sentenceIndex !== undefined) {
        clearSentenceDraft(lessonId, sentenceIndex);
      }
      setInputStatus("idle");

      if (inputRef.current) {
        inputRef.current.focus();
      }


      checkCompletion(nextTokens);
    } else {
      // Already revealed or matched: trigger pronounce/dictionary
      if (onWordClick) {
        onWordClick(token.clean);
      }
    }
  };

  const handleInsertProperNoun = (noun: string) => {
    setInputValue((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${noun}` : noun;
    });
    if (inputRef.current) {
      inputRef.current.focus();
    }
    scrollActiveIntoView({ onlyIfOutOfSafeZone: true });
  };

  const solvedCount = tokens.filter(
    (t) => t.status === "matched" || t.status === "revealed"
  ).length;
  const matchedCount = tokens.filter((t) => t.status === "matched").length;
  const canResetSentence =
    Boolean(inputValue.trim()) || tokens.some((t) => t.status !== "masked");

  return (
    <div className="w-full space-y-2 font-sans transition-all">
      {/* 2. WORD MASK TOKENS SECTION */}
      <div className="space-y-1.5 pt-0">
        {/* Sub-bar: [ⓘ Nhấn để xem từ · 0/18] + [✨ Tên riêng] on left and [👁 Hiện tất cả] on right */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1 gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-medium flex-wrap">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Nhấn ô để mở từ</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="font-sans font-semibold tabular-nums text-slate-600 dark:text-slate-300">
              {solvedCount}/{tokens.length} từ
            </span>

            {/* Smart Proper Nouns Unboxed Inline Shortcut */}
            {properNouns.length > 0 && (
              <div className="inline-flex items-center gap-1.5 ml-1 sm:ml-2 pl-2 border-l border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <Sparkles className="w-3 h-3 text-[#0059bb] dark:text-sky-400 shrink-0" />
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Tên riêng:</span>
                <div className="inline-flex items-center gap-1 flex-wrap">
                  {properNouns.map((noun, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleInsertProperNoun(noun)}
                      title={`Nhấp để điền "${noun}" vào ô chính tả`}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0059bb]/8 hover:bg-[#0059bb] text-[#0059bb] hover:text-white dark:bg-sky-500/12 dark:text-sky-300 dark:hover:bg-sky-500 dark:hover:text-white font-semibold text-xs transition-colors cursor-pointer select-none active:scale-95"
                    >
                      {noun}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {!isCompleted && (
            <button
              type="button"
              onClick={handleRevealAll}
              className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer select-none group shrink-0"
              title="Hiện tất cả các từ trong câu (Alt+A)"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white" />
              <span className="font-semibold">Hiện tất cả</span>
            </button>
          )}
        </div>

        {/* Masked / Revealed Token Row (Clean unboxed surface — shifts color cleanly with typing status) */}
        <div
          data-testid="dictation-word-box"
          className={`px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl border transition-colors duration-200 overflow-hidden ${
            inputStatus === "near-miss"
              ? "bg-amber-50/80 dark:bg-amber-950/35 border-amber-400/90 dark:border-amber-600/80 ring-1 ring-amber-400/20"
              : inputStatus === "correct"
              ? "bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-400/80 dark:border-emerald-700/70"
              : inputStatus === "shake"
              ? "bg-rose-50/60 dark:bg-rose-950/25 border-rose-300/90 dark:border-rose-700/70"
              : "bg-slate-100/55 dark:bg-slate-900/45 border-slate-200/65 dark:border-slate-800/70"
          }`}
        >
          <div
            ref={tokenContainerRef}
            onScroll={handleTrackScroll}
            style={{ scrollbarWidth: "none", msOverflowStyle: "none", ...edgeMaskStyle }}
            className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto overflow-y-hidden hide-scrollbar [&::-webkit-scrollbar]:hidden py-1.5 px-1.5 w-full min-w-0 touch-pan-x"
          >
              {tokens.map((token, idx) => {
                const isMatched = token.status === "matched";
                const isRevealed = token.status === "revealed";
                const isFirstLetter = token.status === "first-letter";
                const isSolved = isMatched || isRevealed;
                const isActiveToken = idx === activeUnsolvedIndex;

                // Render text inside block
                let displayContent: React.ReactNode = token.dots;
                if (isSolved) {
                  displayContent = token.clean;
                } else if (isFirstLetter) {
                  const hLen = token.hintLength || 1;
                  displayContent =
                    (token.clean.slice(0, hLen) || token.clean.charAt(0)) +
                    "•".repeat(Math.max(0, token.length - hLen));
                } else if (token.isProperNoun) {
                  displayContent = (
                    <span className="inline-flex items-center gap-1 text-[#0059bb] dark:text-sky-300 font-bold">
                      <Sparkles className="w-2.5 h-2.5 shrink-0 text-[#0059bb] dark:text-sky-400" />
                      <span>{token.dots}</span>
                    </span>
                  );
                }

                return (
                  <div
                    key={token.id}
                    ref={(el) => {
                      tokenItemRefs.current[idx] = el;
                    }}
                    className="inline-flex items-center shrink-0"
                  >
                    {token.leadingPunc && (
                      <span className="text-slate-400 dark:text-slate-500 font-semibold mr-0.5 text-xs sm:text-sm">
                        {token.leadingPunc}
                      </span>
                    )}

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleTokenClick(idx)}
                      title={
                        token.isProperNoun && !isSolved
                          ? `Tên riêng: Nhấn để xem (${token.clean})`
                          : isSolved
                          ? `Từ: ${token.clean}`
                          : "Nhấn để xem từ"
                      }
                      className={`${tokenSizeClass} relative ${
                        isSolved ? "font-sans tracking-normal" : "font-mono tracking-wide"
                      } rounded-lg transition-colors cursor-pointer select-none flex items-center justify-center ${
                        isMatched
                          ? "bg-emerald-600 text-white font-bold border border-emerald-600"
                          : isRevealed
                          ? token.isProperNoun
                            ? "bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-sky-200 font-bold border border-blue-300/80 dark:border-blue-700"
                            : "bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-white font-bold border border-slate-300/80 dark:border-slate-600"
                          : isFirstLetter
                          ? "bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 font-bold border-2 border-amber-500"
                          : isActiveToken
                          ? inputStatus === "near-miss"
                            ? "bg-amber-50 dark:bg-amber-950/45 text-amber-800 dark:text-amber-300 font-extrabold border-2 border-amber-500 ring-2 ring-amber-500/25"
                            : "bg-[#0059bb]/8 dark:bg-sky-500/15 text-[#0059bb] dark:text-sky-300 font-extrabold border-2 border-[#0059bb] ring-2 ring-[#0059bb]/15 dark:border-sky-400 dark:ring-sky-400/20"
                          : token.isProperNoun
                          ? "bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/80 text-[#0059bb] dark:text-sky-300 font-semibold hover:border-[#0059bb] dark:hover:border-sky-400"
                          : "bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold hover:border-slate-400 hover:text-slate-900 dark:hover:border-slate-500 dark:hover:text-white"
                      }`}
                    >
                      {displayContent}
                    </motion.button>

                    {token.trailingPunc && (
                      <span className="text-slate-400 dark:text-slate-500 font-semibold ml-0.5 text-xs sm:text-sm">
                        {token.trailingPunc}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. DICTATION INPUT FIELD (Tuân thủ Rule 6 Wadhah Aloui: Nhãn Ngoài Rõ Nét) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5 text-xs font-bold text-slate-700 dark:text-slate-200 select-none">
            <label
              htmlFor={`dictation-input-${sentenceId}`}
              className="flex items-center gap-1.5 cursor-pointer hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
            >
              <PenLine className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
              <span>Nội dung nghe chép chính tả</span>
            </label>
            <span className="text-[11.5px] font-medium text-slate-400 dark:text-slate-500 hidden sm:inline">
              <strong className="font-semibold text-slate-600 dark:text-slate-300">Enter</strong> kiểm tra ·{" "}
              <strong className="font-semibold text-slate-600 dark:text-slate-300">Alt+H</strong> chữ đầu ·{" "}
              <strong className="font-semibold text-slate-600 dark:text-slate-300">Alt+R</strong> mở từ
            </span>
          </div>

          <motion.div
            animate={
              inputStatus === "shake"
                ? { x: [-4, 4, -3, 3, -1, 1, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.35 }}
            className="relative"
          >
            <input
              ref={inputRef}
              data-dictation-input="true"
              id={`dictation-input-${sentenceId}`}
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={inputValue}
              onChange={(e) => {
                const rawVal = e.target.value;
                const now = performance.now();
                const nativeEvt = e.nativeEvent as InputEvent | undefined;
                const isPaste = nativeEvt?.inputType === "insertFromPaste";
                const insertedData = nativeEvt?.data;

                // Shield 1: Never leak stray 'w' when W shortcut jumped focus into the input
                if (
                  !isPaste &&
                  now < blockWUntilRef.current &&
                  (insertedData?.toLowerCase() === "w" ||
                    rawVal.slice(inputValue.length).toLowerCase() === "w")
                ) {
                  blockWUntilRef.current = 0;
                  e.target.value = inputValue;
                  return;
                }

                // Shield 2: Never insert a spacebar character when Space toggles Play/Pause
                if (
                  !isPaste &&
                  (now < blockSpaceUntilRef.current ||
                    insertedData === " " ||
                    rawVal === inputValue + " ")
                ) {
                  e.target.value = inputValue;
                  return;
                }

                setInputValue(rawVal);
                scrollActiveIntoView({ onlyIfOutOfSafeZone: true });
                if (inputStatus === "shake") {
                  setInputStatus("idle");
                }
                if (!rawVal.trim()) {
                  setInputStatus("idle");
                }
                if (lessonId && sentenceIndex !== undefined) {
                  if (rawVal) {
                    saveSentenceDraft(lessonId, sentenceIndex, rawVal);
                  } else {
                    clearSentenceDraft(lessonId, sentenceIndex);
                  }
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder="Điền câu đã nghe..."
              className={`w-full ${inputSizeClass} pl-4 ${
                inputValue ? "pr-10" : "pr-4"
              } py-2.5 sm:py-3 rounded-xl font-medium transition-all outline-none bg-white dark:bg-slate-900 border ${
                inputStatus === "correct"
                  ? "border-2 border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/15"
                  : inputStatus === "near-miss"
                  ? "border-2 border-amber-500 bg-amber-50/45 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100 ring-2 ring-amber-500/20"
                  : inputStatus === "shake"
                  ? "border-2 border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 ring-2 ring-rose-500/15"
                  : focusPulse
                  ? "border-2 border-[#0059bb] dark:border-sky-400 ring-2 ring-[#0059bb]/25 dark:ring-sky-400/25 text-slate-900 dark:text-white"
                  : "border-slate-200/90 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#0059bb] dark:focus:border-sky-500 focus:ring-2 focus:ring-[#0059bb]/15 dark:focus:ring-sky-500/15"
              }`}
            />
            {inputValue && (
              <button
                type="button"
                onClick={() => {
                  setInputValue("");
                  setInputStatus("idle");
                  if (lessonId && sentenceIndex !== undefined) {
                    clearSentenceDraft(lessonId, sentenceIndex);
                  }
                  inputRef.current?.focus();
                }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
                title="Xóa nội dung"
                aria-label="Xóa nội dung"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </motion.div>

          {/* Clean Equivalence Note only when normalized */}
          <AnimatePresence>
            {equivalenceNote && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium"
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{equivalenceNote}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 4. STREAMLINED ACTION CAPSULE DECK (Unified with ShadowingActionDeck: Soft Tonal Left + Weightless Ghost Right) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            {/* Soft Tonal Pill: First Letter Hint */}
            <button
              type="button"
              disabled={isCompleted || activeUnsolvedIndex === -1}
              onClick={handleHintFirstLetter}
              title="Gợi ý chữ cái đầu tiên của từ đang làm (Alt+H)"
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200/75 dark:bg-slate-800/85 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]/35 disabled:opacity-40 disabled:pointer-events-none flex-1 sm:flex-initial"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Xem chữ đầu</span>
            </button>

            {/* Soft Tonal Pill: Reveal Current Word */}
            <button
              type="button"
              disabled={isCompleted || activeUnsolvedIndex === -1}
              onClick={handleRevealNextWord}
              title="Mở toàn bộ từ đang làm và chuyển sang từ kế tiếp (Alt+R)"
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200/75 dark:bg-slate-800/85 dark:hover:bg-slate-800 transition-colors duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]/35 disabled:opacity-40 disabled:pointer-events-none flex-1 sm:flex-initial"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              <span>Xem từ</span>
            </button>
          </div>

          {/* Right Weightless Ghost Utilities (Zero Sky-Blue Box, Contextual Reset Only) */}
          <div className="flex items-center justify-end gap-1 ml-auto">
            {(translation || ipa) && (
              <button
                type="button"
                aria-pressed={showTranslation}
                onClick={() => {
                  if (onToggleTranslation) {
                    onToggleTranslation();
                  } else {
                    setShowTranslation((prev) => !prev);
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]/35"
              >
                {showTranslation ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    <span>Ẩn gợi ý</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>Dịch · IPA</span>
                  </>
                )}
              </button>
            )}

            {canResetSentence && (
              <button
                type="button"
                onClick={handleResetSentence}
                title="Xóa nháp & làm lại câu này"
                aria-label="Làm lại câu này"
                className="h-9 w-9 rounded-full text-slate-400 hover:text-slate-800 dark:text-slate-500 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer flex items-center justify-center active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]/35"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 5. IPA & VIETNAMESE TRANSLATION UNBOXED HAIRLINE ACCORDION WITH UNDERLINE TABS */}
        <AnimatePresence>
          {showTranslation && (translation || ipa) && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -4 }}
              className="pt-2.5 mt-1 border-t border-slate-200/75 dark:border-slate-800/80 space-y-2.5 overflow-hidden"
            >
              {/* TAB CHUYỂN BÊN DỊCH VÀ BÊN IPA — Dashboard Leaderboard Underline Tab Style */}
              {translation && ipa && (
                <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-slate-800">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleSelectHelperTab("translation")}
                      className={`pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px ${
                        activeHelperTab === "translation"
                          ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-bold"
                          : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
                      }`}
                    >
                      <Languages className="w-3.5 h-3.5 shrink-0" />
                      <span>Bản dịch</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectHelperTab("ipa")}
                      className={`pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px ${
                        activeHelperTab === "ipa"
                          ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-bold"
                          : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
                      }`}
                    >
                      <Speech className="w-3.5 h-3.5 shrink-0" />
                      <span>Phiên âm IPA</span>
                    </button>
                  </div>

                  {/* Nút sao chép nội dung đang xem */}
                  <button
                    type="button"
                    onClick={() => {
                      const textToCopy =
                        activeHelperTab === "ipa"
                          ? (ipa.startsWith("/") ? ipa : `/${ipa}/`)
                          : translation.replace(/^(?:Việt|viet|vi|vn|Vietnamese|tiếng việt)?\s*:\s*/i, "").trim();
                      handleCopyHelperText(textToCopy);
                    }}
                    className="pb-2 text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors text-xs flex items-center gap-1 cursor-pointer"
                    title="Sao chép nội dung"
                  >
                    {copiedHelperText ? (
                      <span className="text-emerald-600 dark:text-emerald-400 text-[11px] font-bold flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[2.5]" /> Đã chép
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold flex items-center gap-1">
                        <Copy className="w-3 h-3" /> Sao chép
                      </span>
                    )}
                  </button>
                </div>
              )}

              {/* NỘI DUNG TAB HIỂN THỊ */}
              {/* Tab 1: Bản dịch tiếng Việt */}
              {((activeHelperTab === "translation" && translation) || (!ipa && translation)) && (
                <div className="pl-3.5 pr-3 py-1.5 border-l-2 border-[#0059bb]/70 dark:border-sky-400/70 bg-[#0059bb]/5 dark:bg-sky-500/10 rounded-r-xl text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 font-medium leading-relaxed break-words">
                  {translation.replace(/^(?:Việt|viet|vi|vn|Vietnamese|tiếng việt)?\s*:\s*/i, "").trim()}
                </div>
              )}

              {/* Tab 2: Phiên âm IPA */}
              {((activeHelperTab === "ipa" && ipa) || (!translation && ipa)) && (
                <div className="flex items-start gap-2.5 text-xs sm:text-sm py-0.5">
                  <div className="flex items-center gap-1 font-bold text-[#0059bb] dark:text-sky-400 shrink-0 mt-0.5">
                    <Speech className="w-4 h-4 shrink-0 text-[#0059bb] dark:text-sky-400" />
                    <span>IPA:</span>
                  </div>
                  <p className="font-mono font-bold tracking-wide text-slate-900 dark:text-white leading-relaxed text-xs sm:text-[14px] selection:bg-blue-100 dark:selection:bg-blue-900/40 select-all">
                    {ipa.startsWith("/") ? ipa : `/${ipa}/`}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      {/* Unboxed Single-Row Completion Strip (Matching ShadowingEvaluationStrip & AudioSectionHeader) */}
      <AnimatePresence mode="wait">
        {isCompleted && (
          <motion.div
            key="dictation-completed-strip"
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="pt-2.5 mt-1 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-2.5 flex-wrap"
          >
            <div className="flex items-center gap-2 flex-wrap min-w-0 text-xs">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold font-sans tabular-nums border shrink-0 ${
                  matchedCount > 0
                    ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700"
                }`}
              >
                {matchedCount > 0 && <Check className="w-3 h-3 stroke-[2.6]" />}
                <span>
                  {matchedCount === tokens.length
                    ? `${matchedCount}/${tokens.length} từ`
                    : matchedCount > 0
                      ? `${matchedCount}/${tokens.length} từ đúng`
                      : `Đã mở ${tokens.length} từ`}
                </span>
              </span>

              <span className="font-bold text-slate-900 dark:text-white">
                {matchedCount === tokens.length
                  ? "Hoàn thành chính xác"
                  : matchedCount > 0
                    ? "Hoàn thành câu"
                    : "Đã hiển thị đáp án"}
              </span>

              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>

              <span className="text-slate-500 dark:text-slate-400 font-medium">
                <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  +15 XP
                </span>
                {" · Bấm Enter sang câu tiếp theo"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleResetSentence}
              className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer active:scale-95 shrink-0 ml-auto"
            >
              <RotateCcw className="w-3 h-3 text-[#0059bb] dark:text-sky-400" />
              <span>Làm lại</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
