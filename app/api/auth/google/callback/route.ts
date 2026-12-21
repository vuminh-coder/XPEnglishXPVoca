import { NextRequest, NextResponse } from "next/server";
import {
  buildOAuthSuccessResponse,
  resolveOrCreateOAuthProfile,
} from "@/infrastructure/auth/oauthProfileHelper";
import {
  clearOAuthStateCookie,
  consumeOAuthRedirectCookie,
  hasValidOAuthState,
} from "@/infrastructure/auth/oauthState";
import { resolveRequestOrigin } from "@/infrastructure/auth/sessionHelpers";
import { sanitizeSecretError } from "@/infrastructure/security/validation";

function redirectToLogin(req: NextRequest, error: string) {
  const response = NextResponse.redirect(
    new URL(`/login?error=${error}`, resolveRequestOrigin(req))
  );
  clearOAuthStateCookie(response, "google", req);
  consumeOAuthRedirectCookie(req, response, "google", "/dashboard");
  return response;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const providerError = req.nextUrl.searchParams.get("error");
  const state = req.nextUrl.searchParams.get("state");

  if (!hasValidOAuthState(req, "google", state)) {
    return redirectToLogin(req, "google_state_invalid");
  }
  if (providerError || !code) {
    return redirectToLogin(req, "google_denied");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return redirectToLogin(req, "google_config_missing");
  }

  try {
    const baseUrl = resolveRequestOrigin(req);
    const redirectUri = `${baseUrl}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error("Google token exchange failed", { status: tokenRes.status });
      return redirectToLogin(req, "google_token_failed");
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const googleUser = await profileRes.json();
    if (!profileRes.ok || !googleUser.email) {
      console.error("Google profile request failed", { status: profileRes.status });
      return redirectToLogin(req, "google_profile_failed");
    }

    if (googleUser.verified_email !== true) {
      return redirectToLogin(req, "google_email_unverified");
    }

    const email = String(googleUser.email).trim().toLowerCase();
    const { profile, isNewUser } = await resolveOrCreateOAuthProfile({
      provider: "google",
      providerUserId: googleUser.id ? String(googleUser.id) : null,
      email,
      hasVerifiedEmail: true,
      displayName: googleUser.name || googleUser.given_name || email.split("@")[0],
      avatarUrl: typeof googleUser.picture === "string" ? googleUser.picture : "",
    });

    return buildOAuthSuccessResponse({
      req,
      provider: "google",
      profile,
      isNewUser,
      useCookieRedirect: true,
    });
  } catch (error) {
    console.error("Google OAuth callback error:", sanitizeSecretError(error));
    return redirectToLogin(req, "google_server_error");
  }
}
