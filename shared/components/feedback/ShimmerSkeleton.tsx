"use client";

import React from "react";

interface ShimmerProps {
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const DEFAULT_BONE_BG = "bg-slate-900/[0.11] dark:bg-slate-100/[0.13]";
const SHIMMER_SWEEP_BASE =
  "relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/55 dark:before:via-white/10 before:to-transparent";

function resolveBoneClasses(
  className: string,
  defaultRounding: string
): string {
  const hasCustomBg = /(?:^|\s)(?:[a-z0-9-]+:)*bg-(?!gradient-)/.test(
    className
  );
  const hasCustomRounding = /\brounded(?:$|-)/.test(className);
  return [
    SHIMMER_SWEEP_BASE,
    hasCustomBg ? "" : DEFAULT_BONE_BG,
    hasCustomRounding ? "" : defaultRounding,
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * High-End Shimmer Box with 60fps linear wave gradient animation.
 */
export function ShimmerBox({ className = "", style, children }: ShimmerProps) {
  return (
    <div style={style} className={resolveBoneClasses(className, "rounded-lg")}>
      {children}
    </div>
  );
}

/**
 * Circular Shimmer element for Avatars, Badges, and round Icons.
 * Automatically avoids Tailwind v4 cascade collision when custom width/height classes are passed via className.
 */
export function ShimmerCircle({
  className = "",
  size = "w-10 h-10",
  style,
}: {
  className?: string;
  size?: string;
  style?: React.CSSProperties;
}) {
  const hasExplicitDimensions = /\b(?:w-|h-|size-)/.test(className);
  const resolvedSize = hasExplicitDimensions ? "" : size;
  return (
    <div
      style={style}
      className={resolveBoneClasses(
        `rounded-full shrink-0 ${resolvedSize} ${className}`.trim(),
        "rounded-full"
      )}
    />
  );
}

/**
 * Text line Shimmer element with crisp ink-alpha contrast on white cards and subtle paper wells.
 */
export function ShimmerText({
  className = "h-4 w-24",
  style,
  as: Component = "div",
}: {
  className?: string;
  style?: React.CSSProperties;
  as?: "div" | "span";
}) {
  const inlineClass =
    Component === "span" && !/\b(?:inline|inline-block|block|flex|inline-flex)\b/.test(className)
      ? `inline-block ${className}`.trim()
      : className;
  return (
    <Component style={style} className={resolveBoneClasses(inlineClass, "rounded-md")} />
  );
}
