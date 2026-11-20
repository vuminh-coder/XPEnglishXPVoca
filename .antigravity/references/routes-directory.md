# Tài Liệu Tra Cứu: Danh Mục Routes Frontend (`/app`)

> **`[khi cần tra]`** — Đối chiếu trực tiếp từ cây thư mục `app/` thực tế, `next.config.ts` và thông số thiết kế trong `README.md`. Mọi route trong `(dashboard)` & `(auth)` đều trang bị `loading.tsx` (trừ vài route tĩnh đơn giản như `/onboarding`, `/study/match`, `/privacy`, `/terms`).

---

## 1. Public & Auth Routes
| Route | Mục Đích | Ghi Chú Kỹ Thuật & Skeleton |
|:---|:---|:---|
| `/` | Trang chủ Landing Page | Hero Flashcard Wanderlust, 5 Thẻ Bento SRS/PvP/AI, 1:1 `app/loading.tsx`. |
| `/privacy`, `/terms` | Chính sách bảo mật & Điều khoản | Trang tĩnh nội dung pháp lý. |
| `/login` | Đăng nhập (Email, Google, Facebook OAuth 2.0) | CSRF 32-byte cookie `state`, Strength/Caps Lock UX, `app/(auth)/login/loading.tsx`. |
| `/register` | Đăng ký tài khoản mới | Thước đo độ mạnh mật khẩu 4 mức, khớp mật khẩu tức thì, `loading.tsx`. |
| `/forgot-password` | Khôi phục & đặt lại mật khẩu 3 bước | Email -> Cooldown 60s -> `?token=...` reset, `loading.tsx`. |

---

## 2. Dashboard, Tiến Độ & Cá Nhân Hóa
| Route | Mục Đích | Ghi Chú Kỹ Thuật |
|:---|:---|:---|
| `/dashboard` | Trung tâm chỉ huy học tập | Grid 12 cột Bento (Hero, MissionDeck, Check-in Emerald CTA StreakStudio, SkillChart 5 kỹ năng, DailyQuests, Wide Leaderboard), SWR Frame-0 + Rollback, ẩn `AppTopHeader` Desktop (`lg:hidden`), 1:1 `loading.tsx`. |
| `/analytics` | Thống kê chuyên sâu & BXH XP | Tab "Hoạt động" (168 ô Heatmap 6 tháng + 2 biểu đồ Interval Bucketing 30 ngày) & Tab "Bảng xếp hạng XP" (Podium Top 3 khớp đáy `0px Delta`), ẩn `AppTopHeader` Desktop (`lg:hidden`). |
| `/roadmap` | Lộ trình Duolingo S-Curve 24 Unit / 144 chặng | Sticky Banner theo `?unit=N` (`unitScrollSpy.ts`), Guide modal Portal `z-[500]`, Goal-Setting Form, ẩn `AppTopHeader` Desktop (`lg:hidden`). |
| `/onboarding` | Khảo sát & thiết lập mục tiêu ban đầu | Trích chọn trình độ CEFR & mục tiêu TOEIC/IELTS. |

---

## 3. Phân Hệ Luyện Tập (`/study/*`)
| Route | Mục Đích | Ghi Chú Kỹ Thuật |
|:---|:---|:---|
| `/study` | Trung tâm tổng hợp phân hệ Luyện tập | Hub điều hướng nhanh các phòng học + `loading.tsx`. |
| `/study/dictation` | Trang gốc Chép chính tả (2 nhánh Audio/Video) | Phân giải `?id=` đồng bộ qua `lessonIdHelper.ts`, ẩn `BottomNav` khi vào Studio. |
| `/study/dictation/audio` | Kho & Phòng Audio Dictation (122 bài / 1.285+ câu) | Carousel 4 bài/hàng, Single-Row Track `scrollTo({ left })`, `0px window.scrollY`, ẩn `AppTopHeader` Desktop (`lg:hidden`). |
| `/study/dictation/video` | Kho & Phòng Video Dictation (48 trích đoạn phim & 19+ bài) | Tích hợp "+ Đề xuất video", "Thêm Video YouTube" (Auto CC / SRT / Transcript), `VideoCinemaFrame` 16:9 Theater Mode. |
| `/study/dictation/video/comprehension/[id]` | Phòng đọc hiểu ngữ cảnh video song ngữ | Tách riêng phòng câu hỏi theo ngữ cảnh từng video + `loading.tsx`. |
| `/study/shadowing` | Phòng Luyện Nói Nhại Âm Shadowing | WebRTC VAD mic, ma trận AI 6 tiêu chí, ẩn `Accent` switcher cho Studio Nói. |
| `/study/shadowing/audio` | Kho & Phòng Audio Shadowing | Đồng bộ câu mẫu & từ vựng `wordTimings` theo thời gian thực. |
| `/study/shadowing/video` | Kho & Phòng Video Shadowing | Đồng bộ karaoke theo phụ đề YouTube & Video catalog. |
| `/study/reading` | Kho 40 bài đọc học thuật Master Edition | Carousel 4 bài/hàng A1–A2 & B1–C2, ẩn `AppTopHeader` Desktop (`lg:hidden`). |
| `/study/reading/[id]` | Dual-Pane Reading Studio (60/40) | Trình đọc song ngữ, 1-Click Lexicon + 5 câu trắc nghiệm/bài, tự thu gọn Sidebar. |
| `/study/practice` | Vocabulary Practice Studio `100dvh` | 25 câu ngẫu nhiên API, 4 chế độ (Quiz, 3D Flashcard, Writing, Speaking), Rule 18 CTA. |
| `/study/exam-prep` | Đấu trường Thi thử 39 đề ETS/IELTS & AI Generator | 3 chế độ Hub / Live Test / Review Studio, điểm nhấn Rose `#f43f5e`, ẩn Global Chatbot. |
| `/study/exam-prep/result` | Báo cáo & Giải thích chi tiết sau bài thi | Radial Gauge, phân tích theo Part, Diagnostic Studio. |
| `/study/grammar`, `/study/grammar/[id]` | Hệ thống 60 chuyên đề Ngữ pháp AI & Bài tập | Bộ lọc trình độ, bài giảng tương tác & lưu tiến độ PostgreSQL. |
| `/study/games` | Mini-Games Từ Vựng (3x3 Grid: Word Scramble, Memory Match, Wordle...) | Z-index phân tầng chuẩn, chống che deck selector, 0ms `gameCatalogStore` SWR. |
| `/study/match`, `/study/word-link`, `/study/sentence-builder` | Các chế độ luyện ghép từ, nối từ & ghép câu | Liên kết tab phụ từ `Luyện từ vựng` / `Mini-Games`. |
| `/study/pvp` | Đấu trường 1v1 PvP Live | Phòng mã 5 chữ số, mạng sinh mệnh Cherry Rose, giới hạn trần server 50 XP. |
| `/study/rooms` | Phòng học & Voice Chat nhóm WebRTC | Kết nối peer-to-peer Voice Channel + `roomQuizBank` + chat phòng. |

---

## 4. Thư Viện Từ Vựng, Video Cá Nhân & AI Studios
| Route | Mục Đích | Ghi Chú Kỹ Thuật |
|:---|:---|:---|
| `/vocabulary` | Kho từ vựng kép A1–A2 (60 chủ đề) & B1–C2 (155 chủ đề) | Segmented Level Switcher 0ms, Live Search, 4 Bento Stats. |
| `/vocabulary/[id]` | Phòng học chủ đề từ vựng 4 chế độ | Flashcard 3D, List View, Quiz Arena, AI Coach Tutor. |
| `/myvocab` | Sổ tay từ vựng cá nhân | Đồng bộ bookmark CSDL & hàng đợi SM-2. |
| `/review` | Phòng ôn tập Spaced Repetition SM-2 | Quản lý lịch ôn theo ngày (`Asia/Ho_Chi_Minh`) & `ensureVocabularyExists`. |
| `/myvideo` | YouTube Video Learner & AI Flashcard Studio | Audio Anticipation `+0.4s`, Zero-Time Deadlock, Smart Combobox chủ đề, SR/VTT/Auto CC + Flashcard/Quiz extractor. |
| `/ai` | Trung tâm AI Tổng hợp | Hub truy cập nhanh các công cụ AI học tập. |
| `/ai/tutor` | Gia sư Tiếng Anh AI 1-on-1 (Voice & Grammar) | Borderless chat canvas, sửa lỗi ngữ pháp tức thì, 1-Click `deepDictionary` lemma lookup, nút `Chấm điểm` điều hướng sang `/ai/tutor/result`. |
| `/ai/tutor/result` | Trang Đánh Giá Buổi Luyện Nói AI 1-on-1 (`?sessionId=...`) | Bảng điểm phản xạ, phát âm, độ trôi chảy, ngữ pháp, ghi chú sửa lỗi, transcript và nhận xét của gia sư bản xứ (0ms local snapshot + DB `/api/ai/sessions` fallback). |
| `/ai/conversation` | Luyện giao tiếp AI theo tình huống (CEFR) | Borderless chat canvas, thanh gợi ý inline, slim utility rail 288px–304px, nút `Chấm điểm` điều hướng sang `/ai/conversation/result`. |
| `/ai/conversation/result` | Trang Đánh Giá Buổi Hội Thoại AI (`?sessionId=...`) | Bảng điểm 4 trục CEFR, lời khuyên, góp ý ngữ pháp & diễn đạt bản xứ, transcript, Share Modal (0ms local snapshot + DB fallback). |

---

## 5. Cộng Đồng, Hồ Sơ, Thương Mại & Quản Trị
| Route | Mục Đích | Ghi Chú Kỹ Thuật |
|:---|:---|:---|
| `/community` | Unified Multi-Tab Social Hub (Feed, Ranks, Friends, Groups) | Zero Reload `?tab=`, polling BXH 10s + `processLeaderboardWithUser`. |
| `/community/leaderboard`, `/friends`, `/groups` | Route trực tiếp delegate sang `CommunityHub` | Mở đúng `initialTab` tương ứng với `0ms` chuyển qua lại. |
| `/profile` | Hồ sơ cá nhân, thống kê 5 kỹ năng, danh hiệu & kho vật phẩm | Avatar Concentric Aura, Edit Drawer live preview, Lucide Vector Icons. |
| `/profile/achievements` | Bộ sưu tập huy chương thành tích | Bộ lọc `Tất cả` / `Đã đạt` / `Chưa mở`. |
| `/settings` | Cài đặt tài khoản, TTS, bảo mật & liên kết `/onboarding` | Quản lý cấu hình cá nhân. |
| `/shop` | Cửa hàng vật phẩm XP Shop (Streak Freeze, Double XP, Avatar Frames...) | Mua & trang bị vật phẩm atomic transaction via Coins. |
| `/premium`, `/premium/checkout` | Trang nâng cấp PRO VIP Pass & Cổng thanh toán | Mô phỏng tăng điểm TOEIC/IELTS, FAQ Accordion, bảo hiểm 7 ngày. |
| `/admin` | Trung tâm Quản trị hệ thống | Bảo vệ bắt buộc `role === "ADMIN"` tại `proxy.ts`. |

---

## 6. Bảng Chuyển Hướng Vĩnh Viễn (`308 Redirects` trong `next.config.ts`)
Để bảo toàn bookmark cũ và khử route trùng lặp (`BUG-14`):
- `/leaderboard` $\rightarrow$ `/community/leaderboard`
- `/dictation` $\rightarrow$ `/study/dictation`
- `/shadowing` $\rightarrow$ `/study/shadowing`
- `/study/listening` $\rightarrow$ `/study/dictation`
- `/study/listening/:path*` $\rightarrow$ `/study/dictation/:path*`
- `/study/plan` $\rightarrow$ `/analytics`
- `/study/dictation/video/:id([^/]+)/comprehension` $\rightarrow$ `/study/dictation/video/comprehension/:id`
