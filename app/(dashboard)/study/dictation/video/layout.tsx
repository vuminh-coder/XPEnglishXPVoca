import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Nghe Chép Chính Tả Video",
  description:
    "Luyện Dictation qua video ngắn kèm phụ đề song ngữ và chấm điểm chính xác từng từ.",
};

export default function DictationVideoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
