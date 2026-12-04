import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nghe Hiểu & Chép Chính Tả Video",
  description:
    "Phòng nghe hiểu video tương tác kết hợp phụ đề song ngữ và câu hỏi kiểm tra AI.",
};

export default function DictationVideoComprehensionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
