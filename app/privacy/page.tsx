import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, CheckCircle2 } from "lucide-react";
import { getPublicPrivacyEmail } from "@/infrastructure/config/contactConfig";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Chính Sách Quyền Riêng Tư (Privacy Policy) - XP English | XP Voca",
  description: "Chính sách bảo mật quyền riêng tư và cam kết bảo vệ dữ liệu học viên nền tảng XP English | XP Voca.",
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
          <span className="text-xs text-sub font-mono">Cập nhật: Tháng 8/2026</span>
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
            XP English | XP Voca cam kết tôn trọng và bảo vệ tuyệt đối quyền riêng tư cũng như dữ liệu cá nhân của mọi học viên trên toàn cầu.
          </p>
        </div>

        {/* Content sections in Agency Stage Card */}
        <div className="p-4 sm:p-8 bg-surface border border-theme rounded-2xl shadow-md space-y-6 text-xs sm:text-sm leading-relaxed text-sub">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 1. Dữ Liệu Thu Thập Khi Đăng Nhập
            </h2>
            <p>
              Khi bạn sử dụng tính năng Đăng nhập bằng Google hoặc Facebook trên XP English, hệ thống chỉ thu thập các thông tin công khai cơ bản được bạn đồng ý cấp quyền: Họ tên, Địa chỉ Email công khai và Ảnh đại diện (Avatar) để thiết lập hồ sơ học tập cá nhân.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 2. Mục Đích Sử Dụng Dữ Liệu
            </h2>
            <p>
              Dữ liệu của bạn được thu thập nhằm mục đích phục vụ trực tiếp quá trình học tập:
            </p>
            <div className="p-4 bg-canvas-subtle rounded-xl border border-theme space-y-2 text-xs font-medium text-sub">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Lưu trữ tiến độ từ vựng Spaced Repetition, kết quả luyện thi TOEIC/IELTS và điểm thưởng XP.</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Hiển thị tên và ảnh đại diện trên Bảng Xếp Hạng tuần và Phòng Học Nhóm (Study Rooms).</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Bảo mật phiên đăng nhập và hỗ trợ khôi phục mật khẩu tài khoản khi cần thiết.</span>
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 3. Cam Kết Bảo Mật & Không Chia Sẻ Dữ Liệu
            </h2>
            <p>
              Chúng tôi cam kết tuyệt đối không bán, cho thuê hoặc chia sẻ dữ liệu cá nhân của học viên cho bất kỳ bên thứ ba nào vì mục đích quảng cáo hoặc tiếp thị. Toàn bộ mật khẩu được mã hóa một chiều bằng thuật toán PBKDF2 (HMAC-SHA512) và token JWT được lưu trữ an toàn trong HTTP-Only Cookie.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-main flex items-center gap-2 font-display">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" /> 4. Quyền Kiểm Soát & Yêu Cầu Xóa Dữ Liệu (Data Deletion)
            </h2>
            {privacyEmail ? (
              <p>
                Bạn có toàn quyền kiểm tra, chỉnh sửa hoặc yêu cầu xóa vĩnh viễn toàn bộ dữ liệu tài khoản bất kỳ lúc nào tại mục Cài đặt hoặc gửi yêu cầu xóa dữ liệu tới địa chỉ email:{" "}
                <a href={`mailto:${privacyEmail}`} className="font-bold text-brand-text hover:underline">
                  {privacyEmail}
                </a>
                .
              </p>
            ) : (
              <p>
                Bạn có toàn quyền kiểm tra, chỉnh sửa hoặc yêu cầu xóa vĩnh viễn toàn bộ dữ liệu tài khoản bất kỳ lúc nào trực tiếp tại mục Cài đặt của tài khoản.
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
