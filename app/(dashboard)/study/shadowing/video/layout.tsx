import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Nhại Âm Video Studio",
  description:
    "Luyện Shadowing trực tiếp trên video bản xứ kèm phân tích độ khớp phát âm từng câu.",
};

export default function ShadowingVideoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
