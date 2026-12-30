import type { LearnedVocabulary } from "@/shared/types";
import { partitionVocabularyPool } from "@/features/vocabulary/utils/vocabularyPartition";
import { buildRoadmapReturnUrl } from "@/features/roadmap/utils/roadmapNavigation";
import {
  isValidSmartDeckId,
  normalizeMacroTab,
  resolveSmartDeck,
  resolveStudioReturnTarget,
  resolveThemeDeck,
  type PracticeMacroTab,
} from "./vocabDeckResolver";

export const PRACTICE_RESULT_SESSION_KEY = "xp_vocab_result_snapshot_v1";
const CHECKPOINT_PASS_PERCENT = 70;

export interface PracticeResultSnapshot {
  version: 1;
  createdAt: number;
  contextKey: string;
  themeId?: string | null;
  deckId?: string | null;
  unitNumber?: number;
  tab: PracticeMacroTab;
  subMode?: string | null;
  mode?: string | null;
  seed?: string | null;
  level?: string | null;
  from?: string | null;
  topicLabel: string;
  levelLabel: string;
  totalWords: number;
  correctCount: number;
  totalEarnedXp: number;
  elapsedTime: number;
  currentPart: number;
  totalParts: number;
  hasNextPart: boolean;
  nextPartNumber?: number;
  isCheckpoint: boolean;
  isCheckpointPassed: boolean;
  characterIdx: number;
  studioUrl: string;
  nextPartUrl?: string;
  roadmapReturnUrl: string;
  returnLabel: string;
}

export interface PracticeResultQueryInput {
  theme?: string | null;
  tab?: string | null;
  subMode?: string | null;
  mode?: string | null;
  part?: number | string | null;
  totalParts?: number | string | null;
  unit?: number | string | null;
  deck?: string | null;
  seed?: string | null;
  level?: string | null;
  from?: string | null;
  xp?: number | null;
  correct?: number | null;
  total?: number | null;
  time?: number | null;
  basePath?: string;
}

export function formatPracticeDuration(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function toCleanString(value?: string | number | null): string | null {
  if (value === null || value === undefined) return null;
  const str = String(value).trim();
  return str.length > 0 ? str : null;
}

function parseNonNegativeInt(raw?: string | null): number | null {
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

function parsePositiveInt(raw?: string | number | null): number | null {
  if (raw === null || raw === undefined) return null;
  const parsed = typeof raw === "number" ? raw : Number.parseInt(String(raw), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return null;
  return Math.floor(parsed);
}

export function buildPracticeContextKey(params: {
  theme?: string | null;
  deck?: string | null;
  unit?: string | number | null;
  part?: string | number | null;
  mode?: string | null;
  subMode?: string | null;
}): string {
  const isCp =
    params.mode === "checkpoint" || params.subMode === "checkpoint" ? "cp" : "";
  return [
    toCleanString(params.theme) ?? "",
    toCleanString(params.deck) ?? "",
    toCleanString(params.unit) ?? "",
    toCleanString(params.part) ?? "1",
    isCp,
  ].join("|");
}

function appendContextQueryParams(
  query: URLSearchParams,
  params: PracticeResultQueryInput,
  partOverride?: number | null
): void {
  const theme = toCleanString(params.theme);
  const deck = toCleanString(params.deck);
  const unit = toCleanString(params.unit);
  const tab = toCleanString(params.tab);
  const mode = toCleanString(params.mode);
  const subMode = toCleanString(params.subMode);
  const part = partOverride !== undefined ? toCleanString(partOverride) : toCleanString(params.part);
  const totalParts = toCleanString(params.totalParts);
  const seed = toCleanString(params.seed);
  const level = toCleanString(params.level);
  const from = toCleanString(params.from);

  if (theme) query.set("theme", theme);
  if (deck) query.set("deck", deck);
  if (unit) query.set("unit", unit);
  if (tab) query.set("tab", tab);
  if (mode) query.set("mode", mode);
  if (subMode && subMode !== mode) query.set("subMode", subMode);
  if (part) query.set("part", part);
  if (totalParts) query.set("totalParts", totalParts);
  if (seed) query.set("seed", seed);
  if (level) query.set("level", level);
  if (from) query.set("from", from);
}

/**
 * Builds canonical `/vocabulary` launch URL (for Restart Part or Next Part).
 */
export function buildStudioLaunchUrl(
  params: PracticeResultQueryInput,
  partOverride?: number | null
): string {
  const basePath = params.basePath || "/vocabulary";
  const query = new URLSearchParams();
  appendContextQueryParams(query, params, partOverride);
  const qs = query.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/**
 * Builds canonical child route URL `/vocabulary/result?...` preserving studio context and metrics.
 */
export function buildPracticeResultUrl(params: PracticeResultQueryInput): string {
  const query = new URLSearchParams();
  appendContextQueryParams(query, params);

  if (typeof params.total === "number" && Number.isFinite(params.total) && params.total >= 0) {
    query.set("total", String(Math.floor(params.total)));
  }
  if (typeof params.correct === "number" && Number.isFinite(params.correct) && params.correct >= 0) {
    query.set("correct", String(Math.floor(params.correct)));
  }
  if (typeof params.xp === "number" && Number.isFinite(params.xp) && params.xp >= 0) {
    query.set("xp", String(Math.floor(params.xp)));
  }
  if (typeof params.time === "number" && Number.isFinite(params.time) && params.time >= 0) {
    query.set("time", String(Math.floor(params.time)));
  }

  const qs = query.toString();
  return qs ? `/vocabulary/result?${qs}` : "/vocabulary/result";
}

export function savePracticeResultSnapshot(snapshot: PracticeResultSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(PRACTICE_RESULT_SESSION_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota / private mode storage restrictions
  }
}

export function loadPracticeResultSnapshot(
  expectedContextKey?: string
): PracticeResultSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PRACTICE_RESULT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PracticeResultSnapshot> | null;
    if (
      !parsed ||
      parsed.version !== 1 ||
      typeof parsed.totalWords !== "number" ||
      typeof parsed.correctCount !== "number" ||
      typeof parsed.totalEarnedXp !== "number" ||
      typeof parsed.elapsedTime !== "number" ||
      typeof parsed.studioUrl !== "string"
    ) {
      return null;
    }
    if (expectedContextKey && parsed.contextKey !== expectedContextKey) {
      return null;
    }
    return parsed as PracticeResultSnapshot;
  } catch {
    return null;
  }
}

export function clearPracticeResultSnapshot(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(PRACTICE_RESULT_SESSION_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function hasExplicitPracticeResultQuery(searchParams: URLSearchParams): boolean {
  return Boolean(
    searchParams.get("theme") ||
      searchParams.get("themeId") ||
      searchParams.get("deck") ||
      searchParams.get("unit") ||
      searchParams.get("total") !== null ||
      searchParams.get("xp") !== null
  );
}

/**
 * Reconstructs a full PracticeResultSnapshot cleanly from `/vocabulary/result` query parameters
 * when `sessionStorage` is empty (e.g. reload, shared tab, or direct navigation with theme/deck/unit).
 */
export function resolvePracticeResultFromSearchParams(
  searchParams: URLSearchParams,
  learnedVocabs: LearnedVocabulary[] = []
): PracticeResultSnapshot | null {
  const themeParam = searchParams.get("themeId") || searchParams.get("theme");
  const deckParam = searchParams.get("deck");
  const unitParam = searchParams.get("unit");
  const partParam = searchParams.get("part");
  const totalPartsParam = searchParams.get("totalParts");
  const tab = normalizeMacroTab(searchParams.get("tab"));
  const modeParam = searchParams.get("mode");
  const subModeParam = searchParams.get("subMode");
  const seedParam = searchParams.get("seed");
  const levelParam = searchParams.get("level");
  const fromParam = searchParams.get("from");

  const queryTotal = parseNonNegativeInt(searchParams.get("total"));
  const queryCorrect = parseNonNegativeInt(searchParams.get("correct"));
  const queryXp = parseNonNegativeInt(searchParams.get("xp"));
  const queryTime = parseNonNegativeInt(searchParams.get("time"));

  const hasDeckOrUnitContext = Boolean(themeParam || isValidSmartDeckId(deckParam) || unitParam);
  if (!hasDeckOrUnitContext && queryTotal === null && queryXp === null) {
    return null;
  }

  const isCheckpoint = modeParam === "checkpoint" || subModeParam === "checkpoint";

  const resolvedDeck =
    isValidSmartDeckId(deckParam) && !isCheckpoint
      ? resolveSmartDeck(deckParam, learnedVocabs, seedParam)
      : hasDeckOrUnitContext
      ? resolveThemeDeck(themeParam, unitParam)
      : null;

  const resolvedTotalParts = isCheckpoint
    ? 1
    : parsePositiveInt(totalPartsParam) ?? resolvedDeck?.defaultTotalParts ?? 1;

  const rawPart = isCheckpoint ? 1 : parsePositiveInt(partParam) ?? 1;
  const resolvedPart = Math.min(rawPart, Math.max(1, resolvedTotalParts));

  const partition =
    resolvedDeck && resolvedDeck.pool.length > 0 && !isCheckpoint
      ? partitionVocabularyPool(resolvedDeck.pool, {
          part: resolvedPart,
          totalParts: resolvedTotalParts,
        })
      : null;

  const currentPart = partition?.currentPart ?? resolvedPart;
  const totalParts = partition?.totalParts ?? resolvedTotalParts;
  const hasNextPart = !isCheckpoint && (partition ? partition.hasNextPart : currentPart < totalParts);
  const nextPartNumber = hasNextPart ? partition?.nextPartNumber ?? currentPart + 1 : undefined;

  const totalWords =
    queryTotal ??
    (isCheckpoint
      ? Math.min(15, resolvedDeck?.pool.length || 15)
      : partition?.items.length || resolvedDeck?.pool.length || 0);

  const safeCorrectCount = Math.min(totalWords, queryCorrect ?? 0);
  const totalEarnedXp = queryXp ?? 0;
  const elapsedTime = queryTime ?? 0;

  const accuracyPercent =
    totalWords > 0 ? Math.round((safeCorrectCount / totalWords) * 100) : 0;
  const isCheckpointPassed = isCheckpoint && accuracyPercent >= CHECKPOINT_PASS_PERCENT;

  const unitNumber = resolvedDeck?.roadmapUnitNumber ?? parsePositiveInt(unitParam) ?? undefined;
  const resolvedThemeId = resolvedDeck?.themeId ?? themeParam ?? null;

  const returnTarget = resolveStudioReturnTarget({
    unit: unitNumber ?? unitParam,
    from: fromParam,
    theme: resolvedThemeId,
    activeTab: tab,
    basePath: "/vocabulary",
  });

  const roadmapReturnUrl =
    isCheckpoint && isCheckpointPassed && returnTarget.isFromRoadmap && unitNumber
      ? buildRoadmapReturnUrl(Math.min(24, unitNumber + 1))
      : returnTarget.href;

  const baseQuery: PracticeResultQueryInput = {
    theme: deckParam ? themeParam : resolvedThemeId,
    deck: deckParam,
    unit: unitParam,
    tab,
    mode: modeParam,
    subMode: subModeParam,
    part: currentPart,
    totalParts,
    seed: seedParam,
    level: levelParam,
    from: fromParam,
    basePath: "/vocabulary",
  };

  return {
    version: 1,
    createdAt: Date.now(),
    contextKey: buildPracticeContextKey({
      theme: baseQuery.theme,
      deck: deckParam,
      unit: unitParam,
      part: currentPart,
      mode: modeParam,
      subMode: subModeParam,
    }),
    themeId: resolvedThemeId,
    deckId: deckParam,
    unitNumber,
    tab,
    subMode: subModeParam,
    mode: modeParam,
    seed: seedParam,
    level: levelParam,
    from: fromParam,
    topicLabel: resolvedDeck?.topicLabel || "Luyện từ vựng",
    levelLabel: resolvedDeck?.levelLabel || levelParam || "A1",
    totalWords,
    correctCount: safeCorrectCount,
    totalEarnedXp,
    elapsedTime,
    currentPart,
    totalParts,
    hasNextPart,
    nextPartNumber,
    isCheckpoint,
    isCheckpointPassed,
    characterIdx: totalWords % 4,
    studioUrl: buildStudioLaunchUrl(baseQuery),
    nextPartUrl:
      hasNextPart && nextPartNumber
        ? buildStudioLaunchUrl(baseQuery, nextPartNumber)
        : undefined,
    roadmapReturnUrl,
    returnLabel: returnTarget.label,
  };
}
