const vndFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export type SubscriptionPlanSlug = "monthly" | "yearly" | "lifetime";

export interface ResolvedPlanParam {
  planKey: SubscriptionPlanSlug;
  isValid: boolean;
  requestedPlan: string | null;
}

const VALID_PLAN_SET = new Set<SubscriptionPlanSlug>([
  "monthly",
  "yearly",
  "lifetime",
]);

/**
 * Định dạng số tiền VND theo chuẩn vi-VN bằng Intl.NumberFormat.
 */
export function formatVnd(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return vndFormatter.format(safeAmount);
}

/**
 * Chuẩn hóa và kiểm tra tham số `?plan=` cho luồng Premium và checkout.
 */
export function resolvePlanParam(
  rawPlan: string | null | undefined,
  defaultPlan: SubscriptionPlanSlug = "yearly",
): ResolvedPlanParam {
  if (typeof rawPlan !== "string") {
    return { planKey: defaultPlan, isValid: true, requestedPlan: null };
  }

  const normalized = rawPlan.trim().toLowerCase();
  if (!normalized) {
    return { planKey: defaultPlan, isValid: true, requestedPlan: null };
  }

  if (VALID_PLAN_SET.has(normalized as SubscriptionPlanSlug)) {
    return {
      planKey: normalized as SubscriptionPlanSlug,
      isValid: true,
      requestedPlan: normalized,
    };
  }

  return {
    planKey: defaultPlan,
    isValid: false,
    requestedPlan: rawPlan.trim(),
  };
}
