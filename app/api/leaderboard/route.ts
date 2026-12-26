import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
} from "@/infrastructure/database/dbErrors";
import { formatCleanName } from "@/shared/utils/formatName";
import {
  extractLeaderboardPrivacy,
  formatGuestLeaderboardDisplayName,
} from "@/shared/utils/canonicalSkill";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import {
  getLocalDateString,
  getWeekDateRange,
  getMonthDateRange,
} from "@/shared/utils/dateUtils";

export const dynamic = "force-dynamic";

interface InternalLeaderboardEntry {
  id: string;
  rank: number;
  fullName: string;
  displayName: string;
  level: number;
  title: string;
  xp: number;
  minutesStudied: number;
  streak: number;
  avatarEmoji?: string;
  avatar?: string;
  imageUrl?: string;
  avatarUrl?: string;
  hideFromLeaderboard?: boolean;
  leaderboardAlias?: string | null;
}

type LeaderboardEntryPayload = Record<string, unknown>;

function serializeLeaderboardForViewer(
  entries: InternalLeaderboardEntry[],
  isAuthenticatedViewer: boolean
): LeaderboardEntryPayload[] {
  const visible = entries.filter((item) => !item.hideFromLeaderboard);
  return visible.map((item, idx) => {
    const visibleRank = item.rank > 0 ? item.rank : idx + 1;
    if (!isAuthenticatedViewer) {
      const safeName = formatGuestLeaderboardDisplayName(
        item.fullName || item.displayName,
        item.leaderboardAlias
      );
      return {
        rank: visibleRank,
        displayName: safeName,
        fullName: safeName,
        avatarEmoji: item.avatarEmoji,
        level: item.level,
        title: item.title,
        xp: item.xp,
      };
    }

    const authDisplayName = item.leaderboardAlias || item.displayName || item.fullName;
    return {
      id: item.id,
      rank: visibleRank,
      displayName: authDisplayName,
      fullName: authDisplayName,
      level: item.level,
      title: item.title,
      xp: item.xp,
      minutesStudied: item.minutesStudied,
      streak: item.streak,
      avatarEmoji: item.avatarEmoji,
      avatar: item.avatar,
      imageUrl: item.imageUrl,
      avatarUrl: item.avatarUrl,
    };
  });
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
        preferences: true,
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

    const privacy = extractLeaderboardPrivacy(profile.preferences);
    const rawName = profile.fullName || profile.username || "Học viên XP";
    const resolvedName = privacy.leaderboardAlias || formatCleanName(rawName);
    const dbAvatar = profile.avatarUrl || undefined;
    return {
      id: profile.id,
      rank: aheadCount + 1,
      displayName: resolvedName,
      fullName: resolvedName,
      level: profile.level || 1,
      title: profile.title || "Học viên",
      xp: myXp,
      minutesStudied: myMins,
      streak: profile.currentStreak ?? 0,
      avatarEmoji:
        profile.avatarEmoji === "🔥" || profile.avatarEmoji === "👤"
          ? undefined
          : profile.avatarEmoji || undefined,
      avatar: dbAvatar,
      imageUrl: dbAvatar,
      avatarUrl: dbAvatar,
      hiddenFromLeaderboard: privacy.hideFromLeaderboard,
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
    `,
    prisma.profile.findUnique({
      where: { id: currentUserId },
      select: {
        id: true,
        fullName: true,
        username: true,
        preferences: true,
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
  } catch (aheadErr) {
    if (isDatabaseUnavailableError(aheadErr)) throw aheadErr;
    aheadCount = leaders.length;
  }

  const privacy = extractLeaderboardPrivacy(profile.preferences);
  const rawName = profile.fullName || profile.username || "Học viên XP";
  const resolvedName = privacy.leaderboardAlias || formatCleanName(rawName);
  const dbAvatar = profile.avatarUrl || undefined;
  return {
    id: profile.id,
    rank: aheadCount + 1,
    displayName: resolvedName,
    fullName: resolvedName,
    level: profile.level || 1,
    title: profile.title || "Học viên",
    xp: myXp,
    minutesStudied: myMins,
    streak: profile.currentStreak ?? 0,
    avatarEmoji:
      profile.avatarEmoji === "🔥" || profile.avatarEmoji === "👤"
        ? undefined
        : profile.avatarEmoji || undefined,
    avatar: dbAvatar,
    imageUrl: dbAvatar,
    avatarUrl: dbAvatar,
    hiddenFromLeaderboard: privacy.hideFromLeaderboard,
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

    // 0. Check in-memory TTL cache (60s) of normalized internal leaderboard entries
    const cacheKey = `leaderboard:${period}:${criterion}:${page}:${limit}`;
    const cachedResponse = memoryCache.get<any>(cacheKey);
    if (cachedResponse) {
      const cachedRawList: InternalLeaderboardEntry[] = Array.isArray(cachedResponse.data)
        ? cachedResponse.data
        : [];
      const serializedData = serializeLeaderboardForViewer(
        cachedRawList,
        Boolean(currentUserId)
      );
      const cachedPayload = {
        ...cachedResponse,
        data: serializedData,
        meta: {
          ...(cachedResponse.meta || {}),
          period,
          criterion,
          page,
          limit,
          totalReturned: serializedData.length,
        },
      };

      if (!currentUserId) {
        return NextResponse.json(cachedPayload, {
          status: 200,
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
            "X-Cache": "HIT",
          },
        });
      }

      let currentUser: LeaderboardEntryPayload | null = null;
      try {
        currentUser = await resolveCurrentUserPeriodicEntry(
          currentUserId,
          period,
          criterion,
          startDateStr,
          todayStr,
          serializedData
        );
      } catch (err) {
        if (isDatabaseUnavailableError(err)) throw err;
        currentUser = null;
      }

      return NextResponse.json(
        {
          ...cachedPayload,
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

    let formattedLeaders: InternalLeaderboardEntry[] = [];
    if (period === "week" || period === "month") {
      // Query top periodic learners directly using SQL aggregation with LIMIT and OFFSET
      const periodicRows =
        criterion === "time"
          ? await prisma.$queryRaw<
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
            `
          : await prisma.$queryRaw<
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

      const topUserIds = periodicRows.map((r) => r.user_id || (r as any).userId).filter(Boolean);
      const profiles =
        topUserIds.length > 0
          ? await prisma.profile.findMany({
              where: { id: { in: topUserIds } },
              select: {
                id: true,
                fullName: true,
                username: true,
                preferences: true,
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

      const profileMap = new Map(
        profiles.map((p: any) => [p.id || p.userId, p])
      );

      let visibleRankCursor = skip;
      formattedLeaders = periodicRows
        .map((r: any) => {
          const rowUserId = r.user_id || r.userId;
          const p = profileMap.get(rowUserId);
          const privacy = extractLeaderboardPrivacy(p?.preferences);
          if (privacy.hideFromLeaderboard) return null;

          visibleRankCursor += 1;
          const rawName = p?.fullName || p?.username || "Học viên XP";
          const cleanName = formatCleanName(rawName);
          const displayName = privacy.leaderboardAlias || cleanName;
          const dbAvatar = p?.avatarUrl || undefined;

          return {
            id: rowUserId,
            rank: visibleRankCursor,
            fullName: cleanName,
            displayName,
            level: p?.level || 1,
            title: p?.title || "Học viên",
            xp: Number(r.periodic_xp ?? r.totalXp ?? 0),
            minutesStudied: Number(r.periodic_minutes ?? r.totalMin ?? 0),
            streak: p?.currentStreak ?? 0,
            avatarEmoji:
              p?.avatarEmoji === "🔥" || p?.avatarEmoji === "👤"
                ? undefined
                : p?.avatarEmoji || undefined,
            avatar: dbAvatar,
            imageUrl: dbAvatar,
            avatarUrl: dbAvatar,
            hideFromLeaderboard: false,
            leaderboardAlias: privacy.leaderboardAlias,
          } as InternalLeaderboardEntry;
        })
        .filter((x): x is InternalLeaderboardEntry => x !== null);
    } else {
      // Default All-time Leaderboard query
      const leaders = await prisma.profile.findMany({
        select: {
          id: true,
          fullName: true,
          username: true,
          preferences: true,
          level: true,
          title: true,
          totalXp: true,
          currentStreak: true,
          avatarEmoji: true,
          avatarUrl: true,
          minutesStudied: true,
        },
        orderBy:
          criterion === "time"
            ? [{ minutesStudied: "desc" }, { totalXp: "desc" }, { id: "asc" }]
            : [{ totalXp: "desc" }, { minutesStudied: "desc" }, { id: "asc" }],
        take: limit,
        skip: skip,
      });

      let visibleRankCursor = skip;
      formattedLeaders = leaders
        .map((l: any) => {
          const privacy = extractLeaderboardPrivacy(l.preferences);
          if (privacy.hideFromLeaderboard) return null;

          visibleRankCursor += 1;
          const rawName = l.fullName || l.username || "Học viên XP";
          const cleanName = formatCleanName(rawName);
          const displayName = privacy.leaderboardAlias || cleanName;
          const dbAvatar = l.avatarUrl || undefined;

          return {
            id: l.id,
            rank: visibleRankCursor,
            fullName: cleanName,
            displayName,
            level: l.level || 1,
            title: l.title || "Học viên",
            xp: l.totalXp || 0,
            minutesStudied: l.minutesStudied || 0,
            streak: l.currentStreak ?? 0,
            avatarEmoji:
              l.avatarEmoji === "🔥" || l.avatarEmoji === "👤"
                ? undefined
                : l.avatarEmoji || undefined,
            avatar: dbAvatar,
            imageUrl: dbAvatar,
            avatarUrl: dbAvatar,
            hideFromLeaderboard: false,
            leaderboardAlias: privacy.leaderboardAlias,
          } as InternalLeaderboardEntry;
        })
        .filter((x): x is InternalLeaderboardEntry => x !== null);
    }

    const baseInternalPayload = {
      success: true,
      data: formattedLeaders,
      meta: {
        period,
        criterion,
        page,
        limit,
        totalReturned: formattedLeaders.length,
        isEmptyPeriod: (period === "week" || period === "month") && formattedLeaders.length === 0,
      },
    };

    if (formattedLeaders.length > 0) {
      memoryCache.set(cacheKey, baseInternalPayload, 60);
    }

    const serializedData = serializeLeaderboardForViewer(
      formattedLeaders,
      Boolean(currentUserId)
    );
    const responsePayload = {
      ...baseInternalPayload,
      data: serializedData,
    };

    if (!currentUserId) {
      return NextResponse.json(responsePayload, {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          "X-Cache": "MISS",
        },
      });
    }

    let currentUser: LeaderboardEntryPayload | null = null;
    try {
      currentUser = await resolveCurrentUserPeriodicEntry(
        currentUserId,
        period,
        criterion,
        startDateStr,
        todayStr,
        serializedData
      );
    } catch (err) {
      if (isDatabaseUnavailableError(err)) throw err;
      currentUser = null;
    }

    return NextResponse.json(
      {
        ...responsePayload,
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
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status, headers: { "Cache-Control": "no-store" } }
    );
  }
}
