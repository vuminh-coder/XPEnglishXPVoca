export interface AuthMailFailureEvent {
  email: string;
  provider: "resend" | "unconfigured" | "dev-log";
  statusCode?: number;
  reason?: string;
}

interface AuthMailAlertState {
  failureCount: number;
  lastFailureAt: string | null;
  lastProvider: string | null;
  lastReason: string | null;
}

const alertState: AuthMailAlertState = {
  failureCount: 0,
  lastFailureAt: null,
  lastProvider: null,
  lastReason: null,
};

/**
 * Masks an email address before writing to logs (e.g. `alice@example.com` -> `a***@example.com`).
 */
export function maskEmailForLog(rawEmail: string): string {
  const trimmed = String(rawEmail || "").trim();
  const atIdx = trimmed.indexOf("@");
  if (atIdx <= 0 || atIdx === trimmed.length - 1) {
    return "***";
  }
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  if (local.length <= 1) {
    return `***@${domain}`;
  }
  return `${local[0]}***@${domain}`;
}

/**
 * Increments the delivery failure alert counter and emits a structured, PII-masked error log.
 */
export function recordAuthMailFailure(event: AuthMailFailureEvent): number {
  alertState.failureCount += 1;
  alertState.lastFailureAt = new Date().toISOString();
  alertState.lastProvider = event.provider;
  alertState.lastReason = event.reason ?? null;

  console.error("[AuthMailer Alert] Password reset delivery failure", {
    failureCount: alertState.failureCount,
    provider: event.provider,
    statusCode: event.statusCode ?? null,
    reason: event.reason ?? null,
    maskedRecipient: maskEmailForLog(event.email),
  });

  return alertState.failureCount;
}

export function getAuthMailFailureCount(): number {
  return alertState.failureCount;
}

export function getAuthMailAlertSnapshot(): Readonly<AuthMailAlertState> {
  return { ...alertState };
}

export function resetAuthMailMetrics(): void {
  alertState.failureCount = 0;
  alertState.lastFailureAt = null;
  alertState.lastProvider = null;
  alertState.lastReason = null;
}
