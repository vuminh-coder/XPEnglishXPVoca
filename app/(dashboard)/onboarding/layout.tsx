import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đánh Giá Năng Lực & Lộ Trình Học",
  description:
    "Kiểm tra trình độ tiếng Anh đầu vào theo chuẩn CEFR, thiết lập mục tiêu TOEIC/IELTS/Giao tiếp và khởi tạo lộ trình 30 ngày cá nhân hóa.",
};

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
