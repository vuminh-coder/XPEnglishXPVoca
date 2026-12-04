import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Đọc Hiểu",
  description:
    "Phòng luyện đọc hiểu song ngữ tích hợp tra từ sâu, nghe phát âm và câu hỏi kiểm tra trắc nghiệm.",
};

export default function ReadingPassageDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
