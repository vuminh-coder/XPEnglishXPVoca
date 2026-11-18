# Policy: Security, Authentication & RBAC

## 1. Middleware & Route Protection (`proxy.ts`)
- Tất cả các route quản trị (`/admin`, `/api/admin/*`) bắt buộc xác thực JWT và kiểm tra `role === "ADMIN"`.
- Các route `/api/ai/*` bắt buộc kiểm tra phiên đăng nhập hợp lệ và áp dụng giới hạn tần suất (`memoryRateLimiter` qua `infrastructure/security/rateLimit.ts`).

## 2. Webhook & Payment Security
- Webhook thanh toán (`/api/subscription/webhook`) bắt buộc xác thực chữ ký HMAC và chống xử lý trùng lặp (idempotency).
- Giao dịch mua vật phẩm cửa hàng (`/api/shop/purchase`) thực thi nguyên tử (atomic transaction) trên cơ sở dữ liệu.

## 3. SSRF & Cross-User Isolation
- Proxy tải phụ đề (`/api/youtube/subtitles/proxy`) chỉ cho phép các tên miền YouTube/Google hợp lệ (`www.youtube.com`, `m.youtube.com`, `music.youtube.com`, `video.google.com`).
- Mọi khóa `localStorage` lưu tiến độ học tập (`xp_ziczac_completed_steps_<userId>`, `xp_voca_dashboard_overview_<userId>`) phải phân lập nghiêm ngặt theo `userId` của tài khoản đã đăng nhập, tuyệt đối không fallback sang khóa của `guest`.
