"use client";

import React from "react";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle, VariantAccentScheme } from "../types";

export interface BackpackProps {
  uid: string;
  accentScheme?: VariantAccentScheme;
  view?: OwlViewAngle;
}

/**
 * High-Luminance Contrast Palette for Backpack (`L* > 0.50` vs `#0b4ea2` body `L* ~ 0.08`):
 * - Highlight / Beginner (`Bé An`): Bright Fresh Study Mint (`#5ce0aa`) with warm gold buckles
 *   (eliminates dark forest green `#0e6b47` looking too close to dark cobalt body).
 * - Standard / Study Buddy (`Minh`): Bright Sunny Study Amber (`#f2b94b` / `#fde047`) with crisp white buckles.
 */
function resolveBackpackPalette(accentScheme?: VariantAccentScheme) {
  const { accent, highlight, neutral } = BRAND_COLOR_SYSTEM;

  if (accentScheme?.roleAccent === "highlight") {
    return {
      highlight: highlight.tint,
      main: highlight.bright,
      shade: highlight.base,
      rim: neutral.white,
      strap: highlight.bright,
      strapCore: highlight.tint,
      buckle: accent.base,
      stitch: neutral.white,
    };
  }

  return {
    highlight: accent.light,
    main: accent.base,
    shade: accent.mid,
    rim: accent.tint,
    strap: accent.base,
    strapCore: accent.light,
    buckle: neutral.white,
    stitch: accent.tint,
  };
}

export function BackpackRear({ uid, accentScheme, view = "front" }: BackpackProps) {
  const { accent, neutral } = BRAND_COLOR_SYSTEM;
  const isThreeQuarter = view === "three-quarter";
  const palette = resolveBackpackPalette(accentScheme);

  const leftWidth = isThreeQuarter ? 16 : 13.5;
  const rightWidth = isThreeQuarter ? 7.5 : 13.5;

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}_pack_body`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="52%" stopColor={palette.main} />
          <stop offset="100%" stopColor={palette.shade} />
        </linearGradient>
      </defs>

      {/* Left Side Pack Shell + Rounded Upper Dome clear above resting wings + Pocket Flap */}
      <path
        d={`M43 90 C${37 - leftWidth} 90 ${31 - leftWidth} 102 ${32 - leftWidth} 118 C${33 - leftWidth} 131 ${40 - leftWidth * 0.3} 138 46 137 Z`}
        fill={`url(#${uid}_pack_body)`}
        stroke={palette.shade}
        strokeWidth="1.2"
      />
      <path
        d={`M${36 - leftWidth * 0.72} 103 Q${33.5 - leftWidth * 0.75} 116 ${37 - leftWidth * 0.56} 130`}
        fill="none"
        stroke={palette.stitch}
        strokeWidth="1.4"
        strokeDasharray="2.2 2.2"
        opacity="0.92"
      />
      <circle cx={36 - leftWidth * 0.72} cy="101.5" r="2.2" fill={accent.tint} stroke={neutral.ink} strokeWidth="0.45" />

      {/* Right Side Pack Shell + Rounded Upper Dome */}
      <path
        d={`M117 90 C${123 + rightWidth} 90 ${129 + rightWidth} 102 ${128 + rightWidth} 118 C${127 + rightWidth} 131 ${120 + rightWidth * 0.3} 138 114 137 Z`}
        fill={`url(#${uid}_pack_body)`}
        stroke={palette.shade}
        strokeWidth="1.2"
      />
      <path
        d={`M121 118 C${124 + rightWidth} 120 ${124 + rightWidth} 132 ${119 + rightWidth * 0.35} 137 L114 137 Z`}
        fill={palette.shade}
        opacity="0.45"
      />
    </g>
  );
}

/**
 * High-Contrast Shoulder Harness Straps cleanly separated from dark blue body feathers.
 */
export function BackpackStraps({
  accentScheme,
  view = "front",
}: {
  accentScheme?: VariantAccentScheme;
  view?: OwlViewAngle;
}) {
  const { primary } = BRAND_COLOR_SYSTEM;
  const isThreeQuarter = view === "three-quarter";
  const palette = resolveBackpackPalette(accentScheme);

  const leftD = `M${isThreeQuarter ? 46.5 : 43.0} 94 C${isThreeQuarter ? 45.5 : 42.0} 107 ${isThreeQuarter ? 44.0 : 40.0} 118 ${isThreeQuarter ? 42.0 : 38.0} 128`;
  const rightD = `M${isThreeQuarter ? 116.0 : 117.0} 94 C${isThreeQuarter ? 117.0 : 118.0} 107 ${isThreeQuarter ? 118.0 : 120.0} 118 ${isThreeQuarter ? 119.0 : 122.0} 128`;

  return (
    <g>
      <path
        d={leftD}
        fill="none"
        stroke={primary.coreShadow}
        strokeWidth="5.4"
        strokeLinecap="round"
        opacity="0.34"
      />
      <path
        d={leftD}
        fill="none"
        stroke={palette.strap}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d={leftD}
        fill="none"
        stroke={palette.strapCore}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />
      <rect
        x={isThreeQuarter ? 42.0 : 38.4}
        y="111.5"
        width="5.0"
        height="3.2"
        rx="1.0"
        fill={palette.buckle}
      />

      <path
        d={rightD}
        fill="none"
        stroke={primary.coreShadow}
        strokeWidth={isThreeQuarter ? 4.4 : 5.4}
        strokeLinecap="round"
        opacity="0.34"
      />
      <path
        d={rightD}
        fill="none"
        stroke={palette.strap}
        strokeWidth={isThreeQuarter ? 3.4 : 4.2}
        strokeLinecap="round"
      />
      <path
        d={rightD}
        fill="none"
        stroke={palette.strapCore}
        strokeWidth={isThreeQuarter ? 1.4 : 1.8}
        strokeLinecap="round"
        opacity="0.82"
      />
      <rect
        x={isThreeQuarter ? 115.6 : 116.8}
        y="111.5"
        width="4.8"
        height="3.2"
        rx="1.0"
        fill={palette.buckle}
      />
    </g>
  );
}
