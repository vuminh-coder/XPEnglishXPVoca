// Backwards-compatible adapter re-exporting the modular 3D Learning Companion System.
export {
  CompanionMascot3D,
  useMascotAnimation,
  useMascotSpeakingPulse,
  BRAND_COLOR_SYSTEM,
  CHARACTER_CONFIGS,
  SIZE_CLASSES,
  ACTION_BEHAVIORS,
  resolveLegacyMoodToAction,
  resolveHigherPriorityAction,
  resolveActiveAccessories,
} from "./mascot";

export type {
  BrandAccentKey,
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
} from "./mascot";
