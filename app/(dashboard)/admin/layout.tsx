import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản Trị Hệ Thống",
  description: "Bảng điều khiển quản trị nội dung, người dùng và hệ thống XP English.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
