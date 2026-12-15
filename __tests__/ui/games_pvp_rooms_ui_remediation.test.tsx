// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const testMocks = vi.hoisted(() => {
  const store = new Map<string, string>();
  const storageMock: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", {
    writable: true,
    configurable: true,
    value: storageMock,
  });
  Object.defineProperty(globalThis, "localStorage", {
    writable: true,
    configurable: true,
    value: storageMock,
  });
  return {
    storageMock,
    recordGameSession: vi.fn(),
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => "/study/rooms",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: any) => {
    const cleanProps = { ...rest };
    delete cleanProps.prefetch;
    return (
      <a href={typeof href === "string" ? href : "/"} {...cleanProps}>
        {children}
      </a>
    );
  },
}));

vi.mock("@/features/games/utils/recordGameSession", () => ({
  recordGameSession: testMocks.recordGameSession,
}));

vi.mock("@/features/games/utils/themeSentenceSynthesizer", () => ({
  synthesizeThemeSentences: () => [
    {
      vocabId: "v_sb_1",
      word: "hello",
      sentence: "Hello",
      translationVn: "Xin chào",
      distractors: [],
    },
  ],
  fisherYatesShuffle: <T,>(arr: T[]) => arr,
}));

vi.mock("@/features/study-rooms/hooks/useVoiceChannel", () => ({
  useVoiceChannel: () => ({
    isVoiceConnected: false,
    isMicMuted: false,
    isSpeaking: false,
    isConnecting: false,
    voiceError: null,
    peers: [],
    connectVoice: vi.fn(),
    disconnectVoice: vi.fn(),
    toggleMic: vi.fn(),
  }),
}));

vi.mock("@/features/games/utils/gameAudio", () => ({
  gameAudio: {
    playTap: vi.fn(),
    playFlipSound: vi.fn(),
    playCorrectDing: vi.fn(),
    playComboStreak: vi.fn(),
    playWrongBuzzer: vi.fn(),
    playTimerUrgent: vi.fn(),
    playVictoryFanfare: vi.fn(),
    toggleMute: vi.fn(() => false),
    setMuted: vi.fn(),
    isMuted: () => false,
  },
}));

vi.mock("@/features/games/utils/gameFx", () => ({
  triggerHaptic: vi.fn(),
  fireConfetti: vi.fn(),
}));

import { WordLinkGame } from "@/features/games/components/wordlink/WordLinkGame";
import { SentenceBuilderGame } from "@/features/games/components/sentence/SentenceBuilderGame";
import StudyRoomsPage from "@/app/(dashboard)/study/rooms/page";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { useUserStore, DEFAULT_LEARNER_USER } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useGameCatalogStore } from "@/stores/gameCatalogStore";
import { useStudyRoomStore } from "@/stores/studyRoomStore";
import {
  getAllBestRecords,
  updateBestRecord,
} from "@/features/games/utils/gameRecords";

describe("Games, PvP & Study Rooms UI, Isolation & Accessibility Remediation", () => {
  beforeEach(() => {
    testMocks.storageMock.clear();
    testMocks.recordGameSession.mockReset();
    useNotificationStore.setState({ toasts: [] });
    useUserStore.setState({
      user: DEFAULT_LEARNER_USER,
      isAuthenticated: false,
      hasCheckedSession: true,
    });
    useGameCatalogStore.getState().resetForUser(null);
    useStudyRoomStore.getState().resetForUser(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    cleanup();
  });

  it("GPR-02: WordLinkGame shows zero phantom XP/Coins and a warning toast when server sync fails", async () => {
    testMocks.recordGameSession.mockResolvedValueOnce({
      success: false,
      xpGained: 0,
      coinsGained: 0,
      error: "Database temporarily unavailable",
    });

    const pool = [
      { id: "w1", word: "apple", definitionVn: "Táo", phonetic: "/ˈæp.əl/" },
      { id: "w2", word: "book", definitionVn: "Sách", phonetic: "/bʊk/" },
      { id: "w3", word: "cat", definitionVn: "Mèo", phonetic: "/kæt/" },
      { id: "w4", word: "dog", definitionVn: "Chó", phonetic: "/dɒɡ/" },
    ];

    render(<WordLinkGame pool={pool} onBack={vi.fn()} />);

    const pairs = [
      ["apple", "Táo"],
      ["book", "Sách"],
      ["cat", "Mèo"],
      ["dog", "Chó"],
    ];

    for (const [en, vn] of pairs) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(en, "i") }));
      fireEvent.click(screen.getByRole("button", { name: new RegExp(vn, "i") }));
    }

    await waitFor(
      () => {
        expect(testMocks.recordGameSession).toHaveBeenCalledTimes(1);
        expect(screen.getByText("+0")).toBeInTheDocument();
        expect(screen.queryByText(/^\+[1-9]/)).not.toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const toasts = useNotificationStore.getState().toasts;
    expect(toasts.some((t) => t.type === "warning")).toBe(true);
  });

  it("GPR-02: SentenceBuilderGame shows zero phantom XP/Coins when server sync fails", async () => {
    testMocks.recordGameSession.mockResolvedValueOnce({
      success: false,
      xpGained: 0,
      coinsGained: 0,
      error: "Server error",
    });

    const pool = [
      { id: "w1", word: "hello", definitionVn: "Xin chào", phonetic: "/həˈləʊ/" },
    ];

    render(<SentenceBuilderGame pool={pool} onBack={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Hello" }));
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra" }));
    fireEvent.click(screen.getByRole("button", { name: /Xem kết quả/i }));

    await waitFor(
      () => {
        expect(testMocks.recordGameSession).toHaveBeenCalledTimes(1);
        expect(screen.getByText("+0")).toBeInTheDocument();
        expect(screen.queryByText(/^\+[1-9]/)).not.toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const toasts = useNotificationStore.getState().toasts;
    expect(toasts.some((t) => t.type === "warning")).toBe(true);
  });

  it("GPR-04: isolates GameCatalog, GameRecords and StudyRoom stores when switching accounts or logging out", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ success: true, data: [], learned: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );
    useUserStore.setState({
      user: { ...DEFAULT_LEARNER_USER, id: "user_A", name: "Alice" } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    useGameCatalogStore.setState({
      ownerUserId: "user_A",
      basePool: [{ id: "g1_private_sentinel", word: "zenith" }],
      poolTimestamp: Date.now(),
      isLoadingPool: false,
    });
    updateBestRecord("wordlink", 950, 98);
    useStudyRoomStore.setState({
      roomMessages: {
        r1: [
          {
            id: "m_a",
            content: "Private Alice message",
            isAi: false,
            isSystem: false,
            createdAt: new Date().toISOString(),
            user: {
              id: "user_A",
              fullName: "Alice",
              username: "alice",
              avatarEmoji: "🦊",
            },
          },
        ],
      },
    });

    expect(getAllBestRecords().wordlink.bestScore).toBe(950);

    // Switch account from user_A -> user_B
    useUserStore.getState().setUserPayload({
      ...DEFAULT_LEARNER_USER,
      id: "user_B",
      fullName: "Bob",
      username: "bob",
      email: "bob@example.com",
      level: 1,
      totalXp: 0,
      coins: 0,
      currentStreak: 0,
      longestStreak: 0,
      minutesStudied: 0,
      role: "USER",
    });

    expect(useGameCatalogStore.getState().ownerUserId).toBe("user_B");
    expect(useGameCatalogStore.getState().poolTimestamp).toBe(0);
    expect(
      useGameCatalogStore
        .getState()
        .basePool.some((item: any) => item.id === "g1_private_sentinel")
    ).toBe(false);
    expect(getAllBestRecords().wordlink).toBeUndefined();
    expect(useStudyRoomStore.getState().roomMessages).toEqual({});

    // Logout clears user_B storage too
    updateBestRecord("memory", 400, 90);
    await useUserStore.getState().logout();
    expect(getAllBestRecords().memory).toBeUndefined();
    expect(useStudyRoomStore.getState().activeRoom).toBeNull();
  });

  it("GPR-05: prefetches Games/PvP/Rooms routes and enforces Rooms Lobby H1, Dialog A11y & failed chat restore", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.startsWith("/api/study-rooms") && (!init?.method || init.method === "GET")) {
        return new Response(
          JSON.stringify({
            success: true,
            rooms: [
              {
                id: "room_test_1",
                name: "Phòng IELTS Demo",
                description: "Cùng luyện từ vựng",
                category: "IELTS",
                creatorId: "user_auth_1",
                creatorName: "Minh",
                creatorAvatar: "🦊",
                memberCount: 1,
                maxMembers: 10,
                isPrivate: false,
                accentColor: "blue",
                createdAt: new Date().toISOString(),
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.includes("/members") && init?.method === "POST") {
        return new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/messages") && init?.method === "POST") {
        return new Response(JSON.stringify({ success: false, error: "Server busy" }), {
          status: 503,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ success: true, messages: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    // Prefetch check for authenticated session
    useUserStore.setState({
      user: { ...DEFAULT_LEARNER_USER, id: "user_auth_1", name: "Minh" } as any,
      isAuthenticated: true,
      hasCheckedSession: true,
    });
    prefetchRouteData("/study/games");
    prefetchRouteData("/study/pvp");
    prefetchRouteData("/study/rooms");

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("/api/vocabulary"))).toBe(true);
      expect(urls.some((u) => u.includes("/api/pvp/match-submit"))).toBe(true);
      expect(urls.some((u) => u.includes("/api/study-rooms"))).toBe(true);
    });

    // Render RoomsPage -> Lobby H1 & Create Room Dialog A11y (Escape closes)
    render(<StudyRoomsPage />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Tạo Phòng Mới/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Join public room -> inspect chat input mobile sizing -> send message fails -> draft restored + error toast
    await waitFor(() => {
      expect(screen.getByText("Phòng IELTS Demo")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Tham gia/i }));

    const chatInput = await screen.findByPlaceholderText(
      /Gõ tin nhắn hoặc hỏi @AI/i
    );
    expect(chatInput.className).toContain("text-base sm:text-sm");

    fireEvent.change(chatInput, { target: { value: "Tin nhắn cần giữ lại" } });
    fireEvent.submit(chatInput.closest("form")!);

    await waitFor(() => {
      expect((chatInput as HTMLInputElement).value).toBe("Tin nhắn cần giữ lại");
      expect(
        useNotificationStore.getState().toasts.some((t) => t.type === "error")
      ).toBe(true);
    });
  });
});
