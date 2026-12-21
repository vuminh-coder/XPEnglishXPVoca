import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { hashPassword } from "@/infrastructure/auth/password";
import {
  generateUniqueUsername,
  issueAuthSessionToken,
  serializeProfileToAuthUser,
  setAuthSessionCookie,
} from "@/infrastructure/auth/sessionHelpers";
import {
  EMAIL_VERIFICATION_TTL_HOURS,
  buildEmailVerificationUrl,
  createEmailVerificationTokenPair,
} from "@/infrastructure/auth/emailVerification";
import { sendEmailVerificationEmail } from "@/infrastructure/email/authMailer";
import { maskEmailForAudit } from "@/infrastructure/security/auditLog";
import {
  getTrustedClientIp,
  isValidEmail,
  sanitizeDisplayName,
  validatePasswordPolicy,
} from "@/infrastructure/security/validation";
import { isRateLimited } from "@/infrastructure/security/rateLimit";

export async function POST(req: NextRequest) {
  try {
    // Anti-spam: 5 registrations per hour per IP
    const clientIp = getTrustedClientIp(req);
    if (isRateLimited(`auth_register_${clientIp}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: "Quá nhiều lần đăng ký. Vui lòng thử lại sau." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { fullName, email, password, confirmOver16 } = body;

    if (!fullName || !email || !password) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập đầy đủ Họ tên, Email và Mật khẩu." },
        { status: 400 }
      );
    }

    if (confirmOver16 !== true) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Vui lòng xác nhận bạn từ 16 tuổi trở lên (hoặc có sự đồng ý của phụ huynh) để tạo tài khoản.",
        },
        { status: 400 }
      );
    }

    const trimmedEmail = String(email).trim().toLowerCase();
    const cleanFullName = sanitizeDisplayName(String(fullName));

    if (!cleanFullName) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập họ và tên hợp lệ." },
        { status: 400 }
      );
    }

    if (!isValidEmail(trimmedEmail)) {
      return NextResponse.json(
        { success: false, error: "Địa chỉ Email không đúng định dạng." },
        { status: 400 }
      );
    }

    const passwordCheck = validatePasswordPolicy(password);
    if (!passwordCheck.valid) {
      return NextResponse.json(
        { success: false, error: passwordCheck.error },
        { status: 400 }
      );
    }

    // Check existing email in DB using indexed unique lookup
    const existingProfile = await prisma.profile.findUnique({
      where: { email: trimmedEmail },
      select: { id: true },
    });

    if (existingProfile) {
      return NextResponse.json(
        { success: false, error: "Địa chỉ email này đã được sử dụng. Vui lòng đăng nhập." },
        { status: 400 }
      );
    }

    const candidateUsername = await generateUniqueUsername(
      trimmedEmail.split("@")[0],
      "user"
    );

    const userId = `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
    const hashedPassword = hashPassword(String(password));
    const verificationPair = createEmailVerificationTokenPair();

    // Create new Profile in Database with selective projection (no passwordHash leak)
    const newProfile = await prisma.profile.create({
      data: {
        id: userId,
        email: trimmedEmail,
        passwordHash: hashedPassword,
        fullName: cleanFullName,
        username: candidateUsername,
        role: "USER",
        avatarEmoji: null,
        level: 1,
        totalXp: 0,
        currentStreak: 1,
        longestStreak: 1,
        minutesStudied: 0,
        title: "Newbie",
        coins: 100,
        streakFreezes: 0,
        ageConfirmedAt: new Date(),
        emailVerifiedAt: null,
        emailVerificationToken: verificationPair.tokenHash,
        emailVerificationExpires: verificationPair.expiresAt,
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        role: true,
        level: true,
        totalXp: true,
        currentStreak: true,
        longestStreak: true,
        minutesStudied: true,
        avatarEmoji: true,
        avatarUrl: true,
        title: true,
        coins: true,
        streakFreezes: true,
        isPremium: true,
        premiumTier: true,
        premiumStartedAt: true,
        premiumExpiresAt: true,
        doubleXpUntil: true,
        activeAvatarFrame: true,
        activeChatBubble: true,
        ageConfirmedAt: true,
        emailVerifiedAt: true,
      },
    });

    const verifyUrl = buildEmailVerificationUrl(req, verificationPair.rawToken);
    try {
      const delivery = await sendEmailVerificationEmail({
        to: trimmedEmail,
        displayName: cleanFullName,
        verifyUrl,
        expiresHours: EMAIL_VERIFICATION_TTL_HOURS,
      });
      if (!delivery.delivered) {
        console.warn("[Register Verify Mail Warning]", {
          email: maskEmailForAudit(trimmedEmail),
          reason: delivery.reason || delivery.provider,
        });
      }
    } catch (mailError) {
      console.warn("[Register Verify Mail Warning]", {
        email: maskEmailForAudit(trimmedEmail),
        error: mailError instanceof Error ? mailError.message : String(mailError),
      });
    }

    const token = issueAuthSessionToken(
      {
        id: newProfile.id,
        email: newProfile.email,
        username: newProfile.username,
        role: "USER",
        passwordHash: hashedPassword,
      },
      true
    );

    const userPayload = serializeProfileToAuthUser(
      { ...newProfile, passwordHash: hashedPassword },
      {
        defaultBio: "Học viên mới của XP English | XP Voca! 🚀",
      }
    );

    const response = NextResponse.json({
      success: true,
      user: userPayload,
      message: "Tạo tài khoản thành công!",
    });

    setAuthSessionCookie(response, token, true, req);
    return response;
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Địa chỉ email này đã được sử dụng. Vui lòng đăng nhập." },
        { status: 409 }
      );
    }
    console.error("Register API Error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ success: false, error: DB_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    return NextResponse.json(
      { success: false, error: "Đã xảy ra lỗi hệ thống khi tạo tài khoản." },
      { status: 500 }
    );
  }
}
