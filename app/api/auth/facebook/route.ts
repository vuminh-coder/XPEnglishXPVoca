import { NextRequest, NextResponse } from "next/server";
import {
  buildOAuthSuccessResponse,
  resolveOrCreateOAuthProfile,
} from "@/infrastructure/auth/oauthProfileHelper";
import {
  createOAuthState,
  setOAuthRedirectCookie,
  setOAuthStateCookie,
} from "@/infrastructure/auth/oauthState";

export async function GET(req: NextRequest) {
  const appId = process.env.FACEBOOK_APP_ID;
  const requestedRedirect = req.nextUrl.searchParams.get("redirect");

  if (!appId || appId.trim() === "") {
    if (process.env.NODE_ENV === "production" || process.env.ENABLE_MOCK_OAUTH !== "true") {
      return NextResponse.redirect(new URL("/login?error=facebook_config_missing", req.url));
    }

    try {
      const mockEmail = `user.fb.${Math.floor(Math.random() * 1000)}@facebook.com`;
      const { profile, isNewUser } = await resolveOrCreateOAuthProfile({
        provider: "facebook",
        email: mockEmail,
        hasVerifiedEmail: true,
        displayName: "Facebook learner",
        avatarEmoji: "🔥",
        defaultTitle: "Facebook learner",
      });

      return buildOAuthSuccessResponse({
        req,
        provider: "facebook",
        profile,
        isNewUser,
        useCookieRedirect: false,
      });
    } catch (error) {
      console.error("Mock Facebook OAuth error:", error);
      return NextResponse.redirect(new URL("/login?error=facebook_dev_failed", req.url));
    }
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
  const state = createOAuthState();
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: `${baseUrl}/api/auth/facebook/callback`,
    scope: "public_profile,email",
    response_type: "code",
    auth_type: "rerequest",
    state,
  });

  const response = NextResponse.redirect(
    `https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`
  );
  setOAuthStateCookie(response, "facebook", state);
  setOAuthRedirectCookie(response, "facebook", requestedRedirect);
  return response;
}
