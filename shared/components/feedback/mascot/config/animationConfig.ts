import type {
  CompanionMood,
  CompanionSize,
  EyeState,
  LegPose,
  MascotAccessory,
  MascotAction,
  MascotEffect,
  WingGesture,
} from "../types";

export interface ActionBehaviorSpec {
  priority: 1 | 2 | 3 | 4 | 5;
  mood: CompanionMood;
  eyeState: EyeState;
  lookX: number | number[];
  lookY: number | number[];
  leftWing: WingGesture;
  rightWing: WingGesture;
  legPose: LegPose;
  /** Whether feet leave the ground together with the pelvis/torso bounce */
  isAirborne?: boolean;
  /** Scalar base head tilt interpolated via spring */
  headTiltDeg: number;
  /** Optional zero-origin head sway oscillation layered inside head spring */
  headSwayDeg?: number[];
  /** Zero-origin head vertical follow-through */
  headBobY: number[];
  /** Horizontal walk wave (only for `pacing`) */
  bodyX?: number[];
  /** Scalar base vertical offset (e.g. crouch +1.5) interpolated via spring */
  poseY?: number;
  /** Zero-origin vertical bounce/breath loop */
  bodyY: number[];
  /** Zero-origin torso roll loop */
  bodyRotate: number[];
  bodyScaleX?: number[];
  bodyScaleY?: number[];
  durationSec: number;
  times?: number[];
  effects: MascotEffect[];
  contextualAccessories: MascotAccessory[];
  primaryHeldProp?: "book" | "magnifying_glass" | "trophy" | "pencil";
}

export const ACTION_BEHAVIORS: Record<MascotAction, ActionBehaviorSpec> = {
  // Priority 1: Celebrations, Jumping & Achievements
  celebrating: {
    priority: 1,
    mood: "happy",
    eyeState: "happy",
    lookX: 0,
    lookY: -1,
    // Both wings physically clasp and lift the Trophy handles (fixes Image 6 floating trophy!)
    leftWing: "holding_trophy",
    rightWing: "holding_trophy",
    legPose: "jump",
    isAirborne: true,
    headTiltDeg: 0,
    headBobY: [0, -1.6, 0],
    bodyY: [0, -6.5, 0],
    bodyRotate: [0, -1.8, 0, 1.8, 0],
    bodyScaleX: [1, 0.98, 1.02, 0.98, 1],
    bodyScaleY: [1, 1.03, 0.98, 1.03, 1],
    durationSec: 1.35,
    effects: ["sparkle"],
    contextualAccessories: ["trophy"],
    primaryHeldProp: "trophy",
  },
  achievement: {
    priority: 1,
    mood: "proud",
    eyeState: "proud",
    lookX: 0,
    lookY: -1.2,
    leftWing: "holding_trophy",
    rightWing: "holding_trophy",
    legPose: "stand",
    isAirborne: true,
    headTiltDeg: -1,
    headBobY: [0, -1.4, 0],
    bodyY: [0, -5.0, 0],
    bodyRotate: [0, -1.2, 0, 1.2, 0],
    durationSec: 1.5,
    effects: ["sparkle"],
    contextualAccessories: ["graduation_cap", "trophy"],
    primaryHeldProp: "trophy",
  },
  jumping: {
    priority: 1,
    mood: "excited",
    eyeState: "happy",
    lookX: 0,
    lookY: -1,
    leftWing: "celebrating",
    rightWing: "celebrating",
    legPose: "jump",
    isAirborne: true,
    headTiltDeg: 0,
    headBobY: [0, -2.0, 0],
    bodyY: [0, -8.0, 0],
    bodyRotate: [0, -1.6, 0, 1.6, 0],
    bodyScaleX: [1, 0.97, 1.03, 1],
    bodyScaleY: [1, 1.04, 0.97, 1],
    durationSec: 1.15,
    effects: ["sparkle"],
    contextualAccessories: [],
  },

  // Priority 2: Direct Learning Feedback, Clapping & Hints
  happy: {
    priority: 2,
    mood: "happy",
    eyeState: "happy",
    lookX: 0,
    lookY: 0,
    leftWing: "celebrating",
    rightWing: "celebrating",
    legPose: "jump",
    isAirborne: true,
    headTiltDeg: -1.5,
    headBobY: [0, -1.4, 0],
    bodyY: [0, -5.2, 0],
    bodyRotate: [0, -1.4, 0, 1.4, 0],
    bodyScaleX: [1, 0.985, 1.02, 1],
    bodyScaleY: [1, 1.025, 0.985, 1],
    durationSec: 1.25,
    effects: ["sparkle"],
    contextualAccessories: [],
  },
  proud: {
    priority: 2,
    mood: "proud",
    eyeState: "proud",
    lookX: 0,
    lookY: -0.5,
    leftWing: "tuck",
    rightWing: "waving",
    legPose: "stand",
    headTiltDeg: -2,
    headBobY: [0, -1.0, 0],
    bodyY: [0, -2.4, 0],
    bodyRotate: [0, 1.0, 0],
    durationSec: 1.8,
    effects: ["sparkle"],
    contextualAccessories: [],
  },
  clapping: {
    priority: 2,
    mood: "happy",
    eyeState: "happy",
    lookX: 0,
    lookY: 0,
    leftWing: "clapping",
    rightWing: "clapping",
    legPose: "crouch",
    poseY: 1.0,
    headTiltDeg: 0,
    headBobY: [0, -1.2, 0],
    bodyY: [0, -2.4, 0],
    bodyRotate: [0, 0, 0],
    bodyScaleX: [1, 1.02, 1],
    bodyScaleY: [1, 0.985, 1],
    durationSec: 0.96,
    effects: ["sparkle"],
    contextualAccessories: [],
  },
  oops: {
    priority: 2,
    mood: "concerned",
    eyeState: "surprised",
    lookX: -1.4,
    lookY: 0,
    leftWing: "tuck",
    rightWing: "tuck",
    legPose: "crouch",
    poseY: 1.8,
    headTiltDeg: -5,
    headBobY: [0, 1.2, 0],
    bodyY: [0, 1.2, 0],
    bodyRotate: [0, -2.4, 2.4, 0],
    bodyScaleX: [1, 1.02, 1],
    bodyScaleY: [1, 0.975, 1],
    durationSec: 0.45,
    effects: ["sweat"],
    contextualAccessories: [],
  },
  concerned: {
    priority: 2,
    mood: "concerned",
    eyeState: "encourage",
    lookX: 0,
    lookY: 0.8,
    leftWing: "tuck",
    rightWing: "tuck",
    legPose: "crouch",
    poseY: 1.2,
    headTiltDeg: -4.5,
    headBobY: [0, 0.8, 0],
    bodyY: [0, -1.2, 0],
    bodyRotate: [0, -1.5, 0],
    durationSec: 2.2,
    effects: [],
    contextualAccessories: [],
  },
  encourage: {
    priority: 2,
    mood: "encouraging",
    eyeState: "encourage",
    lookX: 0,
    lookY: 0.5,
    leftWing: "idle",
    rightWing: "waving",
    legPose: "stand",
    headTiltDeg: -4.5,
    headBobY: [0, -1.0, 0],
    bodyY: [0, -1.8, 0],
    bodyRotate: [0, -1.4, 0.8, 0],
    durationSec: 2.2,
    effects: [],
    contextualAccessories: [],
  },
  giving_hint: {
    priority: 2,
    mood: "curious",
    eyeState: "curious",
    lookX: 2.2,
    lookY: -0.8,
    leftWing: "idle",
    rightWing: "pointing",
    legPose: "stand",
    headTiltDeg: 4.5,
    headBobY: [0, -1.0, 0],
    bodyY: [0, -2.0, 0],
    bodyRotate: [0, 1.4, 0],
    durationSec: 2.0,
    effects: ["lightbulb"],
    contextualAccessories: ["magnifying_glass"],
    primaryHeldProp: "magnifying_glass",
  },

  // Priority 3: Audio & Mic Modes
  speaking: {
    priority: 3,
    mood: "speaking",
    eyeState: "neutral",
    lookX: 0,
    lookY: 0,
    leftWing: "speaking",
    rightWing: "speaking",
    legPose: "stand",
    headTiltDeg: 1.5,
    headBobY: [0, -1.3, 0, -0.9, 0],
    bodyY: [0, -2.0, 0],
    bodyRotate: [0, -1.2, 1.2, 0],
    durationSec: 0.85,
    effects: ["soundwave_out"],
    contextualAccessories: [],
  },
  recording: {
    priority: 3,
    mood: "curious",
    eyeState: "focused",
    lookX: 1.8,
    lookY: 0,
    leftWing: "idle",
    rightWing: "listening_cup",
    legPose: "stand",
    headTiltDeg: -6,
    headBobY: [0, -0.8, 0],
    bodyY: [0, -1.4, 0],
    bodyRotate: [0, -1.2, 0],
    durationSec: 1.4,
    effects: ["soundwave_in"],
    contextualAccessories: ["headphones"],
  },
  listening: {
    priority: 3,
    mood: "curious",
    eyeState: "focused",
    lookX: 1.6,
    lookY: 0,
    leftWing: "idle",
    rightWing: "listening_cup",
    legPose: "stand",
    headTiltDeg: -5.5,
    headBobY: [0, -0.8, 0],
    bodyY: [0, -1.4, 0],
    bodyRotate: [0, -1.2, 0],
    durationSec: 1.5,
    effects: ["soundwave_in"],
    contextualAccessories: ["headphones"],
  },

  // Priority 4: Active Study Poses
  reading: {
    priority: 4,
    mood: "neutral",
    eyeState: "focused",
    lookX: [-1.6, 1.6, -1.6],
    lookY: 2.8,
    leftWing: "holding_book",
    rightWing: "holding_book",
    legPose: "stand",
    headTiltDeg: -2.5,
    headBobY: [0, 0.9, 0],
    bodyY: [0, -1.5, 0],
    bodyRotate: [0, -0.8, 0],
    durationSec: 2.8,
    effects: [],
    contextualAccessories: ["book"],
    primaryHeldProp: "book",
  },
  writing: {
    priority: 4,
    mood: "neutral",
    eyeState: "focused",
    lookX: 1.5,
    lookY: 2.4,
    leftWing: "tuck",
    rightWing: "holding_pencil",
    legPose: "stand",
    headTiltDeg: 3,
    headBobY: [0, 1.0, 0],
    bodyY: [0, -1.4, 0],
    bodyRotate: [0, 1.2, 0],
    durationSec: 1.5,
    effects: [],
    contextualAccessories: ["pencil"],
    primaryHeldProp: "pencil",
  },
  thinking: {
    priority: 4,
    mood: "thinking",
    eyeState: "thinking",
    lookX: -2.0,
    lookY: -2.4,
    leftWing: "idle",
    rightWing: "thinking",
    legPose: "stand",
    headTiltDeg: 4.5,
    headBobY: [0, -0.9, 0],
    bodyY: [0, -1.4, 0],
    bodyRotate: [0, -1.2, 0],
    durationSec: 2.6,
    effects: ["thinking_dots"],
    contextualAccessories: [],
  },
  curious: {
    priority: 4,
    mood: "curious",
    eyeState: "curious",
    lookX: 2.2,
    lookY: -0.8,
    leftWing: "idle",
    rightWing: "pointing",
    legPose: "stand",
    headTiltDeg: 5,
    headBobY: [0, -1.0, 0],
    bodyY: [0, -1.8, 0],
    bodyRotate: [0, 1.4, 0],
    durationSec: 2.1,
    effects: ["question"],
    contextualAccessories: ["magnifying_glass"],
    primaryHeldProp: "magnifying_glass",
  },
  waving: {
    priority: 4,
    mood: "happy",
    eyeState: "happy",
    lookX: 0,
    lookY: 0,
    leftWing: "idle",
    rightWing: "waving",
    legPose: "stand",
    headTiltDeg: -3.5,
    headBobY: [0, -1.4, 0],
    bodyY: [0, -2.6, 0],
    bodyRotate: [0, -1.8, 1.0, 0],
    durationSec: 1.45,
    effects: [],
    contextualAccessories: [],
  },

  // Priority 5: Natural Forward In-Place March ("pacing" — đi bước đều hướng về phía trước, không trượt ngang) & Gentle Breath Idle
  pacing: {
    priority: 5,
    mood: "curious",
    eyeState: "curious",
    lookX: [0, -0.8, 0, 0.8, 0],
    lookY: [0, 0.4, 0, 0.4, 0],
    leftWing: "walking",
    rightWing: "walking",
    legPose: "walk",
    headTiltDeg: 0,
    headSwayDeg: [0, 2.2, 0, -2.2, 0],
    headBobY: [0, -1.8, 0, -1.8, 0],
    bodyY: [0, -3.2, 0, -3.2, 0],
    bodyRotate: [0, -2.2, 0, 2.2, 0],
    bodyScaleX: [1, 1.022, 0.99, 1.022, 1],
    bodyScaleY: [1, 0.985, 1.015, 0.985, 1],
    durationSec: 2.0,
    effects: [],
    contextualAccessories: [],
  },
  idle: {
    priority: 5,
    mood: "idle",
    eyeState: "neutral",
    lookX: 0,
    lookY: 0,
    leftWing: "idle",
    rightWing: "idle",
    legPose: "stand",
    headTiltDeg: 0,
    headBobY: [0, -1.2, 0],
    bodyY: [0, -2.0, 0],
    bodyRotate: [0, -0.6, 0.6, 0],
    bodyScaleX: [1, 1.012, 1],
    bodyScaleY: [1, 0.99, 1],
    durationSec: 3.6,
    effects: [],
    contextualAccessories: [],
  },
};

const MOOD_TO_ACTION: Record<CompanionMood, MascotAction> = {
  idle: "idle",
  neutral: "idle",
  speaking: "speaking",
  happy: "happy",
  excited: "celebrating",
  celebrate: "celebrating",
  proud: "achievement",
  curious: "curious",
  thinking: "thinking",
  encourage: "encourage",
  encouraging: "encourage",
  concerned: "oops",
};

export function resolveLegacyMoodToAction(mood?: CompanionMood): MascotAction {
  if (!mood) return "idle";
  return MOOD_TO_ACTION[mood] || "idle";
}

export function resolveHigherPriorityAction(
  a: MascotAction,
  b: MascotAction
): MascotAction {
  return ACTION_BEHAVIORS[a].priority <= ACTION_BEHAVIORS[b].priority ? a : b;
}

/**
 * Resolves active accessories with strict physical continuity:
 * - `book` stays equipped during single-arm reactions (`encourage`, `waving`, `thinking`, `speaking`, `happy`)
 *   via left-arm tuck, only stowing for 2-hand clapping/jumping or explicit alternate tools (`trophy`, `pencil`, `magnifying_glass`).
 * - Right-hand tools (`pencil`, `magnifying_glass`) stow cleanly whenever the right wing performs a dedicated
 *   non-tool gesture (`thinking` chin-touch, `waving`, `celebrating`, `clapping`, `listening_cup`), eliminating floating collisions (Image 5).
 */
export function resolveActiveAccessories({
  explicitAccessories,
  defaultAccessories,
  action,
  size,
}: {
  explicitAccessories?: MascotAccessory[];
  defaultAccessories: MascotAccessory[];
  action: MascotAction;
  size: CompanionSize;
}): MascotAccessory[] {
  const behavior = ACTION_BEHAVIORS[action];
  const baseList = explicitAccessories ?? defaultAccessories;
  const combined = Array.from(
    new Set<MascotAccessory>([...baseList, ...behavior.contextualAccessories])
  );

  const hasCap = combined.includes("graduation_cap");
  const heldTarget = behavior.primaryHeldProp;

  const rightArmBusyWithoutPencil =
    behavior.rightWing !== "idle" &&
    behavior.rightWing !== "walking" &&
    behavior.rightWing !== "holding_pencil";

  const rightArmBusyWithoutMagnifier =
    behavior.rightWing !== "idle" &&
    behavior.rightWing !== "walking" &&
    behavior.rightWing !== "pointing";

  return combined.filter((acc) => {
    if (size === "xs" && (acc === "book" || acc === "trophy")) return false;
    if (hasCap && acc === "headphones") return false;

    if ((action === "clapping" || action === "jumping") && acc === "book") {
      return false;
    }
    if (acc === "pencil" && rightArmBusyWithoutPencil && heldTarget !== "pencil") {
      return false;
    }
    if (
      acc === "magnifying_glass" &&
      rightArmBusyWithoutMagnifier &&
      heldTarget !== "magnifying_glass"
    ) {
      return false;
    }

    if (
      heldTarget &&
      heldTarget !== acc &&
      (acc === "book" ||
        acc === "magnifying_glass" ||
        acc === "trophy" ||
        acc === "pencil")
    ) {
      return false;
    }
    return true;
  });
}
