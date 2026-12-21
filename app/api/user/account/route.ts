import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import {
  clearAuthSessionCookies,
  isSecureCookieRequest,
} from "@/infrastructure/auth/sessionHelpers";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { verifySameOriginCsrf } from "@/features/payments/server/security";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getTrustedClientIp } from "@/infrastructure/security/validation";
import { executeAccountDeletion } from "@/features/account/services/deleteUserAccount";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function DELETE(req: NextRequest) {
  try {
    if (!verifySameOriginCsrf(req)) {
      return NextResponse.json(
        { success: false, code: "CSRF_FORBIDDEN", error: "Yêu cầu không hợp lệ về nguồn gốc (CSRF)." },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const clientIp = getTrustedClientIp(req);
    if (await isDistributedRateLimited(`account_delete_ip:${clientIp}`, 12, 15 * 60 * 1000)) {
      return NextResponse.json(
        { success: false, error: "Quá nhiều yêu cầu xóa tài khoản. Vui lòng thử lại sau." },
        { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": "900" } }
      );
    }

    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để thực hiện thao tác này." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const body = await req.json().catch(() => ({}));
    const result = await executeAccountDeletion({
      userId,
      currentPassword: body?.currentPassword,
      confirmPhrase: body?.confirmPhrase,
      confirmPremiumLoss: body?.confirmPremiumLoss,
      clientIp,
    });

    if (result.status !== 200) {
      return NextResponse.json(
        {
          success: false,
          code: result.code,
          error: result.error,
          ...(result.hasActivePremium ? { hasActivePremium: true } : {}),
          ...(result.premiumTier !== undefined ? { premiumTier: result.premiumTier } : {}),
          ...(result.premiumExpiresAt !== undefined
            ? { premiumExpiresAt: result.premiumExpiresAt }
            : {}),
        },
        {
          status: result.status,
          headers: {
            ...NO_STORE_HEADERS,
            ...(result.retryAfterSeconds
              ? { "Retry-After": String(result.retryAfterSeconds) }
              : {}),
          },
        }
      );
    }

    const res = NextResponse.json(
      {
        success: true,
        deleted: true,
        summary: result.summary,
        message: "Tài khoản và dữ liệu cá nhân của bạn đã được xóa vĩnh viễn.",
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );

    clearAuthSessionCookies(res, req);
    res.cookies.set("local-user-id", "", {
      httpOnly: true,
      secure: isSecureCookieRequest(req),
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return res;
  } catch (error) {
    console.error("DELETE /api/user/account Error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: false, error: "Không thể xóa tài khoản lúc này. Vui lòng thử lại sau." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
