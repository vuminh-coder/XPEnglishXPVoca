import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Nghe – Nói (Dictation & Shadowing)",
  description:
    "Trung tâm Luyện Nghe – Nói tiếng Anh hợp nhất: Nghe chép chính tả (Dictation) và Nhại âm chấm điểm phát âm AI (Shadowing) trên cùng một bài học.",
};

export default function ListeningSpeakingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
