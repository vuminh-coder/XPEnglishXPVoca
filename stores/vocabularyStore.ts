import { create } from "zustand";
import { Vocabulary, LearnedVocabulary } from "@/shared/types";
import { useUserStore } from "./userStore";
import { useDailyChallengeStore } from "./dailyChallengeStore";
import { notifyMarkVocabCachesStale } from "./sessionStoreRegistry";
import { calculateSM2 } from "@/shared/utils/sm2";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";

export const VOCAB_SWR_VERSION = "v1";
export const VOCAB_SWR_STALE_TIME_MS = 5 * 60 * 1000; // 5 minutes
export const VOCAB_SESSION_SWR_KEY = "xp_swr_user_vocab_v1";
const MAX_VOCAB_SESSION_USERS = 4;

export interface CachedUserVocabEntry {
  data: LearnedVocabulary[];
  timestamp: number;
  userId: string;
  version: string;
}

export function buildUserVocabSwrKey(userId: string): string {
  return `${VOCAB_SWR_VERSION}__${userId}__learned`;
}

interface VocabularyState {
  vocabularies: Vocabulary[];
  learned: LearnedVocabulary[];
  hasClientHydrated: boolean;
  vocabCacheTimestamp: number;
  isVocabLoading: boolean;
  vocabOwnerUserId: string | null;
  vocabSyncError: string | null;
  markClientHydrated: () => void;
  hydrateVocabSessionCache: (userId?: string | null) => boolean;
  clearVocabSyncError: () => void;
  resetForUser: (nextUserId?: string | null) => void;
  toggleFavorite: (vocabId: string) => void;
  practiceWord: (vocabId: string, isCorrect: boolean) => void;
  loadLearnedWords: (userId: string, options?: { forceRefresh?: boolean }) => Promise<void>;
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
  !userId ||
  userId === "local_user" ||
  userId.startsWith("local_user") ||
  userId === "guest_user" ||
  userId.startsWith("guest");

function normalizeProficiencyValue(raw: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return 0;
  if (num > 5) return Math.min(5, Math.max(1, Math.round(num / 20)));
  return Math.min(5, Math.max(0, num));
}

function sanitizeLearnedItem(raw: unknown, fallbackUserId: string): LearnedVocabulary | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const c = raw as Record<string, unknown>;
  const vocabId = typeof c.vocabId === "string" ? c.vocabId.trim() : "";
  if (!vocabId) return null;

  const userId = typeof c.userId === "string" && c.userId.trim() ? c.userId.trim() : fallbackUserId;
  const proficiency = normalizeProficiencyValue(c.proficiency);
  const examples = Array.isArray(c.examples)
    ? c.examples.filter((x): x is string => typeof x === "string").slice(0, 2)
    : undefined;
  const synonyms = Array.isArray(c.synonyms)
    ? c.synonyms.filter((x): x is string => typeof x === "string").slice(0, 5)
    : undefined;
  const antonyms = Array.isArray(c.antonyms)
    ? c.antonyms.filter((x): x is string => typeof x === "string").slice(0, 5)
    : undefined;

  return {
    userId,
    vocabId,
    proficiency,
    isLearned: typeof c.isLearned === "boolean" ? c.isLearned : proficiency > 0,
    lastPracticed: typeof c.lastPracticed === "string" ? c.lastPracticed : null,
    nextReview: typeof c.nextReview === "string" ? c.nextReview : null,
    isFavorite: Boolean(c.isFavorite),
    ...(typeof c.word === "string" ? { word: c.word } : {}),
    ...(typeof c.phonetic === "string" ? { phonetic: c.phonetic } : {}),
    ...(typeof c.definition === "string" ? { definition: c.definition } : {}),
    ...(typeof c.definitionVn === "string" ? { definitionVn: c.definitionVn } : {}),
    ...(typeof c.pos === "string" ? { pos: c.pos } : {}),
    ...(typeof c.difficulty === "number" ? { difficulty: c.difficulty } : {}),
    ...(typeof c.frequency === "number" ? { frequency: c.frequency } : {}),
    ...(typeof c.themeId === "string" ? { themeId: c.themeId } : {}),
    ...(examples ? { examples } : {}),
    ...(synonyms ? { synonyms } : {}),
    ...(antonyms ? { antonyms } : {}),
  };
}

function sanitizeLearnedList(raw: unknown, fallbackUserId: string): LearnedVocabulary[] {
  if (!Array.isArray(raw)) return [];
  const clean: LearnedVocabulary[] = [];
  for (const item of raw) {
    const parsed = sanitizeLearnedItem(item, fallbackUserId);
    if (parsed) clean.push(parsed);
  }
  return clean;
}

function sanitizeVocabSessionMap(
  raw: Record<string, CachedUserVocabEntry> | null
): Record<string, CachedUserVocabEntry> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedUserVocabEntry> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version !== VOCAB_SWR_VERSION) continue;
    if (typeof entry.userId !== "string" || isLocalOrGuestId(entry.userId)) continue;
    if (key !== buildUserVocabSwrKey(entry.userId)) continue;
    const list = sanitizeLearnedList(entry.data, entry.userId);
    clean[key] = {
      data: list,
      timestamp: Number(entry.timestamp) || 0,
      userId: entry.userId,
      version: VOCAB_SWR_VERSION,
    };
  }
  return trimSessionSwrMap(clean, MAX_VOCAB_SESSION_USERS);
}

function writeVocabSessionEntry(userId: string, list: LearnedVocabulary[], timestamp: number): void {
  if (typeof window === "undefined" || isLocalOrGuestId(userId)) return;
  const existing = sanitizeVocabSessionMap(
    readSessionSwr<Record<string, CachedUserVocabEntry>>(VOCAB_SESSION_SWR_KEY)
  );
  const key = buildUserVocabSwrKey(userId);
  const nextMap = trimSessionSwrMap(
    {
      ...existing,
      [key]: {
        data: sanitizeLearnedList(list, userId),
        timestamp,
        userId,
        version: VOCAB_SWR_VERSION,
      },
    },
    MAX_VOCAB_SESSION_USERS
  );
  writeSessionSwr(VOCAB_SESSION_SWR_KEY, nextMap);
}

function markVocabSessionEntryStale(userId?: string | null): void {
  if (typeof window === "undefined") return;
  const existing = sanitizeVocabSessionMap(
    readSessionSwr<Record<string, CachedUserVocabEntry>>(VOCAB_SESSION_SWR_KEY)
  );
  if (Object.keys(existing).length === 0) return;

  let changed = false;
  const nextMap: Record<string, CachedUserVocabEntry> = {};
  for (const [k, entry] of Object.entries(existing)) {
    if (!userId || entry.userId === userId) {
      nextMap[k] = { ...entry, timestamp: 0 };
      changed = true;
    } else {
      nextMap[k] = entry;
    }
  }
  if (changed) {
    writeSessionSwr(VOCAB_SESSION_SWR_KEY, nextMap);
  }
}

function persistLearnedSnapshot(
  updatedList: LearnedVocabulary[],
  reqUserId: string,
  timestamp?: number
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
    if (!isLocalOrGuestId(reqUserId)) {
      writeVocabSessionEntry(
        reqUserId,
        updatedList,
        typeof timestamp === "number" ? timestamp : Date.now()
      );
    }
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
  hasClientHydrated: false,
  vocabCacheTimestamp: 0,
  isVocabLoading: false,
  vocabOwnerUserId: null,
  vocabSyncError: null,
  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },
  hydrateVocabSessionCache: (userId) => {
    if (typeof window === "undefined" || !userId || isLocalOrGuestId(userId)) {
      return false;
    }
    const map = sanitizeVocabSessionMap(
      readSessionSwr<Record<string, CachedUserVocabEntry>>(VOCAB_SESSION_SWR_KEY)
    );
    const entry = map[buildUserVocabSwrKey(userId)];
    if (!entry) return false;

    const current = get().learned;
    const hasSameUserItems =
      current.length > 0 && current.every((item) => !item.userId || item.userId === userId);
    const isSameLoaded = (lastLoadedUserId === userId && current.length > 0) || hasSameUserItems;
    if (!isSameLoaded) {
      set({
        learned: entry.data,
        vocabCacheTimestamp: entry.timestamp,
        vocabOwnerUserId: userId,
      });
      lastLoadedUserId = userId;
      lastLoadedVocabTime = entry.timestamp;
    }
    return true;
  },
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
    if (typeof window !== "undefined") {
      removeSessionSwr(VOCAB_SESSION_SWR_KEY);
    }
    set({
      learned: [],
      vocabCacheTimestamp: 0,
      hasClientHydrated: false,
      isVocabLoading: false,
      vocabOwnerUserId: null,
      vocabSyncError: null,
    });
  },
  loadLearnedWords: async (userId, options = {}) => {
    if (!userId || typeof window === "undefined") return;

    const forceRefresh = Boolean(options.forceRefresh);
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }

    const isSameUser = userId === lastLoadedUserId;
    const existingLearned = get().learned;
    const hasForeignItems = existingLearned.some(
      (item) => item.userId && item.userId !== userId
    );
    const shouldClearBeforeLoad =
      (lastLoadedUserId !== "" && !isSameUser) || hasForeignItems;

    if (!isSameUser) {
      inFlightVocabPromise = null;
      activeFetchUserId = "";
      if (shouldClearBeforeLoad) {
        set({
          learned: [],
          vocabCacheTimestamp: 0,
          vocabOwnerUserId: null,
          vocabSyncError: null,
        });
      } else {
        set({ vocabOwnerUserId: null, vocabSyncError: null });
      }
    }

    // Attempt SWR sessionStorage hydration on same/new user before localStorage fallback
    if (!forceRefresh && !isLocalOrGuestId(userId)) {
      get().hydrateVocabSessionCache(userId);
    }

    // SWR Freshness Check (5-minute TTL = VOCAB_SWR_STALE_TIME_MS)
    const effectiveTs = get().vocabCacheTimestamp || lastLoadedVocabTime;
    const isFresh =
      !forceRefresh &&
      userId === lastLoadedUserId &&
      get().learned.length > 0 &&
      effectiveTs > 0 &&
      Date.now() - effectiveTs < VOCAB_SWR_STALE_TIME_MS;

    if (isFresh) {
      if (get().vocabOwnerUserId !== userId) {
        set({ vocabOwnerUserId: userId });
      }
      return;
    }

    // LocalStorage fallback if store still empty after sessionStorage check
    if (get().learned.length === 0) {
      try {
        const localData = localStorage.getItem(`xp_voca_learned_${userId}`);
        if (localData) {
          const parsed = JSON.parse(localData);
          if (Array.isArray(parsed)) {
            const cleanLocal = sanitizeLearnedList(parsed, userId);
            set({ learned: cleanLocal });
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
    }

    lastLoadedUserId = userId;

    if (isLocalOrGuestId(userId)) {
      set({ isVocabLoading: false, vocabOwnerUserId: userId });
      return;
    }

    // Do not passively re-hammer a cold outage from child effects until explicit Retry
    if (
      isSameUser &&
      !forceRefresh &&
      Boolean(get().vocabSyncError) &&
      get().learned.length === 0
    ) {
      set({ isVocabLoading: false });
      return;
    }

    // Deduplicate in-flight requests for the same active user
    if (inFlightVocabPromise && activeFetchUserId === userId && !forceRefresh) {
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

    // Only enter skeleton loading when no cached data is currently visible on screen (Rule 3)
    const hadVisibleDataBeforeFetch = get().learned.length > 0;
    if (!hadVisibleDataBeforeFetch) {
      set({ isVocabLoading: true });
    }

    inFlightVocabPromise = (async () => {
      try {
        const result = await safeFetchWithStatus("/api/user/vocab", {
          signal: controller.signal,
        });
        if (
          controller.signal.aborted ||
          startEpoch !== vocabSessionEpoch ||
          activeFetchUserId !== requestedUserId ||
          lastLoadedUserId !== requestedUserId
        ) {
          return;
        }

        if (result.ok && result.json?.success && Array.isArray(result.json.data)) {
          const mappedList = sanitizeLearnedList(result.json.data, requestedUserId);
          const nowTs = Date.now();
          set({
            learned: mappedList,
            vocabCacheTimestamp: nowTs,
            vocabOwnerUserId: requestedUserId,
            vocabSyncError: null,
          });
          lastLoadedVocabTime = nowTs;
          lastLoadedUserId = requestedUserId;
          try {
            localStorage.setItem(`xp_voca_learned_${requestedUserId}`, JSON.stringify(mappedList));
          } catch {}
          writeVocabSessionEntry(requestedUserId, mappedList, nowTs);
        } else if (result.status === 503 || result.status === 429 || result.status >= 500 || result.status === 0) {
          // On cold outage or explicit Retry, surface sync error; during quiet background refresh keep stale items cleanly
          if (!hadVisibleDataBeforeFetch || forceRefresh) {
            set({
              vocabSyncError:
                result.status === 429
                  ? "Bạn thao tác quá nhanh (429). Vui lòng thử lại sau giây lát."
                  : "Máy chủ kho từ vựng đang tạm gián đoạn (503). Đang hiển thị dữ liệu cục bộ gần nhất.",
            });
          }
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
    persistLearnedSnapshot(updatedList, userId, get().vocabCacheTimestamp || Date.now());
    notifyMarkVocabCachesStale();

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
        persistLearnedSnapshot(rollbackList, userId, get().vocabCacheTimestamp || Date.now());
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
    persistLearnedSnapshot(updatedList, userId, get().vocabCacheTimestamp || Date.now());
    notifyMarkVocabCachesStale();

    if (!isGuestUser) {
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
            persistLearnedSnapshot(reconciled, userId, get().vocabCacheTimestamp || Date.now());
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
        persistLearnedSnapshot(rollbackList, userId, get().vocabCacheTimestamp || Date.now());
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
        try {
          localStorage.setItem(`xp_voca_learned_${userId}`, JSON.stringify(updatedList));
        } catch {}
      }
      notifyMarkVocabCachesStale();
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

      const nowTs = Date.now();
      set({ learned: updatedList, vocabCacheTimestamp: nowTs, vocabSyncError: null });
      lastLoadedVocabTime = nowTs;
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`xp_voca_learned_${userId}`, JSON.stringify(updatedList));
        } catch {}
      }
      writeVocabSessionEntry(userId, updatedList, nowTs);
      notifyMarkVocabCachesStale();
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
    set({ vocabCacheTimestamp: 0 });
    markVocabSessionEntryStale(lastLoadedUserId || null);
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
    set({ learned: updatedList, vocabCacheTimestamp: 0 });
    notifyMarkVocabCachesStale();
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`xp_voca_learned_${userId}`, JSON.stringify(updatedList));
      } catch {}
    }
    markVocabSessionEntryStale(userId);
  },
}));
