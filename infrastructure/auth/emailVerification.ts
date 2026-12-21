import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { isMissingDot3ProfileColumnError } from "@/infrastructure/database/dbErrors";
import { resolveRequestOrigin } from "@/infrastructure/auth/sessionHelpers";
import { isSyntheticOAuthEmail } from "@/infrastructure/auth/emailVerificationClient";

export { isSyntheticOAuthEmail };

export const EMAIL_VERIFICATION_TTL_HOURS = 24;
export const EMAIL_VERIFICATION_TTL_MS = EMAIL_VERIFICATION_TTL_HOURS * 60 * 60 * 1000;
export const EMAIL_VERIFICATION_SCHEMA_PENDING_CODE = "EMAIL_VERIFICATION_SCHEMA_PENDING";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
let warnedEmailSchemaPending = false;

export function createEmailVerificationSchemaPendingResponse(): NextResponse {
  if (!warnedEmailSchemaPending) {
    warnedEmailSchemaPending = true;
    console.warn(
      "[EmailVerification] Thiếu cột Đợt 3A (email_verified_at / email_verification_*) trên bảng profiles — vui lòng chạy prisma/migrations/20261221000000_dot3_privacy_age_email_verify/migration.sql trên DB."
    );
  }
  return NextResponse.json(
    {
      success: false,
      code: EMAIL_VERIFICATION_SCHEMA_PENDING_CODE,
      error:
        "Tính năng xác minh email đang chờ hoàn tất cập nhật cơ sở dữ liệu. Vui lòng thử lại sau.",
    },
    { status: 503, headers: NO_STORE_HEADERS }
  );
}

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
 * Bắt buộc người dùng xác minh địa chỉ email hiện tại trước các thao tác nhạy cảm
 * (ví dụ: thay đổi địa chỉ email đăng nhập).
 */
export async function requireVerifiedEmailForSensitiveAction(
  userId: string,
  actionDescription = "thực hiện thao tác này"
): Promise<{ verified: true } | { verified: false; response: NextResponse }> {
  try {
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
          error: `Vui lòng xác minh địa chỉ email hiện tại trước khi ${actionDescription}.`,
        },
        { status: 403, headers: NO_STORE_HEADERS }
      ),
    };
  } catch (error) {
    if (isMissingDot3ProfileColumnError(error)) {
      return {
        verified: false,
        response: createEmailVerificationSchemaPendingResponse(),
      };
    }
    throw error;
  }
}
