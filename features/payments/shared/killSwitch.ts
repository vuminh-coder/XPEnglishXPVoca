export function isPaymentsEnabled(
  env: Record<string, string | undefined> = process.env
): boolean {
  return (env.PAYMENTS_ENABLED || "").trim().toLowerCase() === "true";
}
