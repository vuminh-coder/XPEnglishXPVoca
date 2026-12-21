import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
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

  let profile = await prisma.profile.findFirst({
    where: lookupConditions.length === 1 ? lookupConditions[0] : { OR: lookupConditions },
  });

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

    profile = await prisma.profile.create({
      data: {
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
        emailVerifiedAt: input.hasVerifiedEmail ? new Date() : null,
      },
    });
  } else {
    const updateData: Record<string, unknown> = {};

    // Preserve user custom/uploaded avatarUrl; only populate if currently empty
    if (!profile.avatarUrl && input.avatarUrl) {
      updateData.avatarUrl = input.avatarUrl;
    }

    // Neutralize dormant pre-registered unverified password squats on verified OAuth login (P0-01)
    const isDormantManualSquat =
      !profile.id.startsWith("usr_gg_") &&
      !profile.id.startsWith("usr_fb_") &&
      Boolean(profile.passwordHash) &&
      profile.totalXp === 0 &&
      profile.minutesStudied === 0;

    if (input.hasVerifiedEmail && isDormantManualSquat) {
      updateData.passwordHash = null;
      updateData.passwordResetToken = null;
      updateData.passwordResetExpires = null;
    }

    if (input.hasVerifiedEmail && !(profile as { emailVerifiedAt?: Date | null }).emailVerifiedAt) {
      updateData.emailVerifiedAt = new Date();
      updateData.emailVerificationToken = null;
      updateData.emailVerificationExpires = null;
    }

    if (Object.keys(updateData).length > 0) {
      profile = await prisma.profile.update({
        where: { id: profile.id },
        data: updateData,
      });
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
