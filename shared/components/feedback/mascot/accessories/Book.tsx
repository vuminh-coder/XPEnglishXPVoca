"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle, VariantAccentScheme } from "../types";

export interface BookProps {
  uid: string;
  accentScheme?: VariantAccentScheme;
  isActiveReading?: boolean;
  /**
   * - `"center"`: Open 2-page `"ABC"` textbook held symmetrically by outer `WingGripPaws` (100% legible pages!).
   * - `"left"`: Closed folded hardcover book tucked snugly under the left arm/ribcage, keeping the center chest
   *   completely clear for `thinking` chin-touch or `encourage` right-arm wave without dropping the book!
   */
  tuckSide?: "center" | "left";
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

export function Book({
  uid,
  accentScheme,
  isActiveReading = false,
  tuckSide = "center",
  view = "front",
  shouldAnimate,
}: BookProps) {
  const { primary, secondary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const cxShift = view === "three-quarter" ? 4 : 0;

  const coverBase = accentScheme?.trimTone ?? secondary.base;
  const coverDark = accentScheme?.trimDark ?? secondary.deep;

  if (tuckSide === "left") {
    return (
      <g transform={`translate(${43 + cxShift * 0.5}, 116) rotate(-18)`}>
        <defs>
          <linearGradient id={`${uid}_book_closed`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={coverBase} />
            <stop offset="100%" stopColor={coverDark} />
          </linearGradient>
          <linearGradient id={`${uid}_book_paw_l`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primary.tint} />
            <stop offset="55%" stopColor={secondary.tint} />
            <stop offset="100%" stopColor={primary.light} />
          </linearGradient>
        </defs>

        {/* Contact shadow of tucked book on left ribcage */}
        <rect x="-8" y="-14" width="21" height="29" rx="3.5" fill={primary.coreShadow} opacity="0.24" />

        {/* Closed Book Back Cover & Cream Page-Block Thickness */}
        <rect x="-9.5" y="-15.5" width="19.5" height="27.5" rx="3" fill={coverDark} />
        <rect x="6.2" y="-14" width="3.2" height="24.5" rx="1" fill={neutral.ivory} />
        <line x1="7.6" y1="-13" x2="7.6" y2="9.5" stroke={neutral.slateBorder} strokeWidth="0.7" />

        {/* Closed Book Front Hardcover Board & Rounded Spine */}
        <rect x="-10.5" y="-16" width="17.5" height="27.5" rx="2.8" fill={`url(#${uid}_book_closed)`} />
        <rect x="-10.5" y="-16" width="3.4" height="27.5" rx="1.6" fill={coverDark} opacity="0.45" />

        {/* Tiny Golden Study Bookmark & Cover Plaque (hugged directly by foreground left wing!) */}
        <path d="M1 11.5 L1 16.5 L3 15 L5 16.5 L5 11.5 Z" fill={accent.base} />
        <rect x="-5" y="-9.5" width="8.5" height="5.5" rx="1.2" fill={neutral.white} opacity="0.88" />
        <line x1="-3.2" y1="-6.8" x2="1.6" y2="-6.8" stroke={primary.base} strokeWidth="1.2" strokeLinecap="round" />
      </g>
    );
  }

  return (
    <g transform={`translate(${cxShift}, 0)`}>
      <motion.g
        animate={
          shouldAnimate && isActiveReading
            ? { y: [0, -2, 0], rotate: [-1.0, 1.0, -1.0] }
            : { y: 0, rotate: 0 }
        }
        transition={
          shouldAnimate && isActiveReading
            ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
            : { type: "spring", stiffness: 170, damping: 20 }
        }
        style={{ originX: 0.5, originY: 0.5, transformBox: "fill-box" }}
      >
        <defs>
          <linearGradient id={`${uid}_book_cover`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={coverBase} />
            <stop offset="100%" stopColor={coverDark} />
          </linearGradient>
          <linearGradient id={`${uid}_book_page_l`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={neutral.paper} />
            <stop offset="85%" stopColor={neutral.white} />
            <stop offset="100%" stopColor={neutral.edge} />
          </linearGradient>
          <linearGradient id={`${uid}_book_page_r`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={neutral.edge} />
            <stop offset="22%" stopColor={neutral.white} />
            <stop offset="100%" stopColor={neutral.ivory} />
          </linearGradient>
          <linearGradient id={`${uid}_book_paw`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={secondary.light} />
            <stop offset="55%" stopColor={primary.base} />
            <stop offset="100%" stopColor={primary.deep} />
          </linearGradient>
        </defs>

        {/* Book AO Cast Shadow onto Owl Belly */}
        <ellipse cx="80" cy="136.5" rx="27" ry="4.5" fill={primary.coreShadow} opacity="0.22" />

        {/* Outer hardcover edges cradled smoothly at (52) & (108) without blocking belly or "ABC" */}
        <path
          d="M52 106 Q66 101.5 80 108 Q94 101.5 108 106 L106.5 132 Q93.5 127.5 80 134 Q66.5 127.5 53.5 132 Z"
          fill={`url(#${uid}_book_cover)`}
        />

        {/* Page Block Thickness Edge */}
        <path
          d="M55 129.5 Q67 125 80 131 Q93 125 105 129.5 L105 126.5 Q93 122 80 128 Q67 122 55 126.5 Z"
          fill={neutral.edge}
        />

        {/* Left & Right Curved Ivory Pages — 100% Uncovered & Legible! */}
        <path
          d="M55.5 104.2 Q68 100 79.4 106.5 L79.4 128 Q68 123 56 126.5 Z"
          fill={`url(#${uid}_book_page_l)`}
        />
        <path
          d="M104.5 104.2 Q92 100 80.6 106.5 L80.6 128 Q92 123 104 126.5 Z"
          fill={`url(#${uid}_book_page_r)`}
        />

        {/* Book Center Spine Gutter */}
        <path
          d="M80 105.5 L80 129.5"
          stroke={neutral.slateBorder}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="80" cy="133.5" r="2.2" fill={accent.base} />

        {/* Page Typography & A-Z Study Motif */}
        <text
          x="59.5"
          y="113.5"
          fontSize="6.5"
          fontWeight="800"
          fill={primary.base}
          letterSpacing="0.3"
        >
          ABC
        </text>
        <path
          d="M59 118.5 Q67 116 75 119 M59 123 Q66 121 73 123"
          stroke={neutral.mutedSlate}
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M85 111 Q93 108 100 110.5 M85 116 Q93 113.5 100 116 M85 121 Q91 119 98 121"
          stroke={accent.mid}
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Outer hardcover edges are now naturally cradled directly by the foreground wings! */}
      </motion.g>
    </g>
  );
}
