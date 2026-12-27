import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
} from "@/infrastructure/database/dbErrors";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { calculateLevelAndTitle } from "@/shared/utils/xp";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" } as const;
const MIN_ROADMAP_STEP = 1;
const MAX_ROADMAP_STEP = 144;
const MAX_ROADMAP_UNIT = 24;
const STEPS_PER_UNIT = 6;
const CHECKPOINT_PASS_SCORE = 70;
const CHECKPOINT_MILESTONE_XP = 120;
const CHECKPOINT_MILESTONE_COINS = 60;

interface RoadmapProgressPayload {
  completedStepIds?: unknown;
  stepSessions?: unknown;
  checkpointScores?: unknown;
}

function jsonNoStore(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

function parseStepNumber(key: string): number | null {
  const stepMatch = key.match(/^step-(\d+)$/);
  if (stepMatch) {
    const num = Number.parseInt(stepMatch[1], 10);
    return Number.isFinite(num) && num >= MIN_ROADMAP_STEP && num <= MAX_ROADMAP_STEP ? num : null;
  }
  if (/^\d+$/.test(key)) {
    const num = Number.parseInt(key, 10);
    return Number.isFinite(num) && num >= MIN_ROADMAP_STEP && num <= MAX_ROADMAP_STEP ? num : null;
  }
  return null;
}

function sortCanonicalStepIds(ids: Iterable<string>): string[] {
  const uniqueNums = new Set<number>();
  for (const id of ids) {
    const match = id.match(/^step-(\d+)$/);
    if (!match) continue;
    const num = Number.parseInt(match[1], 10);
    if (Number.isFinite(num) && num >= MIN_ROADMAP_STEP && num <= MAX_ROADMAP_STEP) {
      uniqueNums.add(num);
    }
  }
  return Array.from(uniqueNums)
    .sort((a, b) => a - b)
    .map((num) => `step-${num}`);
}

function normalizeStepIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const validIds: string[] = [];
  for (const item of value) {
    if (typeof item === "string") {
      const match = item.match(/^step-(\d+)$/);
      if (match) {
        const num = Number.parseInt(match[1], 10);
        if (Number.isFinite(num) && num >= MIN_ROADMAP_STEP && num <= MAX_ROADMAP_STEP) {
          validIds.push(`step-${num}`);
        }
      }
    }
  }
  return Array.from(new Set(validIds));
}

function normalizeNumberMap(value: unknown, min: number, max: number): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const parsedNum = parseStepNumber(k);
    if (
      parsedNum !== null &&
      /^(step-\d+|\d+)$/.test(k) &&
      typeof v === "number" &&
      Number.isFinite(v)
    ) {
      result[k] = Math.max(min, Math.min(max, Math.round(v)));
    }
  }
  return result;
}

function mergeNumberMaps(
  base: Record<string, number>,
  incoming: Record<string, number>,
  mode: "max" | "replace_if_higher" = "max"
): Record<string, number> {
  const merged = { ...base };
  for (const [k, v] of Object.entries(incoming)) {
    const existing = merged[k];
    if (existing === undefined || mode === "max" || v > existing) {
      merged[k] = existing === undefined ? v : Math.max(existing, v);
    }
  }
  return merged;
}

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || userId === "guest_user" || userId === "local_user") {
      return jsonNoStore({
        success: true,
        persisted: false,
        data: { completedStepIds: [], stepSessions: {}, checkpointScores: {} },
      });
    }

    const cacheKey = `roadmap_progress:${userId}`;
    const cached = memoryCache?.get?.<{
      success: boolean;
      persisted: boolean;
      data: {
        completedStepIds: string[];
        stepSessions: Record<string, number>;
        checkpointScores: Record<string, number>;
      };
    }>(cacheKey);
    if (cached) {
      return jsonNoStore(cached);
    }

    const row = await prisma.roadmapProgress.findUnique({
      where: { userId },
      select: {
        completedStepIds: true,
        stepSessions: true,
        checkpointScores: true,
        updatedAt: true,
      },
    });

    const responseBody = {
      success: true,
      persisted: Boolean(row),
      data: {
        completedStepIds: normalizeStepIds(row?.completedStepIds),
        stepSessions: normalizeNumberMap(row?.stepSessions, 0, 10),
        checkpointScores: normalizeNumberMap(row?.checkpointScores, 0, 100),
      },
    };
    memoryCache?.set?.(cacheKey, responseBody, 30);

    return jsonNoStore(responseBody);
  } catch (error) {
    console.error("GET /api/roadmap/progress error:", error);
    if (isDatabaseUnavailableError(error)) {
      return jsonNoStore({ success: false, error: DB_UNAVAILABLE_MESSAGE }, 503);
    }
    return jsonNoStore({ success: false, error: "Failed to load roadmap progress" }, 500);
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || userId === "guest_user" || userId === "local_user") {
      return jsonNoStore({ success: true, persisted: false });
    }

    if (isRateLimited(`roadmap_progress:${userId}`, 60, 60_000)) {
      return jsonNoStore(
        { success: false, error: "Bạn đồng bộ tiến độ lộ trình quá nhanh. Vui lòng đợi giây lát." },
        429
      );
    }

    const body = (await request.json().catch(() => ({}))) as RoadmapProgressPayload & {
      mode?: "merge" | "replace";
    };
    const incomingCompleted = normalizeStepIds(body.completedStepIds);
    const incomingSessions = normalizeNumberMap(body.stepSessions, 0, 10);
    const incomingScores = normalizeNumberMap(body.checkpointScores, 0, 100);

    const txResult = await prisma.$transaction(async (tx) => {
      const existing = await tx.roadmapProgress.findUnique({
        where: { userId },
        select: {
          completedStepIds: true,
          stepSessions: true,
          checkpointScores: true,
        },
      });

      const existingCompleted = normalizeStepIds(existing?.completedStepIds);
      const existingCompletedSet = new Set(existingCompleted);
      const existingSessions = normalizeNumberMap(existing?.stepSessions, 0, 10);
      const existingScores = normalizeNumberMap(existing?.checkpointScores, 0, 100);

      // Strict monotonic sequential unlock: block skipping ahead (e.g. step-144) and ignore destructive replace wipes
      const workingCompletedSet = new Set(existingCompleted);
      const incomingStepNums = incomingCompleted
        .map((id) => parseStepNumber(id))
        .filter((n): n is number => n !== null)
        .sort((a, b) => a - b);

      for (const stepNum of incomingStepNums) {
        const stepId = `step-${stepNum}`;
        if (workingCompletedSet.has(stepId)) continue;
        if (stepNum > MIN_ROADMAP_STEP && !workingCompletedSet.has(`step-${stepNum - 1}`)) {
          return {
            validationError: `Chặng ${stepNum} chưa thể hoàn thành trước khi mở khóa tuần tự chặng ${stepNum - 1}.`,
          } as const;
        }
        workingCompletedSet.add(stepId);
      }

      for (const [sessionKey, nextCount] of Object.entries(incomingSessions)) {
        const stepNum = parseStepNumber(sessionKey);
        if (stepNum === null) continue;
        const prevCount = existingSessions[sessionKey] ?? 0;
        if (
          nextCount > prevCount &&
          stepNum > MIN_ROADMAP_STEP &&
          !workingCompletedSet.has(`step-${stepNum - 1}`)
        ) {
          return {
            validationError: `Chặng ${stepNum} chưa mở khóa tuần tự để ghi nhận phiên học mới.`,
          } as const;
        }
      }

      const mergedCompleted = sortCanonicalStepIds(workingCompletedSet);
      const mergedSessions = mergeNumberMaps(existingSessions, incomingSessions, "max");
      const mergedScores = mergeNumberMaps(existingScores, incomingScores, "replace_if_higher");

      const saved = await tx.roadmapProgress.upsert({
        where: { userId },
        create: {
          userId,
          completedStepIds: mergedCompleted,
          stepSessions: mergedSessions,
          checkpointScores: mergedScores,
        },
        update: {
          completedStepIds: mergedCompleted,
          stepSessions: mergedSessions,
          checkpointScores: mergedScores,
        },
        select: {
          completedStepIds: true,
          stepSessions: true,
          checkpointScores: true,
          updatedAt: true,
        },
      });

      // Server-authoritative idempotent Milestone Checkpoint Reward (120 XP & 60 Coins once per Unit)
      let totalMilestoneXp = 0;
      let totalMilestoneCoins = 0;
      const rewardedCheckpoints: Array<{ unitNumber: number; stepId: string }> = [];

      for (let unitNum = 1; unitNum <= MAX_ROADMAP_UNIT; unitNum++) {
        const cpStepNum = unitNum * STEPS_PER_UNIT;
        const cpStepId = `step-${cpStepNum}`;
        const prevUnitScore = Math.max(
          existingScores[cpStepId] ?? 0,
          existingScores[String(unitNum)] ?? 0
        );
        const nextUnitScore = Math.max(
          mergedScores[cpStepId] ?? 0,
          mergedScores[String(unitNum)] ?? 0
        );

        const isNewlyCompleted =
          !existingCompletedSet.has(cpStepId) && workingCompletedSet.has(cpStepId);
        const hasPassingScore = nextUnitScore >= CHECKPOINT_PASS_SCORE && prevUnitScore < CHECKPOINT_PASS_SCORE;
        const hasPrereqStep = workingCompletedSet.has(`step-${cpStepNum - 1}`);

        if (isNewlyCompleted && hasPassingScore && hasPrereqStep) {
          let claimSucceeded = true;
          if (typeof tx.ephemeralState?.create === "function") {
            try {
              await tx.ephemeralState.create({
                data: {
                  key: `roadmap_cp_reward:${userId}:unit_${unitNum}`,
                  valueJson: JSON.stringify({ stepId: cpStepId, score: nextUnitScore }),
                  expiresAt: new Date("2099-01-01T00:00:00.000Z"),
                },
              });
            } catch (claimErr: unknown) {
              const code = (claimErr as { code?: unknown })?.code;
              if (code === "P2002") {
                claimSucceeded = false;
              } else {
                throw claimErr;
              }
            }
          }

          if (claimSucceeded) {
            totalMilestoneXp += CHECKPOINT_MILESTONE_XP;
            totalMilestoneCoins += CHECKPOINT_MILESTONE_COINS;
            rewardedCheckpoints.push({ unitNumber: unitNum, stepId: cpStepId });
          }
        }
      }

      let updatedProfile: {
        id: string;
        totalXp: number;
        level: number;
        title: string | null;
        coins: number;
      } | null = null;

      if (totalMilestoneXp > 0 && typeof tx.profile?.findUnique === "function") {
        const currentProfile = await tx.profile.findUnique({
          where: { id: userId },
          select: { id: true, totalXp: true, level: true, coins: true },
        });
        if (currentProfile) {
          const nextXp = currentProfile.totalXp + totalMilestoneXp;
          const nextCoins = (currentProfile.coins ?? 100) + totalMilestoneCoins;
          const { level: nextLevel, title: nextTitle } = calculateLevelAndTitle(
            nextXp,
            currentProfile.level
          );
          updatedProfile = await tx.profile.update({
            where: { id: userId },
            data: {
              totalXp: nextXp,
              coins: nextCoins,
              level: nextLevel,
              title: nextTitle,
            },
            select: {
              id: true,
              totalXp: true,
              level: true,
              title: true,
              coins: true,
            },
          });
        }
      }

      return {
        saved,
        updatedProfile,
        milestoneReward:
          totalMilestoneXp > 0
            ? {
                xpAwarded: totalMilestoneXp,
                coinsAwarded: totalMilestoneCoins,
                checkpoints: rewardedCheckpoints,
              }
            : null,
      } as const;
    });

    if ("validationError" in txResult) {
      return jsonNoStore({ success: false, error: txResult.validationError }, 400);
    }

    if (txResult.saved) {
      memoryCache?.del?.(`roadmap_progress:${userId}`);
    }

    if (txResult.milestoneReward) {
      invalidateDashboardCache(userId);
    }

    return jsonNoStore({
      success: true,
      persisted: Boolean(txResult.saved),
      data: txResult.saved
        ? {
            completedStepIds: normalizeStepIds(txResult.saved.completedStepIds),
            stepSessions: normalizeNumberMap(txResult.saved.stepSessions, 0, 10),
            checkpointScores: normalizeNumberMap(txResult.saved.checkpointScores, 0, 100),
          }
        : undefined,
      milestoneReward: txResult.milestoneReward,
      profile: txResult.updatedProfile,
    });
  } catch (error) {
    console.error("POST /api/roadmap/progress error:", error);
    if (isDatabaseUnavailableError(error)) {
      return jsonNoStore({ success: false, error: DB_UNAVAILABLE_MESSAGE }, 503);
    }
    return jsonNoStore({ success: false, error: "Failed to save roadmap progress" }, 500);
  }
}
