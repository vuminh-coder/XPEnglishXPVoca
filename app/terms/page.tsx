import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { getPublicSupportEmail } from "@/infrastructure/config/contactConfig";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Điều Khoản Dịch Vụ (Terms of Service) - XP English | XP Voca",
  description: "Điều khoản sử dụng dịch vụ và quy định nền tảng học tập tiếng Anh XP English | XP Voca.",
};

export default function TermsPage() {
  const supportEmail = getPublicSupportEmail();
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
          <span className="text-xs text-sub font-mono">Cập nhật: Tháng 8/2026</span>
        </div>

        {/* Title */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-tint text-brand-text rounded-xl text-xs font-bold border border-brand-subtle shadow-2xs">
            <ShieldCheck className="w-4 h-4" /> Điều Khoản Dịch Vụ
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-main">
            Quy Định & Điều Khoản Sử Dụng Nền Tảng XP English | XP Voca
          </h1>
          <p className="text-xs sm:text-sm text-sub leading-relaxed font-medium">
            Vui lòng đọc kỹ các điều khoản này trước khi đăng ký tài khoản và trải nghiệm các dịch vụ học tập trên nền tảng của chúng tôi.
          </p>
        </div>

        {/* Content sections */}
        <div className="p-4 sm:p-8 bg-surface border border-theme rounded-2xl shadow-md space-y-6 text-xs sm:text-sm leading-relaxed text-sub">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 1. Chấp Thuận Điều Khoản
            </h2>
            <p>
              Bằng việc truy cập hoặc sử dụng trang web XP English | XP Voca, bạn đồng ý tuân thủ toàn bộ các quy định và điều khoản được nêu tại đây. Nếu bạn không đồng ý với bất kỳ phần nào, vui lòng ngừng sử dụng dịch vụ.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 2. Tài Khoản Học Viên & Bảo Mật
            </h2>
            <p>
              Người dùng có trách nhiệm bảo mật thông tin đăng nhập cá nhân (Email, Mật khẩu hoặc tài khoản liên kết Google/Facebook). Mọi hoạt động phát sinh từ tài khoản của bạn sẽ do bạn chịu trách nhiệm. Chúng tôi không yêu cầu bạn cung cấp mật khẩu qua bất kỳ kênh hỗ trợ nào.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 3. Quyền Sở Hữu Trí Tuệ & Nội Dung
            </h2>
            <p>
              Tất cả tài liệu bài học, thuật toán Spaced Repetition, kho đề thi TOEIC/IELTS và hệ thống phân tích AI thuộc quyền sở hữu của XP English | XP Voca. Người dùng được cấp quyền truy cập phục vụ mục đích học tập cá nhân phi thương mại. Nghiêm cấm sao chép, trích xuất dữ liệu hàng loạt nhằm mục đích thương mại khi chưa có sự đồng ý bằng văn bản.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 4. Quy Tắc Ứng Xử Cộng Đồng
            </h2>
            <p>
              Trong các phòng học nhóm (Study Rooms), bảng tin cộng đồng (Community Feed) và nhóm thảo luận, học viên cần tôn trọng lẫn nhau. Nghiêm cấm các hành vi phát ngôn thù hận, quấy rối, gian lận trong đấu trường PvP hoặc spam tin nhắn quảng cáo.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 5. Liên Hệ Hỗ Trợ
            </h2>
            {supportEmail ? (
              <p>
                Nếu bạn có bất kỳ thắc mắc hoặc yêu cầu hỗ trợ nào về điều khoản dịch vụ, vui lòng liên hệ qua email quản trị hệ thống tại:{" "}
                <a href={`mailto:${supportEmail}`} className="font-bold text-brand-text hover:underline">
                  {supportEmail}
                </a>
                .
              </p>
            ) : (
              <p>
                Kênh email hỗ trợ chính thức hiện đang được cập nhật theo tên miền xác thực của hệ thống. Vui lòng kiểm tra thông báo trong tài khoản hoặc quay lại sau khi kênh liên hệ được công bố.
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
