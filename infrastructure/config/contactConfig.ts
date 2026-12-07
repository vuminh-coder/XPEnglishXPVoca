function normalizeEmail(raw: string | undefined | null): string | null {
  const trimmed = raw?.trim();
  return trimmed ? trimmed : null;
}

/**
 * Public support email for Client and Server components.
 * Returns null when unconfigured (never falls back blindly to an unowned domain).
 */
export function getPublicSupportEmail(): string | null {
  return (
    normalizeEmail(process.env.NEXT_PUBLIC_SUPPORT_EMAIL) ??
    normalizeEmail(process.env.SUPPORT_EMAIL)
  );
}

/**
 * Public privacy contact email for Client and Server components.
 * Returns null when unconfigured (never falls back blindly to an unowned domain).
 */
export function getPublicPrivacyEmail(): string | null {
  return (
    normalizeEmail(process.env.NEXT_PUBLIC_PRIVACY_EMAIL) ??
    normalizeEmail(process.env.PRIVACY_EMAIL)
  );
}

/**
 * Server-only sender header/address for Resend (`RESEND_FROM_EMAIL`).
 * Returns null when unconfigured; callers must fail closed in production.
 */
export function getResendFromEmail(): string | null {
  return normalizeEmail(process.env.RESEND_FROM_EMAIL);
}
