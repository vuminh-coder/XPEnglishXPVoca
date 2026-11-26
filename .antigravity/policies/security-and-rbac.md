# Policy: Security, Authentication, Anti-Cheat & RBAC

> **`[khi sắp ghi file / sửa auth & API]`** — Quy chuẩn bảo mật OWASP, phân quyền RBAC & chống gian lận phía máy chủ từ `README.md`.

---

## 1. Middleware, Rate Limiting & Headers (`proxy.ts`)
- **Route Guarding & RBAC (`proxy.ts`):**
  - Chuyển hướng người dùng chưa xác thực khỏi route riêng tư (`/settings`, `/admin`, `/profile`, `/shop`, `/onboarding`) về `/login`.
  - Bắt buộc kiểm tra JWT hợp lệ và `role === "ADMIN"` cho cả `/admin` và `/api/admin/*`.
  - Điều hướng người dùng đã đăng nhập khỏi `/login`, `/register` về `/dashboard`.
- **Sliding Window Rate Limiter (`infrastructure/security/rateLimiter.ts` & `rateLimit.ts`):**
  - Edge anti-flood (`proxy.ts`) + route rate limiting: khóa brute-force **5 lần sai / 15 phút** theo `IP + account` cho `/api/auth/login` (tự reset khi đăng nhập thành công), chống spam đăng ký & khôi phục mật khẩu; `getTrustedClientIp` khóa `x-forwarded-for`/`x-real-ip` sau `TRUST_PROXY=true` trên production.
- **Edge Security Headers & Payload Validation (`infrastructure/security/validation.ts`):**
  - Gắn `CSP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`.
  - Từ chối request kích thước **`> 1MB`** với mã **`413 Payload Too Large`**.
  - Sanitize XSS (`sanitizeInput`, `sanitizeDisplayName`), kiểm tra email (**RFC 5322**), mật khẩu (`6–128` ký tự, không khoảng trắng), và chặn open redirect (`/\\`, `%5c`, `//`, control chars) qua `sanitizeRedirectPath`.

---

## 2. Mật Mã, OAuth 2.0 & Phiên Đăng Nhập
- **Password Hashing (`infrastructure/auth/password.ts`):** PBKDF2 v2 với SHA-512, **100.000 iterations** (tự động rehash từ legacy 10k/SHA-256 khi đăng nhập thành công).
- **Session JWT & Revocation (`infrastructure/auth/jwt.ts`, `edgeJwt.ts`, `sessionHelpers.ts`):** Ký HMAC-SHA256 đồng bộ giữa Edge Proxy & Node API (`xp_voca_session` 30 ngày khi `rememberMe=true` hoặc session cookie khi `false`), mang claim `pwdSig` tự thu hồi phiên trên `/api/auth/me`, `/api/auth/refresh`, và `requireAdminUser` khi đổi/đặt lại mật khẩu.
- **OAuth 2.0 CSRF & Identity Protection (`infrastructure/auth/oauthState.ts`, `oauthProfileHelper.ts`):** Tạo `state` nonce 32-byte (`timingSafeEqual`), lưu `redirect` qua cookie bảo vệ, Google yêu cầu `verified_email === true`, Facebook phone-only ánh xạ xác định `usr_fb_<id>`, giữ nguyên `avatarUrl` tùy chỉnh, và vô hiệu hóa `passwordHash` tài khoản squat chưa dùng (`totalXp === 0 && minutesStudied === 0`).
- **Zero PasswordHash Leakage:** Mọi câu lệnh Prisma trên `Profile` (`/api/auth/register`, `/api/auth/me`, `/api/user/profile`) phải dùng `select` loại bỏ `passwordHash`, `passwordResetToken`. Chống Mass-Assignment các cột `totalXp`, `level`, `coins`, `streakFreezes`, `role`.

---

## 3. Server-Authoritative Anti-Cheat & Thanh Toán
- **Exam Prep (`/api/exams/attempts`):** Máy chủ tự đọc đáp án chuẩn từ bộ 39 đề thi để chấm điểm và cộng XP/Coins trong một transaction duy nhất; không tin điểm gửi từ client.
- **Mini-Games (`/api/games/record`):** Cờ gian lận `antiCheatFlagged = true` (0 XP / 0 Coins) nếu thời lượng `< 8 giây` (`MIN_PLAY_DURATION_SECONDS = 8`), cooldown giữa 2 ván **`< 12.000ms`**, áp trần cứng **`60 XP`** (`MAX_SERVER_XP_CAP`) & **`15 Coins`**.
- **PvP (`/api/pvp/match-submit`) & Season (`/api/season/claim`):** Áp trần thưởng trận `50 XP`; mùa giải tính hạng lại hoàn toàn trên server và trả **`409 Conflict`** nếu đã nhận thưởng.
- **Roadmap Tasks (`/api/study-plan/task`) & Shop (`/api/shop/purchase`, `/equip`):**
  - Nhận thưởng nhiệm vụ dùng `updateMany({ where: { id: taskId, xpClaimed: false } })` chống Race Condition click đúp.
  - Mua vật phẩm đối chiếu bảng giá server `ITEM_COSTS` trong transaction cô lập; kiểm tra quyền sở hữu trước khi equip và hủy equip vật phẩm cùng nhóm.
- **Webhook & Cron:**
  - `/api/subscription/webhook` bắt buộc xác thực chữ ký **HMAC** và khóa chống trùng lặp (**idempotency**).
  - `/api/cron/daily-maintenance` (cả `GET` & `POST`) bắt buộc xác thực **`CRON_SECRET`**.

---

## 4. SSRF & Cô Lập Dữ Liệu Người Dùng
- **SSRF Proxy Whitelist (`/api/youtube/subtitles/proxy`):** Chỉ cho phép truy xuất URL thuộc danh sách tên miền an toàn (`www.youtube.com`, `m.youtube.com`, `music.youtube.com`, `video.google.com`).
- **Cross-User Isolation (`localStorage`):** Mọi khóa lưu tiến độ (`xp_ziczac_completed_steps_<userId>`, `xp_voca_dashboard_overview_<userId>`) bắt buộc gắn hậu tố `<userId>` thực tế của tài khoản đang đăng nhập, tuyệt đối không fallback sang khóa `guest`.
