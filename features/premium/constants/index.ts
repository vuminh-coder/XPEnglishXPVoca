import {
  Gift,
  ShieldCheck,
  GraduationCap,
  Zap,
  Crown,
} from "lucide-react";
import {
  PlanKey,
  PlanConfig,
  PlanPricingMetrics,
  FaqItem,
  ComparisonFeatureRow,
} from "../types";

export function formatVndAmount(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")} đ`;
}

interface PlanBaseDefinition {
  key: PlanKey;
  name: string;
  badgeType: "hot" | "flex" | "vip";
  totalPriceNum: number;
  durationMonths: number | null;
  durationDays: number | null;
}

const PLAN_BASE_DEFINITIONS: Record<PlanKey, PlanBaseDefinition> = {
  monthly: {
    key: "monthly",
    name: "Gói 1 tháng (Linh Hoạt)",
    badgeType: "flex",
    totalPriceNum: 99000,
    durationMonths: 1,
    durationDays: 30,
  },
  yearly: {
    key: "yearly",
    name: "Gói 15 tháng (Pro VIP Pass)",
    badgeType: "hot",
    totalPriceNum: 828000,
    durationMonths: 15,
    durationDays: 456,
  },
  lifetime: {
    key: "lifetime",
    name: "Gói Trọn Đời (Master Lifetime)",
    badgeType: "vip",
    totalPriceNum: 1490000,
    durationMonths: null,
    durationDays: null,
  },
};

/**
 * Hàm duy nhất đọc cấu hình PLANS/base để tính toán đồng bộ mọi giá, đơn giá tháng/ngày và mức tiết kiệm.
 */
export function computePlanPricingMetrics(
  planKey: PlanKey,
  catalog: Record<PlanKey, Pick<PlanBaseDefinition, "key" | "totalPriceNum" | "durationMonths" | "durationDays">> = PLAN_BASE_DEFINITIONS
): PlanPricingMetrics {
  const current = catalog[planKey];
  const monthlyPriceNum = catalog.monthly.totalPriceNum;
  const totalPriceNum = current.totalPriceNum;
  const totalPriceFormatted = formatVndAmount(totalPriceNum);

  if (current.durationMonths === null || current.durationDays === null) {
    return {
      planKey,
      totalPriceNum,
      totalPriceFormatted,
      durationMonths: null,
      durationDays: null,
      pricePerMonthNum: null,
      pricePerMonthFormatted: null,
      pricePerDayNum: null,
      pricePerDayFormatted: null,
      monthlyBaselineTotalNum: null,
      monthlyBaselineTotalFormatted: null,
      savingsAmountNum: 0,
      savingsAmountFormatted: null,
      savingsPercent: 0,
      monthlyComparisonText: `${totalPriceFormatted} thanh toán một lần`,
      dailyCostText: "Thanh toán một lần, không giới hạn thời hạn",
      savingsText: null,
    };
  }

  const pricePerMonthNum = Math.round(totalPriceNum / current.durationMonths);
  const pricePerMonthFormatted = formatVndAmount(pricePerMonthNum);
  const pricePerDayNum = Math.round(totalPriceNum / current.durationDays);
  const pricePerDayFormatted = formatVndAmount(pricePerDayNum);

  const monthlyBaselineTotalNum = monthlyPriceNum * current.durationMonths;
  const monthlyBaselineTotalFormatted = formatVndAmount(monthlyBaselineTotalNum);
  const savingsAmountNum = Math.max(0, monthlyBaselineTotalNum - totalPriceNum);
  const savingsAmountFormatted = savingsAmountNum > 0 ? formatVndAmount(savingsAmountNum) : null;
  const savingsPercent =
    savingsAmountNum > 0
      ? Math.round((savingsAmountNum / monthlyBaselineTotalNum) * 100)
      : 0;

  const monthlyComparisonText =
    savingsPercent > 0
      ? `${pricePerMonthFormatted} mỗi tháng, so với ${formatVndAmount(monthlyPriceNum)} khi trả theo tháng`
      : `${pricePerMonthFormatted} cho ${current.durationDays} ngày sử dụng`;

  const dailyCostText = `${pricePerDayFormatted} mỗi ngày (tính trên ${current.durationDays} ngày)`;
  const savingsText =
    savingsAmountFormatted && savingsPercent > 0
      ? `Tiết kiệm ${savingsAmountFormatted} (${savingsPercent}%) so với ${current.durationMonths} tháng trả theo gói tháng (${monthlyBaselineTotalFormatted})`
      : null;

  return {
    planKey,
    totalPriceNum,
    totalPriceFormatted,
    durationMonths: current.durationMonths,
    durationDays: current.durationDays,
    pricePerMonthNum,
    pricePerMonthFormatted,
    pricePerDayNum,
    pricePerDayFormatted,
    monthlyBaselineTotalNum,
    monthlyBaselineTotalFormatted,
    savingsAmountNum,
    savingsAmountFormatted,
    savingsPercent,
    monthlyComparisonText,
    dailyCostText,
    savingsText,
  };
}

const yearlyMetrics = computePlanPricingMetrics("yearly");
const monthlyMetrics = computePlanPricingMetrics("monthly");
const lifetimeMetrics = computePlanPricingMetrics("lifetime");

export const PLANS: Record<PlanKey, PlanConfig> = {
  yearly: {
    key: "yearly",
    name: PLAN_BASE_DEFINITIONS.yearly.name,
    badge: `TIẾT KIỆM ${yearlyMetrics.savingsPercent}% • GÓI 15 THÁNG`,
    badgeType: "hot",
    durationMonths: yearlyMetrics.durationMonths,
    durationDays: yearlyMetrics.durationDays,
    pricePerMonthFormatted: yearlyMetrics.pricePerMonthFormatted!,
    pricePerMonthNum: yearlyMetrics.pricePerMonthNum!,
    totalPriceFormatted: yearlyMetrics.totalPriceFormatted,
    totalPriceNum: yearlyMetrics.totalPriceNum,
    durationLabel: "15 tháng sử dụng (456 ngày)",
    billingDuration: "15 tháng (456 ngày)",
    dailyCostNote: yearlyMetrics.dailyCostText,
    savingsLabel: yearlyMetrics.savingsText!,
    originalPriceFormatted: yearlyMetrics.monthlyBaselineTotalFormatted!,
    savingsFormatted: `Tiết kiệm ${yearlyMetrics.savingsAmountFormatted} (${yearlyMetrics.savingsPercent}%)`,
    gifts: [
      { icon: Gift, text: "Hiệu lực sử dụng 15 tháng (456 ngày) thay vì 12 tháng" },
      { icon: ShieldCheck, text: "Tặng 3 Khiên bảo vệ chuỗi Streak" },
      { icon: GraduationCap, text: "Tặng trang bị Mũ Cử Nhân Cú Vàng cho Avatar (0 Vàng)" },
    ],
    keyHighlights: [
      "Nhân đôi X2 XP cho các hoạt động học tập trong 456 ngày",
      "Tặng 3 Khiên bảo vệ chuỗi Streak ngay khi kích hoạt",
      "Tặng Mũ Cử Nhân Cú Vàng cho Avatar không cần đổi Vàng",
      "Hiển thị huy hiệu PRO trên trang Hồ sơ cá nhân",
      "Cộng dồn thêm 456 ngày khi gia hạn hoặc nâng cấp sớm",
    ],
  },
  monthly: {
    key: "monthly",
    name: PLAN_BASE_DEFINITIONS.monthly.name,
    badge: "LINH HOẠT 30 NGÀY",
    badgeType: "flex",
    durationMonths: monthlyMetrics.durationMonths,
    durationDays: monthlyMetrics.durationDays,
    pricePerMonthFormatted: monthlyMetrics.pricePerMonthFormatted!,
    pricePerMonthNum: monthlyMetrics.pricePerMonthNum!,
    totalPriceFormatted: monthlyMetrics.totalPriceFormatted,
    totalPriceNum: monthlyMetrics.totalPriceNum,
    durationLabel: "Sử dụng trong 30 ngày",
    billingDuration: "30 ngày sử dụng",
    dailyCostNote: monthlyMetrics.dailyCostText,
    savingsLabel: monthlyMetrics.monthlyComparisonText,
    gifts: [
      { icon: ShieldCheck, text: "Tặng 1 Khiên bảo vệ chuỗi Streak" },
      { icon: Zap, text: "Kích hoạt hệ số X2 XP hoạt động học tập trong 30 ngày" },
    ],
    keyHighlights: [
      "Nhân đôi X2 XP cho các hoạt động học tập trong 30 ngày",
      "Tặng 1 Khiên bảo vệ chuỗi Streak ngay khi kích hoạt",
      "Hiển thị huy hiệu PRO trên trang Hồ sơ cá nhân",
      "Cộng dồn thêm 30 ngày khi gia hạn hoặc nâng cấp sớm",
    ],
  },
  lifetime: {
    key: "lifetime",
    name: PLAN_BASE_DEFINITIONS.lifetime.name,
    badge: "MỘT LẦN • KHÔNG GIỚI HẠN THỜI HẠN",
    badgeType: "vip",
    durationMonths: lifetimeMetrics.durationMonths,
    durationDays: lifetimeMetrics.durationDays,
    pricePerMonthFormatted: lifetimeMetrics.totalPriceFormatted,
    pricePerMonthNum: lifetimeMetrics.totalPriceNum,
    totalPriceFormatted: lifetimeMetrics.totalPriceFormatted,
    totalPriceNum: lifetimeMetrics.totalPriceNum,
    durationLabel: "Thanh toán một lần, không giới hạn thời hạn",
    billingDuration: "Không giới hạn thời hạn",
    dailyCostNote: lifetimeMetrics.dailyCostText,
    gifts: [
      { icon: Crown, text: "Tặng trang bị Vương Miện Hoàng Gia VIP cho Avatar (0 Vàng)" },
      { icon: GraduationCap, text: "Tặng trang bị Mũ Cử Nhân Cú Vàng cho Avatar (0 Vàng)" },
      { icon: ShieldCheck, text: "Tặng 99 Khiên bảo vệ chuỗi Streak" },
    ],
    keyHighlights: [
      "Nhân đôi X2 XP cho các hoạt động học tập không giới hạn thời hạn",
      "Tặng 99 Khiên bảo vệ chuỗi Streak ngay khi kích hoạt",
      "Tặng Mũ Cử Nhân Cú Vàng và Vương Miện Hoàng Gia VIP (0 Vàng)",
      "Hiển thị huy hiệu PRO trên trang Hồ sơ cá nhân",
    ],
  },
};

export const FAQS: FaqItem[] = [
  {
    q: "Sau khi thanh toán thành công, tài khoản được nâng cấp như thế nào?",
    a: "Khi cổng thanh toán đang mở bán và giao dịch được hệ thống xác nhận thành công, quyền lợi hội viên sẽ được kích hoạt cùng toàn bộ Khiên Streak và trang bị đi kèm.",
  },
  {
    q: "Trường hợp nào được hỗ trợ hoàn tiền giao dịch?",
    a: "Chúng tôi hỗ trợ hoàn tiền thủ công 100% khi phát sinh lỗi hệ thống, thanh toán trùng đơn hoặc giao dịch bị lệch không thể kích hoạt gói. Vui lòng giữ mã đơn hàng để đội ngũ kiểm tra và hoàn về tài khoản thanh toán.",
  },
  {
    q: "Tôi có thể dùng tài khoản đã nâng cấp trên nhiều thiết bị không?",
    a: "Có. Trạng thái hội viên gắn trực tiếp với tài khoản của bạn và đồng bộ trên trình duyệt điện thoại, máy tính bảng và máy tính.",
  },
  {
    q: "Nếu mua thêm gói khi hạn cũ vẫn còn thì thời gian được tính thế nào?",
    a: "Hệ thống tự động cộng dồn thời hạn gói mới nối tiếp sau ngày hết hạn hiện tại của bạn, không làm mất số ngày còn lại.",
  },
];

export const FREE_VS_PRO_COMPARISON: ComparisonFeatureRow[] = [
  {
    feature: "Hệ số XP hoạt động học tập",
    detail: "Áp dụng cho hoạt động học tập và bài kiểm tra đầu vào",
    freeValue: "1X chuẩn (hoặc mua thuốc 30 phút bằng Vàng)",
    proValue: "X2 XP tự động suốt thời hạn gói",
  },
  {
    feature: "Khiên bảo vệ chuỗi Streak",
    detail: "Tự động bảo vệ chuỗi ngày học nếu nghỉ một ngày",
    freeValue: "Đổi bằng 50 đến 120 Vàng tại Cửa hàng",
    proValue: "Tặng sẵn +1 (1 tháng) hoặc +3 (15 tháng) khi kích hoạt",
  },
  {
    feature: "Trang bị Cú Vàng cho Avatar",
    detail: "Mũ Cử Nhân Cú Vàng trong bộ sưu tập hồ sơ",
    freeValue: "Đổi bằng 250 Vàng tại Cửa hàng",
    proValue: "Tặng kèm 0 Vàng cho gói 15 tháng và Trọn đời",
  },
  {
    feature: "Huy hiệu PRO trên Hồ sơ",
    detail: "Nhãn nhận diện hội viên cạnh tên tại trang Hồ sơ",
    freeValue: "Không hiển thị",
    proValue: "Hiển thị huy hiệu PRO cạnh tên",
  },
  {
    feature: "Cộng dồn thời hạn khi gia hạn",
    detail: "Bảo lưu toàn bộ số ngày còn lại khi mua gói tiếp theo",
    freeValue: "Không áp dụng",
    proValue: "Cộng nối tiếp từ ngày hết hạn hiện tại",
  },
];

export const WAVEFORM_BAR_HEIGHTS = [
  40, 75, 95, 60, 85, 100, 70, 90, 65, 80, 100, 85, 60, 90, 75, 50,
];

export const PAYMENTS_CLOSED_CTA_LABEL = "Chưa mở bán";
export const PAYMENTS_CLOSED_NOTICE_TEXT =
  "Cổng thanh toán hiện đang tạm đóng nên chưa mở bán gói mới. Tài khoản đang có gói vẫn sử dụng bình thường đến hết hạn.";
export const PAYMENTS_CLOSED_BUTTON_CLASS =
  "bg-canvas-subtle border border-theme text-muted-theme cursor-not-allowed select-none";
