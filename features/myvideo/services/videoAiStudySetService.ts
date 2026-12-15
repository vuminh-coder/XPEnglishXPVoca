import { YouTubeVideoItem } from "@/stores/videoStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { GeneratedFlashcard, LearnedVocabulary, VideoStudySetResponse } from "@/shared/types";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { getScopedStorageKey, resolveActiveStorageUserId } from "@/shared/utils/storageKeys";

const STUDY_SET_CACHE_PREFIX = "xp_video_study_set_";

export async function fetchOrGenerateVideoStudySet(
  video: YouTubeVideoItem,
  explicitUserId?: string | null
): Promise<VideoStudySetResponse> {
  const uid = resolveActiveStorageUserId(
    explicitUserId ?? useUserStore.getState().user?.id ?? null
  );
  const cacheKey = getScopedStorageKey(`${STUDY_SET_CACHE_PREFIX}${video.id}`, uid);

  // 1. Check Session Storage cache
  if (typeof window !== "undefined") {
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as VideoStudySetResponse;
        if (parsed && Array.isArray(parsed.flashcards) && parsed.flashcards.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Failed to read study set from cache:", e);
    }
  }

  // 2. Fetch from backend API
  const response = await fetch("/api/youtube/study-set", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      videoId: video.id,
      videoTitle: video.title,
      subtitles: video.subtitles || [],
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Lỗi máy chủ (${response.status}) khi sinh bộ thẻ AI`);
  }

  const result: VideoStudySetResponse = await response.json();

  // 3. Save to Session Storage
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify(result));
    } catch (e) {
      console.warn("Failed to cache study set:", e);
    }
  }

  return result;
}

export interface BatchSaveResult {
  savedCount: number;
  skippedCount: number;
  totalXpAwarded: number;
}

export function batchSaveFlashcardsToNotebook(
  flashcards: GeneratedFlashcard[],
  userId: string = "local_user",
  _awardXp?: (
    amount: number,
    skill?: "vocab" | "grammar" | "listening" | "speaking" | "reading" | "writing" | "dictation" | "shadowing"
  ) => void
): BatchSaveResult {
  if (!flashcards || flashcards.length === 0) {
    return { savedCount: 0, skippedCount: 0, totalXpAwarded: 0 };
  }

  const scopedNotebookKey = `xp_voca_custom_notebook_${userId}`;

  // 1. Snapshot previous notebook & learned caches for clean DB failure rollback
  let notebookList: any[] = [];
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem(scopedNotebookKey) || "[]";
      const parsed = JSON.parse(stored);
      notebookList = Array.isArray(parsed) ? parsed : [];
    } catch {
      notebookList = [];
    }
  }
  const previousNotebookSnapshot = [...notebookList];

  // 2. Sync to useVocabularyStore
  const currentLearned = useVocabularyStore.getState().learned;
  const previousLearnedSnapshot = [...currentLearned];
  const newLearnedItems: LearnedVocabulary[] = [];
  let savedCount = 0;
  let skippedCount = 0;

  for (const card of flashcards) {
    const wordClean = card.word.trim().toLowerCase();
    const alreadyInLearned = currentLearned.some(
      (l) => (l.word && l.word.toLowerCase() === wordClean) || l.vocabId === wordClean
    );

    if (!alreadyInLearned) {
      const newItem: LearnedVocabulary = {
        userId,
        vocabId: wordClean,
        word: wordClean,
        phonetic: card.phonetic,
        pos: card.pos,
        definitionVn: card.definitionVn,
        proficiency: 1,
        isFavorite: true,
        lastPracticed: new Date().toISOString(),
        nextReview: new Date().toISOString(),
      };
      newLearnedItems.push(newItem);
      savedCount++;
    } else {
      skippedCount++;
    }

    // Add to notebook list if not present
    const alreadyInNotebook = notebookList.some((n: any) => n.word === wordClean);
    if (!alreadyInNotebook) {
      notebookList.push({
        word: wordClean,
        phonetic: card.phonetic,
        pos: card.pos,
        definitionVn: card.definitionVn,
        contextSentence: card.contextSentence,
        savedAt: new Date().toISOString(),
      });
    }
  }

  if (newLearnedItems.length > 0) {
    const updatedLearned = [...newLearnedItems, ...currentLearned];
    useVocabularyStore.setState({ learned: updatedLearned });

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`xp_voca_learned_${userId}`, JSON.stringify(updatedLearned));
        localStorage.setItem(scopedNotebookKey, JSON.stringify(notebookList));
      } catch (e) {
        console.warn("Failed to persist to localStorage:", e);
      }
    }

    const previousWordsLearned = useUserStore.getState().user?.wordsLearned || 0;
    const currentUser = useUserStore.getState().user;
    if (currentUser) {
      useUserStore.setState({
        user: {
          ...currentUser,
          wordsLearned: previousWordsLearned + newLearnedItems.length,
        },
      });
    }

    // Background PostgreSQL sync via /api/user/vocab for authenticated accounts (with rollback on error)
    const isAuthenticatedUser = Boolean(
      useUserStore.getState().isAuthenticated &&
        userId &&
        userId !== "local_user" &&
        userId !== "guest" &&
        !userId.startsWith("demo_")
    );
    if (isAuthenticatedUser && typeof fetch === "function") {
      void (async () => {
        const syncedWordIds = new Set<string>();
        const failedWords: string[] = [];

        for (const item of newLearnedItems) {
          const itemWord = item.word || item.vocabId || "";
          if (!itemWord) continue;
          try {
            const res = await fetch("/api/user/vocab", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                vocabId: item.vocabId,
                word: itemWord,
                phonetic: item.phonetic,
                pos: item.pos,
                definition: item.definitionVn,
                definitionVn: item.definitionVn,
                isFavorite: true,
              }),
            });
            if (res.ok) {
              syncedWordIds.add(itemWord.toLowerCase());
            } else {
              failedWords.push(itemWord);
            }
          } catch {
            failedWords.push(itemWord);
          }
        }

        if (failedWords.length > 0) {
          const failedSet = new Set(failedWords.map((w) => w.toLowerCase()));
          const rolledBackLearned = [
            ...newLearnedItems.filter((item) =>
              syncedWordIds.has((item.word || item.vocabId || "").toLowerCase())
            ),
            ...previousLearnedSnapshot,
          ];
          const rolledBackNotebook = [
            ...previousNotebookSnapshot,
            ...notebookList.filter(
              (entry: any) =>
                !previousNotebookSnapshot.some((p: any) => p.word === entry.word) &&
                !failedSet.has(String(entry.word || "").toLowerCase())
            ),
          ];

          useVocabularyStore.setState({ learned: rolledBackLearned });
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem(
                `xp_voca_learned_${userId}`,
                JSON.stringify(rolledBackLearned)
              );
              localStorage.setItem(scopedNotebookKey, JSON.stringify(rolledBackNotebook));
            } catch {}
          }

          const latestUser = useUserStore.getState().user;
          if (latestUser) {
            useUserStore.setState({
              user: {
                ...latestUser,
                wordsLearned: Math.max(0, previousWordsLearned + syncedWordIds.size),
              },
            });
          }

          useNotificationStore.getState().addToast({
            type: "error",
            title: "Đồng bộ từ vựng thất bại",
            message: `Không thể lưu ${failedWords.length} từ lên máy chủ. Vui lòng thử lại sau.`,
          });
        }
      })();
    }
  }

  // Saving words into SM-2 notebook awards 0 XP (consistent with anti-bookmark-farm policy)
  void _awardXp;
  return {
    savedCount,
    skippedCount,
    totalXpAwarded: 0,
  };
}
