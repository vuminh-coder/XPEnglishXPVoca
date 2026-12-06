import {
  Gift,
  ShieldCheck,
  GraduationCap,
  Zap,
  Crown,
} from "lucide-react";
import { formatVnd } from "@/shared/utils/formatCurrency";
import {
  PlanKey,
  PlanConfig,
  FaqItem,
  ComparisonFeatureRow,
} from "../types";

export const YEARLY_TOTAL_PRICE = 828000;
export const YEARLY_DURATION_MONTHS = 15;
export const YEARLY_MONTHLY_EQUIVALENT = Math.round(
  YEARLY_TOTAL_PRICE / YEARLY_DURATION_MONTHS,
);
export const MONTHLY_TOTAL_PRICE = 99000;
export const LIFETIME_TOTAL_PRICE = 1490000;

export const PLANS: Record<PlanKey, PlanConfig> = {
  yearly: {
    key: "yearly",
    name: "Gói 1 năm",
    badge: "Đề xuất",
    badgeType: "hot",
    pricePerMonthFormatted: formatVnd(YEARLY_MONTHLY_EQUIVALENT),
    pricePerMonthNum: YEARLY_MONTHLY_EQUIVALENT,
    totalPriceFormatted: formatVnd(YEARLY_TOTAL_PRICE),
    totalPriceNum: YEARLY_TOTAL_PRICE,
    durationLabel: "15 tháng sử dụng (12 tháng và 3 tháng tặng thêm)",
    billingDuration: "15 tháng (12 tháng và 3 tháng tặng thêm)",
    dailyCostNote: `${formatVnd(YEARLY_MONTHLY_EQUIVALENT)} mỗi tháng cho 15 tháng`,
    gifts: [
      {
        icon: Gift,
        text: "Tặng thêm 3 tháng sử dụng (tổng 15 tháng)",
      },
      {
        icon: ShieldCheck,
        text: "Tặng 3 Khiên bảo vệ Streak",
      },
      {
        icon: GraduationCap,
        text: "Trang bị Cú Vàng cho hồ sơ",
      },
    ],
    keyHighlights: [
      "Nhân đôi XP (X2 XP) trên mọi hoạt động học tập",
      "Tặng 3 Khiên bảo vệ Streak khi kích hoạt",
      "Mở khóa trang bị Cú Vàng cho hồ sơ",
      "Cộng dồn 15 tháng vào thời hạn hiện có khi gia hạn",
    ],
  },
  monthly: {
    key: "monthly",
    name: "Gói 1 tháng",
    badge: "Linh hoạt",
    badgeType: "flex",
    pricePerMonthFormatted: formatVnd(MONTHLY_TOTAL_PRICE),
    pricePerMonthNum: MONTHLY_TOTAL_PRICE,
    totalPriceFormatted: formatVnd(MONTHLY_TOTAL_PRICE),
    totalPriceNum: MONTHLY_TOTAL_PRICE,
    durationLabel: "30 ngày sử dụng",
    billingDuration: "30 ngày sử dụng",
    dailyCostNote: "Thanh toán từng tháng qua VietQR",
    gifts: [
      {
        icon: ShieldCheck,
        text: "Tặng 1 Khiên bảo vệ Streak",
      },
      {
        icon: Zap,
        text: "Kích hoạt hệ số X2 XP trong 30 ngày",
      },
    ],
    keyHighlights: [
      "Nhân đôi XP (X2 XP) trong 30 ngày",
      "Tặng 1 Khiên bảo vệ Streak khi kích hoạt",
      "Cộng dồn 30 ngày vào thời hạn hiện có khi gia hạn",
    ],
  },
  lifetime: {
    key: "lifetime",
    name: "Gói trọn đời",
    badge: "Một lần",
    badgeType: "vip",
    pricePerMonthFormatted: formatVnd(LIFETIME_TOTAL_PRICE),
    pricePerMonthNum: LIFETIME_TOTAL_PRICE,
    totalPriceFormatted: formatVnd(LIFETIME_TOTAL_PRICE),
    totalPriceNum: LIFETIME_TOTAL_PRICE,
    durationLabel: "Sử dụng không giới hạn thời hạn",
    billingDuration: "Không giới hạn thời hạn",
    dailyCostNote: "Thanh toán một lần qua VietQR",
    gifts: [
      {
        icon: Crown,
        text: "Huy hiệu Vương Miện Vàng cho hồ sơ",
      },
      {
        icon: ShieldCheck,
        text: "Tặng 99 Khiên bảo vệ Streak",
      },
      {
        icon: GraduationCap,
        text: "Trang bị Cú Vàng cho hồ sơ",
      },
    ],
    keyHighlights: [
      "Sử dụng quyền lợi Premium không giới hạn thời hạn",
      "Nhân đôi XP (X2 XP) trên mọi hoạt động học tập",
      "Tặng 99 Khiên bảo vệ Streak khi kích hoạt",
      "Mở khóa huy hiệu Vương Miện Vàng và Cú Vàng",
    ],
  },
};

export const PREMIUM_PRIMARY_PLANS: readonly PlanKey[] = ["monthly", "yearly"];

export const PREMIUM_REAL_BENEFITS: readonly string[] = [
  "Nhân đôi XP",
  "Khiên bảo vệ Streak",
  "Trang bị hồ sơ",
  "Cộng dồn hạn",
];

export const PREMIUM_COMPARISON_ROWS: readonly ComparisonFeatureRow[] = [
  {
    feature: "Hệ số điểm XP",
    detail: "Áp dụng khi học từ vựng, nghe và luyện tập",
    freeValue: "1X XP",
    proValue: "X2 XP tự động",
  },
  {
    feature: "Khiên bảo vệ Streak",
    detail: "Tặng kèm khi kích hoạt đơn hàng",
    freeValue: "Đổi bằng Vàng",
    proValue: "1 đến 99 khiên theo gói",
  },
  {
    feature: "Trang bị hồ sơ",
    detail: "Vật phẩm mở khóa cùng gói",
    freeValue: "Mua tại cửa hàng",
    proValue: "Cú Vàng, Vương miện theo gói",
  },
  {
    feature: "Thời hạn gia hạn",
    detail: "Khi mua thêm trong lúc còn hạn",
    freeValue: "Không áp dụng",
    proValue: "Cộng dồn vào ngày hết hạn",
  },
  {
    feature: "Nội dung bài học",
    detail: "Từ vựng, ngữ pháp và đề luyện tập",
    freeValue: "Mở sẵn các bài hiện có",
    proValue: "Mở sẵn và nhân X2 XP",
  },
];

export const FAQS: FaqItem[] = [
  {
    q: "Sau khi chuyển khoản VietQR thì bao lâu tài khoản được kích hoạt?",
    a: "Đơn hàng được cập nhật tự động ngay khi cổng VietQR xác nhận giao dịch thành công.",
  },
  {
    q: "Tôi có thể dùng tài khoản Premium trên nhiều thiết bị không?",
    a: "Có. Quyền lợi gắn với tài khoản đăng nhập nên bạn dùng được trên cả máy tính và điện thoại.",
  },
  {
    q: "Gia hạn khi đang còn hạn Premium có bị mất ngày cũ không?",
    a: "Không. Thời hạn mới được cộng dồn tiếp vào ngày hết hạn hiện tại của tài khoản.",
  },
  {
    q: "Xem lại mã chuyển khoản và trạng thái đơn hàng ở đâu?",
    a: "Mở mục Lịch sử giao dịch ngay trên trang này để kiểm tra từng đơn hàng của bạn.",
  },
];
