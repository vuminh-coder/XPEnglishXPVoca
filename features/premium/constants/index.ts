import {
  Gift,
  ShieldCheck,
  GraduationCap,
  Zap,
  Crown,
  Compass,
} from "lucide-react";
import {
  PlanKey,
  PlanConfig,
  SuccessStory,
  FaqItem,
  ComparisonFeatureRow,
} from "../types";

export const PLANS: Record<PlanKey, PlanConfig> = {
  yearly: {
    key: "yearly",
    name: "Gói 1 Năm (Pro VIP Pass)",
    badge: "TIẾT KIỆM 45% • LỰA CHỌN PHỔ BIẾN NHẤT",
    badgeType: "hot",
    pricePerMonthFormatted: "69.000 đ",
    pricePerMonthNum: 69000,
    totalPriceFormatted: "828.000 đ",
    totalPriceNum: 828000,
    durationLabel: "Thanh toán 1 năm (12 tháng + 3 tháng tặng kèm)",
    billingDuration: "12 tháng học + 3 tháng tặng kèm",
    dailyCostNote: "Chỉ ~2.300 đ / ngày cho toàn bộ lộ trình",
    savingsLabel: "Tiết kiệm ngay 360.000 đ so với thanh toán từng tháng",
    originalPriceFormatted: "1.188.000 đ",
    savingsFormatted: "Tiết kiệm 360.000 đ (45%)",
    gifts: [
      { icon: Gift, text: "Tặng thêm 3 tháng học miễn phí toàn diện (Trị giá 297.000 đ)" },
      { icon: ShieldCheck, text: "Tặng 3 Khiên Kim Cương bảo vệ ngọn lửa Streak" },
      { icon: GraduationCap, text: "Trang bị Nón Cử Nhân Cú Vàng độc quyền cho Avatar" },
    ],
    keyHighlights: [
      "Mở khóa toàn bộ 215 chủ đề từ vựng Oxford, TOEIC & IELTS",
      "Tặng 3 Khiên Kim Cương & Nón Cử Nhân Cú Vàng độc quyền cho Avatar",
      "Hệ số nhân đôi X2 XP thưởng cho bài học hàng ngày",
      "Thuật toán ghi nhớ ngắt quãng SM-2 đồng bộ tiến độ học tập",
      "Tự động bảo vệ chuỗi học tập Streak khi có Khiên bảo hộ",
      "Huy hiệu Pro VIP nổi bật trên Hồ sơ & Bảng Vàng",
    ],
  },
  monthly: {
    key: "monthly",
    name: "Gói 1 Tháng (Linh Hoạt)",
    badge: "LINH HOẠT TỪNG THÁNG",
    badgeType: "flex",
    pricePerMonthFormatted: "99.000 đ",
    pricePerMonthNum: 99000,
    totalPriceFormatted: "99.000 đ",
    totalPriceNum: 99000,
    durationLabel: "Thanh toán từng tháng linh hoạt, hủy bất cứ lúc nào",
    billingDuration: "30 ngày học toàn diện",
    dailyCostNote: "Chỉ ~3.300 đ / ngày trải nghiệm không ràng buộc",
    savingsLabel: "Linh hoạt từng tháng, hủy gia hạn bất kỳ lúc nào",
    gifts: [
      { icon: ShieldCheck, text: "Tặng 1 Khiên Bảo Hộ Lửa Streak" },
      { icon: Zap, text: "Tặng Thẻ Nhân Đôi XP trong 7 ngày" },
    ],
    keyHighlights: [
      "Mở khóa đầy đủ đặc quyền Pro trong 30 ngày",
      "Nhận Khiên bảo hộ Streak và thẻ X2 XP thưởng học tập",
      "Hiển thị huy hiệu Pro VIP và bảng theo dõi tiến độ",
      "Tự động bảo vệ chuỗi Streak khi có Khiên bảo hộ",
    ],
  },
  lifetime: {
    key: "lifetime",
    name: "Gói Trọn Đời (Master Lifetime)",
    badge: "ĐẶC QUYỀN 1 LẦN DUY NHẤT • TRỌN ĐỜI",
    badgeType: "vip",
    pricePerMonthFormatted: "1.490.000 đ",
    pricePerMonthNum: 1490000,
    totalPriceFormatted: "1.490.000 đ",
    totalPriceNum: 1490000,
    durationLabel: "Sở hữu vĩnh viễn trọn đời, không bao giờ phải gia hạn",
    billingDuration: "Sở hữu vĩnh viễn trọn đời",
    dailyCostNote: "Đầu tư 1 lần duy nhất cho tương lai sự nghiệp",
    savingsLabel: "Đặc quyền nhận mọi bản cập nhật bài học và đề thi mới vĩnh viễn",
    gifts: [
      { icon: Crown, text: "Huy hiệu Vương Miện Vàng Golden Crown độc quyền" },
      { icon: ShieldCheck, text: "Bảo hộ Streak Vĩnh Viễn Không Bao Giờ Mất Chuỗi" },
      { icon: Zap, text: "Ưu tiên máy chủ AI tốc độ cao nhất (Ultra Low Latency)" },
      { icon: Compass, text: "1 buổi định hướng lộ trình học 1-on-1 cùng Mentor" },
    ],
    keyHighlights: [
      "Toàn bộ quyền lợi của gói Pro VIP trọn đời vĩnh viễn",
      "Tự động nhận tất cả bộ đề TOEIC/IELTS cập nhật mới",
      "Truy cập sớm các tính năng AI thế hệ mới nhất",
      "Quyền truy cập phòng học VIP Master Class",
    ],
  },
};

export const SUCCESS_STORIES: SuccessStory[] = [
  {
    name: "Nguyễn Hoàng Nam",
    role: "Sinh viên ĐH Bách Khoa Hà Nội",
    badge: "Tăng 280 điểm TOEIC sau 2 tháng",
    initials: "HN",
    quote: "Tính năng Dictation chép chính tả kết hợp bộ đề luyện tập có giải thích chi tiết từng câu giúp mình đạt 890 TOEIC ngay lần thi đầu tiên.",
    rating: 5,
  },
  {
    name: "Trần Thu Trang",
    role: "Chuyên viên Marketing",
    badge: "Speaking 6.0 ➔ 7.5 IELTS",
    initials: "TT",
    quote: "Gia sư AI Speaking thực sự giúp mình vượt qua nỗi sợ nói tiếng Anh. AI chấm điểm IPA từng âm tiết và sửa ngữ điệu tự nhiên như người bản xứ.",
    rating: 5,
  },
  {
    name: "Lê Minh Đức",
    role: "Học sinh THPT Chuyên",
    badge: "Nhớ 2.400+ từ vựng SM-2",
    initials: "MĐ",
    quote: "Gói Pro có X2 XP và thuật toán SM-2 giúp mình ghi nhớ hơn 2.400 từ vựng học thuật mà không hề bị quên, luôn duy trì Top 1 Bảng Vàng vinh danh.",
    rating: 5,
  },
];

export const FAQS: FaqItem[] = [
  {
    q: "Sau khi quét mã VietQR, tài khoản của tôi được nâng cấp trong bao lâu?",
    a: "Hệ thống tích hợp cổng thanh toán VietQR Napas 24/7 tự động. Ngay sau khi chuyển khoản thành công (thường từ 10 - 30 giây), tài khoản của bạn sẽ tự động chuyển sang trạng thái VIP Pro ngay lập tức mà không cần chờ duyệt thủ công.",
  },
  {
    q: "Trường hợp nào được hỗ trợ hoàn tiền giao dịch?",
    a: "Chúng tôi hỗ trợ hoàn tiền thủ công 100% khi phát sinh lỗi hệ thống, thanh toán trùng đơn hoặc giao dịch bị lệch không thể kích hoạt gói. Vui lòng giữ mã đơn hàng để đội ngũ kiểm tra và hoàn về tài khoản thanh toán.",
  },
  {
    q: "Tôi có thể dùng tài khoản Premium trên bao nhiêu thiết bị?",
    a: "Bạn có thể đăng nhập đồng bộ toàn bộ tiến độ học tập trên không giới hạn thiết bị: Điện thoại iOS, Android, Máy tính bảng, Laptop và PC cùng lúc.",
  },
  {
    q: "Gói Trọn Đời (Lifetime) có phát sinh thêm chi phí nào khi có đề thi mới không?",
    a: "Hoàn toàn KHÔNG. Bạn thanh toán 1 lần duy nhất để sở hữu vĩnh viễn và tự động nhận mọi bản cập nhật bài học, đề thi TOEIC/IELTS mới nhất trong tương lai.",
  },
  {
    q: "Tiến độ từ vựng và số Vàng hiện tại của tôi có được bảo lưu không?",
    a: "Toàn bộ chuỗi Streak, số điểm Vàng, danh sách từ vựng và lịch sử thi thử của bạn đều được giữ nguyên 100% và nhận thêm quà tặng khi kích hoạt gói VIP.",
  },
];

export const FREE_VS_PRO_COMPARISON: ComparisonFeatureRow[] = [
  {
    feature: "Kho luyện đề TOEIC & IELTS",
    detail: "Đề luyện tập kèm giải thích đáp án & theo dõi tiến độ",
    freeValue: "Truy cập đầy đủ",
    proValue: "Kèm X2 XP thưởng bài học & huy hiệu VIP",
  },
  {
    feature: "Gia sư AI Hội thoại & Phát âm IPA",
    detail: "Sửa ngữ điệu bản xứ & 6 tiêu chí Shadowing",
    freeValue: "Truy cập tiêu chuẩn",
    proValue: "Đồng hành luyện tập cùng đặc quyền Pro",
  },
  {
    feature: "Dictation & Shadowing (122 Audio · 53 Video)",
    detail: "Chép chính tả & nhại giọng từng câu chuẩn CC",
    freeValue: "Truy cập cơ bản",
    proValue: "Mở khóa 100% + Chấm AI từng từ",
  },
  {
    feature: "Kho 215 chủ đề Từ vựng & Ôn tập SM-2",
    detail: "60 chủ đề Cơ bản + 155 chủ đề Nâng cao",
    freeValue: "Giới hạn lượt ôn",
    proValue: "Không giới hạn từ + Nhắc SM-2 chuẩn",
  },
  {
    feature: "Tốc độ tích lũy XP & Đấu trường 1v1 PvP",
    detail: "Đua Top Bảng Xếp Hạng & leo hạng Mùa giải",
    freeValue: "1X XP tiêu chuẩn",
    proValue: "Nhân đôi X2 XP toàn bộ bài học",
  },
  {
    feature: "Khiên bảo hộ Streak & Trang bị VIP",
    detail: "Tránh đứt chuỗi khi bận & mở khóa huy hiệu",
    freeValue: "Đổi bằng Vàng",
    proValue: "Tặng Khiên Kim Cương + Nón Cú Vàng",
  },
  {
    feature: "Cẩm nang 60 chuyên đề Ngữ pháp & Lộ trình AI",
    detail: "S-Curve 24 Units & ưu tiên máy chủ AI tốc độ cao",
    freeValue: "Tốc độ tiêu chuẩn",
    proValue: "Mở khóa toàn diện + Ưu tiên AI",
  },
];

export const WAVEFORM_BAR_HEIGHTS = [
  40, 75, 95, 60, 85, 100, 70, 90, 65, 80, 100, 85, 60, 90, 75, 50,
];
