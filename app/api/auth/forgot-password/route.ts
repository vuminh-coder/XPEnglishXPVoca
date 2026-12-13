import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { getResendFromEmail } from "@/infrastructure/config/contactConfig";
import { sendPasswordResetEmail } from "@/infrastructure/email/authMailer";
import { recordAuthMailFailure } from "@/infrastructure/email/authMailMetrics";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { resolveRequestOrigin } from "@/infrastructure/auth/sessionHelpers";
import { getTrustedClientIp, isValidEmail } from "@/infrastructure/security/validation";

const UNIFORM_FORGOT_PASSWORD_MESSAGE =
  "Nếu email của bạn tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi.";

export async function POST(req: NextRequest) {
  try {
    // Fail explicitly in production if transactional email transport OR verified sender is missing
    if (
      process.env.NODE_ENV === "production" &&
      (!process.env.RESEND_API_KEY?.trim() || !getResendFromEmail())
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Hệ thống gửi email khôi phục mật khẩu hiện chưa được cấu hình. Vui lòng liên hệ quản trị viên.",
        },
        { status: 503 }
      );
    }

    // Anti-enumeration: 5 forgot-password requests per hour per IP (harmonized with Edge shield)
    const clientIp = getTrustedClientIp(req);
    if (isRateLimited(`auth_forgot_${clientIp}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: "Quá nhiều yêu cầu. Vui lòng thử lại sau." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập địa chỉ email." },
        { status: 400 }
      );
    }

    const trimmedEmail = String(email).trim().toLowerCase();

    if (!isValidEmail(trimmedEmail)) {
      return NextResponse.json(
        { success: false, error: "Địa chỉ email không hợp lệ." },
        { status: 400 }
      );
    }

    // Check if user exists using indexed unique email lookup
    const profile = await prisma.profile.findUnique({
      where: { email: trimmedEmail },
      select: { id: true, fullName: true },
    });

    if (profile) {
      // Generate reset token, store only its SHA-256 hash in DB, and set 1-hour expiry
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetTokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.profile.update({
        where: { id: profile.id },
        data: {
          passwordResetToken: resetTokenHash,
          passwordResetExpires: expiresAt,
        },
        select: { id: true },
      });

      const baseUrl = resolveRequestOrigin(req);
      const resetUrl = `${baseUrl}/forgot-password?token=${encodeURIComponent(resetToken)}`;

      const delivery = await sendPasswordResetEmail({
        to: trimmedEmail,
        displayName: profile.fullName,
        resetUrl,
        expiresMinutes: 60,
      });

      if (!delivery.delivered) {
        recordAuthMailFailure({
          email: trimmedEmail,
          provider: delivery.provider,
          statusCode: delivery.statusCode,
          reason: delivery.reason,
        });
      }
    }

    // Always return identical HTTP status & payload shape so attackers cannot enumerate emails
    return NextResponse.json({
      success: true,
      message: UNIFORM_FORGOT_PASSWORD_MESSAGE,
    });
  } catch (error: any) {
    console.error("Forgot Password API Error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ success: false, error: DB_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    return NextResponse.json(
      { success: false, error: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}
