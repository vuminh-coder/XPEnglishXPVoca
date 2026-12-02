import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { verifyAuthToken } from "@/infrastructure/auth/jwt";
import {
  clearAuthSessionCookies,
  issueAuthSessionToken,
  resolvePasswordSignature,
  SESSION_COOKIE_NAME,
  setAuthSessionCookie,
} from "@/infrastructure/auth/sessionHelpers";

export async function POST(req: NextRequest) {
  try {
    const rawToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) {
      return NextResponse.json(
        { success: false, error: "Phiên đăng nhập không tồn tại." },
        { status: 401 }
      );
    }

    const payload = verifyAuthToken(rawToken);
    if (!payload?.userId) {
      const res = NextResponse.json(
        { success: false, error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn." },
        { status: 401 }
      );
      clearAuthSessionCookies(res, req);
      return res;
    }

    const profile = await prisma.profile.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        passwordHash: true,
      },
    });

    if (
      !profile ||
      (payload.pwdSig && payload.pwdSig !== resolvePasswordSignature(profile.passwordHash))
    ) {
      const res = NextResponse.json(
        { success: false, error: "Phiên đăng nhập đã bị thu hồi." },
        { status: 401 }
      );
      clearAuthSessionCookies(res, req);
      return res;
    }

    const tokenSpanSeconds =
      payload.exp && payload.iat ? payload.exp - payload.iat : 60 * 60 * 24 * 30;
    const isPersistent = tokenSpanSeconds > 60 * 60 * 24 * 2;
    const refreshedToken = issueAuthSessionToken(profile, isPersistent);

    const response = NextResponse.json({ success: true });
    setAuthSessionCookie(response, refreshedToken, isPersistent, req);
    return response;
  } catch (error) {
    console.error("Auth Refresh Error:", error);
    return NextResponse.json(
      { success: false, error: "Không thể làm mới phiên đăng nhập." },
      { status: 500 }
    );
  }
}
