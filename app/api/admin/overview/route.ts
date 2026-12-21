import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/infrastructure/auth/auth";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { MOCK_THEMES } from "@/features/vocabulary/data/mockThemes";
import { recordSecurityAuditEvent } from "@/infrastructure/security/auditLog";
import { getTrustedClientIp } from "@/infrastructure/security/validation";

const DAY_LABELS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/**
 * GET /api/admin/overview
 * Server-authoritative platform telemetry, pending VIP orders, and DB vocabulary list.
 * Strictly guarded by requireAdminUser (JWT + live PostgreSQL Profile.role === "ADMIN").
 */
export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const today = new Date();
    const last7Dates: { dateStr: string; dayLabel: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      last7Dates.push({
        dateStr: getLocalDateString(d),
        dayLabel: DAY_LABELS[d.getDay()],
      });
    }

    const dateStrings = last7Dates.map((d) => d.dateStr);
    const rawQueryFn = (
      prisma as unknown as {
        $queryRawUnsafe?: <T>(query: string, ...values: unknown[]) => Promise<T>;
      }
    ).$queryRawUnsafe;

    const [
      totalUsers,
      totalVocabDb,
      totalExamAttempts,
      xpAggregate,
      dauAggregateResult,
      pendingOrders,
      dbVocabGroups,
      recentVocabs,
    ] = await Promise.all([
      prisma.profile.count(),
      prisma.vocabulary.count(),
      prisma.examAttempt.count(),
      prisma.profile.aggregate({ _sum: { totalXp: true } }),
      typeof rawQueryFn === "function"
        ? rawQueryFn<Array<{ date: string; users: number | bigint }>>(
            `SELECT "date", COUNT(DISTINCT "user_id")::int AS "users"
             FROM "daily_skill_practice"
             WHERE "date" = ANY($1::text[])
             GROUP BY "date"`,
            dateStrings
          ).then((rows) => ({ mode: "sql" as const, rows }))
        : prisma.dailySkillPractice
            .findMany({
              where: { date: { in: dateStrings } },
              select: { date: true, userId: true },
              take: 5000,
            })
            .then((rows) => ({ mode: "rows" as const, rows })),
      prisma.subscriptionOrder.findMany({
        where: { status: "pending" },
        orderBy: { createdAt: "desc" },
        take: 25,
        select: {
          id: true,
          userId: true,
          planKey: true,
          amount: true,
          currency: true,
          transferSyntax: true,
          status: true,
          createdAt: true,
          user: {
            select: {
              username: true,
              fullName: true,
              email: true,
            },
          },
        },
      }),
      prisma.vocabulary.groupBy({
        by: ["themeId"],
        _count: { _all: true },
        orderBy: { themeId: "asc" },
        take: 200,
      }),
      prisma.vocabulary.findMany({
        orderBy: { frequency: "desc" },
        take: 50,
        select: {
          id: true,
          word: true,
          phonetic: true,
          definition: true,
          definitionVn: true,
          pos: true,
          difficulty: true,
          frequency: true,
          themeId: true,
          examples: true,
        },
      }),
    ]);

    const dauCountMap = new Map<string, number>();
    if (dauAggregateResult.mode === "sql") {
      for (const row of dauAggregateResult.rows) {
        if (row?.date) {
          dauCountMap.set(row.date, Number(row.users) || 0);
        }
      }
    } else {
      const dauByDate = new Map<string, Set<string>>();
      for (const log of dauAggregateResult.rows) {
        if (!dauByDate.has(log.date)) {
          dauByDate.set(log.date, new Set<string>());
        }
        dauByDate.get(log.date)!.add(log.userId);
      }
      for (const [dt, usersSet] of dauByDate.entries()) {
        dauCountMap.set(dt, usersSet.size);
      }
    }

    const dailyActive = last7Dates.map(({ dateStr, dayLabel }) => ({
      date: dateStr,
      day: dayLabel,
      users: dauCountMap.get(dateStr) || 0,
    }));

    const dbCountMap = new Map<string, number>();
    for (const g of dbVocabGroups) {
      dbCountMap.set(g.themeId, g._count._all);
    }

    const themeStats = MOCK_THEMES.map((theme) => ({
      id: theme.id,
      name: theme.name,
      icon: theme.icon || "📚",
      dbCount: dbCountMap.get(theme.id) || 0,
      bankCount: theme.totalVocabs || 0,
    }));

    await recordSecurityAuditEvent({
      actorId: auth.userId,
      actorRole: "ADMIN",
      action: "ADMIN_OVERVIEW_VIEW",
      targetType: "AdminOverview",
      targetId: "dashboard",
      reason: "Admin viewed platform telemetry overview",
      ip: getTrustedClientIp(request),
      throttleKey: `admin_overview:${auth.userId}`,
      throttleWindowMs: 60_000,
    });

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalVocabDb,
          totalExamAttempts,
          totalPlatformXp: xpAggregate._sum.totalXp || 0,
        },
        dailyActive,
        pendingOrders,
        themeStats,
        vocabs: recentVocabs,
      },
    });
  } catch (error) {
    const prismaErr = handlePrismaError(error);
    if (prismaErr) {
      return NextResponse.json({ error: prismaErr.error }, { status: prismaErr.status });
    }
    return NextResponse.json({ error: "Không thể tải dữ liệu quản trị" }, { status: 500 });
  }
}
