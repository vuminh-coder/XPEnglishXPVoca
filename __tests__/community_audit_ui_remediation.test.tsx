// @vitest-environment jsdom
import fs from "fs";
import path from "path";
import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, renderHook, act } from "@testing-library/react";

const { mockPush, mockToastAdd, mockUserStoreState, mockAuthState } = vi.hoisted(() => {
  const mockToastAdd = vi.fn();
  const mockPush = vi.fn();
  const mockUpdateUserStats = vi.fn();
  const mockApplyLocalReward = vi.fn();
  const mockAwardXp = vi.fn();

  const mockUserStoreState = {
    user: { id: "user_a", fullName: "Minh Nguyễn", level: 20, totalXp: 1200, avatarEmoji: "🦉" } as any,
    updateUserStats: mockUpdateUserStats,
    applyLocalReward: mockApplyLocalReward,
  };

  const mockAuthState = {
    user: mockUserStoreState.user as any,
    awardXp: mockAwardXp,
  };

  return { mockPush, mockToastAdd, mockUserStoreState, mockAuthState };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/community",
}));

vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: any) => React.createElement("div", props, children),
    section: ({ children, ...props }: any) => React.createElement("section", props, children),
    button: ({ children, ...props }: any) => React.createElement("button", props, children),
  },
  AnimatePresence: ({ children }: any) => React.createElement(React.Fragment, null, children),
  useReducedMotion: () => false,
}));

vi.mock("@/stores/notificationStore", () => ({
  useNotificationStore: () => ({ addToast: mockToastAdd }),
}));

vi.mock("@/stores/userStore", () => ({
  useUserStore: Object.assign(
    (selector?: (s: any) => any) => (selector ? selector(mockUserStoreState) : mockUserStoreState),
    { getState: () => mockUserStoreState }
  ),
}));

vi.mock("@/stores/authStore", () => ({
  useAuthStore: Object.assign(
    (selector?: (s: any) => any) => (selector ? selector(mockAuthState) : mockAuthState),
    { getState: () => mockAuthState }
  ),
}));

import { processLeaderboardWithUser, useLeaderboardData } from "@/features/community/hooks/useLeaderboardData";
import { useFriendsData } from "@/features/community/hooks/useFriendsData";
import { useFeedData } from "@/features/community/hooks/useFeedData";
import { useGroupsData } from "@/features/community/hooks/useGroupsData";
import { FriendSearchBar } from "@/features/community/components/friends/FriendSearchBar";
import { SeasonRankCard } from "@/features/community/components/leaderboard/SeasonRankCard";
import { GroupDetailModal } from "@/features/community/components/groups/GroupDetailModal";
import { CommunityHub } from "@/features/community/components/CommunityHub";
import { DashboardLeaderboardCard } from "@/features/dashboard/components/DashboardLeaderboardCard";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { useLeaderboardCatalogStore } from "@/stores/leaderboardCatalogStore";
import { useCommunityCatalogStore } from "@/stores/communityCatalogStore";

describe("/community Audit Remediation — UI, Hooks Isolation, A11y & Navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    useLeaderboardCatalogStore.getState().invalidateCache("all");
    useLeaderboardCatalogStore.getState().resetSession();
    useCommunityCatalogStore.getState().invalidateCache("all");
    mockUserStoreState.user = {
      id: "user_a",
      fullName: "Minh Nguyễn",
      level: 20,
      totalXp: 1200,
      avatarEmoji: "🦉",
    };
    mockAuthState.user = mockUserStoreState.user;
    global.fetch = vi.fn();
  });

  describe("CM-01: Friend search picker, POST request acceptance & state isolation", () => {
    it("lets user select a specific student from search results instead of auto-adding index 0", async () => {
      const onSelectAddFriend = vi.fn();
      render(
        <FriendSearchBar
          friendName="Anh"
          setFriendName={vi.fn()}
          onSearch={vi.fn()}
          onSelectAddFriend={onSelectAddFriend}
          hasSearched
          isAuthenticatedUser
          searchResults={[
            { id: "u_1", fullName: "Nguyễn Tuấn Anh", level: 5, title: "Tập sự", avatarEmoji: "🦉" },
            { id: "u_2", fullName: "Trần Lan Anh", level: 12, title: "Học giả", avatarEmoji: "🦊" },
          ]}
        />
      );

      expect(screen.getByText("Nguyễn Tuấn Anh")).toBeTruthy();
      expect(screen.getByText("Trần Lan Anh")).toBeTruthy();

      const addButtons = screen.getAllByRole("button", { name: /Kết bạn/i });
      fireEvent.click(addButtons[1]);

      expect(onSelectAddFriend).toHaveBeenCalledTimes(1);
      expect(onSelectAddFriend).toHaveBeenCalledWith("u_2", "Trần Lan Anh");
    });

    it("uses POST /api/friends/requests for ACCEPT, shows error toast on failure, and isolates account switch", async () => {
      const fetchMock = global.fetch as any;
      fetchMock.mockImplementation(async (url: string, opts?: RequestInit) => {
        if (url === "/api/friends") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: [{ id: "f_user_a", fullName: "Friend A", level: 3, streak: 2 }],
            }),
          };
        }
        if (url === "/api/friends/requests" && opts?.method === "POST") {
          return {
            ok: false,
            status: 500,
            json: async () => ({ error: "Không thể chấp nhận lời mời" }),
          };
        }
        if (url === "/api/friends/requests") {
          return { ok: true, json: async () => ({ success: true, data: { incoming: [] } }) };
        }
        if (url === "/api/friends/suggestions") {
          return { ok: true, json: async () => ({ success: true, data: [] }) };
        }
        return { ok: true, json: async () => ({ success: true, data: [] }) };
      });

      const { result, rerender } = renderHook(({ u }) => useFriendsData(u), {
        initialProps: { u: mockUserStoreState.user },
      });

      await waitFor(() => expect(result.current.friends).toHaveLength(1));

      await act(async () => {
        await result.current.handleProcessRequest("req_99", "ACCEPT");
      });

      expect(fetchMock).toHaveBeenCalledWith(
        "/api/friends/requests",
        expect.objectContaining({ method: "POST" })
      );
      expect(mockToastAdd).toHaveBeenCalledWith(
        expect.objectContaining({ type: "error", message: "Không thể chấp nhận lời mời" })
      );

      // Logout clears cached private friends immediately
      rerender({ u: null });
      expect(result.current.friends).toEqual([]);
      expect(result.current.searchResults).toEqual([]);
    });
  });

  describe("CM-02: Comment pagination #11+, server sync & rollback", () => {
    it("fetches /comments?skip= for #11+, avoids client awardXp, and rolls back on network failure", async () => {
      const fetchMock = global.fetch as any;
      fetchMock.mockImplementation(async (url: string, opts?: RequestInit) => {
        if (url === "/api/posts") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: [
                {
                  id: "post_1",
                  author: "User A",
                  meta: "10:00",
                  content: "Hello world",
                  vocabTags: ["#Test"],
                  likes: 1,
                  commentsCount: 12,
                  liked: false,
                  comments: Array.from({ length: 10 }, (_, idx) => ({
                    id: `c_${idx + 1}`,
                    author: `C${idx + 1}`,
                    content: `Comment ${idx + 1}`,
                  })),
                },
              ],
            }),
          };
        }
        if (url.startsWith("/api/posts/post_1/comments?skip=10")) {
          return {
            ok: true,
            json: async () => ({
              success: true,
              data: [{ id: "c_11", author: "Minh Anh", content: "Bình luận 11" }],
            }),
          };
        }
        if (url === "/api/posts/post_1/comment" && opts?.method === "POST") {
          throw new Error("Network disconnected");
        }
        return { ok: true, json: async () => ({ success: true, data: [] }) };
      });

      const { result, rerender } = renderHook(
        ({ u }) => useFeedData(u, "Minh Nguyễn", undefined, mockAuthState.awardXp),
        { initialProps: { u: mockUserStoreState.user } }
      );

      await waitFor(() => expect(result.current.posts).toHaveLength(1));

      await act(async () => {
        await result.current.handleShowMoreComments("post_1");
      });
      await act(async () => {
        await result.current.handleShowMoreComments("post_1");
      });

      expect(fetchMock).toHaveBeenCalledWith("/api/posts/post_1/comments?skip=10&limit=10");
      expect(result.current.posts[0].comments.some((c) => c.id === "c_11")).toBe(true);

      // Network failure during handleAddComment must roll back optimistic comment & restore input text
      act(() => {
        result.current.setCommentText({ post_1: "Bình luận lỗi mạng" });
      });

      await act(async () => {
        await result.current.handleAddComment("post_1");
      });

      expect(mockAuthState.awardXp).not.toHaveBeenCalled();
      expect(result.current.posts[0].commentsCount).toBe(12);
      expect(result.current.posts[0].comments.some((c) => c.id.startsWith("temp-cmt-"))).toBe(false);
      expect(result.current.commentText.post_1).toBe("Bình luận lỗi mạng");

      // Switch user clears feed snapshot & comment drafts
      rerender({ u: { id: "user_b", fullName: "User B" } });
      expect(result.current.commentText).toEqual({});
    });
  });

  describe("CM-03: Strict ID leaderboard matching, outside-Top-50 rank & 503 alert", () => {
    it("matches strictly by id despite identical fullName and exposes server currentUser rank", async () => {
      const processed = processLeaderboardWithUser(
        [
          { id: "user_other", fullName: "Minh Nguyễn", xp: 500, minutesStudied: 20 },
          { id: "user_a", fullName: "Minh Nguyễn", xp: 100, minutesStudied: 5 },
        ],
        { id: "user_a", fullName: "Minh Nguyễn", totalXp: 9999 },
        "xp",
        "week"
      );

      expect(processed.find((u) => u.id === "user_other")?.isCurrentUser).toBe(false);
      expect(processed.find((u) => u.id === "user_a")?.isCurrentUser).toBe(true);
      // Period = week must not inject lifetime totalXp 9999 into weekly 100
      expect(processed.find((u) => u.id === "user_a")?.xp).toBe(100);

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [{ id: "top_1", fullName: "Top One", xp: 800, minutesStudied: 90 }],
          currentUser: { id: "user_a", displayName: "Minh Nguyễn", xp: 35, rank: 65 },
        }),
      });

      const { result } = renderHook(() => useLeaderboardData(mockUserStoreState.user));
      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(result.current.userRankNum).toBe(65);
      expect(result.current.currentUserItem?.rank).toBe(65);
    });

    it("renders SeasonRankCard error alert when /api/season returns 503", async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 503,
        json: async () => ({ success: false, error: "Máy chủ CSDL đang tạm gián đoạn." }),
      });

      render(<SeasonRankCard />);
      const alert = await screen.findByRole("alert");
      expect(alert.textContent).toContain("CSDL");
    });
  });

  describe("CM-04: GroupDetailModal dynamic day labels, no lifetime fallback & useDialogA11y", () => {
    it("renders weekday labels from chart.dates, keeps 0 weekly XP without totalXp fallback, and closes on Escape", async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            group: { id: "grp_1", name: "IELTS Group", themeName: "IELTS", description: "desc" },
            chart: {
              dates: [
                "2026-12-09",
                "2026-12-10",
                "2026-12-11",
                "2026-12-12",
                "2026-12-13",
                "2026-12-14",
                "2026-12-15",
              ],
              minutesSeries: [10, 20, 0, 15, 30, 5, 25],
              totalMinutes: 105,
              bestDayMinutes: 30,
              averageMinutes: 15,
            },
            leaderboard: [
              {
                id: "u_zero",
                rank: 1,
                role: "ADMIN",
                fullName: "Minh Nguyễn",
                level: 12,
                weeklyMinutes: 0,
                weeklyXp: 0,
                totalXp: 54321,
                minutesStudied: 987,
              },
            ],
          },
        }),
      });

      const onClose = vi.fn();
      render(
        <GroupDetailModal groupId="grp_1" onClose={onClose} onJoinToggle={vi.fn()} isJoined />
      );

      await waitFor(() => expect(screen.getByText("T4")).toBeTruthy());
      for (const expectedLabel of ["T4", "T5", "T6", "T7", "CN", "T2", "T3"]) {
        expect(screen.getByText(expectedLabel)).toBeTruthy();
      }

      // Weekly score stays 0m initially (no 987m fallback), then 0 XP after switching to XP (no 54321 fallback)
      expect(screen.getByText("0m")).toBeTruthy();
      expect(screen.queryByText(/54321/)).toBeNull();
      expect(screen.queryByText(/987m/)).toBeNull();

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            group: { id: "grp_1", name: "IELTS Group", themeName: "IELTS", description: "desc" },
            chart: {
              dates: [
                "2026-12-09",
                "2026-12-10",
                "2026-12-11",
                "2026-12-12",
                "2026-12-13",
                "2026-12-14",
                "2026-12-15",
              ],
              minutesSeries: [10, 20, 0, 15, 30, 5, 25],
              totalMinutes: 105,
              bestDayMinutes: 30,
              averageMinutes: 15,
            },
            leaderboard: [
              {
                id: "u_zero",
                rank: 1,
                role: "ADMIN",
                fullName: "Minh Nguyễn",
                level: 12,
                weeklyMinutes: 0,
                weeklyXp: 0,
                totalXp: 54321,
                minutesStudied: 987,
              },
            ],
          },
        }),
      });

      fireEvent.click(screen.getByRole("button", { name: /Điểm XP/i }));
      await waitFor(() => expect(screen.getByText("0 XP")).toBeTruthy());
      expect(screen.queryByText(/54321/)).toBeNull();

      // Escape closes modal via useDialogA11y
      fireEvent.keyDown(document, { key: "Escape" });
      expect(onClose).toHaveBeenCalledTimes(1);

      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: [{ id: "g1", name: "Speaking Hub", tag: "Giao tiếp & IPA", memberCount: 3, joined: true }],
        }),
      });
      const { result, rerender } = renderHook(({ u }) => useGroupsData(u), {
        initialProps: { u: mockUserStoreState.user },
      });
      await waitFor(() => expect(result.current.groups).toHaveLength(1));
      rerender({ u: null });
      await waitFor(() => expect(result.current.loading).toBe(false));
    });
  });

  describe("CM-05 & CM-06: Restored stylesheet, router.push navigation, cross-links & prefetch", () => {
    it("preserves restored community.css and app/globals.css import at 67384e50 UI baseline", () => {
      const legacyCssPath = path.join(process.cwd(), "app", "(dashboard)", "community", "community.css");
      const globalsCss = fs.readFileSync(path.join(process.cwd(), "app", "globals.css"), "utf8");

      expect(fs.existsSync(legacyCssPath)).toBe(true);
      expect(globalsCss).toContain("community.css");
    });

    it("CommunityHub pushes real sub-routes via Next Router and DashboardLeaderboardCard links to /community/friends", async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, data: [] }),
      });

      render(<CommunityHub initialTab="FEED" />);
      const groupsTab = screen.getByRole("tab", { name: /Nhóm học/i });
      fireEvent.click(groupsTab);

      expect(mockPush).toHaveBeenCalledWith("/community/groups", { scroll: false });

      render(
        <DashboardLeaderboardCard
          leaderboardTab="week"
          setLeaderboardTab={vi.fn()}
          leaderboardCriterion="xp"
          setLeaderboardCriterion={vi.fn()}
          isLoadingLeaderboard={false}
          userRankInLeaderboard={null}
          topLeaders={[{ id: "leader_1", fullName: "Minh Top", xp: 400, rank: 1 }]}
          pinnedUser={null}
          user={{ id: "user_a", fullName: "Minh" }}
        />
      );
      const friendCardLink = screen.getAllByRole("link").find(
        (a) => a.getAttribute("href") === "/community/friends"
      );
      expect(friendCardLink).toBeTruthy();
    });

    it("prefetchRouteData warms /community sub-routes cleanly", () => {
      const fetchMock = (global.fetch as any).mockResolvedValue({ ok: true });
      prefetchRouteData("/community/leaderboard");
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/leaderboard?period=week",
        expect.objectContaining({ method: "GET" })
      );
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/season",
        expect.objectContaining({ method: "GET" })
      );
    });
  });
});
