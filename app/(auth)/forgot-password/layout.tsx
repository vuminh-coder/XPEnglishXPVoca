import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quên Mật Khẩu",
  description: "Khôi phục mật khẩu tài khoản XP English (XP Voca) an toàn qua email.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
