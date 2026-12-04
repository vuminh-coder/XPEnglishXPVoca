import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Nghe - Nói Video Studio",
  description:
    "Luyện chép chính tả và nhại âm song ngữ qua các video tiếng Anh thực tế.",
};

export default function ListeningSpeakingVideoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
