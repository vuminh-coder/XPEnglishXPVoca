import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gia Sư & Hội Thoại AI",
  description:
    "Trung tâm luyện giao tiếp nhập vai cùng AI và chấm điểm phát âm, ngữ pháp theo thời gian thực.",
};

export default function AiHubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
