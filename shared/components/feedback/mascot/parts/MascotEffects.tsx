"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { MascotEffect } from "../types";

interface MascotEffectsProps {
  effects: MascotEffect[];
  shouldAnimate: boolean;
}

/**
 * Ambient & event-driven cues anchored cleanly outside the Master Owl silhouette (`viewBox 160x180`).
 * Uses strict XP English brand tokens (Accent Amber, Highlight Emerald, Primary/Secondary Cobalt).
 * Strictly separates outward Speaking waves (`soundwave_out`) from inward Recording waves (`soundwave_in`).
 */
export function MascotEffects({
  effects,
  shouldAnimate,
}: MascotEffectsProps) {
  if (effects.length === 0) return null;
  const has = (effect: MascotEffect) => effects.includes(effect);
  const { primary, secondary, accent, highlight, neutral } = BRAND_COLOR_SYSTEM;

  return (
    <g>
      {/* Joyful 4-Point Diamond Sparkles */}
      {has("sparkle") && (
        <motion.g
          animate={
            shouldAnimate
              ? { y: [0, -4.5, 0], opacity: [0.6, 1, 0.6], scale: [0.9, 1.12, 0.9] }
              : undefined
          }
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "80px 28px" }}
        >
          <path
            d="M21 20C21 24.4 17.6 27.8 13.2 27.8C17.6 27.8 21 31.2 21 35.6C21 31.2 24.4 27.8 28.8 27.8C24.4 27.8 21 24.4 21 20Z"
            fill={accent.base}
          />
          <path
            d="M140 16C140 19.6 137.2 22.4 133.6 22.4C137.2 22.4 140 25.2 140 28.8C140 25.2 142.8 22.4 146.4 22.4C142.8 22.4 140 19.6 140 16Z"
            fill={accent.light}
          />
          <circle cx="144" cy="37" r="2.2" fill={highlight.bright} />
        </motion.g>
      )}

      {/* Outward Sound Waves (Bot Speaking Audio) */}
      {has("soundwave_out") && (
        <motion.g
          animate={
            shouldAnimate ? { opacity: [0.35, 1, 0.35], x: [0, 3, 0] } : undefined
          }
          transition={{ duration: 0.65, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M133 56 Q139 63 133 70"
            stroke={primary.mid}
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M140 51 Q148 63 140 75"
            stroke={primary.light}
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </motion.g>
      )}

      {/* Inward Mic Waves + Active Dot (Learner Recording / Listening Audio) */}
      {has("soundwave_in") && (
        <motion.g
          animate={
            shouldAnimate ? { opacity: [0.45, 1, 0.45], x: [3, 0, 3] } : undefined
          }
          transition={{ duration: 0.85, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle cx="147" cy="63" r="3" fill={highlight.base} />
          <path
            d="M140 55 Q134 63 140 71"
            stroke={highlight.base}
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M133 58 Q128 63 133 68"
            stroke={highlight.bright}
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
        </motion.g>
      )}

      {/* Golden Hint Lightbulb */}
      {has("lightbulb") && (
        <g transform="translate(135, 25)">
          <motion.g
            animate={
              shouldAnimate
                ? { y: [0, -3.5, 0], scale: [0.95, 1.08, 0.95] }
                : undefined
            }
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <circle cx="0" cy="0" r="10" fill={accent.light} opacity="0.28" />
            <path
              d="M-5 -1 A5.2 5.2 0 1 1 5 -1 C5 2.4 2.6 3.5 2.4 5.8 L-2.4 5.8 C-2.6 3.5 -5 2.4 -5 -1 Z"
              fill={accent.base}
              stroke={accent.deep}
              strokeWidth="1.4"
            />
            <rect x="-2.4" y="6.4" width="4.8" height="2.4" rx="0.9" fill={neutral.mutedSlate} />
          </motion.g>
        </g>
      )}

      {/* Thinking Dots */}
      {has("thinking_dots") && (
        <motion.g
          animate={shouldAnimate ? { opacity: [0.45, 1, 0.45], y: [0, -2.5, 0] } : undefined}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <circle cx="127" cy="34" r="2.3" fill={secondary.base} />
          <circle cx="135" cy="27" r="2.8" fill={secondary.base} />
          <circle cx="144" cy="21" r="3.4" fill={secondary.light} />
        </motion.g>
      )}

      {/* Curiosity Question Cue */}
      {has("question") && (
        <motion.text
          x="132"
          y="36"
          fontSize="21"
          fontWeight="800"
          fill={secondary.base}
          animate={shouldAnimate ? { y: [0, -3, 0], opacity: [0.65, 1, 0.65] } : undefined}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          ?
        </motion.text>
      )}

      {/* Brief Oops Sweat Drop */}
      {has("sweat") && (
        <motion.path
          d="M128 40 Q125.5 48 130 50.5 Q134.5 48 132 40 Q130 35.5 128 40 Z"
          fill={primary.light}
          stroke={primary.mid}
          strokeWidth="0.9"
          animate={shouldAnimate ? { y: [0, 3.5, 0], opacity: [0.7, 1, 0.7] } : undefined}
          transition={{ duration: 0.42, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </g>
  );
}
