"use client";

import React from "react";

interface ShimmerProps {
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * High-End Shimmer Box with 60fps linear wave gradient animation
 */
export function ShimmerBox({ className = "", style, children }: ShimmerProps) {
  return (
    <div
      style={style}
      className={`relative overflow-hidden bg-slate-200/80 dark:bg-slate-800/80 rounded-lg before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent ${className}`}
    >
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
      className={`relative overflow-hidden rounded-full shrink-0 bg-slate-200/80 dark:bg-slate-800/80 before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent ${resolvedSize} ${className}`}
    />
  );
}

/**
 * Text line Shimmer element with rounded pill shape
 */
export function ShimmerText({
  className = "h-4 w-24",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={style}
      className={`relative overflow-hidden rounded-md bg-slate-200/80 dark:bg-slate-800/80 before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent ${className}`}
    />
  );
}
