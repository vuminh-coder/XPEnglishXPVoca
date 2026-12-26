"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle } from "../types";

export interface TrophyProps {
  uid: string;
  isCelebrating?: boolean;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

/**
 * 3D Sculpted Victory XP Trophy with Dual Feathered Wing-Tip Grip Paws (`viewBox 160x180`).
 * Fixes Floating Trophy Bug (Image 6): Both wing tips visibly clasp the left & right golden S-handles,
 * lifting the Trophy in sync with the owl's celebration bounce!
 */
export function Trophy({
  uid,
  isCelebrating = false,
  view = "front",
  shouldAnimate,
}: TrophyProps) {
  const { primary, secondary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const cxShift = view === "three-quarter" ? 3 : 0;

  return (
    <g transform={`translate(${cxShift}, 0)`}>
      <motion.g
        animate={
          shouldAnimate && isCelebrating
            ? { y: [0, -2.5, 0], scale: [1, 1.03, 1] }
            : { y: 0, scale: 1 }
        }
        transition={
          shouldAnimate && isCelebrating
            ? { duration: 1.35, repeat: Infinity, ease: "easeInOut" }
            : { type: "spring", stiffness: 180, damping: 20 }
        }
        style={{ originX: 0.5, originY: 0.5, transformBox: "fill-box" }}
      >
        <defs>
          <linearGradient id={`${uid}_trophy_gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={accent.light} />
            <stop offset="48%" stopColor={accent.base} />
            <stop offset="100%" stopColor={accent.deep} />
          </linearGradient>
          <linearGradient id={`${uid}_trophy_inner`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={accent.shadow} />
            <stop offset="100%" stopColor={accent.mid} />
          </linearGradient>
          <linearGradient id={`${uid}_trophy_paw`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={secondary.light} />
            <stop offset="55%" stopColor={primary.base} />
            <stop offset="100%" stopColor={primary.deep} />
          </linearGradient>
        </defs>

        {/* Contact AO Shadow cast behind trophy onto lower belly */}
        <ellipse cx="80" cy="133" rx="18" ry="4" fill={primary.coreShadow} opacity="0.24" />

        {/* Dual S-Curved Trophy Handles */}
        <path
          d="M67 93 C57.5 92 55.5 104 67.5 107"
          fill="none"
          stroke={accent.mid}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M93 93 C102.5 92 104.5 104 92.5 107"
          fill="none"
          stroke={accent.deep}
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Recessed Chalice Interior Rim */}
        <ellipse cx="80" cy="90.5" rx="14.2" ry="3.2" fill={`url(#${uid}_trophy_inner)`} />

        {/* Cup Chalice Bowl */}
        <path
          d="M65.8 90.5 C65.8 106 72 114.5 80 115.5 C88 114.5 94.2 106 94.2 90.5 Q80 93.8 65.8 90.5 Z"
          fill={`url(#${uid}_trophy_gold)`}
        />
        <path
          d="M66.2 90.5 Q80 93.8 93.8 90.5"
          fill="none"
          stroke={accent.light}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M70.5 94.5 Q71.2 104 75 110.5"
          fill="none"
          stroke={neutral.white}
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.68"
        />

        {/* Engraved Brand XP Emblem */}
        <text
          x="80"
          y="105.5"
          textAnchor="middle"
          fontSize="7.4"
          fontWeight="900"
          fill={accent.shadow}
          letterSpacing="0.4"
        >
          XP
        </text>

        {/* Trophy Neck Stem & Collar Node */}
        <rect x="76.8" y="114.5" width="6.4" height="7" fill={accent.mid} />
        <ellipse cx="80" cy="118.2" rx="5.4" ry="2.2" fill={accent.light} />

        {/* Stepped Charcoal & Gold Pedestal Base */}
        <path d="M68.5 123 L91.5 123 L93 128.5 L67 128.5 Z" fill={neutral.charcoal} />
        <path d="M65 128.5 L95 128.5 L96.5 133 L63.5 133 Z" fill={neutral.ink} />
        <rect x="73" y="124.5" width="14" height="3" rx="1" fill={accent.base} />

        {/* Golden S-handles stay clean so the owl's foreground wings clasp them directly */}
      </motion.g>
    </g>
  );
}
