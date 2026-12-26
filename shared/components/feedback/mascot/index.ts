export { CompanionMascot3D } from "./CompanionMascot3D";
export { useMascotAnimation } from "./hooks/useMascotAnimation";
export { useMascotSpeakingPulse } from "./hooks/useMascotSpeakingPulse";
export { BRAND_COLOR_SYSTEM } from "./config/brandColors";
export type { BrandAccentKey } from "./config/brandColors";
export { CHARACTER_CONFIGS, SIZE_CLASSES } from "./config/characterConfig";
export {
  ACTION_BEHAVIORS,
  resolveLegacyMoodToAction,
  resolveHigherPriorityAction,
  resolveActiveAccessories,
} from "./config/animationConfig";
export type {
  CompanionCharacterId,
  CompanionMood,
  LegacyCompanionMood,
  RichMascotMood,
  MascotAction,
  MascotAccessory,
  MascotEffect,
  WingGesture,
  EyeState,
  LegPose,
  OwlViewAngle,
  GlassesFrameStyle,
  VariantAccentScheme,
  CompanionSize,
  CompanionMascot3DProps,
} from "./types";
