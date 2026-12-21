import { NextRequest, NextResponse } from "next/server";
import { resolveSessionPayload } from "@/infrastructure/auth/auth";
import { recordUserJwtRevocation } from "@/infrastructure/auth/jwtRevocation";
import {
  clearAuthSessionCookies,
  isSecureCookieRequest,
} from "@/infrastructure/auth/sessionHelpers";
import { DB_UNAVAILABLE_MESSAGE } from "@/infrastructure/database/dbErrors";

function applyLogoutCookieClear(response: NextResponse, req: NextRequest): NextResponse {
  // Clear HTTP-only session cookie (respecting HTTP vs HTTPS request protocol)
  clearAuthSessionCookies(response, req);

  // Clear legacy local user marker with full security cookie flags
  response.cookies.set("local-user-id", "", {
    httpOnly: true,
    secure: isSecureCookieRequest(req),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}

export async function POST(req: NextRequest) {
  const payload = await resolveSessionPayload(req);
  if (payload?.userId) {
    try {
      await recordUserJwtRevocation(payload.userId);
    } catch (error) {
      console.error("[Auth Logout Revocation Error]:", error);
      return applyLogoutCookieClear(
        NextResponse.json(
          { success: false, error: DB_UNAVAILABLE_MESSAGE },
          { status: 503 }
        ),
        req
      );
    }
  }

  return applyLogoutCookieClear(
    NextResponse.json({
      success: true,
      message: "Đã đăng xuất thành công.",
    }),
    req
  );
}
