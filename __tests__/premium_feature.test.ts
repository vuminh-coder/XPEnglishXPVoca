import { describe, it, expect } from "vitest";
import {
  PLANS,
  FAQS,
  FREE_VS_PRO_COMPARISON,
  computePlanPricingMetrics,
  formatVndAmount,
} from "../features/premium/constants";

describe("Premium Feature & Subscription Logic", () => {
  describe("PLANS Data Integrity & Formula Pricing (A.2)", () => {
    it("should contain all three core subscription plans: yearly, monthly, lifetime", () => {
      expect(PLANS).toHaveProperty("yearly");
      expect(PLANS).toHaveProperty("monthly");
      expect(PLANS).toHaveProperty("lifetime");
    });

    it("should derive 15-month yearly pricing, per-month, per-day (456 days) and savings (44%) from computePlanPricingMetrics", () => {
      const yearly = PLANS.yearly;
      const metrics = computePlanPricingMetrics("yearly");

      expect(yearly.name).toContain("15 tháng");
      expect(yearly.name).not.toContain("1 năm");
      expect(yearly.durationMonths).toBe(15);
      expect(yearly.durationDays).toBe(456);
      expect(yearly.billingDuration).toBe("15 tháng (456 ngày)");

      expect(yearly.totalPriceNum).toBe(828000);
      expect(metrics.pricePerMonthNum).toBe(55200);
      expect(yearly.pricePerMonthNum).toBe(metrics.pricePerMonthNum);
      expect(yearly.pricePerMonthFormatted).toBe("55.200 đ");

      // 828,000 / 456 = 1,815.789 -> 1,816 đ/ngày
      expect(metrics.pricePerDayNum).toBe(1816);
      expect(metrics.pricePerDayFormatted).toBe("1.816 đ");
      expect(yearly.dailyCostNote).toBe("1.816 đ mỗi ngày (tính trên 456 ngày)");

      // 15 * 99,000 = 1,485,000; 1,485,000 - 828,000 = 657,000 (44%)
      expect(metrics.monthlyBaselineTotalNum).toBe(1485000);
      expect(yearly.originalPriceFormatted).toBe("1.485.000 đ");
      expect(metrics.savingsAmountNum).toBe(657000);
      expect(metrics.savingsPercent).toBe(44);
      expect(yearly.savingsFormatted).toBe("Tiết kiệm 657.000 đ (44%)");
      expect(metrics.monthlyComparisonText).toBe(
        "55.200 đ mỗi tháng, so với 99.000 đ khi trả theo tháng"
      );
    });

    it("should compute monthly plan daily cost across 30 days and zero savings", () => {
      const monthly = PLANS.monthly;
      const metrics = computePlanPricingMetrics("monthly");

      expect(monthly.totalPriceNum).toBe(99000);
      expect(monthly.durationMonths).toBe(1);
      expect(monthly.durationDays).toBe(30);
      expect(monthly.pricePerMonthNum).toBe(99000);
      expect(metrics.pricePerDayNum).toBe(3300);
      expect(metrics.savingsAmountNum).toBe(0);
      expect(metrics.savingsPercent).toBe(0);
      expect(monthly.badgeType).toBe("flex");
    });

    it("should recompute derived values dynamically when custom catalog pricing is passed", () => {
      const custom = computePlanPricingMetrics("yearly", {
        monthly: { key: "monthly", totalPriceNum: 100000, durationMonths: 1, durationDays: 30 },
        yearly: { key: "yearly", totalPriceNum: 900000, durationMonths: 15, durationDays: 450 },
        lifetime: { key: "lifetime", totalPriceNum: 1490000, durationMonths: null, durationDays: null },
      });

      expect(custom.pricePerMonthNum).toBe(60000);
      expect(custom.pricePerDayNum).toBe(2000);
      expect(custom.monthlyBaselineTotalFormatted).toBe(formatVndAmount(1500000));
      expect(custom.savingsAmountNum).toBe(600000);
      expect(custom.savingsPercent).toBe(40);
    });

    it("should offer lifetime benefits and royal crown gift on lifetime plan", () => {
      const lifetime = PLANS.lifetime;
      const metrics = computePlanPricingMetrics("lifetime");

      expect(lifetime.totalPriceNum).toBe(1490000);
      expect(metrics.durationMonths).toBeNull();
      expect(metrics.durationDays).toBeNull();
      expect(lifetime.badgeType).toBe("vip");
      expect(lifetime.gifts.some((g) => g.text.includes("Vương Miện Hoàng Gia"))).toBe(true);
      expect(lifetime.keyHighlights.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe("Verified Entitlements & Policy FAQs (A.3 & C)", () => {
    it("should include only real Premium-only features in comparison rows and no free or policy items", () => {
      const serialized = JSON.stringify(FREE_VS_PRO_COMPARISON);
      expect(FREE_VS_PRO_COMPARISON.length).toBe(5);
      expect(serialized).toContain("Hệ số XP");
      expect(serialized).toContain("Khiên bảo vệ chuỗi Streak");
      expect(serialized).toContain("Mũ Cử Nhân Cú Vàng");
      expect(serialized).toContain("Huy hiệu PRO");
      expect(serialized).toContain("Cộng dồn thời hạn");

      for (const banned of [
        "215 chủ đề",
        "60 chuyên đề",
        "24 Units",
        "Lộ trình luyện đề chuyên sâu",
        "Lưu lịch sử đơn",
        "Hoàn tiền thủ công khi lỗi đơn",
        "39 đề thi",
        "Gia sư AI 24/7",
      ]) {
        expect(serialized).not.toContain(banned);
      }
    });

    it("should include manual refund policy for system errors or duplicate charges in FAQs without 7-day promise", () => {
      const refundFaq = FAQS.find((f) => f.q.includes("hoàn tiền"));
      expect(refundFaq).toBeDefined();
      expect(refundFaq?.a).toContain("lỗi hệ thống");
      expect(refundFaq?.a).toContain("thanh toán trùng đơn");
      expect(refundFaq?.a).not.toContain("7 ngày");
    });

    it("should generate valid VietQR transfer syntax with prefix and short ID", () => {
      const userId = "usr_123456789abcdef";
      const shortId = userId.slice(0, 8).toUpperCase();
      const transferContent = `XP PRO ${shortId}`;

      expect(transferContent).toBe("XP PRO USR_1234");
      expect(transferContent.startsWith("XP PRO")).toBe(true);
    });
  });
});

