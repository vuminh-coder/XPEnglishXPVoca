"use client";

import React from "react";

/**
 * Calm structural wrappers replacing multi-section stagger fade-up motion.
 * Preserves public exports across routes while limiting animation to one purposeful moment.
 */
export const containerVariants = {
  hidden: { opacity: 1 },
  show: { opacity: 1 },
};

export const itemVariants = {
  hidden: { opacity: 1, y: 0, scale: 1 },
  show: { opacity: 1, y: 0, scale: 1 },
};

export interface PageEntranceWrapperProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  suppressHydrationWarning?: boolean;
}

export function PageEntranceWrapper({
  children,
  className = "",
  id,
  style,
  suppressHydrationWarning,
}: PageEntranceWrapperProps) {
  return (
    <div
      id={id}
      style={style}
      suppressHydrationWarning={suppressHydrationWarning}
      className={className}
    >
      {children}
    </div>
  );
}

export function MotionItem({
  children,
  className = "",
  id,
  style,
}: PageEntranceWrapperProps) {
  return (
    <div id={id} style={style} className={className}>
      {children}
    </div>
  );
}
