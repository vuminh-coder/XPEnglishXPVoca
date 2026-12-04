import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bạn Bè & Kết Nối",
  description:
    "Tìm kiếm, kết bạn và đồng hành học tiếng Anh mỗi ngày cùng cộng đồng học viên XP English.",
};

export default function CommunityFriendsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
