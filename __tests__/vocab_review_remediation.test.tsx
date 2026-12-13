/**
 * @vitest-environment jsdom
 */
import React from "react";
import fs from "fs";
import path from "path";
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, renderHook, act, cleanup } from "@testing-library/react";

import { GET as getUserVocab, POST as postUserVocab } from "@/app/api/user/vocab/route";
import { POST as postReviewSubmit } from "@/app/api/user/vocab/review-submit/route";
import { GET as getVocabularyCatalog } from "@/app/api/vocabulary/route";
import { prisma } from "@/infrastructure/database/prisma";
import * as authModule from "@/infrastructure/auth/auth";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import {
  getOverdueDaysCount,
  isVocabDueForReview,
  isVocabScheduledForDate,
} from "@/shared/utils/sm2";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useVocabularyCatalogStore } from "@/stores/vocabularyCatalogStore";
import { useUserStore } from "@/stores/userStore";
import { useDailyChallengeStore } from "@/stores/dailyChallengeStore";
import {
  useVocabularyQuiz,
  resetVocabularyQuizXpGuards,
} from "@/features/vocabulary/hooks/useVocabularyQuiz";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { ReviewWorkspace } from "@/features/review/components/ReviewWorkspace";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/review",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/shared/components/layout/AppTopHeader", () => ({
  AppTopHeader: ({ children, rightDesktopContent }: any) => (
    <header data-testid="mock-top-header">
      {children}
      {rightDesktopContent}
    </header>
  ),
}));

vi.mock("@/shared/components/layout/nav-tabs", () => ({
  VocabSuiteNavTabs: () => <nav data-testid="mock-vocab-tabs" />,
}));

vi.mock("@/shared/components/feedback/PageEntranceAnimation", () => ({
  PageEntranceWrapper: ({ children, className }: any) => (
    <div className={className}>{children}</div>
  ),
  MotionItem: ({ children, className }: any) => <div className={className}>{children}</div>,
}));

vi.mock("@/shared/utils/mobileAudio", () => ({
  safeSpeakText: vi.fn(),
  stopTTS: vi.fn(),
}));

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", { value: mockStorage, configurable: true });
  Object.defineProperty(globalThis, "localStorage", { value: mockStorage, configurable: true });
}

describe("Vocabulary, MyVocab & SM-2 Review Remediation Suite (VR-01 .. VR-07)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    installMemoryLocalStorage();
    memoryCache.invalidatePattern("user_vocab");
    localStorage.clear();
    useVocabularyStore.getState().resetForUser(null);
    useVocabularyCatalogStore.getState().resetUserSessions();
    useUserStore.setState({ user: null, isAuthenticated: false, hasCheckedSession: true });
    resetVocabularyQuizXpGuards();
    const rlStore = (globalThis as any).__sharedRateLimiterStore as Map<string, unknown> | undefined;
    rlStore?.clear();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("VR-01: review-submit handles quality=0 strictly (resets repetitions/interval), rejects non-numeric quality (400), rate limits (429), and fails closed 503 on DB error", async () => {
    const userId = "usr_vr01_sm2";
    vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(userId);

    // 1. Invalid non-numeric quality -> 400
    const badRes = await postReviewSubmit(
      new Request("http://localhost/api/user/vocab/review-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vocabId: "v_1", quality: "abc" }),
      })
    );
    expect(badRes.status).toBe(400);
    expect(badRes.headers.get("Cache-Control")).toBe("private, no-store");

    // 2. quality: 0 ('Quên hẳn') resets SM-2 repetitions to 0 and interval to 1
    vi.spyOn(prisma.profile, "findUnique").mockResolvedValue({ id: userId } as any);
    vi.spyOn(prisma.vocabulary, "findUnique").mockResolvedValue({ id: "v_1" } as any);
    vi.spyOn(prisma.userVocabulary, "findUnique").mockResolvedValue({
      interval: 15,
      easeFactor: 2.5,
      repetitions: 3,
      proficiency: 4,
    } as any);
    (vi.spyOn(prisma.userVocabulary, "upsert") as any).mockImplementation(async ({ update }: any) => ({
      userId,
      vocabId: "v_1",
      proficiency: update.proficiency,
      interval: update.interval,
      easeFactor: update.easeFactor,
      repetitions: update.repetitions,
      lastPracticed: update.lastPracticed,
      nextReview: update.nextReview,
    }));

    const zeroRes = await postReviewSubmit(
      new Request("http://localhost/api/user/vocab/review-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vocabId: "v_1", quality: 0 }),
      })
    );
    const zeroJson = await zeroRes.json();
    expect(zeroRes.status).toBe(200);
    expect(zeroJson.data.repetitions).toBe(0);
    expect(zeroJson.data.interval).toBe(1);
    expect(zeroJson.data.proficiency).toBe(3);

    // 3. DB P1001 outage -> fail-closed 503 with no-store
    const p1001 = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
    vi.spyOn(prisma.profile, "findUnique").mockRejectedValueOnce(p1001);
    const outageRes = await postReviewSubmit(
      new Request("http://localhost/api/user/vocab/review-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vocabId: "v_1", quality: 4 }),
      })
    );
    expect(outageRes.status).toBe(503);
    expect(outageRes.headers.get("Cache-Control")).toBe("private, no-store");

    // 4. Rate limiting (60/min) -> 61st request returns 429
    const rlUser = "usr_vr01_rl";
    vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(rlUser);
    vi.spyOn(prisma.profile, "findUnique").mockResolvedValue(null);
    let lastStatus = 200;
    for (let i = 0; i < 61; i++) {
      const r = await postReviewSubmit(
        new Request("http://localhost/api/user/vocab/review-submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vocabId: `v_${i}`, quality: 4 }),
        })
      );
      lastStatus = r.status;
    }
    expect(lastStatus).toBe(429);
  });

  it("VR-02: GET /api/user/vocab sends private, no-store; POST locks proficiency<=1 & server nextReview (including fallback); useVocabularyQuiz prevents double-count and repeatable XP spam", async () => {
    const userId = "usr_vr02_guard";
    vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(userId);
    vi.spyOn(prisma.userVocabulary, "findMany").mockResolvedValue([] as any);

    const getRes1 = await getUserVocab(new Request("http://localhost/api/user/vocab"));
    expect(getRes1.status).toBe(200);
    expect(getRes1.headers.get("Cache-Control")).toBe("private, no-store");
    const getRes2 = await getUserVocab(new Request("http://localhost/api/user/vocab"));
    expect(getRes2.headers.get("X-Cache")).toBe("HIT");
    expect(getRes2.headers.get("Cache-Control")).toBe("private, no-store");

    // Fallback !profile must clamp raw proficiency: 99 -> 1 and ignore 2099 nextReview
    vi.spyOn(prisma.profile, "findUnique").mockResolvedValueOnce(null);
    const fallbackRes = await postUserVocab(
      new Request("http://localhost/api/user/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vocabId: "v_raw",
          proficiency: 99,
          nextReview: "2099-01-01T00:00:00.000Z",
          isFavorite: true,
        }),
      })
    );
    const fallbackJson = await fallbackRes.json();
    expect(fallbackRes.status).toBe(200);
    expect(fallbackJson.data.proficiency).toBe(1);
    expect(new Date(fallbackJson.data.nextReview).getFullYear()).not.toBe(2099);

    // Existing card proficiency=3 cannot be escalated via POST /api/user/vocab
    vi.spyOn(prisma.profile, "findUnique").mockResolvedValueOnce({ id: userId } as any);
    vi.spyOn(prisma.vocabulary, "findUnique").mockResolvedValueOnce({ id: "v_existing" } as any);
    vi.spyOn(prisma.userVocabulary, "findUnique").mockResolvedValueOnce({
      proficiency: 3,
      nextReview: new Date("2026-12-20T00:00:00.000Z"),
    } as any);
    let capturedUpsert: any = null;
    (vi.spyOn(prisma.userVocabulary, "upsert") as any).mockImplementationOnce(async (args: any) => {
      capturedUpsert = args;
      return {
        userId,
        vocabId: "v_existing",
        proficiency: 3,
        isFavorite: true,
        lastPracticed: new Date(),
        nextReview: new Date("2026-12-20T00:00:00.000Z"),
      };
    });

    const escRes = await postUserVocab(
      new Request("http://localhost/api/user/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vocabId: "v_existing",
          proficiency: 5,
          nextReview: "2099-01-01T00:00:00.000Z",
          isFavorite: true,
        }),
      })
    );
    expect(escRes.status).toBe(200);
    expect(capturedUpsert.update.proficiency).toBeUndefined();
    expect(capturedUpsert.update.nextReview).toBeUndefined();

    // useVocabularyQuiz: zero double-counting DailyChallenge & repeatable reset yields 0 extra XP
    const incrementSpy = vi.spyOn(useDailyChallengeStore.getState(), "incrementProgress");
    const awardXpMock = vi.fn();
    const practiceWordMock = vi.fn();
    const showToastMock = vi.fn();
    const vocabs = [
      { id: "q1", word: "apple", definitionVn: "Quả táo" },
      { id: "q2", word: "book", definitionVn: "Quyển sách" },
    ];

    const { result } = renderHook(() =>
      useVocabularyQuiz({
        themeId: "t_basic_test",
        vocabs,
        practiceWord: practiceWordMock,
        awardXp: awardXpMock,
        showToastMsg: showToastMock,
      })
    );

    const idx0 = result.current.quizOptions.indexOf("Quả táo");
    act(() => result.current.handleAnswerQuiz(idx0));
    expect(practiceWordMock).toHaveBeenCalledTimes(1);
    // Quiz hook no longer calls incrementProgress directly (delegates solely to store)
    expect(incrementSpy).not.toHaveBeenCalled();

    act(() => result.current.handleNextQuizQuestion());
    const idx1 = result.current.quizOptions.indexOf("Quyển sách");
    act(() => result.current.handleAnswerQuiz(idx1));
    act(() => result.current.handleNextQuizQuestion());
    expect(awardXpMock).toHaveBeenCalledTimes(1);

    // Resetting and completing the exact same theme quiz again on the same day must NOT re-award XP
    act(() => result.current.handleResetQuiz());
    const retry0 = result.current.quizOptions.indexOf("Quả táo");
    act(() => result.current.handleAnswerQuiz(retry0));
    act(() => result.current.handleNextQuizQuestion());
    const retry1 = result.current.quizOptions.indexOf("Quyển sách");
    act(() => result.current.handleAnswerQuiz(retry1));
    act(() => result.current.handleNextQuizQuestion());
    expect(awardXpMock).toHaveBeenCalledTimes(1);
  });

  it("VR-03 & VR-05: isolates vocabularyStore & catalog sessions on account switch/503/logout, surfaces 503 sync error, and applies AND filter in /api/vocabulary", async () => {
    // Seed user A state & localStorage
    localStorage.setItem(
      "xp_voca_learned_user_a",
      JSON.stringify([{ userId: "user_a", vocabId: "v_a1", proficiency: 3, isFavorite: true }])
    );
    localStorage.setItem("xp_voca_bookmarked_user_a", JSON.stringify(["v_a1"]));
    localStorage.setItem("xp_quick_vocab_reward_user_a_2026-12-13", JSON.stringify(["v_a1"]));

    useVocabularyCatalogStore.getState().setThemeAiCoachSession("t_basic_1", {
      aiQuestion: "Secret A",
      aiResponse: "Answer A",
    });
    useVocabularyCatalogStore.getState().setMyVocabFilter({ searchQuery: "secret" });

    // Stub fetch to simulate 503 outage on /api/user/vocab when switching to user_b
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/user/vocab")) {
          return new Response(JSON.stringify({ error: "DB down" }), { status: 503 });
        }
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      })
    );

    useUserStore.setState({
      user: { id: "user_a", email: "a@test.com", username: "a", fullName: "User A" } as any,
      isAuthenticated: true,
    });
    useVocabularyStore.setState({
      learned: [{ userId: "user_a", vocabId: "v_a1", proficiency: 3, isFavorite: true } as any],
    });

    // Switch account to user_b -> user_a data must vanish immediately and 503 must surface vocabSyncError
    useUserStore.getState().setUserPayload({
      id: "user_b",
      email: "b@test.com",
      username: "b",
      fullName: "User B",
    } as any);

    await waitFor(() => {
      expect(useVocabularyStore.getState().vocabSyncError).toContain("503");
    });
    expect(useVocabularyStore.getState().learned).toEqual([]);
    expect(useVocabularyCatalogStore.getState().themeAiCoachSessions).toEqual({});
    expect(useVocabularyCatalogStore.getState().myVocabFilters.searchQuery).toBe("");

    // Logout must remove user_a localStorage keys cleanly when user_a logs out
    useUserStore.setState({
      user: { id: "user_a", email: "a@test.com", username: "a", fullName: "User A" } as any,
      isAuthenticated: true,
    });
    await useUserStore.getState().logout();
    expect(localStorage.getItem("xp_voca_learned_user_a")).toBeNull();
    expect(localStorage.getItem("xp_voca_bookmarked_user_a")).toBeNull();
    expect(localStorage.getItem("xp_quick_vocab_reward_user_a_2026-12-13")).toBeNull();

    // VR-05: GET /api/vocabulary?themeId=t_adv_ai&level=basic uses Prisma AND condition
    let capturedWhere: any = null;
    (vi.spyOn(prisma.vocabulary, "findMany") as any).mockImplementationOnce(async ({ where }: any) => {
      capturedWhere = where;
      return [];
    });
    const vocabRes = await getVocabularyCatalog(
      new Request("http://localhost/api/vocabulary?themeId=t_adv_ai&level=basic")
    );
    expect(vocabRes.status).toBe(200);
    expect(capturedWhere.AND).toEqual([
      { themeId: "t_adv_ai" },
      { themeId: { startsWith: "t_basic_" } },
    ]);
  });

  it("VR-04 & VR-06: unifies +07:00 due window (includes overdue, excludes tomorrow +24h) and prefetches /myvocab & /review", () => {
    // 2026-12-09 12:00 +07:00
    const now = new Date("2026-12-09T05:00:00.000Z");
    const overdueCard = { proficiency: 2, nextReview: "2026-12-07T10:00:00+07:00" };
    const todayCard = { proficiency: 2, nextReview: "2026-12-09T20:00:00+07:00" };
    const tomorrowCard = { proficiency: 2, nextReview: "2026-12-10T10:00:00+07:00" };
    const masteredCard = { proficiency: 5, nextReview: "2026-12-07T10:00:00+07:00" };

    expect(isVocabDueForReview(overdueCard, now)).toBe(true);
    expect(getOverdueDaysCount(overdueCard.nextReview, now)).toBe(2);
    expect(isVocabDueForReview(todayCard, now)).toBe(true);
    expect(isVocabDueForReview(tomorrowCard, now)).toBe(false);
    expect(isVocabDueForReview(masteredCard, now)).toBe(false);

    // Calendar schedule on Today merges overdue + today, excludes tomorrow
    expect(isVocabScheduledForDate(overdueCard, now, now)).toBe(true);
    expect(isVocabScheduledForDate(todayCard, now, now)).toBe(true);
    expect(isVocabScheduledForDate(tomorrowCard, now, now)).toBe(false);

    // VR-06: prefetchEngine warms /api/user/vocab for /myvocab and /review when authenticated
    const fetchSpy = vi.fn().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", fetchSpy);
    useUserStore.setState({
      user: { id: "usr_prefetch_1", email: "p@test.com", username: "p", fullName: "P" } as any,
      isAuthenticated: true,
    });
    prefetchRouteData("/myvocab");
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/user/vocab",
      expect.objectContaining({ method: "GET" })
    );
  });

  it("VR-07: removes dead vocabulary.css/review.css, eliminates nested <main>, and renders accessible ReviewWorkspace buttons & quick SRS controls", () => {
    // 1. Dead CSS files deleted & unimported
    expect(
      fs.existsSync(path.join(process.cwd(), "app/(dashboard)/vocabulary/vocabulary.css"))
    ).toBe(false);
    expect(
      fs.existsSync(path.join(process.cwd(), "app/(dashboard)/review/review.css"))
    ).toBe(false);
    const globalsCss = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");
    expect(globalsCss).not.toContain("vocabulary.css");
    expect(globalsCss).not.toContain("review.css");

    // 2. Zero nested <main> inside dashboard route pages
    const noNestedMainFiles = [
      "app/(dashboard)/vocabulary/VocabularyThemesClientList.tsx",
      "app/(dashboard)/vocabulary/[id]/page.tsx",
      "app/(dashboard)/vocabulary/[id]/loading.tsx",
    ];
    for (const rel of noNestedMainFiles) {
      const src = fs
        .readFileSync(path.join(process.cwd(), rel), "utf8")
        .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
      expect(src).not.toMatch(/<main[\s>]/);
    }

    // 3. ReviewWorkspace renders overdue card on Today with native <button> calendar/levels & quick SRS buttons
    const pastIso = new Date(Date.now() - 2 * 86_400_000).toISOString();
    useVocabularyStore.setState({
      learned: [
        {
          userId: "local_user",
          vocabId: "v_overdue_ui",
          word: "resilient",
          phonetic: "/rɪˈzɪl.jənt/",
          definitionVn: "kiên cường, bền bỉ",
          pos: "adj",
          proficiency: 2,
          isFavorite: true,
          lastPracticed: pastIso,
          nextReview: pastIso,
        } as any,
      ],
    });

    render(<ReviewWorkspace />);

    // Overdue card appears on Today with "Quá hạn" badge & quick SRS buttons
    expect(screen.getByText("resilient")).toBeInTheDocument();
    expect(screen.getByText(/Quá hạn 2 ngày/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quên" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dễ" })).toBeInTheDocument();

    // Level filter row is a native <button>, not a <div onClick>
    const level5Btn = screen.getByRole("button", { name: /Làm chủ \(Cấp 5\)/i });
    expect(level5Btn.tagName).toBe("BUTTON");

    // Mobile search input uses text-base (16px) and has accessible label
    const searchInput = screen.getByLabelText(/Tìm theo từ vựng hoặc nghĩa tiếng Việt/i);
    expect(searchInput.className).toContain("text-base");

    // Clicking "Quên" (quality=0) triggers local SM-2 update without crashing
    fireEvent.click(screen.getByRole("button", { name: "Quên" }));
    expect(useVocabularyStore.getState().learned[0].proficiency).toBe(1);
  });
});
