import type { CompanionCharacter } from "@/features/games/data/characterRoster";
import type { BrandAccentKey } from "./config/brandColors";

export type CompanionCharacterId = CompanionCharacter["id"];

export type LegacyCompanionMood =
  | "idle"
  | "speaking"
  | "happy"
  | "encourage"
  | "celebrate";

export type RichMascotMood =
  | "neutral"
  | "happy"
  | "excited"
  | "curious"
  | "thinking"
  | "encouraging"
  | "concerned"
  | "proud";

export type CompanionMood = LegacyCompanionMood | RichMascotMood;

export type MascotAction =
  | "idle"
  | "pacing"
  | "thinking"
  | "reading"
  | "writing"
  | "listening"
  | "speaking"
  | "recording"
  | "waving"
  | "curious"
  | "happy"
  | "encourage"
  | "concerned"
  | "oops"
  | "proud"
  | "clapping"
  | "jumping"
  | "celebrating"
  | "achievement"
  | "giving_hint";

export type MascotAccessory =
  | "glasses"
  | "book"
  | "pencil"
  | "trophy"
  | "headphones"
  | "backpack"
  | "graduation_cap"
  | "magnifying_glass";

export type MascotEffect =
  | "sparkle"
  | "soundwave_out"
  | "soundwave_in"
  | "lightbulb"
  | "thinking_dots"
  | "question"
  | "sweat";

export type WingGesture =
  | "idle"
  | "walking"
  | "waving"
  | "holding_book"
  | "tuck_book_side"
  | "holding_pencil"
  | "holding_trophy"
  | "pointing"
  | "clapping"
  | "celebrating"
  | "thinking"
  | "listening_cup"
  | "speaking"
  | "tuck";

export type EyeState =
  | "neutral"
  | "focused"
  | "surprised"
  | "happy"
  | "curious"
  | "thinking"
  | "encourage"
  | "proud";

export type LegPose = "stand" | "walk" | "jump" | "land" | "crouch";

export type OwlViewAngle = "front" | "three-quarter";

export type CompanionSize = "xs" | "sm" | "md" | "lg" | "xl";

export type GlassesFrameStyle = "round" | "square" | "visor" | "aviator";

export interface VariantAccentScheme {
  roleAccent: BrandAccentKey;
  trimTone: string;
  trimDark: string;
  trimHighlight: string;
}

export interface CompanionMascot3DProps {
  characterId?: CompanionCharacterId;
  name?: string;
  /** Supports both legacy 5 moods and rich semantic moods */
  mood?: CompanionMood;
  /** Rich event-driven learning action (overrides mood when provided) */
  action?: MascotAction;
  /** Explicit accessory array override */
  accessories?: MascotAccessory[];
  /** View angle support (`front` default, `three-quarter` 2.5D projection) */
  view?: OwlViewAngle;
  /** Preset responsive sizes or custom Tailwind dimension override */
  size?: CompanionSize;
  /** Optional explicit numeric pixel size (for strict 48/64/96/144/200px inspection) */
  pixelSize?: number;
  className?: string;
  showEffects?: boolean;
  onInteract?: () => void;
  disableMotion?: boolean;
}
