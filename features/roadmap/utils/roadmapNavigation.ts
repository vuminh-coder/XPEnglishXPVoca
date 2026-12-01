import { parseInitialUnitNumber } from "./unitScrollSpy";
import type { ZiczacPathStep, ZiczacStepProgress } from "../types";

export interface RoadmapContextUrlParams {
  unitNumber?: number;
  themeId?: string;
  part?: number;
  totalParts?: number;
  clipLimit?: number;
  isFromRoadmap: boolean;
}

/**
 * Extracts normalized Roadmap context params (`unit`, `theme`, `part`, `totalParts`, `clipLimit`)
 * from either URLSearchParams or a query string without duplicating parsing across stage studios.
 */
export function parseRoadmapUrlContext(
  searchParams: { get: (key: string) => string | null } | null | undefined
): RoadmapContextUrlParams {
  if (!searchParams) {
    return { isFromRoadmap: false };
  }

  const unitNumber = parseInitialUnitNumber(searchParams.get("unit"));
  const themeId = searchParams.get("theme") || searchParams.get("themeId") || undefined;

  const rawPart = searchParams.get("part");
  const parsedPart = rawPart ? Number.parseInt(rawPart, 10) : NaN;
  const part = Number.isFinite(parsedPart) && parsedPart > 0 ? parsedPart : undefined;

  const rawTotal = searchParams.get("totalParts");
  const parsedTotal = rawTotal ? Number.parseInt(rawTotal, 10) : NaN;
  const totalParts = Number.isFinite(parsedTotal) && parsedTotal > 0 ? parsedTotal : undefined;

  const rawClip = searchParams.get("clipLimit");
  const parsedClip = rawClip ? Number.parseInt(rawClip, 10) : NaN;
  const clipLimit = Number.isFinite(parsedClip) && parsedClip > 0 ? parsedClip : undefined;

  return {
    unitNumber,
    themeId,
    part,
    totalParts,
    clipLimit,
    isFromRoadmap: Boolean(unitNumber || themeId),
  };
}

/**
 * Builds a contextual return path back to `/roadmap?unit=N` (or `/roadmap` when no unit applies).
 */
export function buildRoadmapReturnUrl(unitNumber?: number | string | null): string {
  if (typeof unitNumber === "number") {
    return Number.isFinite(unitNumber) && unitNumber > 0 ? `/roadmap?unit=${unitNumber}` : "/roadmap";
  }
  if (typeof unitNumber === "string" && unitNumber.trim()) {
    const parsed = Number.parseInt(unitNumber.trim(), 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return `/roadmap?unit=${parsed}`;
    }
  }
  return "/roadmap";
}

/**
 * Applies a soft sentence clip limit for multi-minute YouTube video lessons launched from Roadmap,
 * keeping standalone catalog playback uncut while keeping Roadmap units focused (e.g. 12 sentences).
 */
export function applyTranscriptClipLimit<T extends { transcript?: unknown[]; totalSentences?: number }>(
  lesson: T | null | undefined,
  clipLimit?: number
): T | null | undefined {
  if (!lesson || !clipLimit || clipLimit <= 0 || !Array.isArray(lesson.transcript)) {
    return lesson;
  }
  if (lesson.transcript.length <= clipLimit) {
    return lesson;
  }
  const slicedTranscript = lesson.transcript.slice(0, clipLimit);
  return {
    ...lesson,
    transcript: slicedTranscript,
    totalSentences: slicedTranscript.length,
  };
}

/**
 * Calculates dynamic practice URL based on session progress for multi-session steps (e.g. part 1 vs part 2)
 */
export function getStepPracticeUrl(
  step: ZiczacPathStep,
  stepProgress?: ZiczacStepProgress,
  isCompleted?: boolean
): string {
  let url = step.practicePath;
  if (stepProgress && stepProgress.completedSessions > 0 && !isCompleted) {
    const nextPart = Math.min(stepProgress.completedSessions + 1, step.totalSessions || 2);
    if (url.includes("part=")) {
      url = url.replace(/part=\d+/, `part=${nextPart}`);
    } else if (
      url.includes("/study/word-link") ||
      url.includes("/study/sentence-builder") ||
      url.includes("/study/practice")
    ) {
      const separator = url.includes("?") ? "&" : "?";
      url = `${url}${separator}part=${nextPart}&totalParts=${step.totalSessions || 2}`;
    }
  }
  return url;
}
