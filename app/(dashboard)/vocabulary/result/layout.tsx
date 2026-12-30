import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tổng Kết Buổi Luyện Tập | Luyện Từ & Câu",
  description:
    "Xem kết quả chi tiết, điểm XP thưởng, độ chính xác và tiếp tục phần luyện tập kế tiếp.",
};

export default function VocabularyResultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
