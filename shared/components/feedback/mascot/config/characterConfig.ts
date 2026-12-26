import { BRAND_COLOR_SYSTEM } from "./brandColors";
import type {
  CompanionCharacterId,
  CompanionSize,
  GlassesFrameStyle,
  MascotAccessory,
  VariantAccentScheme,
} from "../types";

export interface CharacterVisualConfig {
  /** Strictly ONE unified brand accent scheme derived from the 4 XP English brand colors */
  accentScheme: VariantAccentScheme;
  defaultAccessories: MascotAccessory[];
  glassesStyle: GlassesFrameStyle;
  collarTrimColor?: string;
  headTrimColor?: string;
}

const makeBrandScheme = (
  key: VariantAccentScheme["roleAccent"]
): VariantAccentScheme => {
  switch (key) {
    case "primary":
      return {
        roleAccent: "primary",
        trimTone: BRAND_COLOR_SYSTEM.primary.base,
        trimDark: BRAND_COLOR_SYSTEM.primary.deep,
        trimHighlight: BRAND_COLOR_SYSTEM.primary.light,
      };
    case "secondary":
      return {
        roleAccent: "secondary",
        trimTone: BRAND_COLOR_SYSTEM.secondary.base,
        trimDark: BRAND_COLOR_SYSTEM.secondary.deep,
        trimHighlight: BRAND_COLOR_SYSTEM.secondary.light,
      };
    case "accent":
      return {
        roleAccent: "accent",
        trimTone: BRAND_COLOR_SYSTEM.accent.base,
        trimDark: BRAND_COLOR_SYSTEM.accent.deep,
        trimHighlight: BRAND_COLOR_SYSTEM.accent.light,
      };
    case "highlight":
      return {
        roleAccent: "highlight",
        trimTone: BRAND_COLOR_SYSTEM.highlight.base,
        trimDark: BRAND_COLOR_SYSTEM.highlight.shadow,
        trimHighlight: BRAND_COLOR_SYSTEM.highlight.bright,
      };
  }
};

/**
 * Unified Master-Owl Variant Registry:
 * ALL 7 companions share 100% identical Master Owl anatomy & proportions (`ONE MASTER MODEL`).
 * Variants differ strictly by Brand Accent Role (`Primary`, `Secondary`, `Accent`, `Highlight`),
 * eyewear style, and curated signature accessories.
 */
export const CHARACTER_CONFIGS: Record<CompanionCharacterId, CharacterVisualConfig> = {
  minh: {
    accentScheme: makeBrandScheme("accent"),
    defaultAccessories: ["headphones", "backpack"],
    glassesStyle: "aviator",
    headTrimColor: BRAND_COLOR_SYSTEM.accent.light,
  },
  linh: {
    accentScheme: makeBrandScheme("accent"),
    defaultAccessories: ["glasses", "book"],
    glassesStyle: "round",
  },
  nam: {
    accentScheme: makeBrandScheme("secondary"),
    defaultAccessories: ["glasses", "headphones"],
    glassesStyle: "visor",
    headTrimColor: BRAND_COLOR_SYSTEM.secondary.light,
  },
  mai: {
    accentScheme: makeBrandScheme("accent"),
    defaultAccessories: ["pencil"],
    glassesStyle: "round",
    collarTrimColor: BRAND_COLOR_SYSTEM.accent.base,
    headTrimColor: BRAND_COLOR_SYSTEM.accent.light,
  },
  robert: {
    accentScheme: makeBrandScheme("primary"),
    defaultAccessories: ["glasses", "book"],
    glassesStyle: "square",
    collarTrimColor: BRAND_COLOR_SYSTEM.secondary.base,
  },
  an: {
    accentScheme: makeBrandScheme("highlight"),
    defaultAccessories: ["backpack"],
    glassesStyle: "round",
    headTrimColor: BRAND_COLOR_SYSTEM.highlight.bright,
  },
  sam: {
    accentScheme: makeBrandScheme("highlight"),
    defaultAccessories: ["glasses", "magnifying_glass"],
    glassesStyle: "aviator",
    collarTrimColor: BRAND_COLOR_SYSTEM.highlight.base,
  },
};

export const SIZE_CLASSES: Record<CompanionSize, string> = {
  xs: "w-10 h-14 sm:w-12 sm:h-16",
  sm: "w-14 h-20 sm:w-20 sm:h-26 lg:w-22 lg:h-28",
  md: "w-20 h-24 sm:w-24 sm:h-30",
  lg: "w-24 h-32 sm:w-32 sm:h-40",
  xl: "w-36 h-44 sm:w-44 sm:h-56 lg:w-48 lg:h-60",
};
