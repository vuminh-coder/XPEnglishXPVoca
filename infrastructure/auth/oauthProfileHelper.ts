import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { withDot3ProfileSchemaFallback } from "@/infrastructure/database/dbErrors";
import {
  clearOAuthStateCookie,
  consumeOAuthRedirectCookie,
  type OAuthProvider,
} from "@/infrastructure/auth/oauthState";
import {
  generateUniqueUsername,
  issueAuthSessionToken,
  resolveRequestOrigin,
  setAuthSessionCookie,
} from "@/infrastructure/auth/sessionHelpers";
import { sanitizeDisplayName, sanitizeRedirectPath } from "@/infrastructure/security/validation";

export interface ResolveOAuthProfileInput {
  provider: OAuthProvider;
  providerUserId?: string | null;
  email: string;
  legacySyntheticEmails?: string[];
  hasVerifiedEmail: boolean;
  displayName?: string | null;
  avatarUrl?: string | null;
  avatarEmoji?: string;
  defaultTitle?: string;
}

const OAUTH_BASE_PROFILE_SELECT = {
  id: true,
  email: true,
  username: true,
  fullName: true,
  role: true,
  passwordHash: true,
  totalXp: true,
  minutesStudied: true,
  avatarUrl: true,
} as const;

const OAUTH_FULL_PROFILE_SELECT = {
  ...OAUTH_BASE_PROFILE_SELECT,
  emailVerifiedAt: true,
} as const;

function isRefreshableOAuthAvatarUrl(url?: string | null): boolean {
  if (!url || !url.trim()) return true;
  const normalized = url.trim().toLowerCase();
  if (normalized.startsWith("/images/characters/")) return true;
  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname;
    return (
      host.endsWith("googleusercontent.com") ||
      host.endsWith("ggpht.com") ||
      host.endsWith("fbsbx.com") ||
      host.endsWith("fbcdn.net") ||
      host.endsWith("facebook.com")
    );
  } catch {
    return false;
  }
}

export interface OAuthResolvedProfile {
  id: string;
  email: string | null;
  username: string | null;
  fullName: string | null;
  role: string;
  passwordHash: string | null;
  totalXp: number;
  minutesStudied: number;
  avatarUrl: string | null;
  emailVerifiedAt?: Date | null;
}

/**
 * Resolves, safely links, or creates a learner Profile after OAuth verification.
 * Handles username collisions, preserves custom uploaded avatars, supports phone-only
 * Facebook identities deterministically, and neutralizes dormant password squats.
 */
export async function resolveOrCreateOAuthProfile(
  input: ResolveOAuthProfileInput
) {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName =
    sanitizeDisplayName(input.displayName || "") ||
    (input.provider === "facebook" ? "Facebook learner" : "Google learner");

  const sanitizedProviderId = input.providerUserId
    ? String(input.providerUserId).replace(/[^a-zA-Z0-9_-]/g, "")
    : "";
  const deterministicOAuthId = sanitizedProviderId
    ? input.provider === "facebook"
      ? `usr_fb_${sanitizedProviderId}`
      : `usr_gg_${sanitizedProviderId}`
    : null;

  const lookupConditions: Array<Record<string, string>> = [];
  if (deterministicOAuthId) {
    lookupConditions.push({ id: deterministicOAuthId });
  }
  if (input.hasVerifiedEmail) {
    lookupConditions.push({ email: cleanEmail });
  } else {
    lookupConditions.push({ email: cleanEmail });
    for (const legacyEmail of input.legacySyntheticEmails || []) {
      lookupConditions.push({ email: legacyEmail.trim().toLowerCase() });
    }
  }

  const lookupWhere = lookupConditions.length === 1 ? lookupConditions[0] : { OR: lookupConditions };
  const { result: foundProfile, usedLegacySchemaFallback: schemaLacksDot3Cols } =
    await withDot3ProfileSchemaFallback<OAuthResolvedProfile | null>(
      `OAuth lookup (${input.provider})`,
      () =>
        prisma.profile.findFirst({
          where: lookupWhere,
          select: OAUTH_FULL_PROFILE_SELECT,
        }),
      () =>
        prisma.profile.findFirst({
          where: lookupWhere,
          select: OAUTH_BASE_PROFILE_SELECT,
        })
    );
  let profile = foundProfile;

  let isNewUser = false;

  if (!profile) {
    isNewUser = true;
    const usernameSeed =
      input.hasVerifiedEmail && cleanEmail.includes("@")
        ? cleanEmail.split("@")[0]
        : `${input.provider}_${cleanName}`;
    const username = await generateUniqueUsername(
      usernameSeed,
      input.provider === "facebook" ? "fb_user" : "gg_user"
    );
    const idPrefix = input.provider === "facebook" ? "usr_fb" : "usr_gg";
    const profileId =
      deterministicOAuthId ||
      `${idPrefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

    const baseCreateData = {
      id: profileId,
      email: cleanEmail,
      fullName: cleanName,
      username,
      ...(input.avatarEmoji ? { avatarEmoji: input.avatarEmoji } : {}),
      avatarUrl: input.avatarUrl || undefined,
      level: 1,
      totalXp: 0,
      currentStreak: 1,
      longestStreak: 1,
      minutesStudied: 0,
      title: input.defaultTitle || "Newbie",
      coins: 100,
      streakFreezes: 0,
    };

    const { result: createdProfile } = await withDot3ProfileSchemaFallback<OAuthResolvedProfile>(
      `OAuth create (${input.provider})`,
      () =>
        prisma.profile.create({
          data: {
            ...baseCreateData,
            ...(schemaLacksDot3Cols
              ? {}
              : { emailVerifiedAt: input.hasVerifiedEmail ? new Date() : null }),
          },
        }),
      () =>
        prisma.profile.create({
          data: baseCreateData,
          select: OAUTH_BASE_PROFILE_SELECT,
        })
    );
    profile = createdProfile;
  } else {
    const baseUpdateData: Record<string, unknown> = {};

    // Preserve custom/uploaded avatarUrl; populate or refresh if empty, legacy asset, or expired OAuth CDN photo
    if (
      input.avatarUrl &&
      input.avatarUrl !== profile.avatarUrl &&
      isRefreshableOAuthAvatarUrl(profile.avatarUrl)
    ) {
      baseUpdateData.avatarUrl = input.avatarUrl;
    }

    // Neutralize dormant pre-registered unverified password squats on verified OAuth login (P0-01)
    const isDormantManualSquat =
      !profile.id.startsWith("usr_gg_") &&
      !profile.id.startsWith("usr_fb_") &&
      Boolean(profile.passwordHash) &&
      profile.totalXp === 0 &&
      profile.minutesStudied === 0;

    if (input.hasVerifiedEmail && isDormantManualSquat) {
      baseUpdateData.passwordHash = null;
      baseUpdateData.passwordResetToken = null;
      baseUpdateData.passwordResetExpires = null;
    }

    const verifyUpdateData: Record<string, unknown> = {};
    if (
      !schemaLacksDot3Cols &&
      input.hasVerifiedEmail &&
      !(profile as { emailVerifiedAt?: Date | null }).emailVerifiedAt
    ) {
      verifyUpdateData.emailVerifiedAt = new Date();
      verifyUpdateData.emailVerificationToken = null;
      verifyUpdateData.emailVerificationExpires = null;
    }

    const fullUpdateData = { ...baseUpdateData, ...verifyUpdateData };
    if (Object.keys(fullUpdateData).length > 0) {
      const targetId = profile.id;
      const fallbackProfileSnapshot = profile;
      const { result: updatedProfile } = await withDot3ProfileSchemaFallback<OAuthResolvedProfile>(
        `OAuth update (${input.provider})`,
        () =>
          prisma.profile.update({
            where: { id: targetId },
            data: fullUpdateData,
          }),
        async () => {
          if (Object.keys(baseUpdateData).length === 0) {
            return fallbackProfileSnapshot;
          }
          return prisma.profile.update({
            where: { id: targetId },
            data: baseUpdateData,
            select: OAUTH_BASE_PROFILE_SELECT,
          });
        }
      );
      profile = updatedProfile;
    }
  }

  return { profile, isNewUser };
}

export function buildOAuthSuccessResponse(params: {
  req: NextRequest;
  provider: OAuthProvider;
  profile: {
    id: string;
    email?: string | null;
    username?: string | null;
    role?: string | null;
    passwordHash?: string | null;
  };
  isNewUser: boolean;
  useCookieRedirect?: boolean;
}) {
  const defaultTarget = params.isNewUser ? "/onboarding" : "/dashboard";

  let targetPath = sanitizeRedirectPath(
    params.req.nextUrl.searchParams.get("redirect"),
    defaultTarget
  );

  if (params.useCookieRedirect) {
    const rawCookieRedirect = params.req.cookies.get(
      `xp_voca_oauth_redirect_${params.provider}`
    )?.value;
    if (rawCookieRedirect) {
      targetPath = sanitizeRedirectPath(rawCookieRedirect, defaultTarget);
    }
  }

  const response = NextResponse.redirect(
    new URL(targetPath, resolveRequestOrigin(params.req))
  );
  if (params.useCookieRedirect) {
    consumeOAuthRedirectCookie(params.req, response, params.provider, defaultTarget);
  }

  const token = issueAuthSessionToken(params.profile, true);
  setAuthSessionCookie(response, token, true, params.req);
  clearOAuthStateCookie(response, params.provider, params.req);
  return response;
}
