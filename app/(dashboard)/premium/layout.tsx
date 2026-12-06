import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Premium",
  description:
    "Nâng cấp Premium XP English: nhân đôi XP, tặng khiên bảo vệ Streak, mở trang bị hồ sơ và cộng dồn thời hạn khi gia hạn.",
};

export default function PremiumLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
