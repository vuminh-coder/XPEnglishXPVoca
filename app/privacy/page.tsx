import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, CheckCircle2, AlertTriangle } from "lucide-react";
import { getPublicPrivacyEmail } from "@/infrastructure/config/contactConfig";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Chính Sách Quyền Riêng Tư (Privacy Policy) - XP English | XP Voca",
  description:
    "Chính sách quyền riêng tư cho người học mọi độ tuổi, xử lý dữ liệu người dưới 16 tuổi, xác nhận đủ 18 tuổi khi thanh toán, xuất dữ liệu JSON, xóa tài khoản và lưu trữ giao dịch ẩn danh tại XP English | XP Voca.",
};

export default function PrivacyPolicyPage() {
  const privacyEmail = getPublicPrivacyEmail();
  return (
    <div className="min-h-[100dvh] bg-canvas text-main py-8 sm:py-14 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 pb-5 border-b border-theme">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="min-h-[2.25rem] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface border border-theme border-b-2 border-b-theme-strong text-xs font-bold text-brand-text hover:bg-surface-hover transition-all active:translate-y-[1px] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" /> Quay lại trang chủ
            </Link>
          </div>
          <span className="text-xs text-sub font-mono">Cập nhật: Tháng 12/2026</span>
        </div>

        {/* Title */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-tint text-brand-text rounded-xl text-xs font-bold border border-brand-subtle shadow-2xs">
            <ShieldCheck className="w-4 h-4" /> Chính Sách Bảo Mật Quyền Riêng Tư
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-main">
            Chính Sách Quyền Riêng Tư (Privacy Policy)
          </h1>
          <p className="text-xs sm:text-sm text-sub leading-relaxed font-medium">
            XP English | XP Voca cam kết minh bạch trong việc thu thập, sử dụng, bảo vệ, xuất và xóa vĩnh viễn dữ liệu cá nhân của học viên.
          </p>
        </div>

        {/* Content sections in Agency Stage Card */}
        <div className="p-4 sm:p-8 bg-surface border border-theme rounded-2xl shadow-md space-y-6 text-xs sm:text-sm leading-relaxed text-sub">
          <section className="space-y-2.5">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 1. Phạm Vi Người Dùng &amp; Bảo Vệ Học Viên Dưới 16 Tuổi
            </h2>
            <p>
              Nền tảng XP English | XP Voca mở cho <strong className="text-main">mọi người ở mọi độ tuổi</strong> học tiếng Anh miễn phí và không chặn đăng ký theo độ tuổi. Khi tạo tài khoản, nếu bạn <strong className="text-main">dưới 16 tuổi</strong>, hãy chắc rằng cha mẹ hoặc người giám hộ hợp pháp đã đồng ý cho bạn tham gia học tập trên nền tảng.
            </p>
            <p>
              <strong className="text-main">Cách xử lý đối với người học dưới 16 tuổi:</strong> Hệ thống chỉ lưu các thông tin tối thiểu để đồng bộ bài học, không công khai địa chỉ email cho người dùng khác và không sử dụng dữ liệu vào mục đích quảng cáo. Cha mẹ hoặc người giám hộ có quyền kiểm tra, tải xuống bản sao JSON (<strong className="text-main">Xuất dữ liệu</strong>) hoặc yêu cầu xóa vĩnh viễn tài khoản của người dưới 16 tuổi bất kỳ lúc nào ngay tại trang Cài đặt hoặc qua kênh liên hệ quyền riêng tư.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 2. Dữ Liệu Thu Thập &amp; Xác Minh Email
            </h2>
            <p>
              Hệ thống chỉ thu thập các thông tin cần thiết để vận hành tài khoản học tập:
            </p>
            <div className="p-4 bg-canvas-subtle rounded-xl border border-theme space-y-2 text-xs font-medium text-sub">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-main">Thông tin tài khoản:</strong> Họ tên, email, tên người dùng và ảnh đại diện (do bạn nhập hoặc cấp quyền qua Google/Facebook). Email được xác minh qua liên kết bảo mật (hoặc tự động ghi nhận nếu tài khoản OAuth đã được nhà cung cấp xác minh).
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-main">Dữ liệu học tập:</strong> Từ vựng SM-2, điểm XP, chuỗi Streak, bài thi TOEIC/IELTS, lộ trình học, bài nghe/đọc, lịch sử hội thoại AI và tin nhắn phòng học.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-main">Thông tin thanh toán:</strong> Mã đơn, tên gói, số tiền, trạng thái và thời điểm thanh toán nhằm đối soát nâng cấp Premium (không lưu số thẻ ngân hàng).
                </span>
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 3. Mục Đích Sử Dụng, Xác Nhận Thanh Toán &amp; Cam Kết Bảo Mật
            </h2>
            <p>
              Chúng tôi không bán, cho thuê hoặc chia sẻ dữ liệu cá nhân của học viên cho bên thứ ba phục vụ quảng cáo. Mật khẩu được băm một chiều bằng PBKDF2 (HMAC-SHA512), phiên đăng nhập lưu bằng HTTP-Only Cookie JWT kèm cơ chế thu hồi tức thì phía máy chủ. Khi tạo đơn thanh toán gói Premium, người dùng bắt buộc xác nhận đã từ <strong className="text-main">18 tuổi trở lên</strong> hoặc đã được cha mẹ, người giám hộ đồng ý mua gói; bằng chứng đồng ý (thời điểm, mã đơn) được lưu lại để đối soát giao dịch. Việc xác minh email vẫn được giữ qua thông báo nhắc nhở để bảo vệ tài khoản và xác thực các thay đổi nhạy cảm như đổi email.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 4. Quyền Xuất Dữ Liệu &amp; Xóa Tài Khoản Vĩnh Viễn
            </h2>
            <p>
              Bạn luôn nắm quyền chủ động đối với dữ liệu của mình ngay trong trang{" "}
              <Link href="/settings" className="font-bold text-brand-text hover:underline">
                Cài đặt
              </Link>
              :
            </p>
            <div className="p-4 bg-canvas-subtle rounded-xl border border-theme space-y-2.5 text-xs font-medium text-sub">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-main">Xuất dữ liệu cá nhân (JSON):</strong> Nhấn nút &ldquo;Xuất dữ liệu&rdquo; để tải bản sao toàn bộ hồ sơ, tiến độ học tập, từ vựng, lịch sử chat AI và đơn thanh toán của riêng bạn dưới định dạng JSON (loại bỏ hoàn toàn mật khẩu băm và token bí mật).
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-main">Xóa tài khoản &amp; dữ liệu cá nhân:</strong> Nhấn &ldquo;Xóa tài khoản&rdquo; và xác thực lại (bằng mật khẩu hiện tại, hoặc cụm từ xác nhận với tài khoản Google/Facebook không có mật khẩu). Quyền xóa tài khoản luôn khả dụng kể cả khi email chưa được xác minh. Hệ thống sẽ xóa cứng hồ sơ, toàn bộ tiến độ, từ vựng, lịch sử chat AI, dữ liệu lưu trên trình duyệt và thu hồi ngay phiên JWT; nhóm học hoặc phòng học có thành viên khác sẽ được chuyển quyền quản trị trước khi xóa.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-main">Lưu trữ giao dịch ẩn danh vì lý do kế toán &amp; gói Premium còn hạn:</strong> Để tuân thủ nghĩa vụ kế toán, thuế và đối soát giao dịch, các bản ghi đơn thanh toán được giữ lại ở dạng <strong className="text-main">ẩn danh</strong> (gỡ bỏ hoàn toàn liên kết tài khoản `userId`, chỉ giữ mã đơn, số tiền, trạng thái và thời điểm); nhật ký kiểm toán bảo mật cũng được xóa hoặc ẩn danh thông tin định danh cá nhân. Nếu tài khoản còn gói Premium đang hiệu lực tại thời điểm xóa, quyền lợi còn lại sẽ mất vĩnh viễn và hệ thống <strong className="text-main">không hoàn tiền tự động</strong>.
                </span>
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 5. Liên Hệ Về Quyền Riêng Tư
            </h2>
            {privacyEmail ? (
              <p>
                Nếu cần hỗ trợ thêm về quyền riêng tư hoặc khiếu nại dữ liệu, bạn có thể liên hệ trực tiếp qua trang Cài đặt hoặc email:{" "}
                <a href={`mailto:${privacyEmail}`} className="font-bold text-brand-text hover:underline">
                  {privacyEmail}
                </a>
                .
              </p>
            ) : (
              <p>
                Bạn có thể trực tiếp thực hiện xuất dữ liệu JSON hoặc xóa tài khoản bất kỳ lúc nào trong phần Cài đặt tài khoản của mình.
              </p>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-sub font-medium">
          © 2026 XP English | XP Voca. Đã bảo lưu mọi quyền.
        </div>
      </div>
    </div>
  );
}
