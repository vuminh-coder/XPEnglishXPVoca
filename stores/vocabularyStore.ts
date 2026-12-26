import { create } from "zustand";
import { Vocabulary, LearnedVocabulary } from "@/shared/types";
import { useUserStore } from "./userStore";
import { useDailyChallengeStore } from "./dailyChallengeStore";
import { useVocabularyCatalogStore } from "./vocabularyCatalogStore";
import { calculateSM2 } from "@/shared/utils/sm2";

interface VocabularyState {
  vocabularies: Vocabulary[];
  learned: LearnedVocabulary[];
  isVocabLoading: boolean;
  vocabSyncError: string | null;
  clearVocabSyncError: () => void;
  resetForUser: (nextUserId?: string | null) => void;
  toggleFavorite: (vocabId: string) => void;
  practiceWord: (vocabId: string, isCorrect: boolean) => void;
  loadLearnedWords: (userId: string) => Promise<void>;
  submitReview: (vocabId: string, quality: number) => Promise<boolean>;
  invalidateVocabCache: () => void;
  recordSavedVocabItem: (item: Partial<LearnedVocabulary> & { vocabId: string }) => void;
}

interface SafeFetchResult {
  ok: boolean;
  status: number;
  json: any | null;
}

const safeFetchWithStatus = async (url: string, options?: RequestInit): Promise<SafeFetchResult> => {
  try {
    const res = await fetch(url, options);
    const json = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, json };
  } catch (err) {
    console.warn(`[SafeFetch] Suppressed fetch error for ${url}:`, err);
    return { ok: false, status: 0, json: null };
  }
};

const isLocalOrGuestId = (userId?: string | null): boolean =>
  !userId || userId === "local_user" || userId.startsWith("local_user") || userId === "guest_user";

function persistLearnedSnapshot(
  updatedList: LearnedVocabulary[],
  reqUserId: string
): void {
  const activeUser = useUserStore.getState().user;
  if (activeUser && activeUser.id === reqUserId) {
    const activeSavedCount = updatedList.filter(
      (l) => l.userId === activeUser.id && (l.isFavorite || (l.proficiency && l.proficiency > 0))
    ).length;
    useUserStore.setState({ user: { ...activeUser, wordsLearned: activeSavedCount } });
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          `xp_voca_user_${activeUser.id}`,
          JSON.stringify({ ...activeUser, wordsLearned: activeSavedCount })
        );
      } catch {}
    }
  }

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(`xp_voca_learned_${reqUserId}`, JSON.stringify(updatedList));
    } catch {}
  }
}

function buildVocabSyncErrorMessage(status: number, actionLabel: string): string {
  if (status === 429) {
    return `Bạn ${actionLabel} quá nhanh (429). Vui lòng thử lại sau.`;
  }
  if (status === 401 || status === 403) {
    return "Phiên đăng nhập đã hết hạn. Dữ liệu thay đổi đã được hoàn tác.";
  }
  return `Không thể đồng bộ ${actionLabel} lên máy chủ (${status || "mạng gián đoạn"}). Thay đổi đã được hoàn tác.`;
}

// Module-level in-flight deduplication and cache timestamp scoped strictly to active userId
let inFlightVocabPromise: Promise<void> | null = null;
let activeVocabAbortController: AbortController | null = null;
let activeFetchUserId = "";
let lastLoadedVocabTime = 0;
let lastLoadedUserId = "";
let vocabSessionEpoch = 0;

export const useVocabularyStore = create<VocabularyState>((set, get) => ({
  vocabularies: [],
  learned: [],
  isVocabLoading: false,
  vocabSyncError: null,
  clearVocabSyncError: () => set({ vocabSyncError: null }),
  resetForUser: (nextUserId = null) => {
    void nextUserId;
    vocabSessionEpoch += 1;
    try {
      activeVocabAbortController?.abort();
    } catch {}
    activeVocabAbortController = null;
    inFlightVocabPromise = null;
    activeFetchUserId = "";
    lastLoadedVocabTime = 0;
    lastLoadedUserId = "";
    set({ learned: [], isVocabLoading: false, vocabSyncError: null });
  },
  loadLearnedWords: async (userId) => {
    if (!userId || typeof window === "undefined") return;

    const isSameUser = userId === lastLoadedUserId;
    // Fast-path: If user data is already loaded in store within last 30s for the same user, avoid redundant network fetch
    if (
      isSameUser &&
      get().learned.length > 0 &&
      Date.now() - lastLoadedVocabTime < 30_000
    ) {
      return;
    }

    const existingLearned = get().learned;
    const hasForeignItems = existingLearned.some(
      (item) => item.userId && item.userId !== userId,
    );
    const shouldClearBeforeLoad =
      (lastLoadedUserId !== "" && !isSameUser) || hasForeignItems;

    if (!isSameUser) {
      inFlightVocabPromise = null;
      activeFetchUserId = "";
      if (shouldClearBeforeLoad) {
        set({ learned: [], vocabSyncError: null });
      } else {
        set({ vocabSyncError: null });
      }
    }

    try {
      const localData = localStorage.getItem(`xp_voca_learned_${userId}`);
      if (localData) {
        const parsed = JSON.parse(localData);
        if (Array.isArray(parsed) && (!isSameUser || get().learned.length === 0)) {
          set({ learned: parsed });
        }
      } else if (shouldClearBeforeLoad) {
        set({ learned: [] });
      }
    } catch (e) {
      console.error("Error loading local vocab progress:", e);
      if (shouldClearBeforeLoad) {
        set({ learned: [] });
      }
    }

    lastLoadedUserId = userId;

    if (isLocalOrGuestId(userId)) {
      return;
    }

    // Deduplicate in-flight requests for the same active user
    if (inFlightVocabPromise && activeFetchUserId === userId) {
      return inFlightVocabPromise;
    }

    activeFetchUserId = userId;
    const requestedUserId = userId;
    const startEpoch = vocabSessionEpoch;
    try {
      activeVocabAbortController?.abort();
    } catch {}
    const controller = new AbortController();
    activeVocabAbortController = controller;
    set({ isVocabLoading: true });

    // Sync with secure vocab API endpoint
    inFlightVocabPromise = (async () => {
      try {
        const result = await safeFetchWithStatus("/api/user/vocab", {
          signal: controller.signal,
        });
        // Discard stale response if user switched accounts or logged out mid-flight (VR-03)
        if (
          controller.signal.aborted ||
          startEpoch !== vocabSessionEpoch ||
          activeFetchUserId !== requestedUserId ||
          lastLoadedUserId !== requestedUserId
        ) {
          return;
        }

        if (result.ok && result.json?.success && Array.isArray(result.json.data)) {
          const mappedList = result.json.data.map((c: any) => ({
            userId: c.userId,
            vocabId: c.vocabId,
            proficiency:
              typeof c.proficiency === "number" && c.proficiency > 5
                ? Math.min(5, Math.max(1, Math.round(c.proficiency / 20)))
                : Math.min(5, Math.max(0, Number(c.proficiency) || 0)),
            lastPracticed: c.lastPracticed,
            nextReview: c.nextReview,
            isFavorite: c.isFavorite,
            word: c.word,
            phonetic: c.phonetic,
            definition: c.definition,
            definitionVn: c.definitionVn,
            pos: c.pos,
            difficulty: c.difficulty,
            frequency: c.frequency,
            themeId: c.themeId,
            examples: c.examples,
            synonyms: c.synonyms,
            antonyms: c.antonyms,
          }));
          set({ learned: mappedList, vocabSyncError: null });
          lastLoadedVocabTime = Date.now();
          lastLoadedUserId = requestedUserId;
          localStorage.setItem(`xp_voca_learned_${requestedUserId}`, JSON.stringify(mappedList));
        } else if (result.status === 503 || result.status === 429 || result.status >= 500) {
          set({
            vocabSyncError:
              result.status === 429
                ? "Bạn thao tác quá nhanh (429). Vui lòng thử lại sau giây lát."
                : "Máy chủ kho từ vựng đang tạm gián đoạn (503). Đang hiển thị dữ liệu cục bộ gần nhất.",
          });
        }
      } finally {
        if (activeFetchUserId === requestedUserId) {
          inFlightVocabPromise = null;
          set({ isVocabLoading: false });
        }
      }
    })();
    return inFlightVocabPromise;
  },
  toggleFavorite: (vocabId) => {
    const list = get().learned;
    const user = useUserStore.getState().user;
    const userId = user?.id || "local_user";
    const isGuestUser = isLocalOrGuestId(userId);
    const itemIdx = list.findIndex(
      (l) => l.vocabId === vocabId && (l.userId === userId || (isGuestUser && isLocalOrGuestId(l.userId)))
    );
    const previousItem = itemIdx >= 0 ? { ...list[itemIdx] } : null;
    const updatedList =
      itemIdx >= 0
        ? list.map((l, idx) => (idx === itemIdx ? { ...l, isFavorite: !l.isFavorite } : l))
        : [
            ...list,
            {
              userId,
              vocabId,
              proficiency: 0,
              lastPracticed: null,
              nextReview: null,
              isFavorite: true,
            },
          ];
    set({ learned: updatedList, vocabSyncError: null });
    persistLearnedSnapshot(updatedList, userId);
    useVocabularyCatalogStore.getState().markVocabularyCachesStale();

    const activeItem = updatedList.find((l) => l.vocabId === vocabId && l.userId === userId);
    if (activeItem && !isGuestUser) {
      void safeFetchWithStatus("/api/user/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vocabId,
          isFavorite: activeItem.isFavorite,
        }),
      }).then((res) => {
        const currentUid = useUserStore.getState().user?.id || "local_user";
        if (currentUid !== userId) return;

        if (res.ok && res.json?.success) {
          set({ vocabSyncError: null });
          return;
        }

        const latest = get().learned;
        const rollbackList = previousItem
          ? latest.some((l) => l.vocabId === vocabId && l.userId === userId)
            ? latest.map((l) => (l.vocabId === vocabId && l.userId === userId ? previousItem : l))
            : [...latest, previousItem]
          : latest.filter((l) => !(l.vocabId === vocabId && l.userId === userId));

        set({
          learned: rollbackList,
          vocabSyncError: buildVocabSyncErrorMessage(res.status, "trạng thái yêu thích"),
        });
        persistLearnedSnapshot(rollbackList, userId);
      });
    }
  },
  practiceWord: (vocabId, isCorrect) => {
    const list = get().learned;
    const user = useUserStore.getState().user;
    const userId = user?.id || "local_user";
    const isGuestUser = isLocalOrGuestId(userId);
    const itemIdx = list.findIndex(
      (l) => l.vocabId === vocabId && (l.userId === userId || (isGuestUser && isLocalOrGuestId(l.userId)))
    );
    const previousItem = itemIdx >= 0 ? { ...list[itemIdx] } : null;
    const nowIso = new Date().toISOString();
    const tomorrowIso = new Date(Date.now() + 86_400_000).toISOString();

    let updatedList: LearnedVocabulary[];
    if (itemIdx >= 0) {
      const item = list[itemIdx];
      const nextProf = isCorrect
        ? Math.min(5, (item.proficiency || 0) + 1)
        : Math.max(0, (item.proficiency || 0) - 1);
      updatedList = list.map((l, idx) =>
        idx === itemIdx
          ? {
              ...l,
              proficiency: nextProf,
              isLearned: nextProf > 0,
              lastPracticed: nowIso,
              nextReview: l.nextReview || tomorrowIso,
            }
          : l
      );
      if (isCorrect) {
        useDailyChallengeStore.getState().incrementProgress("review_cards");
      }
    } else {
      updatedList = [
        ...list,
        {
          userId,
          vocabId,
          proficiency: isCorrect ? 1 : 0,
          isLearned: isCorrect,
          lastPracticed: nowIso,
          nextReview: tomorrowIso,
          isFavorite: false,
        },
      ];
      if (isCorrect) {
        useDailyChallengeStore.getState().incrementProgress("learn_words");
      }
    }
    set({ learned: updatedList, vocabSyncError: null });
    persistLearnedSnapshot(updatedList, userId);
    useVocabularyCatalogStore.getState().markVocabularyCachesStale();

    if (!isGuestUser) {
      // Delegate authoritative SM-2 progression exclusively to POST /api/user/vocab/review-submit (VR-02 / VR2-03)
      void safeFetchWithStatus("/api/user/vocab/review-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vocabId,
          quality: isCorrect ? 4 : 1,
        }),
      }).then((res) => {
        const currentUid = useUserStore.getState().user?.id || "local_user";
        if (currentUid !== userId) return;

        if (res.ok && res.json?.success && res.json.data) {
          const updatedVocab = res.json.data;
          const current = get().learned;
          const idx = current.findIndex((l) => l.vocabId === vocabId && l.userId === userId);
          if (idx >= 0) {
            const reconciled = current.map((l, i) =>
              i === idx
                ? {
                    ...l,
                    proficiency: updatedVocab.proficiency,
                    isLearned: (updatedVocab.proficiency ?? 0) > 0,
                    lastPracticed: updatedVocab.lastPracticed,
                    nextReview: updatedVocab.nextReview,
                  }
                : l
            );
            set({ learned: reconciled, vocabSyncError: null });
            persistLearnedSnapshot(reconciled, userId);
          }
          return;
        }

        const latest = get().learned;
        const rollbackList = previousItem
          ? latest.some((l) => l.vocabId === vocabId && l.userId === userId)
            ? latest.map((l) => (l.vocabId === vocabId && l.userId === userId ? previousItem : l))
            : [...latest, previousItem]
          : latest.filter((l) => !(l.vocabId === vocabId && l.userId === userId));

        set({
          learned: rollbackList,
          vocabSyncError: buildVocabSyncErrorMessage(res.status, "tiến độ ôn tập"),
        });
        persistLearnedSnapshot(rollbackList, userId);
      });
    }
  },
  submitReview: async (vocabId, quality) => {
    const list = get().learned;
    const user = useUserStore.getState().user;
    const userId = user?.id || "local_user";
    const isGuestUser = isLocalOrGuestId(userId);
    const normalizedQuality = Math.min(5, Math.max(0, Math.trunc(Number(quality))));

    const matchIndex = list.findIndex(
      (l) => l.vocabId === vocabId && (l.userId === userId || (isGuestUser && isLocalOrGuestId(l.userId)))
    );

    if (isGuestUser) {
      const existing = matchIndex !== -1 ? list[matchIndex] : undefined;
      const currentProf = Math.min(5, Math.max(0, Number(existing?.proficiency) || 0));
      const nextProf =
        normalizedQuality >= 3 ? Math.min(5, currentProf + 1) : Math.max(0, currentProf - 1);
      const sm2 = calculateSM2(normalizedQuality, 1, 2.5, currentProf);
      const nextReviewDate = new Date();
      nextReviewDate.setDate(nextReviewDate.getDate() + sm2.interval);

      const newLearnedItem: LearnedVocabulary = {
        ...(existing || {}),
        userId,
        vocabId,
        proficiency: nextProf,
        isLearned: nextProf > 0,
        lastPracticed: new Date().toISOString(),
        nextReview: nextReviewDate.toISOString(),
        isFavorite: existing?.isFavorite ?? false,
      };
      const updatedList =
        matchIndex !== -1
          ? list.map((l, idx) => (idx === matchIndex ? newLearnedItem : l))
          : [...list, newLearnedItem];

      useDailyChallengeStore.getState().incrementProgress("review_cards");
      set({ learned: updatedList, vocabSyncError: null });
      if (typeof window !== "undefined") {
        localStorage.setItem(`xp_voca_learned_${userId}`, JSON.stringify(updatedList));
      }
      useVocabularyCatalogStore.getState().markVocabularyCachesStale();
      return true;
    }

    const result = await safeFetchWithStatus("/api/user/vocab/review-submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vocabId, quality: normalizedQuality }),
    });

    if (result.ok && result.json?.success && result.json.data) {
      useDailyChallengeStore.getState().incrementProgress("review_cards");

      const updatedVocab = result.json.data;
      const latestList = get().learned;
      const itemIndex = latestList.findIndex(
        (l) => l.vocabId === vocabId && l.userId === userId
      );

      const updatedList = [...latestList];
      const existing = itemIndex !== -1 ? latestList[itemIndex] : undefined;
      const newLearnedItem: LearnedVocabulary = {
        ...(existing || {}),
        userId,
        vocabId,
        proficiency: updatedVocab.proficiency,
        isLearned: (updatedVocab.proficiency ?? 0) > 0,
        lastPracticed: updatedVocab.lastPracticed,
        nextReview: updatedVocab.nextReview,
        isFavorite: existing?.isFavorite ?? false,
      };

      if (itemIndex !== -1) {
        updatedList[itemIndex] = newLearnedItem;
      } else {
        updatedList.push(newLearnedItem);
      }

      set({ learned: updatedList, vocabSyncError: null });
      if (typeof window !== "undefined") {
        localStorage.setItem(`xp_voca_learned_${userId}`, JSON.stringify(updatedList));
      }
      useVocabularyCatalogStore.getState().markVocabularyCachesStale();
      return true;
    }

    if (result.status === 429 || result.status === 503 || result.status >= 500) {
      set({
        vocabSyncError:
          result.status === 429
            ? "Bạn gửi đánh giá SRS quá nhanh (429). Vui lòng thử lại sau."
            : "Máy chủ tạm gián đoạn (503). Chưa thể lưu lượt ôn tập SRS này.",
      });
    }
    return false;
  },
  invalidateVocabCache: () => {
    lastLoadedVocabTime = 0;
  },
  recordSavedVocabItem: (item) => {
    const user = useUserStore.getState().user;
    const userId = user?.id || "local_user";
    const list = get().learned;
    const normalizedId = String(item.vocabId || "").trim();
    if (!normalizedId) return;

    const existingIdx = list.findIndex((l) => l.vocabId === normalizedId && l.userId === userId);
    const merged: LearnedVocabulary = {
      ...(existingIdx >= 0 ? list[existingIdx] : {}),
      ...item,
      userId,
      vocabId: normalizedId,
      proficiency: item.proficiency ?? (existingIdx >= 0 ? list[existingIdx].proficiency : 0),
      isFavorite: item.isFavorite ?? true,
      lastPracticed:
        item.lastPracticed ??
        (existingIdx >= 0 ? list[existingIdx].lastPracticed : new Date().toISOString()),
      nextReview:
        item.nextReview ??
        (existingIdx >= 0
          ? list[existingIdx].nextReview
          : new Date(Date.now() + 86_400_000).toISOString()),
    };

    const updatedList =
      existingIdx >= 0
        ? list.map((l, idx) => (idx === existingIdx ? merged : l))
        : [merged, ...list];

    lastLoadedVocabTime = 0;
    set({ learned: updatedList });
    useVocabularyCatalogStore.getState().markVocabularyCachesStale();
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`xp_voca_learned_${userId}`, JSON.stringify(updatedList));
      } catch {}
    }
  },
}));