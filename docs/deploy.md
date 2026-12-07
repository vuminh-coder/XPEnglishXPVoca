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

## 5. Quy trình Rollback và Tắt khẩn cấp (Instant Rollback) khi phát sinh sự cố

### Khi nào dùng Instant Rollback?
- Dùng khi vừa triển khai bản mới hoặc vừa bật biến môi trường mở thanh toán (`PAYMENTS_ENABLED="true"`) trên bản mới và cần **ngắt khẩn cấp ngay trong vài giây** mà không chờ build lại: chuyển Production về snapshot deployment ổn định liền trước (nơi có code và snapshot biến môi trường cũ, ví dụ `PAYMENTS_ENABLED="false"`).
- **Lưu ý quan trọng về Instant Rollback trên Vercel:** thao tác `vercel rollback` trỏ alias Production về đúng snapshot code + env của deployment được chọn và **tạm tắt auto-assignment cho các lần deploy mới** cho tới khi bạn chủ động `vercel promote` hoặc deploy lại.

### Bước 1: Liệt kê các bản Production `READY` gần đây

```powershell
vercel list xp-english-xp-voca --environment production --status READY
```

Chọn `<stable-deployment-url-or-id>` của bản ổn định liền trước hoặc bản lịch sử cần khôi phục.

### Bước 2: Khôi phục Production

- **Rollback tức thì về bản deployment chỉ định:**
  ```powershell
  vercel rollback <stable-deployment-url-or-id> --yes
  ```
- **Kiểm tra trạng thái rollback đang xử lý:**
  ```powershell
  vercel rollback status
  ```
- **Hoặc Promote một bản deployment đã build sẵn lên lại Production:**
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

> [!IMPORTANT]
> **Thay đổi biến môi trường trên Vercel CHỈ có hiệu lực ở bản triển khai MỚI:** Mọi bản deployment đang chạy vẫn giữ nguyên snapshot biến môi trường tại thời điểm bản đó được deploy. Sau khi thêm/sửa `CRON_SECRET` hoặc `PAYMENTS_ENABLED` trên Vercel Dashboard hoặc `vercel env`, **bắt buộc phải triển khai một bản mới** (hoặc `vercel redeploy <deployment-url>` / chạy lại Bước 1–3 mục 3) để cấu hình mới có hiệu lực.

> [!CAUTION]
> **Tuyệt đối KHÔNG bật `PAYMENTS_ENABLED="true"` ở Production trong lúc luồng thanh toán cũ còn tồn tại:** Hai rủi ro kiến trúc đã xác định (**R1** — đơn pending cũ/trùng nội dung chuyển khoản khi đối soát và **R4** — không có trạng thái/cổng đối soát tự động hoàn chỉnh) **chưa được giải quyết ở luồng cũ**. Luồng thanh toán cũ (`/api/subscription/*`) chỉ được giữ ở trạng thái **TẮT mặc định** trên nhánh hotfix này và sẽ được thay thế hoàn toàn bằng luồng thanh toán mới.

| Biến môi trường | Mặc định khi thiếu / rỗng | Ý nghĩa & quy tắc vận hành |
|---|---|---|
| `CRON_SECRET` | **Từ chối (HTTP `401`)** ở mọi môi trường (kể cả Production, Preview, Development) | Bắt buộc để xác thực các yêu cầu gọi `/api/cron/daily-maintenance` qua `Authorization: Bearer <CRON_SECRET>` hoặc header `x-cron-secret` (so sánh thời gian hằng trên SHA-256). Không chấp nhận query param và không bao giờ fail-open. |
| `PAYMENTS_ENABLED` | **`false` (TẮT — HTTP `503`)** nếu thiếu biến, rỗng hoặc khác chính xác `"true"` | Công tắc bật/tắt luồng thanh toán cũ (`/api/subscription/checkout`, `/api/subscription/confirm`, `/api/subscription/webhook` và trang `/premium/checkout`). Khi tắt, mọi API thanh toán trả `503` (`PAYMENTS_DISABLED`), trang `/premium` khóa nút mua thành `Chưa mở bán` và `/premium/checkout` hiển thị `"Hệ thống chưa mở thanh toán"`. **Không bật ở Production đối với luồng cũ**; chỉ chuyển sang luồng mới sau khi triển khai đầy đủ hệ thống thanh toán mới. |
| `VIETQR_BANK_ID`, `VIETQR_BANK_NAME`, `VIETQR_ACCOUNT_NO`, `VIETQR_ACCOUNT_NAME` (tùy chọn `VIETQR_BANK_COPY`) | **Không có giá trị mặc định — trả HTTP `503` (`PAYMENTS_MISCONFIGURED`)** nếu thiếu bất kỳ biến bắt buộc nào | Thông tin tài khoản nhận thanh toán phía máy chủ cho route checkout cũ. Code không chứa bất kỳ số tài khoản hay tên ngân hàng dự phòng nào; nếu `PAYMENTS_ENABLED="true"` mà thiếu cấu hình nhận tiền, API trả `503` (`PAYMENTS_MISCONFIGURED`) và không sinh đơn hàng hay thông tin chuyển khoản. |

### Cách xác nhận giá trị `PAYMENTS_ENABLED` thực tế của bản Production đang chạy

1. **Không** chỉ dựa vào `vercel env ls production` (lệnh này chỉ cho biết cấu hình đang lưu cho các lần deploy **tiếp theo**, không phản ánh snapshot biến môi trường của bản đang phục vụ).
2. Kiểm tra trực tiếp hành vi runtime của bản Production đang chạy (`https://xpenglishvoca.vercel.app`):
   - **Kiểm tra API cổng thanh toán (`GET`):**
     ```powershell
     Invoke-WebRequest -Uri "https://xpenglishvoca.vercel.app/api/subscription/checkout" -Method GET -SkipHttpErrorCheck | Select-Object StatusCode, Content
     ```
     - Trả về **`HTTP 503`** với `code: "PAYMENTS_DISABLED"` (`paymentsEnabled: false`) → bản đang chạy đang **TẮT** thanh toán.
     - Trả về **`HTTP 401`** (khi chưa đăng nhập) hoặc **`HTTP 200`** (khi đã đăng nhập) → bản đang chạy đang **BẬT** (`PAYMENTS_ENABLED="true"`).
   - **Kiểm tra giao diện `/premium`:** mở `https://xpenglishvoca.vercel.app/premium`, nếu các nút chọn gói hiển thị `Chưa mở bán` (trạng thái vô hiệu hóa) → công tắc thực tế trên bản đang chạy đang **TẮT**.

> **Lưu ý pháp chế:** Toàn bộ nội dung FAQ hoàn tiền, quyền lợi gói và điều khoản thanh toán trên `/premium` và `/premium/checkout` **cần được luật sư hoặc bộ phận pháp chế xem xét và phê duyệt** trước khi bật `PAYMENTS_ENABLED="true"` để mở thanh toán thật.

---

## 7. Cấu hình Email khôi phục mật khẩu (Resend) & Địa chỉ liên hệ

Tất cả địa chỉ hỗ trợ, riêng tư và địa chỉ gửi thư giao dịch được đọc tập trung từ biến môi trường qua module `infrastructure/config/contactConfig.ts` (xem mẫu tại `.env.example`) và **không có tên miền dự phòng ngầm định**.

| Biến môi trường | Mặc định khi thiếu / rỗng | Ý nghĩa & quy tắc vận hành |
|---|---|---|
| `RESEND_API_KEY` | **Trả HTTP `503`** tại `POST /api/auth/forgot-password` ở Production | API key Resend phía máy chủ. Nếu thiếu/rỗng ở môi trường Production, endpoint khôi phục mật khẩu từ chối fail-closed (`503`). Ở dev/test chỉ ghi dev-preview log. |
| `RESEND_FROM_EMAIL` | **Không có mặc định — trả HTTP `503`** tại `POST /api/auth/forgot-password` ở Production | Địa chỉ người gửi đã xác thực trên Resend (ví dụ `XP English <no-reply@mail.ten-mien-cua-ban.com>`). Bắt buộc phải thuộc tên miền bạn sở hữu và đã xác minh DNS trong Resend. Nếu Resend từ chối hoặc lỗi mạng lúc gửi, hệ thống vẫn trả phản hồi chung chống dò email nhưng ghi log che địa chỉ người nhận và tăng bộ đếm lỗi cảnh báo (`recordAuthMailFailure`). |
| `SUPPORT_EMAIL` / `NEXT_PUBLIC_SUPPORT_EMAIL` | **Không hiển thị / ẩn liên kết `mailto:`** khi thiếu | Email hỗ trợ người dùng dùng cho trang chủ (`/`) và Điều khoản (`/terms`). Đặt biến `NEXT_PUBLIC_SUPPORT_EMAIL` cho phần hiển thị client-side. |
| `PRIVACY_EMAIL` / `NEXT_PUBLIC_PRIVACY_EMAIL` | **Không hiển thị email dự phòng** khi thiếu | Email tiếp nhận yêu cầu quyền riêng tư / xóa dữ liệu trên `/privacy` (khi thiếu biến, trang chỉ hướng dẫn thao tác tại mục Cài đặt). |

### Hướng dẫn xác minh tên miền trong Resend (DNS SPF / DKIM)

- **Tài liệu chính thức Resend (Verified Domains):** https://resend.com/docs/dashboard/domains/introduction *(kiểm tra ngày `2026-12-07`)*.
- **Quy trình bắt buộc khi bạn đã sở hữu tên miền riêng:**
  1. Trong **Resend Dashboard → Domains → Add Domain**, nên ưu tiên dùng **subdomain riêng** cho email giao dịch (ví dụ `mail.ten-mien-cua-ban.com`) để tách biệt uy tín gửi thư (sending reputation) và không ảnh hưởng bản ghi email gốc của tên miền chính.
  2. Mở tab **Records** của domain vừa thêm trong Resend và khai báo chính xác các bản ghi DNS do Resend sinh ra tại nhà cung cấp DNS (Cloudflare, Route53, Namecheap...):
     - **DKIM (`TXT`):** xác thực chữ ký mật mã cho nội dung thư (thường có host dạng `resend._domainkey` hoặc theo Resend hiển thị).
     - **SPF (`TXT`):** cấp quyền cho hạ tầng gửi của Resend (thường dạng `v=spf1 include:amazonses.com ~all` tại subdomain `send` / return-path theo Resend chỉ định).
     - **MX (cho return-path/bounces):** trỏ host `send` (priority `10` hoặc đúng giá trị trong tab Records) để nhận phản hồi bounce/complaint.
     - **Khuyến nghị bổ sung DMARC (`TXT` tại `_dmarc`):** ví dụ `v=DMARC1; p=none;` giai đoạn theo dõi trước khi siết chặt.
     - *Lưu ý nếu dùng Cloudflare:* nếu Resend yêu cầu bản ghi **CNAME**, bắt buộc tắt proxy (đặt **DNS only / đám mây xám**), không bật đám mây cam nếu không việc xác minh sẽ thất bại.
  3. Quay lại Resend Dashboard bấm **Verify DNS Records** và chờ trạng thái chuyển sang **`verified`** (thường vài phút, tối đa 72 giờ truyền DNS) trước khi đặt `RESEND_API_KEY` + `RESEND_FROM_EMAIL` lên môi trường Production và redeploy.

