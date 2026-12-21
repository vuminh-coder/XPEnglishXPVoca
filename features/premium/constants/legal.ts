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
    "Cách XP English thu thập, bảo vệ người học mọi độ tuổi kể cả dưới 16 tuổi, xuất và xóa dữ liệu tài khoản học tập của bạn.",
  updatedLabel: LEGAL_UPDATED_LABEL,
  sections: [
    {
      id: "data-collected",
      heading: "1. Đối tượng học viên và dữ liệu thu thập",
      paragraphs: [
        "XP English mở cho mọi người ở mọi độ tuổi học tập và không giới hạn độ tuổi lúc đăng ký. Nếu bạn dưới 16 tuổi, hãy chắc rằng cha mẹ hoặc người giám hộ hợp pháp đã đồng ý trước khi tạo tài khoản và sử dụng dịch vụ.",
        "Đối với người học dưới 16 tuổi, hệ thống chỉ thu thập dữ liệu học tập tối thiểu, không công khai email và không dùng cho quảng cáo; cha mẹ hoặc người giám hộ có thể yêu cầu xuất dữ liệu JSON hoặc xóa tài khoản bất kỳ lúc nào. Khi đăng nhập bằng tài khoản thường, Google hoặc Facebook, hệ thống thu thập họ tên, email, ảnh đại diện bạn cấp quyền cùng dữ liệu tiến độ học và lịch sử đơn thanh toán.",
      ],
    },
    {
      id: "usage",
      heading: "2. Mục đích sử dụng dữ liệu và xác nhận thanh toán",
      paragraphs: [
        "Dữ liệu tài khoản được dùng trực tiếp để đồng bộ quá trình học tập và kích hoạt gói Premium:",
      ],
      bullets: [
        "Lưu tiến độ từ vựng SM-2, kết quả luyện thi và điểm XP",
        "Hiển thị hồ sơ trên Bảng xếp hạng tuần và Phòng học nhóm",
        "Ghi nhận xác nhận từ 18 tuổi trở lên hoặc được cha mẹ, người giám hộ đồng ý khi tạo đơn thanh toán, đối soát giao dịch và bảo vệ phiên đăng nhập",
      ],
    },
    {
      id: "security",
      heading: "3. Bảo mật và không chia sẻ dữ liệu",
      paragraphs: [
        "XP English không bán, cho thuê hay chia sẻ dữ liệu cá nhân cho bên thứ ba phục vụ quảng cáo. Mật khẩu được băm PBKDF2 và phiên đăng nhập lưu qua HTTP-Only Cookie kèm cơ chế thu hồi tức thì.",
      ],
    },
    {
      id: "deletion",
      heading: "4. Xuất dữ liệu, xóa tài khoản và lưu trữ kế toán",
      paragraphs: [
        "Bạn có thể tự tải xuống toàn bộ dữ liệu cá nhân dưới định dạng JSON (Xuất dữ liệu) hoặc xóa vĩnh viễn tài khoản ngay tại mục Cài đặt mà không phụ thuộc trạng thái xác minh email. Khi xóa, toàn bộ hồ sơ, tiến độ, từ vựng, lịch sử chat AI bị xóa cứng và token phiên cũ bị vô hiệu hóa ngay.",
        "Riêng bản ghi đơn thanh toán được giữ lại ở dạng ẩn danh (gỡ liên kết userId, chỉ giữ số tiền, mã đơn và trạng thái) vì lý do kế toán và đối soát. Nếu xóa tài khoản khi gói Premium còn hạn, quyền lợi còn lại sẽ chấm dứt vĩnh viễn và hệ thống không hoàn tiền tự động. Mọi thắc mắc xin gửi về:",
      ],
      contactEmail: "privacy@xpenglish.com",
    },
  ],
};

export const PREMIUM_LEGAL_DOCS: Record<LegalDocKey, LegalDocumentConfig> = {
  terms: PREMIUM_TERMS_DOC,
  privacy: PREMIUM_PRIVACY_DOC,
};
