import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { getLocalDateString, getAppStartOfToday } from "@/shared/utils/dateUtils";
import { calculateLevelProgression } from "@/shared/utils/xp";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { NextResponse } from "next/server";
import { resolveApiErrorStatus } from "@/infrastructure/database/dbErrors";

export const dynamic = "force-dynamic";

interface ChallengeDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  coinReward: number;
  target: number;
}

const CHALLENGE_DEFINITIONS: ChallengeDef[] = [
  { id: "learn_words", title: "Học 5 từ mới", description: "Thực hành 5 từ vựng hôm nay", icon: "📚", xpReward: 15, coinReward: 10, target: 5 },
  { id: "review_cards", title: "Ôn tập 10 từ vựng", description: "Hoàn thành 10 lượt ôn tập", icon: "🔄", xpReward: 20, coinReward: 15, target: 10 },
  { id: "win_pvp", title: "Thắng 1 trận PvP", description: "Giành chiến thắng trong Đấu trường", icon: "⚔️", xpReward: 25, coinReward: 20, target: 1 },
  { id: "speak_practice", title: "Luyện nói hoặc Shadowing", description: "Luyện phát âm chuẩn ít nhất 5 phút", icon: "🎤", xpReward: 25, coinReward: 20, target: 5 },
  { id: "write_essay", title: "Luyện Dictation / Viết", description: "Luyện nghe chép hoặc viết ít nhất 5 phút", icon: "✍️", xpReward: 25, coinReward: 20, target: 5 },
  { id: "daily_chest", title: "Rương thưởng ngày", description: "Hoàn thành ít nhất 2 nhiệm vụ hôm nay", icon: "🎁", xpReward: 50, coinReward: 20, target: 2 },
];

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || userId === "guest_user" || userId === "local_user") {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để nhận thưởng nhiệm vụ." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { challengeId } = body;

    if (!challengeId) {
      return NextResponse.json({ error: "Thiếu mã nhiệm vụ (challengeId)." }, { status: 400 });
    }

    const challengeDef = CHALLENGE_DEFINITIONS.find((c) => c.id === challengeId);
    if (!challengeDef) {
      return NextResponse.json({ error: "Nhiệm vụ không tồn tại." }, { status: 404 });
    }

    const todayStr = getLocalDateString();
    const claimSkillKey = `challenge_claim_${challengeId}`;
    const startOfToday = getAppStartOfToday();

    // The unique (userId, skill, date) key is the idempotency key for a claim.
    // Persist it and award the profile balance in the same transaction.
    const result = await prisma.$transaction(async (tx) => {
      // 1. Check if already claimed today
      const alreadyClaimed = await tx.dailySkillPractice.findUnique({
        where: {
          userId_skill_date: {
            userId,
            skill: claimSkillKey,
            date: todayStr,
          },
        },
      });

      if (alreadyClaimed) {
        return {
          alreadyClaimed: true,
          message: "Nhiệm vụ này đã được nhận thưởng hôm nay rồi!",
        };
      }

      if (challengeId === "daily_chest") {
        const legacyChestClaimed = await tx.dailySkillPractice.findUnique({
          where: {
            userId_skill_date: {
              userId,
              skill: "roadmap_chest_claimed",
              date: todayStr,
            },
          },
        });
        if (legacyChestClaimed) {
          return {
            alreadyClaimed: true,
            message: "Rương thưởng hôm nay đã được mở rồi!",
          };
        }
      }

      // 2. Validate current progress from real DB tables
      let progress = 0;
      if (challengeId === "learn_words") {
        progress = await tx.userVocabulary.count({
          where: { userId, lastPracticed: { gte: startOfToday } },
        });
      } else if (challengeId === "win_pvp") {
        progress = await tx.matchHistory.count({
          where: { userId, result: "WIN", createdAt: { gte: startOfToday } },
        });
      } else if (challengeId === "speak_practice") {
        const practices = await tx.dailySkillPractice.findMany({
          where: { userId, date: todayStr, skill: { in: ["speaking", "shadowing"] } },
        });
        progress = practices.reduce((acc, p) => acc + (p.minutes || 0), 0);
      } else if (challengeId === "write_essay") {
        const practices = await tx.dailySkillPractice.findMany({
          where: { userId, date: todayStr, skill: { in: ["writing", "dictation"] } },
        });
        const examWriting = await tx.examAttempt.count({
          where: { userId, startedAt: { gte: startOfToday } },
        });
        progress = practices.reduce((acc, p) => acc + (p.minutes || 0), 0) + examWriting * 10;
      } else if (challengeId === "daily_chest") {
        const [wordsToday, practicesToday] = await Promise.all([
          tx.userVocabulary.count({ where: { userId, lastPracticed: { gte: startOfToday } } }),
          tx.dailySkillPractice.findMany({ where: { userId, date: todayStr } }),
        ]);
        let listenMins = 0;
        let speakMins = 0;
        let grammarCount = 0;
        practicesToday.forEach((p) => {
          if (p.skill === "dictation" || p.skill === "writing") listenMins += p.minutes || 0;
          if (p.skill === "speaking" || p.skill === "shadowing") speakMins += p.minutes || 0;
          if (p.skill === "grammar") grammarCount += 1;
        });
        progress =
          (wordsToday >= 5 ? 1 : 0) +
          (listenMins >= 10 ? 1 : 0) +
          (grammarCount >= 1 || speakMins >= 5 ? 1 : 0);
      } else {
        // review_cards must strictly reflect vocabulary practiced today
        progress = await tx.userVocabulary.count({
          where: {
            userId,
            proficiency: { gt: 0 },
            lastPracticed: { gte: startOfToday },
          },
        });
      }

      if (progress < challengeDef.target) {
        return {
          notCompleted: true,
          message: `Chưa hoàn thành nhiệm vụ (${progress}/${challengeDef.target}). Hãy tiếp tục luyện tập nhé!`,
        };
      }

      // 3. Atomically record claim in DailySkillPractice
      await tx.dailySkillPractice.create({
        data: {
          userId,
          skill: claimSkillKey,
          date: todayStr,
          minutes: 0,
          xpEarned: challengeDef.xpReward,
        },
      });

      // 4. Update Profile with XP, Coins & Level Progression
      const currentProfile =
        typeof (tx.profile as any)?.findUnique === "function"
          ? await tx.profile.findUnique({
              where: { id: userId },
              select: { totalXp: true, level: true, title: true },
            })
          : null;

      let levelFields: { level?: number; title?: string } = {};
      let bonusLevelCoins = 0;
      if (currentProfile) {
        const prog = calculateLevelProgression(
          currentProfile.totalXp + challengeDef.xpReward,
          currentProfile.level,
          currentProfile.title
        );
        levelFields = { level: prog.level, title: prog.title };
        bonusLevelCoins = prog.levelUpCoins;
      }

      const updatedProfile = await tx.profile.update({
        where: { id: userId },
        data: {
          totalXp: { increment: challengeDef.xpReward },
          coins: { increment: challengeDef.coinReward + bonusLevelCoins },
          ...levelFields,
          updatedAt: new Date(),
        },
      });

      return {
        success: true,
        challengeId,
        xpAwarded: challengeDef.xpReward,
        coinsAwarded: challengeDef.coinReward + bonusLevelCoins,
        totalXp: updatedProfile.totalXp,
        level: updatedProfile.level,
        title: updatedProfile.title,
        coins: updatedProfile.coins,
        message: `Nhận thưởng thành công: +${challengeDef.xpReward} XP, +${challengeDef.coinReward} Vàng!`,
      };
    });

    if (result && result.alreadyClaimed) {
      return NextResponse.json({ success: false, error: result.message }, { status: 400 });
    }
    if (result && result.notCompleted) {
      return NextResponse.json({ success: false, error: result.message }, { status: 400 });
    }

    invalidateDashboardCache(userId);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Nhiệm vụ này đã được nhận thưởng hôm nay rồi!" },
        { status: 409 }
      );
    }
    console.error("POST /api/user/challenges/claim error:", error);
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể nhận thưởng nhiệm vụ lúc này.") },
      { status: resolveApiErrorStatus(error, 500) }
    );
  }
}
