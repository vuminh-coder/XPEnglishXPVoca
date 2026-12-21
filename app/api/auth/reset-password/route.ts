import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import {
  AuthServiceUnavailableError,
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
} from "@/infrastructure/database/dbErrors";
import { recordUserJwtRevocation } from "@/infrastructure/auth/jwtRevocation";
import { hashPassword } from "@/infrastructure/auth/password";
import { clearAuthSessionCookies } from "@/infrastructure/auth/sessionHelpers";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import {
  hashValueForAudit,
  recordSecurityAuditEvent,
} from "@/infrastructure/security/auditLog";
import { getTrustedClientIp, validatePasswordPolicy } from "@/infrastructure/security/validation";

export async function POST(req: NextRequest) {
  try {
    const clientIp = getTrustedClientIp(req);
    if (isRateLimited(`auth_reset_${clientIp}`, 10, 15 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: "Quá nhiều lần thử đặt lại mật khẩu. Vui lòng thử lại sau." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { token, newPassword } = body;

    if (!token || typeof token !== "string" || !token.trim() || !newPassword) {
      return NextResponse.json(
        { success: false, error: "Thiếu mã xác nhận hoặc mật khẩu mới." },
        { status: 400 }
      );
    }

    const passwordCheck = validatePasswordPolicy(newPassword);
    if (!passwordCheck.valid) {
      return NextResponse.json(
        { success: false, error: passwordCheck.error },
        { status: 400 }
      );
    }

    const tokenHash = crypto.createHash("sha256").update(token.trim()).digest("hex");

    // Strictly match hashed reset token only (no plaintext fallback) and verify active expiry
    const profile = await prisma.profile.findFirst({
      where: {
        passwordResetToken: tokenHash,
        passwordResetExpires: {
          gt: new Date(),
        },
      },
      select: { id: true },
    });

    if (!profile) {
      await recordSecurityAuditEvent({
        actorId: "anonymous",
        actorRole: "USER",
        action: "AUTH_PASSWORD_RESET_FAILED",
        targetType: "Profile",
        targetId: "unknown",
        reason: "Invalid or expired password reset token",
        ip: clientIp,
        throttleKey: `reset_fail:${hashValueForAudit(clientIp)}`,
        throttleWindowMs: 60_000,
      });
      return NextResponse.json(
        { success: false, error: "Mã khôi phục mật khẩu không hợp lệ hoặc đã hết hạn." },
        { status: 400 }
      );
    }

    // Hash new password and burn reset token atomically (updating passwordHash also rotates pwdSig)
    const hashedPassword = hashPassword(String(newPassword));

    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        passwordHash: hashedPassword,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
      select: { id: true },
    });

    await recordUserJwtRevocation(profile.id);

    await recordSecurityAuditEvent({
      actorId: profile.id,
      actorRole: "USER",
      action: "AUTH_PASSWORD_RESET_SUCCESS",
      targetType: "Profile",
      targetId: profile.id,
      reason: "Password updated via recovery flow",
      ip: clientIp,
    });

    const response = NextResponse.json({
      success: true,
      message: "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay bây giờ.",
    });

    clearAuthSessionCookies(response, req);
    return response;
  } catch (error: any) {
    console.error("Reset Password API Error:", error);
    if (error instanceof AuthServiceUnavailableError || isDatabaseUnavailableError(error)) {
      return NextResponse.json({ success: false, error: DB_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    return NextResponse.json(
      { success: false, error: "Đã xảy ra lỗi hệ thống khi cập nhật mật khẩu." },
      { status: 500 }
    );
  }
}
