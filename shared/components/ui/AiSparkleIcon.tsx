"use client";

import React, { useId } from "react";

export interface AiSparkleAvatarProps {
  label?: string;
  isActive?: boolean;
  size?: "sm" | "md";
  iconClassName?: string;
  className?: string;
}

/**
 * Shared 4-point AI sparkle diamond emblem used across AI Conversation and AI Tutor surfaces.
 */
export function AiSparkleAvatar({
  label = "AI Tutor",
  isActive = false,
  size = "md",
  iconClassName,
  className = "",
}: AiSparkleAvatarProps) {
  const gradId = useId();
  const dimClass = size === "sm" ? "w-7 h-7" : "w-9 h-9";
  const resolvedSizeClass = iconClassName ?? dimClass;

  return (
    <div
      data-testid="ai-sparkle-avatar"
      title={label}
      className={`${resolvedSizeClass} flex items-center justify-center shrink-0 select-none overflow-visible ${className}`}
    >
      <svg
        viewBox="1 1.5 22 21"
        fill="none"
        aria-hidden="true"
        className={`${resolvedSizeClass} overflow-visible transition-transform duration-300 ${
          isActive ? "scale-110 animate-pulse" : ""
        }`}
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="2"
            y1="21.5"
            x2="22"
            y2="2.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0%"
              className="text-brand-text"
              stopColor="currentColor"
            />
            <stop
              offset="55%"
              className="text-brand-hover"
              stopColor="currentColor"
            />
            <stop
              offset="100%"
              className="text-ai-accent"
              stopColor="currentColor"
            />
          </linearGradient>
        </defs>
        <path
          d="M10.5 4.5C10.9 10.1 13.4 12.6 19 13C13.4 13.4 10.9 15.9 10.5 21.5C10.1 15.9 7.6 13.4 2 13C7.6 12.6 10.1 10.1 10.5 4.5Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M19 2.5C19.15 4.5 20 5.35 22 5.5C20 5.65 19.15 6.5 19 8.5C18.85 6.5 18 5.65 16 5.5C18 5.35 18.85 4.5 19 2.5Z"
          fill={`url(#${gradId})`}
          opacity="0.92"
        />
      </svg>
    </div>
  );
}
