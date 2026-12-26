"use client";

import React from "react";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { OwlViewAngle } from "../types";

export interface MasterOwlTorsoProps {
  uid: string;
  view?: OwlViewAngle;
  collarTrimColor?: string;
}

/**
 * Luminous Sculpted 3D Plush Owl Torso & Belly (`viewBox 160x180`).
 * - Stronger chin-to-chest cast AO shadow so Head clearly overlaps Torso.
 * - Sculpted spherical Belly Cushion (`#ffffff` -> `#f6f8fb` -> `#dce9f7` sky-tint -> `#b9c7da` edge)
 *   inset cleanly inside a sky-blue rim contour (`#8db5e6`) so belly silhouette never washes out
 *   against white cards OR held open books.
 * - Clear layered Sky-Ivory/Blue belly chest plumage tufts + seamless `y >= 111` flank rim.
 */
export function MasterOwlTorso({
  uid,
  view = "front",
  collarTrimColor,
}: MasterOwlTorsoProps) {
  const { primary, secondary, neutral } = BRAND_COLOR_SYSTEM;
  const isThreeQuarter = view === "three-quarter";

  const bellyCenterX = isThreeQuarter ? 85 : 80;
  const torsoPath = isThreeQuarter
    ? "M36 98 C30 124 43 148.5 81 148.5 C117 148.5 128 124 123 98 C120 82 103 76 80 76 C57 76 39 83 36 98 Z"
    : "M34 98 C28 124 41 148.5 80 148.5 C119 148.5 132 124 126 98 C123 82 104 76 80 76 C56 76 37 82 34 98 Z";

  const bellyPath = `M${bellyCenterX - 30} 106.5 C${bellyCenterX - 32.5} 125.5 ${bellyCenterX - 21.8} 142.8 ${bellyCenterX} 142.8 C${bellyCenterX + 21.8} 142.8 ${bellyCenterX + 32.5} 125.5 ${bellyCenterX + 30} 106.5 C${bellyCenterX + 27} 95 ${bellyCenterX + 14.5} 92.5 ${bellyCenterX} 95.8 C${bellyCenterX - 14.5} 92.5 ${bellyCenterX - 27} 95 ${bellyCenterX - 30} 106.5 Z`;

  return (
    <g>
      <defs>
        <radialGradient
          id={`${uid}_torso_body`}
          cx={isThreeQuarter ? "40%" : "36%"}
          cy="24%"
          r="76%"
        >
          <stop offset="0%" stopColor={secondary.light} />
          <stop offset="28%" stopColor={primary.mid} />
          <stop offset="72%" stopColor={primary.base} />
          <stop offset="100%" stopColor={primary.deep} />
        </radialGradient>

        {/* Spherical 3D Clay Belly Dome: keeps sky-tinted curvature even inside white themes */}
        <radialGradient
          id={`${uid}_torso_belly`}
          cx={isThreeQuarter ? "45%" : "40%"}
          cy="26%"
          r="72%"
        >
          <stop offset="0%" stopColor={neutral.white} />
          <stop offset="50%" stopColor={neutral.ivory} />
          <stop offset="80%" stopColor={secondary.tint} />
          <stop offset="100%" stopColor={neutral.slateBorder} />
        </radialGradient>

        <linearGradient id={`${uid}_torso_rim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={primary.tint} stopOpacity="0.62" />
          <stop offset="55%" stopColor={secondary.light} stopOpacity="0.22" />
          <stop offset="100%" stopColor={primary.tint} stopOpacity="0.42" />
        </linearGradient>

        <linearGradient id={`${uid}_torso_tail`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={primary.deep} />
          <stop offset="100%" stopColor={primary.coreShadow} />
        </linearGradient>
      </defs>

      {/* Soft Rounded Tail Cushion tucked neatly behind lower hip */}
      {isThreeQuarter && (
        <path
          d="M52 137 C46 141 47 147 55 147.5 C60 148 64 145 65 141 Z"
          fill={`url(#${uid}_torso_tail)`}
        />
      )}

      {/* Smooth Continuous Chubby Torso Silhouette */}
      <path d={torsoPath} fill={`url(#${uid}_torso_body)`} />

      {/* Crisp Deep Outer Lower Flank Contour (separates hips cleanly above legs/ground) */}
      <path
        d={
          isThreeQuarter
            ? "M36 98 C30 124 43 148.5 81 148.5 C117 148.5 128 124 123 98"
            : "M34 98 C28 124 41 148.5 80 148.5 C119 148.5 132 124 126 98"
        }
        fill="none"
        stroke={primary.deep}
        strokeWidth="1.35"
        opacity="0.72"
      />

      {/* Lower-Flank Rim Highlight ONLY below armpit (`y >= 111`) so shoulder-wing join stays seamless */}
      <path
        d={
          isThreeQuarter
            ? "M34.5 111 C33.5 129 45 146.5 81 146.5 C115 146.5 125 128 123.5 111"
            : "M32.5 111 C31.5 129 43.5 146.5 80 146.5 C116.5 146.5 128.5 129 127.5 111"
        }
        fill="none"
        stroke={`url(#${uid}_torso_rim)`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Sculpted 3D Cushioned Cream-Sky Belly */}
      <g>
        {/* Outer Recessed Pocket Shadow (`gives puffy raised pillow feel`) */}
        <path
          d={`M${bellyCenterX - 31.8} 106.5 C${bellyCenterX - 34.8} 127 ${bellyCenterX - 23.2} 145 ${bellyCenterX} 145 C${bellyCenterX + 23.2} 145 ${bellyCenterX + 34.8} 127 ${bellyCenterX + 31.8} 106.5 C${bellyCenterX + 28.5} 94 ${bellyCenterX + 15.2} 91.5 ${bellyCenterX} 94.8 C${bellyCenterX - 15.2} 91.5 ${bellyCenterX - 28.5} 94 ${bellyCenterX - 31.8} 106.5 Z`}
          fill={primary.coreShadow}
          opacity="0.34"
        />

        {/* Luminous Spherical Belly Cushion + Crisp Sky-Blue Perimeter Seam */}
        <path
          d={bellyPath}
          fill={`url(#${uid}_torso_belly)`}
          stroke={primary.light}
          strokeWidth="1.55"
        />

        {/* Soft Top-Chest Highlight Crescent inside Belly Dome */}
        <ellipse
          cx={bellyCenterX - 6}
          cy="104.5"
          rx="14"
          ry="4.8"
          fill={neutral.white}
          opacity="0.72"
        />

        {/* Distinct Fluffy Owl Breast Plumage Layers (clearly visible on both Desktop & Mobile!) */}
        <path
          d={`M${bellyCenterX - 15} 114.5 Q${bellyCenterX - 9.5} 118.5 ${bellyCenterX - 4} 114.5 M${bellyCenterX + 4} 114.5 Q${bellyCenterX + 9.5} 118.5 ${bellyCenterX + 15} 114.5`}
          fill="none"
          stroke={primary.light}
          strokeWidth="1.75"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d={`M${bellyCenterX - 15} 113.5 Q${bellyCenterX - 9.5} 117.5 ${bellyCenterX - 4} 113.5 M${bellyCenterX + 4} 113.5 Q${bellyCenterX + 9.5} 117.5 ${bellyCenterX + 15} 113.5`}
          fill="none"
          stroke={neutral.white}
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.88"
        />

        <path
          d={`M${bellyCenterX - 18} 124.5 Q${bellyCenterX - 12} 128.5 ${bellyCenterX - 6} 124.5 M${bellyCenterX - 4} 125.5 Q${bellyCenterX} 129.5 ${bellyCenterX + 4} 125.5 M${bellyCenterX + 6} 124.5 Q${bellyCenterX + 12} 128.5 ${bellyCenterX + 18} 124.5`}
          fill="none"
          stroke={primary.light}
          strokeWidth="1.65"
          strokeLinecap="round"
          opacity="0.62"
        />
      </g>

      {/* Bold Chin-to-Chest Cast Ambient Occlusion Shadow beneath Head */}
      <path
        d="M40 85.5 Q80 100.5 120 85.5 Q100 94.5 80 95.5 Q60 94.5 40 85.5 Z"
        fill={primary.coreShadow}
        opacity="0.34"
      />

      {/* Optional role collar bow */}
      {collarTrimColor && (
        <g transform={`translate(${bellyCenterX}, 94.5)`}>
          <path
            d="M0 0 L-8.6 -4.2 Q-10.6 0 -8.6 4.2 Z M0 0 L8.6 -4.2 Q10.6 0 8.6 4.2 Z"
            fill={collarTrimColor}
            stroke={primary.coreShadow}
            strokeWidth="0.65"
          />
          <circle cx="0" cy="0" r="2.7" fill={neutral.white} stroke={primary.coreShadow} strokeWidth="0.6" />
        </g>
      )}
    </g>
  );
}
