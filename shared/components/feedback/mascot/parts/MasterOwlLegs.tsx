"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { LegPose, OwlViewAngle } from "../types";

export interface MasterOwlLegsProps {
  uid: string;
  legPose: LegPose;
  walkDurationSec?: number;
  isAirborne?: boolean;
  airborneDurationSec?: number;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

export interface GroundShadowProps {
  uid: string;
  isWalking: boolean;
  walkX?: number[];
  walkDurationSec: number;
  isAirborne: boolean;
  airborneDurationSec: number;
  isCrouching: boolean;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

/**
 * Dynamic Floor Contact Shadow separated from Pelvis bounce so shadow stays on the floor (`y = 168.5`),
 * shrinking & fading gracefully in exact sync when the owl jumps airborne, and gliding with `walkX`.
 */
export function MasterOwlGroundShadow({
  uid,
  isWalking,
  walkX,
  walkDurationSec,
  isAirborne,
  airborneDurationSec,
  isCrouching,
  view = "front",
  shouldAnimate,
}: GroundShadowProps) {
  const { primary, neutral } = BRAND_COLOR_SYSTEM;
  const isThreeQuarter = view === "three-quarter";

  return (
    <g>
      <defs>
        <radialGradient id={`${uid}_ground_shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={neutral.ink} stopOpacity="0.44" />
          <stop offset="65%" stopColor={primary.coreShadow} stopOpacity="0.16" />
          <stop offset="100%" stopColor={neutral.ink} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer Pose Wrapper: glides shadow horizontally back to 0 via spring when pacing stops */}
      <motion.g
        animate={
          shouldAnimate && isWalking && walkX
            ? { x: walkX }
            : { x: 0 }
        }
        transition={
          shouldAnimate && isWalking && walkX
            ? { duration: walkDurationSec, repeat: Infinity, ease: "easeInOut" }
            : { type: "spring", stiffness: 170, damping: 20 }
        }
      >
        <motion.ellipse
          cx={isThreeQuarter ? 81 : 80}
          cy="168.5"
          rx="45.5"
          ry="8.0"
          fill={`url(#${uid}_ground_shadow)`}
          animate={
            !shouldAnimate
              ? { scaleX: isAirborne ? 0.78 : 1, opacity: isAirborne ? 0.16 : 0.28 }
              : isAirborne
                ? { scaleX: [1, 0.76, 1], opacity: [0.28, 0.14, 0.28] }
                : isCrouching
                  ? { scaleX: 1.07, opacity: 0.32 }
                  : { scaleX: [1, 0.96, 1], opacity: [0.27, 0.23, 0.27] }
          }
          transition={
            !shouldAnimate
              ? { duration: 0 }
              : isAirborne
                ? { duration: airborneDurationSec, repeat: Infinity, ease: "easeInOut" }
                : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
          }
          style={{ transformOrigin: "80px 168.5", transformBox: "view-box" }}
        />
      </motion.g>
    </g>
  );
}

/**
 * Connected Hip-to-Sneaker Owl Legs (`viewBox 160x180`).
 * - Cute balanced Golden Amber ankle peek (`~5.2px`, `y = 147.5..152.8`) between the compact sky-cobalt
 *   hip cuff and cushioned sneaker collar — clearly visible without overly long stilt legs.
 * - Charming 3/4 Outward-Forward (~32deg) Toy Sneakers (`symmetric V-stance in Front view; turned
 *   harmoniously forward-right in 3/4 view`) blending athletic side curve with glossy white toe-cap.
 */
export function MasterOwlLegs({
  uid,
  legPose,
  walkDurationSec = 4.0,
  isAirborne = false,
  airborneDurationSec = 1.25,
  view = "front",
  shouldAnimate,
}: MasterOwlLegsProps) {
  const { primary, secondary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const isThreeQuarter = view === "three-quarter";
  const isWalking = legPose === "walk" && shouldAnimate;

  // Straight-forward alternating sneaker march in place (`scale 1 -> 1.07` depth cue + crisp vertical lift)
  const leftStepAnim = !shouldAnimate
    ? { y: 0, rotate: 0, scale: 1 }
    : isWalking
      ? {
          y: [0, -6.2, 0, 0, 0],
          rotate: [0, 4, 0, 0, 0],
          scale: [1, 1.07, 1, 0.97, 1],
        }
      : isAirborne
        ? {
            y: [0, 1.8, 0],
            rotate: [0, 6.5, 0],
            scale: 1,
          }
        : { y: 0, rotate: 0, scale: 1 };

  const rightStepAnim = !shouldAnimate
    ? { y: 0, rotate: 0, scale: 1 }
    : isWalking
      ? {
          y: [0, 0, 0, -6.2, 0],
          rotate: [0, 0, 0, -4, 0],
          scale: [1, 0.97, 1, 1.07, 1],
        }
      : isAirborne
        ? {
            y: [0, 1.8, 0],
            rotate: [0, -6.5, 0],
            scale: 1,
          }
        : { y: 0, rotate: 0, scale: 1 };

  const stepTransition = !shouldAnimate
    ? { duration: 0 }
    : isWalking
      ? { duration: walkDurationSec, repeat: Infinity, ease: "easeInOut" as const }
      : isAirborne
        ? { duration: airborneDurationSec, repeat: Infinity, ease: "easeInOut" as const }
        : { type: "spring" as const, stiffness: 190, damping: 20 };

  /**
   * Renders a ~32deg angled 3D sneaker with a balanced ~5.2px golden amber leg peek.
   * `dirSign`: -1 = angles front-left, +1 = angles front-right.
   * `angleFactor`: 1.0 = full symmetric V-stance, 0.48 = subtle front-right turn for near leg in 3/4 view.
   */
  const renderAngledSneaker = (
    sideKey: "l" | "r",
    cx: number,
    dirSign: -1 | 1,
    angleFactor: number,
    scale: number = 1
  ) => {
    const clipId = `${uid}_ang_shoe_clip_${sideKey}`;
    const af = angleFactor;
    const heelX = -5.8 + (1 - af) * 0.6;
    const toeX = 5.4 + af * 4.5; // ~9.9 at full 32deg V-stance, ~7.6 at gentle 15deg turn
    const upperPath = `M${heelX + 0.5} 11.4 C${heelX - 1.1} 14.0 ${heelX - 1.2} 17.8 ${heelX - 0.8} 20.6 C-1.5 22.4 ${toeX - 2.5} 22.6 ${toeX + 0.4} 21.4 C${toeX + 1.0} 18.2 ${toeX - 1.0} 14.6 ${3.8 * af + 2.0} 12.6 C2.2 11.2 -2.8 10.6 ${heelX + 0.5} 11.4 Z`;

    return (
      <g transform={`translate(${cx}, 142) scale(${scale})`}>
        {/* Deep Hip-Socket Amber Leg (`5.2px` cute peek between hip cuff `y=5.6` and collar `y=10.8`) */}
        <path
          d="M-4.4 -15 L-3.7 12.2 L3.7 12.2 L4.4 -15 Z"
          fill={`url(#${uid}_foot_amber)`}
          stroke={accent.deep}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M-3.8 -15 L3.8 -15 L3.6 7.0 Q0 8.2 -3.6 7.0 Z"
          fill={accent.shadow}
          opacity="0.34"
        />

        {/* Compact Fluffy Sky-Cobalt Drumstick Hip Cuff tucked cleanly at `y = +5.6` */}
        <path
          d="M-8.0 -3.2 C-8.6 3.0 -5.4 5.8 0 5.6 C5.4 5.8 8.6 3.0 8.0 -3.2 Z"
          fill={`url(#${uid}_leg_cuff)`}
          stroke={primary.deep}
          strokeWidth="1.15"
        />
        <path
          d="M-5.8 2.9 Q0 4.8 5.8 2.9"
          fill="none"
          stroke={primary.tint}
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Sweet Exposed Golden Ankle Highlight (`y = 6.2..10.2`) */}
        <path
          d="M-1.5 6.3 L-1.4 10.0"
          stroke={accent.tint}
          strokeWidth="1.75"
          strokeLinecap="round"
          opacity="0.92"
        />

        {/* Angled 3/4 Outward-Forward Sneaker Group */}
        <g transform={`scale(${dirSign}, 1)`}>
          <defs>
            <clipPath id={clipId}>
              <path d={upperPath} />
            </clipPath>
          </defs>

          {/* Sneaker Contact Floor AO Shadow */}
          <ellipse
            cx={toeX * 0.25}
            cy="25.0"
            rx="10.8"
            ry="2.5"
            fill={neutral.pupil}
            opacity="0.22"
          />

          {/* Tiny Golden Heel Pull Loop */}
          <path
            d={`M${heelX + 0.4} 10.4 C${heelX - 2.2} 9.8 ${heelX - 2.4} 12.6 ${heelX} 13.0`}
            fill="none"
            stroke={accent.base}
            strokeWidth="1.95"
            strokeLinecap="round"
          />

          {/* Sporty Cobalt Tongue tilted forward along instep */}
          <path
            d={`M-3.4 11.4 C-2.2 8.2 ${2.8 * af} 8.2 ${3.4 * af + 1.6} 12.0 L-0.4 12.4 Z`}
            fill={primary.mid}
            stroke={primary.deep}
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          <rect
            x={-0.6 + af * 1.1}
            y="9.2"
            width="2.4"
            height="1.4"
            rx="0.6"
            fill={accent.base}
          />

          {/* Plush White Sneaker Collar Hugging Ankle */}
          <ellipse
            cx="0"
            cy="11.6"
            rx="5.6"
            ry="2.1"
            fill={neutral.white}
            stroke={primary.deep}
            strokeWidth="1.05"
          />

          {/* Main 32deg Sky-Cobalt Sneaker Body + Angled Front Toe-Cap */}
          <g>
            <path d={upperPath} fill={`url(#${uid}_shoe_upper)`} />

            <g clipPath={`url(#${clipId})`}>
              {/* Sweeping Crisp White & Gold Athletic Flank Stripe */}
              <path
                d={`M${heelX + 1.4} 16.0 Q${1.5 * af} 17.8 ${toeX - 2.6} 15.8`}
                fill="none"
                stroke={neutral.white}
                strokeWidth="2.0"
                strokeLinecap="round"
                opacity="0.94"
              />
              <path
                d={`M${heelX + 1.4} 16.0 Q${1.5 * af} 17.8 ${toeX - 2.6} 15.8`}
                fill="none"
                stroke={accent.base}
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.88"
              />

              {/* Plump Diagonal Glossy White Rubber Toy Toe-Cap */}
              <ellipse
                cx={toeX - 2.4}
                cy="18.6"
                rx="5.4"
                ry="4.2"
                transform={`rotate(${-14 * af} ${toeX - 2.4} 18.6)`}
                fill={`url(#${uid}_shoe_white)`}
                stroke={primary.deep}
                strokeWidth="1.05"
              />
              <ellipse
                cx={toeX - 2.2}
                cy="17.2"
                rx="2.3"
                ry="1.05"
                transform={`rotate(${-20 * af} ${toeX - 2.2} 17.2)`}
                fill={neutral.white}
                opacity="0.94"
              />
            </g>

            {/* Outer Sneaker Silhouette Contour */}
            <path
              d={upperPath}
              fill="none"
              stroke={primary.deep}
              strokeWidth="1.18"
              strokeLinejoin="round"
            />
          </g>

          {/* Crisp Dual Diagonal White Sneaker Laces along Top Instep */}
          <line
            x1={-0.6 + 1.0 * af}
            y1="12.6"
            x2={2.4 + 1.4 * af}
            y2="13.5"
            stroke={neutral.white}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <line
            x1={0.8 + 1.6 * af}
            y1="14.2"
            x2={3.6 + 2.0 * af}
            y2="15.0"
            stroke={neutral.white}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx={-0.6 + 1.0 * af} cy="12.6" r="0.75" fill={accent.base} />
          <circle cx={0.8 + 1.6 * af} cy="14.2" r="0.75" fill={accent.base} />

          {/* Chunky Wraparound White 3D Cupsole + Dark Athletic Outsole Tread */}
          <path
            d={`M${heelX - 0.9} 20.1 C-1.5 22.0 ${toeX - 2.5} 22.4 ${toeX + 0.6} 21.0 C${toeX + 1.1} 23.6 ${toeX - 1.2} 25.0 ${toeX * 0.35} 25.0 L${heelX + 0.8} 24.4 C${heelX - 0.8} 24.2 ${heelX - 1.3} 22.2 ${heelX - 0.9} 20.1 Z`}
            fill={`url(#${uid}_shoe_sole)`}
            stroke={primary.deep}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d={`M${heelX + 0.4} 22.2 Q${toeX * 0.3} 23.5 ${toeX - 0.4} 22.6`}
            fill="none"
            stroke={primary.light}
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d={`M${heelX + 0.6} 24.0 Q${toeX * 0.35} 25.4 ${toeX - 0.4} 24.2 L${toeX - 1.0} 24.9 Q${toeX * 0.35} 26.0 ${heelX + 1.2} 24.7 Z`}
            fill={neutral.charcoal}
            opacity="0.9"
          />
        </g>
      </g>
    );
  };

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}_leg_cuff`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={secondary.light} />
          <stop offset="55%" stopColor={primary.mid} />
          <stop offset="100%" stopColor={primary.base} />
        </linearGradient>
        <linearGradient id={`${uid}_foot_amber`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent.light} />
          <stop offset="52%" stopColor={accent.base} />
          <stop offset="100%" stopColor={accent.mid} />
        </linearGradient>
        <linearGradient id={`${uid}_shoe_upper`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={secondary.light} />
          <stop offset="50%" stopColor={primary.mid} />
          <stop offset="100%" stopColor={primary.base} />
        </linearGradient>
        <linearGradient id={`${uid}_shoe_white`} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor={neutral.white} />
          <stop offset="68%" stopColor={neutral.ivory} />
          <stop offset="100%" stopColor={secondary.tint} />
        </linearGradient>
        <linearGradient id={`${uid}_shoe_sole`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={neutral.white} />
          <stop offset="58%" stopColor={neutral.ivory} />
          <stop offset="100%" stopColor={secondary.tint} />
        </linearGradient>
      </defs>

      {/* Right / Far Leg & ~32deg Outward-Forward Sneaker */}
      <motion.g
        animate={rightStepAnim}
        transition={stepTransition}
        style={{ transformOrigin: `${isThreeQuarter ? 97 : 99}px 142px`, transformBox: "view-box" }}
      >
        {renderAngledSneaker(
          "r",
          isThreeQuarter ? 97 : 99,
          1,
          1.0,
          isThreeQuarter ? 0.94 : 1
        )}
      </motion.g>

      {/* Left / Near Leg & ~32deg V-Stance / 3/4 Sneaker */}
      <motion.g
        animate={leftStepAnim}
        transition={stepTransition}
        style={{ transformOrigin: `${isThreeQuarter ? 63 : 61}px 142px`, transformBox: "view-box" }}
      >
        {renderAngledSneaker(
          "l",
          isThreeQuarter ? 63 : 61,
          isThreeQuarter ? 1 : -1,
          isThreeQuarter ? 0.48 : 1.0,
          1
        )}
      </motion.g>
    </g>
  );
}
