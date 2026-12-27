// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useRoadmapManager } from "@/features/roadmap/hooks/useRoadmapManager";
import {
  STORAGE_KEY_COMPLETED_STEPS,
  STORAGE_KEY_STEP_SESSIONS,
  getScopedCompletedStepsKey,
  getScopedStepSessionsKey,
  readRoadmapProgressFromLocal,
  syncRoadmapSessionProgress,
} from "@/features/roadmap/utils/roadmapSessionSync";
import { useNotificationStore } from "@/stores/notificationStore";
import { useAuthStore } from "@/stores/authStore";
import { useRoadmapCatalogStore } from "@/stores/roadmapCatalogStore";
import { DEFAULT_LEARNER_USER } from "@/stores/userStore";
import type { User } from "@/shared/types";

const createMockUser = (overrides: Partial<User> = {}): User => ({
  ...DEFAULT_LEARNER_USER,
  ...overrides,
});

describe("useRoadmapManager Hook Standards & Storage Isolation (__tests__/roadmap_manager_hook.test.ts)", () => {
  let mockStorage: Record<string, string> = {};

  beforeEach(() => {
    mockStorage = {};

    const localStorageMock = {
      getItem: vi.fn((key: string) => mockStorage[key] ?? null),
      setItem: vi.fn((key: string, val: string) => {
        mockStorage[key] = String(val);
      }),
      removeItem: vi.fn((key: string) => {
        delete mockStorage[key];
      }),
      clear: vi.fn(() => {
        mockStorage = {};
      }),
    };
    vi.stubGlobal("localStorage", localStorageMock);

    // Mock fetch for background /api/roadmap/progress and /api/user/activity-award
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: any) => {
        const urlStr = String(url);
        if (urlStr.includes("/api/user/activity-award")) {
          return {
            ok: true,
            json: async () => ({ success: true, data: null }),
          };
        }
        return {
          ok: true,
          json: async () => ({
            success: true,
            persisted: false,
            data: { completedStepIds: [], stepSessions: {}, checkpointScores: {} },
          }),
        };
      })
    );

    if (typeof window !== "undefined") {
      window.sessionStorage.clear();
    }
    useRoadmapCatalogStore.getState().invalidateCache("all");

    // Set default guest state
    useAuthStore.setState({ user: null, hasCheckedSession: false, isCheckingSession: false });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (typeof window !== "undefined") {
      window.sessionStorage.clear();
    }
    useRoadmapCatalogStore.getState().invalidateCache("all");
    useAuthStore.setState({ user: null, hasCheckedSession: false, isCheckingSession: false });
  });

  it("1. Initializes with empty sets and records on SSR snapshot, then hydrates local data after mount (R2)", async () => {
    // Populate guest localStorage before mount
    mockStorage[STORAGE_KEY_COMPLETED_STEPS] = JSON.stringify(["step-1", "step-2"]);
    mockStorage[STORAGE_KEY_STEP_SESSIONS] = JSON.stringify({ "step-1": 2, "step-2": 1 });

    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });

    // After mount hydration
    expect(hookResult.result.current.completedStepIds.has("step-1")).toBe(true);
    expect(hookResult.result.current.completedStepIds.has("step-2")).toBe(true);
    expect(hookResult.result.current.stepSessions["step-1"]).toBe(2);
    expect(hookResult.result.current.stepSessions["step-2"]).toBe(1);
  });

  it("2. Enforces guest storage isolation and removes client-side manual toggle/XP handlers (RM-02)", async () => {
    useAuthStore.setState({ user: null }); // Guest
    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });

    // Client manual step toggle / advance handlers removed to close XP exploit
    expect((hookResult.result.current as any).handleToggleStepCompleted).toBeUndefined();
    expect((hookResult.result.current as any).handleAdvanceStepSession).toBeUndefined();

    const awardXpSpy = vi.spyOn(useAuthStore.getState(), "awardXp");
    await act(async () => {
      syncRoadmapSessionProgress({
        unitNumber: 1,
        skillType: "VOCAB",
        completedPart: 2,
        totalParts: 2,
      });
    });

    // Never invokes client awardXp cheat path
    expect(awardXpSpy).not.toHaveBeenCalled();

    // Writes to global guest keys
    expect(mockStorage[STORAGE_KEY_COMPLETED_STEPS]).toBeDefined();
    expect(JSON.parse(mockStorage[STORAGE_KEY_COMPLETED_STEPS])).toContain("step-1");
    expect(mockStorage[STORAGE_KEY_STEP_SESSIONS]).toBeDefined();
    const guestSessions = JSON.parse(mockStorage[STORAGE_KEY_STEP_SESSIONS]);
    expect(guestSessions["step-1"]).toBe(2);

    // Never writes to any scoped user key
    const scopedKeys = Object.keys(mockStorage).filter((k) =>
      k.startsWith(`${STORAGE_KEY_COMPLETED_STEPS}_`)
    );
    expect(scopedKeys).toHaveLength(0);
  });

  it("3. Enforces storage isolation: authenticated user sync writes ONLY to scoped key and NEVER overwrites guest key (R1)", async () => {
    const testUserId = "usr_alice_789";
    useAuthStore.setState({
      user: createMockUser({
        id: testUserId,
        email: "alice@example.com",
        fullName: "Alice",
        level: 2,
        totalXp: 500,
        username: "alice",
        bio: "",
        title: "Tân Binh",
        currentStreak: 1,
        longestStreak: 1,
      }),
    });

    // Existing guest data prior to login
    mockStorage[STORAGE_KEY_COMPLETED_STEPS] = JSON.stringify(["guest-step"]);
    mockStorage[STORAGE_KEY_STEP_SESSIONS] = JSON.stringify({ "guest-step": 1 });

    await act(async () => {
      renderHook(() => useRoadmapManager());
    });

    await act(async () => {
      syncRoadmapSessionProgress({
        unitNumber: 1,
        skillType: "LISTENING",
        completedPart: 1,
        totalParts: 1,
      });
    });

    const userCompletedKey = getScopedCompletedStepsKey(testUserId);
    const userSessionsKey = getScopedStepSessionsKey(testUserId);

    // Scoped keys for Alice are written (Unit 1 LISTENING = step-4)
    expect(mockStorage[userCompletedKey]).toBeDefined();
    const aliceCompleted = JSON.parse(mockStorage[userCompletedKey]);
    expect(aliceCompleted).toContain("step-4");

    expect(mockStorage[userSessionsKey]).toBeDefined();

    // CRITICAL (R1): Guest keys remain completely untouched!
    expect(JSON.parse(mockStorage[STORAGE_KEY_COMPLETED_STEPS])).toEqual(["guest-step"]);
    expect(JSON.parse(mockStorage[STORAGE_KEY_STEP_SESSIONS])).toEqual({ "guest-step": 1 });
  });

  it("4. Prevents cross-account fallback: authenticated user NEVER falls back to guest keys when scoped key is missing (R1)", async () => {
    const testUserId = "usr_bob_new_account";
    useAuthStore.setState({
      user: createMockUser({
        id: testUserId,
        email: "bob@example.com",
        fullName: "Bob",
        level: 1,
        totalXp: 0,
        username: "bob",
        bio: "",
        title: "Tân Binh",
        currentStreak: 0,
        longestStreak: 0,
      }),
    });

    // Old guest data left in localStorage
    mockStorage[STORAGE_KEY_COMPLETED_STEPS] = JSON.stringify(["step-1", "step-2", "step-3"]);
    mockStorage[STORAGE_KEY_STEP_SESSIONS] = JSON.stringify({ "step-1": 2, "step-2": 2 });

    // Bob has no scoped keys yet
    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });

    // CRITICAL (R1): Bob must start with zero completed steps, NOT inheriting guest progress
    expect(hookResult.result.current.completedStepIds.size).toBe(0);
    expect(hookResult.result.current.stepSessions).toEqual({});
  });

  it("5. Safely handles corrupt JSON in localStorage without throwing TypeError (R4)", async () => {
    mockStorage[STORAGE_KEY_COMPLETED_STEPS] = "invalid_json{{{";
    mockStorage[STORAGE_KEY_STEP_SESSIONS] = "corrupt_number_not_json";

    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });
    expect(hookResult.result.current.completedStepIds.size).toBe(0);
    expect(hookResult.result.current.stepSessions).toEqual({});
  });

  it("6. Safely handles non-array JSON payload in completedStepIds gracefully (R4)", async () => {
    // Corrupt format: an object or number stored where an array is expected
    mockStorage[STORAGE_KEY_COMPLETED_STEPS] = JSON.stringify({ "step-1": true, "step-2": true });
    mockStorage[STORAGE_KEY_STEP_SESSIONS] = JSON.stringify(["not", "an", "object"]);

    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });
    expect(hookResult.result.current.completedStepIds.size).toBe(0);
    expect(hookResult.result.current.stepSessions).toEqual({});
  });

  it("7. Syncs server-authoritative milestoneReward via applyLocalReward without client awardXp", async () => {
    useAuthStore.setState({
      user: createMockUser({
        id: "usr_learner",
        email: "learner@example.com",
        fullName: "Learner",
        level: 1,
        totalXp: 100,
        coins: 50,
        username: "learner",
        bio: "",
        title: "Tân Binh",
        currentStreak: 1,
        longestStreak: 1,
      }),
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: any, init?: RequestInit) => {
        if (String(url).includes("/api/roadmap/progress") && init?.method === "POST") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              persisted: true,
              data: {
                completedStepIds: ["step-6"],
                stepSessions: { "step-6": 1 },
                checkpointScores: { "step-6": 90 },
              },
              milestoneReward: {
                xpAwarded: 120,
                coinsAwarded: 60,
                checkpoints: [{ unitNumber: 1, stepId: "step-6" }],
              },
              profile: {
                id: "usr_learner",
                totalXp: 220,
                level: 2,
                title: "Khám Phá",
                coins: 110,
              },
            }),
          };
        }
        return {
          ok: true,
          json: async () => ({
            success: true,
            persisted: false,
            data: { completedStepIds: [], stepSessions: {}, checkpointScores: {} },
          }),
        };
      })
    );

    const awardXpSpy = vi.spyOn(useAuthStore.getState(), "awardXp");
    const updateStatsSpy = vi.spyOn(useAuthStore.getState(), "updateUserStats");

    await act(async () => {
      syncRoadmapSessionProgress({
        unitNumber: 1,
        skillType: "CHECKPOINT",
        completedPart: 1,
        totalParts: 1,
        checkpointScore: 90,
        checkpointPassed: true,
      });
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

    expect(awardXpSpy).not.toHaveBeenCalled();
    expect(updateStatsSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        totalXp: 220,
        coins: 110,
        level: 2,
      })
    );
  });

  it("8. Sets roadmapLoadError on HTTP 503 DB outage and merges persisted DB progress on healthy GET", async () => {
    useAuthStore.setState({
      user: createMockUser({
        id: "usr_learner",
        email: "learner@example.com",
        fullName: "Learner",
        level: 1,
        totalXp: 200,
        username: "learner",
        bio: "",
        title: "Tân Binh",
        currentStreak: 1,
        longestStreak: 1,
      }),
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 503,
        json: async () => ({ success: false, error: "Máy chủ cơ sở dữ liệu tạm gián đoạn." }),
      }))
    );

    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });

    expect(hookResult.result.current.roadmapLoadError).toBeTruthy();

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          persisted: true,
          data: {
            completedStepIds: ["step-1", "step-2"],
            stepSessions: { "step-1": 2, "step-2": 1 },
            checkpointScores: {},
          },
        }),
      }))
    );

    let hydratedResult: any;
    await act(async () => {
      hydratedResult = renderHook(() => useRoadmapManager());
    });

    expect(hydratedResult.result.current.roadmapLoadError).toBeNull();
    expect(hydratedResult.result.current.completedStepIds.has("step-1")).toBe(true);
    expect(hydratedResult.result.current.completedStepIds.has("step-2")).toBe(true);
  });

  it("9. Keeps memoized return identity stable across unrelated auth/notification store updates (P1)", async () => {
    useAuthStore.setState({
      user: createMockUser({
        id: "usr_perf_check",
        email: "perf@example.com",
        fullName: "Perf",
        level: 1,
        totalXp: 100,
        username: "perf",
        bio: "",
        title: "Tân Binh",
        currentStreak: 1,
        longestStreak: 1,
      }),
    });

    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });

    const initialRef = hookResult.result.current;

    await act(async () => {
      useAuthStore.getState().awardXp(50);
      useNotificationStore.getState().addToast({
        type: "info",
        title: "Test",
        message: "Unrelated toast update",
      });
    });

    expect(hookResult.result.current).toBe(initialRef);
  });

  it("10. readRoadmapProgressFromLocal enforces strict key scoping and sanitizes corrupt entries", () => {
    const authUserId = "usr_scoped_only";
    mockStorage[STORAGE_KEY_COMPLETED_STEPS] = JSON.stringify(["step-99"]);
    mockStorage[STORAGE_KEY_STEP_SESSIONS] = JSON.stringify({ "step-99": 3 });

    // Authenticated user with empty scoped keys gets empty progress (no guest fallback)
    expect(readRoadmapProgressFromLocal(authUserId)).toEqual({
      completedStepIds: [],
      stepSessions: {},
    });

    // Mixed/corrupt values inside scoped storage are sanitized cleanly
    mockStorage[getScopedCompletedStepsKey(authUserId)] = JSON.stringify([
      "step-1",
      123,
      null,
      "step-2",
    ]);
    mockStorage[getScopedStepSessionsKey(authUserId)] = JSON.stringify({
      "step-1": 2,
      "step-2": "invalid_number",
    });

    expect(readRoadmapProgressFromLocal(authUserId)).toEqual({
      completedStepIds: ["step-1", "step-2"],
      stepSessions: { "step-1": 2 },
    });
  });
});
