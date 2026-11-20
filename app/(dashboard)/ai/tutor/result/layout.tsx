import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đánh Giá Buổi Luyện Nói AI",
  description:
    "Bảng điểm đánh giá phản xạ nói tiếng Anh 1-1: Chi tiết phát âm, ngữ pháp, diễn đạt tự nhiên và nhận xét từ huấn luyện viên AI.",
};

export default function AiTutorResultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
