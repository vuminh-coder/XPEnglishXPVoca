import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kết Quả & Chấm Bài Thi | XP English",
  description: "Bảng điểm quy đổi chính thức, lời giải chi tiết từng câu và chẩn đoán AI.",
  robots: { index: false, follow: false },
};

export default function ExamPaperResultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
