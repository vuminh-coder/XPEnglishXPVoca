import crypto from "crypto";
import type { NextResponse } from "next/server";
import { signAuthToken } from "@/infrastructure/auth/jwt";
import { prisma } from "@/infrastructure/database/prisma";

export const SESSION_COOKIE_NAME = "xp_voca_session";
export const PERSISTENT_SESSION_DAYS = 30;
export const SESSION_ONLY_TOKEN_DAYS = 1;
export const DEFAULT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * PERSISTENT_SESSION_DAYS;

export function resolvePasswordSignature(passwordHash: string | null | undefined): string {
  if (!passwordHash || typeof passwordHash !== "string") {
    return "none";
  }
  return crypto.createHash("sha256").update(passwordHash).digest("hex").slice(0, 16);
}

export function setAuthSessionCookie(
  response: NextResponse,
  token: string,
  rememberMe = true
): void {
  const baseOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };

  if (rememberMe) {
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      ...baseOptions,
      maxAge: DEFAULT_COOKIE_MAX_AGE_SECONDS,
    });
  } else {
    // Session cookie omits maxAge so it is evicted when browser session ends
    response.cookies.set(SESSION_COOKIE_NAME, token, baseOptions);
  }
}

export function clearAuthSessionCookies(response: NextResponse): void {
  const clearOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 0,
    path: "/",
  };
  response.cookies.set(SESSION_COOKIE_NAME, "", clearOpts);
  response.cookies.set("auth-token", "", clearOpts);
}

export interface ProfileSessionInput {
  id: string;
  email?: string | null;
  username?: string | null;
  role?: string | null;
  passwordHash?: string | null;
}

export function issueAuthSessionToken(
  profile: ProfileSessionInput,
  rememberMe = true
): string {
  const expiresInDays = rememberMe ? PERSISTENT_SESSION_DAYS : SESSION_ONLY_TOKEN_DAYS;
  return signAuthToken(
    {
      userId: profile.id,
      email: profile.email,
      username: profile.username,
      role: profile.role === "ADMIN" ? "ADMIN" : "USER",
      pwdSig: resolvePasswordSignature(profile.passwordHash),
    },
    expiresInDays
  );
}

export interface AuthProfileRow {
  id: string;
  username?: string | null;
  fullName?: string | null;
  email?: string | null;
  role?: string | null;
  level?: number | string | null;
  totalXp?: number | null;
  currentStreak?: number | null;
  longestStreak?: number | null;
  minutesStudied?: number | null;
  avatarEmoji?: string | null;
  avatarUrl?: string | null;
  title?: string | null;
  coins?: number | null;
  streakFreezes?: number | null;
  isPremium?: boolean | null;
  premiumTier?: string | null;
  premiumStartedAt?: Date | string | null;
  premiumExpiresAt?: Date | string | null;
  doubleXpUntil?: Date | string | null;
  activeAvatarFrame?: string | null;
  activeChatBubble?: string | null;
  _count?: {
    vocabularies?: number;
  } | null;
}

export function resolvePremiumStatus(profile: AuthProfileRow): {
  isPremium: boolean;
  premiumTier: string | null;
  expiredJustNow: boolean;
} {
  let isPremium = Boolean(profile.isPremium);
  let premiumTier = profile.premiumTier ?? null;
  let expiredJustNow = false;

  if (isPremium && profile.premiumExpiresAt) {
    const expiryDate =
      profile.premiumExpiresAt instanceof Date
        ? profile.premiumExpiresAt
        : new Date(profile.premiumExpiresAt);
    if (!Number.isNaN(expiryDate.getTime()) && expiryDate.getTime() < Date.now()) {
      isPremium = false;
      premiumTier = null;
      expiredJustNow = true;
    }
  }

  return { isPremium, premiumTier, expiredJustNow };
}

function toIsoOrNull(val: Date | string | null | undefined): string | null {
  if (!val) return null;
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

export function serializeProfileToAuthUser(
  profile: AuthProfileRow,
  options?: { defaultBio?: string }
) {
  const { isPremium, premiumTier } = resolvePremiumStatus(profile);
  const avatarUrl = profile.avatarUrl || null;
  const normalizedRole = profile.role === "ADMIN" ? ("ADMIN" as const) : ("USER" as const);

  return {
    id: profile.id,
    username: profile.username || profile.id,
    fullName: profile.fullName || profile.username || "Học viên XP Voca",
    email: profile.email || `${profile.id}@xpvoca.com`,
    role: normalizedRole,
    level: profile.level ?? 1,
    totalXp: profile.totalXp ?? 0,
    currentStreak: profile.currentStreak ?? 0,
    longestStreak: profile.longestStreak ?? 0,
    minutesStudied: profile.minutesStudied ?? 0,
    avatarEmoji: profile.avatarEmoji || "🦉",
    avatarUrl,
    avatar: avatarUrl,
    imageUrl: avatarUrl,
    bio: options?.defaultBio || "Học viên xuất sắc của XP English | XP Voca! 🚀",
    title: profile.title || "Tân Binh Ngôn Ngữ",
    coins: profile.coins ?? 50,
    streakFreezes: profile.streakFreezes ?? 1,
    isPremium,
    premiumTier,
    premiumStartedAt: toIsoOrNull(profile.premiumStartedAt),
    premiumExpiresAt: toIsoOrNull(profile.premiumExpiresAt),
    doubleXpUntil: toIsoOrNull(profile.doubleXpUntil),
    activeAvatarFrame: profile.activeAvatarFrame ?? null,
    activeChatBubble: profile.activeChatBubble ?? null,
    wordsLearned: profile._count?.vocabularies ?? 0,
  };
}

/**
 * Generates a normalized, collision-safe username candidate before inserting a profile.
 */
export async function generateUniqueUsername(
  rawSeed: string | null | undefined,
  fallbackPrefix = "learner"
): Promise<string> {
  const sanitizedBase = (rawSeed || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 22);

  const base =
    sanitizedBase.length >= 3
      ? sanitizedBase
      : `${fallbackPrefix}_${crypto.randomBytes(2).toString("hex")}`;

  const canQuery = typeof prisma?.profile?.findFirst === "function";
  if (!canQuery) {
    return base;
  }

  const existingBase = await Promise.resolve(
    prisma.profile.findFirst({
      where: { username: base },
      select: { id: true },
    })
  ).catch(() => null);

  if (!existingBase) {
    return base;
  }

  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = `${base.slice(0, 18)}_${crypto.randomBytes(2).toString("hex")}`;
    const conflict = await Promise.resolve(
      prisma.profile.findFirst({
        where: { username: candidate },
        select: { id: true },
      })
    ).catch(() => null);

    if (!conflict) {
      return candidate;
    }
  }

  return `${fallbackPrefix}_${crypto.randomBytes(4).toString("hex")}`;
}
