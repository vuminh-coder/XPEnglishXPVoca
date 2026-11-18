# Danh Mục Các Trang & Routes Frontend (`/app`)

| Nhóm | Route | File Nguồn | Mô tả chức năng |
| :--- | :--- | :--- | :--- |
| **Landing & Auth** | `/` | `app/page.tsx` | Trang chủ giới thiệu nền tảng XP English & XP Voca. |
| | `/login`, `/register` | `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx` | Đăng nhập, đăng ký tài khoản & OAuth Google/Facebook. |
| | `/forgot-password` | `app/(auth)/forgot-password/page.tsx` | Khôi phục mật khẩu qua email. |
| **Tổng Quan** | `/dashboard` | `app/(dashboard)/dashboard/page.tsx` | Bảng điều khiển học tập Bento 2 cột (`7/12` & `5/12`), Biểu đồ 5 kỹ năng, Streak, Nhiệm vụ 5 đoạn màu & AI Tutor. |
| | `/analytics` | `app/(dashboard)/analytics/page.tsx` | Thống kê thời lượng kỹ năng, Ma trận hoạt động 6 tháng & Bảng xếp hạng XP. |
| | `/roadmap` | `app/(dashboard)/roadmap/page.tsx` | Lộ trình học tập 24 Unit S-Curve (144 chặng) đồng bộ tiến độ 2 chiều. |
| **Từ Vựng & Ôn Tập** | `/vocabulary` | `app/(dashboard)/vocabulary/page.tsx` | Kho 3.000+ từ vựng cốt lõi theo chủ đề CEFR A1–C2. |
| | `/myvocab` | `app/(dashboard)/myvocab/page.tsx` | Sổ tay từ vựng cá nhân đã lưu. |
| | `/review` | `app/(dashboard)/review/page.tsx` | Phòng ôn tập lặp lại ngắt quãng (Spaced Repetition SM-2). |
| **Phòng Luyện Kỹ Năng** | `/study/practice` | `app/(dashboard)/study/practice/page.tsx` | Studio luyện từ vựng & phản xạ nói 100dvh. |
| | `/study/dictation` | `app/(dashboard)/study/dictation/page.tsx` | Luyện nghe chép chính tả Audio & Video YouTube (`/audio`, `/video`). |
| | `/study/shadowing` | `app/(dashboard)/study/shadowing/page.tsx` | Luyện nói nhại giọng bản xứ AI chấm điểm 6 tiêu chí (`/audio`, `/video`). |
| | `/study/reading` | `app/(dashboard)/study/reading/page.tsx` | Phòng luyện đọc hiểu song ngữ theo cấp độ (`/study/reading/[id]`). |
| | `/study/grammar` | `app/(dashboard)/study/grammar/page.tsx` | Chuyên đề ngữ pháp tương tác (`/study/grammar/[id]`). |
| | `/study/exam-prep` | `app/(dashboard)/study/exam-prep/page.tsx` | Phòng thi thử 37 đề chuẩn TOEIC & IELTS (`/study/exam-prep/result`). |
| **Trò Chơi & Đấu Trường** | `/study/pvp` | `app/(dashboard)/study/pvp/page.tsx` | Đấu trường từ vựng 1v1 thời gian thực. |
| | `/study/word-link` | `app/(dashboard)/study/word-link/page.tsx` | Trò chơi nối từ vựng theo chặng lộ trình. |
| | `/study/sentence-builder` | `app/(dashboard)/study/sentence-builder/page.tsx` | Trò chơi ghép câu chuẩn ngữ pháp theo chủ đề. |
| | `/study/match` | `app/(dashboard)/study/match/page.tsx` | Trò chơi lật thẻ ghép cặp từ – nghĩa tốc độ. |
| **Gia Sư AI** | `/ai`, `/ai/tutor` | `app/(dashboard)/ai/tutor/page.tsx` | Gia sư tiếng Anh AI 1-on-1 giao tiếp giọng nói & sửa lỗi ngữ pháp tức thì. |
| | `/ai/conversation` | `app/(dashboard)/ai/conversation/page.tsx` | Nhập vai hội thoại AI theo tình huống thực tế (Nhà hàng, Du lịch, Phỏng vấn). |
| **Cộng Đồng & Cá Nhân** | `/community` | `app/(dashboard)/community/page.tsx` | Diễn đàn cộng đồng, Bạn bè (`/friends`), Nhóm học (`/groups`), BXH (`/leaderboard`). |
| | `/myvideo` | `app/(dashboard)/myvideo/page.tsx` | Thư viện video YouTube cá nhân hóa kèm bóc tách phụ đề song ngữ. |
| | `/shop`, `/premium` | `app/(dashboard)/shop/page.tsx`, `app/(dashboard)/premium/page.tsx` | Cửa hàng vật phẩm XP/Streak & Gói nâng cấp PRO VIP. |
| | `/profile`, `/settings` | `app/(dashboard)/profile/page.tsx`, `app/(dashboard)/settings/page.tsx` | Hồ sơ học viên, Thành tích (`/achievements`) & Cài đặt tài khoản. |
| | `/admin` | `app/(dashboard)/admin/page.tsx` | Bảng quản trị hệ thống (bảo vệ bởi RBAC `role === "ADMIN"`). |
