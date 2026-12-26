import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện Từ & Câu | Kho Từ Vựng",
  description:
    "Học từ vựng, Nối từ, Ghép câu và Gia sư AI Coach trên 215 chủ đề CEFR A1-C2 theo lộ trình cá nhân hóa.",
};

export default function VocabularyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
