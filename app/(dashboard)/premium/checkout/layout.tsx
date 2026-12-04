import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thanh Toán Hội Viên Premium",
  description: "Thanh toán nâng cấp XP Premium an toàn qua chuyển khoản VietQR tự động.",
  robots: { index: false, follow: false },
};

export default function PremiumCheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
