import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gói Hội Viên Cao Cấp (Premium VIP)",
  description:
    "Nâng cấp gói hội viên Premium: Hệ số X2 XP hoạt động học tập, tặng Khiên bảo vệ Streak, trang bị Cú Vàng và huy hiệu PRO.",
};

export default function PremiumLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
