"use client";

import React from "react";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { EyeState, OwlViewAngle } from "../types";
import { MasterOwlEyes } from "./MasterOwlEyes";
import { MasterOwlBeak } from "./MasterOwlBeak";

export interface MasterOwlHeadProps {
  uid: string;
  eyeState: EyeState;
  lookX?: number | number[];
  lookY?: number | number[];
  gazeDurationSec?: number;
  gazeTimes?: number[];
  isSpeaking: boolean;
  isSurprised?: boolean;
  isHappy?: boolean;
  view?: OwlViewAngle;
  shouldAnimate: boolean;
  headTrimColor?: string;
}

/**
 * Luminous 3D Mochi-Clay Owl Head (`viewBox 160x180`).
 * - Brightened studio dome gradient (`secondary.light` -> `primary.mid` -> `primary.base` -> `primary.deep`)
 *   paired with an icy-sky top contour rim so the round cranium stands cleanly off light/dark backgrounds & shoulders.
 * - Crisp two-tone Sky-Cobalt ear tufts with frosted Sky-Ivory inner ear crest (`matching luminous wingtips`).
 * - 3D beveled recessed heart facial dish (`#ffffff` -> `#f6f8fb` -> `#dce9f7`) + rosy cheeks & chin cast shadow.
 */
export function MasterOwlHead({
  uid,
  eyeState,
  lookX = 0,
  lookY = 0,
  gazeDurationSec,
  gazeTimes,
  isSpeaking,
  isSurprised = false,
  isHappy = false,
  view = "front",
  shouldAnimate,
  headTrimColor,
}: MasterOwlHeadProps) {
  const { primary, secondary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const isThreeQuarter = view === "three-quarter";

  const leftEyeCx = isThreeQuarter ? 66.5 : 60;
  const rightEyeCx = isThreeQuarter ? 106.5 : 100;
  const noseBridgeX = isThreeQuarter ? 86.5 : 80;
  const cheekBlushOpacity = isHappy ? 0.52 : eyeState === "encourage" ? 0.44 : 0.36;

  const craniumPath = isThreeQuarter
    ? "M34 58 C34 31 53 21 81 21 C109 21 126 32 126 58 C126 80 109 89 82 89 C54 89 34 80 34 58 Z"
    : "M32 58 C32 31 52 21 80 21 C108 21 128 31 128 58 C128 80 109 89 80 89 C51 89 32 80 32 58 Z";

  const faceDishPath = `M${leftEyeCx - 16} 38 C${leftEyeCx - 24.5} 48 ${leftEyeCx - 22} 69 ${leftEyeCx - 9.5} 77.5 Q${noseBridgeX} 83.5 ${rightEyeCx + 9.5} 77.5 C${rightEyeCx + 21} 69 ${rightEyeCx + 23.5} 48 ${rightEyeCx + 15} 38 C${rightEyeCx + 5.5} 31 ${noseBridgeX + 5.5} 33 ${noseBridgeX} 39.5 C${noseBridgeX - 5.5} 33 ${leftEyeCx - 5.5} 31 ${leftEyeCx - 16} 38 Z`;

  return (
    <g>
      <defs>
        <radialGradient
          id={`${uid}_head_clay`}
          cx={isThreeQuarter ? "40%" : "36%"}
          cy="22%"
          r="76%"
        >
          <stop offset="0%" stopColor={secondary.light} />
          <stop offset="32%" stopColor={primary.mid} />
          <stop offset="74%" stopColor={primary.base} />
          <stop offset="100%" stopColor={primary.deep} />
        </radialGradient>

        <radialGradient
          id={`${uid}_face_dish`}
          cx={isThreeQuarter ? "50%" : "48%"}
          cy="32%"
          r="70%"
        >
          <stop offset="0%" stopColor={neutral.white} />
          <stop offset="60%" stopColor={neutral.ivory} />
          <stop offset="88%" stopColor={secondary.tint} />
          <stop offset="100%" stopColor={neutral.edge} />
        </radialGradient>

        <linearGradient id={`${uid}_head_tuft`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={secondary.light} />
          <stop offset="50%" stopColor={primary.mid} />
          <stop offset="100%" stopColor={primary.base} />
        </linearGradient>

        <linearGradient id={`${uid}_tuft_crest`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={headTrimColor ?? primary.tint} />
          <stop offset="100%" stopColor={primary.light} />
        </linearGradient>

        <radialGradient id={`${uid}_cheek_blush`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent.mid} stopOpacity="0.88" />
          <stop offset="58%" stopColor={accent.base} stopOpacity="0.46" />
          <stop offset="100%" stopColor={accent.base} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Luminous Rounded Two-Tone Ear Tufts with Frosted Feather Inner Crest */}
      <g>
        <g transform={isThreeQuarter ? "translate(2, 0)" : undefined}>
          <path
            d="M41.5 36.5 C35 26 37 17.5 44 17.5 C50.5 17.5 56 23.5 59.5 31 Z"
            fill={`url(#${uid}_head_tuft)`}
            stroke={primary.deep}
            strokeWidth="1.15"
          />
          <path
            d="M42.5 22.5 C45.5 20.5 50 22.8 54 28.5 C48.5 29 44.2 26.8 42.5 22.5 Z"
            fill={`url(#${uid}_tuft_crest)`}
            opacity="0.92"
          />
        </g>

        <g transform={isThreeQuarter ? "translate(4, 1) scale(0.92, 0.96)" : undefined}>
          <path
            d="M118.5 36.5 C125 26 123 17.5 116 17.5 C109.5 17.5 104 23.5 100.5 31 Z"
            fill={`url(#${uid}_head_tuft)`}
            stroke={primary.deep}
            strokeWidth="1.15"
          />
          <path
            d="M117.5 22.5 C114.5 20.5 110 22.8 106 28.5 C111.5 29 115.8 26.8 117.5 22.5 Z"
            fill={`url(#${uid}_tuft_crest)`}
            opacity="0.88"
          />
        </g>
      </g>

      {/* Luminous Plump 3D Mochi Owl Cranium */}
      <path d={craniumPath} fill={`url(#${uid}_head_clay)`} />

      {/* Subtle Crisp Outer Cranium Contour + Studio Crown Rim Light */}
      <path
        d={craniumPath}
        fill="none"
        stroke={primary.deep}
        strokeWidth="1.25"
        opacity="0.65"
      />
      <path
        d={
          isThreeQuarter
            ? "M36 52 C37.5 31.5 55 22.5 81 22.5 C106 22.5 123 32 124 51"
            : "M34 52 C35.5 31.5 54 22.5 80 22.5 C106 22.5 124.5 31.5 126 52"
        }
        fill="none"
        stroke={primary.tint}
        strokeWidth="1.75"
        strokeLinecap="round"
        opacity="0.64"
      />

      {/* Sculpted Chin Underside Curve separating Head cleanly over Chest */}
      <path
        d={
          isThreeQuarter
            ? "M44 79.5 Q82 89.5 118 79.5 Q100 86.5 82 87 Q63 86.5 44 79.5 Z"
            : "M42 79.5 Q80 89.5 118 79.5 Q99 86.5 80 87 Q61 86.5 42 79.5 Z"
        }
        fill={primary.coreShadow}
        opacity="0.34"
      />

      {/* 3D Cushioned Facial-Dish Outer Orbital Rim Shadow */}
      <path
        d={faceDishPath}
        fill="none"
        stroke={primary.coreShadow}
        strokeWidth="2.8"
        opacity="0.28"
      />

      {/* Sculpted Spherical Bright Heart-Dish Facial Mask */}
      <path
        d={faceDishPath}
        fill={`url(#${uid}_face_dish)`}
        stroke={primary.light}
        strokeWidth="1.45"
        opacity="0.98"
      />

      {/* Expressive Sculpted V-Brow Plume Crest with Twin Soft Rim Highlights */}
      <path
        d={`M${noseBridgeX - 9} 26 Q${noseBridgeX} 37.5 ${noseBridgeX} 44 Q${noseBridgeX} 37.5 ${noseBridgeX + 9} 26 Q${noseBridgeX} 29.5 ${noseBridgeX - 9} 26 Z`}
        fill={primary.mid}
        stroke={primary.deep}
        strokeWidth="0.9"
      />
      <path
        d={`M${noseBridgeX - 6.2} 28 Q${noseBridgeX} 34 ${noseBridgeX + 6.2} 28`}
        fill="none"
        stroke={primary.tint}
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Warm Rosy Cheeks */}
      <ellipse
        cx={leftEyeCx - 11.5}
        cy="69"
        rx="8.4"
        ry="4.8"
        fill={`url(#${uid}_cheek_blush)`}
        opacity={cheekBlushOpacity}
      />
      <ellipse
        cx={rightEyeCx + 10.5}
        cy="69"
        rx={isThreeQuarter ? 6.8 : 8.4}
        ry="4.8"
        fill={`url(#${uid}_cheek_blush)`}
        opacity={cheekBlushOpacity}
      />

      {/* 10-Layer Eyes + Keyframed Gaze */}
      <MasterOwlEyes
        uid={uid}
        eyeState={eyeState}
        lookX={lookX}
        lookY={lookY}
        gazeDurationSec={gazeDurationSec}
        gazeTimes={gazeTimes}
        view={view}
        shouldAnimate={shouldAnimate}
      />

      {/* Plush Rounded 3D Beveled Beak */}
      <MasterOwlBeak
        uid={uid}
        isSpeaking={isSpeaking}
        isSurprised={isSurprised}
        isHappyChirp={isHappy}
        view={view}
        shouldAnimate={shouldAnimate}
      />
    </g>
  );
}
