"use client";

import React, { useEffect, useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CHARACTER_CONFIGS, SIZE_CLASSES } from "./config/characterConfig";
import {
  ACTION_BEHAVIORS,
  resolveActiveAccessories,
  resolveLegacyMoodToAction,
} from "./config/animationConfig";
import { MasterOwlGroundShadow, MasterOwlLegs } from "./parts/MasterOwlLegs";
import { MasterOwlTorso } from "./parts/MasterOwlTorso";
import { MasterOwlWings, type HeldRightWingProp } from "./parts/MasterOwlWings";
import { MasterOwlHead } from "./parts/MasterOwlHead";
import { MascotEffects } from "./parts/MascotEffects";
import { Glasses } from "./accessories/Glasses";
import { Book } from "./accessories/Book";
import { Trophy } from "./accessories/Trophy";
import { Headphones } from "./accessories/Headphones";
import { BackpackRear, BackpackStraps } from "./accessories/Backpack";
import { GraduationCap } from "./accessories/GraduationCap";
import type {
  CompanionCharacterId,
  CompanionMascot3DProps,
  MascotAction,
  WingGesture,
} from "./types";

/**
 * Chest-level foreground arms render above torso/book/trophy (`clapping`, `holding_book`,
 * `tuck_book_side`, `holding_trophy`, `holding_pencil`).
 */
const isForegroundCrossWing = (gesture: WingGesture) =>
  gesture === "clapping" ||
  gesture === "holding_book" ||
  gesture === "tuck_book_side" ||
  gesture === "holding_trophy" ||
  gesture === "holding_pencil";

/**
 * Chin/cheek-resting arms (`thinking`) render in torso space ABOVE the lower jaw/head layer
 * so the bent elbow and raised paw resting on the chin are never occluded behind the head!
 */
const isOverHeadCrossWing = (gesture: WingGesture) => gesture === "thinking";

/**
 * 2.5D Volumetric Layered SVG + 2-Layer Spring-Rigged Mascot Engine (`viewBox="0 0 160 180"`).
 * - Zero 0ms state-switch snaps: Scalar `Pose Springs` glide between states while zero-origin `Micro-Loops` oscillate smoothly.
 * - Connected Hip-to-Foot hierarchy: Airborne jumps lift legs & torso as one unit; grounded stances keep 20.5px safe hip overlap.
 * - Parented Right-Wing Socket: `Pencil` and `MagnifyingGlass` move inside the wing's own bone matrix with `WingThumbCap` grip.
 * - Two-state Physical `Book`: Open 2-page `"ABC"` book at rest, closed folded book tucked under left arm during single-arm gestures.
 */
const CHARACTER_IDS = Object.keys(CHARACTER_CONFIGS) as CompanionCharacterId[];

export function CompanionMascot3D({
  characterId,
  name = "XP Companion",
  mood,
  action,
  accessories,
  view = "front",
  size = "sm",
  pixelSize,
  className = "",
  showEffects = true,
  onInteract,
  disableMotion,
}: CompanionMascot3DProps) {
  const uid = useId().replace(/:/g, "_");
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = disableMotion ? false : !prefersReducedMotion;
  const [isHovered, setIsHovered] = useState(false);

  // When caller omits `characterId`, pick a random companion client-side without SSR hydration mismatch
  const [randomCharacterId, setRandomCharacterId] = useState<CompanionCharacterId>("linh");
  useEffect(() => {
    if (characterId === undefined && CHARACTER_IDS.length > 0) {
      const idx = Math.floor(Math.random() * CHARACTER_IDS.length);
      setRandomCharacterId(CHARACTER_IDS[idx]);
    }
  }, [characterId]);

  const resolvedCharacterId = characterId ?? randomCharacterId;
  const config = CHARACTER_CONFIGS[resolvedCharacterId] || CHARACTER_CONFIGS.linh;
  const requestedAction: MascotAction = action ?? resolveLegacyMoodToAction(mood);
  const resolvedAction: MascotAction =
    isHovered && requestedAction === "pacing" ? "idle" : requestedAction;
  const behavior = ACTION_BEHAVIORS[resolvedAction];

  const activeAccessories = resolveActiveAccessories({
    explicitAccessories: accessories,
    defaultAccessories: config.defaultAccessories,
    action: resolvedAction,
    size,
  });

  const has = (item: (typeof activeAccessories)[number]) =>
    activeAccessories.includes(item);

  // Determine whether right wing is performing a free single-arm gesture so book folds neatly under left wing
  const rightWingActiveFree =
    behavior.rightWing !== "idle" &&
    behavior.rightWing !== "walking" &&
    behavior.rightWing !== "holding_book" &&
    behavior.rightWing !== "holding_trophy" &&
    behavior.rightWing !== "clapping" &&
    behavior.rightWing !== "tuck";

  const bookTuckSide: "center" | "left" =
    has("book") && rightWingActiveFree ? "left" : "center";

  // Parented right-hand tool prop locked directly inside Right Wing bone matrix
  const heldRightProp: HeldRightWingProp = has("pencil")
    ? "pencil"
    : has("magnifying_glass")
      ? "magnifying_glass"
      : null;

  const leftWingGesture: WingGesture = has("trophy")
    ? "holding_trophy"
    : has("book")
      ? bookTuckSide === "left"
        ? "tuck_book_side"
        : "holding_book"
      : behavior.leftWing;

  const rightWingGesture: WingGesture = has("trophy")
    ? "holding_trophy"
    : has("book") && bookTuckSide === "center"
      ? "holding_book"
      : heldRightProp === "pencil"
        ? "holding_pencil"
        : heldRightProp === "magnifying_glass"
          ? "pointing"
          : behavior.rightWing;

  const isBotSpeaking = resolvedAction === "speaking";
  const isLearnerRecording =
    resolvedAction === "recording" || resolvedAction === "listening";
  const isSurprised = resolvedAction === "oops" || resolvedAction === "curious";
  const isHappy =
    resolvedAction === "happy" ||
    resolvedAction === "celebrating" ||
    resolvedAction === "jumping" ||
    resolvedAction === "clapping" ||
    resolvedAction === "waving";

  const isWalking = resolvedAction === "pacing" && Boolean(behavior.bodyX);
  const isAirborne = Boolean(behavior.isAirborne);
  const isCrouching = behavior.legPose === "crouch";

  const scalarHeadTilt =
    behavior.headTiltDeg + (isHovered && resolvedAction === "idle" ? 5 : 0);

  const explicitStyle: React.CSSProperties | undefined = pixelSize
    ? { width: `${pixelSize}px`, height: `${Math.round(pixelSize * 1.125)}px` }
    : undefined;

  const renderTorsoAndHead = () => (
    <>
      {/* Rear Backpack Shell behind torso */}
      {has("backpack") && (
        <BackpackRear
          uid={uid}
          accentScheme={config.accentScheme}
          view={view}
        />
      )}

      {/* Seamless Plush Torso */}
      <MasterOwlTorso
        uid={uid}
        view={view}
        collarTrimColor={config.collarTrimColor}
      />

      {/* Backpack Foreground Shoulder Straps */}
      {has("backpack") && (
        <BackpackStraps accentScheme={config.accentScheme} view={view} />
      )}

      {/* Side-Plane Empty & Outward Wings (`rendered cleanly in front of torso flanks so hanging arms never hide behind hip!`) */}
      {!isForegroundCrossWing(leftWingGesture) && !isOverHeadCrossWing(leftWingGesture) && (
        <MasterOwlWings
          uid={`${uid}_wl`}
          leftGesture={leftWingGesture}
          rightGesture={rightWingGesture}
          renderSide="left"
          view={view}
          walkDurationSec={behavior.durationSec}
          shouldAnimate={shouldAnimate}
        />
      )}
      {!isForegroundCrossWing(rightWingGesture) && !isOverHeadCrossWing(rightWingGesture) && (
        <MasterOwlWings
          uid={`${uid}_wr`}
          leftGesture={leftWingGesture}
          rightGesture={rightWingGesture}
          heldRightProp={heldRightProp}
          isWriting={resolvedAction === "writing"}
          isInspecting={
            resolvedAction === "curious" || resolvedAction === "giving_hint"
          }
          accentScheme={config.accentScheme}
          renderSide="right"
          view={view}
          walkDurationSec={behavior.durationSec}
          shouldAnimate={shouldAnimate}
        />
      )}

      {/* Book (Open 2-Page Center OR Closed Side-Tucked Left) */}
      {has("book") && (
        <Book
          uid={uid}
          accentScheme={config.accentScheme}
          isActiveReading={resolvedAction === "reading"}
          tuckSide={bookTuckSide}
          view={view}
          shouldAnimate={shouldAnimate}
        />
      )}

      {/* Clasped Victory Trophy */}
      {has("trophy") && (
        <Trophy
          uid={uid}
          isCelebrating={
            resolvedAction === "celebrating" || resolvedAction === "achievement"
          }
          view={view}
          shouldAnimate={shouldAnimate}
        />
      )}

      {/* Foreground Chest-Crossing Wings (`holding_book`, `holding_trophy`, `thinking`, `clapping`, `holding_pencil`) */}
      {isForegroundCrossWing(leftWingGesture) && (
        <MasterOwlWings
          uid={`${uid}_wlf`}
          leftGesture={leftWingGesture}
          rightGesture={rightWingGesture}
          renderSide="left"
          view={view}
          walkDurationSec={behavior.durationSec}
          shouldAnimate={shouldAnimate}
        />
      )}
      {isForegroundCrossWing(rightWingGesture) && (
        <MasterOwlWings
          uid={`${uid}_wrf`}
          leftGesture={leftWingGesture}
          rightGesture={rightWingGesture}
          heldRightProp={heldRightProp}
          isWriting={resolvedAction === "writing"}
          isInspecting={
            resolvedAction === "curious" || resolvedAction === "giving_hint"
          }
          accentScheme={config.accentScheme}
          renderSide="right"
          view={view}
          walkDurationSec={behavior.durationSec}
          shouldAnimate={shouldAnimate}
        />
      )}

      {/* 2-Layer Decoupled Head Assembly (Outer Scalar Spring + Inner Zero-Origin Micro-Loop) */}
      <motion.g
        initial={false}
        animate={{ rotate: scalarHeadTilt }}
        transition={
          shouldAnimate
            ? { type: "spring", stiffness: 175, damping: 18, mass: 0.85 }
            : { duration: 0 }
        }
        style={{ transformOrigin: "80px 88px", transformBox: "view-box" }}
      >
        <motion.g
          animate={
            shouldAnimate
              ? {
                  y: behavior.headBobY,
                  rotate: behavior.headSwayDeg ?? 0,
                }
              : { y: 0, rotate: 0 }
          }
          transition={
            shouldAnimate
              ? {
                  duration: behavior.durationSec,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0 }
          }
          style={{ transformOrigin: "80px 88px", transformBox: "view-box" }}
        >
          <MasterOwlHead
            uid={uid}
            eyeState={behavior.eyeState}
            lookX={behavior.lookX}
            lookY={behavior.lookY}
            gazeDurationSec={behavior.durationSec}
            gazeTimes={behavior.times}
            isSpeaking={isBotSpeaking}
            isSurprised={isSurprised}
            isHappy={isHappy}
            view={view}
            headTrimColor={config.headTrimColor}
            shouldAnimate={shouldAnimate}
          />

          {has("glasses") && (
            <Glasses
              uid={uid}
              frameStyle={config.glassesStyle}
              accentScheme={config.accentScheme}
              view={view}
            />
          )}
          {has("headphones") && (
            <Headphones
              uid={uid}
              accentScheme={config.accentScheme}
              showMic={isLearnerRecording}
              isPulsing={isBotSpeaking || isLearnerRecording}
              view={view}
              shouldAnimate={shouldAnimate}
            />
          )}
          {has("graduation_cap") && (
            <GraduationCap
              uid={uid}
              view={view}
              shouldAnimate={shouldAnimate}
            />
          )}
        </motion.g>
      </motion.g>

      {/* Chin-resting arms (`thinking`) pinned to torso shoulder yet layered over jawline */}
      {isOverHeadCrossWing(rightWingGesture) && (
        <MasterOwlWings
          uid={`${uid}_wro`}
          leftGesture={leftWingGesture}
          rightGesture={rightWingGesture}
          accentScheme={config.accentScheme}
          renderSide="right"
          view={view}
          walkDurationSec={behavior.durationSec}
          shouldAnimate={shouldAnimate}
        />
      )}
    </>
  );

  return (
    <div
      role="img"
      aria-label={name}
      data-testid="companion-mascot-3d"
      data-character={resolvedCharacterId}
      data-view={view}
      data-mood={behavior.mood}
      data-action={resolvedAction}
      data-accessories={activeAccessories.join(",")}
      onClick={onInteract}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={explicitStyle}
      className={`relative inline-flex items-end justify-center select-none shrink-0 pointer-events-auto ${
        onInteract ? "cursor-pointer" : ""
      } ${pixelSize ? "" : SIZE_CLASSES[size]} ${className}`}
    >
      <svg
        viewBox="0 0 160 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full overflow-visible drop-shadow-[0_6px_14px_rgba(12,44,89,0.16)] dark:drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] pointer-events-none"
      >
        {/* Contextual Visual Cue Layer */}
        {showEffects && (
          <MascotEffects effects={behavior.effects} shouldAnimate={shouldAnimate} />
        )}

        {/* Floor Contact Shadow (remains on ground at y=167, shrinks during jumps & glides with pacing) */}
        <MasterOwlGroundShadow
          uid={uid}
          isWalking={isWalking}
          walkX={behavior.bodyX}
          walkDurationSec={behavior.durationSec}
          isAirborne={isAirborne}
          airborneDurationSec={behavior.durationSec}
          isCrouching={isCrouching}
          view={view}
          shouldAnimate={shouldAnimate}
        />

        {/* Layer 1 Locomotion Wrapper: Glides both Legs & Torso horizontally; springs smoothly to x=0 when interrupted! */}
        <motion.g
          initial={false}
          animate={
            shouldAnimate && isWalking && behavior.bodyX
              ? { x: behavior.bodyX }
              : { x: 0 }
          }
          transition={
            shouldAnimate && isWalking && behavior.bodyX
              ? { duration: behavior.durationSec, repeat: Infinity, ease: "easeInOut" }
              : { type: "spring", stiffness: 170, damping: 20 }
          }
        >
          {/* Grounded Legs stay planted on floor when not jumping; Airborne Legs ride inside Pelvis Jump below! */}
          {!isAirborne && (
            <MasterOwlLegs
              uid={uid}
              legPose={behavior.legPose}
              walkDurationSec={behavior.durationSec}
              isAirborne={false}
              view={view}
              shouldAnimate={shouldAnimate}
            />
          )}

          {/* Layer 2 Scalar Pelvis Pose Spring (crouch/airborne offset transitions smoothly without snap) */}
          <motion.g
            initial={false}
            animate={{
              y: !shouldAnimate && isAirborne ? -5 : behavior.poseY ?? 0,
            }}
            transition={
              shouldAnimate
                ? { type: "spring", stiffness: 180, damping: 19 }
                : { duration: 0 }
            }
            style={{ transformOrigin: "80px 144px", transformBox: "view-box" }}
          >
            {/* Layer 3 Zero-Origin Pelvis Bounce / Breath Loop */}
            <motion.g
              animate={
                shouldAnimate
                  ? {
                      y: behavior.bodyY,
                      rotate: behavior.bodyRotate,
                      scaleX: behavior.bodyScaleX ?? 1,
                      scaleY: behavior.bodyScaleY ?? 1,
                    }
                  : { y: 0, rotate: 0, scaleX: 1, scaleY: 1 }
              }
              transition={
                shouldAnimate
                  ? {
                      duration: behavior.durationSec,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
                  : { duration: 0 }
              }
              style={{ transformOrigin: "80px 144px", transformBox: "view-box" }}
            >
              {/* When Airborne (`happy`, `celebrating`, `jumping`, `achievement`), Legs ride WITH the Pelvis so they NEVER detach! */}
              {isAirborne && (
                <MasterOwlLegs
                  uid={uid}
                  legPose={behavior.legPose}
                  isAirborne={true}
                  airborneDurationSec={behavior.durationSec}
                  view={view}
                  shouldAnimate={shouldAnimate}
                />
              )}

              {renderTorsoAndHead()}
            </motion.g>
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
}
