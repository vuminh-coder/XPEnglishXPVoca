// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPathnameRef } = vi.hoisted(() => ({
  mockPathnameRef: { current: "/profile" },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathnameRef.current,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    prefetch,
    ...rest
  }: {
    href: string | { pathname?: string };
    children: React.ReactNode;
    prefetch?: boolean;
    [key: string]: unknown;
  }) => {
    void prefetch;
    const resolved = typeof href === "string" ? href : href?.pathname || "/";
    return (
      <a href={resolved} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  },
}));

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        return ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => {
          const Tag = (["div", "section", "button", "span", "header"].includes(prop)
            ? prop
            : "div") as keyof React.JSX.IntrinsicElements;
          return React.createElement(Tag, props, children);
        };
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useReducedMotion: () => true,
}));

vi.mock("@/shared/components/layout/AppTopHeader", () => ({
  AppTopHeader: () => <header data-testid="mock-top-header" />,
}));

import ProfilePage from "@/app/(dashboard)/profile/page";
import AchievementsPage from "@/app/(dashboard)/profile/achievements/page";
import {
  PROFILE_SESSION_KEY,
  PROFILE_STALE_TIME_MS,
  useProfileCatalogStore,
} from "@/stores/profileCatalogStore";
import {
  ProfileEditorialSkeleton,
  AchievementsPageSkeleton,
} from "@/features/profile/components/ProfileSkeletons";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";

function createOverviewMock(overrides?: {
  userId?: string;
  fullName?: string;
  email?: string;
  level?: number;
  totalXp?: number;
  wordsLearned?: number;
  targetExam?: string;
  targetScore?: number;
  preferences?: Record<string, unknown>;
}) {
  const userId = overrides?.userId ?? "prof_swr_u1";
  const words = overrides?.wordsLearned ?? 52;
  const totalXp = overrides?.totalXp ?? 340;
  return {
    profile: {
      id: userId,
      username: `user_${userId}`,
      fullName: overrides?.fullName ?? "Nguyễn Minh SWR",
      email: overrides?.email ?? "secret-email@xp.test",
      level: overrides?.level ?? 3,
      totalXp,
      currentStreak: 4,
      longestStreak: 8,
      minutesStudied: 65,
      avatarEmoji: "🦉",
      avatarUrl: null,
      bio: "Kiên trì luyện tiếng Anh mỗi ngày",
      preferences: overrides?.preferences ?? { leaderboardAlias: "PrivateAlias", dailyGoal: 20 },
      title: "Explorer",
      coins: 410,
      streakFreezes: 2,
      role: "USER",
      isPremium: false,
      premiumTier: null,
      activeAvatarFrame: null,
      activeChatBubble: null,
      doubleXpUntil: null,
      wordsLearned: words,
    },
    stats: {
      wordsLearned: words,
      examsCompleted: 2,
      pvpMatches: 3,
      pvpWins: 2,
      listeningCompleted: 4,
      friendsCount: 2,
      shopPurchasesCount: 1,
    },
    skillMinutes: {
      dictation: 20,
      shadowing: 15,
      speaking: 10,
      vocab: 15,
      writing: 5,
    },
    achievements: [
      {
        id: "first_steps",
        title: "Bước Chân Đầu Tiên",
        titleEn: "First Steps",
        description: "Hoàn thành bài học đầu tiên hoặc tích lũy điểm XP.",
        iconKey: "sparkles",
        category: "milestone",
        xpReward: 50,
        unlocked: true,
        progress: "Đã mở khóa",
        progressPct: 100,
        currentValue: 1,
        targetValue: 1,
      },
      {
        id: "bookworm",
        title: "Kho Tàng Từ Vựng",
        titleEn: "Vocabulary Collector",
        description: "Ghi nhớ ít nhất 50 từ vựng trong kho cá nhân.",
        iconKey: "book",
        category: "mastery",
        xpReward: 200,
        unlocked: words >= 50,
        progress: `${Math.min(words, 50)}/50 từ`,
        progressPct: Math.min(100, Math.round((words / 50) * 100)),
        currentValue: words,
        targetValue: 50,
      },
    ],
    unlockedAchievementsCount: words >= 50 ? 2 : 1,
    titleProgression: [
      { level: 1, title: "Tân Binh", xpRequired: 0, unlocked: true, isCurrent: false },
      { level: 3, title: "Nhà Thám Hiểm", xpRequired: 250, unlocked: true, isCurrent: true },
    ],
    inventory: [
      {
        id: "premium_owl",
        name: "Mũ Cử Nhân Cú Vàng",
        emoji: "🎓",
        category: "cosmetic",
        equippable: true,
        owned: true,
        equipped: false,
        quantity: 1,
      },
    ],
    studyGoal: {
      targetExam: overrides?.targetExam ?? "IELTS",
      targetScore: overrides?.targetScore ?? 7.5,
      targetDate: null,
      currentLevel: "B1",
      weeklyHours: 7,
      dailyMinutesTarget: 60,
    },
  };
}

describe("Profile & Achievements 7-Rule SWR Cache + Framed Top-Down Skeletons", () => {
  let mockLocalMap: Record<string, string> = {};
  let mockSessionMap: Record<string, string> = {};

  beforeEach(() => {
    vi.clearAllMocks();
    mockPathnameRef.current = "/profile";
    mockLocalMap = {};
    mockSessionMap = {};

    const localStorageMock: Storage = {
      get length() {
        return Object.keys(mockLocalMap).length;
      },
      clear: () => {
        mockLocalMap = {};
      },
      getItem: (k: string) => (k in mockLocalMap ? mockLocalMap[k] : null),
      key: (i: number) => Object.keys(mockLocalMap)[i] ?? null,
      removeItem: (k: string) => {
        delete mockLocalMap[k];
      },
      setItem: (k: string, v: string) => {
        mockLocalMap[k] = String(v);
      },
    };
    const sessionStorageMock: Storage = {
      get length() {
        return Object.keys(mockSessionMap).length;
      },
      clear: () => {
        mockSessionMap = {};
      },
      getItem: (k: string) => (k in mockSessionMap ? mockSessionMap[k] : null),
      key: (i: number) => Object.keys(mockSessionMap)[i] ?? null,
      removeItem: (k: string) => {
        delete mockSessionMap[k];
      },
      setItem: (k: string, v: string) => {
        mockSessionMap[k] = String(v);
      },
    };

    vi.stubGlobal("localStorage", localStorageMock);
    vi.stubGlobal("sessionStorage", sessionStorageMock);

    useProfileCatalogStore.getState().invalidateCache("all");
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: false,
      sessionError: null,
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    useProfileCatalogStore.getState().invalidateCache("all");
  });

  it("Rules 1, 2 & 7: shares Zustand cache between /profile & /profile/achievements with 0ms revisit, restores cleanly on F5 without PII in sessionStorage", async () => {
    const userA = {
      ...DEFAULT_LEARNER_USER,
      id: "prof_swr_u1",
      email: "secret-email@xp.test",
      fullName: "Nguyễn Minh SWR",
    };
    useUserStore.getState().setUserPayload(userA);

    let overviewCalls = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return new Response(
          JSON.stringify({ success: true, data: useUserStore.getState().user }),
          { status: 200 }
        );
      }
      if (url.includes("/api/user/profile/overview")) {
        overviewCalls += 1;
        return new Response(
          JSON.stringify({
            success: true,
            data: createOverviewMock({ userId: "prof_swr_u1" }),
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    // 1. Cold load on /profile fetches overview once
    render(<ProfilePage />);
    expect(await screen.findByText(/IELTS/)).toBeInTheDocument();
    expect(overviewCalls).toBe(1);

    // Prefetch engine skips /api/user/profile/overview when SWR snapshot is still fresh
    prefetchRouteData("/profile");
    prefetchRouteData("/profile/achievements");
    expect(overviewCalls).toBe(1);

    // Rule 7: verify sessionStorage has NO PII (email/preferences stripped)
    const rawStored = mockSessionMap[PROFILE_SESSION_KEY];
    expect(rawStored).toBeDefined();
    expect(rawStored).not.toContain("secret-email@xp.test");
    expect(rawStored).not.toContain("PrivateAlias");
    cleanup();

    // 2. Navigate to /profile/achievements -> instant 0ms restore, ZERO API call
    mockPathnameRef.current = "/profile/achievements";
    render(<AchievementsPage />);
    expect(screen.getByRole("heading", { name: "Thành tích" })).toBeInTheDocument();
    expect(screen.getByText("Kho Tàng Từ Vựng")).toBeInTheDocument();
    expect(overviewCalls).toBe(1);
    cleanup();

    // 3. Simulate F5 (reset in-memory Zustand store while keeping sessionStorage intact)
    useProfileCatalogStore.setState({
      hasClientHydrated: false,
      overviewByUser: {},
    });
    mockPathnameRef.current = "/profile";
    render(<ProfilePage />);
    expect(await screen.findByText(/IELTS/)).toBeInTheDocument();
    expect(overviewCalls).toBe(1);
  });

  it("Rule 3: keeps stale cache visible while revalidating after 5-min TTL and retains data if background refresh returns 503", async () => {
    const userA = {
      ...DEFAULT_LEARNER_USER,
      id: "prof_swr_u3",
      fullName: "Nguyễn Minh SWR",
    };
    useUserStore.getState().setUserPayload(userA);

    let overviewCalls = 0;
    let shouldFail503 = false;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return new Response(JSON.stringify({ success: true, data: userA }), { status: 200 });
      }
      if (url.includes("/api/user/profile/overview")) {
        overviewCalls += 1;
        if (shouldFail503) {
          return new Response(
            JSON.stringify({ error: "CSDL đang quá tải (503)" }),
            { status: 503 }
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: createOverviewMock({
              userId: "prof_swr_u3",
              targetExam: overviewCalls === 1 ? "TOEIC" : "IELTS",
            }),
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ProfilePage />);
    expect(await screen.findByText(/TOEIC/)).toBeInTheDocument();
    cleanup();

    // Expire cache timestamp past 5 minutes (> PROFILE_STALE_TIME_MS)
    const key = "v1__prof_swr_u3__overview";
    const oldEntry = useProfileCatalogStore.getState().overviewByUser[key];
    useProfileCatalogStore.setState({
      overviewByUser: {
        [key]: { ...oldEntry, timestamp: Date.now() - PROFILE_STALE_TIME_MS - 10_000 },
      },
    });

    // Background 503 outage still preserves TOEIC stale display without flashing skeleton
    shouldFail503 = true;
    render(<ProfilePage />);
    expect(screen.queryByTestId("profile-hero-skeleton")).not.toBeInTheDocument();
    expect(screen.getByText(/TOEIC/)).toBeInTheDocument();
    await waitFor(() => {
      expect(overviewCalls).toBe(2);
    });
    expect(screen.getByText(/TOEIC/)).toBeInTheDocument();
    cleanup();

    // Next revisit when server recovers updates cleanly to IELTS in background
    shouldFail503 = false;
    render(<ProfilePage />);
    expect(screen.getByText(/TOEIC/)).toBeInTheDocument();
    expect(await screen.findByText(/IELTS/)).toBeInTheDocument();
    expect(overviewCalls).toBe(3);
  });

  it("Rules 4 & 5: gates user cache behind auth settlement and aborts in-flight fetch on account switch/logout", async () => {
    const userA = { ...DEFAULT_LEARNER_USER, id: "prof_u_a", fullName: "Học viên A" };
    const userB = { ...DEFAULT_LEARNER_USER, id: "prof_u_b", fullName: "Học viên B" };

    // Pre-seed User A cache in sessionStorage before auth resolves
    const preseeded = {
      "v1__prof_u_a__overview": {
        data: createOverviewMock({ userId: "prof_u_a", targetExam: "SECRET_EXAM_A" }),
        timestamp: Date.now(),
        userId: "prof_u_a",
        version: "v1",
      },
    };
    mockSessionMap[PROFILE_SESSION_KEY] = JSON.stringify(preseeded);

    let resolveAuthMe!: (res: Response) => void;
    const authPromise = new Promise<Response>((resolve) => {
      resolveAuthMe = resolve;
    });
    const overviewSignals: Array<AbortSignal | undefined> = [];

    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return authPromise;
      }
      if (url.includes("/api/user/profile/overview")) {
        overviewSignals.push(init?.signal as AbortSignal | undefined);
        return new Promise<Response>(() => {
          // Intentionally keep overview pending to test abort on switch
        });
      }
      return Promise.resolve(new Response(JSON.stringify({ success: true }), { status: 200 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    // While /api/auth/me is pending, no cached user progress leaks
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: true,
    });
    render(<ProfilePage />);
    expect(screen.queryByText(/SECRET_EXAM_A/)).not.toBeInTheDocument();
    expect(screen.getByTestId("profile-hero-skeleton")).toBeInTheDocument();

    // Auth settles for a fresh User C that triggers a pending fetch, then switches to User B
    await act(async () => {
      resolveAuthMe(
        new Response(
          JSON.stringify({
            success: true,
            data: { ...userA, id: "prof_u_c" },
          }),
          { status: 200 }
        )
      );
    });

    await waitFor(() => {
      expect(overviewSignals.length).toBeGreaterThanOrEqual(1);
    });
    const signalUserC = overviewSignals[0];
    expect(signalUserC).toBeDefined();
    expect(signalUserC?.aborted).toBe(false);

    // Switching to User B aborts User C request & wipes sessionStorage cache
    act(() => {
      useUserStore.getState().setUserPayload(userB);
    });
    expect(signalUserC?.aborted).toBe(true);
    expect(mockSessionMap[PROFILE_SESSION_KEY]).toBeUndefined();
    expect(Object.keys(useProfileCatalogStore.getState().overviewByUser)).toHaveLength(0);
  });

  it("Rules 6 & 7: awardXp marks profile SWR cache stale and blocked sessionStorage degrades gracefully", async () => {
    const userA = {
      ...DEFAULT_LEARNER_USER,
      id: "prof_swr_u6",
      fullName: "Nguyễn Minh XP",
    };
    useUserStore.getState().setUserPayload(userA);

    // Simulate blocked sessionStorage throwing SecurityError on write/read
    vi.stubGlobal("sessionStorage", {
      get length() {
        return 0;
      },
      clear: () => {},
      key: () => null,
      removeItem: () => {},
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    });

    let overviewCalls = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return new Response(JSON.stringify({ success: true, data: userA }), { status: 200 });
      }
      if (url.includes("/api/user/profile/overview")) {
        overviewCalls += 1;
        return new Response(
          JSON.stringify({
            success: true,
            data: createOverviewMock({
              userId: "prof_swr_u6",
              totalXp: overviewCalls === 1 ? 340 : 390,
            }),
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ProfilePage />);
    expect(await screen.findByText(/340 XP/)).toBeInTheDocument();
    expect(overviewCalls).toBe(1);

    // Simulate earning XP -> marks profile SWR entry stale without erasing existing data
    act(() => {
      useUserStore.getState().awardXp(50, "vocab");
    });
    expect(
      useProfileCatalogStore.getState().getCachedProfileSnapshot("prof_swr_u6")?.isStale
    ).toBe(true);

    cleanup();
    render(<ProfilePage />);
    expect(await screen.findByText(/390 XP/)).toBeInTheDocument();
    expect(overviewCalls).toBe(2);
  });

  it("renders framed top-down skeletons with reduced-motion stagger tokens and inline 503 Retry recovery on both routes", async () => {
    // Verify framed skeleton anatomy on /profile & /profile/achievements
    const { unmount: unmountProfileSkel } = render(<ProfileEditorialSkeleton />);
    expect(screen.getByText("Hồ sơ cá nhân")).toBeInTheDocument();
    expect(screen.getByText("Phân bổ kỹ năng")).toBeInTheDocument();
    expect(screen.getByText("Kho đồ")).toBeInTheDocument();
    const metricRows = screen.getAllByTestId("profile-metric-skeleton");
    expect(metricRows).toHaveLength(4);
    expect(metricRows[0]).toHaveClass("skeleton-row");
    unmountProfileSkel();

    const { unmount: unmountAchSkel } = render(<AchievementsPageSkeleton />);
    expect(screen.getAllByText("Thành tích").length).toBeGreaterThanOrEqual(2);
    const achCells = screen.getAllByTestId("achievement-skeleton-cell");
    expect(achCells).toHaveLength(8);
    expect(achCells[0]).toHaveClass("skeleton-row");
    unmountAchSkel();

    // Verify cold 503 outage renders role="alert" + "Thử lại" CTA and recovers on click
    const user503 = { ...DEFAULT_LEARNER_USER, id: "prof_503_u", fullName: "Học viên 503" };
    useUserStore.getState().setUserPayload(user503);

    let failOverview = true;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return new Response(JSON.stringify({ success: true, data: user503 }), { status: 200 });
      }
      if (url.includes("/api/user/profile/overview")) {
        if (failOverview) {
          return new Response(
            JSON.stringify({ error: "Cơ sở dữ liệu tạm thời gián đoạn (503)" }),
            { status: 503 }
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: createOverviewMock({ userId: "prof_503_u", targetExam: "TOEIC" }),
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ProfilePage />);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/503/);
    failOverview = false;
    fireEvent.click(screen.getByRole("button", { name: /Thử lại/i }));
    expect(await screen.findByText(/TOEIC/)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    cleanup();

    // Repeat cold 503 -> Retry check on /profile/achievements
    useProfileCatalogStore.getState().invalidateCache("all");
    failOverview = true;
    mockPathnameRef.current = "/profile/achievements";
    render(<AchievementsPage />);
    const achAlert = await screen.findByRole("alert");
    expect(achAlert).toHaveTextContent(/503/);
    failOverview = false;
    fireEvent.click(screen.getByRole("button", { name: /Thử lại/i }));
    expect(await screen.findByText("Kho Tàng Từ Vựng")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
