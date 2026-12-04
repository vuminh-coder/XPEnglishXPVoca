import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { formatCleanName } from "@/shared/utils/formatName";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import {
  getLocalDateString,
  getWeekDateRange,
  getMonthDateRange,
} from "@/shared/utils/dateUtils";

export const dynamic = "force-dynamic";

interface LeaderboardEntryPayload {
  id: string;
  rank: number;
  fullName: string;
  username: string;
  level: number;
  title: string;
  xp: number;
  totalXp: number;
  minutesStudied: number;
  streak: number;
  avatarEmoji?: string;
  avatar?: string;
  imageUrl?: string;
  avatarUrl?: string;
}

async function resolveCurrentUserPeriodicEntry(
  currentUserId: string,
  period: string,
  criterion: "time" | "xp",
  startDateStr: string,
  todayStr: string,
  leaders: LeaderboardEntryPayload[]
): Promise<LeaderboardEntryPayload | null> {
  const existingInPage = leaders.find((l) => l.id === currentUserId);
  if (existingInPage) {
    return existingInPage;
  }

  if (period !== "week" && period !== "month") {
    const profile = await prisma.profile.findUnique({
      where: { id: currentUserId },
      select: {
        id: true,
        fullName: true,
        username: true,
        level: true,
        title: true,
        totalXp: true,
        currentStreak: true,
        avatarEmoji: true,
        avatarUrl: true,
        minutesStudied: true,
      },
    });
    if (!profile) return null;

    const myXp = profile.totalXp || 0;
    const myMins = profile.minutesStudied || 0;
    const aheadCount = await prisma.profile.count({
      where:
        criterion === "time"
          ? {
              OR: [
                { minutesStudied: { gt: myMins } },
                { minutesStudied: myMins, totalXp: { gt: myXp } },
                { minutesStudied: myMins, totalXp: myXp, id: { lt: currentUserId } },
              ],
            }
          : {
              OR: [
                { totalXp: { gt: myXp } },
                { totalXp: myXp, minutesStudied: { gt: myMins } },
                { totalXp: myXp, minutesStudied: myMins, id: { lt: currentUserId } },
              ],
            },
    });

    const rawName = profile.fullName || profile.username || "Học viên XP";
    const dbAvatar = profile.avatarUrl || undefined;
    return {
      id: profile.id,
      rank: aheadCount + 1,
      fullName: formatCleanName(rawName),
      username: profile.username || "user",
      level: profile.level || 1,
      title: profile.title || "Học viên",
      xp: myXp,
      totalXp: myXp,
      minutesStudied: myMins,
      streak: profile.currentStreak ?? 0,
      avatarEmoji: profile.avatarEmoji || undefined,
      avatar: dbAvatar,
      imageUrl: dbAvatar,
      avatarUrl: dbAvatar,
    };
  }

  // If the current period has zero learners at all, stay consistent with the empty period state
  if (leaders.length === 0) {
    return null;
  }

  const [myAggRows, profile] = await Promise.all([
    prisma.$queryRaw<{ periodic_xp: number; periodic_minutes: number }[]>`
      SELECT
        COALESCE(SUM(xp_earned), 0)::int as periodic_xp,
        COALESCE(SUM(minutes), 0)::int as periodic_minutes
      FROM daily_skill_practice
      WHERE user_id = ${currentUserId}
        AND date >= ${startDateStr}
        AND date <= ${todayStr};
    `.catch(() => []),
    prisma.profile.findUnique({
      where: { id: currentUserId },
      select: {
        id: true,
        fullName: true,
        username: true,
        level: true,
        title: true,
        totalXp: true,
        currentStreak: true,
        avatarEmoji: true,
        avatarUrl: true,
      },
    }),
  ]);

  if (!profile) return null;

  const myXp = Number(myAggRows?.[0]?.periodic_xp ?? 0);
  const myMins = Number(myAggRows?.[0]?.periodic_minutes ?? 0);

  let aheadCount = 0;
  try {
    const aheadRows =
      criterion === "time"
        ? await prisma.$queryRaw<{ ahead_count: number }[]>`
            SELECT COUNT(*)::int as ahead_count
            FROM (
              SELECT
                user_id,
                COALESCE(SUM(xp_earned), 0)::int as periodic_xp,
                COALESCE(SUM(minutes), 0)::int as periodic_minutes
              FROM daily_skill_practice
              WHERE date >= ${startDateStr} AND date <= ${todayStr}
              GROUP BY user_id
            ) t
            WHERE (t.periodic_minutes > ${myMins})
               OR (t.periodic_minutes = ${myMins} AND t.periodic_xp > ${myXp})
               OR (t.periodic_minutes = ${myMins} AND t.periodic_xp = ${myXp} AND t.user_id < ${currentUserId});
          `
        : await prisma.$queryRaw<{ ahead_count: number }[]>`
            SELECT COUNT(*)::int as ahead_count
            FROM (
              SELECT
                user_id,
                COALESCE(SUM(xp_earned), 0)::int as periodic_xp,
                COALESCE(SUM(minutes), 0)::int as periodic_minutes
              FROM daily_skill_practice
              WHERE date >= ${startDateStr} AND date <= ${todayStr}
              GROUP BY user_id
            ) t
            WHERE (t.periodic_xp > ${myXp})
               OR (t.periodic_xp = ${myXp} AND t.periodic_minutes > ${myMins})
               OR (t.periodic_xp = ${myXp} AND t.periodic_minutes = ${myMins} AND t.user_id < ${currentUserId});
          `;
    aheadCount = Number(aheadRows?.[0]?.ahead_count ?? 0);
  } catch {
    aheadCount = leaders.length;
  }

  const rawName = profile.fullName || profile.username || "Học viên XP";
  const dbAvatar = profile.avatarUrl || undefined;
  return {
    id: profile.id,
    rank: aheadCount + 1,
    fullName: formatCleanName(rawName),
    username: profile.username || "user",
    level: profile.level || 1,
    title: profile.title || "Học viên",
    xp: myXp,
    totalXp: profile.totalXp || 0,
    minutesStudied: myMins,
    streak: profile.currentStreak ?? 0,
    avatarEmoji: profile.avatarEmoji || undefined,
    avatar: dbAvatar,
    imageUrl: dbAvatar,
    avatarUrl: dbAvatar,
  };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") || "week"; // "week" | "month" | "all"
    const criterion = searchParams.get("criterion") === "time" ? "time" : "xp"; // "xp" | "time"
    const limitParam = parseInt(searchParams.get("limit") || "50", 10);
    const limit = Math.min(Math.max(isNaN(limitParam) ? 50 : limitParam, 1), 100);
    const pageParam = parseInt(searchParams.get("page") || "1", 10);
    const page = Math.max(isNaN(pageParam) ? 1 : pageParam, 1);
    const skip = (page - 1) * limit;

    let currentUserId: string | null = null;
    try {
      const authId = await getAuthenticatedUserId(req);
      if (
        authId &&
        authId !== "guest_user" &&
        authId !== "local_user" &&
        !authId.startsWith("local_user") &&
        !authId.startsWith("guest")
      ) {
        currentUserId = authId;
      }
    } catch {
      currentUserId = null;
    }

    const today = new Date();
    const todayStr = getLocalDateString(today);
    const startDateStr =
      period === "month"
        ? getMonthDateRange(today).startOfMonthStr
        : getWeekDateRange(today).startOfWeekStr;

    // 0. Check in-memory TTL cache (60s) for public leaderboard list
    const cacheKey = `leaderboard:${period}:${criterion}:${page}:${limit}`;
    const cachedResponse = memoryCache.get<any>(cacheKey);
    if (cachedResponse) {
      if (!currentUserId) {
        return NextResponse.json(cachedResponse, {
          status: 200,
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
            "X-Cache": "HIT",
          },
        });
      }

      const cachedLeaders: LeaderboardEntryPayload[] = Array.isArray(cachedResponse.data)
        ? cachedResponse.data
        : [];
      const currentUser = await safeDbExecute(
        () =>
          resolveCurrentUserPeriodicEntry(
            currentUserId!,
            period,
            criterion,
            startDateStr,
            todayStr,
            cachedLeaders
          ),
        "Leaderboard Current User Lookup"
      ).catch(() => null);

      return NextResponse.json(
        {
          ...cachedResponse,
          currentUser,
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "private, no-store",
            "X-Cache": "HIT",
          },
        }
      );
    }

    const formattedLeaders = await safeDbExecute(async () => {
      if (period === "week" || period === "month") {
        // Query top periodic learners directly using SQL aggregation with LIMIT and OFFSET
        // Level 1 Query optimization: computes SUM in PostgreSQL engine and only transfers the needed page
        let periodicRows: { user_id: string; periodic_xp: number; periodic_minutes: number }[] = [];
        try {
          if (criterion === "time") {
            periodicRows = await prisma.$queryRaw<
              { user_id: string; periodic_xp: number; periodic_minutes: number }[]
            >`
              SELECT
                user_id,
                COALESCE(SUM(xp_earned), 0)::int as periodic_xp,
                COALESCE(SUM(minutes), 0)::int as periodic_minutes
              FROM daily_skill_practice
              WHERE date >= ${startDateStr} AND date <= ${todayStr}
              GROUP BY user_id
              ORDER BY periodic_minutes DESC, periodic_xp DESC, user_id ASC
              LIMIT ${limit} OFFSET ${skip};
            `;
          } else {
            periodicRows = await prisma.$queryRaw<
              { user_id: string; periodic_xp: number; periodic_minutes: number }[]
            >`
              SELECT
                user_id,
                COALESCE(SUM(xp_earned), 0)::int as periodic_xp,
                COALESCE(SUM(minutes), 0)::int as periodic_minutes
              FROM daily_skill_practice
              WHERE date >= ${startDateStr} AND date <= ${todayStr}
              GROUP BY user_id
              ORDER BY periodic_xp DESC, periodic_minutes DESC, user_id ASC
              LIMIT ${limit} OFFSET ${skip};
            `;
          }
        } catch (rawErr) {
          console.warn("[leaderboard] Raw query fallback:", rawErr);
        }

        const topUserIds = periodicRows.map((r) => r.user_id);
        const profiles = topUserIds.length > 0
          ? await prisma.profile.findMany({
              where: { id: { in: topUserIds } },
              select: {
                id: true,
                fullName: true,
                username: true,
                level: true,
                title: true,
                totalXp: true,
                currentStreak: true,
                avatarEmoji: true,
                avatarUrl: true,
                minutesStudied: true,
              },
            })
          : [];

        const profileMap = new Map(profiles.map((p) => [p.id, p]));

        // Keep periodic period truthful: when period has 0 rows, return [] (no lifetime totalXp fallback)
        return periodicRows.map((r, idx) => {
          const p = profileMap.get(r.user_id);
          const rawName = p?.fullName || p?.username || "Học viên XP";
          const cleanName = formatCleanName(rawName);
          const dbAvatar = p?.avatarUrl || undefined;

          return {
            id: r.user_id,
            rank: skip + idx + 1,
            fullName: cleanName,
            username: p?.username || "user",
            level: p?.level || 1,
            title: p?.title || "Học viên",
            xp: Number(r.periodic_xp ?? 0),
            totalXp: p?.totalXp || 0,
            minutesStudied: Number(r.periodic_minutes ?? 0),
            streak: p?.currentStreak ?? 0,
            avatarEmoji: p?.avatarEmoji || undefined,
            avatar: dbAvatar,
            imageUrl: dbAvatar,
            avatarUrl: dbAvatar,
          };
        });
      }

      // Default All-time Leaderboard query
      const leaders = await prisma.profile.findMany({
        select: {
          id: true,
          fullName: true,
          username: true,
          level: true,
          title: true,
          totalXp: true,
          currentStreak: true,
          avatarEmoji: true,
          avatarUrl: true,
          minutesStudied: true,
        },
        orderBy: criterion === "time"
          ? [{ minutesStudied: "desc" }, { totalXp: "desc" }, { id: "asc" }]
          : [{ totalXp: "desc" }, { minutesStudied: "desc" }, { id: "asc" }],
        take: limit,
        skip: skip,
      });

      return leaders.map((l, index) => {
        const rawName = l.fullName || l.username || "Học viên XP";
        const cleanName = formatCleanName(rawName);
        const dbAvatar = l.avatarUrl || undefined;

        return {
          id: l.id,
          rank: skip + index + 1,
          fullName: cleanName,
          username: l.username || "user",
          level: l.level || 1,
          title: l.title || "Học viên",
          xp: l.totalXp || 0,
          totalXp: l.totalXp || 0,
          minutesStudied: l.minutesStudied || 0,
          streak: (l as any).currentStreak ?? 0,
          avatarEmoji: l.avatarEmoji || undefined,
          avatar: dbAvatar,
          imageUrl: dbAvatar,
          avatarUrl: dbAvatar,
        };
      });
    }, "Leaderboard Query");

    const safeLeaders = formattedLeaders || [];
    const basePayload = {
      success: true,
      data: safeLeaders,
      meta: {
        period,
        criterion,
        page,
        limit,
        totalReturned: safeLeaders.length,
        isEmptyPeriod: (period === "week" || period === "month") && safeLeaders.length === 0,
      },
    };

    if (safeLeaders.length > 0) {
      memoryCache.set(cacheKey, basePayload, 60);
    }

    if (!currentUserId) {
      return NextResponse.json(basePayload, {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          "X-Cache": "MISS",
        },
      });
    }

    const currentUser = await safeDbExecute(
      () =>
        resolveCurrentUserPeriodicEntry(
          currentUserId!,
          period,
          criterion,
          startDateStr,
          todayStr,
          safeLeaders
        ),
      "Leaderboard Current User Lookup"
    ).catch(() => null);

    return NextResponse.json(
      {
        ...basePayload,
        currentUser,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-store",
          "X-Cache": "MISS",
        },
      }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải bảng xếp hạng lúc này.") },
      { status: 500 }
    );
  }
}
