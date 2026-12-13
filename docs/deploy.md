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

## 7. Quản trị Chi phí, Giới hạn Token & Bảo mật Gemini API

### 7.1. Cấu hình Model tập trung (`shared/constants/aiEngine.ts`)

- Hệ thống sử dụng duy nhất 1 nguồn cấu hình tại [`shared/constants/aiEngine.ts`](../shared/constants/aiEngine.ts):
  - `DEFAULT_GEMINI_PRIMARY_MODEL = "gemini-2.5-flash"` (env override: `GEMINI_PRIMARY_MODEL`)
  - `DEFAULT_GEMINI_FALLBACK_MODEL = "gemini-2.5-flash-lite"` (env override: `GEMINI_FALLBACK_MODEL`)
  - Mảng retry `GEMINI_MODELS = [PRIMARY_GEMINI_MODEL, FALLBACK_GEMINI_MODEL]` (tối đa 2 upstream calls nếu model chính lỗi non-429; dừng ngay nếu gặp `429`).
- Lưu ý triển khai Vercel/Node: khi đổi `GEMINI_PRIMARY_MODEL` hoặc `GEMINI_FALLBACK_MODEL` trên Production, **cần redeploy** để toàn bộ serverless routes nhận giá trị mới.

### 7.2. Bảng kiểm kê MỌI route / service gọi Gemini API

> API Key luôn đọc server-side qua `GEMINI_API_KEY` (`getServerGeminiApiKey()` trừ `study-rooms/[id]/messages`, `aiSubtitleRefiner`, `videoComprehensionService` đang đọc trực tiếp `process.env.GEMINI_API_KEY` — tuyệt đối không dùng `NEXT_PUBLIC_GEMINI_API_KEY`).

| Route (hoặc endpoint gọi vào service) | Vị trí gọi Gemini (`file:dòng`) | Cần đăng nhập? | Giới hạn theo người dùng / IP hiện tại | Giới hạn kích thước đầu vào & output | Timeout `fetch` |
|---|---|---|---|---|---|
| `POST /api/ai/chat` (conversation / quick_ask / tutor) | `app/api/ai/chat/route.ts:792` | Không bắt buộc (Guest được thử có giới hạn; có DB 503 guard) | `60 req/phút/user` (đăng nhập) · `10 req/phút/IP` (guest); **chưa có trần lượt gọi Gemini/ngày** (chỉ giới hạn XP `50 XP/ngày` quick_ask/tutor) | Tối đa `16` tin nhắn gần nhất, `1000` ký tự/turn, lọc/cắt ngắn `topic*`, `persona*`, `userLevel`, `previousWords`; `maxOutputTokens: 2048` | `AbortSignal.timeout(15_000)` (`15s`) |
| `POST /api/ai/grammar` (tạo 5 bài tập ngữ pháp) | `app/api/ai/grammar/route.ts:107` | Có để gọi Gemini (guest nhận fallback tĩnh tại `:140-215`) | `25 req/phút` (`userId` hoặc IP guest); **chưa có trần/ngày** | Theo `topic` từ `grammarContent.ts` (hoặc chuỗi `topic` nếu không khớp bài); `maxOutputTokens: 4096` | **Chưa có timeout** |
| `POST /api/ai/grammar/explain` (`mode="guide"`) | `app/api/ai/grammar/explain/route.ts:97` | Có (`getAuthenticatedUserId`, 401) | `20 req/phút/user`; cache `sharedStore` 30 ngày; **chưa có trần/ngày** | `topic` khớp regex 1–64 từ bài học tĩnh; `maxOutputTokens: 3000` | **Chưa có timeout** |
| `POST /api/ai/grammar/explain` (`mode="chat"`) | `app/api/ai/grammar/explain/route.ts:181` | Có (`getAuthenticatedUserId`, 401) | `20 req/phút/user`; **chưa có trần/ngày** | **Chưa giới hạn độ dài `messages`**; `maxOutputTokens: 1024` | **Chưa có timeout** |
| `POST /api/ai/writing` (chấm bài Writing tự do) | `app/api/ai/writing/route.ts:76` | Có (`getAuthenticatedUserId`, 401) | `15 req/phút/user`; **chưa có trần/ngày** | **Chưa giới hạn độ dài tối đa `topic` / `essay`**; `maxOutputTokens: 2048` | **Chưa có timeout** |
| `POST /api/ai/exam-explain` (giải thích câu hỏi thi) | `app/api/ai/exam-explain/route.ts:79` | Có (`requireAuthenticatedAiCaller`, 401 + 503 guard) | `15 req/phút/user`; **chưa có trần/ngày** | **Chưa giới hạn độ dài `questionText` / `passageText` / `transcriptText`**; `maxOutputTokens: 1000` | **Chưa có timeout** |
| `POST /api/ai/exam-generate` (sinh đề thi TOEIC/IELTS AI) | `app/api/ai/exam-generate/route.ts:76` | Có (`requireAuthenticatedAiCaller`, 401 + 503 guard) | `10 req/phút/user`; **chưa có trần/ngày** | **Chưa chặn trần `questionCount` khi gọi Gemini** (chỉ cap 20 ở mock); **chưa set `maxOutputTokens`** | **Chưa có timeout** |
| `POST /api/ai/exam-writing-grade` (chấm IELTS/TOEIC Writing) | `app/api/ai/exam-writing-grade/route.ts:73` | Có (`requireAuthenticatedAiCaller`, 401 + 503 guard) | `10 req/phút/user`; **chưa có trần/ngày** | Chỉ chặn tối thiểu `>= 10` ký tự; **chưa chặn độ dài tối đa `userEssay`**, **chưa set `maxOutputTokens`** | **Chưa có timeout** |
| `POST /api/ai/ui-critique` (đánh giá góp ý giao diện) | `app/api/ai/ui-critique/route.ts:59` | Có (`requireAuthenticatedAiCaller`, 401 + 503 guard) | `5 req/phút/user`; **chưa có trần/ngày** | **Chưa giới hạn độ dài `comments` / `route`**; `maxOutputTokens: 2048` | **Chưa có timeout** |
| `POST /api/study-rooms/[id]/messages` (nhắc `@ai` mentor) | `app/api/study-rooms/[id]/messages/route.ts:192` | Có (`getAuthenticatedUserId`, 401) | **Chưa có rate limit riêng cho `@ai` hoặc message/ngày** | **Chưa giới hạn độ dài `content` / `query`**, **chưa set `maxOutputTokens`** | **Chưa có timeout** |
| `POST /api/youtube/study-set` (flashcard & quiz video) | `app/api/youtube/study-set/route.ts:269` | Không bắt buộc (`checkConversationalAiRateLimit`) | `12 req/phút/user` · `5 req/phút/IP` (guest); **chưa có trần/ngày** | Cắt tối đa `60` dòng phụ đề đầu (`subtitles.slice(0, 60)`), chưa cap ký tự/dòng; `maxOutputTokens: 3000` | `AbortSignal.timeout(8_000)` (`8s`) |
| `POST /api/youtube/ai-transcribe` -> `videoAiTranscribeService` | `features/myvideo/services/videoAiTranscribeService.ts:186` | Không bắt buộc (`checkConversationalAiRateLimit`) | `15 req/phút/user` · `5 req/phút/IP` (guest); **chưa có trần/ngày** | Tối đa `3 chunks x 5.500` ký tự transcript; `maxOutputTokens: 4000` | `AbortSignal.timeout(12_000)` (`12s`) |
| `GET`/`POST /api/video-catalog/lessons/[id]/quiz` -> `videoComprehensionService` | `features/listening/services/videoComprehensionService.ts:271` | **Không** (chỉ kiểm trong `POST` sau khi đã gọi `getVideoLessonQuiz(id)`) | **Chưa có rate limit** (có `memoryCache` theo `lessonId`) | Toàn bộ `lesson.segments` từ DB; **chưa set `maxOutputTokens`** | **Chưa có timeout** |
| `GET`/`POST /api/youtube/captions`, `POST /api/youtube/subtitles/{download,inject}` -> `aiSubtitleRefiner` | `features/listening/services/aiSubtitleRefiner.ts:139` | Không bắt buộc (`checkConversationalAiRateLimit` trên `force=1` và download/inject) | `15/5 req/phút` (`captions?force=1`), `30/10 req/phút` (`download`/`inject`); chỉ chạy nếu ASR < 25% dấu câu & `<= 8` batch | Tối đa `8` batch x `<= 220` từ/lần (~1.760 từ); `maxOutputTokens: 2500` | `AbortController` `6.500ms` (`6.5s`) |

> Ngoài ra: `app/api/ai/pronunciation/route.ts` dùng Levenshtein nội bộ (không gọi Gemini); `app/api/ai/chatbot/recommendations/route.ts` chỉ truy vấn DB/cache (không gọi Gemini); `app/api/tts/route.ts` gọi Google Translate TTS endpoint (không gọi Gemini).

### 7.3. Đề xuất Hạn mức Ngày (Daily Per-User / IP Quota) & Bảo vệ chi phí tiếp theo

Vì phần lớn route hiện tại chỉ giới hạn theo cửa sổ **1 phút trên RAM** (`isRateLimited`), nếu một user/IP lặp đều đặn cả ngày hoặc khi scale nhiều serverless instances, chi phí Gemini vẫn có thể tăng đột biến. Đề xuất các ngưỡng áp dụng qua `sharedStore` / `consumeDailyCounterQuota`:

| Nhóm tính năng | Người dùng đăng nhập (đề xuất/ngày) | Khách Guest / IP (đề xuất/ngày) | Khuyến nghị kỹ thuật kèm theo |
|---|---|---|---|
| Hội thoại AI & Gia sư (`/api/ai/chat`) | `120 lượt/ngày` (đủ ~12–15 phiên đầy đủ để chạm trần `240 XP/ngày`) | `15 lượt/ngày/IP` (hiện chỉ có `10 req/phút`) | Cảnh báo mềm khi còn 10 lượt; ép dùng `FALLBACK_GEMINI_MODEL` nếu vượt 80% |
| Chấm Writing & Thi thử (`writing`, `exam-writing-grade`, `exam-generate`, `exam-explain`) | `40 lượt/ngày` | Bắt buộc đăng nhập (đã chặn `401`) | Thêm `maxLength` input (vd. 15.000 ký tự bài essay), `maxOutputTokens`, `AbortSignal.timeout(15_000)` |
| Ngữ pháp & `@ai` phòng học (`grammar`, `grammar/explain`, `study-rooms/[id]/messages`) | `60 lượt/ngày` (`@ai` riêng tối đa `20 lượt/ngày/user`) | `grammar` đã rơi về fallback tĩnh cho guest | Bổ sung `isRateLimited` + `AbortSignal.timeout(12_000)` + `maxOutputTokens` |
| YouTube AI (`study-set`, `ai-transcribe`, `video quiz`, `subtitles refiner`) | `30 lượt/ngày` | `5 lượt/ngày/IP` (hoặc yêu cầu đăng nhập cho `ai-transcribe`) | Cache kết quả theo `videoId` trên `sharedStore` / DB để tránh gọi lặp cùng video |

### 7.4. Danh sách vận hành Google Cloud Console (Thực hiện thủ công khi mở Production)

1. **Thiết lập Ngân sách & Cảnh báo Chi phí (Google Cloud Billing -> Budgets & Alerts):**
   - Tạo Budget theo tháng cho Project chứa Gemini API Key (ví dụ ngưỡng cảnh báo email/Slack tại **50%**, **80%**, **100%** ngân sách).
   - Đặt hạn mức Quota cứng (`Requests per minute` / `Tokens per minute`) trong Google AI Studio / Google Cloud Console API Quotas tương xứng lưu lượng thực tế.
2. **Khóa phạm vi API Key (API Key Restrictions trong Google Cloud Credentials):**
   - **API restrictions:** chỉ cấp quyền duy nhất cho **Generative Language API** (`generativelanguage.googleapis.com`), không để *Don't restrict key*.
   - **Application / IP restrictions:** nếu Vercel sử dụng Static IPs hoặc qua proxy cố định, khóa theo IP egress; tối thiểu tách **2 API key riêng** cho `Development/Preview` (quota thấp) và `Production`.
   - **Quy tắc bảo mật khóa:** tuyệt đối không commit `.env*`, không dùng biến `NEXT_PUBLIC_GEMINI_API_KEY`, và kiểm tra log/stack trace trước khi đẩy lên client (`safeApiErrorMessage`).
3. **Kế hoạch vá kỹ thuật đồng bộ sau giai đoạn Hội thoại AI:**
   - Chuẩn hóa toàn bộ 9 vị trí `fetch(generativelanguage...)` chưa có timeout để dùng `AbortSignal.timeout(12_000..15_000)` và giới hạn `maxOutputTokens` + kích thước prompt.
   - Đưa rate limit / daily quota từ RAM `Map` sang `ephemeral_states` / Redis để không bị reset khi serverless cold start.
---

## 8. Cấu hình Email khôi phục mật khẩu (Resend) & Địa chỉ liên hệ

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
