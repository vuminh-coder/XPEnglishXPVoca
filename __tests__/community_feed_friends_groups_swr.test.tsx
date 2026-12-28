// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, renderHook, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPush, mockToastAdd, mockUserStoreState, mockAuthState, mockLeaderboardStale, mockProfileStale } =
  vi.hoisted(() => {
    const mockPush = vi.fn();
    const mockToastAdd = vi.fn();
    const mockUpdateUserStats = vi.fn();
    const mockApplyLocalReward = vi.fn();
    const mockAwardXp = vi.fn();
    const mockLeaderboardStale = vi.fn();
    const mockProfileStale = vi.fn();

    const mockUserStoreState: {
      user: any;
      isCheckingSession: boolean;
      hasCheckedSession: boolean;
      updateUserStats: typeof mockUpdateUserStats;
      applyLocalReward: typeof mockApplyLocalReward;
    } = {
      user: { id: "user_alpha", fullName: "Minh Nguyễn", level: 20, totalXp: 1200, avatarEmoji: "🦉" },
      isCheckingSession: false,
      hasCheckedSession: true,
      updateUserStats: mockUpdateUserStats,
      applyLocalReward: mockApplyLocalReward,
    };

    const mockAuthState = {
      user: mockUserStoreState.user,
      awardXp: mockAwardXp,
    };

    return {
      mockPush,
      mockToastAdd,
      mockUserStoreState,
      mockAuthState,
      mockLeaderboardStale,
      mockProfileStale,
    };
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

vi.mock("next/link", () => ({
  default: ({ href, children, prefetch, ...rest }: any) => {
    void prefetch;
    const resolved = typeof href === "string" ? href : href?.pathname || "/";
    return (
      <a href={resolved} {...rest}>
        {children}
      </a>
    );
  },
}));

vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, initial, animate, exit, transition, whileTap, ...props }: any) => {
      void initial;
      void animate;
      void exit;
      void transition;
      void whileTap;
      return React.createElement("div", props, children);
    },
    section: ({ children, initial, animate, exit, transition, ...props }: any) => {
      void initial;
      void animate;
      void exit;
      void transition;
      return React.createElement("section", props, children);
    },
    button: ({ children, whileTap, whileHover, ...props }: any) => {
      void whileTap;
      void whileHover;
      return React.createElement("button", props, children);
    },
  },
  AnimatePresence: ({ children }: any) => React.createElement(React.Fragment, null, children),
  useReducedMotion: () => false,
}));

vi.mock("@/stores/notificationStore", () => ({
  useNotificationStore: Object.assign(
    () => ({ addToast: mockToastAdd }),
    { getState: () => ({ addToast: mockToastAdd }) }
  ),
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

import {
  useCommunityCatalogStore,
  COMMUNITY_FEED_SESSION_KEY,
  COMMUNITY_FRIENDS_SESSION_KEY,
  COMMUNITY_GROUPS_SESSION_KEY,
  COMMUNITY_CACHE_VERSION,
  COMMUNITY_STALE_TIME_MS,
  buildFeedSwrKey,
  buildFriendsSwrKey,
  buildGroupsSwrKey,
} from "@/stores/communityCatalogStore";
import {
  useLeaderboardCatalogStore,
  buildLeaderboardSwrKey,
  LEADERBOARD_CACHE_VERSION,
} from "@/stores/leaderboardCatalogStore";
import { useProfileCatalogStore } from "@/stores/profileCatalogStore";
import { useFeedData } from "@/features/community/hooks/useFeedData";
import { useFriendsData } from "@/features/community/hooks/useFriendsData";
import { useGroupsData } from "@/features/community/hooks/useGroupsData";
import { useSidebarData } from "@/features/community/hooks/useSidebarData";
import { CommunityFeedView } from "@/features/community/components/feed/CommunityFeedView";
import { CommunitySidebar } from "@/features/community/components/feed/CommunitySidebar";
import { CommunityFriendsView } from "@/features/community/components/friends/CommunityFriendsView";
import { CommunityGroupsView } from "@/features/community/components/groups/CommunityGroupsView";
import CommunityFeedLoading from "@/app/(dashboard)/community/loading";
import FriendsLoading from "@/app/(dashboard)/community/friends/loading";
import GroupsLoading from "@/app/(dashboard)/community/groups/loading";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";

const SAMPLE_POSTS = [
  {
    id: "post_1",
    author: "Cô Linh",
    meta: "5 phút trước · Mentor",
    content: "Hôm nay học cụm #ielts break the ice nhé!",
    vocabTags: ["#ielts"],
    likes: 4,
    commentsCount: 1,
    liked: true,
    comments: [
      {
        id: "cmt_1",
        author: "Nam",
        content: "Cụm này rất hay ạ!",
        timeAgo: "2 phút trước",
      },
    ],
  },
];

const SAMPLE_FRIENDS = [
  {
    id: "friend_1",
    fullName: "Lan Phạm",
    username: "lanp",
    level: 12,
    xp: 2400,
    avatarEmoji: "",
  },
];

const SAMPLE_REQUESTS = [
  {
    id: "req_1",
    sender: {
      id: "sender_1",
      fullName: "Hùng Trần",
      username: "hungt",
    },
  },
];

const SAMPLE_SUGGESTIONS = [
  {
    id: "sug_1",
    fullName: "Mai Lê",
    username: "mail",
    level: 8,
    title: "Học viên tích cực",
  },
];

const SAMPLE_GROUPS = [
  {
    id: "grp_1",
    name: "CLB Luyện Nghe TOEIC 750+",
    description: "Luyện nghe thực chiến mỗi tối",
    memberCount: 24,
    tag: "TOEIC",
    joined: false,
  },
];

describe("Community Feed, Friends & Groups — 7-Rule SWR, Framed Skeletons & 503 Recovery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    useCommunityCatalogStore.getState().invalidateCache("all");
    useLeaderboardCatalogStore.getState().invalidateCache("all");
    useLeaderboardCatalogStore.getState().resetSession();
    useProfileCatalogStore.getState().invalidateCache("all");

    mockUserStoreState.user = {
      id: "user_alpha",
      fullName: "Minh Nguyễn",
      level: 20,
      totalXp: 1200,
      avatarEmoji: "🦉",
    };
    mockUserStoreState.isCheckingSession = false;
    mockUserStoreState.hasCheckedSession = true;
    mockAuthState.user = mockUserStoreState.user;

    vi.spyOn(useLeaderboardCatalogStore.getState(), "markLeaderboardCachesStale").mockImplementation(
      mockLeaderboardStale
    );
    vi.spyOn(useProfileCatalogStore.getState(), "markProfileOverviewStale").mockImplementation(
      mockProfileStale
    );

    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("Rule 1: Instant 0ms Zustand restore across hooks & shared /api/groups between Sidebar and Groups", async () => {
    useCommunityCatalogStore.setState({
      hasClientHydrated: true,
      feedByScope: {
        [buildFeedSwrKey("user_alpha")]: {
          data: SAMPLE_POSTS,
          timestamp: Date.now(),
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      },
      friendsByUser: {
        [buildFriendsSwrKey("user_alpha")]: {
          data: {
            friends: SAMPLE_FRIENDS,
            pendingRequests: SAMPLE_REQUESTS,
            suggestions: SAMPLE_SUGGESTIONS,
          },
          timestamp: Date.now(),
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      },
      groupsByScope: {
        [buildGroupsSwrKey("user_alpha")]: {
          data: SAMPLE_GROUPS,
          timestamp: Date.now(),
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      },
    });
    useLeaderboardCatalogStore.setState({
      hasClientHydrated: true,
      leaderboardByKey: {
        [buildLeaderboardSwrKey({ userId: "user_alpha", period: "week", criterion: "xp" })]: {
          data: {
            leaders: [
              { id: "user_alpha", fullName: "Minh Nguyễn", xp: 1200, rank: 1 },
              { id: "u2", fullName: "An", xp: 900, rank: 2 },
            ],
            currentUser: null,
            period: "week",
            criterion: "xp",
            page: 1,
            limit: 50,
          },
          timestamp: Date.now(),
          userId: "user_alpha",
          version: LEADERBOARD_CACHE_VERSION,
        },
      },
    });

    const fetchMock = global.fetch as ReturnType<typeof vi.fn>;

    const feedHook = renderHook(() =>
      useFeedData(mockUserStoreState.user, "Minh Nguyễn", undefined, mockAuthState.awardXp, true)
    );
    expect(feedHook.result.current.loading).toBe(false);
    expect(feedHook.result.current.posts).toHaveLength(1);

    const friendsHook = renderHook(() => useFriendsData(mockUserStoreState.user));
    expect(friendsHook.result.current.loading).toBe(false);
    expect(friendsHook.result.current.friends).toHaveLength(1);
    expect(friendsHook.result.current.pendingRequests).toHaveLength(1);

    const groupsHook = renderHook(() => useGroupsData(mockUserStoreState.user));
    expect(groupsHook.result.current.loading).toBe(false);
    expect(groupsHook.result.current.groups).toHaveLength(1);

    const sidebarHook = renderHook(() => useSidebarData(mockUserStoreState.user));
    expect(sidebarHook.result.current.leadersLoading).toBe(false);
    expect(sidebarHook.result.current.groupsLoading).toBe(false);
    expect(sidebarHook.result.current.topLearners.length).toBeGreaterThan(0);
    expect(sidebarHook.result.current.studyGroups).toHaveLength(1);

    // Prefetch also skips fresh community endpoints
    prefetchRouteData("/community");
    prefetchRouteData("/community/friends");
    prefetchRouteData("/community/groups");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Rule 1b: Loading Sidebar populates Groups cache so switching to /community/groups requires zero extra /api/groups fetch", async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (url.startsWith("/api/leaderboard")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: [{ id: "u1", fullName: "Cô Linh", xp: 2000 }],
          }),
        };
      }
      if (url === "/api/groups") {
        return {
          ok: true,
          json: async () => ({ success: true, data: SAMPLE_GROUPS }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    });
    global.fetch = fetchMock;

    const sidebar = renderHook(() => useSidebarData(mockUserStoreState.user));
    await waitFor(() => {
      expect(sidebar.result.current.groupsLoading).toBe(false);
    });
    expect(sidebar.result.current.studyGroups).toHaveLength(1);

    const groupFetchCountBefore = fetchMock.mock.calls.filter((c) => c[0] === "/api/groups").length;
    expect(groupFetchCountBefore).toBe(1);

    const groups = renderHook(() => useGroupsData(mockUserStoreState.user));
    expect(groups.result.current.loading).toBe(false);
    expect(groups.result.current.groups).toHaveLength(1);

    const groupFetchCountAfter = fetchMock.mock.calls.filter((c) => c[0] === "/api/groups").length;
    expect(groupFetchCountAfter).toBe(1);
  });

  it("Rule 2: SSR-safe F5 sessionStorage hydration restores cached Feed, Friends & Groups without network fetch", async () => {
    const now = Date.now();
    window.sessionStorage.setItem(
      COMMUNITY_FEED_SESSION_KEY,
      JSON.stringify({
        [buildFeedSwrKey("user_alpha")]: {
          data: SAMPLE_POSTS,
          timestamp: now,
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      })
    );
    window.sessionStorage.setItem(
      COMMUNITY_FRIENDS_SESSION_KEY,
      JSON.stringify({
        [buildFriendsSwrKey("user_alpha")]: {
          data: {
            friends: SAMPLE_FRIENDS,
            pendingRequests: SAMPLE_REQUESTS,
            suggestions: SAMPLE_SUGGESTIONS,
          },
          timestamp: now,
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      })
    );
    window.sessionStorage.setItem(
      COMMUNITY_GROUPS_SESSION_KEY,
      JSON.stringify({
        [buildGroupsSwrKey("user_alpha")]: {
          data: SAMPLE_GROUPS,
          timestamp: now,
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      })
    );

    // Before mount, store remains empty (SSR safe)
    expect(useCommunityCatalogStore.getState().hasClientHydrated).toBe(false);
    expect(useCommunityCatalogStore.getState().feedByScope).toEqual({});

    const fetchMock = global.fetch as ReturnType<typeof vi.fn>;
    const feed = renderHook(() => useFeedData(mockUserStoreState.user, "Minh Nguyễn", undefined));
    const friends = renderHook(() => useFriendsData(mockUserStoreState.user));
    const groups = renderHook(() => useGroupsData(mockUserStoreState.user));

    await waitFor(() => {
      expect(feed.result.current.loading).toBe(false);
      expect(friends.result.current.loading).toBe(false);
      expect(groups.result.current.loading).toBe(false);
    });

    expect(feed.result.current.posts[0].id).toBe("post_1");
    expect(friends.result.current.friends[0].fullName).toBe("Lan Phạm");
    expect(friends.result.current.pendingRequests[0].sender.fullName).toBe("Hùng Trần");
    expect(groups.result.current.groups[0].name).toBe("CLB Luyện Nghe TOEIC 750+");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Rule 3: Expired 5m cache keeps stale data on screen, revalidates quietly, and keeps old data if background 503 fails", async () => {
    const expiredTs = Date.now() - (COMMUNITY_STALE_TIME_MS + 60_000);
    useCommunityCatalogStore.setState({
      hasClientHydrated: true,
      feedByScope: {
        [buildFeedSwrKey("user_alpha")]: {
          data: SAMPLE_POSTS,
          timestamp: expiredTs,
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      },
      groupsByScope: {
        [buildGroupsSwrKey("user_alpha")]: {
          data: SAMPLE_GROUPS,
          timestamp: expiredTs,
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      },
    });

    // Case A: Background feed refresh fails 503 -> stale posts remain rendered, loadError stays null
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url === "/api/posts") {
        return {
          ok: false,
          status: 503,
          json: async () => ({ error: "DB overloaded" }),
        };
      }
      if (url === "/api/groups") {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: [
              ...SAMPLE_GROUPS,
              {
                id: "grp_2",
                name: "Speaking Morning Club",
                memberCount: 15,
                tag: "Speaking",
                joined: true,
              },
            ],
          }),
        };
      }
      return { ok: false, status: 500, json: async () => ({}) };
    });

    const feed = renderHook(() => useFeedData(mockUserStoreState.user, "Minh Nguyễn", undefined));
    const groups = renderHook(() => useGroupsData(mockUserStoreState.user));

    // Must not flicker back to loading skeleton
    expect(feed.result.current.loading).toBe(false);
    expect(groups.result.current.loading).toBe(false);

    await waitFor(() => {
      expect(groups.result.current.groups).toHaveLength(2);
    });

    expect(feed.result.current.posts).toHaveLength(1);
    expect(feed.result.current.loadError).toBeNull();
  });

  it("Rule 3b: useSidebarData disables 30s aggressive interval polling when cache is fresh", async () => {
    vi.useFakeTimers();
    useCommunityCatalogStore.setState({
      hasClientHydrated: true,
      groupsByScope: {
        [buildGroupsSwrKey("user_alpha")]: {
          data: SAMPLE_GROUPS,
          timestamp: Date.now(),
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      },
    });
    useLeaderboardCatalogStore.setState({
      hasClientHydrated: true,
      leaderboardByKey: {
        [buildLeaderboardSwrKey({ userId: "user_alpha", period: "week", criterion: "xp" })]: {
          data: {
            leaders: [{ id: "u1", fullName: "Minh", xp: 1000, rank: 1 }],
            currentUser: null,
            period: "week",
            criterion: "xp",
            page: 1,
            limit: 50,
          },
          timestamp: Date.now(),
          userId: "user_alpha",
          version: LEADERBOARD_CACHE_VERSION,
        },
      },
    });

    const fetchMock = global.fetch as ReturnType<typeof vi.fn>;
    renderHook(() => useSidebarData(mockUserStoreState.user));

    await act(async () => {
      vi.advanceTimersByTime(90_000);
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Rule 4: Auth-pending holds skeleton without flashing guest login UI or fetching private/guest endpoints", () => {
    mockUserStoreState.user = null;
    mockUserStoreState.isCheckingSession = true;
    mockUserStoreState.hasCheckedSession = false;
    mockAuthState.user = null;

    const fetchMock = global.fetch as ReturnType<typeof vi.fn>;
    render(<CommunityFriendsView user={null} />);

    expect(screen.getAllByTestId("community-friends-skeleton-row").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Đăng nhập để kết nối bạn đồng hành/i)).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Rule 5: Logout / invalidateCache aborts in-flight requests and ignores late responses via epoch", async () => {
    let abortObserved = false;
    let resolveDelayedFetch: (val: any) => void = () => {};

    global.fetch = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
      init?.signal?.addEventListener("abort", () => {
        abortObserved = true;
      });
      return new Promise((resolve) => {
        resolveDelayedFetch = resolve;
      });
    });

    const pendingPromise = useCommunityCatalogStore
      .getState()
      .fetchFeedPosts({ userId: "user_alpha" })
      .catch((err) => err);

    useCommunityCatalogStore.getState().invalidateCache("all");
    expect(abortObserved).toBe(true);

    // Late resolution from user_alpha must not poison store
    resolveDelayedFetch({
      ok: true,
      json: async () => ({ success: true, data: SAMPLE_POSTS }),
    });

    const outcome = await pendingPromise;
    expect(outcome?.name).toBe("AbortError");
    expect(useCommunityCatalogStore.getState().getCachedFeedSnapshot("user_alpha")).toBeNull();
    expect(window.sessionStorage.getItem(COMMUNITY_FEED_SESSION_KEY)).toBeNull();
  });

  it("Rule 6: Mutations sync Feed & Groups cache + mark Leaderboard & Profile caches stale", async () => {
    useCommunityCatalogStore.setState({
      hasClientHydrated: true,
      feedByScope: {
        [buildFeedSwrKey("user_alpha")]: {
          data: SAMPLE_POSTS,
          timestamp: Date.now(),
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      },
      groupsByScope: {
        [buildGroupsSwrKey("user_alpha")]: {
          data: SAMPLE_GROUPS,
          timestamp: Date.now(),
          userId: "user_alpha",
          version: COMMUNITY_CACHE_VERSION,
        },
      },
    });

    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url === "/api/posts/post_1/like") {
        return {
          ok: true,
          json: async () => ({ success: true, data: { liked: false, likesCount: 3 } }),
        };
      }
      if (url === "/api/posts/post_1/comment") {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: { id: "cmt_server", author: "Minh Nguyễn", content: "Tuyệt vời" },
            xpAwarded: 5,
            profile: { totalXp: 1205, level: 20 },
          }),
        };
      }
      if (url === "/api/groups/grp_1/join") {
        return {
          ok: true,
          json: async () => ({ success: true, data: { joined: true, memberCount: 25 } }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    });

    const feed = renderHook(() => useFeedData(mockUserStoreState.user, "Minh Nguyễn", undefined));
    const groups = renderHook(() => useGroupsData(mockUserStoreState.user));

    await act(async () => {
      await feed.result.current.handleLikePost("post_1");
      feed.result.current.setCommentText({ post_1: "Tuyệt vời" });
    });

    await act(async () => {
      await feed.result.current.handleAddComment("post_1");
      await groups.result.current.handleJoinGroup("grp_1");
    });

    const feedCache = useCommunityCatalogStore.getState().getCachedFeedSnapshot("user_alpha");
    expect(feedCache?.data[0].likes).toBe(3);
    expect(feedCache?.data[0].liked).toBe(false);
    expect(feedCache?.data[0].commentsCount).toBe(2);

    const groupsCache = useCommunityCatalogStore.getState().getCachedGroupsSnapshot("user_alpha");
    expect(groupsCache?.data[0].joined).toBe(true);
    expect(groupsCache?.data[0].memberCount).toBe(25);

    expect(mockLeaderboardStale).toHaveBeenCalled();
    expect(mockProfileStale).toHaveBeenCalledWith("user_alpha");
  });

  it("Rule 7: Corrupt JSON, quota errors, and PII fields in sessionStorage fail safe without poisoning store", async () => {
    window.sessionStorage.setItem(COMMUNITY_FEED_SESSION_KEY, "{broken-json");
    window.sessionStorage.setItem(
      COMMUNITY_FRIENDS_SESSION_KEY,
      JSON.stringify({
        [buildFriendsSwrKey("guest_user")]: {
          data: { friends: SAMPLE_FRIENDS, pendingRequests: [], suggestions: [] },
          timestamp: Date.now(),
          userId: "guest_user",
          version: COMMUNITY_CACHE_VERSION,
        },
      })
    );

    const setItemSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          {
            ...SAMPLE_POSTS[0],
            email: "secret@example.com",
            passwordHash: "hash_secret",
          },
        ],
      }),
    });

    const feed = renderHook(() => useFeedData(mockUserStoreState.user, "Minh Nguyễn", undefined));

    await waitFor(() => {
      expect(feed.result.current.loading).toBe(false);
    });

    expect(feed.result.current.posts).toHaveLength(1);
    expect((feed.result.current.posts[0] as any).email).toBeUndefined();
    expect((feed.result.current.posts[0] as any).passwordHash).toBeUndefined();
    expect(useCommunityCatalogStore.getState().getCachedFriendsSnapshot("guest_user")).toBeNull();
    setItemSpy.mockRestore();
  });

  it("Framed Skeletons & Cold 503 Recovery: preserves frames/headings, applies top-down .skeleton-row stagger, and recovers on Retry", async () => {
    const feedRouteSkeleton = render(<CommunityFeedLoading />);
    expect(feedRouteSkeleton.getByText("Dẫn Đầu Tuần Này")).toBeInTheDocument();
    expect(feedRouteSkeleton.getByText("Nhóm Học Nổi Bật")).toBeInTheDocument();
    const feedRows = feedRouteSkeleton.getAllByTestId("community-feed-skeleton-row");
    expect(feedRows[0]).toHaveClass("skeleton-row");
    expect(feedRows[0].style.getPropertyValue("--d")).toBe("0ms");
    expect(feedRows[1].style.getPropertyValue("--d")).toBe("60ms");
    feedRouteSkeleton.unmount();

    const friendsRouteSkeleton = render(<FriendsLoading />);
    expect(friendsRouteSkeleton.getAllByTestId("community-friends-skeleton-row")[0]).toHaveClass(
      "skeleton-row"
    );
    friendsRouteSkeleton.unmount();

    const groupsRouteSkeleton = render(<GroupsLoading />);
    expect(groupsRouteSkeleton.getAllByTestId("community-groups-skeleton-row")[0]).toHaveClass(
      "skeleton-row"
    );
    groupsRouteSkeleton.unmount();

    // Cold 503 recovery in Feed & Groups & Friends views
    let feedCalls = 0;
    let groupCalls = 0;
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (url === "/api/posts") {
        feedCalls += 1;
        if (feedCalls === 1) {
          return { ok: false, status: 503, json: async () => ({ error: "Feed DB tạm gián đoạn" }) };
        }
        return { ok: true, json: async () => ({ success: true, data: SAMPLE_POSTS }) };
      }
      if (url === "/api/groups") {
        groupCalls += 1;
        if (groupCalls === 1) {
          return { ok: false, status: 503, json: async () => ({ error: "Groups DB tạm gián đoạn" }) };
        }
        return { ok: true, json: async () => ({ success: true, data: SAMPLE_GROUPS }) };
      }
      if (url.startsWith("/api/friends")) {
        return { ok: false, status: 503, json: async () => ({ error: "Friends DB tạm gián đoạn" }) };
      }
      if (url.startsWith("/api/leaderboard")) {
        return { ok: true, json: async () => ({ success: true, data: [] }) };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    });

    const groupsUi = render(<CommunityGroupsView user={mockUserStoreState.user} />);
    await waitFor(() => {
      expect(groupsUi.getByTestId("community-groups-error")).toBeInTheDocument();
    });
    expect(groupsUi.getByText(/Groups DB tạm gián đoạn/i)).toBeInTheDocument();
    fireEvent.click(groupsUi.getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      expect(groupsUi.getByText("CLB Luyện Nghe TOEIC 750+")).toBeInTheDocument();
    });
    groupsUi.unmount();

    const friendsUi = render(<CommunityFriendsView user={mockUserStoreState.user} />);
    await waitFor(() => {
      expect(friendsUi.getByTestId("community-friends-error")).toBeInTheDocument();
    });
    friendsUi.unmount();

    // Feed cold 503 + Retry via live CommunityFeedView + useFeedData wrapper
    function FeedHarness() {
      const state = useFeedData(mockUserStoreState.user, "Minh Nguyễn", undefined);
      return (
        <CommunityFeedView
          posts={state.posts}
          loading={state.loading}
          loadError={state.loadError}
          onRetryFeed={() => void state.refetch({ forceRefresh: true })}
          user={mockUserStoreState.user}
          currentUserName="Minh Nguyễn"
          postText={state.postText}
          setPostText={state.setPostText}
          commentText={state.commentText}
          setCommentText={state.setCommentText}
          activeCommentId={state.activeCommentId}
          setActiveCommentId={state.setActiveCommentId}
          getVisibleCount={state.getVisibleCount}
          handleShowMoreComments={state.handleShowMoreComments}
          handleCreatePost={state.handleCreatePost}
          handleLikePost={state.handleLikePost}
          handleAddComment={state.handleAddComment}
        />
      );
    }

    const feedUi = render(<FeedHarness />);
    await waitFor(() => {
      expect(feedUi.getByTestId("community-feed-error")).toBeInTheDocument();
    });
    fireEvent.click(feedUi.getAllByRole("button", { name: /Thử lại/i })[0]);
    await waitFor(() => {
      expect(feedUi.getByText(/Hôm nay học cụm #ielts/i)).toBeInTheDocument();
    });
    feedUi.unmount();

    // Top-down Sidebar check
    const sidebarUi = render(<CommunitySidebar user={mockUserStoreState.user} />);
    expect(sidebarUi.getByText("Dẫn Đầu Tuần Này")).toBeInTheDocument();
    expect(sidebarUi.getByText("Nhóm Học Nổi Bật")).toBeInTheDocument();
    await waitFor(() => {
      expect(sidebarUi.getByText("CLB Luyện Nghe TOEIC 750+")).toBeInTheDocument();
    });
    sidebarUi.unmount();
  });
});
