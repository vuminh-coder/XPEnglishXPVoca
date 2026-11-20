import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đánh Giá Buổi Hội Thoại AI",
  description:
    "Bảng điểm phản xạ giao tiếp AI theo mục tiêu tình huống, chuẩn ngữ pháp, từ vựng và gợi ý diễn đạt bản xứ.",
};

export default function AiConversationResultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
