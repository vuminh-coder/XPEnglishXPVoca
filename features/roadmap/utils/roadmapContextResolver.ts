import {
  CURATED_ROADMAP_STEPS,
  UNIT_CURRICULUM_CONFIGS,
} from "../data/curatedRoadmapPathway";
import { readRoadmapProgressFromLocal } from "./roadmapSessionSync";
import { useAuthStore } from "@/stores/authStore";

export interface ResolvedRoadmapContext {
  themeId: string;
  unitNumber: number;
  part: number;
  totalParts: number;
  isExplicitUrl: boolean;
}

/**
 * Resolves the active Roadmap (themeId, unitNumber, part, totalParts) context
 * without bundling heavy vocabulary datasets.
 * - When URL query params (?theme=...&unit=...&part=...) are present, normalizes and completes them.
 * - When navigated directly from the Sidebar (no URL params), inspects the learner's active
 *   Roadmap progression in localStorage so Practice, Word Link, and Sentence Builder
 *   automatically stay synchronized with the learner's current Unit and Part.
 */
export function resolveActiveRoadmapContext(params: {
  themeId?: string | null;
  unit?: string | number | null;
  part?: string | number | null;
  totalParts?: string | number | null;
  skillType?: "VOCAB" | "MATCH" | "SENTENCE" | "CHECKPOINT";
}): ResolvedRoadmapContext {
  const rawTheme = params.themeId?.trim() || "";
  const parsedUnit =
    typeof params.unit === "number"
      ? params.unit
      : params.unit
      ? parseInt(String(params.unit), 10)
      : NaN;
  const parsedPart =
    typeof params.part === "number"
      ? params.part
      : params.part
      ? parseInt(String(params.part), 10)
      : NaN;
  const parsedTotalParts =
    typeof params.totalParts === "number"
      ? params.totalParts
      : params.totalParts
      ? parseInt(String(params.totalParts), 10)
      : NaN;

  const defaultTotalParts = params.skillType === "CHECKPOINT" ? 1 : 2;

  // Case 1: Explicit theme or unit in URL query parameters
  if (rawTheme || (!Number.isNaN(parsedUnit) && parsedUnit >= 1)) {
    const unitConfig =
      (rawTheme
        ? UNIT_CURRICULUM_CONFIGS.find((u) => u.themeId === rawTheme)
        : undefined) ||
      (!Number.isNaN(parsedUnit)
        ? UNIT_CURRICULUM_CONFIGS.find((u) => u.unitNumber === parsedUnit)
        : undefined) ||
      UNIT_CURRICULUM_CONFIGS[0];

    const resolvedThemeId = rawTheme || unitConfig.themeId;
    const resolvedUnitNumber =
      !Number.isNaN(parsedUnit) && parsedUnit >= 1 ? parsedUnit : unitConfig.unitNumber;
    const resolvedTotalParts =
      !Number.isNaN(parsedTotalParts) && parsedTotalParts >= 1
        ? parsedTotalParts
        : defaultTotalParts;
    const resolvedPart =
      !Number.isNaN(parsedPart) && parsedPart >= 1
        ? Math.min(parsedPart, resolvedTotalParts)
        : 1;

    return {
      themeId: resolvedThemeId,
      unitNumber: resolvedUnitNumber,
      part: resolvedPart,
      totalParts: resolvedTotalParts,
      isExplicitUrl: true,
    };
  }

  // Case 2: Direct navigation (e.g. Sidebar click) — infer active Unit & Part from Roadmap progress
  const userId = useAuthStore.getState().user?.id;
  const { completedStepIds: completedSteps, stepSessions } =
    readRoadmapProgressFromLocal(userId);

  const completedSet = new Set(completedSteps);
  const firstIncompleteStep =
    CURATED_ROADMAP_STEPS.find((s) => !completedSet.has(s.id)) || CURATED_ROADMAP_STEPS[0];
  const activeUnitNumber = firstIncompleteStep?.unitNumber || 1;
  const unitConfig =
    UNIT_CURRICULUM_CONFIGS.find((u) => u.unitNumber === activeUnitNumber) ||
    UNIT_CURRICULUM_CONFIGS[0];

  const targetSkill = params.skillType || "VOCAB";
  const matchingSkillStep = CURATED_ROADMAP_STEPS.find(
    (s) => s.unitNumber === unitConfig.unitNumber && s.skillType === targetSkill
  );

  const stepTotalParts =
    !Number.isNaN(parsedTotalParts) && parsedTotalParts >= 1
      ? parsedTotalParts
      : matchingSkillStep?.totalSessions || defaultTotalParts;

  const doneSessions = matchingSkillStep ? stepSessions[matchingSkillStep.id] || 0 : 0;
  const inferredPart =
    !Number.isNaN(parsedPart) && parsedPart >= 1
      ? Math.min(parsedPart, stepTotalParts)
      : doneSessions < stepTotalParts
      ? doneSessions + 1
      : 1;

  return {
    themeId: unitConfig.themeId,
    unitNumber: unitConfig.unitNumber,
    part: inferredPart,
    totalParts: stepTotalParts,
    isExplicitUrl: false,
  };
}
