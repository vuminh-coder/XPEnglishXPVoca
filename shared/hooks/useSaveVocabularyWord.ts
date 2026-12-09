"use client";

import { useCallback, useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUserStore } from "@/stores/userStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";

export interface SaveVocabularyWordInput {
  word: string;
  phonetic?: string;
  pos?: string;
  definitionVn: string;
  detailMeaning?: string;
  example?: string;
  context?: string;
}

/**
 * Shared hook to bookmark/save a vocabulary word into the SM-2 review notebook,
 * synchronizing `useVocabularyStore`, user-scoped `localStorage`, and `/api/user/vocab`
 * with deterministic rollback if server persistence fails.
 */
export function useSaveVocabularyWord() {
  const authUser = useAuthStore((s) => s.user);
  const storeUser = useUserStore((s) => s.user);
  const addToast = useNotificationStore((s) => s.addToast);
  const learned = useVocabularyStore((s) => s.learned);
  const [isSavingWord, setIsSavingWord] = useState(false);

  const effectiveUserId = authUser?.id || storeUser?.id || "local_user";

  const isWordSaved = useCallback(
    (rawWord?: string | null): boolean => {
      if (!rawWord) return false;
      const lower = rawWord.trim().toLowerCase();
      if (!lower) return false;
      return learned.some(
        (item) =>
          (item.word && item.word.toLowerCase() === lower) ||
          (item.vocabId && item.vocabId.toLowerCase() === lower)
      );
    },
    [learned]
  );

  const saveWordToNotebook = useCallback(
    async (input: SaveVocabularyWordInput): Promise<boolean> => {
      const trimmedWord = input.word?.trim();
      if (!trimmedWord) return false;

      const wordLower = trimmedWord.toLowerCase();
      const userId = effectiveUserId;
      const authenticated = isAuthenticatedUserId(userId);

      const currentLearned = useVocabularyStore.getState().learned;
      const exists = currentLearned.some(
        (l) =>
          (l.word && l.word.toLowerCase() === wordLower) ||
          (l.vocabId && l.vocabId.toLowerCase() === wordLower)
      );

      if (exists) {
        addToast({
          type: "info",
          title: "Từ đã có trong Notebook!",
          message: `Từ "${trimmedWord}" đã được lưu trước đó rồi.`,
        });
        return false;
      }

      const nowIso = new Date().toISOString();
      const resolvedPhonetic = input.phonetic || `/${wordLower}/`;
      const resolvedPos = input.pos || "vocabulary";
      const resolvedDef =
        input.definitionVn || `Từ vựng mới — nhấn để ôn tập cùng SM-2`;

      const learnedStorageKey = `xp_voca_learned_${userId}`;
      const customNotebookKey = `xp_voca_custom_notebook_${userId}`;
      const prevLearnedSnapshot = currentLearned;
      const prevLearnedRaw =
        typeof window !== "undefined" ? localStorage.getItem(learnedStorageKey) : null;
      const prevCustomRaw =
        typeof window !== "undefined" ? localStorage.getItem(customNotebookKey) : null;
      const prevUserSnapshot = useUserStore.getState().user;

      const newLearnedItem = {
        userId,
        vocabId: wordLower,
        word: wordLower,
        phonetic: resolvedPhonetic,
        pos: resolvedPos,
        definitionVn: resolvedDef,
        proficiency: 1,
        isFavorite: true,
        lastPracticed: nowIso,
        nextReview: nowIso,
      };

      const updatedList = [newLearnedItem, ...currentLearned];
      useVocabularyStore.setState({ learned: updatedList });

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(learnedStorageKey, JSON.stringify(updatedList));
          const parsed = JSON.parse(prevCustomRaw || "[]");
          if (
            Array.isArray(parsed) &&
            !parsed.some((w: { word?: string }) => w.word?.toLowerCase() === wordLower)
          ) {
            parsed.push({
              word: wordLower,
              phonetic: resolvedPhonetic,
              pos: resolvedPos,
              definitionVn: resolvedDef,
              ...(input.detailMeaning ? { detailMeaning: input.detailMeaning } : {}),
              ...(input.example ? { example: input.example } : {}),
              ...(input.context ? { context: input.context } : {}),
              savedAt: nowIso,
            });
            localStorage.setItem(customNotebookKey, JSON.stringify(parsed));
          }
        } catch {}
      }

      if (prevUserSnapshot) {
        useUserStore.setState({
          user: {
            ...prevUserSnapshot,
            wordsLearned: (prevUserSnapshot.wordsLearned || 0) + 1,
          },
        });
      }

      const rollbackOptimisticSave = () => {
        useVocabularyStore.setState({ learned: prevLearnedSnapshot });
        if (typeof window !== "undefined") {
          try {
            if (prevLearnedRaw === null) {
              localStorage.removeItem(learnedStorageKey);
            } else {
              localStorage.setItem(learnedStorageKey, prevLearnedRaw);
            }
            if (prevCustomRaw === null) {
              localStorage.removeItem(customNotebookKey);
            } else {
              localStorage.setItem(customNotebookKey, prevCustomRaw);
            }
          } catch {}
        }
        const latestUser = useUserStore.getState().user;
        if (latestUser && prevUserSnapshot && latestUser.id === prevUserSnapshot.id) {
          useUserStore.setState({
            user: {
              ...latestUser,
              wordsLearned: prevUserSnapshot.wordsLearned || 0,
            },
          });
        }
      };

      if (authenticated && typeof fetch === "function") {
        setIsSavingWord(true);
        try {
          const res = await fetch("/api/user/vocab", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              vocabId: wordLower,
              word: wordLower,
              phonetic: resolvedPhonetic,
              pos: resolvedPos,
              definition: resolvedDef,
              definitionVn: resolvedDef,
              isFavorite: true,
              lastPracticed: nowIso,
            }),
          });
          if (!res.ok) {
            rollbackOptimisticSave();
            addToast({
              type: "error",
              title: "Không thể lưu từ vựng",
              message: `Máy chủ trả lỗi (${res.status}). Dữ liệu sổ tay đã được hoàn tác.`,
            });
            return false;
          }
        } catch (err) {
          console.error("Failed to sync vocab bookmark to PostgreSQL:", err);
          rollbackOptimisticSave();
          addToast({
            type: "error",
            title: "Lỗi kết nối máy chủ",
            message: "Không thể đồng bộ từ vựng lên Sổ tay. Dữ liệu đã được hoàn tác.",
          });
          return false;
        } finally {
          setIsSavingWord(false);
        }
      }

      addToast({
        type: "success",
        title: "Đã lưu vào Sổ tay từ vựng (SM-2)!",
        message: `Từ "${trimmedWord}" sẽ tự động xuất hiện trong lịch ôn tập.`,
      });
      return true;
    },
    [effectiveUserId, addToast]
  );

  return {
    saveWordToNotebook,
    isWordSaved,
    isSavingWord,
  };
}
