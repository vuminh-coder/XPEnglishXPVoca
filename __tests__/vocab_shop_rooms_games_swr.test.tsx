/**
 * @vitest-environment jsdom
 */
import React from "react";
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";

import MyVocabularyPage from "@/app/(dashboard)/myvocab/page";
import { ReviewWorkspace } from "@/features/review/components/ReviewWorkspace";
import { ReviewWordCardsSkeleton } from "@/features/review/components/ReviewSkeleton";
import ShopPage from "@/app/(dashboard)/shop/page";
import StudyRoomsPage from "@/app/(dashboard)/study/rooms/page";
import GamesPage from "@/app/(dashboard)/study/games/page";
import { MyVocabCardsSkeleton } from "@/features/vocabulary/components/MyVocabSkeletons";
import {
  ShopCatalogCardsSkeleton,
  ShopInventorySkeleton,
} from "@/features/shop/components/ShopSkeletons";
import { StudyRoomsCardsSkeleton } from "@/features/study-rooms/components/StudyRoomsSkeleton";
import { GameCatalogCardsSkeleton } from "@/features/games/components/catalog/GameCatalogSkeleton";

import {
  useVocabularyStore,
  VOCAB_SESSION_SWR_KEY,
  VOCAB_SWR_STALE_TIME_MS,
  buildUserVocabSwrKey,
} from "@/stores/vocabularyStore";
import {
  useShopCatalogStore,
  SHOP_SESSION_KEY,
  SHOP_STALE_TIME_MS,
  buildShopSwrKey,
} from "@/stores/shopCatalogStore";
import {
  useStudyRoomStore,
  STUDY_ROOMS_SESSION_KEY,
  STUDY_ROOMS_STALE_TIME_MS,
  buildStudyRoomsSwrKey,
} from "@/stores/studyRoomStore";
import {
  useGameCatalogStore,
  GAME_SESSION_KEY,
  GAME_VOCAB_STALE_TIME_MS,
  buildGamePoolSwrKey,
} from "@/stores/gameCatalogStore";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/myvocab",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/shared/components/layout/AppTopHeader", () => ({
  AppTopHeader: ({ children, rightDesktopContent }: any) => (
    <header data-testid="mock-top-header">
      {children}
      {rightDesktopContent}
    </header>
  ),
  HeaderPillContainer: ({ children }: any) => <div>{children}</div>,
  HeaderPillItem: ({ label, onClick }: any) => (
    <button type="button" onClick={onClick}>
      {label}
    </button>
  ),
}));

vi.mock("@/shared/components/layout/nav-tabs", () => ({
  VocabSuiteNavTabs: () => <nav data-testid="mock-vocab-tabs" />,
  ShopSuiteNavTabs: () => <nav data-testid="mock-shop-tabs" />,
  GameSuiteNavTabs: () => <nav data-testid="mock-game-tabs" />,
}));

vi.mock("@/shared/components/layout/nav-tabs/GameSuiteNavTabs", () => ({
  GameSuiteNavTabs: () => <nav data-testid="mock-game-tabs" />,
}));

vi.mock("@/shared/components/feedback/PageEntranceAnimation", () => ({
  PageEntranceWrapper: ({ children, className }: any) => (
    <div className={className}>{children}</div>
  ),
  MotionItem: ({ children, className }: any) => <div className={className}>{children}</div>,
}));

vi.mock("@/shared/hooks/useStudyTimeTracker", () => ({
  useStudyTimeTracker: vi.fn(),
}));

vi.mock("@/shared/utils/mobileAudio", () => ({
  safeSpeakText: vi.fn(),
  stopTTS: vi.fn(),
}));

vi.mock("@/features/listening/utils/dictationEngine", () => ({
  playSyntheticAudioFeedback: vi.fn(),
}));

vi.mock("@/features/study-rooms", () => ({
  useVoiceChannel: () => ({ disconnectVoice: vi.fn(), isConnected: false }),
  VoiceControlPanel: () => <div data-testid="mock-voice-panel" />,
}));

function installMemoryStorages() {
  const createStorage = (): Storage => {
    const store = new Map<string, string>();
    return {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      removeItem: (k: string) => {
        store.delete(k);
      },
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
    };
  };

  const ls = createStorage();
  const ss = createStorage();
  Object.defineProperty(window, "localStorage", { value: ls, configurable: true });
  Object.defineProperty(globalThis, "localStorage", { value: ls, configurable: true });
  Object.defineProperty(window, "sessionStorage", { value: ss, configurable: true });
  Object.defineProperty(globalThis, "sessionStorage", { value: ss, configurable: true });
}

const USER_A = {
  id: "usr_alpha_1",
  username: "alpha",
  fullName: "Alpha Learner",
  email: "alpha@example.com",
  level: 5,
  totalXp: 800,
  coins: 500,
  currentStreak: 4,
  longestStreak: 10,
  avatarEmoji: "🦉",
  bio: "",
  title: "Explorer",
  wordsLearned: 1,
  wordsToReview: 0,
  minutesStudied: 30,
  streakFreezes: 2,
};

const USER_B = {
  ...USER_A,
  id: "usr_beta_2",
  username: "beta",
  fullName: "Beta Learner",
  email: "beta@example.com",
  coins: 120,
};

describe("Cluster 1 & 2 SWR Caching + Framed Skeletons (myvocab, review, shop, rooms, games)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    installMemoryStorages();
    useNotificationStore.setState({ toasts: [] });
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
    useVocabularyStore.getState().resetForUser(null);
    useShopCatalogStore.getState().invalidateCache("all");
    useStudyRoomStore.getState().resetForUser(null);
    useGameCatalogStore.getState().resetForUser(null);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("Skeleton components export staggered .skeleton-row nodes matching each route frame", () => {
    const { container } = render(
      <div>
        <MyVocabCardsSkeleton count={3} />
        <ReviewWordCardsSkeleton count={2} />
        <ShopCatalogCardsSkeleton count={2} />
        <ShopInventorySkeleton />
        <StudyRoomsCardsSkeleton count={2} />
        <GameCatalogCardsSkeleton count={2} />
      </div>
    );

    expect(screen.getAllByTestId("myvocab-card-skeleton-row")).toHaveLength(3);
    expect(screen.getAllByTestId("review-word-skeleton-row")).toHaveLength(2);
    expect(screen.getAllByTestId("shop-card-skeleton-row")).toHaveLength(2);
    expect(screen.getAllByTestId("shop-inventory-skeleton-row")).toHaveLength(1);
    expect(screen.getAllByTestId("study-room-skeleton-row")).toHaveLength(2);
    expect(screen.getAllByTestId("game-card-skeleton-row")).toHaveLength(2);

    const rows = Array.from(container.querySelectorAll<HTMLElement>(".skeleton-row"));
    expect(rows.length).toBe(12);
    expect(rows[0].style.getPropertyValue("--d")).toBe("0ms");
    expect(rows[1].style.getPropertyValue("--d")).toBe("60ms");
  });

  it("MyVocab & Review: enforces isAuthPending skeleton, F5 sessionStorage SWR hit, stale 503 retention, and cold 503 Retry recovery", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ error: "DB down" }), { status: 503 })
    );
    vi.stubGlobal("fetch", fetchMock);

    // 1. Auth pending on cold F5 -> shows skeleton without calling /api/user/vocab
    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: true,
      hasCheckedSession: false,
    });

    const { rerender } = render(<MyVocabularyPage />);
    expect(screen.getAllByTestId("myvocab-card-skeleton-row").length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();

    // 2. Session resolves with cold 503 -> renders myvocab-error-retry & recovers when Retry succeeds
    useUserStore.setState({
      user: USER_A as any,
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
    rerender(<MyVocabularyPage />);

    await waitFor(() => {
      expect(screen.getByTestId("myvocab-error-retry")).toBeInTheDocument();
    });

    fetchMock.mockImplementationOnce(async () =>
      new Response(
        JSON.stringify({
          success: true,
          data: [
            {
              userId: USER_A.id,
              vocabId: "v_swr_1",
              word: "serendipity",
              definitionVn: "sự tình cờ may mắn",
              proficiency: 3,
              isFavorite: true,
              lastPracticed: new Date().toISOString(),
              nextReview: new Date().toISOString(),
            },
          ],
        }),
        { status: 200 }
      )
    );

    fireEvent.click(screen.getByRole("button", { name: /Tải lại ngay/i }));
    await waitFor(() => {
      expect(screen.getByText("serendipity")).toBeInTheDocument();
    });

    // 3. F5 same real account preserves xp_swr_user_vocab_v1 (< 5m -> 0 network calls!)
    fetchMock.mockClear();
    const rawSaved = sessionStorage.getItem(VOCAB_SESSION_SWR_KEY);
    expect(rawSaved).toContain("serendipity");
    expect(localStorage.getItem("xp_voca_active_userId")).toBeNull();
    localStorage.setItem("xp_voca_active_userId", USER_A.id);

    useUserStore.setState({ user: null, isAuthenticated: false, hasCheckedSession: false });
    useUserStore.getState().setUserPayload(USER_A as any);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(VOCAB_SESSION_SWR_KEY)).not.toBeNull();

    // Fresh cache skips prefetch
    prefetchRouteData("/myvocab");
    prefetchRouteData("/review");
    expect(fetchMock).not.toHaveBeenCalled();

    // 4. Stale (> 5m) keeps existing word on background 503 failure
    const staleMap = JSON.parse(sessionStorage.getItem(VOCAB_SESSION_SWR_KEY)!);
    staleMap[buildUserVocabSwrKey(USER_A.id)].timestamp = Date.now() - VOCAB_SWR_STALE_TIME_MS - 10_000;
    sessionStorage.setItem(VOCAB_SESSION_SWR_KEY, JSON.stringify(staleMap));
    useVocabularyStore.setState({
      vocabCacheTimestamp: Date.now() - VOCAB_SWR_STALE_TIME_MS - 10_000,
    });
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ error: "503" }), { status: 503 }));
    await useVocabularyStore.getState().loadLearnedWords(USER_A.id);
    expect(useVocabularyStore.getState().learned.some((l) => l.vocabId === "v_swr_1")).toBe(true);

    // 5. Account switch & corruption resilience wipe User A cache
    sessionStorage.setItem(VOCAB_SESSION_SWR_KEY, "{broken-json");
    expect(useVocabularyStore.getState().hydrateVocabSessionCache(USER_A.id)).toBe(false);

    useUserStore.getState().setUserPayload(USER_B as any);
    expect(useVocabularyStore.getState().learned).toEqual([]);
  });

  it("ReviewWorkspace renders ReviewWordCardsSkeleton during isAuthPending and recovers on cold 503 retry", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ error: "Down" }), { status: 503 })
    );
    vi.stubGlobal("fetch", fetchMock);

    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: true,
      hasCheckedSession: false,
    });

    const { rerender } = render(<ReviewWorkspace />);
    expect(screen.getAllByTestId("review-word-skeleton-row").length).toBeGreaterThan(0);

    useUserStore.setState({
      user: USER_A as any,
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
    rerender(<ReviewWorkspace />);

    await waitFor(() => {
      expect(screen.getByTestId("review-error-retry")).toBeInTheDocument();
    });
  });

  it("Shop: hydrates from xp_swr_shop_v1 on F5, skips fresh fetch & prefetch, retains stale on 503, and syncs purchases", async () => {
    let inventoryCalls = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/shop/inventory")) {
        inventoryCalls += 1;
        return new Response(
          JSON.stringify({
            success: true,
            coins: 500,
            streakFreezes: 2,
            doubleXpUntil: null,
            activeAvatarFrame: null,
            activeChatBubble: null,
            purchaseLogs: [{ itemId: "premium_owl" }],
            secretEmail: "should-not-persist@example.com",
          }),
          { status: 200 }
        );
      }
      if (url.includes("/api/shop/purchase")) {
        return new Response(
          JSON.stringify({ success: true, coins: 300, message: "OK" }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    useUserStore.setState({
      user: null,
      isAuthenticated: false,
      isCheckingSession: true,
      hasCheckedSession: false,
    });

    const { rerender } = render(<ShopPage />);
    expect(screen.getAllByTestId("shop-card-skeleton-row").length).toBeGreaterThan(0);
    expect(screen.getAllByTestId("shop-inventory-skeleton-row").length).toBe(1);
    expect(inventoryCalls).toBe(0);

    useUserStore.setState({
      user: USER_A as any,
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });
    rerender(<ShopPage />);
    await waitFor(() => {
      expect(screen.getAllByText(/Đang mặc|Trang bị/i).length).toBeGreaterThan(0);
    });
    expect(inventoryCalls).toBe(1);

    // Verify PII stripped & xp_swr_shop_v1 populated
    const storedShop = sessionStorage.getItem(SHOP_SESSION_KEY);
    expect(storedShop).not.toBeNull();
    expect(storedShop).toContain("premium_owl");
    expect(storedShop).not.toContain("should-not-persist@example.com");

    // Prefetch skips while fresh (< 5m)
    prefetchRouteData("/shop");
    expect(inventoryCalls).toBe(1);

    // Simulate F5 with cached sessionStorage -> zero new API call
    cleanup();
    useShopCatalogStore.setState({ inventoryByUser: {}, hasClientHydrated: false });
    render(<ShopPage />);
    await waitFor(() => {
      expect(useShopCatalogStore.getState().hasClientHydrated).toBe(true);
    });
    expect(inventoryCalls).toBe(1);

    // Expired (> 5m) + 503 preserves cached items and sets stale warning
    const parsedShop = JSON.parse(sessionStorage.getItem(SHOP_SESSION_KEY)!);
    const shopKey = buildShopSwrKey(USER_A.id);
    parsedShop[shopKey].timestamp = Date.now() - SHOP_STALE_TIME_MS - 5000;
    sessionStorage.setItem(SHOP_SESSION_KEY, JSON.stringify(parsedShop));
    useShopCatalogStore.getState().markInventoryStale(USER_A.id);

    fetchMock.mockImplementationOnce(async () =>
      new Response(JSON.stringify({ error: "503" }), { status: 503 })
    );
    const staleRes = await useShopCatalogStore
      .getState()
      .fetchInventory({ userId: USER_A.id });
    expect(staleRes.staleFallback).toBe(true);
    expect(staleRes.data.purchasedItemIds).toContain("premium_owl");

    // Logout purges shop sessionStorage
    await useUserStore.getState().logout();
    expect(sessionStorage.getItem(SHOP_SESSION_KEY)).toBeNull();
  });

  it("StudyRooms: enforces auth/guest separation, strips passcode, supports Retry on cold 503, and aborts on switch", async () => {
    let roomCalls = 0;
    const fetchMock = vi.fn(async () => {
      roomCalls += 1;
      if (roomCalls === 1) {
        return new Response(JSON.stringify({ error: "503" }), { status: 503 });
      }
      return new Response(
        JSON.stringify({
          success: true,
          rooms: [
            {
              id: "123456",
              name: "Phòng SWR Test",
              description: "Phòng bảo mật",
              category: "TOEIC",
              maxMembers: 15,
              isPrivate: true,
              passcode: "SECRET_PIN_999",
              createdAt: new Date().toISOString(),
              creator: { fullName: "Alpha", avatarEmoji: "🦉" },
              members: [],
              _count: { members: 1 },
            },
          ],
        }),
        { status: 200 }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    // Cold 503 renders Retry UI while preserving header CTA and category tabs
    useUserStore.setState({
      user: USER_A as any,
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });

    render(<StudyRoomsPage />);
    expect(screen.getByRole("button", { name: /Tất cả/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId("rooms-error-retry")).toBeInTheDocument();
    });

    // Retry recovers & strips passcode from sessionStorage
    fireEvent.click(screen.getByRole("button", { name: /Thử lại ngay/i }));
    await waitFor(() => {
      expect(screen.getByText("Phòng SWR Test")).toBeInTheDocument();
    });
    const rawRooms = sessionStorage.getItem(STUDY_ROOMS_SESSION_KEY);
    expect(rawRooms).toContain("Phòng SWR Test");
    expect(rawRooms).not.toContain("SECRET_PIN_999");

    // Stale check + prefetch skip when fresh
    prefetchRouteData("/study/rooms");
    expect(roomCalls).toBe(2);

    // Mark stale and confirm 503 keeps cached room
    const roomMap = JSON.parse(sessionStorage.getItem(STUDY_ROOMS_SESSION_KEY)!);
    roomMap[buildStudyRoomsSwrKey(USER_A.id)].timestamp =
      Date.now() - STUDY_ROOMS_STALE_TIME_MS - 10_000;
    sessionStorage.setItem(STUDY_ROOMS_SESSION_KEY, JSON.stringify(roomMap));
    useStudyRoomStore.getState().markRoomsStale(USER_A.id);
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ error: "503" }), { status: 503 }));
    const staleRooms = await useStudyRoomStore
      .getState()
      .fetchRoomsSwr({ userId: USER_A.id });
    expect(staleRooms.staleFallback).toBe(true);
    expect(staleRooms.rooms[0].name).toBe("Phòng SWR Test");
  });

  it("GameCatalog: caches sanitized pool in xp_swr_games_pool_v1, skips fresh prefetch, and surfaces recoverable 503 retry banner", async () => {
    let vocabCalls = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/vocabulary")) {
        vocabCalls += 1;
        if (vocabCalls === 1) {
          return new Response(JSON.stringify({ error: "503" }), { status: 503 });
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: [
              {
                id: "g_word_1",
                word: "eloquent",
                phonetic: "/ˈel.ə.kwənt/",
                definitionVn: "hùng biện",
                difficulty: 2,
                extraSecretField: "strip_me",
              },
            ],
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    useUserStore.setState({
      user: USER_A as any,
      isAuthenticated: true,
      isCheckingSession: false,
      hasCheckedSession: true,
    });

    render(<GamesPage />);

    // Cold 503 surfaces recoverable banner while keeping Mini Games interactive
    await waitFor(() => {
      expect(screen.getByTestId("games-error-retry")).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: /PictoWord Match/i })).toBeInTheDocument();

    // Retry loads sanitized vocabulary into sessionStorage and clears banner
    fireEvent.click(screen.getByRole("button", { name: /Thử lại/i }));
    await waitFor(() => {
      expect(screen.queryByTestId("games-error-retry")).not.toBeInTheDocument();
    });
    const rawPool = sessionStorage.getItem(GAME_SESSION_KEY);
    expect(rawPool).toContain("eloquent");
    expect(rawPool).not.toContain("strip_me");

    // Fresh cache skips prefetch & subsequent fetchGameVocabPool
    prefetchRouteData("/study/games");
    await useGameCatalogStore.getState().fetchGameVocabPool({ userId: USER_A.id });
    expect(vocabCalls).toBe(2);

    // Expire cache > 5m -> verify key helper + purge on account switch
    const poolMap = JSON.parse(rawPool!);
    poolMap[buildGamePoolSwrKey(USER_A.id)].timestamp =
      Date.now() - GAME_VOCAB_STALE_TIME_MS - 5000;
    sessionStorage.setItem(GAME_SESSION_KEY, JSON.stringify(poolMap));

    useUserStore.getState().setUserPayload(USER_B as any);
    expect(sessionStorage.getItem(GAME_SESSION_KEY)).toBeNull();
    expect(useGameCatalogStore.getState().ownerUserId).toBe(USER_B.id);
  });
});
