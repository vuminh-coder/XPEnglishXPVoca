"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle } from "../types";

export interface PencilProps {
  uid: string;
  isWriting?: boolean;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

/**
 * Hexagonal Clay Study Pencil (`viewBox 160x180`).
 * Positioned in right-wing grip (`x ~ 94..116, y ~ 94..132`) with wooden cone,
 * crisp graphite lead, brand amber barrel facets, metallic ferrule, and soft eraser.
 */
export function Pencil({
  uid,
  isWriting = false,
  view = "front",
  shouldAnimate,
}: PencilProps) {
  const { primary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const cxShift = view === "three-quarter" ? 2 : 0;

  return (
    <g transform={`translate(${103 + cxShift}, 113)`}>
      <motion.g
        transform="rotate(-34)"
        animate={
          shouldAnimate && isWriting
            ? {
                rotate: [-34, -22, -38, -26, -34],
                x: [0, 3, -2, 2.5, 0],
                y: [0, 1.5, -1, 1.5, 0],
              }
            : { rotate: -34 }
        }
        transition={{ duration: 0.85, repeat: Infinity, ease: [0.37, 0, 0.63, 1] }}
        style={{ originX: 0.5, originY: 0.5, transformBox: "fill-box" }}
      >
      <defs>
        <linearGradient id={`${uid}_pencil_barrel`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={accent.light} />
          <stop offset="55%" stopColor={accent.base} />
          <stop offset="100%" stopColor={accent.mid} />
        </linearGradient>
      </defs>

      {/* Soft contact shadow beneath barrel */}
      <rect x="-3" y="-17" width="8.5" height="31" rx="3" fill={primary.coreShadow} opacity="0.2" />

      {/* Top Eraser Cap */}
      <rect x="-3.8" y="-23" width="7.6" height="6" rx="2.6" fill={neutral.paper} stroke={neutral.edge} strokeWidth="0.8" />
      {/* Brushed Metallic Ferrule */}
      <rect x="-3.8" y="-17.5" width="7.6" height="4.5" rx="0.8" fill={neutral.slateBorder} />
      <line x1="-3.5" y1="-15.2" x2="3.5" y2="-15.2" stroke={neutral.mutedSlate} strokeWidth="0.9" />

      {/* Faceted Hexagonal Barrel */}
      <rect x="-3.8" y="-13" width="7.6" height="23" rx="1" fill={`url(#${uid}_pencil_barrel)`} />
      <line x1="-1.1" y1="-12.5" x2="-1.1" y2="9.5" stroke={neutral.white} strokeWidth="1" opacity="0.48" />
      <line x1="1.6" y1="-12.5" x2="1.6" y2="9.5" stroke={accent.deep} strokeWidth="0.9" opacity="0.35" />

      {/* Sculpted Wood Collar Cone */}
      <polygon points="-3.8,10 3.8,10 0,19.5" fill={accent.tint} />
      <polygon points="0,10 3.8,10 0,19.5" fill={neutral.edge} opacity="0.45" />

      {/* Crisp Graphite Writing Tip */}
      <polygon points="-1.5,16 1.5,16 0,20.2" fill={neutral.ink} />
      </motion.g>
    </g>
  );
}
