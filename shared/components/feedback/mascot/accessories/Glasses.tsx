"use client";

import React from "react";
import { BRAND_COLOR_SYSTEM } from "../config/brandColors";
import type { GlassesFrameStyle, OwlViewAngle, VariantAccentScheme } from "../types";

export interface GlassesProps {
  uid: string;
  frameStyle?: GlassesFrameStyle;
  accentScheme?: VariantAccentScheme;
  view?: OwlViewAngle;
}

/**
 * Refined Head-Anchored Eyewear (`round`, `square`, `visor`, `aviator`).
 * Proportioned specifically around the `r = 14.4` owl sclera (`leftCx = 60`, `rightCx = 100`, `cy = 56`):
 * - Rims cleanly enclose the *outer* eyeball contour (`rx = 15.6, ry = 13.8`) without slicing through irises/lashes.
 * - Keeps center nose bridge high & clear (`y = 53`) well above beak (`y = 64.5`) and eyebrows (`y = 35..38`).
 * - Replaces heavy dark rims & diagonal scratch lines with slender studio rims and soft translucent corner highlights.
 */
export function Glasses({
  uid,
  frameStyle = "round",
  accentScheme,
  view = "front",
}: GlassesProps) {
  const { primary, secondary, accent, neutral } = BRAND_COLOR_SYSTEM;
  const isThreeQuarter = view === "three-quarter";

  const leftCx = isThreeQuarter ? 66.5 : 60;
  const rightCx = isThreeQuarter ? 106.5 : 100;
  const bridgeX = isThreeQuarter ? 86.5 : 80;
  const cy = 55.8;
  const rScale = isThreeQuarter ? 0.89 : 1;

  const frameColor = accentScheme?.trimDark ?? accent.deep;
  const frameLight = accentScheme?.trimHighlight ?? accent.light;
  const frameTone = accentScheme?.trimTone ?? accent.base;

  // 1. Sleek Translucent AR Tech Visor (`Nam`)
  if (frameStyle === "visor") {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}_visor_lens`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={secondary.light} stopOpacity="0.2" />
            <stop offset="50%" stopColor={primary.tint} stopOpacity="0.1" />
            <stop offset="100%" stopColor={secondary.base} stopOpacity="0.22" />
          </linearGradient>
        </defs>
        <path
          d={`M${leftCx - 17} 45.5 Q${bridgeX} 43.0 ${rightCx + 15.5} 45.5 Q${rightCx + 17} 55.5 ${rightCx + 11.5} 63.5 Q${bridgeX + 5.5} 63.5 ${bridgeX} 57.5 Q${bridgeX - 5.5} 63.5 ${leftCx - 12} 63.5 Q${leftCx - 18} 55.5 ${leftCx - 17} 45.5 Z`}
          fill={`url(#${uid}_visor_lens)`}
          stroke={secondary.base}
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d={`M${leftCx - 16} 47 L${leftCx - 21} 49 M${rightCx + 14} 47 L${rightCx + 18.5} 49`}
          stroke={neutral.charcoal}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Soft curved lens shimmer */}
        <path
          d={`M${leftCx - 11} 48.5 Q${leftCx - 7} 47.5 ${leftCx - 5} 53 M${rightCx - 5} 48.5 Q${rightCx - 1} 47.5 ${rightCx + 1} 53`}
          fill="none"
          stroke={neutral.white}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.55"
        />
      </g>
    );
  }

  // 2. Classic Explorer Double-Bridge Aviator Eyewear (`Sam`) — sits cleanly over eyes (no awkward forehead band!)
  if (frameStyle === "aviator") {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}_av_rim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={frameLight} />
            <stop offset="55%" stopColor={frameTone} />
            <stop offset="100%" stopColor={frameColor} />
          </linearGradient>
        </defs>

        {/* Outer cheek temple tips */}
        <path
          d={`M${leftCx - 15.8} ${cy - 3} L${leftCx - 21} ${cy - 1.5} M${rightCx + 15.8 * rScale} ${cy - 3} L${rightCx + 19.5 * rScale} ${cy - 1.5}`}
          stroke={`url(#${uid}_av_rim)`}
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Sleek Teardrop-Rounded Aviator Lenses framing outside eyeballs */}
        <path
          d={`M${leftCx - 15.8} ${cy - 5} C${leftCx - 15.5} ${cy - 13.5} ${leftCx + 15} ${cy - 13.5} ${leftCx + 15.5} ${cy - 4.5} C${leftCx + 16} ${cy + 8.5} ${leftCx + 7} ${cy + 14.5} ${leftCx - 1.5} ${cy + 14.2} C${leftCx - 10.5} ${cy + 14} ${leftCx - 16} ${cy + 7} ${leftCx - 15.8} ${cy - 5} Z`}
          fill={secondary.tint}
          fillOpacity="0.16"
          stroke={`url(#${uid}_av_rim)`}
          strokeWidth="1.85"
        />
        <g transform={`translate(${rightCx}, ${cy}) scale(${rScale}, 1) translate(${-rightCx}, ${-cy})`}>
          <path
            d={`M${rightCx + 15.8} ${cy - 5} C${rightCx + 15.5} ${cy - 13.5} ${rightCx - 15} ${cy - 13.5} ${rightCx - 15.5} ${cy - 4.5} C${rightCx - 16} ${cy + 8.5} ${rightCx - 7} ${cy + 14.5} ${rightCx + 1.5} ${cy + 14.2} C${rightCx + 10.5} ${cy + 14} ${rightCx + 16} ${cy + 7} ${rightCx + 15.8} ${cy - 5} Z`}
            fill={secondary.tint}
            fillOpacity="0.16"
            stroke={`url(#${uid}_av_rim)`}
            strokeWidth="1.85"
          />
        </g>

        {/* Iconic Aviator Double Brow-Bar + Lower Bridge */}
        <path
          d={`M${leftCx + 13} ${cy - 9.5} Q${bridgeX} ${cy - 11.2} ${rightCx - 13 * rScale} ${cy - 9.5}`}
          fill="none"
          stroke={`url(#${uid}_av_rim)`}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d={`M${leftCx + 15} ${cy - 4.2} Q${bridgeX} ${cy - 6.2} ${rightCx - 15 * rScale} ${cy - 4.2}`}
          fill="none"
          stroke={`url(#${uid}_av_rim)`}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    );
  }

  // 3. Refined Rounded-Square Scholar Glasses (`Thầy Robert`) — thin airy slate rims + golden bridge accent
  if (frameStyle === "square") {
    return (
      <g>
        <path
          d={`M${leftCx - 15.8} ${cy - 3} L${leftCx - 21} ${cy - 2} M${rightCx + 15.8 * rScale} ${cy - 3} L${rightCx + 19 * rScale} ${cy - 2}`}
          stroke={neutral.charcoal}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect
          x={leftCx - 15.8}
          y={cy - 13.0}
          width="31.6"
          height="26.0"
          rx="8.5"
          fill={neutral.white}
          fillOpacity="0.08"
          stroke={neutral.charcoal}
          strokeWidth="1.95"
        />
        <rect
          x={rightCx - 15.8 * rScale}
          y={cy - 13.0}
          width={31.6 * rScale}
          height="26.0"
          rx="8.5"
          fill={neutral.white}
          fillOpacity="0.08"
          stroke={neutral.charcoal}
          strokeWidth="1.95"
        />
        {/* Clean Keyhole Bridge */}
        <path
          d={`M${leftCx + 15.5} ${cy - 3.2} Q${bridgeX} ${cy - 6.2} ${rightCx - 15.5 * rScale} ${cy - 3.2}`}
          fill="none"
          stroke={accent.mid}
          strokeWidth="1.95"
          strokeLinecap="round"
        />
      </g>
    );
  }

  // 4. Chic Wire-Rim Round-Oval Scholar Glasses (`Cô Linh`, `Mai`, default)
  // Frames cleanly OUTSIDE the `r = 14.4` eye border (`rx = 15.6, ry = 13.8`) without slicing through sclera or beak!
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}_glasses_rim`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={frameLight} />
          <stop offset="50%" stopColor={frameTone} />
          <stop offset="100%" stopColor={frameColor} />
        </linearGradient>
      </defs>

      {/* Delicate Temple Tips hugging cheek perimeter */}
      <path
        d={`M${leftCx - 15.6} ${cy - 1.5} L${leftCx - 20.8} ${cy - 0.5} M${rightCx + 15.6 * rScale} ${cy - 1.5} L${rightCx + 19.2 * rScale} ${cy - 0.5}`}
        stroke={`url(#${uid}_glasses_rim)`}
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Subtle translucent soft shadow strictly underneath lower outer rim curve */}
      <path
        d={`M${leftCx - 12} ${cy + 12.2} Q${leftCx} ${cy + 16.5} ${leftCx + 12} ${cy + 12.2}`}
        fill="none"
        stroke={primary.deep}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.14"
      />
      <path
        d={`M${rightCx - 12 * rScale} ${cy + 12.2} Q${rightCx} ${cy + 16.5} ${rightCx + 12 * rScale} ${cy + 12.2}`}
        fill="none"
        stroke={primary.deep}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.14"
      />

      {/* Left & Right Chic Wire-Rim Oval-Round Frames enclosing eyeballs cleanly */}
      <ellipse
        cx={leftCx}
        cy={cy}
        rx="15.6"
        ry="13.8"
        fill={neutral.white}
        fillOpacity="0.08"
        stroke={`url(#${uid}_glasses_rim)`}
        strokeWidth="1.85"
      />
      <ellipse
        cx={rightCx}
        cy={cy}
        rx={15.6 * rScale}
        ry="13.8"
        fill={neutral.white}
        fillOpacity="0.08"
        stroke={`url(#${uid}_glasses_rim)`}
        strokeWidth="1.85"
      />

      {/* Delicate Arched Nose Bridge clear above beak & between eyes */}
      <path
        d={`M${leftCx + 15.3} ${cy - 2.2} Q${bridgeX} ${cy - 5.2} ${rightCx - 15.3 * rScale} ${cy - 2.2}`}
        fill="none"
        stroke={`url(#${uid}_glasses_rim)`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </g>
  );
}
