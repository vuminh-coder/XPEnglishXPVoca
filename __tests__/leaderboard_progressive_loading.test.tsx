// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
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

import LeaderboardLoading from "@/app/(dashboard)/community/leaderboard/loading";
import {
  CommunityHub,
  CommunityLeaderboardView,
  LeaderboardHeaderSkeleton,
  LeaderboardFilterSkeleton,
  LeaderboardPodiumSkeleton,
  LeaderboardRanksSkeleton,
  LeaderboardUserStatusSkeleton,
  LeaderboardSeasonSkeleton,
  LeaderboardAsideSkeleton,
} from "@/features/community";

import { useUserStore } from "@/stores/userStore";
import { useLeaderboardCatalogStore } from "@/stores/leaderboardCatalogStore";

describe("Leaderboard (/community/leaderboard) Framed Skeletons & Top-Down Sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    useLeaderboardCatalogStore.getState().invalidateCache("all");
    useLeaderboardCatalogStore.getState().resetSession();
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      hasCheckedSession: false,
      isCheckingSession: false,
    });
  });

  afterEach(() => {
    cleanup();
    window.sessionStorage.clear();
    useLeaderboardCatalogStore.getState().invalidateCache("all");
    useLeaderboardCatalogStore.getState().resetSession();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("keeps headings, navigation/filter tabs, podium & ranks frames mounted inside LeaderboardLoading", () => {
    const { container } = render(<LeaderboardLoading />);

    expect(
      screen.getByRole("heading", { name: "Bảng Xếp Hạng Học Viên" })
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Xếp Hạng" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tab", { name: "Tuần này" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tab", { name: "Điểm XP" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByText("Tìm học viên")).toBeInTheDocument();
    expect(screen.getByText("Vinh danh dẫn đầu")).toBeInTheDocument();
    expect(screen.getByText("Danh sách xếp hạng")).toBeInTheDocument();
    expect(screen.getByText("Vị trí của bạn")).toBeInTheDocument();
    expect(screen.getByText("Mùa giải hiện tại")).toBeInTheDocument();
    expect(screen.getByText("Thưởng Đua Top Tuần")).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(4);
  });

  it("renders all standalone named Leaderboard*Skeleton modules cleanly", () => {
    const { unmount: u1 } = render(<LeaderboardHeaderSkeleton />);
    expect(screen.getByText("Vào luyện tập")).toBeInTheDocument();
    u1();

    const { unmount: u2 } = render(<LeaderboardFilterSkeleton />);
    expect(screen.getByText("Mọi thời đại")).toBeInTheDocument();
    u2();

    const { container: c3, unmount: u3 } = render(<LeaderboardPodiumSkeleton />);
    expect(c3.querySelector('[aria-busy="true"]')).not.toBeNull();
    u3();

    const { container: c4, unmount: u4 } = render(<LeaderboardRanksSkeleton />);
    expect(c4.querySelector('[aria-busy="true"]')).not.toBeNull();
    u4();

    const { container: c5, unmount: u5 } = render(<LeaderboardUserStatusSkeleton />);
    expect(c5.querySelector('[aria-busy="true"]')).not.toBeNull();
    u5();

    const { container: c6, unmount: u6 } = render(<LeaderboardSeasonSkeleton />);
    expect(c6.querySelector('[aria-busy="true"]')).not.toBeNull();
    u6();

    const { container: c7 } = render(<LeaderboardAsideSkeleton />);
    expect(c7.querySelectorAll('[aria-busy="true"]').length).toBe(2);
  });

  it("enforces top-down fetching/reveal: /api/season starts only after /api/leaderboard settles", async () => {
    let resolveLeaderboard!: (res: Response) => void;
    let resolveSeason!: (res: Response) => void;
    const calledUrls: string[] = [];

    const fetchMock = vi.fn((url: RequestInfo | URL) => {
      const str = String(url);
      calledUrls.push(str);
      if (str.includes("/api/leaderboard")) {
        return new Promise<Response>((resolve) => {
          resolveLeaderboard = resolve;
        });
      }
      return new Promise<Response>((resolve) => {
        resolveSeason = resolve;
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const { container } = render(
      <CommunityLeaderboardView
        user={{ id: "user_lb_1", fullName: "Minh Nguyen", level: 5 }}
      />
    );

    // Filter controls & static rewards render immediately while /api/season is paused behind /api/leaderboard
    expect(screen.getByRole("tab", { name: "Tuần này" })).toBeInTheDocument();
    expect(screen.getByText("Thưởng Đua Top Tuần")).toBeInTheDocument();
    expect(calledUrls.some((u) => u.includes("/api/leaderboard"))).toBe(true);
    expect(calledUrls.some((u) => u.includes("/api/season"))).toBe(false);
    expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(5);

    resolveLeaderboard(
      new Response(
        JSON.stringify({
          success: true,
          data: [
            { id: "u1", fullName: "Top One", xp: 900, minutesStudied: 60, streak: 7, level: 10 },
            { id: "u2", fullName: "Top Two", xp: 750, minutesStudied: 50, streak: 5, level: 8 },
            { id: "u3", fullName: "Top Three", xp: 600, minutesStudied: 40, streak: 4, level: 6 },
            { id: "u4", fullName: "Rank Four", xp: 450, minutesStudied: 30, streak: 2, level: 4 },
          ],
          currentUser: { id: "user_lb_1", displayName: "Minh Nguyen", xp: 450, rank: 4 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    await waitFor(() => {
      expect(screen.getByText("Top One")).toBeInTheDocument();
      expect(screen.getByText("Rank Four")).toBeInTheDocument();
    });

    // Now /api/season fetches after leaderboard settles
    await waitFor(() => {
      expect(calledUrls.some((u) => u.includes("/api/season"))).toBe(true);
    });

    resolveSeason(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            season: { id: "s1", name: "Mùa 1", daysLeft: 12 },
            tiers: [{ id: "bronze", name: "Đồng", minXp: 0 }],
            me: null,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    await waitFor(() => {
      expect(container.querySelectorAll('[aria-busy="true"]').length).toBe(0);
    });
    expect(container.querySelector(".animate-section-reveal")).not.toBeNull();
  });

  it("renders a clean retryable outage notice when /api/leaderboard returns 503", async () => {
    const fetchMock = vi.fn(async (url: RequestInfo | URL) => {
      if (String(url).includes("/api/leaderboard")) {
        return new Response(
          JSON.stringify({ error: "CSDL tạm gián đoạn." }),
          { status: 503, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({ error: "CSDL mùa giải tạm gián đoạn." }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<CommunityLeaderboardView user={null} />);

    expect(
      await screen.findByText(/Không thể tải bảng xếp hạng lúc này/i)
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/CSDL mùa giải tạm gián đoạn/i)
    ).toBeInTheDocument();

    const retryBtns = screen.getAllByRole("button", { name: "Thử lại" });
    expect(retryBtns.length).toBeGreaterThanOrEqual(2);
    for (const btn of retryBtns) {
      fireEvent.click(btn);
    }
    await waitFor(() => {
      expect(
        fetchMock.mock.calls.filter(([u]) => String(u).includes("/api/leaderboard")).length
      ).toBeGreaterThanOrEqual(2);
      expect(
        fetchMock.mock.calls.filter(([u]) => String(u).includes("/api/season")).length
      ).toBeGreaterThanOrEqual(2);
    });
  });

  it("skips unnecessary /api/posts fetch when mounted directly on LEADERBOARD tab", async () => {
    const fetchMock = vi.fn(async (url: RequestInfo | URL) => {
      if (String(url).includes("/api/season")) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              season: { id: "s1", name: "Mùa 1", daysLeft: 12 },
              tiers: [{ id: "bronze", name: "Đồng", minXp: 0 }],
              me: null,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ success: true, data: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<CommunityHub initialTab="LEADERBOARD" />);

    await waitFor(() => {
      expect(fetchMock.mock.calls.some(([u]) => String(u).includes("/api/season"))).toBe(true);
    });
    expect(fetchMock.mock.calls.some(([u]) => String(u).includes("/api/posts"))).toBe(false);
  });
});
