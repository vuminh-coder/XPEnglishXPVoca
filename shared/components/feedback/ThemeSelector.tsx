"use client";

import React from "react";
import { Check, Moon, Sun } from "lucide-react";
import {
  THEME_OPTIONS,
  ThemeId,
  ThemeOptionMeta,
  resolveThemeId,
  useUiStore,
} from "@/stores/uiStore";

interface ThemeModeIconProps {
  option: ThemeOptionMeta;
  className?: string;
  strokeWidth?: number;
}

export function ThemeModeIcon({
  option,
  className = "w-4 h-4",
  strokeWidth = 2,
}: ThemeModeIconProps) {
  const Icon = option.icon === "moon" ? Moon : Sun;
  return (
    <Icon
      className={`${className} ${option.iconColorClass} shrink-0`}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}

interface ThemeMenuSublistProps {
  onSelect?: (themeId: ThemeId) => void;
  compact?: boolean;
  className?: string;
}

/**
 * Direct 2-option Light / Dark switcher for Sidebar & Header user menus (Rule #14: never hide 2 choices in a submenu).
 */
export function ThemeMenuSublist({
  onSelect,
  compact = false,
  className = "",
}: ThemeMenuSublistProps) {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const activeId = resolveThemeId(theme);

  return (
    <div
      role="radiogroup"
      aria-label="Chọn giao diện"
      className={`grid grid-cols-2 gap-1.5 ${className}`}
    >
      {THEME_OPTIONS.map((option) => {
        const isActive = activeId === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            data-theme-option={option.id}
            onClick={(e) => {
              e.stopPropagation();
              setTheme(option.id);
              onSelect?.(option.id);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
              compact ? "px-2 py-1.5 text-xs" : "px-2.5 py-2 text-xs"
            } ${
              isActive
                ? "bg-brand-tint border-brand-subtle text-brand-text font-semibold"
                : "bg-surface border-theme text-sub hover:bg-surface-hover hover:text-main font-medium"
            }`}
          >
            <ThemeModeIcon
              option={option}
              className="w-3.5 h-3.5"
              strokeWidth={isActive ? 2.2 : 1.9}
            />
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface ThemePopoverButtonProps {
  align?: "left" | "right";
  showLabel?: boolean;
  size?: "sm" | "md";
  variant?: "ghost" | "surface" | "pill";
  className?: string;
}

/**
 * Direct segmented Light/Dark theme switch for public pages & top headers (1-click, no dropdown required for 2 modes).
 */
export function ThemePopoverButton({
  align,
  showLabel = true,
  size = "sm",
  variant = "surface",
  className = "",
}: ThemePopoverButtonProps) {
  void align;
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const activeId = resolveThemeId(theme);

  const wrapperClass =
    variant === "pill"
      ? "rounded-full bg-canvas-subtle border border-theme p-0.5"
      : variant === "ghost"
        ? "rounded-lg bg-canvas-subtle/80 border border-theme p-0.5"
        : "rounded-lg bg-surface border border-theme p-0.5";

  const btnPadding =
    size === "sm"
      ? showLabel
        ? "h-7 px-2.5 text-xs gap-1.5"
        : "h-7 w-7"
      : showLabel
        ? "h-8 px-3 text-xs gap-1.5"
        : "h-8 w-8";

  return (
    <div
      role="radiogroup"
      aria-label="Chọn giao diện"
      className={`inline-flex items-center shrink-0 ${wrapperClass} ${className}`}
    >
      {THEME_OPTIONS.map((option) => {
        const isActive = activeId === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={`Chế độ ${option.label}`}
            data-theme-option={option.id}
            onClick={() => setTheme(option.id)}
            className={`inline-flex items-center justify-center rounded-md transition-colors cursor-pointer whitespace-nowrap ${btnPadding} ${
              isActive
                ? "bg-brand-tint text-brand-text font-semibold"
                : "text-sub hover:text-main font-medium"
            }`}
          >
            <ThemeModeIcon
              option={option}
              className="w-3.5 h-3.5"
              strokeWidth={isActive ? 2.2 : 1.9}
            />
            {showLabel && <span>{option.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

/**
 * 2-card Light / Dark visual preview selector for /settings.
 */
export function ThemeVisualCardsGrid() {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const activeId = resolveThemeId(theme);

  return (
    <div
      role="radiogroup"
      aria-label="Chọn chế độ hiển thị"
      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      {THEME_OPTIONS.map((option) => {
        const isActive = activeId === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            data-theme-card={option.id}
            onClick={() => setTheme(option.id)}
            className={`group relative text-left rounded-xl p-3 border transition-colors cursor-pointer flex flex-col gap-3 ${
              isActive
                ? "border-brand bg-brand-tint/45"
                : "border-theme bg-surface hover:border-theme-strong hover:bg-surface-hover"
            }`}
          >
            <div
              className="w-full h-24 rounded-lg p-2.5 flex flex-col justify-between overflow-hidden border"
              style={{
                backgroundColor: option.preview.canvas,
                borderColor: option.preview.border,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="h-2 w-16 rounded-sm opacity-80"
                  style={{ backgroundColor: option.preview.text }}
                />
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: option.preview.primary }}
                />
              </div>

              <div
                className="rounded-md p-2 border flex items-center justify-between gap-2"
                style={{
                  backgroundColor: option.preview.surface,
                  borderColor: option.preview.border,
                }}
              >
                <div className="space-y-1.5 flex-1">
                  <div
                    className="h-2 w-3/4 rounded-sm opacity-80"
                    style={{ backgroundColor: option.preview.text }}
                  />
                  <div
                    className="h-1.5 w-1/2 rounded-sm"
                    style={{ backgroundColor: option.preview.subtle }}
                  />
                </div>
                <span
                  className="h-5 w-10 rounded-md shrink-0 inline-block"
                  style={{
                    backgroundColor: option.preview.primary,
                    borderBottom: `2px solid ${option.preview.primaryLip}`,
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ThemeModeIcon option={option} className="w-4 h-4" strokeWidth={2} />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-main truncate">
                    {option.label}
                  </div>
                  <div className="text-xs text-sub truncate">
                    {option.description}
                  </div>
                </div>
              </div>
              {isActive && (
                <span className="w-5 h-5 rounded-full bg-brand text-white inline-flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 stroke-[2.6]" aria-hidden="true" />
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
