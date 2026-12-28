"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  RotateCcw,
  Sparkles,
  Info,
  Check,
  CheckCircle2,
  X,
  Languages,
  PenLine,
  Speech,
  ListChecks,
  ArrowRight,
} from "lucide-react";
import { StudioHelperPanels } from "./StudioHelperPanels";
import { useUiStore } from "@/stores/uiStore";
import { useSmartHorizontalWordTrack } from "@/shared/hooks/useSmartHorizontalWordTrack";
import {
  analyzeNearMissFeedback,
  checkEquivalenceMatch,
  checkMultiWordEquivalenceMatch,
  isEligibleForDictationXp,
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
  onNextSentence?: () => void;
  onResetSentence?: () => void;
  isLastSentence?: boolean;
  autoNextSentence?: boolean;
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
  showIpa?: boolean;
  onToggleIpa?: () => void;
  showIpaByDefault?: boolean;
  isSidebarCollapsed?: boolean;
  lessonId?: string;
  sentenceIndex?: number;
  sentenceXpReward?: number;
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
  // Normalize glued em-dashes / en-dashes (e.g. "thinking—after" -> "thinking — after") so words never fuse
  const normalizedSentence = sentence
    .trim()
    .replace(/([a-zA-Z0-9\p{L}])([—–])([a-zA-Z0-9\p{L}])/gu, "$1 $2 $3");
  const rawWords = normalizedSentence.split(/\s+/);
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
  onNextSentence,
  onResetSentence,
  isLastSentence = false,
  autoNextSentence = true,
  onPlayAudio,
  onWordClick,
  isActive = true,
  customProperNouns,
  showTranslationByDefault = false,
  fontSizeLevel = 0,
  hideTranslation,
  onToggleTranslation,
  showIpa,
  onToggleIpa,
  showIpaByDefault = false,
  isSidebarCollapsed,
  lessonId,
  sentenceIndex,
  sentenceXpReward = 15,
}: DictationWorkspaceProps) {
  const { sidebarCollapsed: globalSidebarCollapsed } = useUiStore();
  const isCollapsed = isSidebarCollapsed !== undefined ? isSidebarCollapsed : globalSidebarCollapsed;
  const [inputValue, setInputValue] = useState("");
  const [inputStatus, setInputStatus] = useState<"idle" | "correct" | "near-miss" | "shake">("idle");
  const [focusPulse, setFocusPulse] = useState(false);
  const [showTranslation, setShowTranslation] = useState(
    hideTranslation !== undefined ? !hideTranslation : showTranslationByDefault
  );
  const [internalShowIpa, setInternalShowIpa] = useState(showIpaByDefault);
  const isIpaVisible = showIpa !== undefined ? showIpa : internalShowIpa;
  const [isCompleted, setIsCompleted] = useState(false);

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

  // Contraction equivalence note & spoiler-free typing hint
  const [equivalenceNote, setEquivalenceNote] = useState<string | null>(null);
  const [inlineHint, setInlineHint] = useState<{
    type: "near-miss" | "shake";
    text: string;
  } | null>(null);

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
        return "min-h-[2.375rem] sm:min-h-[2.5rem] px-3.5 sm:px-4 py-1.5 text-base sm:text-[1.0625rem] font-bold";
      case 2:
        return "min-h-[2.625rem] sm:min-h-[2.75rem] px-4 sm:px-4.5 py-2 text-[1.0625rem] sm:text-lg font-bold";
      case 3:
        return "min-h-[2.875rem] sm:min-h-[3rem] px-4.5 sm:px-5 py-2.5 text-lg sm:text-xl font-bold";
      default:
        return "min-h-[2.125rem] sm:min-h-[2.25rem] px-3 sm:px-3.5 py-1 sm:py-1.5 text-sm sm:text-base font-bold";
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
        return "h-10 sm:h-11 text-base font-medium";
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
  useEffect(() => {
    const currentSentenceKey = `${lessonId ?? ""}_${sentenceIndex ?? ""}_${sentenceText}`;
    if (lastSentenceKeyRef.current !== currentSentenceKey) {
      lastSentenceKeyRef.current = currentSentenceKey;
      setTokens(tokenizeSentence(sentenceText, properNouns));
      setInputValue("");
      setInputStatus("idle");
      setIsCompleted(false);
      setEquivalenceNote(null);
      setInlineHint(null);
    }
  }, [sentenceText, sentenceIndex, lessonId, properNouns]);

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
      let failedHintText = "";

      for (let partIdx = 0; partIdx < rawParts.length; partIdx++) {
        cursorIdx = nextTokens.findIndex(
          (t) => t.status === "masked" || t.status === "first-letter"
        );
        if (cursorIdx === -1) break;

        const typedRaw = rawParts[partIdx];
        const typedWithHyphen = typedRaw.replace(/[^a-zA-Z0-9'/\-\p{L}]/gu, "").toLowerCase();
        const typedClean = typedRaw.replace(/[^a-zA-Z0-9'\p{L}]/gu, "").toLowerCase();
        if (!typedClean) continue;

        const targetToken = nextTokens[cursorIdx];
        const tokenClean = targetToken.clean.toLowerCase();
        const tokenNoHyphen = tokenClean.replace(/[^a-z0-9'\p{L}]/gu, "");
        const normTokenClean = tokenNoHyphen.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const normTypedClean = typedClean.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

        const isDirect =
          tokenClean === typedWithHyphen ||
          tokenClean === typedClean ||
          tokenNoHyphen === typedClean ||
          normTokenClean === normTypedClean;

        if (!isDirect && partIdx + 1 < rawParts.length) {
          const combinedRaw = `${typedRaw} ${rawParts[partIdx + 1]}`;
          if (checkMultiWordEquivalenceMatch(combinedRaw, targetToken.clean)) {
            nextTokens[cursorIdx] = { ...targetToken, status: "matched" as const };
            matchedCountThisCall++;
            detectedEquiv = `Đã chuẩn hóa: "${combinedRaw}" tương đương "${targetToken.clean}"`;
            onWordMatched?.(targetToken.clean, cursorIdx);
            partIdx += 1;
            continue;
          }
        }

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
        failedHintText = analysis.isNearMiss
          ? analysis.hintLabel || "Gần đúng — kiểm tra lại chính tả từ đang chọn."
          : "Chưa khớp từ đang chọn — nghe lại hoặc bấm Xem chữ đầu.";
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
        setInlineHint(null);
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
      setInlineHint(failedHintText ? { type: failedStatus, text: failedHintText } : null);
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
      if (isCompleted) {
        onNextSentence?.();
        return;
      }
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

    setInlineHint(null);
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
    setInlineHint(null);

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
    setInlineHint(null);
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
    setInlineHint(null);
    setEquivalenceNote(null);
    setIsCompleted(false);
    resetScrollToStart("auto");
    onResetSentence?.();
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [sentenceText, properNouns, lessonId, sentenceIndex, resetScrollToStart, onResetSentence]);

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

      if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        (e.key === "h" || e.key === "H")
      ) {
        e.preventDefault();
        handleHintFirstLetter();
      } else if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        (e.key === "r" || e.key === "R")
      ) {
        e.preventDefault();
        handleRevealNextWord();
      } else if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        (e.key === "a" || e.key === "A")
      ) {
        e.preventDefault();
        handleRevealAll();
      } else if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        (e.key === "p" || e.key === "P")
      ) {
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
      setInlineHint(null);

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
    setInputValue(noun);
    setInputStatus("idle");
    setInlineHint(null);
    if (lessonId && sentenceIndex !== undefined) {
      saveSentenceDraft(lessonId, sentenceIndex, noun);
    }
    if (inputRef.current) {
      inputRef.current.focus();
    }
    scrollActiveIntoView({ onlyIfOutOfSafeZone: true });
  };

  const solvedCount = tokens.filter(
    (t) => t.status === "matched" || t.status === "revealed"
  ).length;
  const matchedCount = tokens.filter((t) => t.status === "matched").length;
  const isXpEligibleSentence = isEligibleForDictationXp(matchedCount, tokens.length);
  const activeToken = activeUnsolvedIndex >= 0 ? tokens[activeUnsolvedIndex] : null;
  const activeProperNoun =
    activeToken?.isProperNoun && !isCompleted ? activeToken.clean : null;
  const remainingProperNounCount = tokens.filter(
    (t) => t.isProperNoun && (t.status === "masked" || t.status === "first-letter")
  ).length;
  const canResetSentence =
    Boolean(inputValue.trim()) || tokens.some((t) => t.status !== "masked");
  const hasTranslation = Boolean(translation?.trim());
  const hasIpa = Boolean(ipa?.trim());

  return (
    <div className="w-full space-y-2.5 font-sans transition-all">
      {/* 2. WORD MASK TOKENS SECTION */}
      <div className="space-y-1.5 pt-0">
        {/* Sub-bar: [ⓘ Nhấn ô để mở từ · 0/18 từ] and contextual active Proper Noun only (zero early spoilers) */}
        <div className="flex items-center justify-between text-xs text-sub px-0.5 gap-2 flex-wrap min-h-[1.625rem]">
          <div className="flex items-center gap-1.5 text-sub text-xs font-medium flex-wrap">
            <Info className="w-3.5 h-3.5 text-muted-theme shrink-0" />
            <span>Nhấn ô để mở từ</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="font-sans font-semibold tabular-nums text-main">
              {solvedCount}/{tokens.length} từ
            </span>
            {remainingProperNounCount > 0 && !activeProperNoun && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  ·
                </span>
                <span className="text-xs font-medium text-muted-theme tabular-nums">
                  {remainingProperNounCount} tên riêng
                </span>
              </>
            )}
          </div>

          {activeProperNoun && (
            <div className="inline-flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-sub">Tên riêng:</span>
              <button
                type="button"
                onClick={() => handleInsertProperNoun(activeProperNoun)}
                title={`Nhấp để điền tên riêng "${activeProperNoun}" vào ô chính tả`}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-tint hover:bg-brand text-brand-text hover:text-white font-bold text-xs transition-colors cursor-pointer select-none active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              >
                {activeProperNoun}
              </button>
            </div>
          )}
        </div>

        {/* Masked / Revealed Token Strip (Unboxed baseline stage with single crisp bottom rule) */}
        <div
          data-testid="dictation-word-box"
          className={`border-b transition-colors duration-200 overflow-hidden ${
            inputStatus === "near-miss"
              ? "border-b-2 border-amber-400/90 dark:border-amber-500/80 bg-amber-50/35 dark:bg-amber-950/20"
              : inputStatus === "correct"
              ? "border-b-2 border-emerald-400/85 dark:border-emerald-500/75 bg-emerald-50/30 dark:bg-emerald-950/15"
              : inputStatus === "shake"
              ? "border-b-2 border-rose-300/90 dark:border-rose-500/80 bg-rose-50/35 dark:bg-rose-950/20"
              : "border-theme bg-transparent"
          }`}
        >
          <div
            ref={tokenContainerRef}
            lang="en"
            onScroll={handleTrackScroll}
            style={{ scrollbarWidth: "none", msOverflowStyle: "none", ...edgeMaskStyle }}
            className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto overflow-y-hidden hide-scrollbar [&::-webkit-scrollbar]:hidden py-2 px-0.5 w-full min-w-0 touch-pan-x"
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
                  const leadChars = token.clean.slice(0, hLen) || token.clean.charAt(0);
                  const tailDots = "•".repeat(Math.max(0, token.length - hLen));
                  displayContent = (
                    <span className="inline-flex items-baseline">
                      <span className="font-sans font-extrabold tracking-normal">
                        {leadChars}
                      </span>
                      {tailDots && (
                        <span className="opacity-65 tracking-[0.16em]">
                          {tailDots}
                        </span>
                      )}
                    </span>
                  );
                } else if (token.isProperNoun) {
                  displayContent = (
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={`font-sans text-xs font-bold tracking-normal leading-none ${
                          isActiveToken ? "text-brand-text" : "text-muted-theme"
                        }`}
                      >
                        Aa
                      </span>
                      <span className="tracking-[0.18em]">{token.dots}</span>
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
                      <span className="self-start pt-1.5 text-sub font-bold mr-0.5 text-sm sm:text-base leading-none select-none">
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
                          ? "Tên riêng — nhấp để xem từ"
                          : isSolved
                          ? `Từ: ${token.clean}`
                          : "Nhấn để xem từ"
                      }
                      className={`${tokenSizeClass} relative ${
                        isSolved ? "font-sans tracking-normal" : "font-mono tracking-[0.18em]"
                      } rounded-full transition-colors cursor-pointer select-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                        isMatched
                          ? "bg-emerald-600 text-white font-bold border border-emerald-600"
                          : isRevealed
                          ? token.isProperNoun
                            ? "bg-brand-tint/85 text-brand-text font-bold border border-brand-subtle"
                            : "bg-surface-hover text-main font-semibold border border-theme"
                          : isFirstLetter
                          ? "bg-amber-50/90 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 font-bold border-[1.5px] border-amber-500/90"
                          : isActiveToken
                          ? inputStatus === "near-miss"
                            ? "bg-amber-50 dark:bg-amber-950/45 text-amber-800 dark:text-amber-300 font-extrabold border-[1.5px] border-amber-500"
                            : "bg-brand-tint text-brand-text font-extrabold border-[1.5px] border-brand"
                          : token.isProperNoun
                          ? "bg-surface-input border border-dashed border-theme-strong/75 text-sub font-semibold hover:bg-surface hover:border-brand/50 hover:text-main"
                          : "bg-surface-input border border-theme text-muted-theme font-semibold hover:bg-surface hover:border-theme-strong hover:text-main"
                      }`}
                    >
                      {displayContent}
                    </motion.button>

                    {token.trailingPunc && (
                      <span className="self-end pb-1.5 text-main/75 font-bold ml-1 mr-0.5 text-sm sm:text-base leading-none select-none">
                        {token.trailingPunc}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. DICTATION INPUT FIELD (Rule 6: Nhãn Ngoài Rõ Nét) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5 text-xs font-bold text-main select-none">
            <label
              htmlFor={`dictation-input-${sentenceId}`}
              className="flex items-center gap-1.5 cursor-pointer hover:text-brand-text transition-colors"
            >
              <PenLine className="w-3.5 h-3.5 text-brand-text shrink-0" />
              <span>Nội dung nghe chép chính tả</span>
            </label>
            <span className="text-xs font-medium text-muted-theme hidden sm:inline">
              {isCompleted ? (
                <>
                  <strong className="font-semibold text-main">Enter</strong> câu tiếp theo
                </>
              ) : (
                <>
                  <strong className="font-semibold text-main">Enter</strong> kiểm tra ·{" "}
                  <strong className="font-semibold text-main">Alt+H</strong> chữ đầu ·{" "}
                  <strong className="font-semibold text-main">Alt+R</strong> mở từ
                </>
              )}
            </span>
          </div>

          <motion.div
            animate={
              inputStatus === "shake"
                ? { x: [-4, 4, -3, 3, -1, 1, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.35 }}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1 min-w-0">
              <input
                ref={inputRef}
                data-dictation-input="true"
                id={`dictation-input-${sentenceId}`}
                type="text"
                lang="en"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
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
                  if (inlineHint) {
                    setInlineHint(null);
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
                className={`w-full ${inputSizeClass} pl-4 sm:pl-5 ${
                  inputValue ? "pr-10" : "pr-4 sm:pr-5"
                } rounded-full font-medium transition-colors outline-none bg-surface-input border ${
                  inputStatus === "correct"
                    ? "border-[1.5px] border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200"
                    : inputStatus === "near-miss"
                    ? "border-[1.5px] border-amber-500 bg-amber-50/45 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100"
                    : inputStatus === "shake"
                    ? "border-[1.5px] border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200"
                    : focusPulse
                    ? "border-[1.5px] border-brand bg-surface text-main"
                    : "border-theme text-main placeholder:text-muted-theme focus:bg-surface focus:border-brand"
                }`}
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={() => {
                    setInputValue("");
                    setInputStatus("idle");
                    setInlineHint(null);
                    if (lessonId && sentenceIndex !== undefined) {
                      clearSentenceDraft(lessonId, sentenceIndex);
                    }
                    inputRef.current?.focus();
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                  title="Xóa nội dung"
                  aria-label="Xóa nội dung"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isCompleted ? (
              <button
                type="button"
                onClick={() => onNextSentence?.()}
                disabled={!onNextSentence}
                aria-label={isLastSentence ? "Hoàn thành bài học" : "Chuyển sang câu kế tiếp"}
                title={isLastSentence ? "Hoàn thành bài học (Enter)" : "Chuyển sang câu kế tiếp (Enter)"}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
              >
                <ArrowRight className="w-4 h-4 stroke-[2.2]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const trimmed = inputValue.trim();
                  if (trimmed) {
                    handleCheckWord(trimmed);
                  }
                  inputRef.current?.focus();
                }}
                disabled={!inputValue.trim()}
                aria-label="Kiểm tra từ vừa nhập"
                title="Kiểm tra từ (Enter)"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-brand hover:bg-brand-hover disabled:bg-transparent disabled:text-muted-theme text-[var(--color-primary-contrast)] inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              >
                <Check className="w-4 h-4 stroke-[2.4]" />
              </button>
            )}
          </motion.div>

          {/* Concise spoiler-free inline hint on typo / mismatch */}
          {inlineHint && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-1 px-0.5 text-xs font-medium ${
                inlineHint.type === "near-miss"
                  ? "text-amber-700 dark:text-amber-300"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {inlineHint.text}
            </p>
          )}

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

        {/* 4. STREAMLINED ACTION CAPSULE DECK (Soft Tonal Left + Weightless Ghost Right) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            {/* Soft Tonal Pill: First Letter Hint */}
            <button
              type="button"
              disabled={isCompleted || activeUnsolvedIndex === -1}
              onClick={handleHintFirstLetter}
              title="Gợi ý chữ cái đầu tiên của từ đang làm (Alt+H)"
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap text-main bg-surface-input border border-theme hover:bg-surface hover:border-theme-strong transition-colors duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] disabled:opacity-40 disabled:pointer-events-none flex-1 sm:flex-initial"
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
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap text-main bg-surface-input border border-theme hover:bg-surface hover:border-theme-strong transition-colors duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] disabled:opacity-40 disabled:pointer-events-none flex-1 sm:flex-initial"
            >
              <Eye className="w-3.5 h-3.5 text-sub shrink-0" />
              <span>Xem từ</span>
            </button>
          </div>

          {/* Right Weightless Ghost Utilities */}
          <div className="flex items-center justify-end gap-1 ml-auto">
            {hasTranslation && (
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
                title={showTranslation ? "Ẩn bản dịch tiếng Việt" : "Hiện bản dịch tiếng Việt"}
                className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                  showTranslation
                    ? "bg-brand-tint/65 text-brand-text hover:bg-brand-tint"
                    : "text-sub hover:text-main hover:bg-surface-hover"
                }`}
              >
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span>{showTranslation ? "Ẩn dịch" : "Hiện dịch"}</span>
              </button>
            )}

            {hasIpa && (
              <button
                type="button"
                aria-pressed={isIpaVisible}
                onClick={() => {
                  if (onToggleIpa) {
                    onToggleIpa();
                  } else {
                    setInternalShowIpa((prev) => !prev);
                  }
                }}
                title={isIpaVisible ? "Ẩn phiên âm IPA" : "Xem phiên âm IPA của câu"}
                className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                  isIpaVisible
                    ? "bg-brand-tint/65 text-brand-text hover:bg-brand-tint"
                    : "text-sub hover:text-main hover:bg-surface-hover"
                }`}
              >
                <Speech className="w-3.5 h-3.5 shrink-0" />
                <span>{isIpaVisible ? "Ẩn IPA" : "Xem IPA"}</span>
              </button>
            )}

            {!isCompleted && (
              <button
                type="button"
                onClick={handleRevealAll}
                title="Hiện tất cả đáp án câu này (không cộng XP · Alt+A)"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              >
                <ListChecks className="w-3.5 h-3.5 shrink-0" />
                <span>Hiện tất cả</span>
              </button>
            )}

            {canResetSentence && !isCompleted && (
              <button
                type="button"
                onClick={handleResetSentence}
                title="Xóa nháp & làm lại câu này"
                aria-label="Làm lại câu này"
                className="h-9 w-9 rounded-full text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer flex items-center justify-center active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 5. INDEPENDENT IPA & VIETNAMESE TRANSLATION HELPER PANELS */}
        <StudioHelperPanels
          translation={translation}
          ipa={ipa}
          showTranslation={showTranslation}
          showIpa={isIpaVisible}
        />

      {/* Unboxed Single-Row Completion Strip (Matching ShadowingEvaluationStrip & AudioSectionHeader) */}
      <AnimatePresence mode="wait">
        {isCompleted && (
          <motion.div
            key="dictation-completed-strip"
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="pt-2.5 mt-1 border-t border-theme flex items-center justify-between gap-2.5 flex-wrap"
          >
            <div className="flex items-center gap-2 flex-wrap min-w-0 text-xs">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold font-sans tabular-nums border shrink-0 ${
                  isXpEligibleSentence
                    ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30"
                    : "bg-surface-hover text-sub border-theme"
                }`}
              >
                {isXpEligibleSentence && <Check className="w-3 h-3 stroke-[2.6]" />}
                <span>
                  {matchedCount === tokens.length
                    ? `${matchedCount}/${tokens.length} từ`
                    : matchedCount > 0
                      ? `${matchedCount}/${tokens.length} từ đúng`
                      : `0/${tokens.length} từ`}
                </span>
              </span>

              <span className="font-bold text-main">
                {matchedCount === tokens.length
                  ? "Hoàn thành chính xác"
                  : isXpEligibleSentence
                    ? "Hoàn thành câu"
                    : matchedCount > 0
                      ? "Chưa đủ ngưỡng nhận XP"
                      : "Đã mở toàn bộ đáp án"}
              </span>

              <span className="text-sub font-medium flex items-center gap-2 flex-wrap">
                {isXpEligibleSentence ? (
                  <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    +{sentenceXpReward} XP
                  </span>
                ) : (
                  <span className="font-semibold text-sub tabular-nums">
                    {matchedCount > 0
                      ? "0 XP (cần tự gõ ≥ 50% từ)"
                      : "0 XP (không cộng khi xem đáp án)"}
                  </span>
                )}
                <span>
                  {isXpEligibleSentence && autoNextSentence && !isLastSentence
                    ? "Tự động chuyển câu sau 5s"
                    : isLastSentence
                      ? "Bấm Enter để hoàn thành bài"
                      : "Bấm Enter sang câu tiếp theo"}
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleResetSentence}
              aria-label="Làm lại câu này"
              title="Xóa nháp & làm lại câu này"
              className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold bg-surface border border-theme text-main hover:bg-surface-hover transition-colors cursor-pointer active:scale-95 shrink-0 ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
            >
              <RotateCcw className="w-3 h-3 text-brand-text" />
              <span>Làm lại</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
