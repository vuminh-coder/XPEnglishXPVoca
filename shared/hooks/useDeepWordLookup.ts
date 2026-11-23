"use client";

import { useState, useCallback, useRef } from "react";
import { lookupWordDeep, type DeepWordDefinition } from "@/features/vocabulary/data/deepDictionary";

const WORD_CACHE = new Map<string, DeepWordDefinition>();
const MAX_WORD_CACHE_SIZE = 200;

function setWordCache(key: string, value: DeepWordDefinition) {
  if (WORD_CACHE.size >= MAX_WORD_CACHE_SIZE) {
    const oldestKey = WORD_CACHE.keys().next().value;
    if (oldestKey) WORD_CACHE.delete(oldestKey);
  }
  WORD_CACHE.set(key, value);
}

/**
 * Chuẩn hóa & loại bỏ nội dung giữ chỗ thừa khi chưa có định nghĩa sâu trong từ điển nội bộ.
 */
function sanitizeInitialDefinition(
  def: DeepWordDefinition,
  cleanWord: string,
  contextSentence?: string
): { sanitized: DeepWordDefinition; needsEnrichment: boolean } {
  const lower = cleanWord.toLowerCase();
  const isPlaceholderMeaning =
    !def.meaning || def.meaning.trim() === "Từ vựng theo ngữ cảnh hội thoại";
  const isPlaceholderDetail =
    !def.detailMeaning ||
    def.detailMeaning.includes("Bấm biểu tượng loa") ||
    def.detailMeaning.includes("nghe phát âm chuẩn") ||
    def.detailMeaning.includes("từ vựng thông dụng trong giao tiếp");
  const isPlaceholderExample =
    !def.example ||
    def.example.includes("Bấm loa để nghe") ||
    def.example.startsWith("Usage example of") ||
    def.example.includes("Hãy thử đặt câu phản xạ với từ") ||
    def.example.includes("when speaking English.");
  const isPlaceholderIpa = !def.ipa || def.ipa === `/${lower}/`;

  const sanitized: DeepWordDefinition = {
    ...def,
    word: def.word || cleanWord,
    ipa: def.ipa || `/${lower}/`,
    pos: def.pos || "Từ vựng",
    meaning: isPlaceholderMeaning ? "" : def.meaning,
    detailMeaning: isPlaceholderDetail ? "" : def.detailMeaning,
    example: isPlaceholderExample ? (contextSentence?.trim() || "") : def.example,
  };

  return {
    sanitized,
    needsEnrichment: isPlaceholderMeaning || isPlaceholderDetail || isPlaceholderIpa,
  };
}

/**
 * Hook tra từ điển dùng chung cho cả Dictation (Audio/Video) và Shadowing (Audio/Video).
 * Hiển thị tức thì dữ liệu nội bộ, khử text giữ chỗ thừa và làm giàu ngầm qua /api/dictionary/lookup.
 */
export function useDeepWordLookup() {
  const [selectedWord, setSelectedWord] = useState<DeepWordDefinition | null>(null);
  const [isWordLookupLoading, setIsWordLookupLoading] = useState(false);
  const activeRequestIdRef = useRef(0);

  const clearWordLookup = useCallback(() => {
    activeRequestIdRef.current += 1;
    setSelectedWord(null);
    setIsWordLookupLoading(false);
  }, []);

  const lookupWord = useCallback((rawWord: string, contextSentence?: string) => {
    const cleanWord = rawWord.replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "").trim();
    if (!cleanWord) return;

    const cacheKey = cleanWord.toLowerCase();
    const requestId = ++activeRequestIdRef.current;

    const cached = WORD_CACHE.get(cacheKey);
    if (cached) {
      setSelectedWord({
        ...cached,
        word: cleanWord,
        example: cached.example || contextSentence?.trim() || "",
      });
      setIsWordLookupLoading(false);
      return;
    }

    const baseDef = lookupWordDeep(cleanWord);
    const { sanitized, needsEnrichment } = sanitizeInitialDefinition(
      baseDef,
      cleanWord,
      contextSentence
    );

    if (!needsEnrichment) {
      setWordCache(cacheKey, sanitized);
      setSelectedWord(sanitized);
      setIsWordLookupLoading(false);
      return;
    }

    setSelectedWord(sanitized);
    setIsWordLookupLoading(true);

    fetch(`/api/dictionary/lookup?word=${encodeURIComponent(cacheKey)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (activeRequestIdRef.current !== requestId) return;
        if (!data) {
          setSelectedWord((prev) =>
            prev
              ? {
                  ...prev,
                  meaning: prev.meaning || cleanWord,
                }
              : prev
          );
          return;
        }

        const rawApiMeaning = data.meaning ? data.meaning.trim().replace(/[:;]+$/, "").trim() : "";
        const enrichedMeaning =
          rawApiMeaning && rawApiMeaning.toLowerCase() !== cacheKey
            ? rawApiMeaning
            : sanitized.meaning || cleanWord;

        const merged: DeepWordDefinition = {
          ...sanitized,
          word: cleanWord,
          ipa:
            data.ipa && data.ipa !== `/${cacheKey}/`
              ? data.ipa
              : sanitized.ipa,
          pos:
            data.pos && data.pos !== "Từ vựng"
              ? data.pos
              : sanitized.pos,
          meaning: enrichedMeaning,
          detailMeaning: data.englishDef || sanitized.detailMeaning || "",
          example:
            data.example && !data.example.startsWith("Usage example of")
              ? data.example
              : sanitized.example,
        };

        setWordCache(cacheKey, merged);
        setSelectedWord(merged);
      })
      .catch(() => {
        if (activeRequestIdRef.current !== requestId) return;
        setSelectedWord((prev) =>
          prev
            ? {
                ...prev,
                meaning: prev.meaning || cleanWord,
              }
            : prev
        );
      })
      .finally(() => {
        if (activeRequestIdRef.current === requestId) {
          setIsWordLookupLoading(false);
        }
      });
  }, []);

  return {
    selectedWord,
    isWordLookupLoading,
    lookupWord,
    clearWordLookup,
    setSelectedWord,
  };
}
