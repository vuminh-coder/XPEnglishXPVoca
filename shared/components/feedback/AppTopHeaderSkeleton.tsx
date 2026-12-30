"use client";

import React from "react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "./ShimmerSkeleton";

export interface AppTopHeaderSkeletonProps {
  /** Extra classes on root bar (e.g. "lg:hidden" when page only shows AppTopHeader on mobile/tablet) */
  className?: string;
  /** Nav tab presentation matching HeaderPillContainer ("pill") vs Suite underline tabs ("underline") */
  pillVariant?: "pill" | "underline";
  /** Width utility classes for desktop nav tabs (hidden below sm unless showBack is set) */
  tabWidths?: string[];
  /** Hide specific tab index on sm..md using hidden sm:inline-flex -> hidden md:inline-flex */
  hideOnSmallIndices?: number[];
  /** Hide specific tab index below lg using hidden lg:inline-flex */
  hideOnMediumIndices?: number[];
  /** Render back arrow skeleton instead of hamburger + <sm brand logo */
  showBack?: boolean;
  /** Desktop search input (lg:flex) */
  showDesktopSearch?: boolean;
  /** Mobile/tablet search icon trigger (lg:hidden, or flex when hideDesktopInput) */
  showMobileSearch?: boolean;
  /** Custom icon replacement in mobile search slot (e.g. Share2 / PenSquare) */
  mobileCustomSearchIcon?: boolean;
  /** Right-side desktop CTA width utility (hidden sm:flex) */
  rightDesktopCtaWidth?: string;
  /** Right-side desktop secondary chip width utilities (hidden sm:flex) */
  rightDesktopExtraWidths?: string[];
  /** Right-side mobile action pill (sm:hidden) */
  rightMobilePillWidth?: string;
  /** Render Streak 🔥 & Coins chips matching AppTopHeader showGamificationStats */
  showGamificationStats?: boolean;
  /** Hide coins chip below sm if needed */
  showMobileAvatar?: boolean;
}

/**
 * 1:1 Structural Skeleton matching `shared/components/layout/AppTopHeader.tsx` across `<sm`, `sm..md`, and `lg+`.
 * Prevents layout shift, phantom desktop/mobile controls, and height/border mismatches across route `loading.tsx`.
 */
export function AppTopHeaderSkeleton({
  className = "",
  pillVariant = "pill",
  tabWidths = [],
  hideOnSmallIndices = [],
  hideOnMediumIndices = [],
  showBack = false,
  showDesktopSearch = false,
  showMobileSearch = false,
  mobileCustomSearchIcon = false,
  rightDesktopCtaWidth,
  rightDesktopExtraWidths = [],
  rightMobilePillWidth,
  showGamificationStats = false,
  showMobileAvatar = true,
}: AppTopHeaderSkeletonProps) {
  return (
    <div
      className={`w-full h-[50px] sm:h-14 bg-navbar backdrop-blur-md px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-1.5 sm:gap-4 select-none shrink-0 border-b border-theme shadow-[0_1px_3px_rgba(15,23,42,0.03)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] sticky top-0 z-30 ${className}`}
    >
      {/* Left Section: Hamburger / Back + Mobile Logo + Nav Switcher */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <div
          className={`${
            showBack ? "" : "lg:hidden "
          }w-9 h-9 sm:w-10 sm:h-10 rounded-full sm:rounded-xl shrink-0 sm:bg-canvas-subtle sm:border sm:border-theme flex items-center justify-center`}
        >
          <ShimmerBox className="w-4.5 h-4.5 rounded-md" />
        </div>

        {!showBack && (
          <div className="sm:hidden flex items-center gap-1 shrink-0">
            <ShimmerText className="h-4 w-28" />
          </div>
        )}

        {tabWidths.length > 0 && (
          <div className={showBack ? "flex items-center gap-2 sm:gap-3 min-w-0" : "hidden sm:flex items-center gap-2 sm:gap-3 min-w-0"}>
            {pillVariant === "pill" ? (
              <div className="p-0.5 sm:p-1 rounded-xl bg-canvas-subtle border border-theme inline-flex items-center gap-0.5 shrink-0">
                {tabWidths.map((w, idx) => {
                  const isHiddenMed = hideOnMediumIndices.includes(idx);
                  const isHiddenSmall = hideOnSmallIndices.includes(idx);
                  const visClass = isHiddenMed
                    ? "hidden lg:flex"
                    : isHiddenSmall
                    ? "hidden md:flex"
                    : "flex";
                  return (
                    <div
                      key={idx}
                      className={`${visClass} h-7 sm:h-7.5 px-2.5 sm:px-3 rounded-lg shrink-0 items-center justify-center ${
                        idx === 0 ? "bg-surface shadow-2xs" : ""
                      }`}
                    >
                      <ShimmerText
                        className={`h-3.5 ${w} ${idx === 0 ? "" : "opacity-75"}`}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="inline-flex items-center gap-5 shrink-0">
                {tabWidths.map((w, idx) => {
                  const isHiddenSmall = hideOnSmallIndices.includes(idx);
                  return (
                    <div
                      key={idx}
                      className={`${
                        isHiddenSmall ? "hidden md:inline-flex" : "inline-flex"
                      } h-9 items-center`}
                    >
                      <ShimmerText className={`h-4 ${w}`} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Section: Search, CTAs, Gamification & Mobile Avatar */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {showDesktopSearch && (
          <ShimmerBox className="w-44 sm:w-56 lg:w-64 xl:w-72 h-9 rounded-xl hidden lg:flex" />
        )}

        {(showMobileSearch || mobileCustomSearchIcon) && (
          <ShimmerBox className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full sm:rounded-xl shrink-0" />
        )}

        {(rightDesktopCtaWidth || rightDesktopExtraWidths.length > 0) && (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {rightDesktopExtraWidths.map((w, idx) => (
              <div
                key={idx}
                className={`h-8.5 ${w} rounded-xl bg-surface-input border border-theme px-2.5 flex items-center justify-center`}
              >
                <ShimmerText className="h-3.5 w-full" />
              </div>
            ))}
            {rightDesktopCtaWidth && (
              <div
                className={`h-8.5 sm:h-9 ${rightDesktopCtaWidth} rounded-full bg-brand-tint border border-brand-subtle px-3.5 flex items-center justify-center`}
              >
                <ShimmerText className="h-3.5 w-full bg-brand/20" />
              </div>
            )}
          </div>
        )}

        {rightMobilePillWidth && (
          <div className="sm:hidden flex items-center gap-1.5 shrink-0">
            <ShimmerBox
              className={`h-8 ${rightMobilePillWidth} ${
                /\brounded(?:$|-)/.test(rightMobilePillWidth) ? "" : "rounded-xl"
              }`.trim()}
            />
          </div>
        )}

        {showGamificationStats && (
          <div className="flex items-center gap-1.5 shrink-0">
            <ShimmerBox className="h-8 sm:h-9 w-12 sm:w-14 rounded-xl" />
            <ShimmerBox className="h-8 sm:h-9 w-14 sm:w-16 rounded-xl hidden sm:flex" />
          </div>
        )}

        {showMobileAvatar && (
          <div className="lg:hidden w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0">
            <ShimmerCircle size="w-7 h-7 sm:w-8.5 sm:h-8.5" />
          </div>
        )}
      </div>
    </div>
  );
}
