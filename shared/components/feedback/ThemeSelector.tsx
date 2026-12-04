"use client";

import React from "react";
import { Check, ChevronDown, Monitor, Moon, Sun } from "lucide-react";
import {
  THEME_MODES,
  THEME_PALETTES,
  ThemeMode,
  ThemeOptionMeta,
  ThemePalette,
  ThemePreferenceState,
  getThemePaletteMeta,
  useUiStore,
} from "@/stores/uiStore";

interface ThemeModeIconProps {
  mode?: ThemeMode;
  option?: ThemeOptionMeta;
  className?: string;
  strokeWidth?: number;
}

export function ThemeModeIcon({
  mode,
  option,
  className = "w-4 h-4",
  strokeWidth = 2,
}: ThemeModeIconProps) {
  const effectiveMode: ThemeMode = mode ?? option?.mode ?? "light";
  const Icon =
    effectiveMode === "dark" ? Moon : effectiveMode === "system" ? Monitor : Sun;
  return (
    <Icon
      className={`${className} text-current shrink-0`}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}

interface PaletteSwatchDotProps {
  palette: ThemePalette;
  resolvedTheme: "light" | "dark";
  className?: string;
}

function PaletteSwatchDot({
  palette,
  resolvedTheme,
  className = "w-3 h-3",
}: PaletteSwatchDotProps) {
  return (
    <span
      data-theme={resolvedTheme}
      data-palette={palette}
      aria-hidden="true"
      className={`${className} rounded-full shrink-0 inline-block border border-[var(--color-control-border)]`}
      style={{ backgroundColor: "var(--primary-400)" }}
    />
  );
}

interface ThemeMenuSublistProps {
  onSelect?: (pref: ThemePreferenceState) => void;
  compact?: boolean;
  className?: string;
}

/**
 * Grouped theme selector (Mode segmented row + 2x2 Palette grid) for Sidebar & Header avatar menus.
 */
export function ThemeMenuSublist({
  onSelect,
  compact = false,
  className = "",
}: ThemeMenuSublistProps) {
  const mode = useUiStore((state) => state.mode);
  const palette = useUiStore((state) => state.palette);
  const resolvedTheme = useUiStore((state) => state.resolvedTheme);
  const setThemeMode = useUiStore((state) => state.setThemeMode);
  const setThemePalette = useUiStore((state) => state.setThemePalette);

  const modeBtnClass = compact ? "min-h-8 px-1.5 text-xs" : "min-h-9 px-2 text-xs";
  const paletteBtnClass = compact
    ? "min-h-8 px-1.5 py-1 text-xs"
    : "min-h-9 px-2.5 py-1.5 text-xs";

  return (
    <div className={`space-y-2.5 ${className}`}>
      <div className="space-y-1">
        <span className="block px-0.5 text-xs font-medium text-muted-theme">
          Chế độ
        </span>
        <div
          role="radiogroup"
          aria-label="Chế độ"
          className="grid grid-cols-3 gap-1"
        >
          {THEME_MODES.map((option) => {
            const isActive = mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                aria-label={option.label}
                data-theme-mode={option.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setThemeMode(option.id);
                  onSelect?.({ mode: option.id, palette });
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-1 ${modeBtnClass} ${
                  isActive
                    ? "border-2 border-[var(--color-primary)] bg-brand-tint text-brand-text font-semibold"
                    : "border border-[var(--color-control-border)] bg-surface text-sub hover:bg-surface-hover hover:text-main font-medium"
                }`}
              >
                <ThemeModeIcon
                  mode={option.id}
                  className="w-3.5 h-3.5"
                  strokeWidth={isActive ? 2.2 : 1.85}
                />
                <span>{option.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1">
        <span className="block px-0.5 text-xs font-medium text-muted-theme">
          Màu chủ đạo
        </span>
        <div
          role="radiogroup"
          aria-label="Màu chủ đạo"
          className="grid grid-cols-2 gap-1.5"
        >
          {THEME_PALETTES.map((option) => {
            const isActive = palette === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                aria-label={option.label}
                data-theme-palette={option.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setThemePalette(option.id);
                  onSelect?.({ mode, palette: option.id });
                }}
                className={`flex items-center justify-between gap-1 rounded-lg transition-colors cursor-pointer min-w-0 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-1 ${paletteBtnClass} ${
                  isActive
                    ? "border-2 border-[var(--color-primary)] bg-brand-tint text-brand-text font-semibold"
                    : "border border-[var(--color-control-border)] bg-surface text-sub hover:bg-surface-hover hover:text-main font-medium"
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <PaletteSwatchDot
                    palette={option.id}
                    resolvedTheme={resolvedTheme}
                    className="w-3 h-3"
                  />
                  <span className="truncate">{option.label}</span>
                </span>
                {isActive && (
                  <Check
                    className="w-3.5 h-3.5 text-brand-text shrink-0"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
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
 * Header & Landing selector:
 * - Desktop (`showLabel !== false`): quick mode radios + compact palette popover.
 * - Mobile (`showLabel === false`): single compact trigger opening mode + palette menu.
 */
export function ThemePopoverButton({
  align = "right",
  showLabel = true,
  size = "sm",
  variant = "surface",
  className = "",
}: ThemePopoverButtonProps) {
  const mode = useUiStore((state) => state.mode);
  const palette = useUiStore((state) => state.palette);
  const resolvedTheme = useUiStore((state) => state.resolvedTheme);
  const setThemeMode = useUiStore((state) => state.setThemeMode);
  const setThemePalette = useUiStore((state) => state.setThemePalette);
  const activePaletteMeta = getThemePaletteMeta(palette);

  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const wrapperClass =
    variant === "pill"
      ? "rounded-full bg-canvas-subtle border border-theme p-0.5"
      : variant === "ghost"
        ? "rounded-lg bg-canvas-subtle/80 border border-theme p-0.5"
        : "rounded-lg bg-surface border border-theme p-0.5";

  const btnPadding =
    size === "md" ? "min-h-8 h-8 px-2.5 text-xs gap-1.5" : "min-h-8 h-8 px-2 text-xs gap-1";

  const alignClass = align === "left" ? "left-0" : "right-0";

  if (!showLabel) {
    return (
      <div ref={containerRef} className={`relative inline-flex shrink-0 ${className}`}>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label="Chọn giao diện"
          className="h-9 min-w-9 px-2 rounded-lg border border-[var(--color-control-border)] bg-surface hover:bg-surface-hover text-main inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
        >
          <ThemeModeIcon
            mode={mode === "system" ? resolvedTheme : mode}
            className="w-4 h-4 text-brand-text"
            strokeWidth={2}
          />
          <PaletteSwatchDot
            palette={palette}
            resolvedTheme={resolvedTheme}
            className="w-2.5 h-2.5"
          />
        </button>

        {isOpen && (
          <div
            role="dialog"
            aria-label="Giao diện"
            className={`absolute ${alignClass} top-full mt-2 w-68 max-w-[calc(100vw-1.5rem)] max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain p-3 rounded-2xl bg-surface border border-theme-strong shadow-lg z-[var(--z-dropdown)] space-y-2`}
          >
            <div className="text-xs font-semibold text-main">Giao diện</div>
            <ThemeMenuSublist compact />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center gap-1.5 shrink-0 ${className}`}
    >
      <div
        role="radiogroup"
        aria-label="Chế độ"
        className={`inline-flex items-center shrink-0 ${wrapperClass}`}
      >
        {THEME_MODES.map((option) => {
          const isActive = mode === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-label={`Chế độ ${option.label}`}
              data-theme-mode={option.id}
              onClick={() => setThemeMode(option.id)}
              className={`inline-flex items-center justify-center rounded-md transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-1 ${btnPadding} ${
                isActive
                  ? "bg-brand-tint text-brand-text font-semibold"
                  : "text-sub hover:text-main font-medium"
              }`}
            >
              <ThemeModeIcon
                mode={option.id}
                className="w-3.5 h-3.5"
                strokeWidth={isActive ? 2.2 : 1.9}
              />
              <span>{option.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label={`Màu chủ đạo: ${activePaletteMeta.label}`}
          className="h-9 px-2.5 rounded-lg border border-[var(--color-control-border)] bg-surface hover:bg-surface-hover text-main text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
        >
          <PaletteSwatchDot
            palette={palette}
            resolvedTheme={resolvedTheme}
            className="w-3 h-3"
          />
          <span>{activePaletteMeta.label}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-sub transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <div
            role="dialog"
            aria-label="Màu chủ đạo"
            className={`absolute ${alignClass} top-full mt-2 w-56 max-h-[calc(100dvh-4.5rem)] overflow-y-auto p-2.5 rounded-2xl bg-surface border border-theme-strong shadow-lg z-[var(--z-dropdown)] space-y-2`}
          >
            <div className="px-0.5 text-xs font-semibold text-main">
              Màu chủ đạo
            </div>
            <div
              role="radiogroup"
              aria-label="Màu chủ đạo"
              className="space-y-1"
            >
              {THEME_PALETTES.map((option) => {
                const isActive = palette === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    data-theme-palette={option.id}
                    onClick={() => {
                      setThemePalette(option.id);
                      setIsOpen(false);
                    }}
                    className={`w-full min-h-8 px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-1 ${
                      isActive
                        ? "border-2 border-[var(--color-primary)] bg-brand-tint text-brand-text font-semibold"
                        : "border border-transparent text-main hover:bg-surface-hover font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <PaletteSwatchDot
                        palette={option.id}
                        resolvedTheme={resolvedTheme}
                        className="w-3 h-3"
                      />
                      <span className="truncate">{option.label}</span>
                    </span>
                    {isActive && (
                      <Check
                        className="w-3.5 h-3.5 text-brand-text shrink-0"
                        strokeWidth={2.4}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Settings full selector:
 * - Part 1: Chế độ (Sáng | Tối | Theo thiết bị)
 * - Part 2: Màu chủ đạo (4 large live preview cards driven purely by 2-layer CSS tokens)
 */
export function ThemeVisualCardsGrid() {
  const mode = useUiStore((state) => state.mode);
  const palette = useUiStore((state) => state.palette);
  const resolvedTheme = useUiStore((state) => state.resolvedTheme);
  const setThemeMode = useUiStore((state) => state.setThemeMode);
  const setThemePalette = useUiStore((state) => state.setThemePalette);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-sm font-semibold text-main">Chế độ</h3>
          {mode === "system" && (
            <span className="text-xs text-sub">
              Đang áp dụng {resolvedTheme === "dark" ? "chế độ tối" : "chế độ sáng"} theo thiết bị
            </span>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label="Chế độ"
          className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-canvas-subtle border border-theme"
        >
          {THEME_MODES.map((option) => {
            const isActive = mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                aria-label={option.label}
                data-settings-mode={option.id}
                onClick={() => setThemeMode(option.id)}
                className={`min-h-9 px-2.5 py-2 rounded-lg text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-1 ${
                  isActive
                    ? "bg-surface border-2 border-[var(--color-primary)] text-brand-text font-semibold shadow-2xs"
                    : "border border-transparent text-sub hover:text-main hover:bg-surface-hover font-medium"
                }`}
              >
                <ThemeModeIcon
                  mode={option.id}
                  className="w-4 h-4"
                  strokeWidth={isActive ? 2.2 : 1.9}
                />
                <span className="truncate">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        <div>
          <h3 className="text-sm font-semibold text-main">Màu chủ đạo</h3>
          <p className="text-xs text-sub mt-0.5">
            Chọn bảng màu nhấn trên toàn ứng dụng; các màu đúng, chú ý và báo lỗi luôn giữ cố định để dễ phân biệt.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Màu chủ đạo"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {THEME_PALETTES.map((option) => {
            const isActive = palette === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                aria-label={option.label}
                data-theme-palette-card={option.id}
                onClick={() => setThemePalette(option.id)}
                className={`group relative text-left rounded-xl p-3 transition-colors cursor-pointer flex flex-col gap-3 min-h-24 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 ${
                  isActive
                    ? "border-2 border-[var(--color-primary)] bg-brand-tint/45"
                    : "border border-[var(--color-control-border)] bg-surface hover:border-theme-strong hover:bg-surface-hover"
                }`}
              >
                {/* Live Mini Preview Canvas scoped with active mode + palette tokens */}
                <div
                  data-theme={resolvedTheme}
                  data-palette={option.id}
                  aria-hidden="true"
                  className="w-full h-24 rounded-lg p-2 flex gap-2 overflow-hidden border border-theme bg-canvas"
                >
                  <div className="w-10 rounded-md bg-sidebar border border-theme p-1.5 flex flex-col justify-between shrink-0">
                    <span className="h-1.5 w-full rounded-sm bg-brand" />
                    <div className="space-y-1">
                      <span className="block h-1.5 w-full rounded-sm bg-brand-tint border border-brand-subtle" />
                      <span className="block h-1.5 w-3/4 rounded-sm bg-canvas-subtle" />
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="h-2 w-16 rounded-sm bg-main/75" />
                      <span className="h-2.5 w-2.5 rounded-full bg-brand shrink-0" />
                    </div>

                    <div className="rounded-md p-2 border border-theme bg-surface flex items-center justify-between gap-2">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <span className="block h-2 w-3/4 rounded-sm bg-main/80" />
                        <span className="block h-1.5 w-1/2 rounded-sm bg-canvas-subtle" />
                      </div>
                      <span className="h-5 w-10 rounded-md shrink-0 inline-block bg-brand border-b-2 border-brand-lip" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <PaletteSwatchDot
                      palette={option.id}
                      resolvedTheme={resolvedTheme}
                      className="w-3.5 h-3.5"
                    />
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
                    <span className="w-5 h-5 rounded-full bg-brand text-[var(--color-primary-contrast)] inline-flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[2.6]" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
