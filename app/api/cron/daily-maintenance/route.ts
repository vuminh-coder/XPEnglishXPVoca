import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";

const MAINTENANCE_BATCH_LIMIT = 200;
const DEDUP_WINDOW_HOURS = 20;

interface CandidateActivityRow {
  id: string;
  currentStreak: number;
  streakFreezes: number;
  updatedAt: Date;
  dailySkillPractices?: Array<{ date?: string | null }>;
  examAttempts?: Array<{ startedAt?: Date | string | null }>;
  listeningProgresses?: Array<{ lastPracticedAt?: Date | string | null }>;
  vocabularies?: Array<{ lastPracticed?: Date | string | null }>;
}

function safeEqualSecret(candidate: string | null | undefined, expected: string): boolean {
  const normalizedCandidate = candidate?.trim();
  const normalizedExpected = expected.trim();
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

function collectActiveAppDays(profile: CandidateActivityRow): Set<string> {
  const days = new Set<string>();
  for (const row of profile.dailySkillPractices ?? []) {
    if (row?.date) days.add(row.date);
  }
  for (const row of profile.examAttempts ?? []) {
    if (row?.startedAt) days.add(getLocalDateString(new Date(row.startedAt)));
  }
  for (const row of profile.listeningProgresses ?? []) {
    if (row?.lastPracticedAt) days.add(getLocalDateString(new Date(row.lastPracticedAt)));
  }
  for (const row of profile.vocabularies ?? []) {
    if (row?.lastPracticed) days.add(getLocalDateString(new Date(row.lastPracticed)));
  }
  return days;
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
    const now = new Date();
    const dedupCutoff = new Date(now.getTime() - DEDUP_WINDOW_HOURS * 60 * 60 * 1000);

    const result = await safeDbExecute(async () => {
      const todayStr = getLocalDateString(now);
      const yesterdayStr = getShiftedAppDateString(-1, now);
      const dayBeforeYesterdayStr = getShiftedAppDateString(-2, now);

      const dayMinus2Start = new Date(`${dayBeforeYesterdayStr}T00:00:00.000+07:00`);
      const yesterdayStart = new Date(`${yesterdayStr}T00:00:00.000+07:00`);
      const todayEnd = new Date(`${todayStr}T23:59:59.999+07:00`);

      const inactiveWhere = {
        currentStreak: { gt: 0 },
        updatedAt: { lt: dedupCutoff },
        dailySkillPractices: {
          none: {
            date: { in: [todayStr, yesterdayStr] },
          },
        },
        examAttempts: {
          none: {
            startedAt: { gte: yesterdayStart, lte: todayEnd },
          },
        },
        listeningProgresses: {
          none: {
            lastPracticedAt: { gte: yesterdayStart, lte: todayEnd },
          },
        },
        vocabularies: {
          none: {
            lastPracticed: { gte: yesterdayStart, lte: todayEnd },
          },
        },
      };

      const totalBacklogFromDb =
        typeof prisma.profile.count === "function"
          ? await prisma.profile.count({ where: inactiveWhere })
          : null;

      const candidates = (await prisma.profile.findMany({
        where: inactiveWhere,
        orderBy: { updatedAt: "asc" },
        take: MAINTENANCE_BATCH_LIMIT,
        select: {
          id: true,
          currentStreak: true,
          streakFreezes: true,
          updatedAt: true,
          dailySkillPractices: {
            where: {
              date: { in: [todayStr, yesterdayStr, dayBeforeYesterdayStr] },
            },
            select: { date: true },
          },
          examAttempts: {
            where: {
              startedAt: { gte: dayMinus2Start, lte: todayEnd },
            },
            select: { startedAt: true },
          },
          listeningProgresses: {
            where: {
              lastPracticedAt: { gte: dayMinus2Start, lte: todayEnd },
            },
            select: { lastPracticedAt: true },
          },
          vocabularies: {
            where: {
              lastPracticed: { gte: dayMinus2Start, lte: todayEnd },
            },
            select: { lastPracticed: true },
          },
        },
      })) as CandidateActivityRow[];

      const eligibleInactive = candidates
        .filter((p) => {
          if (new Date(p.updatedAt).getTime() >= dedupCutoff.getTime()) {
            return false;
          }
          const activeDays = collectActiveAppDays(p);
          return !activeDays.has(todayStr) && !activeDays.has(yesterdayStr);
        })
        .sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());

      const batch = eligibleInactive.slice(0, MAINTENANCE_BATCH_LIMIT);
      const freezeIds: string[] = [];
      const resetIds: string[] = [];

      for (const p of batch) {
        const activeDays = collectActiveAppDays(p);
        const missedExactlyOneDay = activeDays.has(dayBeforeYesterdayStr);
        if (missedExactlyOneDay && p.streakFreezes > 0) {
          freezeIds.push(p.id);
        } else {
          resetIds.push(p.id);
        }
      }

      const wouldPreserveWithFreeze = freezeIds.length;
      const wouldResetToZero = resetIds.length;
      const effectiveBacklogTotal =
        totalBacklogFromDb !== null ? totalBacklogFromDb : eligibleInactive.length;
      const remainingBacklog = Math.max(0, effectiveBacklogTotal - batch.length);

      let frozenCount = 0;
      let resetCount = 0;

      if (!isDryRun) {
        if (typeof prisma.profile.updateMany === "function") {
          if (freezeIds.length > 0) {
            const freezeRes = await prisma.profile.updateMany({
              where: { id: { in: freezeIds }, streakFreezes: { gt: 0 } },
              data: {
                streakFreezes: { decrement: 1 },
                updatedAt: now,
              },
            });
            frozenCount = freezeRes?.count ?? freezeIds.length;
          }
          if (resetIds.length > 0) {
            const resetRes = await prisma.profile.updateMany({
              where: { id: { in: resetIds }, currentStreak: { gt: 0 } },
              data: {
                currentStreak: 0,
                updatedAt: now,
              },
            });
            resetCount = resetRes?.count ?? resetIds.length;
          }
        } else {
          for (const id of freezeIds) {
            await prisma.profile.update({
              where: { id },
              data: {
                streakFreezes: { decrement: 1 },
                updatedAt: now,
              },
            });
            frozenCount++;
          }
          for (const id of resetIds) {
            await prisma.profile.update({
              where: { id },
              data: {
                currentStreak: 0,
                updatedAt: now,
              },
            });
            resetCount++;
          }
        }
      }

      return {
        dryRun: isDryRun,
        batchLimit: MAINTENANCE_BATCH_LIMIT,
        dedupWindowHours: DEDUP_WINDOW_HOURS,
        totalEvaluated: batch.length,
        wouldPreserveWithFreeze,
        wouldResetToZero,
        streaksPreservedWithFreeze: isDryRun ? 0 : frozenCount,
        streaksResetToZero: isDryRun ? 0 : resetCount,
        remainingBacklog,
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
        dedupWindowHours: DEDUP_WINDOW_HOURS,
        totalEvaluated: 0,
        wouldPreserveWithFreeze: 0,
        wouldResetToZero: 0,
        streaksPreservedWithFreeze: 0,
        streaksResetToZero: 0,
        remainingBacklog: 0,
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
