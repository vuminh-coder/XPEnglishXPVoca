import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  isMissingDot3ProfileColumnError,
} from "@/infrastructure/database/dbErrors";
import {
  createEmailVerificationSchemaPendingResponse,
  hashEmailVerificationToken,
} from "@/infrastructure/auth/emailVerification";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { hashValueForAudit, recordSecurityAuditEvent } from "@/infrastructure/security/auditLog";
import { getTrustedClientIp } from "@/infrastructure/security/validation";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(req: NextRequest) {
  try {
    const clientIp = getTrustedClientIp(req);
    if (await isDistributedRateLimited(`auth_verify_email:${clientIp}`, 15, 15 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: "Quá nhiều lần thử xác minh email. Vui lòng thử lại sau." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await req.json().catch(() => null);
    const rawToken = typeof body?.token === "string" ? body.token.trim() : "";

    if (!rawToken) {
      return NextResponse.json(
        { success: false, error: "Thiếu mã xác minh email." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const tokenHash = hashEmailVerificationToken(rawToken);
    const now = new Date();

    const profile = await prisma.profile.findFirst({
      where: {
        emailVerificationToken: tokenHash,
        emailVerificationExpires: {
          gt: now,
        },
      },
      select: {
        id: true,
        role: true,
        emailVerifiedAt: true,
      },
    });

    if (!profile) {
      await recordSecurityAuditEvent({
        actorId: "anonymous",
        actorRole: "USER",
        action: "AUTH_EMAIL_VERIFY_FAILED",
        targetType: "Profile",
        targetId: "unknown",
        reason: "Invalid or expired email verification token",
        ip: clientIp,
        throttleKey: `verify_email_fail:${hashValueForAudit(clientIp)}`,
        throttleWindowMs: 60_000,
      });

      return NextResponse.json(
        {
          success: false,
          error: "Liên kết hoặc mã xác minh email không hợp lệ hoặc đã hết hạn.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const verifiedAt = profile.emailVerifiedAt
      ? profile.emailVerifiedAt instanceof Date
        ? profile.emailVerifiedAt
        : new Date(profile.emailVerifiedAt)
      : now;

    // Single-use atomic burn against tokenHash so concurrent/replayed requests fail cleanly
    const updateResult = await prisma.profile.updateMany({
      where: {
        id: profile.id,
        emailVerificationToken: tokenHash,
      },
      data: {
        emailVerifiedAt: verifiedAt,
        emailVerificationToken: null,
        emailVerificationExpires: null,
      },
    });

    if (!updateResult || updateResult.count === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Mã xác minh email đã được sử dụng hoặc không còn hiệu lực.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await recordSecurityAuditEvent({
      actorId: profile.id,
      actorRole: profile.role || "USER",
      action: "AUTH_EMAIL_VERIFIED",
      targetType: "Profile",
      targetId: profile.id,
      reason: "User verified email address via verification token",
      ip: clientIp,
    });

    return NextResponse.json(
      {
        success: true,
        emailVerifiedAt: verifiedAt.toISOString(),
        message: "Xác minh email thành công! Bạn có thể sử dụng đầy đủ các tính năng tài khoản và thanh toán.",
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Verify Email API Error:", error);
    if (isMissingDot3ProfileColumnError(error)) {
      return createEmailVerificationSchemaPendingResponse();
    }
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: false, error: "Không thể xác minh email lúc này. Vui lòng thử lại sau." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
