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
  normalizeLegacyThemePreference,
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

describe("Folio Light/Dark Theme System & Legacy Migration", () => {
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
    document.documentElement.removeAttribute("data-palette");
    document.documentElement.style.colorScheme = "";
    useUiStore.setState({ theme: DEFAULT_THEME_ID });
  });

  it("exposes Light and Dark Folio themes with light as default and migrates legacy themes safely", () => {
    expect(DEFAULT_THEME_ID).toBe("light");
    expect(THEME_OPTIONS).toHaveLength(2);
    expect(THEME_OPTIONS.map((t) => t.id)).toEqual(["light", "dark"]);

    expect(normalizeLegacyThemePreference("blue-light")).toBe("light");
    expect(normalizeLegacyThemePreference("purple-light")).toBe("light");
    expect(normalizeLegacyThemePreference("pink-light")).toBe("light");
    expect(normalizeLegacyThemePreference("blue-dark")).toBe("dark");
    expect(normalizeLegacyThemePreference("purple-dark")).toBe("dark");
    expect(normalizeLegacyThemePreference("pink-dark")).toBe("dark");

    expect(resolveThemeId("purple-dark")).toBe("dark");
    expect(resolveThemeId("blue-light")).toBe("light");
    expect(resolveThemeId("invalid-theme")).toBe("light");
    expect(resolveThemeId(null)).toBe("light");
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
    expect(getOppositeModeTheme("purple-dark")).toBe("light");
    expect(getOppositeModeTheme("blue-light")).toBe("dark");

    const attrs = resolveThemeAttributes("pink-dark");
    expect(attrs).toEqual({
      themeId: "dark",
      mode: "dark",
      palette: "folio",
      themeColor: "#0C121D",
    });

    applyThemeAttributesToDocument("pink-dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme-id")).toBe("dark");
    expect(document.documentElement.getAttribute("data-palette")).toBe("folio");
  });

  it("ThemeMenuSublist renders Light/Dark controls, syncs radio state, and updates store + DOM + localStorage", () => {
    const onSelect = vi.fn();
    render(<ThemeMenuSublist onSelect={onSelect} />);

    const group = screen.getByRole("radiogroup", { name: "Chọn giao diện" });
    expect(group).toBeInTheDocument();

    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(2);

    const lightRadio = screen.getByRole("radio", { name: "Sáng" });
    expect(lightRadio).toHaveAttribute("aria-checked", "true");

    const darkRadio = screen.getByRole("radio", { name: "Tối" });
    fireEvent.click(darkRadio);

    expect(onSelect).toHaveBeenCalledWith("dark");
    expect(useUiStore.getState().theme).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme-id")).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(darkRadio).toHaveAttribute("aria-checked", "true");
    expect(lightRadio).toHaveAttribute("aria-checked", "false");
  });

  it("ThemePopoverButton renders direct Sáng/Tối controls without a dropdown", () => {
    render(<ThemePopoverButton showLabel />);

    expect(screen.getByRole("radiogroup", { name: "Chọn giao diện" })).toBeInTheDocument();
    const darkBtn = screen.getByRole("radio", { name: "Chế độ Tối" });
    fireEvent.click(darkBtn);

    expect(useUiStore.getState().theme).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("ThemeVisualCardsGrid renders 2 interactive preview cards for /settings and updates theme state", () => {
    render(<ThemeVisualCardsGrid />);

    for (const option of THEME_OPTIONS) {
      expect(screen.getByText(option.label)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("radio", { name: /Tối/i }));
    expect(useUiStore.getState().theme).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme-id")).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });
});
