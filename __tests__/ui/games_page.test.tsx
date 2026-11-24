// @vitest-environment jsdom
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/study/games",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({ children, href, prefetch, ...props }: any) => {
    void prefetch;
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
}));

vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    span: ({ children, ...rest }: any) => <span {...rest}>{children}</span>,
    button: ({ children, whileTap, whileHover, ...rest }: any) => {
      void whileTap;
      void whileHover;
      return <button {...rest}>{children}</button>;
    },
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

vi.mock("@/shared/components/layout/AppTopHeader", () => ({
  AppTopHeader: ({
    children,
    rightDesktopContent,
  }: {
    children?: React.ReactNode;
    rightDesktopContent?: React.ReactNode;
  }) => (
    <header>
      <div>{children}</div>
      <div>{rightDesktopContent}</div>
    </header>
  ),
}));

import GamesPage from "@/app/(dashboard)/study/games/page";
import { recordGameSession } from "@/features/games/utils/recordGameSession";
import { useGameCatalogStore } from "@/stores/gameCatalogStore";
import { useUserStore } from "@/stores/userStore";

describe("/study/games Unboxed Editorial Catalog, Workspace & Reward Sync", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();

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
    Object.defineProperty(window, "localStorage", { writable: true, value: storageMock });
    Object.defineProperty(globalThis, "localStorage", { writable: true, value: storageMock });

    localStorage.setItem(
      "xp_games_best_records",
      JSON.stringify({
        scramble: { bestScore: 240, maxStreak: 5 },
      })
    );

    useGameCatalogStore.setState({
      session: {
        activeGame: null,
        selectedDeck: "all",
        selectedCategory: "all",
      },
      fetchGameVocabPool: vi.fn().mockResolvedValue(undefined) as any,
    });

    useUserStore.setState({
      user: {
        id: "user_games_1",
        username: "gamer_xp",
        fullName: "Minh Gamer",
        email: "gamer@example.com",
        level: 4,
        totalXp: 500,
        coins: 120,
        currentStreak: 3,
        longestStreak: 5,
        avatarEmoji: "🦊",
        bio: "",
        title: "Explorer",
        wordsLearned: 30,
        wordsToReview: 0,
        minutesStudied: 20,
      },
      isAuthenticated: true,
    });
  });

  it("renders unboxed GameSuiteNavTabs, filters by category and search, and displays hydrated best score", async () => {
    render(<GamesPage />);

    expect(
      screen.getByRole("heading", { name: /Mini Games & Thử thách tương tác/i })
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Mini Games" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Đấu trường 1v1" })).toHaveAttribute("href", "/study/pvp");

    await waitFor(() => {
      expect(screen.getByText("Kỷ lục: 240đ")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/Tìm trò chơi/i);
    fireEvent.change(searchInput, { target: { value: "Wordle" } });
    expect(screen.getByText("Wordle English")).toBeInTheDocument();
    expect(screen.queryByText("Word Scramble")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Xóa từ khóa tìm kiếm/i }));
    expect(screen.getByText("Word Scramble")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Hình ảnh & Âm thanh" }));
    expect(screen.getByText("PictoWord Match")).toBeInTheDocument();
    expect(screen.getByText("Audio Ear Challenge")).toBeInTheDocument();
    expect(screen.queryByText("Word Scramble")).not.toBeInTheDocument();
  });

  it("launches PictoWord Match into the 12-col workspace with companion rail and working Hint button", async () => {
    render(<GamesPage />);

    fireEvent.click(screen.getByRole("button", { name: /PictoWord Match/i }));

    expect(screen.getByLabelText("Thông tin ván chơi hiện tại")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Về danh mục game/i })).toBeInTheDocument();

    // Regression check for fixed onClick={() => ...} on Gợi ý button
    const hintBtn = await screen.findByRole("button", { name: /^Gợi ý$/i });
    fireEvent.click(hintBtn);
    expect(await screen.findByText(/Gợi ý nghĩa ngữ cảnh/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Về danh mục game/i }));
    expect(
      await screen.findByRole("heading", { name: /Mini Games & Thử thách tương tác/i })
    ).toBeInTheDocument();
  });

  it("recordGameSession updates userStore from server updatedProfile without calling /api/user/activity-award", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/games/record")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              xpGained: 40,
              coinsGained: 10,
              updatedProfile: {
                id: "user_games_1",
                totalXp: 540,
                coins: 130,
                level: 4,
                title: "Explorer",
              },
            },
          }),
        } as any;
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await recordGameSession({
      gameType: "scramble",
      score: 120,
      durationSeconds: 45,
      wordsCompleted: 6,
    });

    expect(result).toEqual(
      expect.objectContaining({
        success: true,
        xpGained: 40,
        coinsGained: 10,
      })
    );
    expect(useUserStore.getState().user?.totalXp).toBe(540);
    expect(useUserStore.getState().user?.coins).toBe(130);

    const activityAwardCalls = fetchMock.mock.calls.filter(([u]) =>
      String(u).includes("/api/user/activity-award")
    );
    expect(activityAwardCalls).toHaveLength(0);
  });
});
