import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, safeDbExecute } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import {
  calculateStreakFromActiveDates,
  collectUnifiedActivityDates,
  getLocalDateString,
  getWeekDateRange,
} from "@/shared/utils/dateUtils";
import { resolveNextUnifiedStreak } from "@/infrastructure/services/streakService";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { NextResponse } from "next/server";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const isGuest = !userId || userId === "guest_user" || userId === "local_user";
    const now = new Date();
    const todayStr = getLocalDateString(now);
    const { startOfWeekStr, endOfWeekStr } = getWeekDateRange(now);

    if (isGuest) {
      return NextResponse.json({
        success: true,
        data: {
          isCheckedInToday: false,
          activeDaysInWeek: [],
          checkedInDaysInWeek: [],
          currentStreak: 0,
          longestStreak: 0,
          todayStr,
        },
      });
    }

    const startOfWeekDate = new Date(`${startOfWeekStr}T00:00:00.000+07:00`);
    const endOfWeekDate = new Date(`${endOfWeekStr}T23:59:59.999+07:00`);

    // High-performance single root query: fetches profile, vocabulary count,
    // and weekly active practice logs in a single DB operation to eliminate pool exhaustion.
    const result = await safeDbExecute(async () => {
      const profile = await prisma.profile.findUnique({
        where: { id: userId },
        select: {
          currentStreak: true,
          longestStreak: true,
          streakFreezes: true,
          totalXp: true,
          coins: true,
          minutesStudied: true,
          _count: {
            select: {
              vocabularies: {
                where: { proficiency: { gt: 0 } },
              },
            },
          },
          dailySkillPractices: {
            where: {
              date: {
                gte: startOfWeekStr,
                lte: endOfWeekStr,
              },
            },
            select: {
              date: true,
              skill: true,
            },
          },
          examAttempts: {
            where: {
              startedAt: {
                gte: startOfWeekDate,
                lte: endOfWeekDate,
              },
            },
            select: {
              startedAt: true,
            },
          },
          listeningProgresses: {
            where: {
              lastPracticedAt: {
                gte: startOfWeekDate,
                lte: endOfWeekDate,
              },
            },
            select: {
              lastPracticedAt: true,
            },
          },
          vocabularies: {
            where: {
              lastPracticed: {
                gte: startOfWeekDate,
                lte: endOfWeekDate,
              },
            },
            select: {
              lastPracticed: true,
            },
          },
        },
      });

      if (!profile) {
        return null;
      }

      const { activeDates: activeDaysSet, checkedInDates } = collectUnifiedActivityDates({
        dailySkillPractices: profile.dailySkillPractices,
        examAttempts: profile.examAttempts,
        listeningProgresses: profile.listeningProgresses,
        vocabularies: profile.vocabularies,
      });

      const isCheckedInToday = checkedInDates.has(todayStr);
      const { currentStreak: calculatedStreak } = calculateStreakFromActiveDates(
        activeDaysSet,
        now,
        profile.streakFreezes ?? 0
      );
      const effectiveStreak =
        calculatedStreak > 0
          ? Math.max(calculatedStreak, profile.currentStreak ?? 0)
          : profile.currentStreak ?? 0;

      return {
        isCheckedInToday,
        activeDaysInWeek: Array.from(activeDaysSet),
        checkedInDaysInWeek: Array.from(checkedInDates),
        currentStreak: effectiveStreak,
        longestStreak: Math.max(profile.longestStreak || 0, effectiveStreak),
        totalXp: profile.totalXp || 0,
        coins: profile.coins || 0,
        wordsLearned: profile._count?.vocabularies ?? 0,
        minutesStudied: profile.minutesStudied || 0,
        todayStr,
      };
    }, "Daily Checkin Single Query");

    return NextResponse.json({
      success: true,
      data: result || {
        isCheckedInToday: false,
        activeDaysInWeek: [],
        checkedInDaysInWeek: [],
        currentStreak: 0,
        longestStreak: 0,
        totalXp: 0,
        coins: 0,
        wordsLearned: 0,
        minutesStudied: 0,
        todayStr,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải trạng thái điểm danh hằng ngày.") },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || userId === "guest_user" || userId === "local_user") {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để điểm danh và nhận thưởng XP/Vàng." },
        { status: 401 }
      );
    }

    const todayStr = getLocalDateString();
    const XP_REWARD = 15;
    const COIN_REWARD = 20;
    const PRACTICE_MINUTES = 5;

    // The log row is protected by a unique key. Keep the log and the reward in
    // one transaction so a failed request cannot mint XP without a check-in.
    const result = await prisma.$transaction(async (tx) => {
      // 1. Check if user already checked in today in DailySkillPractice
      const existingCheckin = await tx.dailySkillPractice.findUnique({
        where: {
          userId_skill_date: {
            userId,
            skill: "checkin",
            date: todayStr,
          },
        },
      });

      if (existingCheckin) {
        return {
          alreadyCheckedIn: true,
          message: "Bạn đã điểm danh hôm nay rồi!",
        };
      }

      // 2. Fetch current user profile
      const profile = await tx.profile.findUnique({
        where: { id: userId },
      });

      if (!profile) {
        throw new Error("Không tìm thấy thông tin tài khoản.");
      }

      // 3. Compute unified streak across all learning + check-in tables (single increment per day)
      const { newStreak, newLongestStreak, newFreezes } = await resolveNextUnifiedStreak(
        tx as any,
        {
          userId,
          now: new Date(`${todayStr}T12:00:00.000+07:00`),
          currentStreak: profile.currentStreak,
          longestStreak: profile.longestStreak,
          streakFreezes: profile.streakFreezes ?? 0,
        }
      );

      // 4. Update Profile with XP, Coins, Minutes and Streak
      const updatedProfile = await tx.profile.update({
        where: { id: userId },
        data: {
          totalXp: { increment: XP_REWARD },
          coins: { increment: COIN_REWARD },
          minutesStudied: { increment: PRACTICE_MINUTES },
          currentStreak: newStreak,
          longestStreak: newLongestStreak,
          streakFreezes: newFreezes,
          updatedAt: new Date(),
        },
      });

      // 5. Record Checkin Practice Session in DailySkillPractice
      await tx.dailySkillPractice.create({
        data: {
          userId,
          skill: "checkin",
          date: todayStr,
          minutes: PRACTICE_MINUTES,
          xpEarned: XP_REWARD,
        },
      });

      return {
        alreadyCheckedIn: false,
        xpAwarded: XP_REWARD,
        coinsAwarded: COIN_REWARD,
        minutesAwarded: PRACTICE_MINUTES,
        currentStreak: updatedProfile.currentStreak,
        longestStreak: updatedProfile.longestStreak,
        streakFreezes: updatedProfile.streakFreezes,
        totalXp: updatedProfile.totalXp,
        coins: updatedProfile.coins,
        message: `Điểm danh thành công! +${XP_REWARD} XP, +${COIN_REWARD} Vàng đã được cộng vào tài khoản.`,
      };
    });

    if (result && result.alreadyCheckedIn) {
      return NextResponse.json({
        success: true,
        alreadyCheckedIn: true,
        message: result.message,
      });
    }

    // Invalidate cached overview metrics so UI immediately displays new streak/XP/coins
    invalidateDashboardCache(userId);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    if (error?.code === "P2002") {
      return NextResponse.json({
        success: true,
        alreadyCheckedIn: true,
        message: "Bạn đã điểm danh hôm nay rồi!",
      });
    }
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể điểm danh lúc này.") },
      { status: 500 }
    );
  }
}
