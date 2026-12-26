"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { EyeState, OwlViewAngle } from "../types";

export interface MasterOwlEyesProps {
  uid: string;
  eyeState: EyeState;
  lookX?: number | number[];
  lookY?: number | number[];
  gazeDurationSec?: number;
  gazeTimes?: number[];
  view?: OwlViewAngle;
  shouldAnimate: boolean;
}

/**
 * High-Craft 10-Layer Gemstone Owl Eyes (`viewBox 160x180`).
 * - Fixes Blink Bug (Image 5): Uses a 38px-tall curved anatomical eyelid dome animated via Framer Motion
 *   so the upper lid always covers from `y = 33` down past `y = 72` with zero top gap and smooth close/open interpolation.
 * - Fixes Happy Double-Arch Bug (Images 1 & 6): Hides orbital crease rings during `happy` closed-eye smiles.
 * - Fixes Asymmetric Flat Bar Bug (Images 4 & 7): Keeps upper lids symmetrical and curved, expressing curiosity via gaze + brows.
 */
export function MasterOwlEyes({
  uid,
  eyeState,
  lookX = 0,
  lookY = 0,
  gazeDurationSec = 4.4,
  gazeTimes,
  view = "front",
  shouldAnimate,
}: MasterOwlEyesProps) {
  const { primary, secondary, neutral } = BRAND_COLOR_SYSTEM;
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    if (!shouldAnimate || eyeState === "happy") {
      setIsBlinking(false);
      return;
    }

    // Desynchronize blink rhythm deterministically per uid so multi-mascot grids never blink in robotic unison
    let hash = 0;
    for (let i = 0; i < uid.length; i += 1) {
      hash = (hash * 31 + uid.charCodeAt(i)) % 2300;
    }
    const intervalMs = 3400 + hash;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const intervalId = setInterval(() => {
      setIsBlinking(true);
      timeoutId = setTimeout(() => {
        setIsBlinking(false);
      }, 145);
    }, intervalMs);

    return () => {
      clearInterval(intervalId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [shouldAnimate, eyeState, uid]);

  const isThreeQuarter = view === "three-quarter";
  const leftCx = isThreeQuarter ? 66.5 : 60;
  const rightCx = isThreeQuarter ? 106.5 : 100;
  const eyeCy = 56;

  const isHappyClosed = eyeState === "happy";

  const pupilRadius =
    eyeState === "surprised"
      ? 4.3
      : eyeState === "curious"
        ? 6.3
        : eyeState === "focused"
          ? 4.9
          : 5.6;

  const irisRadius = eyeState === "surprised" ? 7.9 : 9.8;

  // Symmetrical curved upper lid bottom-margin Y inside sclera (top of sclera = 41.6, center = 56, bottom = 70.4)
  // During blink, upper lid closes cleanly to center-lower seam `eyeCy + 3.5` (59.5) meeting the raised ivory lower cheek pad!
  const getUpperLidMarginY = (): number => {
    if (isBlinking) return eyeCy + 3.5;
    switch (eyeState) {
      case "thinking":
        return eyeCy - 10.6;
      case "proud":
        return eyeCy - 10.2;
      case "encourage":
        return eyeCy - 11.2;
      case "focused":
        return eyeCy - 11.0;
      case "curious":
        return eyeCy - 13.4;
      case "surprised":
        return eyeCy - 15.2;
      default:
        return eyeCy - 13.4;
    }
  };

  const getLowerLidOffset = (): number => {
    if (isBlinking) return 12.2;
    switch (eyeState) {
      case "proud":
        return 4.0;
      case "encourage":
        return 3.2;
      case "focused":
        return 1.8;
      case "thinking":
        return 1.5;
      default:
        return 0;
    }
  };

  const renderBrow = (cx: number, side: "left" | "right") => {
    const dir = side === "left" ? 1 : -1;
    let d = `M${cx - 9.5 * dir} ${eyeCy - 18.8} Q${cx} ${eyeCy - 21.8} ${cx + 9.5 * dir} ${eyeCy - 18.5}`;

    if (eyeState === "encourage") {
      d = `M${cx - 9.5 * dir} ${eyeCy - 16.8} Q${cx} ${eyeCy - 20.4} ${cx + 9.5 * dir} ${eyeCy - 21.0}`;
    } else if (eyeState === "curious") {
      d =
        side === "left"
          ? `M${cx - 9.5} ${eyeCy - 20.0} Q${cx} ${eyeCy - 24.2} ${cx + 9.5} ${eyeCy - 19.4}`
          : `M${cx + 9.5} ${eyeCy - 18.0} Q${cx} ${eyeCy - 20.6} ${cx - 9.5} ${eyeCy - 18.4}`;
    } else if (eyeState === "thinking") {
      d =
        side === "right"
          ? `M${cx + 9.5} ${eyeCy - 20.4} Q${cx} ${eyeCy - 24.2} ${cx - 9.5} ${eyeCy - 18.8}`
          : `M${cx - 9.5} ${eyeCy - 17.8} Q${cx} ${eyeCy - 19.6} ${cx + 9.5} ${eyeCy - 17.5}`;
    } else if (eyeState === "surprised" || eyeState === "happy") {
      d = `M${cx - 9.2 * dir} ${eyeCy - 18.5} Q${cx} ${eyeCy - 22.4} ${cx + 9.2 * dir} ${eyeCy - 18.5}`;
    } else if (eyeState === "focused") {
      d = `M${cx - 9.5 * dir} ${eyeCy - 18.8} Q${cx} ${eyeCy - 19.8} ${cx + 9.5 * dir} ${eyeCy - 17.2}`;
    }

    return (
      <path
        d={d}
        fill="none"
        stroke={primary.mid}
        strokeWidth="2.0"
        strokeLinecap="round"
        opacity={isHappyClosed ? 0.55 : 0.72}
      />
    );
  };

  const isKeyframedGaze = Array.isArray(lookX) || Array.isArray(lookY);

  const renderSingleEye = (cx: number, side: "left" | "right", hScale: number = 1) => {
    const clipId = `${uid}_eye_clip_${side}`;
    const lidMarginY = getUpperLidMarginY();
    const lowerRaise = getLowerLidOffset();

    return (
      <g transform={`translate(${cx}, ${eyeCy}) scale(${hScale}, 1) translate(${-cx}, ${-eyeCy})`}>
        <defs>
          <clipPath id={clipId}>
            <circle cx={cx} cy={eyeCy} r="14.4" />
          </clipPath>
        </defs>

        {isHappyClosed ? (
          /* Clean Happy Smiling Arc directly on the facial mask — ZERO duplicate grey socket dome! */
          <g>
            <path
              d={`M${cx - 10.2} ${eyeCy + 2.6} Q${cx} ${eyeCy - 8.6} ${cx + 10.2} ${eyeCy + 2.6}`}
              fill="none"
              stroke={neutral.ink}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d={`M${cx - 6.2} ${eyeCy + 6.8} Q${cx} ${eyeCy + 4.4} ${cx + 6.2} ${eyeCy + 6.8}`}
              fill="none"
              stroke={neutral.slateBorder}
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.45"
            />
          </g>
        ) : (
          <g>
            {/* LAYER 1 & 2: Subtle Upper Orbital Eyelash Shadow (only when eye is open) */}
            <path
              d={`M${cx - 14.7} ${eyeCy} A14.7 14.7 0 0 1 ${cx + 14.7} ${eyeCy}`}
              fill="none"
              stroke={primary.deep}
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.18"
            />

            {/* LAYER 3: Clean Pure Sclera */}
            <circle cx={cx} cy={eyeCy} r="14.4" fill={`url(#${uid}_eye_sclera)`} />

            <g clipPath={`url(#${clipId})`}>
              {/* LAYER 5–8: Gemstone Sapphire Iris + Caustic Crescent + Pupil + Speculars */}
              <motion.g
                animate={shouldAnimate ? { x: lookX, y: lookY } : { x: 0, y: 0 }}
                transition={
                  isKeyframedGaze
                    ? {
                        duration: gazeDurationSec,
                        times: gazeTimes,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                    : { type: "spring", stiffness: 220, damping: 22 }
                }
              >
                <circle cx={cx} cy={eyeCy} r={irisRadius} fill={`url(#${uid}_eye_iris)`} />

                <path
                  d={`M${cx - 5.2} ${eyeCy + 4.2} A${irisRadius - 1.6} ${irisRadius - 1.6} 0 0 0 ${cx + 6.8} ${eyeCy + 1.2}`}
                  fill="none"
                  stroke={primary.light}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.7"
                />

                <circle
                  cx={cx}
                  cy={eyeCy}
                  r={irisRadius - 0.3}
                  fill="none"
                  stroke={primary.coreShadow}
                  strokeWidth="0.95"
                  opacity="0.55"
                />

                <circle cx={cx} cy={eyeCy} r={pupilRadius} fill={neutral.pupil} />

                <ellipse
                  cx={cx - 3.4}
                  cy={eyeCy - 3.7}
                  rx="3.3"
                  ry="2.6"
                  transform={`rotate(-22 ${cx - 3.4} ${eyeCy - 3.7})`}
                  fill={neutral.white}
                />

                <circle
                  cx={cx + 3.2}
                  cy={eyeCy + 3.2}
                  r="1.45"
                  fill={neutral.white}
                  opacity="0.92"
                />
              </motion.g>

              {/* LAYER 4: Soft Top Eyelid Cast Shadow */}
              <ellipse
                cx={cx}
                cy={eyeCy - 12.6}
                rx="14.5"
                ry="5.2"
                fill={primary.base}
                opacity="0.13"
              />

              {/* LAYER 9: 38px-Tall Curved Anatomical Upper Eyelid (Covers 100% of eyeball during blink, smooth tween!) */}
              <motion.g
                initial={false}
                animate={{ y: lidMarginY }}
                transition={
                  shouldAnimate
                    ? {
                        duration: isBlinking ? 0.08 : 0.16,
                        ease: isBlinking ? "easeIn" : "easeOut",
                      }
                    : { duration: 0 }
                }
              >
                <path
                  d={`M${cx - 17} -38 L${cx + 17} -38 L${cx + 17} 0 Q${cx} ${
                    isBlinking ? 2.4 : -2.2
                  } ${cx - 17} 0 Z`}
                  fill={`url(#${uid}_upper_lid)`}
                />
                {(isBlinking || lidMarginY > eyeCy - 12.5) && (
                  <path
                    d={`M${cx - 14.5} ${isBlinking ? -1.8 : 0} Q${cx} ${
                      isBlinking ? 3.2 : -2.2
                    } ${cx + 14.5} ${isBlinking ? -1.8 : 0}`}
                    fill="none"
                    stroke={isBlinking ? neutral.ink : primary.shadow}
                    strokeWidth={isBlinking ? 2.6 : 1.4}
                    strokeLinecap="round"
                    opacity={isBlinking ? 0.92 : 0.6}
                  />
                )}
              </motion.g>

              {/* LAYER 10: Lower Duchenne Cheek Eyelid Push */}
              <motion.g
                initial={false}
                animate={{ y: -lowerRaise }}
                transition={
                  shouldAnimate
                    ? { type: "spring", stiffness: 200, damping: 22 }
                    : { duration: 0 }
                }
              >
                <path
                  d={`M${cx - 16} ${eyeCy + 15.6} Q${cx} ${eyeCy + 12.4} ${cx + 16} ${eyeCy + 15.6} L${cx + 16} ${eyeCy + 22} L${cx - 16} ${eyeCy + 22} Z`}
                  fill={neutral.ivory}
                />
              </motion.g>
            </g>

            {/* Clean delicate sclera rim */}
            <circle
              cx={cx}
              cy={eyeCy}
              r="14.4"
              fill="none"
              stroke={neutral.slateBorder}
              strokeWidth="0.85"
              opacity="0.42"
            />
          </g>
        )}

        {renderBrow(cx, side)}
      </g>
    );
  };

  return (
    <g>
      <defs>
        <radialGradient id={`${uid}_eye_sclera`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor={neutral.white} />
          <stop offset="76%" stopColor={neutral.ivory} />
          <stop offset="100%" stopColor={neutral.paper} />
        </radialGradient>
        <linearGradient id={`${uid}_eye_iris`} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor={primary.coreShadow} />
          <stop offset="45%" stopColor={primary.base} />
          <stop offset="82%" stopColor={secondary.base} />
          <stop offset="100%" stopColor={secondary.light} />
        </linearGradient>
        <linearGradient id={`${uid}_upper_lid`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={primary.mid} />
          <stop offset="75%" stopColor={primary.base} />
          <stop offset="100%" stopColor={primary.deep} />
        </linearGradient>
      </defs>

      {renderSingleEye(leftCx, "left", 1)}
      {renderSingleEye(rightCx, "right", isThreeQuarter ? 0.88 : 1)}
    </g>
  );
}
