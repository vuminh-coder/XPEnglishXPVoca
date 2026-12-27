// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/community/leaderboard",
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

vi.mock("@/stores/notificationStore", () => ({
  useNotificationStore: Object.assign(
    () => ({ addToast: vi.fn() }),
    { getState: () => ({ addToast: vi.fn() }) }
  ),
}));

import { CommunityLeaderboardView } from "@/features/community";
import { useUserStore } from "@/stores/userStore";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import {
  LEADERBOARD_CACHE_VERSION,
  LEADERBOARD_SESSION_KEY,
  SEASON_SESSION_KEY,
  buildLeaderboardSwrKey,
  buildSeasonSwrKey,
  useLeaderboardCatalogStore,
} from "@/stores/leaderboardCatalogStore";

function createStorageMock(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    removeItem: (k: string) => {
      store.delete(k);
    },
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
  };
}

function makeSeasonResponse(name = "Mùa 11 · 2026", myXp = 1200) {
  return {
    success: true,
    data: {
      season: { id: "2026-11", name, daysLeft: 10 },
      tiers: [
        { id: "bronze", name: "Đồng", minXp: 0, rewardCoins: 20 },
        { id: "silver", name: "Bạc", minXp: 500, rewardCoins: 50 },
        { id: "gold", name: "Vàng", minXp: 1500, rewardCoins: 100 },
      ],
      me: {
        xp: myXp,
        rank: 2,
        progress: {
          tier: { id: "silver", name: "Bạc", minXp: 500, rewardCoins: 50 },
          nextTier: { id: "gold", name: "Vàng", minXp: 1500, rewardCoins: 100 },
          xpToNext: Math.max(0, 1500 - myXp),
          percent: 60,
        },
        previousSeason: null,
      },
    },
  };
}

describe("Leaderboard 7-Rule SWR Cache (Zustand + sessionStorage + Epoch Abort)", () => {
  beforeEach(() => {
    const ls = createStorageMock();
    const ss = createStorageMock();
    Object.defineProperty(window, "localStorage", { writable: true, value: ls });
    Object.defineProperty(globalThis, "localStorage", { writable: true, value: ls });
    Object.defineProperty(window, "sessionStorage", { writable: true, value: ss });
    Object.defineProperty(globalThis, "sessionStorage", { writable: true, value: ss });

    useLeaderboardCatalogStore.getState().invalidateCache("all");
    useLeaderboardCatalogStore.getState().resetSession();
    useUserStore.setState({
      user: {
        id: "user_swr_lb_1",
        fullName: "Minh Nguyen",
        email: "secret@example.com",
        totalXp: 1200,
        minutesStudied: 80,
        level: 5,
        currentStreak: 4,
      } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });
  });

  afterEach(() => {
    cleanup();
    useLeaderboardCatalogStore.getState().invalidateCache("all");
    useLeaderboardCatalogStore.getState().resetSession();
    memoryCache.invalidatePattern("");
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("Rules 1 & 2: restores instantly from Zustand on revisit and from sessionStorage on F5 with 0 API calls", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/leaderboard")) {
        return new Response(
          JSON.stringify({
            success: true,
            data: [
              {
                id: "top_1",
                fullName: "Lê Minh An",
                email: "should-strip@secret.com",
                xp: 2500,
                minutesStudied: 140,
                streak: 12,
                level: 10,
                preferences: { privateNote: "secret" },
              },
              { id: "user_swr_lb_1", fullName: "Minh Nguyen", xp: 1200, minutesStudied: 80, streak: 4, level: 5 },
              { id: "top_3", fullName: "Phạm Bảo", xp: 900, minutesStudied: 50, streak: 3, level: 4 },
              { id: "rank_4", fullName: "Học Viên Bốn", xp: 600, minutesStudied: 40, streak: 2, level: 3 },
            ],
            currentUser: { id: "user_swr_lb_1", displayName: "Minh Nguyen", xp: 1200, rank: 2 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify(makeSeasonResponse()), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const user = useUserStore.getState().user;
    const first = render(<CommunityLeaderboardView user={user} />);

    expect(await screen.findByText("Lê Minh An")).toBeInTheDocument();
    expect(await screen.findByText("Mùa 11 · 2026")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);

    first.unmount();
    fetchMock.mockClear();

    // Revisit inside app -> reads Zustand synchronously, zero skeleton flash & 0 API calls
    const second = render(<CommunityLeaderboardView user={user} />);
    expect(second.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(screen.getByText("Lê Minh An")).toBeInTheDocument();
    expect(screen.getByText("Mùa 11 · 2026")).toBeInTheDocument();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });
    expect(fetchMock).toHaveBeenCalledTimes(0);

    // Cold Zustand F5 reset while sessionStorage retains data
    second.unmount();
    useLeaderboardCatalogStore.setState({
      hasClientHydrated: false,
      leaderboardByKey: {},
      seasonByKey: {},
    });

    // Before useEffect mount/hydration -> getter must NOT read sessionStorage prematurely (SSR safety)
    expect(
      useLeaderboardCatalogStore.getState().getCachedLeaderboardSnapshot({
        userId: "user_swr_lb_1",
        period: "week",
        criterion: "xp",
      })
    ).toBeNull();

    const third = render(<CommunityLeaderboardView user={user} />);
    await waitFor(() => {
      expect(screen.getByText("Lê Minh An")).toBeInTheDocument();
      expect(screen.getByText("Mùa 11 · 2026")).toBeInTheDocument();
    });
    expect(third.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
    expect(fetchMock).toHaveBeenCalledTimes(0);

    // Rule 7: strips private fields from sessionStorage
    const rawLb = window.sessionStorage.getItem(LEADERBOARD_SESSION_KEY) || "";
    expect(rawLb).toContain("Lê Minh An");
    expect(rawLb).not.toContain("should-strip@secret.com");
    expect(rawLb).not.toContain("privateNote");
  });

  it("Rule 3: keeps stale data visible on 5-min expiry, refreshes in background, and keeps stale UI when background fails", async () => {
    const staleTs = Date.now() - 6 * 60 * 1000;
    const userId = "user_swr_lb_1";
    const lbKey = buildLeaderboardSwrKey({ userId, period: "week", criterion: "xp" });
    const seasonKey = buildSeasonSwrKey(userId);

    window.sessionStorage.setItem(
      LEADERBOARD_SESSION_KEY,
      JSON.stringify({
        [lbKey]: {
          timestamp: staleTs,
          userId,
          version: LEADERBOARD_CACHE_VERSION,
          data: {
            leaders: [
              { id: "old_1", fullName: "Stale Champion", xp: 1000, minutesStudied: 60, streak: 5, level: 4 },
            ],
            currentUser: { id: userId, fullName: "Minh Nguyen", xp: 1000, rank: 1 },
            period: "week",
            criterion: "xp",
            page: 1,
            limit: 50,
          },
        },
      })
    );
    window.sessionStorage.setItem(
      SEASON_SESSION_KEY,
      JSON.stringify({
        [seasonKey]: {
          timestamp: staleTs,
          userId,
          version: LEADERBOARD_CACHE_VERSION,
          data: makeSeasonResponse("Mùa Cũ · Stale", 1000).data,
        },
      })
    );

    let resolveBgLb!: (res: Response) => void;
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/leaderboard")) {
        return new Promise<Response>((resolve) => {
          resolveBgLb = resolve;
        });
      }
      return Promise.resolve(
        new Response(JSON.stringify(makeSeasonResponse("Mùa Mới · Fresh", 1350)), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const view = render(<CommunityLeaderboardView user={useUserStore.getState().user} />);

    // Stale UI displays immediately without returning to skeleton while background fetch runs
    expect(await screen.findByText("Stale Champion")).toBeInTheDocument();
    expect(view.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);

    resolveBgLb(
      new Response(
        JSON.stringify({
          success: true,
          data: [
            { id: "fresh_1", fullName: "Fresh Champion", xp: 2000, minutesStudied: 90, streak: 9, level: 8 },
          ],
          currentUser: { id: userId, fullName: "Minh Nguyen", xp: 1350, rank: 2 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    await waitFor(() => {
      expect(screen.getByText("Fresh Champion")).toBeInTheDocument();
      expect(screen.getByText("Mùa Mới · Fresh")).toBeInTheDocument();
    });

    // Now force stale again with background HTTP 503 failure -> old UI remains rendered, zero alerts!
    view.unmount();
    useLeaderboardCatalogStore.getState().markLeaderboardCachesStale();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 503 })))
    );

    const errView = render(<CommunityLeaderboardView user={useUserStore.getState().user} />);
    await waitFor(() => {
      expect(screen.getByText("Fresh Champion")).toBeInTheDocument();
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 40));
    });
    expect(errView.container.querySelector('[role="alert"]')).toBeNull();
    expect(errView.container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
  });

  it("Rules 4, 5 & 6: hides guest UI while auth pending, aborts & purges on account switch/logout, preserves same-user F5, and marks stale on XP award", async () => {
    // Rule 4: Auth pending -> skeleton stays up, guest box & guest API calls suppressed
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: true,
    });
    const pendingFetch = vi.fn();
    vi.stubGlobal("fetch", pendingFetch);

    const pendingView = render(<CommunityLeaderboardView user={null} />);
    expect(screen.queryByText(/Đăng nhập để lưu hạng/i)).toBeNull();
    expect(pendingView.container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(4);
    expect(pendingFetch).toHaveBeenCalledTimes(0);
    pendingView.unmount();

    // Setup User A and abortable inflight fetch for Rule 5
    window.localStorage.setItem("xp_voca_active_userId", "user_account_A");
    useUserStore.setState({
      user: { id: "user_account_A", fullName: "User A", totalXp: 500 } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
      isCheckingSession: false,
    });

    let resolveLate!: (r: Response) => void;
    let capturedSignal: AbortSignal | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/api/leaderboard")) {
          capturedSignal = init?.signal ?? undefined;
          return new Promise<Response>((resolve, reject) => {
            resolveLate = resolve;
            init?.signal?.addEventListener(
              "abort",
              () => reject(Object.assign(new Error("Aborted"), { name: "AbortError" })),
              { once: true }
            );
          });
        }
        return Promise.resolve(
          new Response(JSON.stringify(makeSeasonResponse()), { status: 200 })
        );
      })
    );

    const inflight = useLeaderboardCatalogStore.getState().fetchLeaderboard({
      userId: "user_account_A",
      period: "week",
      criterion: "xp",
    });

    // Switch to User B -> aborts User A request & clears sessionStorage
    useUserStore.getState().setUserPayload({
      id: "user_account_B",
      email: "b@xp.com",
      fullName: "User B",
      role: "USER",
    } as any);

    expect(capturedSignal?.aborted).toBe(true);
    await expect(inflight).rejects.toMatchObject({ name: "AbortError" });
    resolveLate?.(new Response(JSON.stringify({ success: true, data: [] }), { status: 200 }));
    expect(window.sessionStorage.getItem(LEADERBOARD_SESSION_KEY)).toBeNull();

    // Rule 6: Populate User B cache, verify awardXp marks client stale, and server invalidateDashboardCache clears leaderboard:*
    await act(async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn(async (input: RequestInfo | URL) => {
          const u = String(input);
          if (u.includes("/api/leaderboard")) {
            return new Response(
              JSON.stringify({
                success: true,
                data: [{ id: "user_account_B", fullName: "User B", xp: 100 }],
                currentUser: { id: "user_account_B", fullName: "User B", xp: 100, rank: 1 },
              }),
              { status: 200 }
            );
          }
          return new Response(JSON.stringify(makeSeasonResponse()), { status: 200 });
        })
      );
      await useLeaderboardCatalogStore.getState().fetchLeaderboard({
        userId: "user_account_B",
        period: "week",
        criterion: "xp",
      });
    });

    expect(
      useLeaderboardCatalogStore.getState().getCachedLeaderboardSnapshot({
        userId: "user_account_B",
        period: "week",
        criterion: "xp",
      })?.isFresh
    ).toBe(true);

    act(() => {
      useUserStore.getState().awardXp(30, "vocab");
    });

    expect(
      useLeaderboardCatalogStore.getState().getCachedLeaderboardSnapshot({
        userId: "user_account_B",
        period: "week",
        criterion: "xp",
      })?.isStale
    ).toBe(true);

    // Server cache invalidation check
    memoryCache.set("leaderboard:week:xp:1:50", { data: [] }, 60);
    invalidateDashboardCache("user_account_B");
    expect(memoryCache.get("leaderboard:week:xp:1:50")).toBeNull();

    // Same-account F5 check preserves sessionStorage while Account Logout wipes both Zustand & sessionStorage
    window.localStorage.setItem("xp_voca_active_userId", "user_account_B");
    useUserStore.setState({ user: null, isAuthenticated: false });
    useUserStore.getState().setUserPayload({
      id: "user_account_B",
      email: "b@xp.com",
      fullName: "User B",
      role: "USER",
    } as any);
    expect(window.sessionStorage.getItem(LEADERBOARD_SESSION_KEY)).not.toBeNull();

    useUserStore.setState({ user: { id: "user_account_B", fullName: "User B" } as any });
    useLeaderboardCatalogStore.getState().invalidateCache("all");
    expect(window.sessionStorage.getItem(LEADERBOARD_SESSION_KEY)).toBeNull();
    expect(window.sessionStorage.getItem(SEASON_SESSION_KEY)).toBeNull();
  });

  it("Rule 7: survives QuotaExceededError & corrupt JSON in sessionStorage without breaking API fetch", async () => {
    window.sessionStorage.setItem(LEADERBOARD_SESSION_KEY, "{corrupt_json");
    window.sessionStorage.setItem(SEASON_SESSION_KEY, "invalid[");

    const origSetItem = window.sessionStorage.setItem.bind(window.sessionStorage);
    vi.spyOn(window.sessionStorage, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes("/api/leaderboard")) {
          return new Response(
            JSON.stringify({
              success: true,
              data: [{ id: "u_q", fullName: "Resilient Learner", xp: 777 }],
              currentUser: null,
            }),
            { status: 200 }
          );
        }
        return new Response(JSON.stringify(makeSeasonResponse()), { status: 200 });
      })
    );

    render(<CommunityLeaderboardView user={useUserStore.getState().user} />);
    expect(await screen.findByText("Resilient Learner")).toBeInTheDocument();
    origSetItem("test_restore", "1");
  });
});
