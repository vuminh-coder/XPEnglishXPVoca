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
import { resolveRequestOrigin } from "@/infrastructure/auth/sessionHelpers";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const requestedRedirect = req.nextUrl.searchParams.get("redirect");
  const baseUrl = resolveRequestOrigin(req);

  // Mock authentication must be explicitly enabled and is never available in production.
  if (!clientId || clientId.trim() === "") {
    if (process.env.NODE_ENV === "production" || process.env.ENABLE_MOCK_OAUTH !== "true") {
      return NextResponse.redirect(new URL("/login?error=google_config_missing", baseUrl));
    }

    try {
      const mockEmail = `user.google.${Math.floor(Math.random() * 1000)}@gmail.com`;
      const mockName = `Google learner ${Math.floor(Math.random() * 899 + 100)}`;

      const { profile, isNewUser } = await resolveOrCreateOAuthProfile({
        provider: "google",
        email: mockEmail,
        hasVerifiedEmail: true,
        displayName: mockName,
        defaultTitle: "Google learner",
      });

      return buildOAuthSuccessResponse({
        req,
        provider: "google",
        profile,
        isNewUser,
        useCookieRedirect: false,
      });
    } catch (error) {
      console.error("Mock Google OAuth error:", error);
      return NextResponse.redirect(new URL("/login?error=google_dev_failed", baseUrl));
    }
  }

  const redirectUri = `${baseUrl}/api/auth/google/callback`;
  const state = createOAuthState();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
    state,
  });

  const response = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );
  setOAuthStateCookie(response, "google", state, req);
  setOAuthRedirectCookie(response, "google", requestedRedirect, req);
  return response;
}
