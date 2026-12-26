"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle } from "../types";

export interface GraduationCapProps {
  uid: string;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

/**
 * Head-Anchored Academic Graduation Cap (`viewBox 160x180`).
 * Positioned above crown `(80, 21)` without covering ear tufts or brow plumes,
 * using Charcoal Mortarboard, Cobalt Band, and Study Amber Swaying Tassel.
 */
export function GraduationCap({
  uid,
  view = "front",
  shouldAnimate,
}: GraduationCapProps) {
  const { primary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const shiftX = view === "three-quarter" ? 2.5 : 0;

  return (
    <g transform={`translate(${shiftX}, 3.5)`}>
      <defs>
        <linearGradient id={`${uid}_cap_top`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={neutral.charcoal} />
          <stop offset="100%" stopColor={neutral.ink} />
        </linearGradient>
        <linearGradient id={`${uid}_cap_band`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={primary.mid} />
          <stop offset="100%" stopColor={primary.deep} />
        </linearGradient>
      </defs>

      {/* Contact AO shadow under skullcap onto cranium crest */}
      <ellipse cx="80" cy="24.5" rx="25" ry="4" fill={primary.coreShadow} opacity="0.34" />

      {/* Snug Cap Skull Crown Base */}
      <path
        d="M57 22 C59 13 69 10 80 10 C91 10 101 13 103 22 Q80 26.5 57 22 Z"
        fill={`url(#${uid}_cap_band)`}
      />

      {/* Mortarboard 3D Beveled Diamond + Thickness Side */}
      <polygon points="44,12 80,2.5 116,12 80,20.5" fill={neutral.ink} />
      <polygon points="45,11.5 80,2 115,11.5 80,19.5" fill={`url(#${uid}_cap_top)`} />
      <path
        d="M52 11.2 L80 4.5 L108 11.2"
        fill="none"
        stroke={neutral.mutedSlate}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Central Gold Cap Pin */}
      <circle cx="80" cy="11.2" r="2.8" fill={accent.base} />
      <circle cx="79.2" cy="10.4" r="1.1" fill={accent.light} />

      {/* Swaying Golden Amber Tassel draped over left brim */}
      <motion.g
        animate={shouldAnimate ? { rotate: [-5, 7, -5] } : undefined}
        transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: 0.5, originY: 0, transformBox: "fill-box" }}
      >
        <path
          d="M80 11.2 Q61 12.5 51 15.5 L50 28"
          fill="none"
          stroke={accent.base}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M47.5 27.5 L52.5 27.5 L54 35 L46 35 Z"
          fill={accent.deep}
        />
        <path d="M48.5 29.5 L48.2 34 M51.5 29.5 L51.8 34" stroke={accent.light} strokeWidth="1" />
      </motion.g>
    </g>
  );
}
