import { NextRequest, NextResponse } from "next/server";
import { clearAuthSessionCookies } from "@/infrastructure/auth/sessionHelpers";

export async function POST(req: NextRequest) {
  const response = NextResponse.json({
    success: true,
    message: "Đã đăng xuất thành công.",
  });

  // Clear HTTP-only session cookie (respecting HTTP vs HTTPS request protocol)
  clearAuthSessionCookies(response, req);

  // Clear legacy local user marker if any exists
  response.cookies.set("local-user-id", "", { path: "/", maxAge: 0 });

  return response;
}
