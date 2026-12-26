import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  isMissingDot3ProfileColumnError,
} from "@/infrastructure/database/dbErrors";
import { isAuthMailerReadyForRuntime } from "@/infrastructure/config/contactConfig";
import { sendEmailVerificationEmail } from "@/infrastructure/email/authMailer";
import { recordAuthMailFailure } from "@/infrastructure/email/authMailMetrics";
import {
  EMAIL_VERIFICATION_TTL_HOURS,
  buildEmailVerificationUrl,
  createEmailVerificationSchemaPendingResponse,
  createEmailVerificationTokenPair,
  isSyntheticOAuthEmail,
} from "@/infrastructure/auth/emailVerification";
import { verifySameOriginCsrf } from "@/features/payments/server/security";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { maskEmailForAudit, recordSecurityAuditEvent } from "@/infrastructure/security/auditLog";
import { getTrustedClientIp, isValidEmail } from "@/infrastructure/security/validation";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOriginCsrf(req)) {
      return NextResponse.json(
        { success: false, error: "Yêu cầu không hợp lệ về nguồn gốc (CSRF)." },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để gửi lại email xác minh." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (!isAuthMailerReadyForRuntime()) {
      return NextResponse.json(
        {
          success: false,
          error: "Hệ thống gửi email xác minh hiện chưa được cấu hình. Vui lòng thử lại sau.",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        emailVerifiedAt: true,
      },
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy tài khoản." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (profile.emailVerifiedAt) {
      const verifiedIso =
        profile.emailVerifiedAt instanceof Date
          ? profile.emailVerifiedAt.toISOString()
          : String(profile.emailVerifiedAt);
      return NextResponse.json(
        {
          success: true,
          alreadyVerified: true,
          emailVerifiedAt: verifiedIso,
          message: "Email tài khoản của bạn đã được xác minh trước đó.",
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    const cleanEmail = String(profile.email || "").trim().toLowerCase();
    if (isSyntheticOAuthEmail(cleanEmail) || !isValidEmail(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Tài khoản đăng nhập mạng xã hội chưa có email thực để xác minh. Vui lòng cập nhật email trong Cài đặt.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const clientIp = getTrustedClientIp(req);
    const inCooldown = await isDistributedRateLimited(`auth_resend_verify_cd:${userId}`, 1, 60_000);
    const exceededHourly = await isDistributedRateLimited(
      `auth_resend_verify_hr:${userId}:${clientIp}`,
      5,
      60 * 60 * 1000
    );

    if (inCooldown || exceededHourly) {
      return NextResponse.json(
        {
          success: false,
          error: "Vui lòng đợi ít nhất 60 giây trước khi gửi lại email xác minh.",
        },
        { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": "60" } }
      );
    }

    const pair = createEmailVerificationTokenPair();
    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        emailVerificationToken: pair.tokenHash,
        emailVerificationExpires: pair.expiresAt,
      },
      select: { id: true },
    });

    const verifyUrl = buildEmailVerificationUrl(req, pair.rawToken);
    const delivery = await sendEmailVerificationEmail({
      to: cleanEmail,
      displayName: profile.fullName,
      verifyUrl,
      expiresHours: EMAIL_VERIFICATION_TTL_HOURS,
    });

    if (!delivery.delivered) {
      recordAuthMailFailure({
        email: cleanEmail,
        provider: delivery.provider,
        statusCode: delivery.statusCode,
        reason: delivery.reason || delivery.provider,
      });

      return NextResponse.json(
        {
          success: false,
          error: "Không thể gửi email xác minh lúc này. Vui lòng thử lại sau ít phút.",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    await recordSecurityAuditEvent({
      actorId: profile.id,
      actorRole: profile.role || "USER",
      action: "AUTH_VERIFICATION_EMAIL_SENT",
      targetType: "Profile",
      targetId: profile.id,
      reason: "Verification email dispatched to user",
      ip: clientIp,
      metadata: {
        maskedEmail: maskEmailForAudit(cleanEmail),
      },
    });

    const isDevPreviewOnly = delivery.provider === "dev-log";

    return NextResponse.json(
      {
        success: true,
        deliveryMode: delivery.provider,
        message: isDevPreviewOnly
          ? "Chế độ dev chưa cấu hình RESEND_API_KEY — chưa gửi email thật tới hộp thư (hãy xem VerifyURL trong log terminal Next.js hoặc thêm RESEND_API_KEY & RESEND_FROM_EMAIL)."
          : "Đã gửi email xác minh mới. Vui lòng kiểm tra hộp thư đến hoặc thư rác.",
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Resend Verification Email API Error:", error);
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
      { success: false, error: "Đã xảy ra lỗi khi gửi lại email xác minh." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
