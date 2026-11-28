import Link from "next/link";
import { Compass, Home, SearchX } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full bg-surface border border-theme rounded-2xl p-6 sm:p-8 shadow-sm text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-tint border border-brand-subtle flex items-center justify-center">
          <SearchX className="w-8 h-8 text-brand-text" strokeWidth={1.9} />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-black tracking-widest uppercase text-brand-text font-mono">
            Lỗi 404
          </p>
          <h1 className="text-2xl font-extrabold text-main tracking-tight font-display">
            Không tìm thấy trang này
          </h1>
          <p className="text-sm text-sub leading-relaxed">
            Đường dẫn bạn vừa truy cập có thể đã được di chuyển, đổi tên hoặc không còn tồn tại trong hệ thống XP English.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/dashboard"
            className="flex-1 h-11 px-4 rounded-xl bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95"
          >
            <Home className="w-4 h-4" />
            <span>Về Bảng Điều Khiển</span>
          </Link>
          <Link
            href="/study/listening-speaking"
            className="flex-1 h-11 px-4 rounded-xl bg-canvas-subtle hover:bg-surface-hover text-main border border-theme text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <Compass className="w-4 h-4" />
            <span>Luyện Nghe – Nói</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
