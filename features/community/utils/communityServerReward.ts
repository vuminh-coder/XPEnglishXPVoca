import { NextResponse } from "next/server";
import { handlePrismaError, isDatabaseUnavailableError } from "@/infrastructure/database/prisma";
import { DB_UNAVAILABLE_MESSAGE } from "@/infrastructure/database/dbErrors";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { calculateLevelAndTitle } from "@/shared/utils/xp";

export const COMMUNITY_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

export const MAX_COMMENT_REWARDS_PER_DAY = 5;
export const COMMENT_XP_REWARD = 5;
export const MAX_FRIEND_REWARDS_PER_DAY = 3;
export const FRIEND_XP_REWARD = 10;

/**
 * Strips markup tags and dangerous URI/event handlers while preserving quotes and line breaks.
 */
export function sanitizeSocialText(
  input: string,
  maxLength = 2000,
  preserveNewlines = true
): string {
  if (!input || typeof input !== "string") return "";

  let cleaned = input
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .replace(/\bon\w+\s*=/gi, "");

  if (!preserveNewlines) {
    cleaned = cleaned.replace(/\s+/g, " ");
  } else {
    cleaned = cleaned.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n");
  }

  return cleaned.trim().slice(0, maxLength);
}

export function buildCommunityErrorResponse(error: unknown, fallbackMessage: string) {
  if (isDatabaseUnavailableError(error)) {
    return NextResponse.json(
      { success: false, error: DB_UNAVAILABLE_MESSAGE },
      { status: 503, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  }
  const { error: prismaMsg, status } = handlePrismaError(error);
  return NextResponse.json(
    { success: false, error: status >= 500 ? fallbackMessage : prismaMsg },
    { status, headers: COMMUNITY_NO_STORE_HEADERS }
  );
}

export async function applySocialProfileXpTx(
  tx: any,
  userId: string,
  xpAmount: number
): Promise<{ id: string; totalXp: number; level: number; title: string | null } | null> {
  if (xpAmount <= 0 || typeof tx?.profile?.findUnique !== "function") {
    return null;
  }

  const currentProfile = await tx.profile.findUnique({
    where: { id: userId },
    select: { id: true, totalXp: true, level: true },
  });

  if (!currentProfile) {
    return null;
  }

  const nextTotalXp = (currentProfile.totalXp || 0) + xpAmount;
  const { level: nextLevel, title: nextTitle } = calculateLevelAndTitle(
    nextTotalXp,
    currentProfile.level || 1
  );

  return tx.profile.update({
    where: { id: userId },
    data: {
      totalXp: nextTotalXp,
      level: nextLevel,
      title: nextTitle,
    },
    select: {
      id: true,
      totalXp: true,
      level: true,
      title: true,
    },
  });
}

/**
 * Awards +10 XP once per unique user pair (min(userA, userB), max(userA, userB))
 * when transitioning PENDING -> ACCEPTED, capped at 3 rewarded pairs/day (+07:00).
 * Updates only Profile (never daily_skill_practice).
 */
export async function claimDailyFriendPairXpTx(
  tx: any,
  acceptorUserId: string,
  userA: string,
  userB: string
): Promise<{
  xpAwarded: number;
  profile: { id: string; totalXp: number; level: number; title: string | null } | null;
}> {
  if (!acceptorUserId || !userA || !userB || userA === userB) {
    return { xpAwarded: 0, profile: null };
  }

  const todayStr = getLocalDateString(new Date());
  const [minId, maxId] = [userA, userB].sort();
  const pairKey = `friend_pair_reward:${minId}:${maxId}`;
  const dailyKey = `friend_daily_xp:${acceptorUserId}:${todayStr}`;

  if (typeof tx?.ephemeralState?.findUnique === "function") {
    const dailyRow = await tx.ephemeralState.findUnique({
      where: { key: dailyKey },
      select: { valueJson: true },
    });
    let currentCount = 0;
    if (dailyRow?.valueJson) {
      try {
        const parsed = JSON.parse(dailyRow.valueJson) as { count?: unknown };
        if (typeof parsed.count === "number" && Number.isFinite(parsed.count)) {
          currentCount = parsed.count;
        }
      } catch {}
    }

    if (currentCount >= MAX_FRIEND_REWARDS_PER_DAY) {
      return { xpAwarded: 0, profile: null };
    }

    if (typeof tx?.ephemeralState?.create === "function") {
      try {
        await tx.ephemeralState.create({
          data: {
            key: pairKey,
            valueJson: JSON.stringify({ acceptorUserId, date: todayStr }),
            expiresAt: new Date("2099-01-01T00:00:00.000Z"),
          },
        });
      } catch (err: unknown) {
        if ((err as { code?: unknown })?.code === "P2002") {
          return { xpAwarded: 0, profile: null };
        }
        throw err;
      }
    }

    if (typeof tx?.ephemeralState?.upsert === "function") {
      const tomorrow = new Date(Date.now() + 2 * 86_400_000);
      await tx.ephemeralState.upsert({
        where: { key: dailyKey },
        create: {
          key: dailyKey,
          valueJson: JSON.stringify({ count: currentCount + 1 }),
          expiresAt: tomorrow,
        },
        update: {
          valueJson: JSON.stringify({ count: currentCount + 1 }),
          expiresAt: tomorrow,
        },
      });
    }
  }

  const updatedProfile = await applySocialProfileXpTx(tx, acceptorUserId, FRIEND_XP_REWARD);
  return {
    xpAwarded: updatedProfile ? FRIEND_XP_REWARD : 0,
    profile: updatedProfile,
  };
}
