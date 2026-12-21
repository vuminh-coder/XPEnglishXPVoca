import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  withDot3ProfileSchemaFallback,
} from "@/infrastructure/database/dbErrors";
import { comparePassword, hashPassword, needsPasswordRehash } from "@/infrastructure/auth/password";
import {
  issueAuthSessionToken,
  serializeProfileToAuthUser,
  setAuthSessionCookie,
} from "@/infrastructure/auth/sessionHelpers";
import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";
import {
  hashValueForAudit,
  maskEmailForAudit,
  recordSecurityAuditEvent,
} from "@/infrastructure/security/auditLog";
import { getTrustedClientIp, MAX_PASSWORD_LENGTH } from "@/infrastructure/security/validation";

const LOGIN_FAIL_LIMIT = 5;
const LOGIN_FAIL_WINDOW_MS = 15 * 60 * 1000;

const LOGIN_BASE_PROFILE_SELECT = {
  id: true,
  username: true,
  fullName: true,
  email: true,
  passwordHash: true,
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
} as const;

const LOGIN_FULL_PROFILE_SELECT = {
  ...LOGIN_BASE_PROFILE_SELECT,
  ageConfirmedAt: true,
  emailVerifiedAt: true,
} as const;

async function logLoginFailureAudit(params: {
  clientIp: string;
  identifier: string;
  action: "AUTH_LOGIN_FAILED" | "AUTH_LOGIN_RATE_LIMITED";
  reason: string;
  actorId?: string;
}): Promise<void> {
  const identHash = hashValueForAudit(params.identifier);
  const ipHash = hashValueForAudit(params.clientIp);
  await recordSecurityAuditEvent({
    actorId: params.actorId || `anon:${identHash}`,
    actorRole: "USER",
    action: params.action,
    targetType: "AuthLogin",
    targetId: identHash,
    reason: params.reason,
    ip: params.clientIp,
    metadata: {
      maskedIdentifier: maskEmailForAudit(params.identifier),
    },
    throttleKey: `login_fail:${ipHash}:${identHash}`,
    throttleWindowMs: 60_000,
  });
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = getTrustedClientIp(req);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Dữ liệu đăng nhập không hợp lệ." },
        { status: 400 }
      );
    }
    const { emailOrUsername, password, rememberMe } = body as Record<string, unknown>;

    if (!emailOrUsername || typeof password !== "string" || password.length === 0) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập đầy đủ Email/Tên đăng nhập và Mật khẩu." },
        { status: 400 }
      );
    }

    if (password.length > MAX_PASSWORD_LENGTH) {
      await logLoginFailureAudit({
        clientIp,
        identifier: String(emailOrUsername),
        action: "AUTH_LOGIN_FAILED",
        reason: "Password exceeded maximum policy length",
      });
      return NextResponse.json(
        { success: false, error: "Tài khoản hoặc mật khẩu không chính xác." },
        { status: 401 }
      );
    }

    const rawTrimmed = String(emailOrUsername).trim();
    const trimmedInput = rawTrimmed.toLowerCase();
    const failKey = `auth_login_fail_${clientIp}_${trimmedInput.slice(0, 64) || "anon"}`;

    // Peek failure lockout BEFORE running expensive password hashing
    const preCheck = memoryRateLimiter.peek(failKey, LOGIN_FAIL_LIMIT);
    if (!preCheck.allowed) {
      await logLoginFailureAudit({
        clientIp,
        identifier: trimmedInput,
        action: "AUTH_LOGIN_RATE_LIMITED",
        reason: "Login pre-check rate limit exceeded",
      });
      return NextResponse.json(
        {
          success: false,
          error: `Bạn đã nhập sai quá ${LOGIN_FAIL_LIMIT} lần. Vui lòng thử lại sau ${Math.ceil(preCheck.resetSeconds / 60)} phút.`,
        },
        { status: 429 }
      );
    }

    // Prioritize exact email lookup when `@` is present; otherwise match username or exact ID
    const whereClause = trimmedInput.includes("@")
      ? { email: trimmedInput }
      : {
          OR: [
            { username: trimmedInput },
            ...(rawTrimmed !== trimmedInput ? [{ username: rawTrimmed }] : []),
            { id: rawTrimmed },
          ],
        };

    const { result: profile } = await withDot3ProfileSchemaFallback(
      "POST /api/auth/login",
      () =>
        prisma.profile.findFirst({
          where: whereClause,
          select: LOGIN_FULL_PROFILE_SELECT,
        }),
      () =>
        prisma.profile.findFirst({
          where: whereClause,
          select: LOGIN_BASE_PROFILE_SELECT,
        })
    );

    if (!profile) {
      memoryRateLimiter.check(failKey, LOGIN_FAIL_LIMIT, LOGIN_FAIL_WINDOW_MS);
      await logLoginFailureAudit({
        clientIp,
        identifier: trimmedInput,
        action: "AUTH_LOGIN_FAILED",
        reason: "Profile not found",
      });
      return NextResponse.json(
        { success: false, error: "Tài khoản hoặc mật khẩu không chính xác." },
        { status: 401 }
      );
    }

    // Strictly enforce password verification - NEVER bypass if passwordHash is missing
    if (!profile.passwordHash || !profile.passwordHash.trim()) {
      memoryRateLimiter.check(failKey, LOGIN_FAIL_LIMIT, LOGIN_FAIL_WINDOW_MS);
      await logLoginFailureAudit({
        clientIp,
        identifier: trimmedInput,
        action: "AUTH_LOGIN_FAILED",
        reason: "Password authentication not configured for account",
        actorId: profile.id,
      });
      return NextResponse.json(
        {
          success: false,
          error:
            "Tài khoản chưa thiết lập mật khẩu. Vui lòng đặt lại mật khẩu hoặc đăng nhập qua mạng xã hội.",
        },
        { status: 401 }
      );
    }

    const isPasswordValid = comparePassword(String(password), profile.passwordHash);
    if (!isPasswordValid) {
      const failStatus = memoryRateLimiter.check(failKey, LOGIN_FAIL_LIMIT, LOGIN_FAIL_WINDOW_MS);
      if (!failStatus.allowed) {
        await logLoginFailureAudit({
          clientIp,
          identifier: trimmedInput,
          action: "AUTH_LOGIN_RATE_LIMITED",
          reason: "Login failure lockout triggered",
          actorId: profile.id,
        });
        return NextResponse.json(
          {
            success: false,
            error: `Bạn đã nhập sai quá ${LOGIN_FAIL_LIMIT} lần. Vui lòng thử lại sau ${Math.ceil(failStatus.resetSeconds / 60)} phút.`,
          },
          { status: 429 }
        );
      }
      await logLoginFailureAudit({
        clientIp,
        identifier: trimmedInput,
        action: "AUTH_LOGIN_FAILED",
        reason: "Invalid password",
        actorId: profile.id,
      });
      return NextResponse.json(
        { success: false, error: "Tài khoản hoặc mật khẩu không chính xác." },
        { status: 401 }
      );
    }

    // Reset failure counter cleanly after verified authentication
    memoryRateLimiter.reset(failKey);

    // Lazy password hash upgrade to PBKDF2 v2 (100k iterations): await DB persistence before signing JWT
    let activePasswordHash = profile.passwordHash;
    if (needsPasswordRehash(profile.passwordHash)) {
      const upgradedHash = hashPassword(String(password));
      try {
        await prisma.profile.update({
          where: { id: profile.id },
          data: { passwordHash: upgradedHash },
          select: { id: true },
        });
        activePasswordHash = upgradedHash;
      } catch (rehashError) {
        console.warn(
          "[Login Rehash Warning] Không thể lưu passwordHash nâng cấp, giữ nguyên hash cũ để đồng bộ pwdSig:",
          {
            userId: profile.id,
            error: rehashError instanceof Error ? rehashError.message : String(rehashError),
          }
        );
        activePasswordHash = profile.passwordHash;
      }
    }

    const shouldRemember = rememberMe !== false;
    const token = issueAuthSessionToken(
      {
        id: profile.id,
        email: profile.email,
        username: profile.username,
        role: profile.role,
        passwordHash: activePasswordHash,
      },
      shouldRemember
    );

    const userPayload = serializeProfileToAuthUser(profile);

    const response = NextResponse.json({
      success: true,
      user: userPayload,
      message: "Đăng nhập thành công!",
    });

    setAuthSessionCookie(response, token, shouldRemember, req);
    return response;
  } catch (error: any) {
    console.error("Login API Error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json({ success: false, error: DB_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    return NextResponse.json(
      { success: false, error: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau." },
      { status: 500 }
    );
  }
}
