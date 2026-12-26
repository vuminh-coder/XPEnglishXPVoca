"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle, VariantAccentScheme, WingGesture } from "../types";

export type HeldRightWingProp = "pencil" | "magnifying_glass" | null;

export interface MasterOwlWingsProps {
  uid: string;
  leftGesture: WingGesture;
  rightGesture: WingGesture;
  heldRightProp?: HeldRightWingProp;
  isWriting?: boolean;
  isInspecting?: boolean;
  accentScheme?: VariantAccentScheme;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
  renderSide?: "both" | "left" | "right";
  walkDurationSec?: number;
}

interface WingPoseAndLoop {
  pose: {
    rotate: number;
    x: number;
    y: number;
  };
  loop: {
    rotate: number[];
    y: number[];
    scaleX?: number[];
    scaleY?: number[];
    duration: number;
  };
}

function getWingPoseAndLoop(
  gesture: WingGesture,
  side: "left" | "right",
  walkDurationSec: number
): WingPoseAndLoop {
  const sign = side === "left" ? 1 : -1;

  switch (gesture) {
    case "walking":
      return {
        // Angle slightly outward (+15 deg) so arms stay visibly crisp on side flanks during march
        pose: { rotate: sign * 15, x: sign * -1, y: 0 },
        loop: {
          rotate:
            side === "left"
              ? [0, 9, 0, -12, 0]
              : [0, 12, 0, -9, 0],
          y: [0, -1.0, 0, 1.0, 0],
          scaleX: [1, 1.025, 1, 0.985, 1],
          scaleY: [1, 0.98, 1, 1.02, 1],
          duration: walkDurationSec,
        },
      };

    case "waving":
      return side === "right"
        ? {
            pose: { rotate: -120, x: 2, y: -2 },
            loop: {
              rotate: [0, -18, 4, -18, 0],
              y: [0, -1.8, 0.4, -1.8, 0],
              scaleX: [1, 1.04, 0.98, 1.04, 1],
              scaleY: [1, 0.96, 1.02, 0.96, 1],
              duration: 1.45,
            },
          }
        : {
            pose: { rotate: 14, x: -1, y: 0 },
            loop: {
              rotate: [0, 4, 0],
              y: [0, 0.8, 0],
              duration: 2.8,
            },
          };

    case "holding_book":
      return {
        pose: { rotate: 0, x: 0, y: 0 },
        loop: {
          rotate: [0, sign * -2.2, 0],
          y: [0, 0.7, 0],
          duration: 2.6,
        },
      };

    case "tuck_book_side":
      return {
        pose: { rotate: 0, x: 0, y: 0 },
        loop: {
          rotate: [0, sign * 2.2, 0],
          y: [0, 0.7, 0],
          duration: 2.8,
        },
      };

    case "holding_pencil":
      return side === "right"
        ? {
            pose: { rotate: 0, x: 0, y: 0 },
            loop: {
              rotate: [0, 4.5, -2.5, 4.0, 0],
              y: [0, 1.0, -0.5, 0.8, 0],
              scaleY: [1, 0.98, 1.015, 0.985, 1],
              duration: 0.95,
            },
          }
        : {
            pose: { rotate: -10, x: 0, y: 1 },
            loop: {
              rotate: [0, -3, 0],
              y: [0, 0.6, 0],
              duration: 2.6,
            },
          };

    case "holding_trophy":
      return {
        pose: { rotate: 0, x: 0, y: 0 },
        loop: {
          rotate: [0, sign * -3.5, 0],
          y: [0, -2.5, 0],
          scaleX: [1, 1.025, 1],
          duration: 1.35,
        },
      };

    case "pointing":
      return side === "right"
        ? {
            pose: { rotate: -56, x: 1, y: -1 },
            loop: {
              rotate: [0, -8, 2, -8, 0],
              y: [0, -1.6, 0, -1.6, 0],
              duration: 1.8,
            },
          }
        : {
            pose: { rotate: 14, x: -1, y: 0 },
            loop: {
              rotate: [0, 3.5, 0],
              y: [0, 0.8, 0],
              duration: 2.8,
            },
          };

    case "clapping":
      return {
        pose: { rotate: sign * -32, x: sign * 2, y: -1 },
        loop: {
          rotate: [0, sign * -22, 0],
          y: [0, -1.8, 0],
          scaleX: [1, 0.95, 1],
          scaleY: [1, 1.04, 1],
          duration: 0.52,
        },
      };

    case "celebrating":
      return {
        pose: { rotate: sign * 114, x: sign * 2, y: -2 },
        loop: {
          rotate: [0, sign * 16, sign * -4, sign * 16, 0],
          y: [0, -3.2, 0.5, -3.2, 0],
          scaleX: [1, 1.04, 0.98, 1.04, 1],
          scaleY: [1, 0.96, 1.02, 0.96, 1],
          duration: 1.05,
        },
      };

    case "thinking":
      return side === "right"
        ? {
            // Dedicated bent-elbow `THINKING_WING_PATH` rests paw naturally on outer chin; micro-loop taps gently
            pose: { rotate: 0, x: 0, y: 0 },
            loop: {
              rotate: [0, -4.5, 1.0, -4.5, 0],
              y: [0, -1.2, 0.3, -1.2, 0],
              duration: 2.4,
            },
          }
        : {
            pose: { rotate: 10, x: 0, y: 0 },
            loop: {
              rotate: [0, 3, 0],
              y: [0, 0.7, 0],
              duration: 3.0,
            },
          };

    case "listening_cup":
      return side === "right"
        ? {
            pose: { rotate: -128, x: 0, y: -4 },
            loop: {
              rotate: [0, -7, 0],
              y: [0, -1.5, 0],
              duration: 1.6,
            },
          }
        : {
            pose: { rotate: 10, x: 0, y: 0 },
            loop: {
              rotate: [0, 3, 0],
              y: [0, 0.7, 0],
              duration: 2.8,
            },
          };

    case "speaking":
      return {
        pose: { rotate: sign * 20, x: sign * -1, y: 0 },
        loop: {
          rotate: [0, sign * 16, sign * 4, sign * 18, 0],
          y: [0, -1.8, -0.4, -2.0, 0],
          scaleY: [1, 0.97, 1.01, 0.97, 1],
          duration: 1.1,
        },
      };

    case "tuck":
      return {
        // Gentle outward natural rest angle beside hip (never tucked hidden behind back!)
        pose: { rotate: sign * 13, x: sign * -1.5, y: 0.5 },
        loop: {
          rotate: [0, sign * 3.0, 0],
          y: [0, 0.6, 0],
          duration: 2.4,
        },
      };

    case "idle":
    default:
      return {
        // Natural relaxed side-flank rest (`+14 deg` visibly framing body silhouette)
        pose: { rotate: sign * 14, x: sign * -1, y: 0 },
        loop: {
          rotate: [0, sign * 4.2, 0],
          y: [0, 0.9, 0],
          scaleY: [1, 0.988, 1],
          duration: 3.6,
        },
      };
  }
}

const WING_PATH =
  "M0.5 -8.5 C6.5 -8.5 8.4 -1.2 7.2 8.5 C6.0 21.0 2.5 35.2 -6.0 37.8 C-14.6 38.4 -19.2 24.2 -16.4 9.8 C-13.4 -2.8 -6.4 -8.5 0.5 -8.5 Z";

/**
 * Balanced bent-elbow thinking arm silhouette (~14px natural plush forearm + curved elbow).
 * Frosted paw pad rests visibly ON THE OUTER CHIN without clipping behind the head.
 */
const THINKING_WING_PATH =
  "M5.8 -3.8 C11.8 -8.2 18.2 -15.0 27.0 -16.5 C32.8 -17.2 35.2 -11.5 32.2 -6.0 C28.8 0.5 21.0 9.5 11.5 15.5 C3.8 20.0 -4.5 19.6 -8.8 13.0 C-12.2 7.2 -10.8 -2.8 -4.0 -7.8 C0.0 -10.0 3.4 -7.2 5.8 -3.8 Z";

/** Balanced curved elbow lifting inward-up (~15.5px roundness) so frosted hands clasp Trophy S-handles directly. */
const HOLDING_TROPHY_PATH =
  "M-1.8 -8.8 C-10.8 -3.5 -16.2 8.2 -13.0 19.2 C-9.6 26.8 2.5 25.6 13.0 18.2 C18.2 14.5 24.2 10.8 24.4 4.2 C24.4 -1.5 18.2 -4.0 13.2 -0.2 C8.0 3.8 3.0 7.0 -1.8 5.2 C-3.5 1.2 2.2 -5.0 -1.8 -8.8 Z";

/** Balanced cradling bent elbow wrapping covers of Open "ABC" Book (`world x ~55 / 105`) without touching text. */
const HOLDING_BOOK_PATH =
  "M0.2 -8.5 C-9.6 -3.2 -15.4 9.2 -12.2 21.8 C-9.2 31.2 1.8 34.2 12.2 29.8 C16.2 27.8 17.6 21.2 16.0 16.2 C14.0 11.8 8.5 12.8 4.6 17.0 C1.2 12.5 0.4 3.2 4.2 -4.4 C2.8 -7.8 1.4 -8.6 0.2 -8.5 Z";

/** Balanced left book-hugging arm (~12.5–15px natural cozy cushion around spine -> elbow -> lower cover). */
const TUCK_BOOK_PATH =
  "M-1.8 -8.5 C-10.6 -2.2 -15.5 12.2 -12.6 24.5 C-10.2 32.5 1.8 33.8 9.2 28.2 C13.2 25.2 12.6 19.2 8.0 17.8 C3.8 16.6 -0.2 19.2 -3.2 18.6 C-4.8 11.5 -0.6 2.8 3.2 -4.2 C1.6 -7.4 -0.2 -8.5 -1.8 -8.5 Z";

/** Balanced articulated writing arm flaring neatly off ribcage -> frosted hand at `(-19.0, 22.5)`. */
const HOLDING_PENCIL_PATH =
  "M-0.8 -8.5 C-10.6 -2.2 -15.6 9.2 -11.6 21.5 C-8.4 30.6 5.8 32.8 18.2 29.0 C24.5 27.0 25.8 21.2 22.0 17.2 C18.2 13.6 11.8 16.6 6.5 18.5 C1.6 15.0 1.4 4.8 4.8 -3.8 C3.0 -7.5 1.0 -8.6 -0.8 -8.5 Z";

/**
 * High-Contrast 3D Plush Owl Wings (`Sky-Cobalt Upper Arm + Deep Cast Drop Shadow + Frosted Sky-Ivory Tips`).
 * Ensures every arm pose (`Reading`, `Celebrating` Trophy, `Thinking`, `Clapping`, `Writing`, `Idle`)
 * separates unmistakably off the Cobalt torso with genuine 3D depth.
 */
export function MasterOwlWings({
  uid,
  leftGesture,
  rightGesture,
  heldRightProp = null,
  isWriting = false,
  accentScheme,
  view = "front",
  shouldAnimate,
  renderSide = "both",
  walkDurationSec = 4.0,
}: MasterOwlWingsProps) {
  const { primary, secondary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const isThreeQuarter = view === "three-quarter";

  const leftSpec = getWingPoseAndLoop(leftGesture, "left", walkDurationSec);
  const rightSpec = getWingPoseAndLoop(rightGesture, "right", walkDurationSec);

  const renderParentedRightProp = () => {
    if (!heldRightProp) return null;

    if (heldRightProp === "pencil") {
      return (
        <g transform="translate(-19.0, 22.5) rotate(28)">
          <motion.g
            animate={
              shouldAnimate && isWriting
                ? { rotate: [4, 14, -2, 11, 4] }
                : { rotate: 4 }
            }
            transition={
              shouldAnimate && isWriting
                ? { duration: 0.78, repeat: Infinity, ease: "easeInOut" }
                : { type: "spring", stiffness: 180, damping: 18 }
            }
            style={{ originX: 0.5, originY: 0.5, transformBox: "fill-box" }}
          >
            <rect x="-22" y="-22" width="44" height="44" fill="transparent" />
            <rect x="-2.8" y="-15" width="7.2" height="28" rx="2.5" fill={primary.coreShadow} opacity="0.22" />
            <rect x="-3.4" y="-20.5" width="6.8" height="5.5" rx="2.4" fill={neutral.paper} stroke={neutral.edge} strokeWidth="0.7" />
            <rect x="-3.4" y="-15.5" width="6.8" height="4" rx="0.7" fill={neutral.slateBorder} />
            <line x1="-3.1" y1="-13.5" x2="3.1" y2="-13.5" stroke={neutral.mutedSlate} strokeWidth="0.8" />
            <rect x="-3.4" y="-11.5" width="6.8" height="20.5" rx="0.9" fill={`url(#${uid}_wing_pencil)`} />
            <line x1="-1.0" y1="-11" x2="-1.0" y2="8.5" stroke={neutral.white} strokeWidth="0.9" opacity="0.5" />
            <polygon points="-3.4,9 3.4,9 0,17.8" fill={accent.tint} />
            <polygon points="-1.4,14.2 1.4,14.2 0,18.2" fill={neutral.ink} />
          </motion.g>

          {/* Frosted Sky-Ivory Wingtip Grip Paw curling INWARD over the pencil barrel */}
          <ellipse
            cx="1.2"
            cy="1.5"
            rx="6.2"
            ry="4.6"
            transform="rotate(14 1.2 1.5)"
            fill={primary.coreShadow}
            opacity="0.26"
          />
          <ellipse
            cx="1.6"
            cy="0.6"
            rx="6.0"
            ry="4.4"
            transform="rotate(14 1.6 0.6)"
            fill={`url(#${uid}_wing_tip_fill)`}
            stroke={primary.deep}
            strokeWidth="0.7"
            strokeOpacity="0.6"
          />
          <path
            d="M-2.2 -1.2 Q1.6 -2.8 5.0 -0.4"
            fill="none"
            stroke={neutral.white}
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.8"
          />
        </g>
      );
    }

    if (heldRightProp === "magnifying_glass") {
      const rimColor = accentScheme?.trimDark ?? accent.deep;
      const rimHighlight = accentScheme?.trimTone ?? accent.base;
      return (
        <g transform="translate(6.5, 25.5) rotate(56)">
          <rect x="-2.5" y="-12" width="5" height="16.5" rx="2.5" fill={neutral.charcoal} />
          <rect x="-2.7" y="-12.2" width="5.4" height="3.2" rx="1.1" fill={rimHighlight} />

          <circle cx="1.2" cy="-21.5" r="11.6" fill={primary.coreShadow} opacity="0.14" />
          <circle
            cx="0"
            cy="-22.5"
            r="10.4"
            fill={secondary.tint}
            fillOpacity="0.45"
            stroke={rimColor}
            strokeWidth="3.1"
          />
          <circle
            cx="0"
            cy="-22.5"
            r="8.8"
            fill="none"
            stroke={rimHighlight}
            strokeWidth="1.1"
            opacity="0.85"
          />
          <path
            d="M-5.8 -26.5 Q-2.2 -30.2 2.8 -28.4"
            fill="none"
            stroke={neutral.white}
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.88"
          />

          {/* Frosted Sky-Ivory Wingtip Grip Paw clasping handle */}
          <ellipse cx="0" cy="-2.2" rx="6.0" ry="4.5" fill={primary.coreShadow} opacity="0.26" />
          <ellipse
            cx="-0.4"
            cy="-3.0"
            rx="5.7"
            ry="4.2"
            fill={`url(#${uid}_wing_tip_fill)`}
            stroke={primary.deep}
            strokeWidth="0.7"
            strokeOpacity="0.6"
          />
          <path
            d="M-3.8 -4.4 Q-0.4 -6.0 3.2 -4.0"
            fill="none"
            stroke={neutral.white}
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.8"
          />
        </g>
      );
    }

    return null;
  };

  const renderWingShape = (side: "left" | "right") => {
    const scaleX = side === "left" ? 1 : -1;
    const gesture = side === "left" ? leftGesture : rightGesture;
    const isThinkingArm = side === "right" && gesture === "thinking";
    const isTrophyArm = gesture === "holding_trophy";
    const isOpenBookArm = gesture === "holding_book";
    const isTuckBookArm = side === "left" && gesture === "tuck_book_side";
    const isPencilArm = side === "right" && gesture === "holding_pencil";

    const activeWingPath = isThinkingArm
      ? THINKING_WING_PATH
      : isTrophyArm
        ? HOLDING_TROPHY_PATH
        : isOpenBookArm
          ? HOLDING_BOOK_PATH
          : isTuckBookArm
            ? TUCK_BOOK_PATH
            : isPencilArm
              ? HOLDING_PENCIL_PATH
              : WING_PATH;

    const clipId = `${uid}_wing_clip_${side}`;
    return (
      <g>
        <g transform={`scale(${scaleX}, 1)`}>
          <defs>
            <clipPath id={clipId}>
              <path d={activeWingPath} />
            </clipPath>
          </defs>

          {/* True 3D Offset Drop Shadow behind Wing Arm */}
          <path
            d={activeWingPath}
            transform="translate(2.4, 2.2)"
            fill={primary.coreShadow}
            opacity="0.42"
          />

          {/* Luminous Sky-Cobalt Wing Arm Body with Subtle Clay Contour Separation */}
          <path
            d={activeWingPath}
            fill={`url(#${uid}_wing_${side})`}
            stroke={primary.deep}
            strokeWidth="0.9"
            strokeOpacity="0.52"
            strokeLinejoin="round"
          />

          {isThinkingArm ? (
            <>
              <g clipPath={`url(#${clipId})`}>
                <path
                  d="M17 -21 C24 -12 27 -4 21.5 5 L38 5 L38 -23 Z"
                  fill={`url(#${uid}_wing_tip_fill)`}
                />
                <path
                  d="M18 -19.5 Q24.5 -11.5 22.4 -3.0"
                  fill="none"
                  stroke={neutral.white}
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>
              <path
                d="M-4.0 -3.8 C1.5 -6.0 8.0 -2.5 9.8 3.5 C11.0 9.0 7.2 14.5 1.6 14.6 C-3.6 14.8 -7.4 8.2 -6.2 1.8 Z"
                fill={`url(#${uid}_wing_covert)`}
                opacity="0.88"
              />
              <path
                d="M-6.0 -4.2 C-10.0 2.0 -9.2 10.8 -3.2 16.2"
                fill="none"
                stroke={primary.tint}
                strokeWidth="1.9"
                strokeLinecap="round"
                opacity="0.8"
              />
              <path
                d="M8.0 -2.2 Q15.2 -9.0 25.2 -13.2"
                fill="none"
                stroke={primary.deep}
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.46"
              />
            </>
          ) : isTrophyArm ? (
            <>
              {/* Frosted Sky-Ivory Clasp Paw wrapping directly over Trophy S-Handles */}
              <g clipPath={`url(#${clipId})`}>
                <path
                  d="M11.5 -6 C16 2 15 9.5 10.5 17 L28 17 L28 -7 Z"
                  fill={`url(#${uid}_wing_tip_fill)`}
                />
                <path
                  d="M12.5 -4.5 Q16.5 3.2 11.5 15"
                  fill="none"
                  stroke={neutral.white}
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>
              <path
                d="M-7.2 0 C-2.8 -2.8 2.2 0.5 2.8 7.0 C3.4 13.5 -1.6 19.0 -6.8 17.8 C-11.6 16.8 -12.8 8.0 -9.4 2.1 Z"
                fill={`url(#${uid}_wing_covert)`}
                opacity="0.88"
              />
              <path
                d="M-6.4 -3.2 C-12.8 2.8 -14.0 13.5 -8.5 20.5"
                fill="none"
                stroke={primary.tint}
                strokeWidth="1.9"
                strokeLinecap="round"
                opacity="0.8"
              />
            </>
          ) : isOpenBookArm || isTuckBookArm || isPencilArm ? (
            <>
              {/* Frosted Sky-Ivory Clasp/Hugging Paw clipped cleanly onto the curved forearm tip */}
              <g clipPath={`url(#${clipId})`}>
                <path
                  d={
                    isPencilArm
                      ? "M10.8 12.5 C14.5 19.5 14 27.0 10.2 33.0 L28 33.0 L28 11.5 Z"
                      : isTuckBookArm
                        ? "M0.5 15.8 C3.8 21.5 3.5 27.8 0.8 33.2 L16 33.2 L16 14.5 Z"
                        : "M8.8 10.8 C12 18.5 11.2 25.8 8 32.2 L23 32.2 L23 10 Z"
                  }
                  fill={`url(#${uid}_wing_tip_fill)`}
                />
                <path
                  d={
                    isPencilArm
                      ? "M11.8 14.2 Q15 21.2 11.2 31"
                      : isTuckBookArm
                        ? "M1.5 17.5 Q4.4 24.0 1.8 31.5"
                        : "M9.8 12.5 Q12.8 20.0 9 30.5"
                  }
                  fill="none"
                  stroke={neutral.white}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>
              <path
                d="M-6.2 -2.2 C-1.8 -3.8 2.2 1.6 2.0 9.8 C1.6 17.8 -2.8 22.0 -7.4 20.4 C-11.6 18.8 -12.8 9.0 -9.5 1.6 Z"
                fill={`url(#${uid}_wing_covert)`}
                opacity="0.88"
              />
              <path
                d="M-6.4 -3.6 C-12.8 2.8 -13.8 15.5 -9.4 26.0"
                fill="none"
                stroke={primary.tint}
                strokeWidth="1.9"
                strokeLinecap="round"
                opacity="0.8"
              />
            </>
          ) : (
            <>
              {/* Balanced Frosted Two-Tone Feathered Wingtip Accent */}
              <g clipPath={`url(#${clipId})`}>
                <path
                  d="M-21 23.8 Q-13 19.5 -5.5 23.8 Q1 19.5 10 23.8 L10 43 L-21 43 Z"
                  fill={`url(#${uid}_wing_tip_fill)`}
                />
                <path
                  d="M-20 24.4 Q-13 20.2 -5.5 24.4 Q1 20.2 9 24.4"
                  fill="none"
                  stroke={neutral.white}
                  strokeWidth="1.3"
                  opacity="0.62"
                />
              </g>

              {/* Soft Rounded Covert Feather Pillow */}
              <path
                d="M-1.0 -5.8 C3.4 -5.2 5.0 1.0 4.2 8.2 C3.2 15.8 -0.6 20.0 -5.8 20.6 C-11.2 21.0 -14.0 13.8 -11.8 5.5 C-9.6 -2.2 -4.8 -5.8 -1.0 -5.8 Z"
                fill={`url(#${uid}_wing_covert)`}
                opacity="0.9"
              />

              {/* Crisp Separation Rim Edge all along shoulder -> elbow -> tip */}
              <path
                d="M-6.6 -4.8 C-12.4 0.2 -16.4 11.6 -14.8 25.5"
                fill="none"
                stroke={primary.tint}
                strokeWidth="1.9"
                strokeLinecap="round"
                opacity="0.8"
              />
              <path
                d="M4.2 -1.8 C6.8 8.2 5.2 22.0 -2.0 33.6"
                fill="none"
                stroke={primary.deep}
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.52"
              />
            </>
          )}
        </g>

        {side === "right" && renderParentedRightProp()}
      </g>
    );
  };

  const renderTwoLayerWing = (side: "left" | "right", spec: WingPoseAndLoop) => (
    <motion.g
      initial={false}
      animate={spec.pose}
      transition={
        shouldAnimate
          ? { type: "spring", stiffness: 155, damping: 18, mass: 0.85 }
          : { duration: 0 }
      }
      style={{ originX: 0.5, originY: 0.5, transformBox: "fill-box" }}
    >
      <rect x="-48" y="-48" width="96" height="96" fill="transparent" />

      <motion.g
        animate={
          shouldAnimate
            ? {
                rotate: spec.loop.rotate,
                y: spec.loop.y,
                scaleX: spec.loop.scaleX ?? 1,
                scaleY: spec.loop.scaleY ?? 1,
              }
            : { rotate: 0, y: 0, scaleX: 1, scaleY: 1 }
        }
        transition={
          shouldAnimate
            ? {
                duration: spec.loop.duration,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : { duration: 0 }
        }
        style={{ originX: 0.5, originY: 0.5, transformBox: "fill-box" }}
      >
        <rect x="-46" y="-46" width="92" height="92" fill="transparent" />
        {renderWingShape(side)}
      </motion.g>
    </motion.g>
  );

  return (
    <g>
      <defs>
        {/* Noticeably brighter vibrant sky-cobalt arm tones to stand out crisply over dark `#0b4ea2` torso */}
        <linearGradient id={`${uid}_wing_left`} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor={secondary.light} />
          <stop offset="50%" stopColor={primary.mid} />
          <stop offset="100%" stopColor={secondary.base} />
        </linearGradient>
        <linearGradient id={`${uid}_wing_right`} x1="90%" y1="0%" x2="10%" y2="100%">
          <stop offset="0%" stopColor={secondary.light} />
          <stop offset="55%" stopColor={primary.mid} />
          <stop offset="100%" stopColor={primary.base} />
        </linearGradient>
        <linearGradient id={`${uid}_wing_covert`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={primary.light} />
          <stop offset="58%" stopColor={secondary.light} />
          <stop offset="100%" stopColor={primary.mid} />
        </linearGradient>
        {/* Frosted Sky-Ivory Feathered Hand/Wingtip Palette */}
        <linearGradient id={`${uid}_wing_tip_fill`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={primary.tint} />
          <stop offset="60%" stopColor={secondary.tint} />
          <stop offset="100%" stopColor={primary.light} />
        </linearGradient>
        <linearGradient id={`${uid}_wing_pencil`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={accent.light} />
          <stop offset="55%" stopColor={accent.base} />
          <stop offset="100%" stopColor={accent.mid} />
        </linearGradient>
      </defs>

      {(renderSide === "both" || renderSide === "left") && (
        <g
          transform={`translate(${isThreeQuarter ? 42 : 39}, 96) scale(${isThreeQuarter ? 1.03 : 1})`}
        >
          {renderTwoLayerWing("left", leftSpec)}
        </g>
      )}

      {(renderSide === "both" || renderSide === "right") && (
        <g
          transform={`translate(${isThreeQuarter ? 118 : 121}, 96) scale(${isThreeQuarter ? 0.92 : 1})`}
        >
          {renderTwoLayerWing("right", rightSpec)}
        </g>
      )}
    </g>
  );
}
