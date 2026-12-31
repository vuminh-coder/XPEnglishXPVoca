import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Làm Bài Thi Thử | XP English",
  description: "Không gian làm bài thi thử chuẩn quốc tế TOEIC & IELTS với đồng hồ đếm ngược và phiếu trả lời trực quan.",
};

export default function ExamPaperDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
