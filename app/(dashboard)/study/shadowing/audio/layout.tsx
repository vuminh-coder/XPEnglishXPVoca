import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Nhại Âm Audio Studio",
  description:
    "Luyện Shadowing qua bài nghe audio giúp cải thiện ngữ điệu, nối âm và phản xạ nói.",
};

export default function ShadowingAudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
