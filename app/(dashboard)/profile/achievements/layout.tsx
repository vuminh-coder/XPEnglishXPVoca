import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thành Tựu & Huy Hiệu",
  description:
    "Khám phá bộ sưu tập huy hiệu, danh hiệu học tập và chuỗi thành tích cá nhân trên XP English.",
};

export default function ProfileAchievementsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
