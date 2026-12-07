import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { getLocalDateString, getShiftedAppDateString } from "@/shared/utils/dateUtils";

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

  try {
    const startTime = Date.now();
    const oneDayAgo = new Date(Date.now() - 36 * 60 * 60 * 1000); // 36 hours threshold

    // 1. Maintain Streak Protection Logic
    const result = await safeDbExecute(async () => {
      const now = new Date();
      const todayStr = getLocalDateString(now);
      const yesterdayStr = getShiftedAppDateString(-1, now);

      const yesterdayStart = new Date(`${yesterdayStr}T00:00:00.000+07:00`);
      const todayEnd = new Date(`${todayStr}T23:59:59.999+07:00`);

      // Find candidates with active streak (unified across check-in + all learning tables)
      const candidates = await prisma.profile.findMany({
        where: {
          currentStreak: { gt: 0 },
        },
        select: {
          id: true,
          currentStreak: true,
          streakFreezes: true,
          updatedAt: true,
          dailySkillPractices: {
            where: {
              date: { in: [todayStr, yesterdayStr] },
            },
            select: { id: true },
            take: 1,
          },
          examAttempts: {
            where: {
              startedAt: { gte: yesterdayStart, lte: todayEnd },
            },
            select: { id: true },
            take: 1,
          },
          listeningProgresses: {
            where: {
              lastPracticedAt: { gte: yesterdayStart, lte: todayEnd },
            },
            select: { id: true },
            take: 1,
          },
          vocabularies: {
            where: {
              lastPracticed: { gte: yesterdayStart, lte: todayEnd },
            },
            select: { id: true },
            take: 1,
          },
        },
      });

      // User is inactive ONLY if no study or check-in recorded in current/yesterday window AND updatedAt is older than threshold
      const inactiveProfiles = candidates.filter(
        (p) =>
          p.dailySkillPractices.length === 0 &&
          p.examAttempts.length === 0 &&
          p.listeningProgresses.length === 0 &&
          p.vocabularies.length === 0 &&
          p.updatedAt < oneDayAgo
      );

      let frozenCount = 0;
      let resetCount = 0;

      for (const p of inactiveProfiles) {
        if (p.streakFreezes > 0) {
          // Use 1 Streak Freeze to protect streak
          await prisma.profile.update({
            where: { id: p.id },
            data: {
              streakFreezes: { decrement: 1 },
              updatedAt: new Date(),
            },
          });
          frozenCount++;
        } else {
          // Reset streak to 0
          await prisma.profile.update({
            where: { id: p.id },
            data: {
              currentStreak: 0,
            },
          });
          resetCount++;
        }
      }

      return {
        totalEvaluated: inactiveProfiles.length,
        streaksPreservedWithFreeze: frozenCount,
        streaksResetToZero: resetCount,
      };
    }, "Daily Streak Maintenance Cron");

    const durationMs = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      durationMs,
      maintenance: result || {
        totalEvaluated: 0,
        streaksPreservedWithFreeze: 0,
        streaksResetToZero: 0,
      },
      message: "Bảo trì định kỳ hằng ngày thành công.",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Lỗi máy chủ khi thực hiện bảo trì định kỳ.") },
      { status: 500 }
    );
  }
}
