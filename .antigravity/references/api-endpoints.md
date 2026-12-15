# Tài Liệu Tra Cứu: Danh Mục API Routes Backend (`/app/api`)

> **`[khi cần tra]`** — Đối chiếu 1:1 với toàn bộ Route Handlers thực tế trong `app/api/` và thông số kỹ thuật từ `README.md`.

---

## 1. Xác Thực & OAuth 2.0 (`/api/auth/*`)
*Chống brute-force theo `IP + account` (**5 lần sai / 15 phút** tại `/api/auth/login`), edge shield & rate limiter tại `proxy.ts` và `infrastructure/security/rateLimiter.ts`.*
- `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout` — Phiên HTTP-Only Cookie JWT (`xp_voca_session`, hỗ trợ `rememberMe`), PBKDF2 v2 SHA-512 (`100.000` vòng), sinh username không trùng, thống nhất `serializeProfileToAuthUser`, loại bỏ tuyệt đối `passwordHash`.
- `GET /api/auth/me`, `POST /api/auth/refresh` — Truy vấn, làm mới phiên & kiểm tra `pwdSig` tự động thu hồi JWT cũ khi đổi mật khẩu.
- `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` — Phản hồi đồng nhất chống email enumeration, gửi mail qua `authMailer` (Resend API / dev fallback), đối chiếu token băm SHA-256 (`passwordResetExpires > now`) không dùng plaintext fallback.
- `GET /api/auth/google`, `/api/auth/google/callback`, `/api/auth/facebook`, `/api/auth/facebook/callback` — OAuth 2.0 chuẩn OWASP (`state` 32-byte `timingSafeEqual`, lưu `redirect` an toàn qua cookie, kiểm tra `verified_email === true` cho Google, hỗ trợ Facebook không email qua `usr_fb_<id>`).

## 2. Dashboard, Tiến Độ Học Tập & Mùa Giải
- `GET /api/dashboard/overview` — Single Root Query + `inFlightOverviewMap` coalescing + Contiguous Index Range Scan + MemoryCache TTL `30s`.
- `GET /api/user/analytics` — Single Root Query `Profile` + Scalar Raw Count thứ hạng tuần Mon–Sun `+07:00` + ma trận 168 ngày `T2→CN` + biểu đồ 30 ngày 7 mốc (`normalizeAnalyticsSkillBucket`, fail-closed `503` khi lỗi DB, `private, no-store`).
- `GET / POST /api/user/daily-checkin` — Điểm danh Server-Authoritative (`+15 XP`, `+20 Coins`, kiểm tra đa nguồn 4 bảng, tính streak theo `Asia/Ho_Chi_Minh`, chống điểm danh trùng; trả `401` khi khách chưa đăng nhập).
- `GET /api/user/challenges` & `POST /api/user/challenges/claim` — Nhiệm vụ ngày đối chiếu CSDL nguyên tử trước khi cộng thưởng.
- `POST /api/user/activity-award` & `GET / POST /api/user/skill-practice` — Cộng dồn XP/Coins/phút học vào `Profile` & `DailySkillPractice` (chuẩn hóa `ai_ask → speaking`, tách `reading`/`system_bonus`, `+07:00`, phân tán `isDistributedRateLimited`, đồng bộ `calculateLevelProgression`, fail-closed `503` + `private, no-store`); client `userStore` điều phối một luồng duy nhất qua `enqueueXpTelemetry → /api/user/activity-award` và tự động gọi `invalidateDashboardCache(userId)` & `invalidateAnalyticsCache(userId)`.
- `GET / POST / PATCH /api/user/profile` — Lấy/cập nhật hồ sơ & tùy chọn riêng tư bảng xếp hạng (`hideFromLeaderboard`, `leaderboardAlias` tối đa 32 ký tự trong `preferences`), khóa cứng Mass-Assignment (`totalXp`, `level`, `coins`, `streakFreezes`).
- `GET /api/user/profile/overview` — Single Root Query hồ sơ cá nhân (TTL `60s`, vô hiệu hóa qua `invalidateProfileCache`/`invalidateDashboardCache`), tổng hợp `DailySkillPractice`, `_count` học tập thật, 8 thành tích, danh hiệu `LEVEL_TITLES`, `PurchaseLog` & `StudyPlan`.
- `GET /api/season` & `POST /api/season/claim` — 6 Rank Tiers mùa giải (`Cache-Control: private, no-store`, fail-closed `503` khi lỗi DB); nhận thưởng cuối mùa chống nhận lặp (`409`).
- `GET /api/leaderboard` — Top 50 theo `period=week|month|all`, TTL `60s`, sắp xếp đa tầng tất định (`xp DESC, minutes DESC, user_id ASC`); tối thiểu hóa PII cho khách (ẩn `id`, `username`, `avatarUrl`, `streak`, `minutesStudied`), hỗ trợ ẩn danh `hideFromLeaderboard`/`leaderboardAlias` kèm hàng `currentUser` riêng (`private, no-store`), fail-closed `503` khi lỗi DB.

## 3. Lộ Trình AI, Từ Vựng & Từ Điển
- `GET /api/onboarding/status`, `POST /api/onboarding/complete` — Kiểm tra trạng thái & chấm điểm bài đánh giá đầu vào tại máy chủ (`placement` / `quick_goal`), cộng XP thưởng lần đầu chống farm lặp và khởi tạo `StudyPlan` + 30 `DailyTask` nguyên tử.
- `GET /api/study-plan/current`, `POST /api/study-plan/generate` — Lộ trình 30 ngày / TOEIC / IELTS / Giao tiếp (fallback khách không chạm DB; lỗi kết nối DB `P1001` fail-closed trả `503` + `private, no-store`).
- `POST /api/study-plan/task` & `POST /api/study-plan/task-complete` — Dùng `updateMany({ where: { id, xpClaimed: false } })` chống Race Condition cộng XP lặp.
- `GET / POST /api/roadmap/progress` — Đồng bộ tiến độ S-Curve 24 Unit / 144 bước đơn điệu tuần tự (chặn nhảy cóc `400`, bỏ `mode: "replace"` xóa lùi, rate limit `429`, fail-closed `503` khi lỗi DB, trao thưởng Milestone Checkpoint `120 XP / 60 Coins` idempotent phía server).
- `GET /api/vocabulary` — Truy vấn kho 60 chủ đề A1–A2 (1.248+ từ) & 155 chủ đề B1–C2 (8.900+ từ) bằng Selective Projection (hỗ trợ điều kiện `AND` đồng thời `level` + `themeId`; tự chuyển `Cache-Control: no-store` nếu DB lỗi phải phục vụ ngân hàng tĩnh fallback; đã gỡ 2 route chết `/api/vocabulary/themes` và `/api/vocabulary/[id]`).
- `GET / POST /api/user/vocab` & `POST /api/user/vocab/review-submit` — Đồng bộ Sổ từ cá nhân (`private, no-store`, `isDistributedRateLimited`: `GET` `60/phút`, `POST` `15/30s`; `POST /api/user/vocab` khóa authority `proficiency <= 1` & server `nextReview`) và chấm Spaced Repetition SM-2 chuẩn (`review-submit`: `isDistributedRateLimited` `60/phút`, xử lý chặt `quality=0..5`, khóa tăng lặp `interval`/`repetitions`/`proficiency` khi bấm trùng `quality >= 3` trong cùng ngày `+07:00` vẫn cho hạ bậc `quality < 3`, fail-closed `503` khi DB lỗi).
- `GET /api/dictionary/lookup` & `GET /api/dictionary/deep-lookup` — Tra từ nhanh & tra sâu (IPA, collocations, word family, từ đồng nghĩa).

## 4. Luyện Nghe, Nói, Đọc, Ngữ Pháp & Video YouTube
- `GET / POST /api/listening/lessons` & `GET /api/listening/lessons/[id]` — Nạp danh mục (Selective Projection giảm 98% payload) & chi tiết bài học (MemoryCache TTL `300s`).
- `GET / POST / DELETE /api/listening/progress` — Transaction ACID cập nhật tiến độ + XP + `DailySkillPractice` (tự xóa bản ghi dở dang khi xong bài 100%).
- `GET / POST / PATCH / DELETE /api/myvideo` — CRUD thư viện video YouTube cá nhân theo `userId` (`UserSavedVideo`: allowlist URL `https:` YouTube/ytimg, trần 150 video/tài khoản, rate limit `40/60/30` mỗi phút, metadata, `subtitlesJson`, `studySetJson <= 100KB`, `progressPercent`, `lastSubIndex`, `isFavorite`) kèm `MemoryCache`, `Cache-Control: private, no-store` & fail-closed `503` khi CSDL lỗi.
- `POST /api/listening/notes`, `POST /api/listening/reports`, `POST /api/listening/evaluate-speech` — Ghi chú đám mây, báo lỗi câu & chấm phát âm.
- `POST /api/reading/[id]/submit` & `GET /api/reading/progress` — Chấm điểm bài đọc Reading (40 passages + 8 bài lộ trình / 200 câu) tại máy chủ (`isPassed >= 60%`, giới hạn `12 lượt/phút`, tối đa `25 XP/ngày` khi làm lại, fail-closed `503` + `no-store`) và tổng hợp `completedPassages` từ `ReadingProgress`.
- `GET /api/video-catalog/categories`, `/lessons`, `/lessons/[id]`, `/lessons/[id]/quiz`, `/recommendations`, `GET / POST /api/video-catalog/request-lesson`, `POST /api/video-catalog/ingest` — Hệ sinh thái Video 5 danh mục chuẩn hóa (`mode=dictation|shadowing`, 40 video YouTube xác thực `embed:true`/`cc:true`), đọc hiểu ngữ cảnh & ingest tự động.
- `GET / POST /api/youtube/captions`, `POST /api/youtube/ai-transcribe`, `POST /api/youtube/study-set` — Bóc tách phụ đề (trả `404` / `422 RAW_TRANSCRIPT_REQUIRED` nếu thiếu CC — chống bịa đặt); `/study-set` xác thực caller (`401`/`429`), kiểm tra `videoId`, nội suy an toàn `videoTitle` qua `JSON.stringify`, áp hạn mức AI `25 lượt/ngày` theo `+07:00` (fallback heuristic khi vượt hạn mức), `private, no-store` & fail-closed `503`.
- `GET /api/youtube/subtitles/proxy`, `/tracks`, `/download`, `/inject` — Same-Origin SSRF-validated TimedText Proxy & 4-tier external proxy fallback chain + xuất JSON/SRT/VTT.

## 5. Gia Sư AI, Ngữ Pháp AI & Thi Thử (39 Đề)
*Tất cả `/api/ai/*` yêu cầu phiên đăng nhập hợp lệ + rate limit; giới hạn payload `<= 1MB`.*
- `POST /api/ai/chat`, `/api/ai/sessions` — Hội thoại AI hợp nhất (`conversation`, `conversation_init`), từ chối payload `messages` rỗng (`400`), đồng bộ XP/Level vào Profile khi hoàn thành phiên (`COMPLETED`), và hỗ trợ `includeLegacyTutor=true` khi đọc lịch sử cũ.
- `POST /api/ai/pronunciation`, `POST /api/ai/writing`, `POST /api/ai/ui-critique` — Đánh giá phát âm 6 tiêu chí (dùng cho kết quả thực tế từ speech `confidence`), chấm viết luận & phản hồi.
- `GET / POST /api/ai/chatbot/recommendations` — Truy vấn song song 6 bảng Neon DB đưa ra đề xuất bài học cho Messenger Chatbot.
- `GET / POST /api/ai/grammar`, `/explain`, `/progress` — 60 chuyên đề ngữ pháp AI (`getGrammarTopicById`, lọc `level`), `/progress` áp dụng rate limit phân tán, ngưỡng đạt `>= 60%`, trần thưởng ôn lại `20 XP/ngày` theo `+07:00`, đồng bộ `calculateLevelProgression`, và cả 3 endpoint gắn timeout Gemini `15s`, làm sạch lịch sử chat (`/explain` `<= 12` tin nhắn / `1000` ký tự) & fail-closed `503` + `private, no-store`.
- `GET /api/exams`, `GET /api/exams/[id]` — Danh mục 39 đề chuẩn hóa TOEIC/IELTS (Bounded Pagination `limit <= 50`, Selective Projection, MemoryCache `60s`).
- `POST /api/exams/attempts`, `GET /api/exams/stats` — Chấm điểm Server-Authoritative trong transaction duy nhất (`claimExamDailyRewardsTx`: tối thiểu `15s` & `>= 1` câu đúng, chống replay `ai_exam_*` qua `EphemeralState`, giới hạn `300 XP/ngày` `+07:00`, rate limit `10/min`); đề AI lưu dưới `AI_EXAM_POOL_ID` và xác thực bằng snapshot `EphemeralState` / HMAC `aiExamToken` (không chèn dòng `Exam` rác); `/stats` trả `0` thực tế khi chưa có lịch sử, fail-closed `503` + `private, no-store` & `invalidateDashboardCache(userId)`.
- `POST /api/ai/exam-generate`, `/exam-explain`, `/exam-writing-grade` — Sinh đề AI kẹp `questionCount` (`5..40`), trả `aiExamToken` + timeout `15s`; `/exam-explain` & `/exam-writing-grade` làm sạch input (`essay <= 8000` ký tự), timeout `15s`, `Cache-Control: no-store` & fail-closed `503`.
- `GET / POST /api/tts` — Tổng hợp giọng đọc Text-to-Speech đa giọng bản xứ.

## 6. Mini-Games, PvP, Study Rooms, Cộng Đồng, Shop & Quản Trị
- `POST /api/games/record` — Allowlist `VALID_GAME_TYPES` (`400`), kẹp biên điểm/số từ/thời lượng (`>= 8s/ván`, `>= 12s` cooldown), trần ngày `+07:00` (`300 XP / 75 Coins` qua `consumeDailyCounterQuota` trong `$transaction`), fail-closed `503` + `private, no-store`.
- `POST /api/pvp/room` & `GET / POST /api/pvp/match-submit` — Phòng đấu 1v1 mã PIN 5 số (`isDistributedRateLimited`, redact `questions`/`hostId`/`guestId` với `spectator`, server xác thực `submit-progress` theo `selectedOptionId`/`spelledAnswer`), trần thưởng trận `50 XP` & trần ngày `+07:00` (`250 XP / 100 Coins`), tổng XP trọn đời từ `aggregate`, fail-closed `503` + `private, no-store`.
- `GET / POST /api/study-rooms`, `/[id]/members`, `/[id]/messages`, `/[id]/signal` — Ẩn `creator.username` với Guest, rate limit phân tán, `join` kiểm tra sĩ số trong `$transaction` (`409`) & `leave` bằng `deleteMany`, chặn non-member nhắn tin (`403`), trần `@AI` `15 lượt/ngày` `+07:00` + timeout Gemini `15s`, WebRTC `/signal` giới hạn payload `<= 16KB` (`413`) và xác thực cả người gửi lẫn người nhận thuộc phòng (`403`), fail-closed `503` + `private, no-store`.
- `GET / POST /api/posts`, `/posts/[id]/like`, `/comment`, `/comments` — Bảng tin cộng đồng Optimistic UI kèm rollback lỗi (`+20 XP` đăng bài, tối đa 3 bài/ngày theo `+07:00`); `POST /comment` cấp tối đa 5 lượt `+5 XP`/ngày phía máy chủ (`Profile`, không cộng vào biểu đồ kỹ năng); `GET /comments` phân trang tải bình luận `#11+`, rate limit `/like` & fail-closed `503`.
- `GET / POST / DELETE /api/friends`, `POST /api/friends/requests`, `GET /api/friends/search`, `/suggestions` — Kết bạn (`+10 XP` idempotent 1 lần/cặp, tối đa 3 cặp/ngày trong `ephemeralState`), `/search` bắt buộc đăng nhập + rate limit & chỉ trả trường công khai tối thiểu (`id, fullName, level, title, avatarEmoji`), fail-closed `503`.
- `GET / POST /api/groups`, `/[id]/join`, `/stats` — Nhóm học tập validate chặt `maxMembers` (`2..200`) & allowlist accent/theme (`400`), tham gia/rời nhóm trong `$transaction` chống vượt sĩ số kèm xóa cache `group_stats:*`, `/stats` dùng chuỗi `-6..0` (`+07:00`) tách PII khách & fail-closed `503` (chỉ `404` khi nhóm không tồn tại).
- `GET /api/shop/inventory`, `POST /api/shop/purchase`, `POST /api/shop/equip` — Bảng giá cố định `ITEM_COSTS`, trừ Coins nguyên tử và chặn `409 Conflict` khi mua trùng ngoại trang vĩnh viễn.
- `POST /api/subscription/checkout`, `/confirm`, `/webhook`, `GET /status`, `/history` — Tạo đơn VietQR (`transferSyntax` đồng bộ `useCheckoutPayment`), xác thực HMAC Webhook & Idempotency key, chặn self-activation phía client (`403 pendingVerification`).
- `GET /api/admin/overview`, `/api/admin/vocab` — Chỉ `role === "ADMIN"` (bắt buộc bởi `proxy.ts`).
- `GET / POST /api/cron/daily-maintenance` — Bảo trì chuỗi Streak & reset BXH tuần (xác thực `CRON_SECRET`).
- `GET /api/health/ping` — Kiểm tra sống dịch vụ & DB health.
