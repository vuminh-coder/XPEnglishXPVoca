// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import React from "react";
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, act, cleanup, within } from "@testing-library/react";

const { mockPrisma, mockAuth, mockCache, mockMemoryRl, mockRouter } = vi.hoisted(() => {
  const mPrisma: any = {
    readingProgress: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      upsert: vi.fn(),
    },
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    dailySkillPractice: {
      findMany: vi.fn(),
      upsert: vi.fn(),
    },
    ephemeralState: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  return {
    mockPrisma: mPrisma,
    mockAuth: { userId: null as string | null },
    mockCache: { invalidateDashboardCache: vi.fn() },
    mockMemoryRl: { allowed: true },
    mockRouter: { push: vi.fn(), replace: vi.fn() },
  };
});

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: mockCache.invalidateDashboardCache,
  invalidateAnalyticsCache: vi.fn(),
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => !mockMemoryRl.allowed),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/study/reading/r1",
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/shared/utils/ttsEngine", () => ({
  speakLessonText: vi.fn(),
  stopTTS: vi.fn(),
}));

import { GET as getReadingProgress } from "@/app/api/reading/progress/route";
import { POST as submitReadingAttempt } from "@/app/api/reading/[id]/submit/route";
import { READING_PASSAGES_DATA } from "@/features/reading/data/readingMockData";
import { useReadingCatalogStore } from "@/stores/readingCatalogStore";
import { useUserStore } from "@/stores/userStore";
import { useAuthStore } from "@/stores/authStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { ReadingCatalogView } from "@/features/reading/components/ReadingCatalogView";
import { ReadingPracticeStudio } from "@/features/reading/components/ReadingPracticeStudio";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { sharedStore } from "@/infrastructure/cache/sharedStore";
import {
  STORAGE_KEY_COMPLETED_STEPS,
  STORAGE_KEY_STEP_SESSIONS,
} from "@/features/roadmap/utils/roadmapSessionSync";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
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
}

describe("Reading Comprehension Remediation Suite (RF-01 .. RF-08)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cleanup();
    const memStorage = createMemoryStorage();
    Object.defineProperty(window, "localStorage", {
      value: memStorage,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, "localStorage", {
      value: memStorage,
      configurable: true,
      writable: true,
    });

    mockAuth.userId = null;
    mockMemoryRl.allowed = true;
    mockRouter.push.mockReset();
    mockRouter.replace.mockReset();
    mockCache.invalidateDashboardCache.mockReset();

    useNotificationStore.setState({ toasts: [] });
    useVocabularyStore.setState({ learned: [] });
    useAuthStore.setState({ user: null });
    useUserStore.setState({ user: null, isAuthenticated: false, hasCheckedSession: true });
    useReadingCatalogStore.getState().resetForUser(null);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("RF-01 & RF-03: GET /api/reading/progress returns completedPassages from ReadingProgress and fails closed 503 on P1001", async () => {
    mockAuth.userId = "user_rf01";
    mockPrisma.dailySkillPractice.findMany.mockResolvedValueOnce([
      { minutes: 8, xpEarned: 85, date: "2026-12-10" },
    ]);
    mockPrisma.readingProgress.findMany.mockResolvedValueOnce([
      { passageId: "r1", bestScore: 100, xpClaimed: true },
      { passageId: "r2", bestScore: 80, xpClaimed: true },
      { passageId: "r3", bestScore: 20, xpClaimed: false }, // failed attempt must not appear
    ]);

    const okRes = await getReadingProgress(
      new Request("http://localhost/api/reading/progress") as any
    );
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.isGuest).toBe(false);
    expect(okJson.stats.completedPassages).toEqual(["r1", "r2"]);
    expect(okJson.stats.totalPassagesRead).toBe(2);
    expect(okJson.stats.totalWordsRead).toBe(
      READING_PASSAGES_DATA[0].wordCount + READING_PASSAGES_DATA[1].wordCount
    );
    expect(okJson.stats.averageScore).toBe(90);

    // P1001 DB failure -> fail-closed 503 + no-store
    mockPrisma.dailySkillPractice.findMany.mockRejectedValueOnce(
      Object.assign(new Error("Can't reach database server"), { code: "P1001" })
    );
    const errRes = await getReadingProgress(
      new Request("http://localhost/api/reading/progress") as any
    );
    expect(errRes.status).toBe(503);
    expect(errRes.headers.get("Cache-Control")).toContain("no-store");
    const errJson = await errRes.json();
    expect(errJson.success).toBe(false);
  });

  it("RF-02 & RF-03: POST /submit enforces >=60% XP gate, repeat 25 XP/day cap, rate limit 429, and 503 on P1001", async () => {
    const passage = READING_PASSAGES_DATA[0];
    const uid = "user_rf02_ac";
    mockAuth.userId = uid;

    // Reset ephemeral counter cleanly
    const ephemeralTotals = new Map<string, number>();
    mockPrisma.profile.findUnique.mockResolvedValue({
      id: uid,
      totalXp: 100,
      level: 1,
      title: "Tân Binh",
      coins: 50,
      minutesStudied: 10,
    });
    mockPrisma.profile.update.mockImplementation(async ({ data }: any) => ({
      id: uid,
      totalXp: data.totalXp,
      level: data.level,
      title: data.title,
      coins: 50,
      minutesStudied: 12,
    }));
    mockPrisma.$transaction.mockImplementation(async (fn: any) =>
      fn({
        readingProgress: mockPrisma.readingProgress,
        profile: mockPrisma.profile,
        dailySkillPractice: mockPrisma.dailySkillPractice,
        ephemeralState: {
          findUnique: async ({ where }: any) => {
            const val = ephemeralTotals.get(where.key);
            return val !== undefined
              ? {
                  valueJson: JSON.stringify({ total: val }),
                  expiresAt: new Date(Date.now() + 60_000),
                }
              : null;
          },
          upsert: async ({ where, update }: any) => {
            const parsed = JSON.parse(update.valueJson);
            ephemeralTotals.set(where.key, parsed.total);
            return parsed;
          },
        },
      })
    );

    // 1. Failing 0% attempt -> 0 XP and readingProgress not created
    const wrongAnswers: Record<string, number> = {};
    passage.questions.forEach((q) => {
      wrongAnswers[q.id] = (q.correct + 1) % q.options.length;
    });
    mockPrisma.readingProgress.findUnique.mockResolvedValueOnce(null);

    const failRes = await submitReadingAttempt(
      new Request(`http://localhost/api/reading/${passage.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: wrongAnswers, timeSpentSeconds: 90 }),
      }) as any,
      { params: Promise.resolve({ id: passage.id }) }
    );
    expect(failRes.status).toBe(200);
    const failJson = await failRes.json();
    expect(failJson.summary.isPassed).toBe(false);
    expect(failJson.summary.xpEarned).toBe(0);
    expect(mockPrisma.readingProgress.upsert).not.toHaveBeenCalled();

    // 2. Passing 100% already xpClaimed=true repeats -> max 5 XP/call, capped at 25 XP/day
    const perfectAnswers: Record<string, number> = {};
    passage.questions.forEach((q) => {
      perfectAnswers[q.id] = q.correct;
    });

    const earnedPerRepeat: number[] = [];
    for (let i = 0; i < 6; i++) {
      mockPrisma.readingProgress.findUnique.mockResolvedValueOnce({
        bestScore: 100,
        xpClaimed: true,
      });
      const r = await submitReadingAttempt(
        new Request(`http://localhost/api/reading/${passage.id}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: perfectAnswers, timeSpentSeconds: 120 }),
        }) as any,
        { params: Promise.resolve({ id: passage.id }) }
      );
      const rj = await r.json();
      earnedPerRepeat.push(rj.summary.xpEarned);
    }
    expect(earnedPerRepeat).toEqual([5, 5, 5, 5, 5, 0]);
    expect(sharedStore).toBeDefined();

    // 3. Rate-limited -> HTTP 429
    mockMemoryRl.allowed = false;
    const rlRes = await submitReadingAttempt(
      new Request(`http://localhost/api/reading/${passage.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: perfectAnswers, timeSpentSeconds: 120 }),
      }) as any,
      { params: Promise.resolve({ id: passage.id }) }
    );
    expect(rlRes.status).toBe(429);
    mockMemoryRl.allowed = true;

    // 4. DB P1001 outage -> fail-closed HTTP 503
    mockPrisma.$transaction.mockRejectedValueOnce(
      Object.assign(new Error("Can't reach database server"), { code: "P1001" })
    );
    const dbErrRes = await submitReadingAttempt(
      new Request(`http://localhost/api/reading/${passage.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: perfectAnswers, timeSpentSeconds: 120 }),
      }) as any,
      { params: Promise.resolve({ id: passage.id }) }
    );
    expect(dbErrRes.status).toBe(503);
    expect(dbErrRes.headers.get("Cache-Control")).toContain("no-store");
  });

  it("RF-04: ReadingPracticeStudio saves via useSaveVocabularyWord (omits proficiency/nextReview, rolls back 503, aborts rapid dict requests)", async () => {
    const uid = "user_rf04_save";
    useAuthStore.setState({ user: { id: uid } as any });
    useUserStore.setState({
      user: {
        id: uid,
        email: "rf04@test.dev",
        fullName: "Tester",
        wordsLearned: 4,
        totalXp: 100,
        coins: 20,
        level: 1,
        title: "Tân Binh",
      } as any,
      isAuthenticated: true,
    });

    const dictSignals: AbortSignal[] = [];
    const fetchMock = vi.fn().mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("api.dictionaryapi.dev")) {
        if (init?.signal) dictSignals.push(init.signal);
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError"))
          );
        });
      }
      if (url.includes("/api/user/vocab")) {
        const body = JSON.parse(String(init?.body || "{}"));
        expect(body.proficiency).toBeUndefined();
        expect(body.nextReview).toBeUndefined();
        return Promise.resolve({
          ok: false,
          status: 503,
          json: async () => ({ error: "DB down" }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ReadingPracticeStudio
        passage={READING_PASSAGES_DATA[0]}
        allPassages={READING_PASSAGES_DATA}
      />
    );

    // Trigger rapid dictionary lookups -> first signal must abort cleanly
    const dictTab = screen.getByRole("button", { name: /Tra từ điển/i });
    fireEvent.click(dictTab);
    const searchInput = screen.getByLabelText(/Nhập từ vựng để tra nghĩa/i);
    fireEvent.change(searchInput, { target: { value: "schedule" } });
    fireEvent.keyDown(searchInput, { key: "Enter" });
    fireEvent.change(searchInput, { target: { value: "station" } });
    fireEvent.keyDown(searchInput, { key: "Enter" });

    expect(dictSignals.length).toBeGreaterThanOrEqual(2);
    expect(dictSignals[0].aborted).toBe(true);

    // Trigger save word -> 503 rollback must revert learned, localStorage, and wordsLearned
    const saveBtn = screen.getByRole("button", { name: /Lưu sổ tay/i });
    await act(async () => {
      fireEvent.click(saveBtn);
    });

    await waitFor(() => {
      expect(
        useNotificationStore.getState().toasts.some((t) => t.type === "error")
      ).toBe(true);
    });
    expect(useVocabularyStore.getState().learned).toEqual([]);
    expect(localStorage.getItem(`xp_voca_learned_${uid}`)).toBeNull();
    expect(useUserStore.getState().user?.wordsLearned).toBe(4);
    expect(screen.getByRole("button", { name: /Lưu sổ tay/i })).toBeEnabled();
  });

  it("RF-05: Isolates readingCatalogStore across account switches & logout and resets ReadingPracticeStudio on passage change", async () => {
    // Seed user A cache
    localStorage.setItem("xp_reading_completed_passages_user_a", JSON.stringify(["r1", "r2"]));
    localStorage.setItem("xp_voca_custom_notebook_user_a", JSON.stringify([{ word: "alpha" }]));
    useReadingCatalogStore.getState().resetForUser("user_a");
    expect(useReadingCatalogStore.getState().completedPassageIds).toEqual(["r1", "r2"]);

    // Fetch authoritative server list for user B -> user A passages must disappear
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          userId: "user_b",
          isGuest: false,
          stats: {
            completedPassages: ["r10"],
            totalPassagesRead: 1,
            totalWordsRead: 200,
            averageScore: 90,
          },
        }),
      })
    );

    useReadingCatalogStore.getState().resetForUser("user_b");
    const idsB = await useReadingCatalogStore.getState().fetchReadingProgress();
    expect(idsB).toEqual(["r10"]);
    expect(localStorage.getItem("xp_reading_completed_passages_user_a")).toBeNull();

    // Logout wipes RAM + reading localStorage keys
    localStorage.setItem("xp_reading_completed_passages_user_b", JSON.stringify(["r10"]));
    localStorage.setItem("xp_voca_custom_notebook_user_b", JSON.stringify([{ word: "beta" }]));
    useUserStore.setState({ user: { id: "user_b" } as any, isAuthenticated: true });
    await act(async () => {
      await useUserStore.getState().logout();
    });
    expect(useReadingCatalogStore.getState().completedPassageIds).toEqual([]);
    expect(localStorage.getItem("xp_reading_completed_passages_user_b")).toBeNull();
    expect(localStorage.getItem("xp_voca_custom_notebook_user_b")).toBeNull();

    // Passage prop change resets quiz submission & answer state
    const { rerender } = render(
      <ReadingPracticeStudio
        passage={READING_PASSAGES_DATA[0]}
        allPassages={READING_PASSAGES_DATA}
      />
    );
    const q1FirstOpt = READING_PASSAGES_DATA[0].questions[0].options[0];
    fireEvent.click(screen.getByRole("button", { name: new RegExp(q1FirstOpt.slice(0, 15)) }));
    expect(screen.getByRole("button", { name: /Nộp bài \(1\/5\)/i })).toBeInTheDocument();

    rerender(
      <ReadingPracticeStudio
        passage={READING_PASSAGES_DATA[1]}
        allPassages={READING_PASSAGES_DATA}
      />
    );
    expect(screen.getByRole("button", { name: /Nộp bài \(0\/5\)/i })).toBeInTheDocument();
  });

  it("RF-06 & Client RF-02/RF-03: Guards Roadmap sync on free opens/503 failure, shows Quay về Lộ trình, and prefetches progress", async () => {
    const uid = "user_rf06";
    useAuthStore.setState({ user: { id: uid } as any });
    useUserStore.setState({
      user: {
        id: uid,
        email: "rf06@test.dev",
        fullName: "Learner",
        totalXp: 100,
        coins: 50,
        minutesStudied: 10,
        level: 1,
        title: "Tân Binh",
      } as any,
      isAuthenticated: true,
    });
    const awardXpSpy = vi.fn();
    useUserStore.setState({ awardXp: awardXpSpy });

    // Current Roadmap step is step-5 (r41), NOT Unit 2 catalog passage r1!
    localStorage.setItem(
      `${STORAGE_KEY_COMPLETED_STEPS}_${uid}`,
      JSON.stringify(["step-1", "step-2", "step-3", "step-4"])
    );
    localStorage.setItem(`${STORAGE_KEY_STEP_SESSIONS}_${uid}`, JSON.stringify({}));

    let submitAttemptCount = 0;
    const fetchMock = vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/submit")) {
        submitAttemptCount += 1;
        if (submitAttemptCount === 1) {
          return Promise.resolve({
            ok: false,
            status: 503,
            json: async () => ({ success: false, error: "DB offline" }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            isPersisted: true,
            summary: {
              xpEarned: 110,
              accuracy: 100,
              isPassed: true,
            },
            profile: {
              id: uid,
              totalXp: 210,
              level: 2,
              title: "Người Mở Đường",
              coins: 60,
              minutesStudied: 12,
            },
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
    });
    vi.stubGlobal("fetch", fetchMock);

    const { rerender } = render(
      <ReadingPracticeStudio
        passage={READING_PASSAGES_DATA[0]} // r1 (Unit 2 free catalog open)
        allPassages={READING_PASSAGES_DATA}
      />
    );

    // Desktop Back defaults to Danh mục bài đọc
    expect(screen.getByRole("button", { name: /Danh mục bài đọc/i })).toBeInTheDocument();

    // Answer all 5 questions correctly
    READING_PASSAGES_DATA[0].questions.forEach((q, idx) => {
      fireEvent.click(screen.getByRole("button", { name: `Câu ${idx + 1}` }));
      const optLabel = q.options[q.correct];
      fireEvent.click(screen.getByRole("button", { name: new RegExp(optLabel.slice(0, 18).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }));
    });

    // Submit 1 -> 503 must NOT show completed screen, must NOT awardXp, must NOT touch Roadmap
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Nộp bài \(5\/5\)/i }));
    });
    expect(screen.queryByRole("button", { name: /Làm lại/i })).not.toBeInTheDocument();
    expect(awardXpSpy).not.toHaveBeenCalled();

    // Submit 2 -> 200 persisted -> updates stats from profile, marks r1 completed, DOES NOT advance Unit 2 step-11 when step-5 is current
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Nộp bài \(5\/5\)/i }));
    });
    expect(screen.getByRole("button", { name: /Làm lại/i })).toBeInTheDocument();
    expect(awardXpSpy).not.toHaveBeenCalled();
    expect(useUserStore.getState().user?.totalXp).toBe(210);
    expect(useReadingCatalogStore.getState().completedPassageIds).toContain("r1");
    const completedRoadmap = JSON.parse(
      localStorage.getItem(`${STORAGE_KEY_COMPLETED_STEPS}_${uid}`) || "[]"
    );
    expect(completedRoadmap).not.toContain("step-11");

    // Roadmap return context renders "Quay về Lộ trình"
    rerender(
      <ReadingPracticeStudio
        passage={READING_PASSAGES_DATA[0]}
        allPassages={READING_PASSAGES_DATA}
        roadmapReturnUrl="/roadmap?unit=2"
        roadmapUnitNumber={2}
      />
    );
    expect(screen.getByRole("button", { name: /Quay về Lộ trình/i })).toBeInTheDocument();

    // PrefetchEngine warms both profile & reading progress
    const prefetched: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: RequestInfo | URL) => {
        prefetched.push(String(url));
        return Promise.resolve({ ok: true, json: async () => ({}) });
      })
    );
    prefetchRouteData("/study/reading");
    expect(prefetched).toEqual(
      expect.arrayContaining(["/api/user/profile", "/api/reading/progress"])
    );
  });

  it("RF-07 & RF-08: Renders original catalog & studio controls cleanly, aria-live regions, and zero dead files", async () => {
    const {
      buildReadingPassageCards,
      buildReadingCategorySummaries,
      filterReadingCatalogPassages,
    } = await import("@/features/reading/data/readingCatalogTaxonomy");
    const allCards = buildReadingPassageCards();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async (input: RequestInfo | URL) => {
        const url = typeof input === "string" ? input : input.toString();
        if (url.includes("/api/reading/categories")) {
          return {
            ok: true,
            json: async () => ({
              success: true,
              categories: buildReadingCategorySummaries(allCards),
              totalPassages: 40,
              completedPassageIds: [],
              completedCount: 0,
              averageScore: 0,
            }),
          };
        }
        if (url.includes("/api/reading/passages")) {
          const parsed = new URL(url, "http://localhost");
          const category = (parsed.searchParams.get("category") || "all") as any;
          const level = (parsed.searchParams.get("level") || "all") as any;
          const search = parsed.searchParams.get("search") || "";
          const limit = Number(parsed.searchParams.get("limit") || "8");
          const matched = filterReadingCatalogPassages(allCards, {
            category,
            level,
            search,
          });
          return {
            ok: true,
            json: async () => ({
              success: true,
              category,
              level,
              total: matched.length,
              page: 1,
              limit,
              totalPages: Math.max(1, Math.ceil(matched.length / limit)),
              hasMore: matched.length > limit,
              passages: matched.slice(0, limit),
            }),
          };
        }
        return {
          ok: true,
          json: async () => ({ success: true, stats: { completedPassages: [] } }),
        };
      })
    );

    const { unmount: unmountCatalog } = render(<ReadingCatalogView />);
    const catalogSearches = screen.getAllByPlaceholderText(/Tìm bài đọc, chủ đề/i);
    expect(catalogSearches.length).toBeGreaterThanOrEqual(1);
    const prevButtons = await screen.findAllByRole("button", { name: "Lướt sang trái" });
    const nextButtons = await screen.findAllByRole("button", { name: "Lướt sang phải" });
    expect(prevButtons.length).toBeGreaterThanOrEqual(1);
    expect(nextButtons.length).toBeGreaterThanOrEqual(1);
    prevButtons.forEach((btn) => expect(btn.className).toContain("w-8"));
    nextButtons.forEach((btn) => expect(btn.className).toContain("h-8"));
    unmountCatalog();

    render(
      <ReadingPracticeStudio
        passage={READING_PASSAGES_DATA[0]}
        allPassages={READING_PASSAGES_DATA}
      />
    );
    expect(screen.getByRole("button", { name: "Câu 1" }).className).toContain("h-9");
    expect(screen.getByRole("button", { name: "Câu 1" }).className).toContain("rounded-full");
    const submitButton = screen.getByRole("button", { name: /Nộp bài/i });
    expect(submitButton.className).toContain("h-9");
    expect(submitButton.className).toContain("rounded-full");
    expect(screen.getByRole("button", { name: /Trước/i }).className).toContain("rounded-full");
    expect(screen.getByRole("button", { name: /Tiếp/i }).className).toContain("rounded-full");
    const rightPanel = screen.getByTestId("reading-right-panel");
    const labelA = within(rightPanel).getByText("A.");
    const firstOptionBtn = labelA.closest("button");
    expect(firstOptionBtn?.className).toContain("rounded-[20px]");
    expect(labelA.className).not.toContain("border");
    expect(labelA.className).not.toContain("rounded-full");
    expect(labelA.className).not.toContain("rounded-md");
    expect(document.querySelectorAll('[aria-live="polite"]').length).toBeGreaterThanOrEqual(1);

    // Dead code files must remain deleted
    expect(
      fs.existsSync(
        path.resolve(process.cwd(), "features/reading/components/ReadingStudioWorkspace.tsx")
      )
    ).toBe(false);
    expect(
      fs.existsSync(
        path.resolve(process.cwd(), "features/reading/data/advancedReadingPassages.ts")
      )
    ).toBe(false);
  });
});
