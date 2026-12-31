# Tài Liệu Tra Cứu: Danh Mục Routes Frontend (`/app`)

> **`[khi cần tra]`** — Đối chiếu trực tiếp từ cây thư mục `app/` thực tế, `next.config.ts` và thông số thiết kế trong `README.md`. Mọi route trong `(dashboard)` & `(auth)` đều trang bị `loading.tsx` (trừ vài route tĩnh đơn giản như `/onboarding`, `/study/match`, `/privacy`, `/terms`) cùng `21` `layout.tsx` metadata chuẩn SEO/OpenGraph cho Client Components.

---

## 1. Public & Auth Routes
| Route | Mục Đích | Ghi Chú Kỹ Thuật & Skeleton |
|:---|:---|:---|
| `/` | Trang chủ Landing Page | Hero ảnh chụp các trang phổ biến xếp chồng lướt xoay vòng (`LandingShowcaseDeck`), lộ trình SRS/Bento & 1:1 `app/loading.tsx`. |
| `/privacy`, `/terms` | Chính sách quyền riêng tư & Điều khoản | Trang nội dung pháp lý cập nhật (mở cho mọi độ tuổi, bảo vệ người dưới 16 tuổi, xác nhận đủ 18 tuổi/giám hộ khi thanh toán, xuất dữ liệu JSON, xóa tài khoản & lưu trữ giao dịch ẩn danh kế toán). |
| `/login` | Đăng nhập (Email, Google, Facebook OAuth 2.0) | CSRF 32-byte cookie `state`, Strength/Caps Lock UX, `app/(auth)/login/loading.tsx`. |
| `/register` | Đăng ký tài khoản mới | Thước đo độ mạnh mật khẩu 4 mức, khớp mật khẩu tức thì, ô đồng ý Điều khoản & Chính sách kèm lưu ý cha mẹ/người giám hộ cho người dưới 16 tuổi, `loading.tsx`. |
| `/verify-email` | Xác minh địa chỉ email tài khoản | Hỗ trợ `?token=...` tự động xác minh hoặc nhập token thủ công (public route không redirect người đang đăng nhập). |
| `/forgot-password` | Khôi phục & đặt lại mật khẩu 3 bước | Email -> Cooldown 60s -> `?token=...` reset, `loading.tsx`. |

---

## 2. Dashboard, Tiến Độ & Cá Nhân Hóa
| Route | Mục Đích | Ghi Chú Kỹ Thuật |
|:---|:---|:---|
| `/dashboard` | Trung tâm chỉ huy học tập | Grid 12 cột Bento (Hero, MissionDeck, Check-in Emerald CTA StreakStudio, SkillChart 5 kỹ năng, DailyQuests, Wide Leaderboard), SWR Frame-0 + Rollback, ẩn `AppTopHeader` Desktop (`lg:hidden`), 1:1 `loading.tsx`. |
| `/analytics` | Thống kê chuyên sâu & BXH XP | Tab "Hoạt động" (168 ô Heatmap 6 tháng + 2 biểu đồ Interval Bucketing 30 ngày) & Tab "Bảng xếp hạng XP" (Podium Top 3 khớp đáy `0px Delta`), ẩn `AppTopHeader` Desktop (`lg:hidden`). |
| `/roadmap` | Lộ trình Duolingo S-Curve 24 Unit / 144 chặng | `<h1>` + tóm tắt mục tiêu `StudyPlan` & nhảy nhanh cụm Unit, Sticky Banner theo `?unit=N` (chỉ đồng bộ URL khi cuộn hoặc có `?unit=`), Guide modal (`useDialogA11y` + `44px`), ẩn Finishing Line khi tìm kiếm/`0` kết quả, ẩn `AppTopHeader` Desktop (`lg:hidden`). |
| `/onboarding` | Đánh giá năng lực & thiết lập mục tiêu | Quiz 10 câu (chấm máy chủ & chống farm XP), chọn TOEIC/IELTS/Giao tiếp, sinh lộ trình 30 ngày, 1:1 `loading.tsx` + `layout.tsx`. |

---

## 3. Phân Hệ Luyện Tập (`/study/*`)
| Route | Mục Đích | Ghi Chú Kỹ Thuật |
|:---|:---|:---|
| `/study` | Trung tâm tổng hợp phân hệ Luyện tập | Hub điều hướng nhanh các phòng học + `loading.tsx`. |
| `/study/listening-speaking` | Trung tâm hợp nhất **Luyện Nghe – Nói** (`Dictation` + `Shadowing`) | Phân giải thông minh `?id=` & `?mode=dictation\|shadowing` sang `/audio` hoặc `/video`, ẩn `BottomNav` khi vào Studio. |
| `/study/listening-speaking/audio` | Kho & Phòng Audio Nghe – Nói (**159 bài** / **8 chủ đề cân bằng**) | chia **8 chủ đề** (`16–24` bài/chủ đề), xóa "Xem tất cả", áp dụng **tải lũy tiến 2 chiều** (dọc `topDown` nạp `15` bài đầu + ngang on-demand chỉ nạp ngầm `15` bài tiếp khi lướt), chuẩn hóa `"tts://en-US"`, chuyển đổi `0ms` `Dictation ⇄ Shadowing` không unmount trình phát, tiến độ độc lập `__dictationDone` / `__shadowingDone`. |
| `/study/listening-speaking/video` | Kho & Phòng Video Nghe – Nói (**40 video** YouTube sạch, **5 chủ đề**) | `curatedVideoCatalog.ts` (`embed:true`/`cc:true`), ưu tiên danh mục `Dictation` (`21` bài) / `Shadowing` (`32` bài), xóa "Xem tất cả" & áp dụng **tải lũy tiến 2 chiều** (`15 + 15`), giữ bộ lọc trong `useVideoCatalogStore`, `VideoCinemaFrame` 16:9 + công tắc `Audio \| Video`. |
| `/study/listening-speaking/video/comprehension/[id]` | Phòng đọc hiểu ngữ cảnh video song ngữ AI | Trắc nghiệm đọc hiểu ngữ cảnh video + `loading.tsx`, nút quay lại giữ nguyên chế độ `Dictation` / `Shadowing`. |
| `/study/dictation/*`, `/study/shadowing/*`, `/study/listening/*` | Đường dẫn tương thích ngược (`308 Redirect`) | Chuyển hướng vĩnh viễn sang `/study/listening-speaking/*` kèm `?mode=dictation` hoặc `?mode=shadowing`. |
| `/study/reading` | Kho 40 bài đọc học thuật Master Edition | Carousel **5 bài/hàng** A1–A2 (`11` bài) & B1–C2 (`29` bài), ẩn `AppTopHeader` Desktop (`lg:hidden`), **tải lũy tiến 2 chiều (`15 + 15`)** dọc `topDown` + ngang on-demand & lướt ngang 60fps `useSmoothHorizontalCarousel`. |
| `/study/reading/[id]` | Dual-Pane Reading Studio (60/40) | Trình đọc song ngữ, 1-Click Lexicon + 5 câu trắc nghiệm/bài, tự thu gọn Sidebar. |
| `/study/practice` | Đường dẫn tương thích (`308 Redirect` $\rightarrow$ `/vocabulary`) | Tự động chuyển hướng vĩnh viễn kèm toàn bộ tham số (`?theme=...&tab=...&unit=...&part=...`) về trang hợp nhất `/vocabulary`. |
| `/study/exam-prep` | Đấu trường Thi thử 39 đề ETS/IELTS & AI Generator | 3 chế độ Hub / Live Test / Review Studio, semantic tokens (`useDialogA11y` cho drawer & modal nộp bài), ẩn Global Chatbot, cô lập `useExamCatalogStore` & prefetch. |
| `/study/exam-prep/result` | Báo cáo & Giải thích chi tiết sau bài thi | Radial Gauge, phân tích theo Part, Diagnostic Studio, đối soát `ownerUserId` & liên kết ôn từ tới `/review`. |
| `/study/grammar`, `/study/grammar/[id]` | Hệ thống 60 chuyên đề Ngữ pháp AI & Bài tập | Bộ lọc trình độ, lý thuyết + Quiz AI (`score >= 60%`, trần ôn lại `20 XP/ngày`), `aria-live="polite"`, semantic tokens, prefetch & lưu tiến độ PostgreSQL (`503` fail-closed). |
| `/study/games` | Mini-Games Từ Vựng (Unboxed Editorial & Active 8/4 Workspace) | `GameSuiteNavTabs` gạch chân tinh gọn, `GameHeroBanner` thoáng rộng `1440px`, 100% semantic tokens (`theme_system.test.tsx`), không cộng XP/Xu ảo khi server lỗi, cô lập `gameCatalogStore`/`gameRecords` theo `userId` & `prefetchEngine`. |
| `/study/word-link`, `/study/sentence-builder`, `/study/match` | Đường dẫn tương thích Lộ trình Chặng 2 & 3 / Redirect sang Hub | Khi có `?unit=` / `?theme=` mở trực tiếp `UnifiedVocabSentenceStudio`; khi vào không tham số chuyển hướng mượt sang `/vocabulary?tab=word-link\|sentence`. |
| `/study/pvp` | Đấu trường 1v1 PvP Live | `GameSuiteNavTabs` đồng bộ, bố cục 12-cột `1440px`, `usePvPBattle` theo `useUserStore` & reset đổi tài khoản, phòng PIN `/api/pvp/room` server-verified + redact `spectator`, trần ngày `+07:00`, semantic tokens & `#pvp-room-pin` `16px` mobile. |
| `/study/rooms` | Phòng học & Voice Chat nhóm WebRTC | Sync `join`/`leave`/passcode DB, khôi phục tin nhắn nháp khi lỗi, `<h1>` sr-only + `useDialogA11y` (Modal Tạo phòng & Mật khẩu), input `16px` mobile & nút chạm `44px`, dọn `useVoiceChannel` timer/closure & cô lập `useStudyRoomStore`. |

---

## 4. Thư Viện Từ Vựng, Video Cá Nhân & AI Studios
| Route | Mục Đích | Ghi Chú Kỹ Thuật |
|:---|:---|:---|
| `/vocabulary` | Trung tâm hợp nhất **Luyện Từ & Câu** (`Ôn từ` · `Nối từ` · `Ghép câu`) & Kho 219 bài học (11 chủ đề A1–C2) | Kiến trúc 2 tầng trên đường dẫn chính `/vocabulary`: Tầng 1 Kho bài học Unboxed Editorial gồm **11 chủ đề cân bằng** (mỗi chủ đề `16–24` bài, tổng **219 bài**: `60` A1–A2 + `159` B1–C2 gồm 4 bộ cụm từ/thành ngữ IELTS/TOEIC), loại bỏ hoàn toàn "Xem tất cả", áp dụng **tải lũy tiến 2 chiều** (dọc top-down nạp `15` bài đầu mỗi chủ đề + ngang on-demand chỉ tải ngầm `15` bài tiếp khi lướt), Spotlight Lộ trình AI, ledger 3 bộ từ nhanh & khối Sổ tay từ/mẫu câu từ Hội thoại AI (`AiSavedPhrasesSection`); Tầng 2 `100dvh` Focus Studio (`UnifiedVocabSentenceStudio`) hỗ trợ chuyển `0ms` giữa 7 chế độ (`Trắc nghiệm`, `Flashcard`, `Gõ từ`, `Phát âm`, `Nối từ`, `Ghép câu`, `AI Coach`), đồng bộ bookmark SM-2 (`0 XP`). |
| `/vocabulary/[id]` | Đường dẫn tương thích (`Redirect` $\rightarrow$ `/vocabulary?theme=...`) | Chuyển hướng trực tiếp sang `/vocabulary?theme=[id]&tab=vocab&part=1&totalParts=...&from=hub`. |
| `/vocabulary/result` | Trang Tổng Kết Buổi Luyện Từ (`?theme=...&tab=...&part=...`) | Trang con độc lập tiếp nhận điều hướng từ Focus Studio khi hoàn tất phiên: đọc snapshot `sessionStorage` + fallback URL query (`0ms` + `PracticeResultSkeleton`), giữ layout mở Dashboard-editorial (`PracticeScoreCard`), khôi phục `BottomNav`/chrome, điều hướng `Luyện lại phần này`, `Sang Phần 2` và quay về Kho/Lộ trình. |
| `/myvocab` | Sổ tay từ vựng cá nhân | Đồng bộ bookmark CSDL + rollback `toggleFavorite`/`practiceWord` khi lỗi, guard thưởng SRS qua `F5`, `aria-live="polite"` & CTA `44px` Mobile. |
| `/review` | Phòng ôn tập Spaced Repetition SM-2 | Lịch ôn theo `Asia/Ho_Chi_Minh` (`ensureVocabularyExists`), chống spam `review-submit` cùng ngày `+07:00`, `aria-live="polite"` & CTA `44px` Mobile. |
| `/myvideo`, `/myvideo/watch` | YouTube Video Learner & AI Flashcard Studio (`?v=<videoId>`) | Đồng bộ URL `/myvideo/watch?v=<id>` khi chọn/nhập bài & hỗ trợ mở trực tiếp/F5 (`pushState`/`popstate`), PostgreSQL (`UserSavedVideo` / `/api/myvideo` fail-closed `503`, `private, no-store`, URL allowlist, trần 150 video), `+0.4s` Audio Anticipation, Linger `200ms`, 3 dock tabs (`Phụ Đề`, `Chép Chính Tả`, `Bộ Thẻ AI` 25 lượt AI/ngày), lưu từ SM-2 `0 XP` rollback `/api/user/vocab`, cô lập `useVideoStore`, semantic tokens (`theme_system.test.tsx`), `useDialogA11y` Modals, `44px` Mobile & `prefetchRouteData`. |
| `/ai` | Trung tâm AI Tổng hợp | Hub truy cập nhanh **Hội thoại AI** & **Ngữ pháp AI**. |
| `/ai/conversation` | Hội thoại AI (Unified Speaking & Roleplay Studio) | Hợp nhất Luyện nói AI + Hội thoại AI: mặc định `Trò chuyện tự do` (`free_talk`), AI Topic Init (`mode: "conversation_init"`), chọn 6 Personas & tốc độ `0.75x–1.25x`, 1-Click `deepDictionary` lookup, thanh gợi ý inline, slim utility rail 288px–304px, nút `Chấm điểm` sang `/ai/conversation/result`. |
| `/ai/conversation/result` | Trang Đánh Giá Buổi Hội Thoại AI (`?sessionId=...`) | Bảng điểm 4 trục CEFR, lời khuyên, góp ý ngữ pháp & diễn đạt bản xứ, transcript, Share Modal (0ms local snapshot gồm cả migration từ `xp_tutor_result_*` + DB `/api/ai/sessions?includeLegacyTutor=true` fallback). |
| `/ai/tutor`, `/ai/tutor/result` | Soft Redirect Legacy Route | Tự động chuyển hướng về `/ai/conversation` & `/ai/conversation/result?sessionId=...`. |

---

## 5. Cộng Đồng, Hồ Sơ, Thương Mại & Quản Trị
| Route | Mục Đích | Ghi Chú Kỹ Thuật |
|:---|:---|:---|
| `/community` | Unified Multi-Tab Social Hub (Feed, Ranks, Friends, Groups) | Chuyển tab bằng `router.push` (lịch sử Back/Forward chuẩn), đã gỡ bỏ `community.css` di sản, BXH đối soát theo `id` + `currentUser`, prefetch dữ liệu đa nhánh qua `prefetchEngine`. |
| `/community/leaderboard`, `/friends`, `/groups` | Route trực tiếp delegate sang `CommunityHub` | Mở đúng `initialTab` tương ứng, liên kết chéo từ `DashboardLeaderboardCard` trỏ thẳng `/community/friends`. |
| `/profile` | Hồ sơ cá nhân, thống kê 5 kỹ năng, danh hiệu & kho vật phẩm | Unboxed Editorial hydrated qua `/api/user/profile/overview`, trang bị trực tiếp từ `PurchaseLog` & liên kết lộ trình `/onboarding`. |
| `/profile/achievements` | Bộ sưu tập huy chương thành tích | Đồng bộ dữ liệu thật với `/profile`, lọc trạng thái & danh mục, liên kết trực tiếp tới bài luyện tập. |
| `/settings` | Cài đặt tài khoản, mục tiêu ngày, thông báo & 8 giao diện sáng/tối | Unboxed Editorial 2 cột đồng bộ Profile Suite, gạt Sáng/Tối (`getOppositeModeTheme`) + lưới 8 thẻ xem trước `ThemeVisualCardsGrid` qua `useUiStore` (`xp_theme_preference`), xác thực `/api/user/profile`. |
| `/shop` | Cửa hàng vật phẩm XP Shop (Streak Freeze, Double XP, Avatar Frames...) | Mua & trang bị vật phẩm atomic transaction via Coins. |
| `/premium`, `/premium/checkout` | Trang nâng cấp PRO VIP Pass & Cổng thanh toán PayOS V2 | Unboxed Editorial tối giản: chọn gói 1 tháng / 1 năm, bảng so sánh & FAQ thu gọn, lịch sử giao dịch từ `/api/payments/orders` (hỗ trợ `PAID`, `PENDING`, `CANCELLED`, `EXPIRED`, `REFUNDED`, `NEEDS_REVIEW`), checkout V2 bắt buộc xác nhận từ 18 tuổi trở lên hoặc có cha mẹ/người giám hộ đồng ý trước khi tạo đơn qua `/api/payments/plans`, `/api/payments/orders`, `/cancel`, công tắc bảo trì `PAYMENTS_DISABLED` (`503`) và biên nhận kích hoạt tự động. |
| `/admin` | Trung tâm Quản trị hệ thống | Bảo vệ bắt buộc `role === "ADMIN"` tại `proxy.ts`. |

---

## 6. Bảng Chuyển Hướng Vĩnh Viễn (`308 Redirects` trong `next.config.ts`)
Để bảo toàn bookmark cũ và khử route trùng lặp (`BUG-14` & tránh lặp `308` trình duyệt):
- `/leaderboard` $\rightarrow$ `/community/leaderboard`
- `/study/practice` $\rightarrow$ `/vocabulary`
- `/dictation` $\rightarrow$ `/study/listening-speaking?mode=dictation`
- `/shadowing` $\rightarrow$ `/study/listening-speaking?mode=shadowing`
- `/study/listening` & `/study/listening/:path*` $\rightarrow$ `/study/listening-speaking` & `/study/listening-speaking/:path*`
- `/study/dictation`, `/study/dictation/audio`, `/study/dictation/video` $\rightarrow$ `/study/listening-speaking/{audio\|video}?mode=dictation`
- `/study/dictation/video/comprehension/:id` & `/study/dictation/video/:id([^/]+)/comprehension` $\rightarrow$ `/study/listening-speaking/video/comprehension/:id`
- `/study/shadowing`, `/study/shadowing/audio`, `/study/shadowing/video` $\rightarrow$ `/study/listening-speaking/{audio\|video}?mode=shadowing`
- `/study/plan` $\rightarrow$ `/analytics`
