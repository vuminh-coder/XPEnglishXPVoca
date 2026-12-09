/**
 * Công tắc kill switch cho luồng thanh toán qua biến môi trường PAYMENTS_ENABLED.
 * Mặc định TẮT (fail-closed) nếu thiếu biến, rỗng hoặc khác "true".
 */
export function isPaymentsEnabled(
  env: NodeJS.ProcessEnv | Record<string, string | undefined> = process.env
): boolean {
  return (env.PAYMENTS_ENABLED ?? "").trim().toLowerCase() === "true";
}

export function buildPaymentsDisabledResponsePayload() {
  return {
    success: false as const,
    paymentsEnabled: false as const,
    code: "PAYMENTS_DISABLED" as const,
    error: "Hệ thống chưa mở thanh toán.",
  };
}
