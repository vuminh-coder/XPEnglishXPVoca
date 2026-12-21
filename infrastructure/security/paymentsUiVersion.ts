export type PaymentsUiVersion = "v1" | "v2";

/**
 * Resolves the active checkout & premium UI version ("v1" | "v2", default "v2").
 * Checked dynamically on the server (PAYMENTS_UI_VERSION or NEXT_PUBLIC_PAYMENTS_UI_VERSION)
 * so operators can roll back to V1 via runtime environment variables without redeploying client bundles.
 */
export function resolvePaymentsUiVersion(
  env: NodeJS.ProcessEnv | Record<string, string | undefined> = process.env
): PaymentsUiVersion {
  const raw = (
    env.PAYMENTS_UI_VERSION ??
    env.NEXT_PUBLIC_PAYMENTS_UI_VERSION ??
    ""
  )
    .trim()
    .toLowerCase();
  return raw === "v1" ? "v1" : "v2";
}

/**
 * Client-safe check for NEXT_PUBLIC_PAYMENTS_UI_VERSION (note: Next.js inlines NEXT_PUBLIC_* at build time;
 * runtime rollback without redeploy is delivered via GET /api/payments/plans -> paymentsUiVersion).
 */
export function resolveClientPaymentsUiVersion(): PaymentsUiVersion {
  const raw = (process.env.NEXT_PUBLIC_PAYMENTS_UI_VERSION ?? "").trim().toLowerCase();
  return raw === "v1" ? "v1" : "v2";
}
