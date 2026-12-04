import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đăng Ký Tài Khoản",
  description: "Tạo tài khoản XP English (XP Voca) miễn phí để luyện từ vựng, nghe, nói và thi thử AI.",
  robots: { index: false, follow: false },
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
