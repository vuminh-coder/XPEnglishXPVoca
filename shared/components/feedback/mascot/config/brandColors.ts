/**
 * Single Authoritative Color Source extracted directly from `app/styles/core/tokens.css`.
 * Enforces strict 4-brand-color discipline (Primary, Secondary, Accent, Highlight) + studio neutrals.
 */
export const BRAND_COLOR_SYSTEM = {
  /** Primary: Fountain Cobalt (`--primary-*`) */
  primary: {
    tint: "#eaf1fb",
    light: "#8db5e6",
    mid: "#296fc7",
    base: "#0b4ea2",
    deep: "#083d82",
    shadow: "#062b5c",
    coreShadow: "#041f44",
  },
  /** Secondary: Cobalt Ink (`--secondary-*`) */
  secondary: {
    tint: "#dce9f7",
    light: "#589bf0",
    base: "#185bb5",
    deep: "#0c2c59",
    core: "#091d3b",
  },
  /** Accent: Warm Study Amber (`--color-accent` / `--warning-*`) */
  accent: {
    tint: "#fef3c7",
    light: "#fde047",
    base: "#f2b94b",
    mid: "#d97706",
    deep: "#a65b00",
    shadow: "#854600",
  },
  /** Highlight: Study Emerald (`--color-success` / `--success-*`) */
  highlight: {
    tint: "#e6f4ee",
    bright: "#5ce0aa",
    base: "#0e6b47",
    deep: "#0a5437",
    shadow: "#073d28",
  },
  /** Studio Neutrals (`--neutral-*`) */
  neutral: {
    white: "#ffffff",
    ivory: "#f6f8fb",
    paper: "#edf1f7",
    edge: "#d7e0ec",
    slateBorder: "#b9c7da",
    mutedSlate: "#505f74",
    charcoal: "#253247",
    ink: "#121b28",
    pupil: "#0d121c",
  },
} as const;

export type BrandAccentKey = "primary" | "secondary" | "accent" | "highlight";
