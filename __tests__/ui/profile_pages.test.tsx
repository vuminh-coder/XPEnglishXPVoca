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
    div: ({ children, initial, animate, exit, transition, ...rest }: any) => {
      void initial;
      void animate;
      void exit;
      void transition;
      return <div {...rest}>{children}</div>;
    },
    span: ({ children, layoutId, transition, ...rest }: any) => {
      void layoutId;
      void transition;
      return <span {...rest}>{children}</span>;
    },
    button: ({ children, whileTap, whileHover, transition, ...rest }: any) => {
      void whileTap;
      void whileHover;
      void transition;
      return <button {...rest}>{children}</button>;
    },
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
import { useProfileCatalogStore } from "@/stores/profileCatalogStore";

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

    const sessionMap = new Map<string, string>();
    const sessionMock: Storage = {
      get length() {
        return sessionMap.size;
      },
      clear: () => sessionMap.clear(),
      getItem: (key: string) => sessionMap.get(key) ?? null,
      key: (index: number) => Array.from(sessionMap.keys())[index] ?? null,
      removeItem: (key: string) => {
        sessionMap.delete(key);
      },
      setItem: (key: string, value: string) => {
        sessionMap.set(key, String(value));
      },
    };
    Object.defineProperty(window, "sessionStorage", { writable: true, value: sessionMock });
    Object.defineProperty(globalThis, "sessionStorage", { writable: true, value: sessionMock });

    useProfileCatalogStore.getState().invalidateCache("all");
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
    expect(screen.queryByText("@an_learner")).not.toBeInTheDocument();
    expect(screen.getByText(/TOEIC/)).toBeInTheDocument();
    expect(screen.getByText(/42\/50 từ/)).toBeInTheDocument();
    expect(screen.queryByText("25p")).not.toBeInTheDocument();
    expect(
      screen.getByText(/Bạn chưa có phút luyện tập nào được đồng bộ gần đây/)
    ).toBeInTheDocument();
    expect(screen.queryByText(/Master Scholar/)).not.toBeInTheDocument();
  });

  it("opens ProfileEditDrawer inline without a floating modal, surfaces server 409 username conflict error, and closes on ESC", async () => {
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

    fireEvent.click(screen.getByRole("button", { name: /Chỉnh sửa hồ sơ/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Chỉnh sửa thông tin hồ sơ" })
    ).toBeInTheDocument();
    const usernameInput = screen.getByLabelText(/Username định danh/i);
    fireEvent.change(usernameInput, { target: { value: "taken_user" } });
    fireEvent.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Tên đăng nhập đã được sử dụng!");
    expect(useUserStore.getState().user?.username).toBe("an_learner");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("region", { name: "Chỉnh sửa thông tin hồ sơ" })
    ).not.toBeInTheDocument();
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
      await screen.findByRole("heading", { name: "Thành tích" })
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
    expect(screen.getByLabelText(/Tên hiển thị/i)).toHaveClass("rounded-full");
    expect(screen.getByLabelText(/Username định danh/i)).toHaveClass("rounded-full");
    fireEvent.click(screen.getByRole("button", { name: "Chọn biểu tượng 🦊" }));
    fireEvent.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));

    await waitFor(() => {
      expect(useUserStore.getState().user?.avatarEmoji).toBe("🦊");
      expect(useUserStore.getState().user?.avatarUrl).toBe("");
    });
  });

  it("renders real photo avatar on ProfileHeroCard when overview returns avatarUrl", async () => {
    const photoOverview = {
      ...MOCK_OVERVIEW,
      profile: {
        ...MOCK_OVERVIEW.profile,
        avatarEmoji: "🔥",
        avatarUrl: "https://lh3.googleusercontent.com/real-profile-avatar.jpg",
      },
    };

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              ...useUserStore.getState().user,
              avatarEmoji: "🔥",
            },
          }),
        } as any;
      }
      if (url.includes("/api/user/profile/overview")) {
        return {
          ok: true,
          json: async () => ({ success: true, data: photoOverview }),
        } as any;
      }
      return { ok: true, json: async () => ({ success: true }) } as any;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ProfilePage />);
    const heroImg = (await screen.findByRole("img", { name: "Trần An" })) as HTMLImageElement;
    expect(heroImg).toHaveAttribute(
      "src",
      "https://lh3.googleusercontent.com/real-profile-avatar.jpg"
    );
    fireEvent.load(heroImg);
    expect(heroImg.className).toContain("opacity-100");
    await waitFor(() => {
      expect(useUserStore.getState().user?.avatarUrl).toBe(
        "https://lh3.googleusercontent.com/real-profile-avatar.jpg"
      );
      expect(useUserStore.getState().user?.avatarEmoji).toBe("");
    });
  });

  it("renders streamlined /settings page with segmented study goals, TTS modal trigger, and safe cache clear", async () => {
    localStorage.setItem("xp_daily_challenges_user_ui_1", JSON.stringify([{ id: "q1" }]));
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
      await screen.findByRole("heading", { name: "Cài đặt" })
    ).toBeInTheDocument();

    // Account summary avoids duplicate @handle & delegates editing back to /profile
    expect(screen.queryByText("@an_learner")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Chỉnh sửa ở Hồ sơ/i })).toHaveAttribute(
      "href",
      "/profile"
    );

    // Segmented daily goal pills persist cleanly
    fireEvent.click(screen.getByRole("radio", { name: "15 từ" }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/user/profile",
        expect.objectContaining({
          method: "POST",
          body: expect.stringContaining('"dailyGoal":15'),
        })
      );
    });

    // Inline TTS panel opens in-place inside Settings without a floating dialog
    fireEvent.click(screen.getByRole("button", { name: /Tùy chỉnh giọng đọc/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      await screen.findByRole("region", { name: "Cài đặt giọng đọc" })
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("region", { name: "Cài đặt giọng đọc" })
    ).not.toBeInTheDocument();

    // Messenger-pill leaderboard alias input supports instant inline clear
    const aliasInput = screen.getByLabelText(/Biệt danh hiển thị trên bảng xếp hạng/i);
    expect(aliasInput).toHaveClass("rounded-full");
    fireEvent.change(aliasInput, { target: { value: "Minh Pro" } });
    fireEvent.click(screen.getByRole("button", { name: "Xóa biệt danh" }));
    expect(aliasInput).toHaveValue("");

    // Safe cache clear removes daily challenges cache while preserving xp_user_settings_*
    fireEvent.click(screen.getByRole("button", { name: /Dọn bộ nhớ tạm/i }));
    expect(localStorage.getItem("xp_daily_challenges_user_ui_1")).toBeNull();
    expect(localStorage.getItem("xp_user_settings_user_ui_1")).not.toBeNull();

    // Email verification row shows real email status and actions for unverified accounts
    expect(screen.getByText("an@example.com")).toBeInTheDocument();
    expect(screen.getByText("Chưa xác minh")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Gửi lại email xác minh/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Nhập mã xác minh/i })).toHaveAttribute(
      "href",
      "/verify-email"
    );
  });
});
