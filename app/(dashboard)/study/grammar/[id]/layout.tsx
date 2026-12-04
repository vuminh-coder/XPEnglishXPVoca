import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bài Học Ngữ Pháp",
  description:
    "Học lý thuyết ngữ pháp trọng tâm và làm bài tập thực hành có gia sư AI giải thích chi tiết.",
};

export default function GrammarTopicDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
