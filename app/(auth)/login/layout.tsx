import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đăng Nhập",
  description: "Đăng nhập vào tài khoản XP English (XP Voca) để đồng bộ tiến độ học tập.",
  robots: { index: false, follow: false },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
