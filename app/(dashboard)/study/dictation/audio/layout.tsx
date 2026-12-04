import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Nghe Chép Chính Tả Audio",
  description:
    "Phòng luyện Dictation từng câu theo file audio bản xứ giúp tăng khả năng bắt âm chuẩn xác.",
};

export default function DictationAudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
