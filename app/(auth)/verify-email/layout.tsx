import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Xác Minh Email",
  description: "Xác minh địa chỉ email tài khoản XP English (XP Voca) an toàn.",
  robots: { index: false, follow: false },
};

export default function VerifyEmailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
