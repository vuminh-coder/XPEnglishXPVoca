"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle } from "../types";

export interface MasterOwlBeakProps {
  uid: string;
  isSpeaking: boolean;
  isSurprised?: boolean;
  isHappyChirp?: boolean;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

/**
 * Plush Rounded 3D Beveled Beak with Articulated Lower Mandible (`viewBox 160x180`).
 * Slightly shorter, softer button curve centered snugly between the large eyes (`y = 64`).
 */
export function MasterOwlBeak({
  uid,
  isSpeaking,
  isSurprised = false,
  isHappyChirp = false,
  view = "front",
  shouldAnimate,
}: MasterOwlBeakProps) {
  const { primary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const cx = view === "three-quarter" ? 87.5 : 80;
  const y = 64.5;

  const jawOpenAnim = !shouldAnimate
    ? { scaleY: isSurprised ? 1.3 : 1 }
    : isSpeaking
      ? { scaleY: [0.45, 1.35, 0.65, 1.3, 0.5], y: [0, 1.4, 0.3, 1.2, 0] }
      : isSurprised
        ? { scaleY: 1.35, y: 1.6 }
        : isHappyChirp
          ? { scaleY: [0.55, 1.15, 0.6], y: [0, 0.9, 0] }
          : { scaleY: 0.45, y: 0 };

  return (
    <g transform={`translate(${cx}, ${y})`}>
      <defs>
        <linearGradient id={`${uid}_beak_lit`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent.light} />
          <stop offset="65%" stopColor={accent.base} />
          <stop offset="100%" stopColor={accent.mid} />
        </linearGradient>
        <linearGradient id={`${uid}_beak_shade`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent.base} />
          <stop offset="60%" stopColor={accent.mid} />
          <stop offset="100%" stopColor={accent.deep} />
        </linearGradient>
      </defs>

      <ellipse cx="0" cy="10.2" rx="6.2" ry="2.4" fill={primary.shadow} opacity="0.2" />

      {/* Articulated Lower Mandible & Mouth Cavity */}
      <motion.g
        animate={jawOpenAnim}
        transition={
          isSpeaking
            ? { duration: 0.54, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.25, ease: "easeOut" }
        }
        style={{ transformOrigin: "0px 3.5px" }}
      >
        <path
          d="M-4.8 4 Q0 11 4.8 4 Z"
          fill={neutral.charcoal}
          opacity={isSpeaking || isSurprised || isHappyChirp ? 0.9 : 0.26}
        />
        <path
          d="M-5.2 4.6 C-3.0 9.6 3.0 9.6 5.2 4.6 Q0 5.8 -5.2 4.6 Z"
          fill={accent.deep}
        />
      </motion.g>

      <path
        d="M-6.4 0.8 Q0 -2.8 6.4 0.8"
        fill="none"
        stroke={primary.shadow}
        strokeWidth="1.4"
        opacity="0.22"
      />

      {/* Plush Rounded Button Bill Facets */}
      <path
        d="M0 -1.5 C-4.8 -1.5 -7.6 1.0 -6.9 3.8 C-5.8 6.6 -2.2 9.4 0 10.4 Z"
        fill={`url(#${uid}_beak_lit)`}
      />
      <path
        d="M0 -1.5 C4.8 -1.5 7.6 1.0 6.9 3.8 C5.8 6.6 2.2 9.4 0 10.4 Z"
        fill={`url(#${uid}_beak_shade)`}
      />

      {/* Creamy Specular Highlight */}
      <ellipse
        cx="-2"
        cy="1.5"
        rx="1.8"
        ry="1.0"
        transform="rotate(-18 -2 1.5)"
        fill={neutral.white}
        opacity="0.72"
      />
    </g>
  );
}
