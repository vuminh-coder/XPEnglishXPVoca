import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chi Tiết Chủ Đề Từ Vựng",
  description:
    "Học sâu danh sách từ vựng tiếng Anh theo chủ đề kèm phát âm chuẩn, ví dụ ngữ cảnh và ghi nhớ SRS.",
};

export default function VocabularyDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
