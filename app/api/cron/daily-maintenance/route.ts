import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";

const MAINTENANCE_BATCH_LIMIT = 200;
const TIME_BUDGET_MS = 8_000;
const CURSOR_EPHEMERAL_KEY = "cron:daily-maintenance:cursor";
const CURSOR_TTL_MS = 24 * 60 * 60 * 1000;

interface MaintenanceCursorPayload {
  cursorId: string;
  dateStr: string;
}

function safeEqualSecret(candidate: string | null | undefined, expected: string): boolean {
  const normalizedCandidate = candidate?.trim();
  const normalizedExpected = expected?.trim();
  if (!normalizedCandidate || !normalizedExpected) return false;

  const candidateDigest = crypto.createHash("sha256").update(normalizedCandidate).digest();
  const expectedDigest = crypto.createHash("sha256").update(normalizedExpected).digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

function verifyCronAuth(request: Request): boolean {
  const expectedSecret = process.env.CRON_SECRET?.trim();
  // Fail closed across ALL environments (dev, preview, prod) when CRON_SECRET is missing or empty
  if (!expectedSecret) {
    return false;
  }

  const authHeader = request.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.substring(7).trim() : null;
  const customHeader = request.headers.get("x-cron-secret")?.trim() ?? null;

  return safeEqualSecret(bearerToken, expectedSecret) || safeEqualSecret(customHeader, expectedSecret);
}

function parseDryRunFlag(requestUrl: string): boolean {
  try {
    const { searchParams } = new URL(requestUrl, "http://localhost");
    const raw = searchParams.get("dryRun")?.trim().toLowerCase();
    return raw === "1" || raw === "true";
  } catch {
    return false;
  }
}

/**
 * Matches the exact 4 activity tables used by `resolveNextUnifiedStreak`.
 * A streak > 0 can still be saved only if there is activity on D (today), D-1, or D-2
 * in Asia/Ho_Chi_Minh (+07:00). Never relies on Profile.updatedAt.
 */
function buildUnrecoverableStreakWhere(now: Date) {
  const todayStr = getLocalDateString(now);
  const yesterdayStr = getShiftedAppDateString(-1, now);
  const dayBeforeYesterdayStr = getShiftedAppDateString(-2, now);

  const dayMinus2Start = new Date(`${dayBeforeYesterdayStr}T00:00:00.000+07:00`);
  const todayEnd = new Date(`${todayStr}T23:59:59.999+07:00`);

  return {
    todayStr,
    where: {
      currentStreak: { gt: 0 },
      dailySkillPractices: {
        none: {
          date: { in: [todayStr, yesterdayStr, dayBeforeYesterdayStr] },
        },
      },
      examAttempts: {
        none: {
          startedAt: { gte: dayMinus2Start, lte: todayEnd },
        },
      },
      listeningProgresses: {
        none: {
          lastPracticedAt: { gte: dayMinus2Start, lte: todayEnd },
        },
      },
      vocabularies: {
        none: {
          lastPracticed: { gte: dayMinus2Start, lte: todayEnd },
        },
      },
    },
  };
}

async function readMaintenanceCursor(todayStr: string, now: Date): Promise<string | null> {
  const model = (prisma as unknown as {
    ephemeralState?: {
      findUnique?: (args: {
        where: { key: string };
        select: { valueJson: boolean; expiresAt: boolean };
      }) => Promise<{ valueJson: string; expiresAt: Date } | null>;
    };
  })?.ephemeralState;

  if (typeof model?.findUnique !== "function") {
    return null;
  }

  try {
    const record = await model.findUnique({
      where: { key: CURSOR_EPHEMERAL_KEY },
      select: { valueJson: true, expiresAt: true },
    });
    if (!record || new Date(record.expiresAt).getTime() <= now.getTime()) {
      return null;
    }
    const parsed = JSON.parse(record.valueJson) as Partial<MaintenanceCursorPayload>;
    if (parsed.dateStr === todayStr && typeof parsed.cursorId === "string" && parsed.cursorId) {
      return parsed.cursorId;
    }
    return null;
  } catch {
    return null;
  }
}

async function saveMaintenanceCursor(cursorId: string, todayStr: string, now: Date): Promise<void> {
  const model = (prisma as unknown as {
    ephemeralState?: {
      upsert?: (args: {
        where: { key: string };
        create: { key: string; valueJson: string; expiresAt: Date };
        update: { valueJson: string; expiresAt: Date };
      }) => Promise<unknown>;
    };
  })?.ephemeralState;

  if (typeof model?.upsert !== "function") {
    return;
  }

  const valueJson = JSON.stringify({ cursorId, dateStr: todayStr } satisfies MaintenanceCursorPayload);
  const expiresAt = new Date(now.getTime() + CURSOR_TTL_MS);

  await Promise.resolve(
    model.upsert({
      where: { key: CURSOR_EPHEMERAL_KEY },
      create: { key: CURSOR_EPHEMERAL_KEY, valueJson, expiresAt },
      update: { valueJson, expiresAt },
    })
  );
}

async function clearMaintenanceCursor(): Promise<void> {
  const model = (prisma as unknown as {
    ephemeralState?: {
      deleteMany?: (args: { where: { key: string } }) => Promise<unknown>;
      delete?: (args: { where: { key: string } }) => Promise<unknown>;
    };
  })?.ephemeralState;

  if (typeof model?.deleteMany === "function") {
    await Promise.resolve(model.deleteMany({ where: { key: CURSOR_EPHEMERAL_KEY } })).catch(() => {});
  } else if (typeof model?.delete === "function") {
    await Promise.resolve(model.delete({ where: { key: CURSOR_EPHEMERAL_KEY } })).catch(() => {});
  }
}

async function countMatchingProfiles(where: Record<string, unknown>): Promise<number> {
  if (typeof prisma.profile.count === "function") {
    return prisma.profile.count({ where: where as never });
  }
  const rows = await prisma.profile.findMany({
    where: where as never,
    select: { id: true },
  });
  return rows.length;
}

export async function GET(request: Request) {
  return POST(request);
}

export async function POST(request: Request) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json(
      { error: "Unauthorized: Invalid or missing CRON_SECRET" },
      { status: 401 }
    );
  }

  const isDryRun = parseDryRunFlag(request.url);

  try {
    const startTime = Date.now();
    const now = new Date(startTime);

    const result = await safeDbExecute(async () => {
      const { todayStr, where: unrecoverableWhere } = buildUnrecoverableStreakWhere(now);

      if (isDryRun) {
        const wouldResetToZero = await countMatchingProfiles(unrecoverableWhere);
        return {
          dryRun: true,
          batchLimit: MAINTENANCE_BATCH_LIMIT,
          timeBudgetMs: TIME_BUDGET_MS,
          batchesExecuted: 0,
          totalEvaluated: wouldResetToZero,
          wouldResetToZero,
          streaksResetToZero: 0,
          remainingBacklog: wouldResetToZero,
          pausedByTimeBudget: false,
        };
      }

      let cursorId = await readMaintenanceCursor(todayStr, now);
      let batchesExecuted = 0;
      let totalEvaluated = 0;
      let totalReset = 0;
      let pausedByTimeBudget = false;

      // Keyset cursor pagination by primary key `id ASC` in batches of 200 within time budget.
      // Never touches streakFreezes or Profile.updatedAt; freeze consumption happens on learner return.
      while (true) {
        const batch = await prisma.profile.findMany({
          where: cursorId
            ? ({ ...unrecoverableWhere, id: { gt: cursorId } } as never)
            : (unrecoverableWhere as never),
          orderBy: { id: "asc" },
          take: MAINTENANCE_BATCH_LIMIT,
          select: { id: true },
        });

        if (batch.length === 0) {
          await clearMaintenanceCursor();
          break;
        }

        const batchIds = batch.map((p) => p.id);
        let batchReset = 0;

        if (typeof prisma.profile.updateMany === "function") {
          const resetRes = await prisma.profile.updateMany({
            where: { id: { in: batchIds }, currentStreak: { gt: 0 } },
            data: { currentStreak: 0 },
          });
          batchReset = resetRes?.count ?? batchIds.length;
        } else {
          for (const id of batchIds) {
            await prisma.profile.update({
              where: { id },
              data: { currentStreak: 0 },
            });
            batchReset += 1;
          }
        }

        batchesExecuted += 1;
        totalEvaluated += batch.length;
        totalReset += batchReset;
        cursorId = batch[batch.length - 1].id;

        if (batch.length < MAINTENANCE_BATCH_LIMIT) {
          await clearMaintenanceCursor();
          break;
        }

        if (Date.now() - startTime >= TIME_BUDGET_MS) {
          pausedByTimeBudget = true;
          await saveMaintenanceCursor(cursorId, todayStr, now);
          break;
        }
      }

      const remainingBacklog = pausedByTimeBudget
        ? await countMatchingProfiles(unrecoverableWhere)
        : 0;

      return {
        dryRun: false,
        batchLimit: MAINTENANCE_BATCH_LIMIT,
        timeBudgetMs: TIME_BUDGET_MS,
        batchesExecuted,
        totalEvaluated,
        wouldResetToZero: totalEvaluated,
        streaksResetToZero: totalReset,
        remainingBacklog,
        pausedByTimeBudget,
      };
    }, "Daily Streak Maintenance Cron");

    const durationMs = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      durationMs,
      maintenance: result || {
        dryRun: isDryRun,
        batchLimit: MAINTENANCE_BATCH_LIMIT,
        timeBudgetMs: TIME_BUDGET_MS,
        batchesExecuted: 0,
        totalEvaluated: 0,
        wouldResetToZero: 0,
        streaksResetToZero: 0,
        remainingBacklog: 0,
        pausedByTimeBudget: false,
      },
      message: isDryRun
        ? "Chạy thử nghiệm kiểm đếm cron thành công (không ghi dữ liệu)."
        : "Bảo trì định kỳ hằng ngày thành công.",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Lỗi máy chủ khi thực hiện bảo trì định kỳ.") },
      { status: 500 }
    );
  }
}
