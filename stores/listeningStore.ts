import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { ListeningLesson } from "@/features/listening/utils/listeningParser";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";

const safeListeningStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.getItem === "function") {
        return window.localStorage.getItem(name);
      }
    } catch {}
    return null;
  },
  setItem: (name, value) => {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.setItem === "function") {
        window.localStorage.setItem(name, value);
      }
    } catch {}
  },
  removeItem: (name) => {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.removeItem === "function") {
        window.localStorage.removeItem(name);
      }
    } catch {}
  },
};

export interface WordScore {
  word: string;
  expected: string;
  spoken: string;
  score: number;
  status: "perfect" | "good" | "needs_work" | "missing";
}

export interface SpeakingAttempt {
  id: string;
  lessonId: string;
  sentenceId: number;
  recordedAudioUrl?: string;
  overallScore: number;
  fluencyScore: number;
  pronunciationScore: number;
  intonationScore: number;
  completenessScore: number;
  speedWpm: number;
  wordScores: WordScore[];
  feedback: string;
  createdAt: string;
}

interface ListeningStore {
  ownerUserId: string | null;
  currentLessonId: string;
  completedLessonIds: string[];
  completedLessonIdsByMode: {
    dictation: string[];
    shadowing: string[];
  };
  completedRoleplayGoalIds: string[];
  userAttempts: SpeakingAttempt[];
  activeMode: "dictation" | "sentence" | "paragraph" | "shadow" | "repeat";
  activePracticeMode: "dictation" | "shadowing";

  syncOwnerUser: (userId?: string | null) => void;
  setCurrentLessonId: (id: string) => void;
  markLessonCompleted: (id: string, mode?: "dictation" | "shadowing") => void;
  markGoalCompleted: (goalId: string) => void;
  setActiveMode: (mode: "dictation" | "sentence" | "paragraph" | "shadow" | "repeat") => void;
  setActivePracticeMode: (mode: "dictation" | "shadowing") => void;
  addAttempt: (attempt: SpeakingAttempt) => void;
  getCurrentLesson: () => ListeningLesson;
}

export const useListeningStore = create<ListeningStore>()(
  persist(
    (set, get) => ({
      ownerUserId: null,
      currentLessonId: (Array.isArray(MOCK_LESSONS_DATA) && MOCK_LESSONS_DATA[0]?.id) || "listen_001",
      completedLessonIds: [],
      completedLessonIdsByMode: {
        dictation: [],
        shadowing: [],
      },
      completedRoleplayGoalIds: [],
      userAttempts: [],
      activeMode: "dictation",
      activePracticeMode: "dictation",

      syncOwnerUser: (userId) => {
        const nextOwner = userId || null;
        const currentOwner = get().ownerUserId;
        if (nextOwner === null) {
          const byMode = get().completedLessonIdsByMode;
          if (
            currentOwner !== null ||
            get().completedLessonIds.length > 0 ||
            byMode.dictation.length > 0 ||
            byMode.shadowing.length > 0 ||
            get().completedRoleplayGoalIds.length > 0 ||
            get().userAttempts.length > 0
          ) {
            set({
              ownerUserId: null,
              completedLessonIds: [],
              completedLessonIdsByMode: { dictation: [], shadowing: [] },
              completedRoleplayGoalIds: [],
              userAttempts: [],
            });
          }
          return;
        }
        if (currentOwner === nextOwner) return;
        // Clear per-account session caches when switching accounts to prevent cross-account leakage (LS-09)
        if (currentOwner !== null && nextOwner !== currentOwner) {
          set({
            ownerUserId: nextOwner,
            completedLessonIds: [],
            completedLessonIdsByMode: { dictation: [], shadowing: [] },
            completedRoleplayGoalIds: [],
            userAttempts: [],
          });
          return;
        }
        set({ ownerUserId: nextOwner });
      },

      setCurrentLessonId: (id) => set({ currentLessonId: id }),

      markLessonCompleted: (id, mode) => {
        set((state) => {
          const effectiveMode = mode || state.activePracticeMode || "dictation";
          const currentByMode = state.completedLessonIdsByMode || {
            dictation: [],
            shadowing: [],
          };
          const targetList = currentByMode[effectiveMode] || [];
          const nextTargetList = targetList.includes(id)
            ? targetList
            : [...targetList, id];
          const nextCompleted = state.completedLessonIds.includes(id)
            ? state.completedLessonIds
            : [...state.completedLessonIds, id];

          return {
            completedLessonIds: nextCompleted,
            completedLessonIdsByMode: {
              ...currentByMode,
              [effectiveMode]: nextTargetList,
            },
          };
        });
      },

      markGoalCompleted: (goalId) =>
        set((state) => ({
          completedRoleplayGoalIds: state.completedRoleplayGoalIds.includes(goalId)
            ? state.completedRoleplayGoalIds
            : [...state.completedRoleplayGoalIds, goalId],
        })),

      setActiveMode: (mode) =>
        set({
          activeMode: mode,
          activePracticeMode: mode === "shadow" || mode === "repeat" ? "shadowing" : "dictation",
        }),

      setActivePracticeMode: (mode) =>
        set({
          activePracticeMode: mode,
          activeMode: mode === "shadowing" ? "shadow" : "dictation",
        }),

      addAttempt: (attempt) =>
        set((state) => ({
          userAttempts: [attempt, ...state.userAttempts],
        })),

      getCurrentLesson: () => {
        const { currentLessonId } = get();
        const found = MOCK_LESSONS_DATA.find((l) => l.id === currentLessonId);
        return (found as any) || MOCK_LESSONS_DATA[0];
      },
    }),
    {
      name: "xp_voca_listening_store",
      storage: createJSONStorage(() => safeListeningStorage),
    }
  )
);

registerSessionStoreHooks("listeningStore", {
  onPurgeSession: () => {
    useListeningStore.getState().syncOwnerUser(null);
  },
  onSyncOwnerUser: (nextUserId) => {
    useListeningStore.getState().syncOwnerUser(nextUserId);
  },
});
