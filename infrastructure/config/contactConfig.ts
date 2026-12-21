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

/**
 * Checks whether transactional auth mailer can dispatch in current runtime.
 * Development allows preview logs; production requires both RESEND_API_KEY and RESEND_FROM_EMAIL.
 */
export function isAuthMailerReadyForRuntime(): boolean {
  if (process.env.NODE_ENV !== "production") {
    return true;
  }
  return Boolean(process.env.RESEND_API_KEY?.trim() && getResendFromEmail());
}
