import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Nghe - Nói Audio Studio",
  description:
    "Luyện chép chính tả và nhại âm với các bài audio tiếng Anh chuẩn bản xứ.",
};

export default function ListeningSpeakingAudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
