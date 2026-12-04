import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { verifyAuthToken } from "@/infrastructure/auth/jwt";
import {
  clearAuthSessionCookies,
  resolvePasswordSignature,
  resolvePremiumStatus,
  serializeProfileToAuthUser,
  SESSION_COOKIE_NAME,
} from "@/infrastructure/auth/sessionHelpers";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) {
      return NextResponse.json({ success: false, data: null });
    }

    const payload = verifyAuthToken(sessionCookie);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, data: null });
    }

    const profile = await prisma.profile.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        passwordHash: true,
        level: true,
        totalXp: true,
        currentStreak: true,
        longestStreak: true,
        minutesStudied: true,
        avatarEmoji: true,
        avatarUrl: true,
        bio: true,
        preferences: true,
        title: true,
        coins: true,
        streakFreezes: true,
        role: true,
        isPremium: true,
        premiumTier: true,
        premiumStartedAt: true,
        premiumExpiresAt: true,
        doubleXpUntil: true,
        activeAvatarFrame: true,
        activeChatBubble: true,
        _count: {
          select: {
            vocabularies: { where: { proficiency: { gt: 0 } } },
          },
        },
      },
    });

    if (!profile) {
      const res = NextResponse.json({ success: false, data: null });
      clearAuthSessionCookies(res, req);
      return res;
    }

    // Revoke session if password was changed/reset after JWT issuance
    if (
      payload.pwdSig &&
      payload.pwdSig !== resolvePasswordSignature(profile.passwordHash)
    ) {
      const revokedRes = NextResponse.json(
        { success: false, error: "Phiên đăng nhập đã hết hiệu lực.", data: null },
        { status: 401 }
      );
      clearAuthSessionCookies(revokedRes, req);
      return revokedRes;
    }

    const { expiredJustNow } = resolvePremiumStatus(profile);
    if (expiredJustNow) {
      prisma.profile
        .update({
          where: { id: profile.id },
          data: { isPremium: false, premiumTier: null },
          select: { id: true },
        })
        .catch(() => {});
    }

    return NextResponse.json({
      success: true,
      data: serializeProfileToAuthUser(profile),
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Database unavailable", data: null },
      { status: 503 }
    );
  }
}
