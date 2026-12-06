import { formatVnd } from "@/shared/utils/formatCurrency";
import {
  LIFETIME_TOTAL_PRICE,
  MONTHLY_TOTAL_PRICE,
  YEARLY_DURATION_MONTHS,
  YEARLY_TOTAL_PRICE,
} from "./index";

export type LegalDocKey = "terms" | "privacy";

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  contactEmail?: string;
}

export interface LegalDocumentConfig {
  key: LegalDocKey;
  title: string;
  summary: string;
  updatedLabel: string;
  sections: LegalSection[];
}

export const LEGAL_UPDATED_LABEL = "Cập nhật tháng 12/2026";

export const PREMIUM_TERMS_DOC: LegalDocumentConfig = {
  key: "terms",
  title: "Điều khoản sử dụng",
  summary:
    "Quy định sử dụng nền tảng học tiếng Anh XP English và các gói Premium.",
  updatedLabel: LEGAL_UPDATED_LABEL,
  sections: [
    {
      id: "acceptance",
      heading: "1. Chấp thuận điều khoản",
      paragraphs: [
        "Khi truy cập hoặc sử dụng XP English, bạn đồng ý tuân thủ các quy định tại trang này. Nếu không đồng ý với điều khoản nào, bạn vui lòng ngừng sử dụng dịch vụ.",
      ],
    },
    {
      id: "account",
      heading: "2. Tài khoản và bảo mật",
      paragraphs: [
        "Bạn tự bảo mật thông tin đăng nhập bằng email hoặc tài khoản Google, Facebook liên kết. Hệ thống không bao giờ yêu cầu bạn cung cấp mật khẩu qua hỗ trợ.",
      ],
    },
    {
      id: "billing",
      heading: "3. Gói Premium và thanh toán VietQR",
      paragraphs: [
        `Mức phí áp dụng gồm ${formatVnd(MONTHLY_TOTAL_PRICE)} cho 30 ngày, ${formatVnd(YEARLY_TOTAL_PRICE)} cho ${YEARLY_DURATION_MONTHS} tháng và ${formatVnd(LIFETIME_TOTAL_PRICE)} cho gói trọn đời qua VietQR. Khi gia hạn lúc đang còn hạn, thời hạn mới được cộng dồn vào ngày hết hạn hiện tại.`,
      ],
    },
    {
      id: "intellectual-property",
      heading: "4. Quyền sở hữu nội dung",
      paragraphs: [
        "Bài học, thuật toán lặp lại ngắt quãng SM-2, kho đề TOEIC, IELTS và trợ lý AI phục vụ mục đích học tập cá nhân phi thương mại. Nghiêm cấm sao chép hoặc trích xuất dữ liệu hàng loạt khi chưa có văn bản đồng ý.",
      ],
    },
    {
      id: "community-contact",
      heading: "5. Ứng xử cộng đồng và liên hệ",
      paragraphs: [
        "Học viên cần tôn trọng nhau tại phòng học nhóm và bảng tin, không spam hay gian lận đấu trường PvP. Mọi thắc mắc về điều khoản xin liên hệ qua email hỗ trợ dưới đây:",
      ],
      contactEmail: "support@xpenglish.com",
    },
  ],
};

export const PREMIUM_PRIVACY_DOC: LegalDocumentConfig = {
  key: "privacy",
  title: "Chính sách bảo mật",
  summary:
    "Cách XP English thu thập, bảo vệ và xử lý dữ liệu tài khoản học tập của bạn.",
  updatedLabel: LEGAL_UPDATED_LABEL,
  sections: [
    {
      id: "data-collected",
      heading: "1. Dữ liệu thu thập khi đăng nhập",
      paragraphs: [
        "Khi đăng nhập bằng tài khoản thường, Google hoặc Facebook, hệ thống chỉ thu thập họ tên, email và ảnh đại diện công khai bạn cấp quyền để tạo hồ sơ học tập.",
      ],
    },
    {
      id: "usage",
      heading: "2. Mục đích sử dụng dữ liệu",
      paragraphs: [
        "Dữ liệu tài khoản được dùng trực tiếp để đồng bộ quá trình học tập và kích hoạt gói Premium:",
      ],
      bullets: [
        "Lưu tiến độ từ vựng SM-2, kết quả luyện thi và điểm XP",
        "Hiển thị hồ sơ trên Bảng xếp hạng tuần và Phòng học nhóm",
        "Đối soát giao dịch VietQR và bảo vệ phiên đăng nhập",
      ],
    },
    {
      id: "security",
      heading: "3. Bảo mật và không chia sẻ dữ liệu",
      paragraphs: [
        "XP English không bán, cho thuê hay chia sẻ dữ liệu cá nhân cho bên thứ ba phục vụ quảng cáo. Mật khẩu được băm PBKDF2 và phiên đăng nhập lưu qua HTTP-Only Cookie.",
      ],
    },
    {
      id: "deletion",
      heading: "4. Kiểm soát và xóa dữ liệu",
      paragraphs: [
        "Bạn có quyền kiểm tra, chỉnh sửa thông tin cá nhân tại mục Cài đặt hoặc gửi yêu cầu xóa vĩnh viễn toàn bộ dữ liệu tài khoản qua email dưới đây:",
      ],
      contactEmail: "privacy@xpenglish.com",
    },
  ],
};

export const PREMIUM_LEGAL_DOCS: Record<LegalDocKey, LegalDocumentConfig> = {
  terms: PREMIUM_TERMS_DOC,
  privacy: PREMIUM_PRIVACY_DOC,
};
