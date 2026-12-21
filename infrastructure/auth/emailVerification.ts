import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { resolveRequestOrigin } from "@/infrastructure/auth/sessionHelpers";
import { isSyntheticOAuthEmail } from "@/infrastructure/auth/emailVerificationClient";

export { isSyntheticOAuthEmail };

export const EMAIL_VERIFICATION_TTL_HOURS = 24;
export const EMAIL_VERIFICATION_TTL_MS = EMAIL_VERIFICATION_TTL_HOURS * 60 * 60 * 1000;

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export function hashEmailVerificationToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken.trim()).digest("hex");
}

export function createEmailVerificationTokenPair(now = Date.now()): {
  rawToken: string;
  tokenHash: string;
  expiresAt: Date;
} {
  const rawToken = crypto.randomBytes(32).toString("hex");
  return {
    rawToken,
    tokenHash: hashEmailVerificationToken(rawToken),
    expiresAt: new Date(now + EMAIL_VERIFICATION_TTL_MS),
  };
}

export function buildEmailVerificationUrl(req: Request, rawToken: string): string {
  const baseUrl = resolveRequestOrigin(req);
  return `${baseUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;
}

/**
 * Enforces email verification before high-impact account/payment operations
 * (payment order creation, email changes, account deletion).
 */
export async function requireVerifiedEmailForSensitiveAction(
  userId: string,
  actionDescription = "thực hiện thao tác này"
): Promise<{ verified: true } | { verified: false; response: NextResponse }> {
  const profile = await prisma.profile.findUnique({
    where: { id: userId },
    select: { id: true, emailVerifiedAt: true },
  });

  if (profile?.emailVerifiedAt) {
    return { verified: true };
  }

  return {
    verified: false,
    response: NextResponse.json(
      {
        success: false,
        code: "EMAIL_NOT_VERIFIED",
        error: `Vui lòng xác minh địa chỉ email trước khi ${actionDescription}.`,
      },
      { status: 403, headers: NO_STORE_HEADERS }
    ),
  };
}
