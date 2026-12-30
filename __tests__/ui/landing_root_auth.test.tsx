// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor, act, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockReplace } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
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

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: mockReplace,
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

vi.mock("framer-motion", () => {
  const MOTION_KEYS = new Set([
    "initial",
    "animate",
    "exit",
    "transition",
    "whileTap",
    "whileHover",
    "whileDrag",
    "layoutId",
    "layout",
    "variants",
    "viewport",
    "whileInView",
    "drag",
    "dragConstraints",
    "dragElastic",
    "dragMomentum",
    "onDragStart",
    "onDrag",
    "onDragEnd",
  ]);
  const stripMotionProps = (props: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(props).filter(([key]) => !MOTION_KEYS.has(key)));
  const motionCache = new Map<string, React.ComponentType<Record<string, unknown>>>();
  const motion = new Proxy(
    {},
    {
      get: (_target, tag: string) => {
        if (!motionCache.has(tag)) {
          const MotionComp = React.forwardRef<
            HTMLElement,
            Record<string, unknown> & { children?: React.ReactNode }
          >(function MockMotionElement({ children, ...props }, ref) {
            return React.createElement(
              tag,
              { ...stripMotionProps(props), ref },
              children as React.ReactNode
            );
          });
          MotionComp.displayName = `MockMotion(${tag})`;
          motionCache.set(tag, MotionComp);
        }
        return motionCache.get(tag)!;
      },
    }
  );
  return {
    motion,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useReducedMotion: () => true,
  };
});

import LandingPage from "@/app/page";
import { useUserStore, DEFAULT_LEARNER_USER } from "@/stores/userStore";
import { useUiStore } from "@/stores/uiStore";

describe("Root Landing Page (/) First-Visit Auth & 10s Study Card Behavior", () => {
  beforeEach(() => {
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

    vi.clearAllMocks();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-theme-id");
    document.documentElement.removeAttribute("data-palette");
    useUiStore.setState({
      mode: "light",
      palette: "blue",
      resolvedTheme: "light",
      theme: "light",
    });
    useUserStore.setState({ user: null, isAuthenticated: false });
  });

  afterEach(() => {
    cleanup();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-theme-id");
    document.documentElement.removeAttribute("data-palette");
    vi.restoreAllMocks();
  });

  it("stays on LandingPage (/) for guest visitors and lets them test the 10-second interactive flashcard in Light/Dark modes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ success: false, data: null }),
      })) as unknown as typeof fetch
    );

    await act(async () => {
      await useUserStore.getState().checkSession();
    });

    expect(useUserStore.getState().user?.id).toBe("local_user");
    expect(useUserStore.getState().isAuthenticated).toBe(false);

    render(<LandingPage />);

    expect(screen.getByRole("link", { name: /Đăng nhập/i })).toHaveAttribute("href", "/login");
    expect(screen.getAllByRole("link", { name: /Tạo tài khoản/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Học ngay bài đầu/i })).toHaveAttribute("href", "/dashboard");
    // Removes vanity stat boxes and marketing fluff from Hero
    expect(screen.queryByText("10,000+")).not.toBeInTheDocument();
    expect(screen.queryByText("Nền tảng học tiếng Anh thông minh")).not.toBeInTheDocument();

    // Interactive 10s Hero study card allows instant recall practice without auth
    const card = screen.getByTestId("hero-quick-study-card");
    expect(card).toHaveAttribute("data-active-word", "resilient");
    expect(screen.getByText("resilient")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Kiên cường, bền bỉ trước khó khăn/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/Chính xác/i);
    expect(screen.getByRole("link", { name: /Mở bài học nghe đầu tiên/i })).toHaveAttribute(
      "href",
      "/study/listening-speaking"
    );

    // Switching to another card resets choice cleanly
    fireEvent.click(screen.getByRole("button", { name: /Đổi thẻ khác/i }));
    expect(card).toHaveAttribute("data-active-word", "streamline");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    // Light/Dark toggle on Landing syncs DOM attributes cleanly
    fireEvent.click(screen.getAllByRole("radio", { name: /Chế độ Tối/i })[0]);
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme-id")).toBe("dark");

    expect(mockReplace).not.toHaveBeenCalled();

    // Unboxed Hairline Desk Layout (zero heavy boxy wrapper on HeroQuickStudyCard)
    expect(card.className).toContain("border-y");
    expect(card.className).toContain("divide-y");
    expect(card.className).not.toContain("rounded-3xl");
    expect(card.className).not.toContain("bg-surface");
    expect(screen.getByText("Ngày 21")).toBeInTheDocument();
    expect(screen.getByText("Hệ sinh thái luyện tập")).toBeInTheDocument();
  });

  it("stays on LandingPage (/) when stale localStorage active_userId exists but server session is absent", () => {
    localStorage.setItem("xp_voca_active_userId", "usr_stale_123");
    localStorage.setItem(
      "xp_voca_user_usr_stale_123",
      JSON.stringify({ ...DEFAULT_LEARNER_USER, id: "usr_stale_123", fullName: "Old User" })
    );

    act(() => {
      useUserStore.getState().setLocalUser();
    });

    expect(useUserStore.getState().isAuthenticated).toBe(false);

    render(<LandingPage />);

    expect(mockReplace).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: /Đăng nhập/i })).toBeInTheDocument();
  });

  it("redirects to /dashboard when genuinely authenticated via setUserPayload", async () => {
    act(() => {
      useUserStore.getState().setUserPayload({
        ...DEFAULT_LEARNER_USER,
        id: "usr_real_999",
        fullName: "Minh Vũ",
        email: "minh@example.com",
      });
    });

    expect(useUserStore.getState().isAuthenticated).toBe(true);

    render(<LandingPage />);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith("/dashboard");
    });
  });
});
