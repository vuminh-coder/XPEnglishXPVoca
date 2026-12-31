import type { Metadata } from "next";
import MyVideoPage from "../page";

export const metadata: Metadata = {
  title: "Xem Video | Video Của Tôi (My Videos)",
  description:
    "Học tiếng Anh qua video YouTube với phụ đề song ngữ, chép chính tả, luyện phát âm và bộ thẻ từ vựng AI.",
};

export default function MyVideoWatchPage() {
  return <MyVideoPage />;
}
