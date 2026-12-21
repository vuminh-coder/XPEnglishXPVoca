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
  clearOAuthStateCookie(response, "facebook", req);
  consumeOAuthRedirectCookie(req, response, "facebook", "/dashboard");
  return response;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const providerError = req.nextUrl.searchParams.get("error");
  const state = req.nextUrl.searchParams.get("state");

  if (!hasValidOAuthState(req, "facebook", state)) {
    return redirectToLogin(req, "facebook_state_invalid");
  }
  if (providerError || !code) {
    return redirectToLogin(req, "facebook_denied");
  }

  const appId = process.env.FACEBOOK_APP_ID;
  const appSecret = process.env.FACEBOOK_APP_SECRET;
  if (!appId || !appSecret) {
    return redirectToLogin(req, "facebook_config_missing");
  }

  try {
    const baseUrl = resolveRequestOrigin(req);
    const tokenParams = new URLSearchParams({
      client_id: appId,
      client_secret: appSecret,
      redirect_uri: `${baseUrl}/api/auth/facebook/callback`,
      code,
    });
    const tokenRes = await fetch("https://graph.facebook.com/v19.0/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: tokenParams.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error("Facebook token exchange failed", { status: tokenRes.status });
      return redirectToLogin(req, "facebook_token_failed");
    }

    const profileRes = await fetch(
      "https://graph.facebook.com/v19.0/me?fields=id,name,email,picture.type(large)",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      }
    );
    const fbUser = await profileRes.json();
    if (!profileRes.ok || !fbUser.id) {
      console.error("Facebook profile request failed", { status: profileRes.status });
      return redirectToLogin(req, "facebook_profile_failed");
    }

    const fbId = String(fbUser.id);
    const hasEmailFromProvider = Boolean(fbUser.email && String(fbUser.email).includes("@"));
    const email = hasEmailFromProvider
      ? String(fbUser.email).trim().toLowerCase()
      : `fb_${fbId}@facebook.local`;

    const { profile, isNewUser } = await resolveOrCreateOAuthProfile({
      provider: "facebook",
      providerUserId: fbId,
      email,
      legacySyntheticEmails: hasEmailFromProvider ? [] : [`fb_${fbId}@facebook.com`],
      hasVerifiedEmail: hasEmailFromProvider,
      displayName: fbUser.name || "Facebook learner",
      avatarUrl: typeof fbUser.picture?.data?.url === "string" ? fbUser.picture.data.url : "",
      avatarEmoji: "🔥",
    });

    return buildOAuthSuccessResponse({
      req,
      provider: "facebook",
      profile,
      isNewUser,
      useCookieRedirect: true,
    });
  } catch (error) {
    console.error("Facebook OAuth callback error:", sanitizeSecretError(error));
    return redirectToLogin(req, "facebook_server_error");
  }
}
