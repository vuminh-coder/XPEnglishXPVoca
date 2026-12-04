import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Nghe Hiểu Video",
  description:
    "Xem video phụ đề song ngữ, tra từ trực tiếp và làm bài quiz đọc hiểu - nghe hiểu.",
};

export default function ListeningSpeakingVideoComprehensionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
