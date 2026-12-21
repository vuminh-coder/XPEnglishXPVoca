import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import {
  getMonthDateRange,
  getShiftedAppDateString,
} from "@/shared/utils/dateUtils";
import { formatCleanName } from "@/shared/utils/formatName";
import {
  buildCommunityErrorResponse,
  COMMUNITY_NO_STORE_HEADERS,
} from "@/features/community/utils/communityServerReward";

export const dynamic = "force-dynamic";

function serializeGroupStatsForViewer(payload: any) {
  if (!payload?.data?.group || !("createdById" in payload.data.group)) {
    return payload;
  }

  const { createdById: _omittedCreatedById, ...safeGroup } = payload.data.group;
  return {
    ...payload,
    data: {
      ...payload.data,
      group: safeGroup,
    },
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const viewerUserId = await getAuthenticatedUserId(req);
    if (!viewerUserId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const { id: groupId } = await params;
    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") === "month" ? "month" : "week";
    const criterion = searchParams.get("criterion") === "time" ? "time" : "xp";

    const cacheKey = `group_stats:${groupId}:${period}:${criterion}`;
    const cachedResponse = memoryCache.get<any>(cacheKey);
    if (cachedResponse) {
      return NextResponse.json(serializeGroupStatsForViewer(cachedResponse), {
        status: 200,
        headers: {
          ...COMMUNITY_NO_STORE_HEADERS,
          "X-Cache": "HIT",
        },
      });
    }

    const today = new Date();
    // 7-day rolling window ending today (-6 to 0) in Asia/Ho_Chi_Minh (+07:00)
    const rollingDates: string[] = [];
    for (let offset = -6; offset <= 0; offset++) {
      rollingDates.push(getShiftedAppDateString(offset, today));
    }
    const rollingSet = new Set(rollingDates);
    const monthRange = getMonthDateRange(today);
    const queryStartDate =
      period === "month" && monthRange.startOfMonthStr < rollingDates[0]
        ? monthRange.startOfMonthStr
        : rollingDates[0];

    // 1. Single Root Query for Group and Member Profiles (No safeDbExecute: fail-closed 503 on outage)
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      select: {
        id: true,
        name: true,
        description: true,
        themeName: true,
        accent: true,
        maxMembers: true,
        createdAt: true,
        members: {
          take: 200,
          orderBy: { joinedAt: "asc" },
          select: {
            userId: true,
            role: true,
            joinedAt: true,
            user: {
              select: {
                id: true,
                fullName: true,
                username: true,
                level: true,
                title: true,
                totalXp: true,
                avatarEmoji: true,
                avatarUrl: true,
                minutesStudied: true,
              },
            },
          },
        },
      },
    });

    if (!group) {
      return NextResponse.json(
        { error: "Group not found" },
        { status: 404, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const memberUserIds = group.members.map((m) => m.userId).filter(Boolean);

    // 2. Bounded Query: Practice records for group members
    const practiceRecords =
      memberUserIds.length > 0
        ? await prisma.dailySkillPractice.findMany({
            where: {
              userId: { in: memberUserIds },
              date: { gte: queryStartDate, lte: rollingDates[rollingDates.length - 1] },
            },
            take: 5000,
            select: {
              userId: true,
              date: true,
              minutes: true,
              xpEarned: true,
            },
          })
        : [];

    // 3. Compute Group Daily Minutes (7 days) & Member Periodic Totals in-memory (no lifetime totalXp fallback)
    const groupDailyMinutes: Record<string, number> = {};
    const groupDailyXp: Record<string, number> = {};
    rollingDates.forEach((dt) => {
      groupDailyMinutes[dt] = 0;
      groupDailyXp[dt] = 0;
    });

    const memberPracticeMinutes: Record<string, number> = {};
    const memberPracticeXp: Record<string, number> = {};

    practiceRecords.forEach((rec) => {
      const dt = rec.date;
      const mins = rec.minutes || 0;
      const xp = rec.xpEarned || 0;

      if (rollingSet.has(dt)) {
        groupDailyMinutes[dt] += mins;
        groupDailyXp[dt] += xp;
      }

      const inLeaderboardPeriod =
        period === "month"
          ? dt >= monthRange.startOfMonthStr && dt <= monthRange.todayStr
          : rollingSet.has(dt) || practiceRecords.length > 0;

      if (inLeaderboardPeriod) {
        memberPracticeMinutes[rec.userId] = (memberPracticeMinutes[rec.userId] || 0) + mins;
        memberPracticeXp[rec.userId] = (memberPracticeXp[rec.userId] || 0) + xp;
      }
    });

    const chartMinutesSeries = rollingDates.map((dt) => groupDailyMinutes[dt] || 0);
    const totalGroupMinutes = chartMinutesSeries.reduce((acc, curr) => acc + curr, 0);
    const bestDayMinutes = Math.max(...chartMinutesSeries, 0);
    const averageDayMinutes = Math.round(totalGroupMinutes / rollingDates.length);

    // 4. Rank Group Members strictly on periodic performance (never fall back weekly 0 to lifetime totalXp)
    const memberList = group.members.map((m) => {
      const u = m.user;
      const rawName = u?.fullName || u?.username || "Thành viên";
      const cleanName = formatCleanName(rawName);
      const periodicMins = memberPracticeMinutes[m.userId] || 0;
      const periodicXp = memberPracticeXp[m.userId] || 0;

      return {
        id: m.userId,
        role: m.role,
        joinedAt: m.joinedAt,
        fullName: cleanName,
        level: u?.level || 1,
        title: u?.title || "Học viên",
        weeklyMinutes: periodicMins,
        weeklyXp: periodicXp,
        avatarEmoji: u?.avatarEmoji || undefined,
        avatarUrl: u?.avatarUrl || undefined,
        score: criterion === "time" ? periodicMins : periodicXp,
      };
    });

    memberList.sort((a, b) => {
      if (criterion === "time") {
        return b.weeklyMinutes - a.weeklyMinutes || b.weeklyXp - a.weeklyXp || b.level - a.level;
      }
      return b.weeklyXp - a.weeklyXp || b.weeklyMinutes - a.weeklyMinutes || b.level - a.level;
    });

    const rankedMembers = memberList.map((m, idx) => ({
      ...m,
      rank: idx + 1,
    }));

    const basePayload = {
      success: true,
      data: {
        group: {
          id: group.id,
          name: group.name,
          description: group.description,
          themeName: group.themeName,
          tag: group.themeName,
          accent: group.accent,
          memberCount: group.members.length,
          maxMembers: group.maxMembers,
          createdAt: group.createdAt,
        },
        chart: {
          dates: rollingDates,
          minutesSeries: chartMinutesSeries,
          totalMinutes: totalGroupMinutes,
          bestDayMinutes,
          averageMinutes: averageDayMinutes,
        },
        leaderboard: rankedMembers,
      },
      meta: {
        groupId,
        period,
        criterion,
      },
    };

    memoryCache.set(cacheKey, basePayload, 30);

    return NextResponse.json(serializeGroupStatsForViewer(basePayload), {
      status: 200,
      headers: {
        ...COMMUNITY_NO_STORE_HEADERS,
        "X-Cache": "MISS",
      },
    });
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể tải thống kê nhóm học lúc này.");
  }
}
