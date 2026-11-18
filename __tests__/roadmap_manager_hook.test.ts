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
} from "@/features/roadmap/utils/roadmapSessionSync";
import { useNotificationStore } from "@/stores/notificationStore";
import { useAuthStore } from "@/stores/authStore";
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

    // Set default guest state
    useAuthStore.setState({ user: null });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    useAuthStore.setState({ user: null });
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

  it("2. Enforces storage isolation: guest writes to STORAGE_KEY_COMPLETED_STEPS and STORAGE_KEY_STEP_SESSIONS (R1)", async () => {
    useAuthStore.setState({ user: null }); // Guest
    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });

    await act(async () => {
      hookResult.result.current.handleToggleStepCompleted("step-1");
    });

    // Writes to global guest keys
    expect(mockStorage[STORAGE_KEY_COMPLETED_STEPS]).toBeDefined();
    const guestCompleted = JSON.parse(mockStorage[STORAGE_KEY_COMPLETED_STEPS]);
    expect(guestCompleted).toContain("step-1");

    expect(mockStorage[STORAGE_KEY_STEP_SESSIONS]).toBeDefined();
    const guestSessions = JSON.parse(mockStorage[STORAGE_KEY_STEP_SESSIONS]);
    expect(guestSessions["step-1"]).toBeGreaterThan(0);

    // Never writes to any scoped user key
    const scopedKeys = Object.keys(mockStorage).filter((k) =>
      k.startsWith(`${STORAGE_KEY_COMPLETED_STEPS}_`)
    );
    expect(scopedKeys).toHaveLength(0);
  });

  it("3. Enforces storage isolation: authenticated user writes ONLY to scoped key and NEVER overwrites guest key (R1)", async () => {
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

    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });

    await act(async () => {
      hookResult.result.current.handleToggleStepCompleted("step-3");
    });

    const userCompletedKey = getScopedCompletedStepsKey(testUserId);
    const userSessionsKey = getScopedStepSessionsKey(testUserId);

    // Scoped keys for Alice are written
    expect(mockStorage[userCompletedKey]).toBeDefined();
    const aliceCompleted = JSON.parse(mockStorage[userCompletedKey]);
    expect(aliceCompleted).toContain("step-3");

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

  it("7. Advances step session and awards +15 XP correctly via handleAdvanceStepSession", async () => {
    useAuthStore.setState({
      user: createMockUser({
        id: "usr_learner",
        email: "learner@example.com",
        fullName: "Learner",
        level: 1,
        totalXp: 100,
        username: "learner",
        bio: "",
        title: "Tân Binh",
        currentStreak: 1,
        longestStreak: 1,
      }),
    });

    const awardXpSpy = vi.spyOn(useAuthStore.getState(), "awardXp");
    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });

    await act(async () => {
      hookResult.result.current.handleAdvanceStepSession("step-1");
    });

    expect(hookResult.result.current.stepSessions["step-1"]).toBe(1);
    expect(awardXpSpy).toHaveBeenCalledWith(15);
  });

  it("8. Correctly toggles step completion, updates sessions count, and awards XP on lesson complete", async () => {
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

    const awardXpSpy = vi.spyOn(useAuthStore.getState(), "awardXp");
    let hookResult: any;
    await act(async () => {
      hookResult = renderHook(() => useRoadmapManager());
    });

    // Mark step-1 complete
    await act(async () => {
      hookResult.result.current.handleToggleStepCompleted("step-1");
    });

    expect(hookResult.result.current.completedStepIds.has("step-1")).toBe(true);
    expect(hookResult.result.current.stepSessions["step-1"]).toBe(2);
    expect(awardXpSpy).toHaveBeenCalledWith(expect.any(Number));

    // Toggle back to incomplete
    await act(async () => {
      hookResult.result.current.handleToggleStepCompleted("step-1");
    });

    expect(hookResult.result.current.completedStepIds.has("step-1")).toBe(false);
    expect(hookResult.result.current.stepSessions["step-1"]).toBe(0);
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
