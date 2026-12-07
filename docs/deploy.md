# Hướng Dẫn Triển Khai Production Lên Vercel (XP English | XP Voca)

Tài liệu này mô tả quy trình triển khai bản Production (`xpenglishvoca.vercel.app`) cho dự án Vercel **`xp-english-xp-voca`** từ bản clone sạch của nhánh `main`.

> [!IMPORTANT]
> Dự án **`xp-english-xp-voca`** hiện triển khai qua **Vercel CLI** (`source: "cli"`) và **chưa nối Git integration** với GitHub. Việc merge Pull Request vào `main` trên GitHub sẽ **không tự động deploy** lên Vercel; cần chạy thủ công quy trình dưới đây sau khi PR đã merge và CI đã xanh.

---

## 1. Vì sao bắt buộc triển khai từ bản clone sạch?

- Trong repo hiện **không có `.vercelignore`**, nên Vercel CLI chỉ loại trừ các mẫu trong `.gitignore` (`.env*`, `.vercel`, `node_modules`, `.next`, v.v.).
- Nếu chạy `vercel --prod` trực tiếp từ thư mục làm việc cá nhân đang có file sửa dở chưa commit, CLI sẽ nén cả các file đó gửi lên Vercel (`meta.gitDirty: "1"`).
- Script build (`"build": "prisma generate && next build --webpack"`) trong `package.json` chỉ chạy `prisma generate`, **không** tự chạy `prisma db push`, `prisma migrate deploy` hay `seed` DB trong lúc build.

---

## 2. Điều kiện trước khi triển khai

1. Pull Request trên GitHub đã **merge vào `main`** và workflow CI (`.github/workflows/ci.yml`) đã pass.
2. Đã đăng nhập Vercel CLI bằng tài khoản có quyền deploy project `xp-english-xp-voca`:
   ```powershell
   vercel whoami
   ```
3. *(Trên Windows, nếu gặp lỗi kết nối IPv6 tới API Vercel)* đặt trước tùy chọn DNS IPv4 trong phiên PowerShell:
   ```powershell
   $env:NODE_OPTIONS = "--dns-result-order=ipv4first"
   ```

---

## 3. Các bước triển khai Production từ bản clone sạch

### Bước 1: Clone sạch nhánh `main` vào thư mục tạm

```powershell
$deployDir = Join-Path $env:TEMP ("xp-prod-deploy-" + (Get-Date -Format "yyyyMMddHHmmss"))
git clone --branch main --single-branch https://github.com/vuminh-coder/XPEnglishXPVoca.git $deployDir
Set-Location $deployDir

# Xác nhận bản clone sạch và đúng commit của origin/main
git status --short
git rev-parse --short HEAD
```

- `git status --short` phải trả về **rỗng**.
- `git rev-parse --short HEAD` phải khớp commit mới nhất của `origin/main`.

### Bước 2: Liên kết dự án Vercel (khi clone mới chưa có `.vercel/`)

```powershell
vercel link --yes --project xp-english-xp-voca
```

- Không cần chạy `vercel env pull` vào thư mục tạm để build; quy trình khuyến nghị là **remote build** trên hạ tầng Vercel sử dụng trực tiếp các biến `Production` đã lưu trên Vercel Dashboard.
- **Không** bật Git integration từ bước này nếu muốn tiếp tục kiểm soát phát hành thủ công qua CLI.

### Bước 3: Triển khai lên Production

```powershell
vercel --prod
```

*(Có thể thêm `--yes` thành `vercel --prod --yes` khi đã xác nhận đúng scope và dự án `xp-english-xp-voca`)*.

Ghi lại `<deployment-url>` do CLI trả về (dạng `https://xp-english-xp-voca-<hash>-<team>.vercel.app`), sau đó dọn thư mục clone tạm:

```powershell
Set-Location $env:USERPROFILE
Remove-Item -Recurse -Force $deployDir
```

---

## 4. Kiểm tra sau triển khai (Post-deploy verification)

### 4.1. Kiểm tra metadata và log build

```powershell
vercel inspect <deployment-url> --json
vercel inspect <deployment-url> --logs
```

Các mục cần xác nhận trong kết quả:
- Trạng thái (`readyState`): `READY`.
- `meta.githubCommitSha` khớp commit `origin/main` vừa deploy và không có `meta.gitDirty: "1"`.
- Trong log build:
  - Dòng `Detected Next.js version:` và `▲ Next.js <phiên bản> (webpack)` khớp chính xác phiên bản `next` trong `package.json` trên `main` (ví dụ `16.4.6` sau Stage 1, hoặc `16.5.x` ở đợt nâng tiếp theo).
  - Log Prisma hiển thị `Prisma schema loaded from prisma/schema.prisma` và không còn cảnh báo deprecated `package.json#prisma`.

### 4.2. Kiểm tra trực tiếp trên ứng dụng Production (`https://xpenglishvoca.vercel.app`)

1. **Health check:** `GET https://xpenglishvoca.vercel.app/api/health/ping` trả HTTP `200`.
2. **Trang chủ (`/`):** Tải đầy đủ giao diện, không lỗi console hoặc lỗi hydration nghiêm trọng.
3. **Đăng nhập (`/login`):** Hiển thị form bình thường, đăng nhập thử với tài khoản kiểm thử và chuyển hướng hợp lệ.
4. **Dashboard (`/dashboard`):** Nạp được số liệu tổng quan (`/api/dashboard/overview`), không phát sinh lỗi `500`.
5. **Dictation (`/study/listening-speaking?mode=dictation`):** Tải danh sách bài học, phát audio/video và nhập luyện tập bình thường.

---

## 5. Quy trình Rollback khi phát sinh sự cố

### Bước 1: Liệt kê các bản Production `READY` gần đây

```powershell
vercel list xp-english-xp-voca --environment production --status READY
```

Chọn `<stable-deployment-url-or-id>` của bản ổn định liền trước hoặc bản lịch sử cần khôi phục.

### Bước 2: Khôi phục Production

- **Rollback về bản deployment chỉ định:**
  ```powershell
  vercel rollback <stable-deployment-url-or-id> --yes
  ```
- **Hoặc Promote một bản deployment cũ lên lại Production:**
  ```powershell
  vercel promote <stable-deployment-url-or-id> --yes
  ```

### Bước 3: Xác nhận lại sau Rollback

Kiểm tra lại ngay `/api/health/ping`, `/`, `/login`, `/dashboard` và `/study/listening-speaking?mode=dictation` để bảo đảm hệ thống phục vụ bình thường.

---

## 6. Lưu ý an toàn cơ sở dữ liệu & biến môi trường

- Không chạy `prisma db push`, `prisma migrate` hoặc `prisma db seed` từ máy local vào chuỗi kết nối Production trong lúc triển khai.
- Bảo đảm `DATABASE_URL` và `DIRECT_DATABASE_URL` của môi trường `Preview` trỏ về nhánh Neon `dev/preview` tách biệt hoàn toàn với `Production` trước khi kích hoạt các luồng preview rộng rãi.

### Biến môi trường bảo mật bắt buộc (`CRON_SECRET`, `PAYMENTS_ENABLED`)

| Biến môi trường | Mặc định khi thiếu / rỗng | Ý nghĩa & quy tắc vận hành |
|---|---|---|
| `CRON_SECRET` | **Từ chối (HTTP `401`)** ở mọi môi trường (kể cả Production, Preview, Development) | Bắt buộc để xác thực các yêu cầu gọi `/api/cron/daily-maintenance` qua `Authorization: Bearer <CRON_SECRET>` hoặc header `x-cron-secret` (so sánh thời gian hằng trên SHA-256). Không chấp nhận query param và không bao giờ fail-open. |
| `PAYMENTS_ENABLED` | **`false` (TẮT — HTTP `503`)** nếu thiếu biến, rỗng hoặc khác chính xác `"true"` | Công tắc bật/tắt luồng thanh toán cũ (`/api/subscription/checkout`, `/api/subscription/confirm`, `/api/subscription/webhook` và trang `/premium/checkout`). Khi tắt, mọi API thanh toán trả `503` (`PAYMENTS_DISABLED`) và trang `/premium/checkout` hiển thị `"Hệ thống chưa mở thanh toán"`. Chỉ đặt `"true"` sau khi hoàn tất rà soát, cấu hình đủ bí mật cổng thanh toán và chủ động mở bán. |

> **Lưu ý pháp chế:** Toàn bộ nội dung FAQ hoàn tiền, quyền lợi gói và điều khoản thanh toán trên `/premium` và `/premium/checkout` **cần được luật sư hoặc bộ phận pháp chế xem xét và phê duyệt** trước khi bật `PAYMENTS_ENABLED="true"` để mở thanh toán thật.
