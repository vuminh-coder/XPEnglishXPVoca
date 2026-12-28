import { create } from "zustand";
import { useProfileCatalogStore } from "./profileCatalogStore";
import { useUserStore } from "./userStore";

export interface DailyTask {
  id: string;
  planId: string;
  date: string;
  taskType: string;
  description: string;
  isCompleted: boolean;
  xpReward: number;
  xpClaimed?: boolean;
}

export interface StudyPlan {
  id: string;
  userId: string;
  targetExam: string;
  targetScore: number;
  targetDate: string;
  currentLevel: string;
  weeklyHours: number;
  dailyTasks: DailyTask[];
}

interface StudyPlanState {
  plan: StudyPlan | null;
  isLoading: boolean;
  setPlan: (plan: StudyPlan | null) => void;
  resetForUser: (nextUserId?: string | null) => void;
  loadPlan: () => Promise<void>;
  generatePlan: (params: {
    targetExam: string;
    targetScore: number;
    targetDate: string;
    currentLevel?: string;
    weeklyHours?: number;
  }) => Promise<boolean>;
  toggleTask: (taskId: string, isCompleted: boolean) => Promise<void>;
}

function normalizeStudyPlan(raw: StudyPlan): StudyPlan {
  return {
    ...raw,
    dailyTasks: Array.isArray(raw.dailyTasks) ? raw.dailyTasks : [],
  };
}

export const useStudyPlanStore = create<StudyPlanState>((set, get) => ({
  plan: null,
  isLoading: false,
  setPlan: (plan) => {
    const normalized = plan ? normalizeStudyPlan(plan) : null;
    set({ plan: normalized });
    if (typeof window !== "undefined") {
      const userId = useUserStore.getState().user?.id || "local_user";
      if (normalized) {
        localStorage.setItem(`xp_voca_study_plan_${userId}`, JSON.stringify(normalized));
      } else {
        localStorage.removeItem(`xp_voca_study_plan_${userId}`);
      }
    }
  },
  resetForUser: (nextUserId) => {
    const prevPlanUser = get().plan?.userId;
    if (typeof window !== "undefined" && prevPlanUser && prevPlanUser !== nextUserId) {
      localStorage.removeItem(`xp_voca_study_plan_${prevPlanUser}`);
    }
    set({ plan: null, isLoading: false });
  },
  loadPlan: async () => {
    const user = useUserStore.getState().user;
    const userId = user?.id || "local_user";
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(`xp_voca_study_plan_${userId}`);
        if (cached) {
          set({ plan: normalizeStudyPlan(JSON.parse(cached)) });
        }
      } catch (e) {
        console.error("Error reading cached study plan:", e);
      }
    }

    set({ isLoading: !get().plan });
    try {
      const res = await fetch("/api/study-plan/current");
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const json = await res.json();
      if (json.success && json.data) {
        const normalized = normalizeStudyPlan(json.data);
        set({ plan: normalized });
        if (typeof window !== "undefined") {
          localStorage.setItem(`xp_voca_study_plan_${userId}`, JSON.stringify(normalized));
        }
      } else if (!get().plan) {
        set({ plan: null });
      }
    } catch (e) {
      console.warn("[StudyPlanStore] Could not load study plan from API, using cached fallback:", e);
    } finally {
      set({ isLoading: false });
    }
  },
  generatePlan: async (params) => {
    set({ isLoading: true });
    const user = useUserStore.getState().user;
    const userId = user?.id || "local_user";
    const isGuest =
      !user?.id ||
      user.id === "local_user" ||
      user.id.startsWith("local_user") ||
      user.id === "guest_user" ||
      user.id.startsWith("guest");

    try {
      const res = await fetch("/api/study-plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();
      if (json.success && json.data) {
        const normalized = normalizeStudyPlan(json.data);
        set({ plan: normalized });
        if (typeof window !== "undefined") {
          localStorage.setItem(`xp_voca_study_plan_${userId}`, JSON.stringify(normalized));
        }
        useProfileCatalogStore.getState().markProfileOverviewStale(userId);
        return true;
      }
      throw new Error("Invalid study plan payload");
    } catch (e) {
      console.error("Error generating study plan API:", e);
      if (!isGuest) {
        return false;
      }
      const fallbackPlanId = `plan_local_${Date.now()}`;
      const localPlan: StudyPlan = {
        id: fallbackPlanId,
        userId: userId,
        targetExam: params.targetExam || "TOEIC",
        targetScore: params.targetScore || 750,
        targetDate: params.targetDate || new Date(Date.now() + 30 * 86400000).toISOString(),
        currentLevel: params.currentLevel || "Intermediate",
        weeklyHours: params.weeklyHours || 10,
        dailyTasks: Array.from({ length: 30 }).map((_, idx) => ({
          id: `task_${fallbackPlanId}_${idx + 1}`,
          planId: fallbackPlanId,
          date: new Date(Date.now() + idx * 86400000).toISOString().split("T")[0],
          taskType: idx % 3 === 0 ? "listening" : idx % 3 === 1 ? "reading" : "vocabulary",
          description: `Bài học Ngày ${idx + 1}: Luyện tập ${params.targetExam} mục tiêu ${params.targetScore}`,
          isCompleted: false,
          xpReward: 25,
        })),
      };
      set({ plan: localPlan });
      if (typeof window !== "undefined") {
        localStorage.setItem(`xp_voca_study_plan_${userId}`, JSON.stringify(localPlan));
      }
      return true;
    } finally {
      set({ isLoading: false });
    }
  },
  toggleTask: async (taskId, isCompleted) => {
    const currentPlan = get().plan;
    if (!currentPlan) return;

    const existingTasks = Array.isArray(currentPlan.dailyTasks) ? currentPlan.dailyTasks : [];
    const updatedTasks = existingTasks.map((t) =>
      t.id === taskId ? { ...t, isCompleted } : t
    );
    const updatedPlan = {
      ...currentPlan,
      dailyTasks: updatedTasks,
    };

    set({ plan: updatedPlan });

    const user = useUserStore.getState().user;
    const userId = user?.id || "local_user";
    if (typeof window !== "undefined") {
      localStorage.setItem(`xp_voca_study_plan_${userId}`, JSON.stringify(updatedPlan));
    }

    try {
      const res = await fetch("/api/study-plan/task-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, isCompleted }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();

      if (json.success && json.profile) {
        const currentLocalUser = useUserStore.getState().user;
        if (currentLocalUser) {
          useUserStore.setState({
            user: {
              ...currentLocalUser,
              totalXp: json.profile.totalXp,
              level: json.profile.level,
              title: json.profile.title,
            },
          });
          if (typeof window !== "undefined") {
            localStorage.setItem(
              `xp_voca_user_${currentLocalUser.id}`,
              JSON.stringify({
                ...currentLocalUser,
                totalXp: json.profile.totalXp,
                level: json.profile.level,
                title: json.profile.title,
              })
            );
          }
          useProfileCatalogStore.getState().markProfileOverviewStale(currentLocalUser.id);
        }
      }
    } catch (e) {
      console.error("Error updating task completion:", e);
      set({ plan: currentPlan });
      if (typeof window !== "undefined") {
        localStorage.setItem(`xp_voca_study_plan_${userId}`, JSON.stringify(currentPlan));
      }
    }
  },
}));
