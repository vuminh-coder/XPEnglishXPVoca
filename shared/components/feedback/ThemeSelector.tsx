"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Moon, Sun } from "lucide-react";
import {
  THEME_OPTIONS,
  ThemeId,
  ThemeOptionMeta,
  getThemeMeta,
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
 * 8-theme vertical list matching the reference menu layout:
 * Left 14px active indicator dot + signature colored Sun/Moon icon + label.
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
      className={`space-y-0.5 ${className}`}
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
            className={`w-full flex items-center gap-2 rounded-lg text-left transition-colors cursor-pointer ${
              compact ? "px-2 py-1.5 text-[0.78125rem]" : "px-2.5 py-2 text-[0.8125rem]"
            } ${
              isActive
                ? "bg-brand-tint text-main font-semibold"
                : "text-sub hover:bg-surface-hover hover:text-main font-medium"
            }`}
          >
            <span className="w-3.5 flex items-center justify-center shrink-0">
              {isActive && (
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-slate-900 dark:bg-white"
                />
              )}
            </span>
            <ThemeModeIcon
              option={option}
              className={compact ? "w-4 h-4" : "w-[1.0625rem] h-[1.0625rem]"}
              strokeWidth={1.9}
            />
            <span className="truncate">{option.label}</span>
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
 * Compact theme switcher popover for public pages, auth shells, onboarding, and focus studios.
 */
export function ThemePopoverButton({
  align = "right",
  showLabel = false,
  size = "md",
  variant = "surface",
  className = "",
}: ThemePopoverButtonProps) {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const activeId = resolveThemeId(theme);
  const activeMeta = getThemeMeta(activeId);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Tách gọn 4 bảng màu (Cơ bản, Tím, Hồng, Xanh) thành 2 hàng Sáng / Tối trực quan
  const lightOptions = THEME_OPTIONS.filter((opt) => opt.mode === "light");
  const darkOptions = THEME_OPTIONS.filter((opt) => opt.mode === "dark");
  const shortPaletteName: Record<ThemeOptionMeta["palette"], string> = {
    neutral: "Cơ bản",
    purple: "Tím",
    pink: "Hồng",
    blue: "Xanh",
  };

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const variantClass =
    variant === "pill"
      ? "bg-canvas-subtle hover:bg-surface-hover border border-theme rounded-full"
      : variant === "ghost"
        ? "bg-transparent hover:bg-surface-hover rounded-xl"
        : "bg-surface hover:bg-surface-hover border border-theme rounded-xl shadow-xs";

  const isDarkSurface = activeMeta.mode === "dark";

  const paletteLabelTone: Record<"neutral" | "purple" | "pink" | "blue", string> = isDarkSurface
    ? {
        neutral: "text-slate-200",
        purple: "text-purple-300",
        pink: "text-pink-300",
        blue: "text-blue-300",
      }
    : {
        neutral: "text-slate-700",
        purple: "text-purple-700",
        pink: "text-pink-600",
        blue: "text-blue-600",
      };

  const sizeClass =
    size === "sm"
      ? showLabel
        ? "h-8 px-2.5 text-xs gap-1.5"
        : "w-8 h-8"
      : showLabel
        ? "h-9 px-3 text-xs sm:text-sm gap-2"
        : "w-9 h-9";

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Đổi giao diện (hiện tại: ${activeMeta.label})`}
        title={`Giao diện: ${activeMeta.label}`}
        className={`inline-flex items-center justify-center font-semibold text-main transition-all cursor-pointer shrink-0 ${variantClass} ${sizeClass}`}
      >
        <ThemeModeIcon
          option={activeMeta}
          className={size === "sm" ? "w-4 h-4" : "w-[1.125rem] h-[1.125rem]"}
          strokeWidth={2}
        />
        {showLabel && (
          <>
            <span className="whitespace-nowrap">{activeMeta.label}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-muted-theme transition-transform duration-150 ${
                open ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className={`absolute top-full mt-2 w-[min(276px,calc(100vw-1.5rem))] p-2.5 rounded-2xl bg-surface border border-theme-strong shadow-[0_14px_34px_-10px_rgba(15,23,42,0.16)] dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)] z-[320] ${
              align === "left" ? "left-0" : "right-0"
            }`}
          >
            <div
              role="radiogroup"
              aria-label="Chọn giao diện"
              className="grid grid-cols-2 divide-x divide-theme"
            >
              {[
                { title: "Chế độ sáng", items: lightOptions },
                { title: "Chế độ tối", items: darkOptions },
              ].map((group, groupIndex) => (
                <div
                  key={group.title}
                  className={`space-y-1 ${groupIndex === 0 ? "pr-2" : "pl-2"}`}
                >
                  <div className="px-2 py-1 text-xs font-semibold text-muted-theme">
                    {group.title}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((option) => {
                      const isActive = activeId === option.id;
                      const labelTone = paletteLabelTone[option.palette];
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="radio"
                          aria-checked={isActive}
                          aria-label={option.label}
                          data-theme-option={option.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setTheme(option.id);
                            setOpen(false);
                          }}
                          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[0.8125rem] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                            isActive
                              ? "bg-brand-tint/80 font-semibold"
                              : "hover:bg-surface-hover font-medium"
                          } ${labelTone}`}
                        >
                          <ThemeModeIcon
                            option={option}
                            className="w-4 h-4 shrink-0"
                            strokeWidth={isActive ? 2.25 : 2}
                          />
                          <span className="truncate">
                            {shortPaletteName[option.palette]}
                          </span>
                          {isActive && (
                            <Check
                              className="w-3.5 h-3.5 ml-auto shrink-0 stroke-[2.5]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * 8-card visual preview grid for /settings showing realistic mini UI previews.
 */
export function ThemeVisualCardsGrid() {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const activeId = resolveThemeId(theme);

  return (
    <div
      role="radiogroup"
      aria-label="Chọn bảng màu giao diện"
      className="grid grid-cols-2 md:grid-cols-4 gap-3"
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
            className={`group relative text-left rounded-2xl p-2.5 border transition-all cursor-pointer flex flex-col gap-2.5 ${
              isActive
                ? "border-brand ring-2 ring-brand/25 bg-brand-tint/40 shadow-sm"
                : "border-theme bg-surface hover:border-theme-strong hover:bg-surface-hover"
            }`}
          >
            {/* Mini Live Surface Preview */}
            <div
              className="w-full h-20 rounded-xl p-2 flex flex-col justify-between overflow-hidden border"
              style={{
                backgroundColor: option.preview.canvas,
                borderColor: option.preview.border,
              }}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className="h-2 w-10 rounded-full opacity-80"
                  style={{ backgroundColor: option.preview.text }}
                />
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: option.preview.primary }}
                />
              </div>

              <div
                className="rounded-lg p-1.5 border flex items-center justify-between gap-1.5"
                style={{
                  backgroundColor: option.preview.surface,
                  borderColor: option.preview.border,
                }}
              >
                <div className="space-y-1 flex-1">
                  <div
                    className="h-1.5 w-3/4 rounded-full opacity-75"
                    style={{ backgroundColor: option.preview.text }}
                  />
                  <div
                    className="h-1.5 w-1/2 rounded-full"
                    style={{ backgroundColor: option.preview.subtle }}
                  />
                </div>
                <span
                  className="h-4 px-2 rounded-md shrink-0 inline-block"
                  style={{
                    backgroundColor: option.preview.primary,
                    borderBottom: `2px solid ${option.preview.primaryLip}`,
                  }}
                />
              </div>
            </div>

            {/* Label & Icon Footer */}
            <div className="flex items-center justify-between gap-1.5 px-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <ThemeModeIcon option={option} className="w-4 h-4" strokeWidth={2} />
                <span className="text-xs font-bold text-main truncate">
                  {option.label}
                </span>
              </div>
              {isActive && (
                <span className="w-4 h-4 rounded-full bg-brand text-white inline-flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
