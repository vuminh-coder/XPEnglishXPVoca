# Danh Mục API Endpoints Backend (`/app/api`)

| Phân hệ | Endpoint | Phương thức | Mô tả |
| :--- | :--- | :--- | :--- |
| **Xác thực (`auth`)** | `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/refresh` | `POST`, `GET` | Xác thực JWT, làm mới phiên và quản lý thông tin tài khoản. |
| | `/api/auth/google`, `/api/auth/facebook` | `GET` | Đăng nhập OAuth2 qua Google và Facebook. |
| **Dashboard & Hồ sơ** | `/api/dashboard/overview` | `GET` | Hợp nhất dữ liệu Check-in, Nhiệm vụ ngày, Kế hoạch học và Thời lượng 5 kỹ năng qua `Promise.all()`. |
| | `/api/user/daily-checkin` | `POST` | Điểm danh nhận thưởng XP/Vàng, cập nhật chuỗi Streak theo múi giờ `Asia/Ho_Chi_Minh`. |
| | `/api/user/challenges`, `/api/user/challenges/claim` | `GET`, `POST` | Lấy danh sách nhiệm vụ ngày và nhận thưởng hoàn thành nhiệm vụ. |
| | `/api/user/analytics`, `/api/user/skill-practice` | `GET`, `POST` | Thống kê dữ liệu biểu đồ sóng âm và ma trận hoạt động 6 tháng. |
| **Lộ trình & Từ vựng** | `/api/roadmap/progress` | `GET`, `POST` | Đồng bộ tiến độ 144 chặng lộ trình S-Curve (`completedStepIds`, `stepSessions`, `checkpointScores`). |
| | `/api/vocabulary`, `/api/vocabulary/themes`, `/api/user/vocab/review-submit` | `GET`, `POST` | Truy vấn kho từ vựng và cập nhật thuật toán lặp lại ngắt quãng SM-2. |
| | `/api/dictionary/lookup`, `/api/dictionary/deep-lookup` | `GET`, `POST` | Tra từ điển 1-chạm kèm phân tích từ gốc, IPA và ví dụ ngữ cảnh. |
| **Gia sư AI & Giọng nói** | `/api/ai/chat`, `/api/ai/tutor`, `/api/ai/pronunciation`, `/api/ai/grammar`, `/api/ai/writing` | `POST` | Các động cơ Gemini AI cho Hỏi đáp nhanh, Gia sư 1-on-1, Chấm phát âm và Sửa ngữ pháp. |
| | `/api/tts` | `GET`, `POST` | Tổng hợp giọng đọc tiếng Anh bản xứ (Text-to-Speech). |
| **Nghe, Đọc & YouTube** | `/api/listening/lessons`, `/api/listening/evaluate-speech`, `/api/reading/[id]/submit` | `GET`, `POST` | Dữ liệu bài nghe/đọc và chấm điểm phát âm Shadowing. |
| | `/api/youtube/captions`, `/api/youtube/subtitles/tracks`, `/api/youtube/subtitles/proxy` | `GET`, `POST` | Bóc tách phụ đề YouTube đa tầng chống bịa nội dung và Proxy vượt CORS an toàn. |
| **Thi thử, PvP & Cửa hàng** | `/api/exams`, `/api/exams/attempts`, `/api/pvp/room`, `/api/shop/purchase`, `/api/leaderboard` | `GET`, `POST` | Đề thi chuẩn TOEIC/IELTS, Phòng đấu 1v1, Mua vật phẩm nguyên tử và Bảng xếp hạng. |
