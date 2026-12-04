// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

const { mockPathname } = vi.hoisted(() => ({
  mockPathname: vi.fn(() => "/ai/conversation"),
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
  usePathname: () => mockPathname(),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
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
    "layoutId",
    "layout",
  ]);
  const strip = (props: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(props).filter(([k]) => !MOTION_KEYS.has(k)));
  const motion = new Proxy(
    {},
    {
      get: (_t, tag: string) =>
        React.forwardRef<HTMLElement, Record<string, unknown>>(function MockMotion(
          { children, ...rest },
          ref
        ) {
          return React.createElement(tag, { ...strip(rest), ref }, children as React.ReactNode);
        }),
    }
  );
  return {
    motion,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

import Sidebar from "@/shared/components/layout/Sidebar";
import { AiConversationTopBar } from "@/features/ai/conversation/components/AiConversationTopBar";
import { AiConversationTopicPicker } from "@/features/ai/conversation/components/AiConversationTopicPicker";
import { aiTopics, DEFAULT_FREE_TALK_TOPIC } from "@/features/ai/conversation/data/aiTopics";
import {
  SIDEBAR_COLLAPSED_STORAGE_KEY,
  readPersistedSidebarCollapsed,
  useUiStore,
} from "@/stores/uiStore";
import { useAuthStore } from "@/stores/authStore";

describe("/ai/conversation & Sidebar P0 fixes", () => {
  beforeEach(() => {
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
    mockPathname.mockReturnValue("/ai/conversation");
    useUiStore.setState({
      sidebarOpen: false,
      sidebarCollapsed: false,
      hideBottomNav: false,
    });
    useAuthStore.setState({
      hasCheckedSession: true,
      user: {
        id: "user_p0_1",
        username: "learner",
        email: "learner@xpenglish.vn",
        fullName: "Học viên XP",
        role: "USER",
        xp: 120,
        level: 2,
        streak: 3,
        coins: 50,
      } as never,
    });
  });

  afterEach(() => {
    cleanup();
  });

  describe("A1: Inline topic combobox autofill suppression, single listbox & keyboard nav", () => {
    it("sets autofill suppression attributes and full ARIA combobox attributes on TopBar & TopicPicker", () => {
      render(
        <AiConversationTopBar
          currentTopic={DEFAULT_FREE_TALK_TOPIC}
          allTopics={aiTopics}
          onSelectTopic={vi.fn()}
          onSelectCustomTopic={vi.fn()}
        />
      );

      const input = screen.getByRole("combobox", { name: /Chủ đề:/i });
      expect(input).toHaveAttribute("autocomplete", "off");
      expect(input).toHaveAttribute("autocorrect", "off");
      expect(input).toHaveAttribute("spellcheck", "false");
      expect(input).toHaveAttribute("name", "xp_studio_topic_filter");
      expect(input).toHaveAttribute("aria-expanded", "false");
      expect(input).toHaveAttribute("aria-controls", "conv-topic-listbox");
      expect(input).toHaveAttribute("aria-autocomplete", "list");

      cleanup();

      render(
        <AiConversationTopicPicker
          allTopics={aiTopics}
          currentTopicId={DEFAULT_FREE_TALK_TOPIC.id}
          onSelectTopic={vi.fn()}
          onSelectCustomTopic={vi.fn()}
        />
      );

      const modalSearch = screen.getByPlaceholderText(/Gõ bất kỳ chủ đề nào/i);
      expect(modalSearch).toHaveAttribute("autocomplete", "off");
      expect(modalSearch).toHaveAttribute("spellcheck", "false");
      expect(modalSearch).toHaveAttribute("name", "xp_modal_topic_filter");
    });

    it("supports ArrowDown/ArrowUp/Enter option selection, Escape keeping focus, and outside-click closing", () => {
      const onSelectTopic = vi.fn();
      const onSelectCustomTopic = vi.fn();

      const { container } = render(
        <div>
          <button type="button">Outside target</button>
          <AiConversationTopBar
            currentTopic={DEFAULT_FREE_TALK_TOPIC}
            allTopics={aiTopics}
            onSelectTopic={onSelectTopic}
            onSelectCustomTopic={onSelectCustomTopic}
          />
        </div>
      );

      const input = screen.getByRole("combobox", { name: /Chủ đề:/i }) as HTMLInputElement;
      input.focus();
      fireEvent.focus(input);

      expect(input).toHaveAttribute("aria-expanded", "true");
      const listboxes = screen.getAllByRole("listbox");
      expect(listboxes).toHaveLength(1);
      const options = within(listboxes[0]).getAllByRole("option");
      expect(options.length).toBeGreaterThan(1);

      // ArrowDown activates first option
      fireEvent.keyDown(input, { key: "ArrowDown" });
      const firstId = options[0].getAttribute("id");
      expect(firstId).toBeTruthy();
      expect(input).toHaveAttribute("aria-activedescendant", firstId!);
      expect(options[0]).toHaveAttribute("aria-selected", "true");

      // Escape closes listbox while retaining focus on input
      fireEvent.keyDown(input, { key: "Escape" });
      expect(input).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
      expect(document.activeElement).toBe(input);

      // ArrowDown re-opens listbox and Enter chooses highlighted option
      fireEvent.keyDown(input, { key: "ArrowDown" });
      expect(input).toHaveAttribute("aria-expanded", "true");
      fireEvent.keyDown(input, { key: "Enter" });
      expect(onSelectTopic).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

      // Re-open (user clicks input) then outside mousedown closes cleanly
      fireEvent.click(input);
      fireEvent.focus(input);
      expect(screen.getByRole("listbox")).toBeInTheDocument();
      fireEvent.mouseDown(container.querySelector("button")!);
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  describe("A2 & A3: Sidebar fixed Expand CTA, collapsed tooltips, scroll structure & persistence", () => {
    it("places Expand button in fixed header (outside nav), keeps wordmark monogram, and shows tooltips on hover and keyboard focus", async () => {
      useUiStore.setState({ sidebarCollapsed: true });
      render(<Sidebar />);

      const expandBtn = await screen.findByRole("button", { name: /Mở rộng thanh bên/i });
      const nav = screen.getByRole("navigation", { name: /Điều hướng chính/i });
      expect(nav).toHaveClass("overflow-y-auto", "min-h-0");
      expect(nav.contains(expandBtn)).toBe(false);
      expect(screen.getByTestId("sidebar-fade-top")).toBeInTheDocument();
      expect(screen.getByTestId("sidebar-fade-bottom")).toBeInTheDocument();

      const monogram = screen.getByTestId("sidebar-collapsed-wordmark");
      expect(monogram).toHaveTextContent("XP");

      const convLink = screen.getByRole("link", { name: "Hội thoại AI" });
      expect(convLink).toHaveAttribute("aria-current", "page");
      expect(convLink).not.toHaveAttribute("title");

      // Mouse hover displays tooltip
      fireEvent.mouseEnter(convLink);
      let tooltip = screen.getByRole("tooltip");
      expect(tooltip).toHaveTextContent("Hội thoại AI");
      fireEvent.mouseLeave(convLink);
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

      // Keyboard focus displays tooltip, Escape dismisses
      fireEvent.focus(expandBtn);
      tooltip = screen.getByRole("tooltip");
      expect(tooltip).toHaveTextContent("Mở rộng thanh bên");
      fireEvent.keyDown(window, { key: "Escape" });
      await waitFor(() => {
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
      });
    });

    it("persists collapsed/expanded user toggle in localStorage across reload/remount without default override", async () => {
      render(<Sidebar />);

      const collapseBtn = await screen.findByRole("button", { name: /Thu gọn thanh bên/i });
      fireEvent.click(collapseBtn);

      expect(useUiStore.getState().sidebarCollapsed).toBe(true);
      expect(localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY)).toBe("1");
      expect(readPersistedSidebarCollapsed()).toBe(true);

      // Simulate expanding while inside /ai/conversation and remounting
      const expandBtn = await screen.findByRole("button", { name: /Mở rộng thanh bên/i });
      fireEvent.click(expandBtn);
      expect(useUiStore.getState().sidebarCollapsed).toBe(false);
      expect(localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY)).toBe("0");

      // Unmount + reset store memory -> remounting Sidebar restores persisted expanded ('0')
      cleanup();
      useUiStore.setState({ sidebarCollapsed: true });
      render(<Sidebar />);

      await waitFor(() => {
        expect(useUiStore.getState().sidebarCollapsed).toBe(false);
      });
      expect(
        await screen.findByRole("button", { name: /Thu gọn thanh bên/i })
      ).toBeInTheDocument();

      // Non-persisted setSidebarCollapsed (used by studio default when storage unset) preserves explicit preference
      localStorage.removeItem(SIDEBAR_COLLAPSED_STORAGE_KEY);
      useUiStore.getState().setSidebarCollapsed(true, false);
      expect(localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY)).toBeNull();
    });
  });
});
