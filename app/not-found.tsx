import Link from "next/link";
import { Compass, Home, SearchX } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full bg-surface border border-theme rounded-2xl p-6 sm:p-8 text-left space-y-5">
        <div className="w-12 h-12 rounded-xl bg-brand-tint border border-brand-subtle flex items-center justify-center">
          <SearchX className="w-6 h-6 text-brand-text" strokeWidth={1.9} />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-main tracking-tight font-display">
            Không tìm thấy trang (404)
          </h1>
          <p className="text-sm text-sub leading-relaxed">
            Đường dẫn bạn vừa mở không còn tồn tại hoặc đã được chuyển sang địa chỉ khác. Chọn một lối vào bên dưới để học tiếp.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <Link
            href="/dashboard"
            className="flex-1 h-11 px-4 rounded-lg bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Về trang học chính</span>
          </Link>
          <Link
            href="/study/listening-speaking"
            className="flex-1 h-11 px-4 rounded-lg bg-canvas-subtle hover:bg-surface-hover text-main border border-theme text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Compass className="w-4 h-4" />
            <span>Luyện nghe nói</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
