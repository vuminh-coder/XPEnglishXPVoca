// @vitest-environment jsdom
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/study/pvp",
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

import PvpQuizArenaPage from "@/app/(dashboard)/study/pvp/page";
import { useUserStore } from "@/stores/userStore";

describe("/study/pvp Full-Width Unboxed Arena & Room API Integration", () => {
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

    useUserStore.setState({
      user: {
        id: "user_pvp_ui_1",
        username: "pvp_hero",
        fullName: "Minh PvP",
        email: "pvp@example.com",
        level: 3,
        totalXp: 350,
        currentStreak: 2,
        longestStreak: 4,
        avatarEmoji: "🦊",
        bio: "",
        title: "Explorer",
        wordsLearned: 20,
        wordsToReview: 0,
        minutesStudied: 15,
      },
      isAuthenticated: true,
    });
  });

  it("renders unboxed 12-col workspace with GameSuiteNavTabs and real match history", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/pvp/match-submit")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              stats: {
                totalMatches: 4,
                wins: 3,
                draws: 0,
                losses: 1,
                winRate: 75,
                totalXpGained: 120,
              },
              recentMatches: [
                {
                  id: "m1",
                  opponent: "Minh Thu",
                  userScore: 8,
                  oppScore: 5,
                  result: "WIN",
                  xpGained: 35,
                  createdAt: new Date().toISOString(),
                },
              ],
            },
          }),
        } as any;
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<PvpQuizArenaPage />);

    expect(
      await screen.findByRole("heading", { name: /Thách đấu từ vựng/i })
    ).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument();
    expect(screen.getByText("vs Minh Thu")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mini Games" })).toHaveAttribute(
      "href",
      "/study/games"
    );
    expect(screen.getByRole("link", { name: "Đấu trường 1v1" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("calls POST /api/pvp/room to create a real room and displays invalid PIN server error on join", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/pvp/match-submit")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              stats: { totalMatches: 0, wins: 0, draws: 0, losses: 0, winRate: 0, totalXpGained: 0 },
              recentMatches: [],
            },
          }),
        } as any;
      }
      if (url.includes("/api/pvp/room") && init?.method === "POST") {
        const body = JSON.parse(String(init.body || "{}"));
        if (body.action === "join") {
          return {
            ok: false,
            status: 404,
            json: async () => ({ error: "Mã phòng không tồn tại hoặc đã hết hạn" }),
          } as any;
        }
        if (body.action === "create") {
          return {
            ok: true,
            json: async () => ({
              success: true,
              role: "host",
              room: { code: "59284", hostName: "Minh PvP" },
            }),
          } as any;
        }
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<PvpQuizArenaPage />);
    await screen.findByRole("heading", { name: /Thách đấu từ vựng/i });

    fireEvent.click(screen.getByRole("tab", { name: /Phòng riêng 1v1/i }));

    const pinInput = screen.getByLabelText(/Tham gia bằng mã PIN/i);
    fireEvent.change(pinInput, { target: { value: "99999" } });
    fireEvent.click(screen.getByRole("button", { name: "Vào phòng" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Mã phòng không tồn tại hoặc đã hết hạn");

    fireEvent.click(screen.getByRole("button", { name: /Sinh mã PIN phòng 1v1/i }));
    await waitFor(() => {
      expect(screen.getByText("59284")).toBeInTheDocument();
    });
  });
});
