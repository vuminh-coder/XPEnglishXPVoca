import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";

export const dynamic = "force-dynamic";

interface RoadmapProgressPayload {
  completedStepIds?: unknown;
  stepSessions?: unknown;
  checkpointScores?: unknown;
}

function normalizeStepIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item === "string" && /^step-\d+$/.test(item)) {
      seen.add(item);
    }
  }
  return Array.from(seen);
}

function normalizeNumberMap(value: unknown, min: number, max: number): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (/^(step-\d+|\d+)$/.test(k) && typeof v === "number" && Number.isFinite(v)) {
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
      return NextResponse.json({
        success: true,
        persisted: false,
        data: { completedStepIds: [], stepSessions: {}, checkpointScores: {} },
      });
    }

    const row = await safeDbExecute(async () => {
      return await prisma.roadmapProgress.findUnique({
        where: { userId },
        select: {
          completedStepIds: true,
          stepSessions: true,
          checkpointScores: true,
          updatedAt: true,
        },
      });
    }, "GET /api/roadmap/progress");

    return NextResponse.json({
      success: true,
      persisted: Boolean(row),
      data: {
        completedStepIds: normalizeStepIds(row?.completedStepIds),
        stepSessions: normalizeNumberMap(row?.stepSessions, 0, 10),
        checkpointScores: normalizeNumberMap(row?.checkpointScores, 0, 100),
      },
    });
  } catch (error) {
    console.error("GET /api/roadmap/progress error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to load roadmap progress" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || userId === "guest_user" || userId === "local_user") {
      return NextResponse.json({ success: true, persisted: false });
    }

    const body = (await request.json().catch(() => ({}))) as RoadmapProgressPayload & {
      mode?: "merge" | "replace";
    };
    const incomingCompleted = normalizeStepIds(body.completedStepIds);
    const incomingSessions = normalizeNumberMap(body.stepSessions, 0, 10);
    const incomingScores = normalizeNumberMap(body.checkpointScores, 0, 100);
    const replaceMode = body.mode === "replace";

    const saved = await safeDbExecute(async () => {
      const existing = await prisma.roadmapProgress.findUnique({
        where: { userId },
        select: {
          completedStepIds: true,
          stepSessions: true,
          checkpointScores: true,
        },
      });

      const mergedCompleted = replaceMode
        ? incomingCompleted
        : Array.from(
            new Set([
              ...normalizeStepIds(existing?.completedStepIds),
              ...incomingCompleted,
            ])
          );

      const mergedSessions = replaceMode
        ? incomingSessions
        : mergeNumberMaps(normalizeNumberMap(existing?.stepSessions, 0, 10), incomingSessions);

      const mergedScores = mergeNumberMaps(
        normalizeNumberMap(existing?.checkpointScores, 0, 100),
        incomingScores,
        "replace_if_higher"
      );

      return await prisma.roadmapProgress.upsert({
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
    }, "POST /api/roadmap/progress");

    return NextResponse.json({
      success: true,
      persisted: Boolean(saved),
      data: saved
        ? {
            completedStepIds: normalizeStepIds(saved.completedStepIds),
            stepSessions: normalizeNumberMap(saved.stepSessions, 0, 10),
            checkpointScores: normalizeNumberMap(saved.checkpointScores, 0, 100),
          }
        : undefined,
    });
  } catch (error) {
    console.error("POST /api/roadmap/progress error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to save roadmap progress" },
      { status: 500 }
    );
  }
}
