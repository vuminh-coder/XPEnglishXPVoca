// @vitest-environment jsdom
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/profile",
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
  HeaderPillContainer: ({ children, className = "" }: any) => (
    <div className={className}>{children}</div>
  ),
  HeaderPillItem: ({ label, href, active, onClick }: any) =>
    href ? (
      <a href={href} aria-current={active ? "page" : undefined}>
        {label}
      </a>
    ) : (
      <button type="button" onClick={onClick}>
        {label}
      </button>
    ),
  AppTopHeader: ({
    children,
    rightDesktopContent,
    customMobileSearchReplacement,
  }: {
    children?: React.ReactNode;
    rightDesktopContent?: React.ReactNode;
    customMobileSearchReplacement?: React.ReactNode;
  }) => (
    <header>
      <div>{children}</div>
      <div>{customMobileSearchReplacement}</div>
      <div>{rightDesktopContent}</div>
    </header>
  ),
}));

import ProfilePage from "@/app/(dashboard)/profile/page";
import AchievementsPage from "@/app/(dashboard)/profile/achievements/page";
import SettingsPage from "@/app/(dashboard)/settings/page";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";

const MOCK_OVERVIEW = {
  profile: {
    id: "user_ui_1",
    username: "an_learner",
    fullName: "Trần An",
    email: "an@example.com",
    level: 2,
    totalXp: 150,
    currentStreak: 3,
    longestStreak: 5,
    minutesStudied: 0,
    avatarEmoji: "🦉",
    avatarUrl: null,
    title: "Student",
    coins: 250,
    streakFreezes: 1,
    role: "USER",
    isPremium: false,
    premiumTier: null,
    activeAvatarFrame: null,
    activeChatBubble: null,
    doubleXpUntil: null,
    wordsLearned: 42,
  },
  stats: {
    wordsLearned: 42,
    examsCompleted: 2,
    pvpMatches: 1,
    pvpWins: 1,
    listeningCompleted: 0,
    friendsCount: 0,
    shopPurchasesCount: 1,
  },
  skillMinutes: {
    dictation: 0,
    shadowing: 0,
    speaking: 0,
    vocab: 0,
    writing: 0,
  },
  achievements: [
    {
      id: "first_steps",
      title: "Bước Chân Đầu Tiên",
      titleEn: "First Steps",
      description: "Hoàn thành bài học đầu tiên hoặc tích lũy điểm XP trên hệ thống.",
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
      description: "Luyện tập và ghi nhớ ít nhất 50 từ vựng trong kho cá nhân.",
      iconKey: "book",
      category: "mastery",
      xpReward: 200,
      unlocked: false,
      progress: "42/50 từ",
      progressPct: 84,
      currentValue: 42,
      targetValue: 50,
    },
  ],
  unlockedAchievementsCount: 1,
  titleProgression: [
    { level: 1, title: "Beginner", xpRequired: 0, unlocked: true, isCurrent: false },
    { level: 2, title: "Student", xpRequired: 100, unlocked: true, isCurrent: true },
    { level: 15, title: "Grandmaster", xpRequired: 9200, unlocked: false, isCurrent: false },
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
    targetExam: "TOEIC",
    targetScore: 750,
    targetDate: null,
    currentLevel: "B1",
    weeklyHours: 5,
    dailyMinutesTarget: 43,
  },
};

describe("Profile & Achievements Unboxed Editorial UI", () => {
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

    useNotificationStore.setState({ toasts: [] } as any);

    useUserStore.setState({
      user: {
        id: "user_ui_1",
        username: "an_learner",
        fullName: "Trần An",
        email: "an@example.com",
        level: 2,
        totalXp: 150,
        currentStreak: 3,
        longestStreak: 5,
        avatarEmoji: "🦉",
        bio: "Chăm chỉ mỗi ngày",
        title: "Student",
        wordsLearned: 42,
        wordsToReview: 0,
        minutesStudied: 0,
        coins: 250,
        streakFreezes: 1,
      },
      isAuthenticated: true,
    });
  });

  it("renders real DB overview stats without fake skill minutes and links study goal to /onboarding", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: useUserStore.getState().user }),
        } as any;
      }
      if (url.includes("/api/user/profile/overview")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: MOCK_OVERVIEW }),
        } as any;
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ProfilePage />);

    expect(await screen.findByRole("heading", { name: "Trần An" })).toBeInTheDocument();
    expect(screen.getByText(/TOEIC/)).toBeInTheDocument();
    expect(screen.getByText(/42\/50 từ/)).toBeInTheDocument();
    expect(screen.queryByText("25p")).not.toBeInTheDocument();
    expect(
      screen.getByText(/Bạn chưa có phút luyện tập nào được đồng bộ gần đây/)
    ).toBeInTheDocument();
    expect(screen.queryByText(/Master Scholar/)).not.toBeInTheDocument();
  });

  it("surfaces server 409 username conflict error inside edit form without fake success toast", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: useUserStore.getState().user }),
        } as any;
      }
      if (url.includes("/api/user/profile/overview")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: MOCK_OVERVIEW }),
        } as any;
      }
      if (url.includes("/api/user/profile") && init?.method === "POST") {
        return {
          ok: false,
          status: 409,
          json: async () => ({ error: "Tên đăng nhập đã được sử dụng!" }),
        } as any;
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ProfilePage />);
    await screen.findByRole("heading", { name: "Trần An" });

    fireEvent.click(screen.getAllByRole("button", { name: /Chỉnh sửa/i })[0]);
    const usernameInput = screen.getByLabelText(/Username định danh/i);
    fireEvent.change(usernameInput, { target: { value: "taken_user" } });
    fireEvent.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Tên đăng nhập đã được sử dụng!");
    expect(useUserStore.getState().user?.username).toBe("an_learner");
  });

  it("equips an owned cosmetic via POST /api/shop/equip", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: useUserStore.getState().user }),
        } as any;
      }
      if (url.includes("/api/user/profile/overview")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: MOCK_OVERVIEW }),
        } as any;
      }
      if (url.includes("/api/shop/equip") && init?.method === "POST") {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: { avatarEmoji: "🎓" },
            equipped: true,
          }),
        } as any;
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ProfilePage />);
    await screen.findByText("Mũ Cử Nhân Cú Vàng");

    const equipBtn = screen.getByRole("button", { name: "Trang bị" });
    fireEvent.click(equipBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/shop/equip",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ itemId: "premium_owl", equip: true }),
        })
      );
    });
  });

  it("renders unified achievements on /profile/achievements and filters cleanly by status", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: useUserStore.getState().user }),
        } as any;
      }
      if (url.includes("/api/user/profile/overview")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: MOCK_OVERVIEW }),
        } as any;
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<AchievementsPage />);
    expect(
      await screen.findByRole("heading", { name: "Bộ sưu tập Thành tích" })
    ).toBeInTheDocument();
    expect(screen.getByText("Bước Chân Đầu Tiên")).toBeInTheDocument();
    expect(screen.getByText("Kho Tàng Từ Vựng")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Đã đạt/i }));
    expect(screen.getByText("Bước Chân Đầu Tiên")).toBeInTheDocument();
    expect(screen.queryByText("Kho Tàng Từ Vựng")).not.toBeInTheDocument();
  });

  it("clears photo avatarUrl when user chooses an emoji in ProfileEditDrawer and saves", async () => {
    useUserStore.setState((state) => ({
      ...state,
      user: state.user
        ? {
            ...state.user,
            avatarUrl: "/images/characters/minh.png",
            imageUrl: "/images/characters/minh.png",
            avatar: "/images/characters/minh.png",
          }
        : null,
    }));

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: useUserStore.getState().user }),
        } as any;
      }
      if (url.includes("/api/user/profile/overview")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: MOCK_OVERVIEW }),
        } as any;
      }
      if (url.includes("/api/user/profile") && init?.method === "POST") {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              fullName: "Trần An",
              username: "an_learner",
              avatarEmoji: "🦊",
              avatarUrl: null,
            },
          }),
        } as any;
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ProfilePage />);
    await screen.findByRole("heading", { name: "Trần An" });

    fireEvent.click(screen.getAllByRole("button", { name: /Chỉnh sửa/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Chọn biểu tượng 🦊" }));
    fireEvent.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));

    await waitFor(() => {
      expect(useUserStore.getState().user?.avatarEmoji).toBe("🦊");
      expect(useUserStore.getState().user?.avatarUrl).toBe("");
    });
  });

  it("renders unboxed /settings page and surfaces inline validation when saving short fullName", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: useUserStore.getState().user }),
        } as any;
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<SettingsPage />);
    expect(
      await screen.findByRole("heading", { name: "Cài đặt tài khoản và học tập" })
    ).toBeInTheDocument();

    const nameInput = screen.getByLabelText("Họ và tên");
    fireEvent.change(nameInput, { target: { value: "A" } });
    fireEvent.click(screen.getByRole("button", { name: /Lưu hồ sơ cá nhân/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Tên hiển thị cần ít nhất 2 ký tự.");
  });
});
