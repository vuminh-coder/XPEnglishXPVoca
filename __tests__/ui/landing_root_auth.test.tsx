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

describe("Root Landing Page (/) First-Visit Auth Behavior", () => {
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
    useUserStore.setState({ user: null, isAuthenticated: false });
  });

  afterEach(() => {
    cleanup();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-theme-id");
    document.documentElement.removeAttribute("data-palette");
    vi.restoreAllMocks();
  });

  it("stays on LandingPage (/) and does not redirect to /dashboard when first visiting as unauthenticated local_user", async () => {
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
    expect(screen.getAllByRole("link", { name: /Bắt đầu miễn phí/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Trải nghiệm ngay/i })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByText("10,000+")).toBeInTheDocument();
    expect(screen.queryByText("3,903+")).not.toBeInTheDocument();
    expect(screen.queryByText(/Học Viên Nói Gì Về XP English/i)).not.toBeInTheDocument();

    // Stacked screenshots deck starts on Dashboard without URL chrome or external captions
    const deck = screen.getByTestId("landing-showcase-deck");
    expect(deck).toHaveAttribute("data-active-page", "dashboard");
    expect(deck.getAttribute("data-stack-order")).toMatch(/^dashboard,listening-video,.*exam-prep$/);
    expect(screen.queryByText(/xpenglish\.vn\//i)).not.toBeInTheDocument();
    expect(screen.getByTestId("landing-showcase-counter")).toHaveTextContent("1/7");

    // Front card exposes WCAG button semantics, full-bleed 2px theme border, and 8-theme reactive preview paths
    const dashboardCard = screen.getByTestId("showcase-card-dashboard");
    expect(dashboardCard).toHaveAttribute("role", "button");
    expect(dashboardCard).toHaveAttribute("tabindex", "0");
    expect(dashboardCard.className).toContain("showcase-deck-card-front");
    expect(dashboardCard.className).toContain("border-2");
    expect(dashboardCard.className).not.toMatch(/\bp-1\b|\bp-1\.5\b/);
    const getImgPath = (el: Element | null) =>
      decodeURIComponent(el?.querySelector("img")?.getAttribute("src") || "");

    expect(deck).toHaveAttribute("data-preview-theme", "blue-light");
    expect(getImgPath(dashboardCard)).toContain("/images/landing/previews/blue-light/dashboard.webp");

    // Selecting a different theme via the landing ThemePopoverButton updates all cards in sync
    fireEvent.click(screen.getAllByRole("button", { name: /Đổi giao diện/i })[0]);
    fireEvent.click(screen.getByRole("radio", { name: /Tím Sáng/i }));
    await waitFor(() => {
      expect(deck).toHaveAttribute("data-preview-theme", "purple-light");
      expect(getImgPath(dashboardCard)).toContain(
        "/images/landing/previews/purple-light/dashboard.webp"
      );
      expect(getImgPath(screen.getByTestId("showcase-card-listening-video"))).toContain(
        "/images/landing/previews/purple-light/listening-video.webp"
      );
    });

    // Dark palette switches cleanly (e.g. pink-dark or blue-dark fallback on data-theme="dark")
    act(() => {
      document.documentElement.setAttribute("data-theme-id", "pink-dark");
      document.documentElement.setAttribute("data-theme", "dark");
    });
    await waitFor(() => {
      expect(deck).toHaveAttribute("data-preview-theme", "pink-dark");
      expect(getImgPath(dashboardCard)).toContain("/images/landing/previews/pink-dark/dashboard.webp");
    });

    act(() => {
      document.documentElement.removeAttribute("data-theme-id");
      document.documentElement.setAttribute("data-theme", "dark");
    });
    await waitFor(() => {
      expect(getImgPath(dashboardCard)).toContain("/images/landing/previews/blue-dark/dashboard.webp");
    });

    act(() => {
      document.documentElement.setAttribute("data-theme-id", "blue-light");
      document.documentElement.setAttribute("data-theme", "light");
    });
    await waitFor(() => {
      expect(getImgPath(dashboardCard)).toContain("/images/landing/previews/blue-light/dashboard.webp");
    });

    // Pressing Enter on front card cycles it to the back (1/7 -> 2/7)
    fireEvent.keyDown(dashboardCard, { key: "Enter" });
    expect(deck).toHaveAttribute("data-active-page", "listening-video");
    expect(deck.getAttribute("data-stack-order")).toMatch(/^listening-video,.*dashboard$/);
    expect(screen.getByTestId("landing-showcase-counter")).toHaveTextContent("2/7");

    // Pressing Space on the new front card advances again (2/7 -> 3/7)
    const listeningCard = screen.getByTestId("showcase-card-listening-video");
    fireEvent.keyDown(listeningCard, { key: " " });
    expect(deck).toHaveAttribute("data-active-page", "reading");
    expect(screen.getByTestId("landing-showcase-counter")).toHaveTextContent("3/7");

    // Previous button brings the bottom card back to the front
    fireEvent.click(screen.getByRole("button", { name: /Ảnh trước đó/i }));
    expect(deck).toHaveAttribute("data-active-page", "listening-video");
    expect(screen.getByTestId("landing-showcase-counter")).toHaveTextContent("2/7");

    // Clicking the front card moves it down to the back as well
    fireEvent.click(screen.getByTestId("showcase-card-listening-video"));
    expect(deck).toHaveAttribute("data-active-page", "reading");
    expect(deck.getAttribute("data-stack-order")).toMatch(/^reading,.*listening-video$/);
    expect(screen.getByTestId("landing-showcase-counter")).toHaveTextContent("3/7");

    // Keyboard ArrowRight / ArrowLeft cycling
    fireEvent.keyDown(deck, { key: "ArrowRight" });
    expect(deck).toHaveAttribute("data-active-page", "analytics");
    fireEvent.keyDown(deck, { key: "ArrowLeft" });
    expect(deck).toHaveAttribute("data-active-page", "reading");

    // Next ("Lướt ảnh tiếp theo") advances cleanly
    fireEvent.click(screen.getByRole("button", { name: /Lướt ảnh tiếp theo/i }));
    expect(deck).toHaveAttribute("data-active-page", "analytics");

    expect(mockReplace).not.toHaveBeenCalled();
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
