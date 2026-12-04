import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nhóm Học Tập",
  description:
    "Tham gia nhóm học tập cùng bạn bè, chia sẻ mục tiêu và thi đua XP hàng tuần.",
};

export default function CommunityGroupsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
