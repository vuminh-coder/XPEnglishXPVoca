"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle, VariantAccentScheme } from "../types";

export interface MagnifyingGlassProps {
  uid: string;
  accentScheme?: VariantAccentScheme;
  isInspecting?: boolean;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

/**
 * Explorer Magnifying Glass (`viewBox 160x180`).
 * Held cleanly beside outer right cheek `(140, 74)` pointing into study scene
 * without ever occluding either eye or beak.
 */
export function MagnifyingGlass({
  uid,
  accentScheme,
  isInspecting = false,
  view = "front",
  shouldAnimate,
}: MagnifyingGlassProps) {
  const { primary, secondary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const xShift = view === "three-quarter" ? -2 : 0;

  const rimColor = accentScheme?.trimDark ?? accent.deep;
  const rimHighlight = accentScheme?.trimTone ?? accent.base;

  return (
    <g transform={`translate(${141 + xShift}, 76)`}>
      <motion.g
        animate={
          shouldAnimate && isInspecting
            ? { rotate: [-10, 8, -10], y: [0, -3.5, 0] }
            : undefined
        }
        transition={{ duration: 2.0, repeat: Infinity, ease: [0.37, 0, 0.63, 1] }}
        style={{ originX: 0.3, originY: 0.8, transformBox: "fill-box" }}
      >
      <defs>
        <linearGradient id={`${uid}_mag_rim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={rimHighlight} />
          <stop offset="100%" stopColor={rimColor} />
        </linearGradient>
      </defs>

      {/* Handle gripping cleanly into right wing tip */}
      <rect
        x="-3"
        y="10"
        width="5.2"
        height="17"
        rx="2.6"
        transform="rotate(24 0 11)"
        fill={neutral.charcoal}
      />
      <rect
        x="-2.8"
        y="10.5"
        width="5.6"
        height="3.5"
        rx="1.2"
        transform="rotate(24 0 11)"
        fill={rimHighlight}
      />

      {/* Recessed rim drop shadow */}
      <circle cx="1.5" cy="2" r="13.2" fill={primary.coreShadow} opacity="0.16" />

      {/* Optical Translucent Lens Glass */}
      <circle
        cx="0"
        cy="0"
        r="11.2"
        fill={secondary.tint}
        fillOpacity="0.46"
        stroke={`url(#${uid}_mag_rim)`}
        strokeWidth="3.4"
      />
      <circle
        cx="0"
        cy="0"
        r="9.4"
        fill="none"
        stroke={neutral.white}
        strokeWidth="1"
        opacity="0.55"
      />
      {/* Lens Specular Glare Arc */}
      <path
        d="M-6.5 -4.5 Q-2.5 -8.5 3 -6.5"
        fill="none"
        stroke={neutral.white}
        strokeWidth="2.3"
        strokeLinecap="round"
        opacity="0.88"
      />
      </motion.g>
    </g>
  );
}
