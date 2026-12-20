import { NextRequest, NextResponse } from "next/server";
import {
  clearAuthSessionCookies,
  isSecureCookieRequest,
} from "@/infrastructure/auth/sessionHelpers";

export async function POST(req: NextRequest) {
  const response = NextResponse.json({
    success: true,
    message: "Đã đăng xuất thành công.",
  });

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
