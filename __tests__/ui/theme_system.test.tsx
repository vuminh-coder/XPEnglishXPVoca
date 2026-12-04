// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: (_target, prop: string) => {
        const Comp = ({ children, ...rest }: { children?: React.ReactNode; [k: string]: unknown }) => {
          const { initial, animate, exit, transition, whileTap, whileHover, layoutId, ...domProps } = rest;
          void initial;
          void animate;
          void exit;
          void transition;
          void whileTap;
          void whileHover;
          void layoutId;
          return React.createElement(prop, domProps, children);
        };
        return Comp;
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import {
  DEFAULT_THEME_ID,
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
  applyThemeAttributesToDocument,
  getOppositeModeTheme,
  isDarkTheme,
  resolveThemeAttributes,
  resolveThemeId,
  useUiStore,
} from "@/stores/uiStore";
import {
  ThemeMenuSublist,
  ThemePopoverButton,
  ThemeVisualCardsGrid,
} from "@/shared/components/feedback/ThemeSelector";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe("8-Theme Design System & ThemeSelector", () => {
  beforeEach(() => {
    cleanup();
    const memStorage = createMemoryStorage();
    Object.defineProperty(globalThis, "localStorage", {
      value: memStorage,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window, "localStorage", {
      value: memStorage,
      configurable: true,
      writable: true,
    });
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-theme-id");
    document.documentElement.removeAttribute("data-mode");
    document.documentElement.style.colorScheme = "";
    useUiStore.setState({ theme: DEFAULT_THEME_ID });
  });

  it("exposes all 8 theme palettes with blue-light as default and resolves fallbacks cleanly", () => {
    expect(DEFAULT_THEME_ID).toBe("blue-light");
    expect(THEME_OPTIONS).toHaveLength(8);
    expect(THEME_OPTIONS.map((t) => t.id)).toEqual([
      "light",
      "dark",
      "purple-light",
      "purple-dark",
      "pink-light",
      "pink-dark",
      "blue-light",
      "blue-dark",
    ]);

    expect(resolveThemeId("purple-dark")).toBe("purple-dark");
    expect(resolveThemeId("invalid-theme")).toBe("blue-light");
    expect(resolveThemeId(null)).toBe("blue-light");
  });

  it("maps polarity pairs correctly via isDarkTheme, getOppositeModeTheme, and applyThemeAttributesToDocument", () => {
    expect(isDarkTheme("light")).toBe(false);
    expect(isDarkTheme("blue-light")).toBe(false);
    expect(isDarkTheme("dark")).toBe(true);
    expect(isDarkTheme("purple-dark")).toBe(true);
    expect(isDarkTheme("pink-dark")).toBe(true);
    expect(isDarkTheme("blue-dark")).toBe(true);

    expect(getOppositeModeTheme("light")).toBe("dark");
    expect(getOppositeModeTheme("dark")).toBe("light");
    expect(getOppositeModeTheme("purple-light")).toBe("purple-dark");
    expect(getOppositeModeTheme("purple-dark")).toBe("purple-light");
    expect(getOppositeModeTheme("pink-light")).toBe("pink-dark");
    expect(getOppositeModeTheme("pink-dark")).toBe("pink-light");
    expect(getOppositeModeTheme("blue-light")).toBe("blue-dark");
    expect(getOppositeModeTheme("blue-dark")).toBe("blue-light");

    const attrs = resolveThemeAttributes("pink-dark");
    expect(attrs).toEqual({
      themeId: "pink-dark",
      mode: "dark",
      palette: "pink",
      themeColor: "#12070d",
    });

    applyThemeAttributesToDocument("pink-dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme-id")).toBe("pink-dark");
  });

  it("ThemeMenuSublist renders all 8 options, syncs active radio state, and updates store + DOM + localStorage", () => {
    const onSelect = vi.fn();
    render(<ThemeMenuSublist onSelect={onSelect} />);

    const group = screen.getByRole("radiogroup", { name: "Chọn giao diện" });
    expect(group).toBeInTheDocument();

    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(8);

    const blueLightRadio = screen.getByRole("radio", { name: "Xanh Sáng" });
    expect(blueLightRadio).toHaveAttribute("aria-checked", "true");

    const purpleDarkRadio = screen.getByRole("radio", { name: "Tím Tối" });
    fireEvent.click(purpleDarkRadio);

    expect(onSelect).toHaveBeenCalledWith("purple-dark");
    expect(useUiStore.getState().theme).toBe("purple-dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme-id")).toBe("purple-dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("purple-dark");
    expect(purpleDarkRadio).toHaveAttribute("aria-checked", "true");
    expect(blueLightRadio).toHaveAttribute("aria-checked", "false");
  });

  it("ThemePopoverButton opens 8-theme popover, supports Escape key dismissal, and closes upon selection", () => {
    render(<ThemePopoverButton showLabel />);

    const trigger = screen.getByRole("button", { name: /Đổi giao diện \(hiện tại: Xanh Sáng\)/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("radiogroup", { name: "Chọn giao diện" })).toBeInTheDocument();
    expect(screen.getByText("Chế độ sáng")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("radio", { name: "Hồng Sáng" }));
    expect(useUiStore.getState().theme).toBe("pink-light");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.getAttribute("data-theme-id")).toBe("pink-light");
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
  });

  it("ThemeVisualCardsGrid renders 8 interactive preview cards for /settings and updates theme state", () => {
    render(<ThemeVisualCardsGrid />);

    for (const option of THEME_OPTIONS) {
      expect(screen.getByText(option.label)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("radio", { name: /Hồng Tối/i }));
    expect(useUiStore.getState().theme).toBe("pink-dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme-id")).toBe("pink-dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("pink-dark");
  });
});
