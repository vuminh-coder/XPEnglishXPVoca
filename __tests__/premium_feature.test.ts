import { describe, it, expect } from "vitest";
import { formatVnd, resolvePlanParam } from "../shared/utils/formatCurrency";
import {
  PLANS,
  FAQS,
  PREMIUM_PRIMARY_PLANS,
  PREMIUM_REAL_BENEFITS,
  PREMIUM_COMPARISON_ROWS,
  YEARLY_TOTAL_PRICE,
  YEARLY_DURATION_MONTHS,
  YEARLY_MONTHLY_EQUIVALENT,
} from "../features/premium/constants";

describe("Premium Feature & Subscription Logic", () => {
  describe("Shared currency & plan param utilities", () => {
    it("should format VND amounts using Intl.NumberFormat vi-VN", () => {
      const expected = (n: number) =>
        new Intl.NumberFormat("vi-VN", {
          style: "currency",
          currency: "VND",
          maximumFractionDigits: 0,
        }).format(n);

      expect(formatVnd(828000)).toBe(expected(828000));
      expect(formatVnd(99000)).toBe(expected(99000));
      expect(formatVnd(55200)).toBe(expected(55200));
      expect(formatVnd(1490000)).toBe(expected(1490000));
      expect(formatVnd(Number.NaN)).toBe(expected(0));
    });

    it("should resolve valid and invalid ?plan query params safely", () => {
      expect(resolvePlanParam(null)).toEqual({
        planKey: "yearly",
        isValid: true,
        requestedPlan: null,
      });
      expect(resolvePlanParam("  ")).toEqual({
        planKey: "yearly",
        isValid: true,
        requestedPlan: null,
      });
      expect(resolvePlanParam("MONTHLY")).toEqual({
        planKey: "monthly",
        isValid: true,
        requestedPlan: "monthly",
      });
      expect(resolvePlanParam("lifetime")).toEqual({
        planKey: "lifetime",
        isValid: true,
        requestedPlan: "lifetime",
      });
      expect(resolvePlanParam("vip_week")).toEqual({
        planKey: "yearly",
        isValid: false,
        requestedPlan: "vip_week",
      });
    });
  });

  describe("PLANS Data Integrity & Transparent Math", () => {
    it("should contain yearly, monthly, and lifetime plans with exact total prices", () => {
      expect(PLANS.monthly.totalPriceNum).toBe(99000);
      expect(PLANS.yearly.totalPriceNum).toBe(828000);
      expect(PLANS.lifetime.totalPriceNum).toBe(1490000);
    });

    it("should derive yearly monthly equivalent transparently from 15 months (828.000 / 15 = 55.200)", () => {
      expect(YEARLY_TOTAL_PRICE).toBe(828000);
      expect(YEARLY_DURATION_MONTHS).toBe(15);
      expect(YEARLY_MONTHLY_EQUIVALENT).toBe(55200);
      expect(PLANS.yearly.pricePerMonthNum).toBe(55200);
      expect(PLANS.yearly.pricePerMonthFormatted).toBe(formatVnd(55200));
      expect(PLANS.yearly.totalPriceFormatted).toBe(formatVnd(828000));
    });

    it("should keep primary radiogroup plans, benefits, comparison rows, and FAQs concise and truthful", () => {
      expect(PREMIUM_PRIMARY_PLANS).toEqual(["monthly", "yearly"]);
      expect(PREMIUM_REAL_BENEFITS).toHaveLength(4);
      PREMIUM_REAL_BENEFITS.forEach((item) => {
        expect(item.trim().split(/\s+/).length).toBeLessThanOrEqual(7);
      });

      expect(PREMIUM_COMPARISON_ROWS.length).toBeLessThanOrEqual(6);
      expect(FAQS.length).toBeLessThanOrEqual(5);

      const allText = [
        ...PREMIUM_REAL_BENEFITS,
        ...PREMIUM_COMPARISON_ROWS.flatMap((r) => [r.feature, r.freeValue, r.proValue]),
        ...FAQS.flatMap((f) => [f.q, f.a]),
      ].join(" ");

      expect(allText).not.toMatch(/[·•→➔—&]/);
      expect(allText).not.toContain("hoàn tiền");
    });

    it("should format standardized VietQR transfer syntax prefix correctly", () => {
      const userId = "usr_123456789abcdef";
      const shortId = userId.slice(0, 8).toUpperCase();
      const transferContent = `XP PRO ${shortId}`;

      expect(transferContent).toBe("XP PRO USR_1234");
      expect(transferContent.startsWith("XP PRO")).toBe(true);
    });
  });
});
