"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useVocabularyCatalogStore } from "@/stores/vocabularyCatalogStore";

const AI_COACH_TIMEOUT_MS = 15_000;

export interface UseVocabularyAiCoachProps {
  themeId?: string;
  themeName: string;
  themeNameEn?: string;
  awardXp?: (amount: number) => void;
  showToastMsg?: (title: string, body: string) => void;
}

export function useVocabularyAiCoach({
  themeId,
  themeName,
  themeNameEn,
}: UseVocabularyAiCoachProps) {
  const session = themeId
    ? useVocabularyCatalogStore.getState().themeAiCoachSessions[themeId]
    : undefined;

  const [aiQuestion, setAiQuestionState] = useState(() => session?.aiQuestion ?? "");
  const [aiResponse, setAiResponseState] = useState<string | null>(() => session?.aiResponse ?? null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, []);

  const setAiQuestion = useCallback(
    (q: string) => {
      setAiQuestionState(q);
      if (themeId) {
        useVocabularyCatalogStore.getState().setThemeAiCoachSession(themeId, { aiQuestion: q });
      }
    },
    [themeId]
  );

  const setAiResponse = useCallback(
    (resp: string | null) => {
      setAiResponseState(resp);
      if (themeId) {
        useVocabularyCatalogStore.getState().setThemeAiCoachSession(themeId, { aiResponse: resp });
      }
    },
    [themeId]
  );

  const handleAiAsk = useCallback(
    async (queryText?: string) => {
      const textToSend = queryText || aiQuestion;
      if (!textToSend.trim() || isAiLoading) return;

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      let didTimeout = false;
      const timeoutId = setTimeout(() => {
        didTimeout = true;
        controller.abort();
      }, AI_COACH_TIMEOUT_MS);

      setIsAiLoading(true);
      setAiResponse(null);

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            messages: [
              {
                role: "user",
                text: `Hỏi về từ vựng thuộc chủ đề ${themeName} (${themeNameEn || ""}): ${textToSend}`,
              },
            ],
          }),
        });

        const data = await res.json().catch(() => null);
        if (!isMountedRef.current) return;

        if (!res.ok) {
          if (res.status === 401) {
            setAiResponse("Bạn cần đăng nhập tài khoản để sử dụng Trợ lý AI Từ vựng.");
          } else if (res.status === 429) {
            setAiResponse("Bạn đang hỏi AI quá nhanh (429). Vui lòng chờ giây lát rồi thử lại.");
          } else {
            setAiResponse("Hệ thống AI đang tạm gián đoạn (503). Vui lòng thử lại sau giây lát!");
          }
          return;
        }

        if (data?.success && data.reply) {
          setAiResponse(data.reply);
        } else {
          setAiResponse("Hệ thống AI đang bận. Vui lòng thử lại sau giây lát!");
        }
      } catch (err) {
        if (!isMountedRef.current) return;
        const isAbort =
          err instanceof Error && err.name === "AbortError";
        if (isAbort && didTimeout) {
          setAiResponse("Trợ lý AI phản hồi quá lâu (timeout). Vui lòng thử lại sau!");
        } else if (!isAbort) {
          console.error(err);
          setAiResponse("Không có kết nối mạng. Vui lòng kiểm tra lại kết nối.");
        }
      } finally {
        clearTimeout(timeoutId);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        if (isMountedRef.current) {
          setIsAiLoading(false);
        }
      }
    },
    [aiQuestion, isAiLoading, themeName, themeNameEn, setAiResponse]
  );

  return {
    aiQuestion,
    setAiQuestion,
    aiResponse,
    setAiResponse,
    isAiLoading,
    handleAiAsk,
  };
}
