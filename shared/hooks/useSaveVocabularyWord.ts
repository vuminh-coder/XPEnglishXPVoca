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
}

/**
 * Shared hook to bookmark/save a vocabulary word into the SM-2 review notebook,
 * synchronizing `useVocabularyStore`, user-scoped `localStorage`, and `/api/user/vocab`.
 */
export function useSaveVocabularyWord() {
  const user = useAuthStore((s) => s.user);
  const addToast = useNotificationStore((s) => s.addToast);
  const learned = useVocabularyStore((s) => s.learned);
  const [isSavingWord, setIsSavingWord] = useState(false);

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
      const userId = user?.id || "local_user";
      const authenticated = isAuthenticatedUserId(user?.id);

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
          localStorage.setItem(
            `xp_voca_learned_${userId}`,
            JSON.stringify(updatedList)
          );
          const customKey = `xp_voca_custom_notebook_${userId}`;
          const parsed = JSON.parse(localStorage.getItem(customKey) || "[]");
          if (
            Array.isArray(parsed) &&
            !parsed.some((w: { word?: string }) => w.word?.toLowerCase() === wordLower)
          ) {
            parsed.push({
              word: wordLower,
              phonetic: resolvedPhonetic,
              pos: resolvedPos,
              definitionVn: resolvedDef,
              savedAt: nowIso,
            });
            localStorage.setItem(customKey, JSON.stringify(parsed));
          }
        } catch {}
      }

      const currentUser = useUserStore.getState().user;
      if (currentUser) {
        useUserStore.setState({
          user: {
            ...currentUser,
            wordsLearned: (currentUser.wordsLearned || 0) + 1,
          },
        });
      }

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
              proficiency: 1,
              isFavorite: true,
              lastPracticed: nowIso,
              nextReview: nowIso,
            }),
          });
          if (!res.ok) {
            console.warn("Failed to sync vocab bookmark to PostgreSQL:", res.status);
          }
        } catch (err) {
          console.error("Failed to sync vocab bookmark to PostgreSQL:", err);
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
    [user?.id, addToast]
  );

  return {
    saveWordToNotebook,
    isWordSaved,
    isSavingWord,
  };
}
