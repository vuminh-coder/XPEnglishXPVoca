import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kết Quả Thi Thử TOEIC & IELTS",
  description: "Báo cáo điểm thi quy đổi, phân tích chi tiết từng câu và chẩn đoán năng lực AI.",
  robots: { index: false, follow: false },
};

export default function ExamPrepResultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
