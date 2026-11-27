import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-12 w-full border-t border-theme py-6 text-xs text-sub">
      <div className="max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="font-medium text-center sm:text-left">
          © 2026{" "}
          <span className="font-bold text-brand-text">XP English</span>
          {" | "}
          <span className="font-bold text-amber-600 dark:text-amber-400">XP Voca</span>
          . Nền tảng học tiếng Anh thông minh toàn diện.
        </p>
        <nav aria-label="Footer links" className="flex items-center gap-4 font-semibold">
          <Link href="/roadmap" className="hover:text-brand-text transition-colors">
            Lộ trình
          </Link>
          <Link href="/vocabulary" className="hover:text-brand-text transition-colors">
            Từ vựng
          </Link>
          <Link href="/privacy" className="hover:text-brand-text transition-colors">
            Bảo mật
          </Link>
          <Link href="/terms" className="hover:text-brand-text transition-colors">
            Điều khoản
          </Link>
        </nav>
      </div>
    </footer>
  );
}
