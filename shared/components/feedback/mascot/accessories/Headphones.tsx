"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle, VariantAccentScheme } from "../types";

export interface HeadphonesProps {
  uid: string;
  accentScheme?: VariantAccentScheme;
  showMic?: boolean;
  isPulsing?: boolean;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

/**
 * Head-Anchored Studio Headphones (`viewBox 160x180`).
 * Arch sweeps gracefully atop cranium behind ear tufts; dual thick cushioned cups hug cheeks;
 * sleek flip-down boom mic appears selectively during `recording` / `listening`.
 */
export function Headphones({
  uid,
  accentScheme,
  showMic = false,
  isPulsing = false,
  view = "front",
  shouldAnimate,
}: HeadphonesProps) {
  const { primary, secondary, accent, highlight, neutral } = BRAND_COLOR_SYSTEM;
  const isThreeQuarter = view === "three-quarter";

  const bandTone = accentScheme?.trimTone ?? accent.base;
  const bandDark = accentScheme?.trimDark ?? accent.deep;
  const cupLight = accentScheme?.trimHighlight ?? accent.light;

  const leftEarX = isThreeQuarter ? 35 : 32;
  const rightEarX = isThreeQuarter ? 126 : 128;

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}_hp_band`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={bandDark} />
          <stop offset="50%" stopColor={neutral.charcoal} />
          <stop offset="100%" stopColor={bandDark} />
        </linearGradient>
        <linearGradient id={`${uid}_hp_cup`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={cupLight} />
          <stop offset="55%" stopColor={bandTone} />
          <stop offset="100%" stopColor={bandDark} />
        </linearGradient>
      </defs>

      {/* Padded Overhead Headband Arch hugging skull cleanly */}
      <path
        d={`M${leftEarX + 1} 50 C${leftEarX - 3} 14 55 12 80 12 C105 12 ${rightEarX + 3} 14 ${rightEarX - 1} 50`}
        fill="none"
        stroke={`url(#${uid}_hp_band)`}
        strokeWidth="5.8"
        strokeLinecap="round"
      />
      {/* Top Band Gloss Strip */}
      <path
        d="M52 19 Q80 11 108 19"
        fill="none"
        stroke={neutral.white}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.38"
      />

      {/* Left Ear Cup (padded cushion + beveled metallic outer dome) */}
      <motion.g
        animate={shouldAnimate && isPulsing ? { scale: [1, 1.07, 1] } : undefined}
        transition={{ duration: 0.72, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: 0.5, originY: 0.5, transformBox: "fill-box" }}
      >
        <rect
          x={leftEarX - 4}
          y="42"
          width="11.5"
          height="26"
          rx="5.5"
          fill={neutral.charcoal}
        />
        <rect
          x={leftEarX - 7.5}
          y="44"
          width="9"
          height="22"
          rx="4.5"
          fill={`url(#${uid}_hp_cup)`}
        />
        <circle cx={leftEarX - 3} cy="55" r="2.2" fill={neutral.white} opacity="0.55" />
      </motion.g>

      {/* Right Ear Cup */}
      <motion.g
        animate={shouldAnimate && isPulsing ? { scale: [1, 1.07, 1] } : undefined}
        transition={{ duration: 0.72, repeat: Infinity, ease: "easeInOut", delay: 0.14 }}
        style={{ originX: 0.5, originY: 0.5, transformBox: "fill-box" }}
      >
        <rect
          x={rightEarX - 7.5}
          y="42"
          width="11.5"
          height="26"
          rx="5.5"
          fill={neutral.charcoal}
        />
        <rect
          x={rightEarX - 1.5}
          y="44"
          width={isThreeQuarter ? 7.5 : 9}
          height="22"
          rx="4.5"
          fill={`url(#${uid}_hp_cup)`}
        />
        <circle cx={rightEarX + 3} cy="55" r="2.2" fill={neutral.white} opacity="0.55" />
      </motion.g>

      {/* Optional Slim Studio Boom Microphone during Voice Recording */}
      {showMic && (
        <g>
          <path
            d={`M${leftEarX - 2} 66 Q${leftEarX + 4} 78 ${leftEarX + 26} 76`}
            fill="none"
            stroke={neutral.charcoal}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <ellipse
            cx={leftEarX + 28.5}
            cy="75.5"
            rx="4.6"
            ry="3.1"
            fill={secondary.deep}
          />
          {/* Live Emerald Mic Active Indicator */}
          <circle
            cx={leftEarX + 28.5}
            cy="75.5"
            r="1.6"
            fill={highlight.bright}
          />
        </g>
      )}
    </g>
  );
}
