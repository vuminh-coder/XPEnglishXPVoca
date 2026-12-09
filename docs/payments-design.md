# Thiết Kế Kỹ Thuật Hệ Thống Thanh Toán & Quyền Lợi Premium (XP English | XP Voca)

> **Trạng thái:** Giai đoạn 1 — Thiết kế kỹ thuật (**ĐÃ CHỐT QUYẾT ĐỊNH 1.a**)  
> **Nhánh làm việc:** `feat/premium-redesign`  
> **Ngày lập:** `2026-12-07`  
> **Phạm vi:** Làm lại end-to-end luồng thanh toán `/premium` & `/premium/checkout`, mô hình dữ liệu Postgres/Prisma, API backend, webhook, đối soát, hệ thống entitlement phía máy chủ và công cụ duyệt tay tối thiểu.

---

## Tài Liệu Chính Thức Đã Tham Chiếu

| Nguồn | URL chính thức | Ngày truy cập | Phạm vi dùng trong thiết kế |
| :--- | :--- | :--- | :--- |
| **payOS Docs & Webhook** | `https://payos.vn/docs` <br> `https://payos.vn/docs/du-lieu-tra-ve/webhook` | `2026-12-07` | Trạng thái link thanh toán (`PENDING`, `PAID`, `CANCELLED`, `EXPIRED`, `PROCESSING`), cấu trúc webhook, chữ ký HMAC-SHA256, giới hạn mô tả 25 ký tự, `expiredAt`, yêu cầu phản hồi `HTTP 2xx`. |
| **payOS Node SDK (`@payos/node`)** | `https://github.com/payOSHQ/payos-lib-node` | `2026-12-07` | Phiên bản kiểm tra `2.0.6` (giấy phép `ISC`, phát hành `2026-11-12`), API `paymentRequests.create/get/cancel` và `webhooks.verify`. |
| **SePay Docs & Sandbox** | `https://docs.sepay.vn` | `2026-12-07` | Cơ chế webhook biến động số dư (`Authorization: Apikey ...` hoặc `X-SePay-Signature` + `X-SePay-Timestamp` HMAC-SHA256), phản hồi `HTTP 200/201` `{"success": true}`, Transaction API & Test Mode. |
| **Vercel Cron Jobs Docs** | `https://vercel.com/docs/cron-jobs/manage-cron-jobs` | `2026-12-07` | Cách Vercel gửi `GET` kèm `Authorization: Bearer <CRON_SECRET>`, giới hạn gói Hobby (1 lần/ngày, jitter 15 phút) so với gói Pro (tối đa 1 phút/lần). |

---

## Tóm Tắt Hiện Trạng & Rủi Ro Từ Giai Đoạn 0

Kiến trúc cũ ở `app/api/subscription/*`, `features/premium/services/subscriptionActivation.ts`, `features/premium/hooks/useCheckoutPayment.ts` và `stores/userStore.ts` tồn tại 8 rủi ro chính (`R1–R8`), nổi bật là:
1. `POST /api/subscription/confirm` cho phép chính người dùng cuối hoặc caller không xác thực thanh toán kích hoạt hoặc gia hạn đơn (`pendingOrder` không bắt buộc có giao dịch ngân hàng), cộng thêm UI checkout có `localStorage` fallback và STK dự phòng hardcoded.
2. `POST /api/subscription/webhook` không ghi bảng idempotency theo `eventId`, không kiểm tra `timestamp`/kiểu tiền vào/số tài khoản nhận, không xác thực chữ ký theo raw body chuẩn nhà cung cấp, và trả `404` khi đơn đã hoàn tất (gây retry thừa).
3. Thiếu bảng `SubscriptionEntitlement` và bảng `PaymentEvent`; quyền lợi `isPremium` chỉ lưu trực tiếp trên `Profile` và mới chỉ được kiểm tra X2 XP tại `/api/user/activity-award` & `/api/onboarding/complete` (**R5**: `X2 XP` có thể còn hiệu lực sau khi hết hạn vì route chỉ đọc cột `isPremium` mà không kiểm tra `premiumExpiresAt > now` — **được chốt xử lý ở S6** bằng hàm trung tâm đọc `SubscriptionEntitlement` còn hạn, xem mục bổ sung cuối tài liệu).

---

## 1.a Quyết Định Đã Chốt (`2026-12-07`)

| Câu hỏi | Quyết định cuối cùng | Ghi chú triển khai |
| :--- | :--- | :--- |
| **Q1. Nhà cung cấp** | **PayOS** làm cổng chính + interface **`PaymentProvider`** tách biệt | PayOS xử lý VietQR/chuyển khoản A2A; hệ thống VietQR tĩnh & SePay cũ ngừng hoạt động sau khi chuyển; giữ `PaymentProvider` sạch để cắm cổng thẻ nếu cần. |
| **Q2. Gói & Giá** | Giữ giá **`monthly` (`99.000 đ` / 30 ngày)** và **`yearly` -> đổi nhãn `"15 tháng"` (`828.000 đ` / cố định `456 ngày`)**; **ngừng bán mới `lifetime`** | Chọn **1 quy tắc ngày cố định** (`30` ngày / `456` ngày UTC ms) để khớp `subscriptionActivation.ts` & test biên; đặt `lifetime.active = false` trong `PlanCatalog`, giữ nguyên quyền cho tài khoản cũ. |
| **Q3. Gia hạn** | **Cộng dồn từ `max(endsAt, now)`**; đang có `LIFETIME` active -> trả **`HTTP 409`** | Chống mất ngày cũ khi gia hạn và chặn mua thêm khi đã có quyền trọn đời. |
| **Q4. Thời hạn đơn** | **`15 phút` (`900 giây`)** | Đồng bộ `expiresAt` phía server và `expiredAt` gửi sang cổng PayOS. |
| **Q5. Ca lệch (cập nhật)** | - **Trả đúng số tiền + đúng mã nhưng trễ `<= 24h`** (đơn chưa hủy/hoàn): **tự kích hoạt**, ghi trạng thái/cờ **`LATE_PAID`** <br> - **Trả thừa**: **tự kích hoạt** và đánh dấu chờ hoàn phần dư <br> - **Trả thiếu / sai mã / trả 2 lần**: **`NEEDS_REVIEW`** | Hạn chế kẹt đơn cho ca chuyển trễ trong 24h hoặc chuyển dư nhẹ; mọi ca trả thiếu/sai mã/trả 2 lần đều vào hàng đợi Admin duyệt tay. *(Sẽ đồng bộ mã `orderService.ts` ở đợt sau H1–H4/G1–G3 hoặc đầu S5 theo duyệt).* |
| **Q6. Hoàn tiền** | **Hoàn tiền thủ công chỉ cho lỗi hệ thống hoặc trả trùng** | **GỠ NGAY** chữ `"hoàn tiền 100% trong 7 ngày"` và mọi lời hứa chưa có quy trình phía sau (`CheckoutOrderSummary.tsx`, `legal.ts`). |
| **Q7. Quyền lợi & Chặn tính năng** | **Phương án A:** Giữ nội dung mở; sửa copy khớp thực tế (gỡ `"39 đề thi và gia sư AI"`). **KHÔNG áp X2 XP cho bảng xếp hạng / PvP** | Xem mục **G3** bên dưới: đề xuất tách XP xếp hạng/PvP (`rankingXp`) khỏi XP học tập cá nhân (`totalXp`) để tránh mất công bằng xếp hạng. |
| **Q8. Admin** | Dùng **`Profile.role === "ADMIN"`** + lý do `>= 10` ký tự + `AuditLog` | Email cảnh báo cấu hình qua `PAYMENTS_ALERT_EMAIL` (chỉ đặt trong biến môi trường). |
| **Q9. Ngưỡng & Kênh cảnh báo** | Email Admin (`PAYMENTS_ALERT_EMAIL`) + hộp cảnh báo trên `/admin` theo các ngưỡng đã chốt | Gồm cả ngưỡng **`đơn PAID > 24h chưa có entitlement`** cho chu kỳ cron Vercel Hobby. |
| **Q10. Cron Vercel** | Giữ thiết kế on-demand polling (`GET /api/payments/orders/[id]`) + cron hằng ngày | Bạn tự kiểm tra gói Vercel thực tế; cân nhắc nâng Pro khi doanh thu vượt phí Pro. |
| **Phụ thuộc** | **Đã duyệt cài `zod@4.6.7` + `@payos/node@2.0.6`** | Ghim phiên bản chính xác, kiểm tra giấy phép & chạy `npm audit signatures`. |

---

### Bảng phân tích chi tiết lúc đặt câu hỏi (lưu trữ tham khảo)

> **Nguyên tắc:** Không tự ý quyết định nhà cung cấp, giá, thời hạn, chính sách hoàn tiền hoặc phạm vi khóa tính năng. Dưới đây là 10 điểm cần chốt, kèm khuyến nghị và lý do kỹ thuật.

### Q1. Chọn nhà cung cấp thanh toán chính (`PayOS` vs `SePay`)

| Tiêu chí so sánh | Hướng A: **PayOS** (Cổng VietQR có Link thanh toán + API tra/hủy) | Hướng B: **SePay** (Dịch vụ webhook biến động số dư ngân hàng) |
| :--- | :--- | :--- |
| **Khởi tạo đơn & QR** | Có API tạo link thanh toán (`POST /v2/payment-requests`) sinh sẵn VietQR động, `checkoutUrl`, `paymentLinkId`, hỗ trợ khóa `expiredAt`. | Không quản lý vòng đời link đơn hàng gốc; hệ thống tự ghép ảnh QR (`vietqr.app`) kèm mã nội dung chuyển khoản vào STK cố định. |
| **Xác thực Webhook (P3)** | Ký `HMAC-SHA256` trên trường `data` (sắp theo alphabet) bằng `CHECKSUM_KEY`. Không có header timestamp riêng -> tự đối chiếu thêm `transactionDateTime` + dedup `(provider, eventId)` + tra lại API. | Hỗ trợ chọn `HMAC-SHA256` (`X-SePay-Signature` + `X-SePay-Timestamp`), `Authorization: Apikey ...` hoặc OAuth2. Hỗ trợ trực tiếp `rawBody`. |
| **Tra trạng thái & Hủy (P4)** | Có API chuẩn theo `orderCode`: `get(orderCode)` trả trạng thái `PENDING`/`PAID`/`CANCELLED`/`EXPIRED`, và `cancel(orderCode)`. | Không có khái niệm "hủy đơn ở cổng"; đối soát qua `GET /api/v1/transactions` lọc theo ngày/tiền/nội dung rồi tự khớp chuỗi. |
| **Sandbox / Kiểm thử** | Kênh test tách biệt trên `my.payos.vn` với bộ `ClientId/ApiKey/ChecksumKey` sandbox riêng. | Có `Test Mode` và SePay CLI mô phỏng biến động số dư trên `my.sepay.vn`. |
| **Điều kiện đăng ký (KYC)** | Hỗ trợ **Cá nhân có CCCD gắn chip** (không cần GPKD/MST) nếu dùng tài khoản chính chủ tại ngân hàng liên kết (MB, ACB, BIDV, OCB, MSB, KienlongBank...). Tiền về thẳng STK A2A. | Liên kết trực tiếp với nhiều ngân hàng Việt Nam (kể cả các ngân hàng cá nhân sẵn có ngoài danh sách PayOS) qua đồng bộ biến động số dư. |
| **Chi phí (theo docs `2026-12-07`)** | Tặng gói giao dịch miễn phí ban đầu; các gói tiếp theo tính theo số lượt giao dịch (không thu % giá trị đơn). | Miễn phí tiền ra; giao dịch tiền vào tính theo hạn mức gói tháng/eShop (phí cố định theo gói quy mô giao dịch). |

* **Khuyến nghị:** Chọn **PayOS** làm nhà cung cấp chính (`primary`), đồng thời thiết kế `PaymentProvider` adapter sạch phía sau interface chung để sau này có thể bổ sung **SePay** làm phương án dự phòng nếu bạn dùng ngân hàng không thuộc danh sách cá nhân của PayOS.
* **Lý do:** PayOS đáp ứng trực tiếp nguyên tắc **P4** (có API `get(orderCode)` kiểm tra lại trạng thái trước khi cấp quyền và `cancel(orderCode)` khi người dùng hủy đơn), không yêu cầu tự ghép STK nhạy cảm trên URL phía client, và phù hợp cho cá nhân đăng ký bằng CCCD.
* **Câu hỏi chốt:** Bạn chọn **PayOS**, **SePay**, hay **PayOS chính + chuẩn bị sẵn adapter SePay**? Tài khoản ngân hàng dự kiến nhận tiền đã hỗ trợ PayOS chưa?

### Q2. Danh mục gói, Giá và Có giữ gói `lifetime` không?

Hiện tại `features/premium/constants/index.ts` định nghĩa 3 gói:
* `monthly`: `99.000 đ` / 30 ngày (+1 Khiên Streak, X2 XP)
* `yearly`: `828.000 đ` / 15 tháng (`456` ngày hay `450` ngày? — hiện code cũ `subscriptionActivation.ts` cộng `456 ngày`, tương đương ~15 tháng; +3 Khiên Streak, trang bị Cú Vàng, X2 XP)
* `lifetime`: `1.490.000 đ` / Không giới hạn (+99 Khiên Streak, Vương Miện Vàng, Cú Vàng, X2 XP)

* **Lưu ý hiện trạng UI:** Ở GĐ trước, trang `/premium` chỉ hiển thị 2 gói chính (`monthly` và `yearly`), còn `lifetime` chỉ tồn tại trong `PLANS` và truy cập được qua `?plan=lifetime` tại `/premium/checkout`.
* **Khuyến nghị:**
  1. Giữ nguyên mức giá hiện hành (`99.000 đ`, `828.000 đ`, `1.490.000 đ`) nếu chưa muốn đổi bảng giá, nhưng chuẩn hóa **số ngày chính xác trong DB `PlanCatalog`** (`monthly = 30 ngày`, `yearly = 450 ngày` hoặc `456 ngày` chốt 1 con số cố định).
  2. Chốt dứt khoát **giữ gói `lifetime` công khai** (hiển thị lại hoặc giữ ở `/premium` & `/premium/checkout`) **hay ngừng bán `lifetime`** (chỉ giữ để tương thích tài khoản cũ đã mua). Nếu bán ở checkout thì nên hiển thị minh bạch trên `/premium` thay vì chỉ đi đường query `?plan=lifetime`.
* **Câu hỏi chốt:** Bạn muốn giữ nguyên giá & cả 3 gói (`monthly`, `yearly`, `lifetime`), hay chỉ giữ 2 gói (`monthly`, `yearly`) cho người mua mới?

### Q3. Quy tắc gia hạn & nâng cấp khi đang còn hạn

* **Khuyến nghị:**
  * Nếu đang có gói có thời hạn (`ACTIVE`, `endsAt > now`): **cộng dồn thời hạn** từ `max(existing.endsAt, now)` (`baseStart = existing.endsAt`, giữ nguyên ngày cũ đúng như FAQ hiện tại trên `/premium`).
  * Nếu tài khoản đã có gói `LIFETIME` đang `ACTIVE`: **chặn tạo đơn mới** (`HTTP 409`) để tránh người dùng trả tiền lần hai cho quyền lợi đã vĩnh viễn.
  * Không nhân đôi quà tặng quá mức bất thường nếu admin/user test nhiều lần trong sandbox, nhưng mỗi đơn thật `PAID` cấp đúng phần quà kèm theo gói một lần duy nhất (gắn `sourceOrderId`).
* **Câu hỏi chốt:** Bạn đồng ý quy tắc **cộng dồn từ `endsAt` hiện tại** và **chặn mua thêm khi đã `LIFETIME`** chứ?

### Q4. Thời hạn mỗi đơn thanh toán (`PENDING`)

* **Khuyến nghị:** **`15 phút` (`900 giây`)** — khớp với đồng hồ UX checkout hiện tại, vừa đủ cho người dùng mở app ngân hàng quét VietQR, vừa hạn chế đơn treo kéo dài. Gửi `expiredAt` tương ứng sang PayOS để link tự đóng đồng bộ.
* **Câu hỏi chốt:** Giữ **`15 phút`** hay muốn đổi thành `10` hoặc `30 phút`?

### Q5. Xử lý các ca lệch tiền & lệch thời gian (trả thiếu / trả thừa / trả trễ / trả 2 lần)

* **Khuyến nghị:** Không tự ý cấp quyền bằng số tiền sai, cũng không âm thầm nuốt tiền. Mọi ca lệch tiền (`amount !== order.amountVnd`), trả sau khi đơn đã `EXPIRED`/`CANCELLED`, hoặc trả 2 lần cho cùng 1 đơn đều ghi nhận `PaymentEvent` đầy đủ, chuyển đơn (hoặc gắn cờ) sang **`NEEDS_REVIEW`**, thông báo rõ mã đơn cho người dùng và báo admin duyệt tay/hoàn tiền.
  * *Riêng ca trả trễ trong cửa sổ ân hạn ngắn (ví dụ <= 5 phút sau `expiresAt`) nếu đơn chưa hủy và đúng tuyệt đối số tiền:* Có thể cân nhắc tự khớp hay vẫn đưa vào `NEEDS_REVIEW`? **Khuyến nghị an toàn:** đưa hết các đơn quá `expiresAt` vào `NEEDS_REVIEW` (hoặc tối đa grace 2 phút nếu PayOS đã khớp `PAID` trước khi cron hết hạn), tránh tranh chấp giá khi đổi gói.
* **Câu hỏi chốt:** Bạn đồng ý mọi ca sai tiền / trả sau `expiresAt` / trả 2 lần đều vào **`NEEDS_REVIEW`** để admin xử lý chứ?

### Q6. Chính sách hoàn tiền & Điều khoản sử dụng (`/premium/terms`)

* **Hiện trạng:** Ở `features/premium/constants/legal.ts`, điều khoản hiện tại chưa hứa hoàn tiền 7 ngày (UI mock cũ trước đây từng ghi câu "Cam kết hoàn tiền 100% trong 7 ngày" và đã được gỡ khỏi `/premium`). PayOS A2A không có nút API hoàn tiền tự động về thẻ/TK người mua (chuyển khoản hoàn thực hiện thủ công từ TK chủ shop).
* **Khuyến nghị:** Áp dụng chính sách **Không tự động hoàn tiền** cho gói số đã kích hoạt, **chỉ hoàn tiền thủ công 100%** khi có lỗi kỹ thuật từ hệ thống, thanh toán trùng đơn, hoặc chuyển nhầm/thiếu/thừa không thể kích hoạt. Đồng bộ câu chữ này vào `features/premium/constants/legal.ts` để trung thực 100%.
* **Câu hỏi chốt:** Bạn chọn **Hoàn tiền có điều kiện do lỗi/trùng đơn (thủ công)** hay **Hỗ trợ hoàn tiền tự nguyện trong X ngày đầu**?

### Q7. Quyền lợi thực tế & Chặn tính năng theo gói (`KHÔNG KHỚP` từ Giai đoạn 0.4)

* **Hiện trạng 0.4:** Hiện tại chưa có tính năng học tập hay AI nào chặn tài khoản Free trên server; chỉ có `/api/user/activity-award` và `/api/onboarding/complete` nhân đôi XP (mà `activity-award` còn quên kiểm tra hạn `premiumExpiresAt`). Trong khi `/api/exams/attempts`, `/api/games/record`, `/api/pvp/match-submit`, `/api/reading/[id]/submit`, `/api/user/skill-practice` chưa áp dụng X2 XP.
* **Hai phương án lựa chọn:**
  * **Phương án A (Giữ mô hình Boost + Quà như nội dung `/premium` hiện tại):** Free mở toàn bộ bài học/đề thi hiện có; Premium nhận **X2 XP nhất quán trên mọi route học/thi/game/PvP/reading**, **Khiên bảo vệ Streak**, **Vật phẩm hồ sơ (Cú Vàng, Vương Miện Vàng)** và **Ưu đãi gia hạn cộng dồn** — không khóa bài học của người dùng Free.
  * **Phương án B (Bổ sung giới hạn lượt AI cho Free):** Giữ mọi quyền ở A, cộng thêm **giới hạn lượt mỗi ngày cho AI Tutor / Chấm viết / Ngữ pháp / Phát âm** ở server (`infrastructure/security/aiGuard.ts` + DB quota) cho tài khoản Free (ví dụ: 5–10 lượt/ngày), và **không giới hạn (hoặc hạn mức rất cao)** cho Premium.
* **Khuyến nghị:** Chọn **Phương án A** trong bản làm lại thanh toán này để phạm vi tập trung tuyệt đối vào sự an toàn của luồng tiền & đồng bộ X2 XP toàn hệ thống; hoặc chọn **Phương án B** nếu bạn muốn Premium có giá trị khóa tính năng AI rõ rệt (nếu chọn B, cần chốt luôn hạn mức Free/ngày cho AI để cập nhật cả bảng so sánh `/premium`).
* **Câu hỏi chốt:** Bạn chọn **Phương án A** hay **Phương án B** (nếu B, hạn mức Free/ngày là bao nhiêu)?

### Q8. Phân quyền Admin duyệt tay & Hoàn tiền

* **Khuyến nghị:** Chỉ tài khoản có `Profile.role === "ADMIN"` (được nâng cấp qua CLI `scripts/promote-admin.ts` ở server/DB nội bộ, không có API tự nâng quyền) mới truy cập được hàng đợi `NEEDS_REVIEW` và các hành động `APPROVE_PAID`, `MARK_REFUNDED`, `REJECT_CANCEL`. Mọi thao tác bắt buộc nhập lý do tối thiểu 10 ký tự và ghi `AuditLog`.
* **Câu hỏi chốt:** Giữ cơ chế `Profile.role === "ADMIN"` như hiện tại? Email quản trị nhận cảnh báo là gì?

### Q9. Ngưỡng cảnh báo & Kênh nhận cảnh báo (`1.f`)

* **Khuyến nghị:**
  * Ngưỡng mặc định:
    1. Lỗi xác thực chữ ký webhook `>= 5` lần trong `5 phút`.
    2. Bất kỳ giao dịch nào rơi vào `NEEDS_REVIEW` (trả lệch tiền, trả trễ, không khớp đơn).
    3. Đối soát phát hiện bất thường toàn vẹn dữ liệu (`PAID` nhưng thiếu `SubscriptionEntitlement`, hoặc ngược lại) `>= 1` ca.
    4. Tỷ lệ đơn `FAILED` từ cổng thanh toán `>= 3` lần liên tiếp trong `10 phút`.
  * Kênh nhận cảnh báo: **Email quản trị qua Resend** (`RESEND_API_KEY`, gửi tới `PAYMENTS_ALERT_EMAIL`) + **Hộp cảnh báo trong trang `/admin`**, kèm tùy chọn webhook Slack/Discord qua env `PAYMENTS_ALERT_WEBHOOK_URL` nếu bạn muốn bổ sung sau.
* **Câu hỏi chốt:** Bạn có đồng ý các ngưỡng trên và dùng **Email Admin + trang `/admin`** làm kênh cảnh báo chính không?

### Q10. Tần suất Cron Đối soát trên Vercel (`Hobby` vs `Pro`)

* **Ràng buộc Vercel (`vercel.json` & docs `2026-12-07`):** Vercel **Hobby** chỉ cho phép tối đa **1 cron/ngày** (`"0 17 * * *"` như hiện có); nếu cấu hình `*/5 * * * *` trên gói Hobby, quá trình deploy lên Vercel sẽ báo lỗi cấu hình cron.
* **Khuyến nghị:** Thiết kế 2 lớp để chạy an toàn trên cả Hobby lẫn Pro:
  1. **Lớp tức thời khi checkout (On-demand Reconciliation):** Khi `GET /api/payments/orders/[id]` được trang checkout gọi polling cho đơn đang `PENDING` quá `15–20 giây` (hoặc vừa chạm mốc `expiresAt`), server chủ động gọi API `getOrderStatus` của nhà cung cấp (có khóa cooldown 10s trong `sharedStore`/DB) để tự chốt đơn nếu webhook bị trễ/mất.
  2. **Lớp Cron định kỳ (`/api/cron/payments-reconcile`):** Mặc định gắn chạy hằng ngày trong `vercel.json` (an toàn với Hobby) hoặc `*/10 * * * *` nếu tài khoản Vercel của bạn đang ở gói **Pro** / có trigger ngoài bằng `CRON_SECRET`.
* **Câu hỏi chốt:** Tài khoản Vercel hiện tại đang dùng gói **Hobby** hay **Pro**? (Để cấu hình đúng lịch cron trong `vercel.json` ở GĐ 3).

---

## 1.b Mô Hình Dữ Liệu Đề Xuất (Prisma / PostgreSQL — Chỉ Additive)

### Quy ước bắt buộc
* **Additive only:** Không xóa, đổi tên hay thu hẹp các bảng/cột hiện có (`SubscriptionOrder`, `Profile.isPremium`, `Profile.premiumTier`, `Profile.premiumStartedAt`, `Profile.premiumExpiresAt`, `Profile.streakFreezes`).
* **Tiền tệ:** Toàn bộ cột tiền là `Int` tính theo **số nguyên VND** (không dùng `Float`/`Decimal` gây sai số dấu phẩy động).
* **Thời gian:** Lưu hoàn toàn bằng `DateTime` UTC (`timestamptz` trên PostgreSQL); việc tính `now` và so sánh hết hạn diễn ra hoàn toàn ở máy chủ.
* **Chốt chặn cuối DB:** Mọi ràng buộc chống cấp trùng, chống trùng webhook, chống trùng `idempotencyKey` phải được thực thi bằng **`@unique` / `@@unique` trong PostgreSQL**, không chỉ kiểm tra bằng `if` trên Node.js.

### Sơ đồ đề xuất các model mới trong `prisma/schema.prisma`

```prisma
enum PaymentOrderStatus {
  PENDING
  PAID
  EXPIRED
  CANCELLED
  FAILED
  NEEDS_REVIEW
  REFUNDED
}

enum PaymentProviderType {
  PAYOS
  SEPAY
}

enum PaymentEventProcessingStatus {
  RECEIVED
  PROCESSED
  IGNORED
  NEEDS_REVIEW
  ERROR
}

enum EntitlementStatus {
  ACTIVE
  EXPIRED
  REVOKED
  SUPERSEDED
}

model PlanCatalog {
  id                  String   @id // "monthly" | "yearly" | "lifetime"
  name                String
  badge               String?
  durationDays        Int?     // 30 | 450 (hoặc 456) | null khi isLifetime = true
  isLifetime          Boolean  @default(false)
  amountVnd           Int      // Giá gốc do server kiểm soát (VND)
  streakFreezesGift   Int      @default(0)
  unlockItemsJson     Json     @default("[]") // VD: ["premium_owl", "golden_badge"]
  active              Boolean  @default(true)
  sortOrder           Int      @default(0)
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt

  orders              PaymentOrder[]
  entitlements        SubscriptionEntitlement[]

  @@map("plan_catalog")
}

model PaymentOrder {
  id                    String             @id @default(uuid())
  userId                String
  planId                String
  amountVnd             Int                // Snapshot tại thời điểm tạo đơn
  currency              String             @default("VND")
  durationDaysSnapshot  Int?               // Snapshot số ngày tại thời điểm tạo
  isLifetimeSnapshot    Boolean            @default(false)
  streakFreezesSnapshot Int                @default(0)
  unlockItemsSnapshot   Json               @default("[]")
  status                PaymentOrderStatus @default(PENDING)
  provider              PaymentProviderType
  providerOrderCode     BigInt             @unique // Số ngẫu nhiên an toàn (10-12 chữ số), KHÔNG chứa PII
  providerPaymentLinkId String?            @unique
  transferSyntax        String?            @unique // Mã nội dung CK ngắn không PII (<= 20 ký tự)
  checkoutUrl           String?
  qrCodeData            String?            @db.Text // Chuỗi QR payload từ cổng thanh toán (không chứa bí mật)
  idempotencyKey        String
  expiresAt             DateTime
  paidAt                DateTime?
  cancelledAt           DateTime?
  refundedAt            DateTime?
  lastProviderSyncAt    DateTime?
  receivedAmountVnd     Int?
  failureReason         String?
  notes                 String?
  createdAt             DateTime           @default(now())
  updatedAt             DateTime           @updatedAt

  user        Profile                  @relation(fields: [userId], references: [id], onDelete: Cascade)
  plan        PlanCatalog              @relation(fields: [planId], references: [id], onDelete: Restrict)
  events      PaymentEvent[]
  entitlement SubscriptionEntitlement?

  @@unique([userId, idempotencyKey])
  @@index([userId, status, createdAt])
  @@index([status, expiresAt])
  @@index([createdAt])
  @@map("payment_orders")
}

model PaymentEvent {
  id               String                       @id @default(uuid())
  provider         PaymentProviderType
  providerEventId  String                       // PayOS: `${orderCode}:${reference}` | SePay: String(id)
  orderId          String?
  providerOrderCode BigInt?
  eventType        String                       // "PAYMENT_WEBHOOK" | "RECONCILE_POLL" | "MANUAL_REVIEW"
  signatureValid   Boolean
  processingStatus PaymentEventProcessingStatus @default(RECEIVED)
  amountVnd        Int?
  errorReason      String?
  maskedPayload    Json                         // Đã xóa/che STK đầy đủ, chữ ký, bí mật
  receivedAt       DateTime                     @default(now())
  processedAt      DateTime?

  order PaymentOrder? @relation(fields: [orderId], references: [id], onDelete: SetNull)

  @@unique([provider, providerEventId])
  @@index([orderId, receivedAt])
  @@index([processingStatus, receivedAt])
  @@index([signatureValid, receivedAt])
  @@map("payment_events")
}

model SubscriptionEntitlement {
  id            String            @id @default(uuid())
  userId        String
  orderId       String?           @unique // Chốt chặn cuối: 1 đơn mới chỉ cấp entitlement ĐÚNG 1 LẦN
  legacyOrderId String?           @unique // Chốt chặn cuối khi backfill từ bảng legacy SubscriptionOrder
  planId        String
  startsAt      DateTime
  endsAt        DateTime?         // NULL khi isLifetime = true
  isLifetime    Boolean           @default(false)
  status        EntitlementStatus @default(ACTIVE)
  source        String            @default("PAYMENT") // "PAYMENT" | "ADMIN_OVERRIDE" | "LEGACY_BACKFILL"
  revokedAt     DateTime?
  revokeReason  String?
  createdAt     DateTime          @default(now())
  updatedAt     DateTime          @updatedAt

  user  Profile       @relation(fields: [userId], references: [id], onDelete: Cascade)
  order PaymentOrder? @relation(fields: [orderId], references: [id], onDelete: Restrict)
  plan  PlanCatalog   @relation(fields: [planId], references: [id], onDelete: Restrict)

  @@index([userId, status, endsAt])
  @@index([userId, isLifetime, status])
  @@map("subscription_entitlements")
}

model AuditLog {
  id         String   @id @default(uuid())
  actorId    String
  actorRole  String
  action     String   // "ORDER_APPROVE_PAID" | "ORDER_MARK_REFUNDED" | "ORDER_REJECT" | "ENTITLEMENT_GRANT" | "ENTITLEMENT_REVOKE"
  targetType String   // "PaymentOrder" | "SubscriptionEntitlement"
  targetId   String
  reason     String
  metadata   Json?
  ipHash     String?
  createdAt  DateTime @default(now())

  @@index([targetType, targetId, createdAt])
  @@index([actorId, createdAt])
  @@map("audit_logs")
}
```

* **Ghi chú kỹ thuật:** Nếu `providerOrderCode` dùng kiểu `BigInt` (`10`–`12` chữ số ngẫu nhiên an toàn nhỏ hơn `Number.MAX_SAFE_INTEGER = 9007199254740991`), mọi serialization JSON ra API bắt buộc chuyển `providerOrderCode.toString()` (hoặc `Number(...)` vì luôn nằm trong phạm vi 53-bit safe integer của PayOS). Toàn bộ khóa ngoại tham chiếu `Profile.id` dùng `@db.VarChar(255)` và các mốc thời gian dùng `@db.Timestamptz` (UTC) khớp schema hiện có.

---

## 1.c Máy Trạng Thái Đơn Hàng (`PaymentOrderStatus`)

```
                       +--> EXPIRED  ----(webhook tiền vào hợp lệ sau hạn)---+
                       |                                                     v
  [Tạo đơn] ---> PENDING --> CANCELLED --(webhook tiền vào sau hủy)---> NEEDS_REVIEW
                    |  |                                                 |   |   |
  (cổng lỗi ngay) --+  +----(webhook/reconcile khớp tuyệt đối)---> PAID   |   |   |
        |              |                                            |    |   |   |
        v              +----(sai tiền/sai STK/lệch)-----------------+----+   |   |
      FAILED                                                        |        v   |
                                                     (Admin hoàn tiền)   PAID   |
                                                                    |        |   |
                                                                    v        v   v
                                                                 REFUNDED  CANCELLED
```

### Bảng chuyển trạng thái hợp lệ

| Từ | Sang | Tác nhân kích hoạt | Điều kiện bắt buộc | Hệ quả nghiệp vụ |
| :--- | :--- | :--- | :--- | :--- |
| *(Mới)* | `PENDING` | `POST /api/payments/orders` | User đăng nhập, gói `active`, `PAYMENTS_ENABLED=true`, tạo link cổng thành công | Lưu snapshot giá/thời hạn, `expiresAt = now + 15m` |
| *(Mới)* | `FAILED` | `POST /api/payments/orders` | Gọi API nhà cung cấp lỗi hoặc timeout | Không hiển thị QR; cho phép tạo đơn khác với `idempotencyKey` mới |
| `PENDING` | `PAID` | Webhook hoặc Server Reconcile | Chữ ký hợp lệ, API tra trạng thái xác nhận `PAID`, `amount === amountVnd`, `now <= expiresAt`, `UPDATE WHERE status='PENDING'` trả 1 dòng | Tạo `SubscriptionEntitlement` (`orderId` unique), tặng khiên/vật phẩm, đồng bộ cache `Profile`, gửi biên lai |
| `PENDING` | `CANCELLED` | Người dùng (`POST .../cancel`) | Đúng chủ đơn, đã kiểm tra API cổng không ở trạng thái `PAID`, gọi `cancel()` trên cổng thành công | Đóng link thanh toán, giải phóng slot đơn chờ |
| `PENDING` | `EXPIRED` | Lazy check khi đọc / Cron đối soát | `now > expiresAt` và API cổng xác nhận chưa `PAID` (thử hủy link nếu cổng hỗ trợ) | Đơn kết thúc, không cho thanh toán tiếp trên QR cũ |
| `PENDING` / `EXPIRED` / `CANCELLED` | `NEEDS_REVIEW` | Webhook / Reconcile | Giao dịch tiền vào thật nhưng: sai số tiền, hoặc đến sau `expiresAt`/`CANCELLED`, hoặc thiếu/sai mã đơn | Bảo lưu toàn bộ `PaymentEvent`, cảnh báo Admin ngay; KHÔNG tự bật Premium |
| `NEEDS_REVIEW` | `PAID` | Admin (`/api/admin/.../resolve`) | `Profile.role === "ADMIN"`, có `reason >= 10` ký tự, transaction cập nhật điều kiện | Cấp `SubscriptionEntitlement` + quà + `AuditLog` |
| `NEEDS_REVIEW` | `CANCELLED` | Admin | `Profile.role === "ADMIN"`, có `reason` | Đóng ca đối soát (ví dụ tiền thử nghiệm/không hợp lệ) + `AuditLog` |
| `PAID` / `NEEDS_REVIEW` | `REFUNDED` | Admin | `Profile.role === "ADMIN"`, đã hoàn tiền thủ công ngoài hệ thống + `reason` | Nếu đơn đã cấp `SubscriptionEntitlement`: chuyển entitlement sang `REVOKED`, tính lại cache `Profile.isPremium` từ các entitlement `ACTIVE` còn lại + `AuditLog` |

---

## 1.d Thiết Kế API Endpoints & Hợp Đồng Bảo Mật

Tất cả endpoint mới nằm dưới `app/api/payments/**`, `app/api/cron/payments-reconcile`, và `app/api/admin/payments/**`. Toàn bộ endpoint cũ ở `app/api/subscription/*` sẽ được đóng/vô hiệu hóa hoàn toàn (hoặc chặn `410 Gone` cho `/confirm`, chuyển `/checkout`/`/status`/`/history` sang đọc/ủy quyền an toàn — chi tiết ở GĐ 2 & 3).

> **Lưu ý hạ tầng phân tán (`sharedStore`):** `MemoryRateLimiter` hiện tại chỉ nằm trên RAM từng instance Serverless (`infrastructure/security/rateLimiter.ts`), không đồng bộ giữa các instance trên Vercel. GĐ 2 sẽ nâng cấp helper `distributedRateLimit(key, limit, windowMs)` & `acquireDistributedLock(key, ttlMs)` dùng Upstash Redis (nếu có env `SET EX NX` / `INCR`) và fallback sang **PostgreSQL atomic upsert có điều kiện `ephemeral_states`** (`ON CONFLICT ... WHERE expires_at <= now()`).

| Endpoint | Auth & Quyền | Kiểm tra đầu vào (Zod) | Rate Limit & Idempotency | Phản hồi & Mã lỗi |
| :--- | :--- | :--- | :--- | :--- |
| **`GET /api/payments/plans`** | Công khai hoặc đã đăng nhập | Không có body | Cache ngắn / DB read `PlanCatalog.active = true` | `200`: `{ paymentsEnabled: boolean, plans: [...] }` (giá integer VND từ server). |
| **`POST /api/payments/orders`** | Bắt buộc user đăng nhập (`401` nếu guest/local). Kiểm tra `Origin` khớp allowlist chống CSRF (`403`). | `{ planId: z.enum(["monthly","yearly"]), idempotencyKey: z.string().uuid() }` *(từ chối `lifetime` khi ngừng bán mới; trường thừa bị từ chối bằng `.strict()`)* | `6 req/phút/user`, `15 req/giờ/user`. Idempotent theo `(userId, idempotencyKey)`. Tái dùng đơn `PENDING` cùng `planId` còn hạn `> 60s`. Tối đa `2` đơn `PENDING`/user cùng lúc. | `201` (tạo mới) / `200` (tái dùng), `400` (Zod lỗi), `401`, `403` (CSRF), `409` (đã là `LIFETIME` hoặc quá số đơn `PENDING`), `429`, `502` (lỗi cổng), `503` (`PAYMENTS_ENABLED !== "true"`). |
| **`GET /api/payments/orders/[id]`** | Chỉ **chủ đơn** (`order.userId === userId`) hoặc `ADMIN`. Trả `404` nếu đơn thuộc user khác (chống IDOR). | `params.id`: `z.string().uuid()` | `30 req/phút/user`. Nếu `PENDING` và cooldown `lastProviderSyncAt >= 10s` (hoặc vừa quá `expiresAt`): server tự gọi `provider.getOrderStatus` để đối soát bù (`P4`). | `200`: thông tin đơn đã lọc (không chứa secret, không lộ token), kèm trạng thái `isPremium`. `400`, `401`, `404`, `429`. |
| **`GET /api/payments/orders`** | User đăng nhập (`owner` only) | `?limit=10` (`1..20`) | `30 req/phút/user` | `200`: danh sách đơn gần nhất của chính user. |
| **`POST /api/payments/orders/[id]/cancel`** | Chỉ **chủ đơn** + kiểm tra `Origin` CSRF (`403`). | `params.id`: `z.string().uuid()`, body `{ reason?: z.string().max(200) }` | `10 req/phút/user`. Idempotent nếu đã `CANCELLED`. Từ chối `409` nếu đơn đã `PAID` hoặc cổng báo đã trả tiền! | `200`: đơn đã cập nhật `CANCELLED`. `400`, `401`, `403`, `404`, `409`, `429`, `502`. |
| **`POST /api/payments/webhooks/[provider]`** | Công khai (không session), **không** bật CORS (`Access-Control-Allow-Origin`). Xác thực bằng chữ ký + raw body. | Đọc raw text `<= 64 KB`, parse JSON, validate bằng Zod theo schema `PayOS` / `SePay`. | Bảo vệ chống flood hợp lý theo IP/path, dedup cứng bằng `@@unique([provider, providerEventId])`. | `200` (`{"success": true}`) cho mọi ca xử lý xong hoặc trùng hoặc `NEEDS_REVIEW`; `400` (payload hỏng); `401` (chữ ký sai); `413` (body quá lớn); `503` (lỗi DB tạm thời / lỗi mạng gọi tra API cổng để cổng retry). |
| **`GET /api/payments/entitlement`** | User đăng nhập (và tích hợp trả dữ liệu đồng bộ vào `GET /api/auth/me` + `GET /api/user/profile`) | Không có | `60 req/phút/user` | `200`: `{ isPremium, planId, startsAt, endsAt, isLifetime, remainingDays, activeSource }`. |
| **`GET / POST /api/cron/payments-reconcile`** | Chỉ cho phép nếu `Authorization: Bearer <CRON_SECRET>` khớp `crypto.timingSafeEqual`. **Fail closed `401` ở mọi môi trường nếu thiếu `CRON_SECRET`**. | Không có | Khóa chạy chồng phân tán (`TTL 300s`), trả `200` `{ skipped: true }` nếu đang có job chạy. | `200`: báo cáo tổng hợp số liệu đối soát (không chứa bí mật). `401`, `500`. |
| **`GET /api/admin/payments/review-queue`** <br> **`POST /api/admin/payments/orders/[id]/resolve`** | Bắt buộc `requireAdminUser` (`Profile.role === "ADMIN"`) + kiểm tra `Origin` CSRF. | `action: z.enum(["APPROVE_PAID","MARK_REFUNDED","REJECT_CANCEL"])`, `reason: z.string().trim().min(10).max(500)` | `20 req/phút/admin`. Thực thi trong `prisma.$transaction` + ghi `AuditLog`. | `200`, `400`, `401`, `403`, `404`, `409`, `429`. |

---

## 1.e Luồng Xử Lý Webhook (10 Bước Tuần Tự) & Ma Trận 11 Ca Lệch

### Quy trình xử lý Webhook theo đúng thứ tự 1–10 (Nguyên tắc P3 & P4)

```
Webhook HTTP POST -> [1] Đọc rawBody (<=64KB) -> [2] Kiểm tra chữ ký (timingSafeEqual) & timestamp
                                                            | (sai -> 401 + tăng đếm cảnh báo)
                                                            v
[10] Trả 200 {"success":true} <--- [9] Sau commit: gửi email biên lai (không chặn)
        ^
        |
[3] Parse + Validate Zod -> [4] Ghi PaymentEvent (unique provider+eventId; trùng -> 200 IGNORED)
                                  |
                                  v
[5] Tìm PaymentOrder (theo orderCode / nội dung CK)
   |-- Không tìm thấy & giao dịch tiền vào thật --> Ghi NEEDS_REVIEW + Cảnh báo Admin -> Trả 200!
   v
[6] Kiểm tra quy tắc nghiệp vụ:
    - Loại giao dịch: tiền vào (PayOS code="00"/success=true | SePay transferType="in")
    - Số tài khoản nhận khớp cấu hình server
    - amountVnd === order.amountVnd (TUYỆT ĐỐI)
    - order.status === "PENDING" && now <= order.expiresAt
   |-- Bất kỳ điều kiện nào lệch --> Ghi PaymentEvent(NEEDS_REVIEW) + chuyển đơn NEEDS_REVIEW (trừ khi đã PAID thì giữ PAID & mở ticket cảnh báo trả 2 lần) + Cảnh báo Admin -> Trả 200!
   v
[7] Phòng thủ nhiều lớp (P4): Gọi API tra trạng thái nhà cung cấp (nếu cổng hỗ trợ, timeout 4s) xác nhận cổng báo "PAID" & số tiền khớp
   |-- Lỗi mạng/5xx từ cổng --> Đánh dấu event lỗi tạm thời -> Trả 503 để cổng retry!
   v
[8] TRONG MỘT DB TRANSACTION:
    - UPDATE PaymentOrder SET status='PAID', paidAt=now WHERE id=? AND status='PENDING' (yêu cầu affectedRows = 1)
    - INSERT SubscriptionEntitlement (orderId @unique; tính startsAt/endsAt cộng dồn)
    - Tặng Streak Freezes + mở khóa vật phẩm PurchaseLog (kiểm tra idempotent theo orderId)
    - Cập nhật cache Profile.{isPremium, premiumTier, premiumStartedAt, premiumExpiresAt}
    - UPDATE PaymentEvent SET processingStatus='PROCESSED', processedAt=now
```

> **Lưu ý đặc biệt về PayOS Webhook URL Verification & Timestamp:**
> 1. Khi lưu URL Webhook trên `my.payos.vn`, PayOS có thể gửi request thử nghiệm cấu trúc mẫu (thường `orderCode = 123` hoặc `"confirmWebhook"`). Bộ adapter PayOS sẽ kiểm tra chữ ký `CHECKSUM_KEY` (hoặc cấu trúc probe test hợp lệ của SDK nếu đúng chữ ký), **không tạo đơn/không bật Premium**, ghi log an toàn và trả `200` để việc đăng ký webhook thành công.
> 2. PayOS xác thực chữ ký bằng cách sắp xếp các key trong `data` theo alphabet rồi tính `HMAC-SHA256` với `PAYOS_CHECKSUM_KEY`. Để tuân thủ **P3**, server sẽ đọc `rawBody` trước khi parse, kiểm tra cấu trúc JSON gốc không bị biến dạng, rồi thực hiện so sánh digest qua **`crypto.timingSafeEqual`** trên hai `Buffer` 32-byte (không dùng `===`), đồng thời kiểm tra `transactionDateTime` nằm trong cửa sổ hợp lệ (ví dụ không quá cũ bất thường khi đơn chưa từng đối soát, trừ trường hợp retry hợp lệ đã có dedup `(provider, providerEventId)`).

### Ma trận 11 ca lệch & xử lý bắt buộc

| STT | Ca lệch | Trạng thái Order / Event | Hành động tự động của hệ thống | Hành động thủ công (Admin) | Thông báo hiển thị cho người dùng |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Trả thiếu** (`received < amountVnd`) | `PaymentOrder -> NEEDS_REVIEW` <br> `Event -> NEEDS_REVIEW` | Không bật Premium; lưu `receivedAmountVnd`, gửi cảnh báo Admin | Liên hệ người mua nộp bù phần thiếu (ngoài luồng tự động) rồi `APPROVE_PAID`, hoặc hoàn tiền thủ công rồi `MARK_REFUNDED` | *"Hệ thống đã ghi nhận khoản chuyển nhưng số tiền chưa khớp gói đã chọn. Vui lòng liên hệ hỗ trợ kèm mã đơn `#...` để xử lý."* |
| **2** | **Trả thừa** (`received > amountVnd`) | `PaymentOrder -> NEEDS_REVIEW` <br> `Event -> NEEDS_REVIEW` | Không tự kích hoạt để tránh sai sổ sách kế toán; gửi cảnh báo Admin ngay | Kiểm tra khoản chênh -> hoàn phần thừa hoặc xác nhận gói nâng lên rồi `APPROVE_PAID` | *"Số tiền nhận được lớn hơn giá trị đơn hàng. Đơn đã chuyển sang bộ phận kiểm tra để xác nhận và hoàn phần dư cho bạn."* |
| **3** | **Trả sau hạn** (`now > expiresAt`) | `EXPIRED -> NEEDS_REVIEW` <br> `Event -> NEEDS_REVIEW` | Không tự cấp quyền do giá/khuyến mãi có thể đã đổi; lưu bằng chứng + báo Admin | Kiểm tra gói còn bán đúng giá tại thời điểm đó -> bấm `APPROVE_PAID` hoặc `MARK_REFUNDED` | *"Giao dịch diễn ra sau khi đơn hết hạn 15 phút. Hệ thống đã ghi nhận tiền và chuyển duyệt thủ công cho bạn trong ít phút."* |
| **4** | **Trả hai lần cho một đơn** (2 mã giao dịch ngân hàng khác nhau vào cùng 1 đơn đã `PAID`) | `Order giữ PAID` <br> `Event thứ 2 -> NEEDS_REVIEW` | Không cộng thêm tháng hay quà lần 2! Ghi chú cảnh báo hoàn tiền trùng trên đơn + email Admin | Hoàn lại khoản tiền thứ 2 cho người mua, ghi nhận vào `AuditLog` | *"Đơn hàng này đã được thanh toán trước đó. Giao dịch lặp lại đã được đánh dấu để hoàn trả cho bạn."* |
| **5** | **Sai / thiếu nội dung chuyển khoản** (tiền vào STK nhưng không có `orderCode` hợp lệ) | `Order = null` <br> `Event -> NEEDS_REVIEW` | Lưu `PaymentEvent` không gắn đơn, trả `200` để cổng không retry vô hạn, cảnh báo Admin | Tìm đơn khớp tài khoản/số tiền qua đối chiếu sao kê, liên kết thủ công / hoàn tiền | Người dùng đang đợi ở UI thấy chưa cập nhật sẽ gửi mã đơn + ảnh biên lai cho hỗ trợ kiểm tra. |
| **6** | **Đơn đã hủy** (`CANCELLED`) nhưng vẫn chuyển tiền | `CANCELLED -> NEEDS_REVIEW` <br> `Event -> NEEDS_REVIEW` | Không tự kích hoạt; báo Admin xử lý hoàn hoặc khôi phục đơn | Xác nhận với người mua để `APPROVE_PAID` hoặc `MARK_REFUNDED` | *"Đơn hàng này đã bị hủy trước khi tiền về. Hệ thống đã tạm giữ giao dịch và thông báo bộ phận hỗ trợ."* |
| **7** | **Người A trả hộ / trả nhầm cho đơn của người B** | `Order của B -> PAID` (nếu đúng mã đơn & đúng tiền) | **Cơ chế định danh:** Đơn gắn `userId` của người tạo đơn (B). Mã đơn `providerOrderCode` bí mật hiển thị riêng cho phiên đăng nhập của B. Nếu có tranh chấp, xử lý qua hỗ trợ tài khoản. | Nếu người A khiếu nại chuyển nhầm mã đơn -> kiểm tra chứng từ, `MARK_REFUNDED`/thu hồi quyền của B và ghi `AuditLog`. | Người B nhận Premium bình thường; người dùng được khuyến cáo trên màn hình checkout kiểm tra đúng tài khoản đang đăng nhập trước khi quét QR. |
| **8** | **Webhook đến TRƯỚC khi trình duyệt quay lại** (`returnUrl`) | `Order -> PAID`, `Entitlement -> ACTIVE` | Webhook xử lý xong trong `< 1s`. Khi browser quay lại `/premium/checkout` và gọi `GET /api/payments/orders/[id]`, server trả thẳng `PAID` | Không cần | UI chuyển ngay sang màn hình Biên lai thành công và làm mới badge Premium. |
| **9** | **Webhook KHÔNG đến** (mất gói tin / timeout) | `Order vẫn PENDING` ở DB, nhưng ở cổng đã `PAID` | (a) Khi browser poll `GET .../orders/[id]`, server tự tra `provider.getOrderStatus` (`P4`) và kích hoạt ngay; (b) Nếu user tắt trình duyệt, **Cron đối soát** quét bù & kích hoạt + gửi email biên lai | Chỉ can thiệp nếu hết thời gian tra cứu từ cổng (rất hiếm) | Nếu còn ở trang checkout: tự kích hoạt sau vài giây nhờ polling tra API cổng. Nếu đã đóng tab: tự kích hoạt khi cron chạy bù hoặc khi user mở lại lịch sử đơn. |
| **10** | **Hai webhook đến SONG SONG** (race condition) | Cả 2 cùng đọc thấy `PENDING` hoặc cùng `providerEventId` | - Nếu **cùng** `providerEventId`: `@unique([provider, providerEventId])` chặn ở bước (4), thread thua trả `200 IGNORED`. <br> - Nếu **khác** eventId nhưng cùng `orderId`: `UPDATE ... WHERE status='PENDING'` chỉ 1 thread có `count = 1`; thread thứ 2 thấy `count = 0`, rollback không tạo entitlement thứ 2 (cũng bị `@unique(orderId)` chặn thêm lớp nữa!). | Không cần (trừ trường hợp thực sự có 2 khoản chuyển tiền thật -> rơi vào Ca 4) | Chỉ nhận đúng 1 lần kích hoạt & 1 bộ quà tặng. |
| **11** | **Nhà cung cấp gửi lại (retry)** webhook đã xử lý | `Event trùng -> IGNORED` | Bước (4) gặp lỗi `P2002` (trùng `provider + providerEventId`), dừng ngay không chạm `PaymentOrder` hay `Entitlement`, trả `200 {"success": true}` | Không cần | Không ảnh hưởng người dùng. |

---

## 1.f Đối Soát & Cron (`/api/cron/payments-reconcile`)

### Cơ chế xác thực & khóa chống chạy chồng
* **Xác thực:** Kiểm tra `Authorization: Bearer <CRON_SECRET>` bằng `crypto.timingSafeEqual`. Nếu `process.env.CRON_SECRET` không tồn tại ở **bất kỳ môi trường nào**, endpoint trả `401` (không dùng fallback mở cửa như một số cron cũ).
* **Khóa chống chạy chồng:** Sử dụng khóa phân tán `acquireDistributedLock("cron:payments:reconcile", 300_000)` qua `INSERT/UPDATE` có điều kiện trong Postgres `ephemeral_states` (hoặc Upstash `SET NX EX`). Nếu đang có tiến trình chạy, trả `200 { skipped: true }`.

### 4 bước chạy định kỳ (Idempotent hoàn toàn)
1. **Đóng đơn quá hạn an toàn:** Tìm các đơn `PENDING` có `expiresAt < now` (batch 50 đơn/lần). Với mỗi đơn, gọi **1 lần cuối** `provider.getOrderStatus(providerOrderCode)` trước khi chốt:
   * Nếu cổng báo đã `PAID` -> kiểm tra chính sách trả trễ (nếu trong ngưỡng trễ hoặc `paidAt <= expiresAt` -> kích hoạt bình thường; nếu thanh toán sau `expiresAt` -> đưa vào `NEEDS_REVIEW`).
   * Nếu cổng báo `PENDING` -> gọi `provider.cancelOrder` (best-effort) rồi chuyển DB sang `EXPIRED`.
   * Nếu cổng báo `CANCELLED` / `EXPIRED` -> chuyển DB sang `CANCELLED` / `EXPIRED`.
2. **Truy vấn bù đơn `PENDING` treo:** Tìm các đơn `PENDING` tạo cách đây `> 2 phút` nhưng chưa `expiresAt` (hoặc mới quá hạn chưa kịp đồng bộ). Gọi `provider.getOrderStatus`; nếu cổng báo `PAID` & khớp tiền -> chạy hàm kích hoạt idempotent dùng chung (`activatePaidOrderInTx`).
3. **Kiểm tra bất biến toàn vẹn (Anomaly Scan):**
   * Có `PaymentOrder(status = "PAID")` mà `entitlement == null`? -> Đánh dấu cảnh báo nghiêm trọng, và gán mức độ **KHẨN CẤP (`CRITICAL >24h`)** nếu `paidAt < now - 24h` mà vẫn chưa có entitlement.
   * Có `SubscriptionEntitlement(orderId != null)` mà `order.status != "PAID"`? -> Đánh dấu cảnh báo nghiêm trọng.
   * Có `PaymentEvent(processingStatus = "NEEDS_REVIEW")` chưa xử lý?
   * Có `>= 5` `PaymentEvent(signatureValid = false)` trong 5 phút gần nhất?
4. **Cảnh báo:** Nếu phát hiện bất kỳ bất thường nào ở bước 3, gửi 1 email tổng hợp (đã che toàn bộ PII/STK/chữ ký) qua `Resend` (`PAYMENTS_ALERT_EMAIL`) và ghi log cảnh báo có cấu trúc.

> **Chiến lược Hobby vs Pro Vercel:** Khi chạy trên Vercel Hobby (`1 cron/ngày`), tác vụ (1) và (2) vẫn diễn ra tức thì ngay khi user xem trang checkout hoặc mở tab Lịch sử đơn (`GET /api/payments/orders/[id]` với cooldown 10s), còn Cron hằng ngày đóng vai trò lưới an toàn dọn đơn bỏ dở và quét bất biến sổ sách.

---

## 1.g Hệ Thống Quyền Lợi (`Entitlement`) & Kiểm Soát Truy Cập Máy Chủ (P5)

### Công thức `isPremium(entitlements, now)` chuẩn (thuần hàm, dễ test)

```ts
export function isEntitlementActive(
  entitlement: Pick<SubscriptionEntitlement, "status" | "isLifetime" | "endsAt">,
  now: Date = new Date()
): boolean {
  if (entitlement.status !== "ACTIVE") return false;
  if (entitlement.isLifetime) return true;
  if (!entitlement.endsAt) return false;
  return entitlement.endsAt.getTime() > now.getTime();
}

export function isPremium(
  entitlements: Array<Pick<SubscriptionEntitlement, "status" | "isLifetime" | "endsAt">>,
  now: Date = new Date()
): boolean {
  return entitlements.some((item) => isEntitlementActive(item, now));
}
```

* **Không phụ thuộc cron:** Thời điểm hết hạn được đánh giá trực tiếp bằng `endsAt.getTime() > now.getTime()` mỗi lần API cần kiểm tra quyền (hoàn toàn miễn nhiễm việc cron chạy trễ).
* **Service dùng chung phía máy chủ (`infrastructure/payments/entitlementService.ts`):**
  * `getActiveEntitlement(userId, now?)`: Đọc các bản ghi `SubscriptionEntitlement` `status = ACTIVE` của `userId`. (Trong giai đoạn chuyển tiếp trước khi chạy backfill hoàn tất, fallback an toàn đọc thêm `Profile.isPremium` kèm `premiumExpiresAt > now` nếu user chưa có dòng nào trong bảng mới).
  * `hasActivePremium(userId, now?)`: Trả `boolean`.
  * `applyXpMultiplier(userId, baseXp, now?)`: Dùng thống nhất tại **tất cả** route thưởng XP (`/api/user/activity-award`, `/api/onboarding/complete`, và các route game/exam/pvp/reading/skill-practice tùy phạm vi chốt ở Q7!).
  * `checkFeatureAccess(userId, featureKey)`: Điểm chặn tập trung phía server cho bất kỳ tính năng AI/luyện thi nào nếu Q7 chọn **Phương án B** (tất cả route handler API phải gọi hàm này; `proxy.ts` chỉ điều hướng UX, không phải chốt chặn bảo mật duy nhất).
* **Đồng bộ Client:** `/api/auth/me`, `/api/user/profile`, `/api/payments/entitlement` trả trạng thái tính từ server. Loại bỏ hoàn toàn cơ chế tự ghi `localStorage` để bật Premium ở `useAuthStore` / `useUserStore` (`activateSubscription` chỉ còn làm nhiệm vụ gọi lại `fetchMe()` đồng bộ lại store từ DB sau khi nhận `PAID`).

---

## 1.h Mô Hình Đe Dọa (Threat Model)

| # | Kịch bản tấn công / Lỗi | Mức | Biện pháp giảm thiểu thiết kế | Nơi áp dụng | Test kiểm chứng ở GĐ 4 |
| :-: | :--- | :-: | :--- | :--- | :--- |
| **T1** | Giả mạo giá tiền / mã gói (`amount: 1`, `planId: "admin"`) từ client | Nghiêm trọng | Zod `.strict()` chỉ nhận `planId` enum & `idempotencyKey`; server tra `amountVnd` & `durationDays` trực tiếp từ `PlanCatalog` | `POST /api/payments/orders` | Test gửi payload kèm `amount: 1000` -> `400`; tạo đơn thật luôn lưu `828000` / `99000` |
| **T2** | Tự gọi API bật Premium không cần trả tiền (như `/api/subscription/confirm` cũ) | Nghiêm trọng | Gỡ/vô hiệu hóa hoàn toàn `/api/subscription/confirm`; **chỉ** webhook đã xác thực chữ ký + API tra cứu cổng + Admin `AuditLog` mới đổi được sang `PAID` | `app/api/subscription/*` & `app/api/payments/*` | Test user thường & webhook fake gọi endpoint xác nhận -> `410` / `401` |
| **T3** | Giả mạo Webhook bằng JSON tự tạo hoặc brute-force secret | Nghiêm trọng | Đọc `rawBody`, kiểm tra HMAC-SHA256 bằng `crypto.timingSafeEqual`, đối chiếu API cổng (`P4`) trước khi cấp quyền | `POST /api/payments/webhooks/[provider]` | Test sai chữ ký -> `401`, không đổi đơn |
| **T4** | Sửa nội dung JSON nhưng giữ cấu trúc (Body Tampering) | Cao | Kiểm tra signature trên raw payload / toàn bộ `data` keys; đối chiếu lại `provider.getOrderStatus` độc lập từ server | Webhook handler + Adapter | Test thay đổi `amount` trong payload đã ký -> `401` |
| **T5** | Replay webhook cũ sau nhiều ngày/tháng | Cao | Chặn bằng `@@unique([provider, providerEventId])` + kiểm tra timestamp cửa sổ + điều kiện `WHERE status='PENDING'` | `PaymentEvent` & Tx bước 8 | Test gửi lại cùng payload 2 lần -> lần 2 bị `IGNORED`, chỉ có 1 entitlement & 1 bộ quà |
| **T6** | Hai webhook hoặc webhook + poll chạy song song (Race Condition) | Cao | `Prisma.$transaction` với `updateMany({ where: { id, status: "PENDING" } })` (`count === 1`) + `@unique(orderId)` trên `SubscriptionEntitlement` | `activatePaidOrderInTx` | Test `Promise.all` 5 webhook/poll đồng thời -> chỉ 1 thành công, đúng +1 bộ quà |
| **T7** | IDOR: User A xem / hủy đơn thanh toán của User B | Cao | Mọi query dùng `where: { id, userId }`, trả `404` nếu không khớp chủ sở hữu | `GET/POST .../orders/[id]` | Test user B truyền `orderId` của user A -> `404` |
| **T8** | CSRF ép người dùng tự tạo hoặc hủy đơn từ web lạ | Trung bình | Kiểm tra header `Origin` / `Referer` khớp allowlist app + `SameSite=Lax` cookie | `POST /orders`, `POST .../cancel`, Admin API | Test gửi request với `Origin: https://evil.com` -> `403` |
| **T9** | Open Redirect qua `returnUrl` / `cancelUrl` | Trung bình | `returnUrl` & `cancelUrl` dựng 100% trên server từ `NEXT_PUBLIC_APP_URL` + route nội bộ cố định (`/premium/checkout?orderId=...`) | `POST /api/payments/orders` | Test truyền `returnUrl: "https://evil.com"` -> bị bỏ qua / chặn |
| **T10** | Lộ API Key, Checksum Key, chuỗi DB hoặc số tài khoản đầy đủ trên client / log | Cao | Bí mật chỉ đọc ở server (`lib/env` không dùng `NEXT_PUBLIC_*`); mask payload trước khi lưu `PaymentEvent.maskedPayload` và khi log lỗi | Provider Adapter & Logger | Test quét bundle client & assert log object không chứa key/STK đầy đủ |
| **T11** | Tạo hàng trăm đơn `PENDING` làm rác DB / đạt giới hạn cổng thanh toán | Trung bình | Distributed rate limit + tái dùng đơn `PENDING` cùng gói còn hạn + giới hạn tối đa `2` đơn `PENDING` đồng thời/user | `POST /api/payments/orders` | Test spam 5 đơn liên tiếp -> `409` / `429` |
| **T12** | Gọi công khai endpoint Cron đối soát ở dev/preview/prod | Cao | Yêu cầu `CRON_SECRET` bắt buộc & `crypto.timingSafeEqual`, fail closed `401` khi thiếu env | `GET/POST /api/cron/payments-reconcile` | Test không header / sai token -> `401` |
| **T13** | XSS qua `transferSyntax`, tên gói hoặc lý do admin | Trung bình | `transferSyntax` sinh toàn chữ hoa/số trên server; mọi field nhập (admin reason) qua `sanitizeDisplayName` + render React JSX escaped (không dùng `dangerouslySetInnerHTML`) | Admin UI & Zod | Test payload chứa `<script>` bị từ chối hoặc thoát ký tự an toàn |
| **T14** | Lệch giờ trình duyệt hoặc gian lận `localStorage` để giả lập VIP | Cao | `expiresAt` & đếm ngược đồng bộ từ UTC server; `proxy`/route kiểm tra `SubscriptionEntitlement` từ Postgres, loại bỏ nguồn tin `localStorage` cho quyền Premium | `entitlementService.ts` & `useAuthStore` | Test chỉnh `localStorage` thành `isPremium: true` -> gọi API thưởng XP vẫn chỉ nhận `1X XP` |

---

## 1.i Kế Hoạch Cải Tạo Frontend (`/premium` & `/premium/checkout`)

Giữ nguyên bố cục **Apple Bento / Editorial Folio** đã được duyệt ở giai đoạn trước, chỉ nâng cấp phần kết nối dữ liệu & máy trạng thái giao diện:

1. **Trang `/premium` (`usePremiumPlan.ts` + `PremiumPlanDeck.tsx`):**
   * Lấy dữ liệu giá/trạng thái mở bán từ `GET /api/payments/plans` (dùng hằng số hiện tại làm dữ liệu hiển thị khung trong lúc hydrate hoặc hiển thị banner bảo trì khi `PAYMENTS_ENABLED=false`).
   * Chuyển nút lịch sử giao dịch từ `/api/subscription/checkout` sang `/api/payments/orders`.
   * Khi bấm "Thanh toán ngay", chuyển sang `/premium/checkout?plan=...` (không giả lập kích hoạt từ client).
2. **Trang `/premium/checkout` (`useCheckoutPayment.ts` & 3 component con):**
   * **`useCheckoutPayment.ts`:**
     * Không tự động `POST` tràn lan không kiểm soát khi chuyển tab; tạo/khôi phục đơn bằng cặp `(planId, idempotencyKey)` lưu trong `sessionStorage` theo phiên hiện tại (khi hết hạn hoặc hủy mới cấp `idempotencyKey` mới để tái tạo đơn).
     * Xóa bỏ hoàn toàn biến dự phòng `NEXT_PUBLIC_VIETQR_*` (`"0386766688"`) và hàm tìm kiếm lỗi `orders[0]`.
     * Đồng hồ đếm ngược tính từ `new Date(order.expiresAt).getTime() - Date.now()`, không reset giả về `15:00` khi F5.
     * Cơ chế polling thông minh: chỉ poll `GET /api/payments/orders/[orderId]` khi `order.status === "PENDING"` và tab đang mở (`document.visibilityState === "visible"`), nhịp `3s` (1 phút đầu) -> `5s` -> `8s`, kết hợp nút **"Tôi đã chuyển khoản — Kiểm tra ngay"** (gọi endpoint này để kích hoạt on-demand reconciliation `P4`).
     * Nút **"Hủy đơn này"** gọi `POST /api/payments/orders/[orderId]/cancel` với hộp xác nhận ngắn.
   * **`CheckoutQrTerminal.tsx` & `CheckoutOrderSummary.tsx` & `CheckoutSuccessReceipt.tsx`:**
     * Xử lý đủ 7 trạng thái UI rõ ràng: `LOADING` (Skeleton), `PENDING` (QR từ cổng PayOS + link mở app thanh toán `checkoutUrl` + mã đối soát + nút Kiểm tra/Hủy), `PAID` (Biên lai xác thực từ DB + gọi `fetchMe()` cập nhật XP/Crown), `EXPIRED` (Nút "Tạo đơn thanh toán mới"), `CANCELLED` (Nút "Chọn gói khác" / "Tạo đơn mới"), `NEEDS_REVIEW` (Thông báo bình tĩnh kèm mã đơn `orderCode` để đối soát thủ công), `DISABLED/503` (Cổng thanh toán tạm bảo trì).
3. **Trang `/admin` (`app/(dashboard)/admin/page.tsx`) & `/premium/terms` (`legal.ts`):**
   * Bổ sung panel gọn **"Đơn chờ duyệt & Đối soát (`NEEDS_REVIEW`)"** trong `/admin` chỉ hiển thị cho `ADMIN`, gồm bảng `PaymentOrder` + `PaymentEvent.maskedPayload`, ô nhập lý do bắt buộc (>= 10 ký tự) và 3 nút hành động rõ ràng (`Xác nhận Đã Trả`, `Đánh dấu Đã Hoàn Tiền`, `Đóng/Hủy Đơn`).
   * Cập nhật `features/premium/constants/legal.ts` đồng bộ với quyết định Q1 & Q6.

---

## 1.j Kế Hoạch Di Trú Dữ Liệu Legacy (Additive + Dry-Run)

1. **Migration (`prisma/migrations/<timestamp>_payments_v2/migration.sql`):**
   * Chỉ `CREATE TYPE` & `CREATE TABLE` cho 5 bảng mới (`plan_catalog`, `payment_orders`, `payment_events`, `subscription_entitlements`, `audit_logs`).
   * Không `DROP` hay `ALTER` destructive trên `SubscriptionOrder` và `Profile`.
2. **Script backfill an toàn (`scripts/backfill-payment-entitlements.ts`):**
   * Chạy mặc định ở chế độ **`--dry-run`** (chỉ đếm và in bản tóm tắt lệch/hợp lệ, không ghi DB); chỉ ghi khi truyền `--apply` trên DB được phép.
   * **Bước 1:** Seed `PlanCatalog` với 3 gói (`monthly`, `yearly`, `lifetime`).
   * **Bước 2:** Duyệt tất cả `Profile` có `isPremium = true` hoặc có `SubscriptionOrder(status = "completed")` chưa có bản ghi trong `subscription_entitlements`:
     * Nếu có đơn `completed` gần nhất còn hiệu lực (`expiresAt > now` hoặc `lifetime`) -> tạo `SubscriptionEntitlement(ACTIVE, source="LEGACY_BACKFILL", legacyOrderId = legacyOrder.id)` giữ nguyên `startsAt = activatedAt`, `endsAt = expiresAt` (`legacyOrderId @unique` chống trùng lặp nếu chạy lại).
     * Nếu `Profile.isPremium = true` nhưng không tìm thấy đơn cũ (tài khoản test/admin cấp tay trước đây) -> tạo bản ghi `SubscriptionEntitlement(ACTIVE, source="LEGACY_BACKFILL", startsAt = profile.premiumStartedAt ?? now, endsAt = profile.premiumExpiresAt)` để **không bao giờ làm mất quyền lợi của người dùng đang dùng thật**.
   * **Bước 3:** In đối soát 100% số tài khoản Premium trước và sau backfill.

---

## 1.k Kế Hoạch Triển Khai & Kill Switch (`PAYMENTS_ENABLED`)

1. **Biến môi trường theo từng môi trường Vercel (`Development` / `Preview` / `Production`):**
   * `PAYMENTS_ENABLED`: `"true"` hoặc `"false"` (mặc định `"false"` trên Production ở đợt deploy đầu).
   * `PAYMENT_PROVIDER`: `"PAYOS"` (mặc định).
   * `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` *(Production dùng kênh Live; Preview & Development **bắt buộc** dùng kênh Sandbox riêng, tuyệt đối không dùng chéo)*.
   * `CRON_SECRET`: Chuỗi ngẫu nhiên `>= 32` ký tự.
   * `PAYMENTS_ALERT_EMAIL`, `RESEND_API_KEY` (nếu cấu hình gửi email cảnh báo & biên lai).
2. **Hành vi Kill Switch (`PAYMENTS_ENABLED = "false"`):**
   * Khóa ngay việc tạo đơn mới tại `POST /api/payments/orders` (trả `503`) và hiển thị thông báo tạm dừng bảo trì trên `/premium` & `/premium/checkout`.
   * **Vẫn giữ nguyên hoạt động** cho `POST /api/payments/webhooks/[provider]`, `GET /api/payments/orders/[id]`, `GET /api/cron/payments-reconcile`, và `getActiveEntitlement` để các đơn hàng đang chuyển khoản dở trước thời điểm bật công tắc vẫn được nhận tiền và cấp quyền bình thường!
3. **Thứ tự bật Production an toàn (Sau khi hoàn tất các GĐ 2–5 và bạn tự merge PR):**
   * Gắn env `PAYMENTS_ENABLED="false"` + `CRON_SECRET` + chạy migration additive + chạy backfill `--apply` -> kiểm tra người dùng hiện tại không mất quyền -> cấu hình PayOS Production keys + đăng ký URL Webhook -> bật `PAYMENTS_ENABLED="true"` -> kiểm chứng 1 giao dịch đầu tiên bằng API `GET /api/payments/orders/[id]` & đối soát.
   * Nếu có sự cố khẩn cấp: chỉ cần đổi `PAYMENTS_ENABLED="false"` trên Vercel (hoặc redeploy env) trong vòng dưới 1 phút để ngắt luồng tạo đơn mới mà không làm hỏng dữ liệu.

---

## Phụ Lục: Đề Xuất Cài Đặt Phụ Thuộc Mới (Chờ Duyệt Trước Khi Thực Thi)

*Chưa cài bất kỳ gói nào ở Giai đoạn 1. Sang Giai đoạn 2, sau khi bạn xác nhận **Q1** và đồng ý cài đặt, sẽ ghim phiên bản chính xác (không dùng `^`), kiểm tra giấy phép và chạy `npm audit signatures`:*

| Gói đề xuất | Phiên bản ghim | Ngày phát hành (npm) | Giấy phép | Phụ thuộc con | Mục đích & Khi nào dùng |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`zod`** | `4.6.7` | `2026-10-12` (`>= 7` ngày) | `MIT` | `0` | Schema validation bắt buộc cho toàn bộ request API, webhook payload, admin resolve & dữ liệu env |
| **`@payos/node`** | `2.0.6` | `2026-11-12` (`>= 7` ngày) | `ISC` | `0` | SDK chính thức của payOS (chỉ cài nếu **Q1** chọn **PayOS**; còn **SePay** dùng `crypto` + `fetch` chuẩn Node nên không cần SDK ngoài) |

### Quy chuẩn che dữ liệu nhạy cảm trong Log & `PaymentEvent.maskedPayload` (P7)
* Mọi log lỗi hoặc `maskedPayload` đều đi qua hàm `redactSensitiveFields(...)`:
  * Che số tài khoản ngân hàng chỉ giữ 4 số cuối (`***6688`).
  * Xóa/thay `"[REDACTED]"` đối với `signature`, `checksumKey`, `apiKey`, `authorization`, chuỗi kết nối DB (`DATABASE_URL`).
  * Không lưu và không xử lý thông tin thẻ ngân hàng.

---

## G2. Kế Hoạch Áp Dụng Migration `payments_v2` (Kiểm Chứng Postgres Thật & Hoàn Tác)

> **Ràng buộc:** Không chạy migration lên DB Production từ máy agent. Toàn bộ bước kiểm chứng chạy trước trên PostgreSQL dev/CI.

### 1. Quy trình kiểm chứng trên PostgreSQL thật (dev/CI)
1. Khởi tạo DB trống trỏ bằng env local/dev (`localhost:5432/5433` hoặc nhánh Neon dev), nạp schema cũ từ nhánh chính:
   ```bash
   git show main:prisma/schema.prisma > schema.main.prisma
   npx prisma db push --schema schema.main.prisma --skip-generate
   ```
2. Áp dụng file SQL additive [migration.sql](file:///e:/XP%20English%20%20XP%20Voca/prisma/migrations/20261207000000_payments_v2/migration.sql):
   ```bash
   npx prisma db execute --file prisma/migrations/20261207000000_payments_v2/migration.sql --schema prisma/schema.prisma
   ```
3. Kiểm tra bằng `prisma migrate diff --exit-code` xem schema DB sau khi chạy SQL có khớp **100% không sai lệch** với `prisma/schema.prisma` hay không:
   ```bash
   npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --exit-code
   ```
   *(Mã thoát `0` = hoàn toàn khớp; mã thoát `2` = có lệch cần chỉnh sửa migration trước khi hợp nhất PR).*

### 2. Bảng `_prisma_migrations` trên Production sẽ cần gì?
* Hiện tại trong Git chỉ có 1 migration cũ (`prisma/migrations/20260919000000_p0_task_xp_claim/migration.sql`) và `.github/workflows/ci.yml` đang dùng `prisma db push`.
* **Kịch bản A — Nếu Production trước đây dùng `prisma db push` (chưa có bảng `_prisma_migrations` hoặc thiếu dòng `20260919000000_p0_task_xp_claim`):**
  * Chạy `npx prisma migrate deploy` trực tiếp sẽ báo lỗi Prisma **`P3005`** (*"The database schema is not empty"*).
  * **Kiểm tra chỉ-đọc trước khi chạy (`SELECT to_regclass('_prisma_migrations')`, `SELECT migration_name, finished_at FROM "_prisma_migrations" ORDER BY started_at`):**
    1. Xác nhận cột `daily_tasks.xp_claimed` đã tồn tại trong DB production.
    2. Thực hiện baseline không đụng dữ liệu: `npx prisma migrate resolve --applied 20260919000000_p0_task_xp_claim`.
    3. Sau đó mới chạy `npx prisma migrate deploy` (chạy `20261207000000_payments_v2/migration.sql` và ghi nhận dòng lịch sử vào `_prisma_migrations`).
* **Kịch bản B — Nếu Production đã dùng `prisma migrate deploy` từ đầu:** Chỉ cần chạy thẳng `npx prisma migrate deploy`.

### 3. Tóm tắt SQL sẽ thực thi & Kịch bản Hoàn tác (Rollback SQL)
* **SQL áp dụng (100% Additive, không `DROP`/`ALTER COLUMN` trên bảng cũ):**
  * Tạo 4 enum (`PaymentOrderStatus`, `PaymentProviderType`, `PaymentEventProcessingStatus`, `EntitlementStatus`) có bẫy `duplicate_object`.
  * Tạo 5 bảng mới với `IF NOT EXISTS`: `"plan_catalog"`, `"payment_orders"`, `"payment_events"`, `"subscription_entitlements"`, `"audit_logs"`.
  * Tạo toàn bộ khóa duy nhất (`payment_orders_provider_order_code_key`, `payment_orders_user_id_idempotency_key_key`, `payment_events_provider_provider_event_id_key`, `subscription_entitlements_order_id_key`, `subscription_entitlements_legacy_order_id_key`) và các chỉ mục hiệu năng (`IF NOT EXISTS`).
  * Gắn 6 khóa ngoại (`FOREIGN KEY`) tham chiếu `"profiles"("id")` (`VarChar(255)`) và giữa các bảng thanh toán.
* **SQL Hoàn tác (chỉ dùng khi vừa deploy xong mà phát hiện lỗi schema trước khi có đơn thật; chạy theo đúng thứ tự con -> cha để không vướng FK):**
  ```sql
  DROP TABLE IF EXISTS "payment_events";
  DROP TABLE IF EXISTS "subscription_entitlements";
  DROP TABLE IF EXISTS "payment_orders";
  DROP TABLE IF EXISTS "audit_logs";
  DROP TABLE IF EXISTS "plan_catalog";

  DROP TYPE IF EXISTS "EntitlementStatus";
  DROP TYPE IF EXISTS "PaymentEventProcessingStatus";
  DROP TYPE IF EXISTS "PaymentProviderType";
  DROP TYPE IF EXISTS "PaymentOrderStatus";
  -- Nếu cần gỡ dòng lịch sử migration vừa baseline/apply:
  -- DELETE FROM "_prisma_migrations" WHERE "migration_name" = '20261207000000_payments_v2';
  ```

---

## G3. Đề Xuất Hàm Trung Tâm Hệ Số XP & Tách XP Xếp Hạng / PvP (Chờ Bạn Duyệt)

### 1. Hiện trạng đọc `isPremium` thô và điểm ghép chung X2 XP
* `app/api/user/activity-award/route.ts:52-60` và `app/api/onboarding/complete/route.ts:201-207`: Đọc trực tiếp `profile.isPremium` thô (riêng `activity-award` không kiểm tra `premiumExpiresAt`), sau đó cộng **XP đã nhân đôi** vào cả `Profile.totalXp` lẫn `DailySkillPractice.xpEarned`.
* `app/api/leaderboard/route.ts:290,304,380` và `infrastructure/database/seasonStore.ts:31,53`: Bảng xếp hạng Toàn thời gian đọc `Profile.totalXp`; Bảng xếp hạng Tuần/Tháng & Phần thưởng Mùa (`/api/season/claim`) cộng `SUM(daily_skill_practice.xp_earned)`.
* `app/api/pvp/match-submit/route.ts:164,192`: Cộng XP thắng/hòa/thua đấu trường trực tiếp vào `Profile.totalXp` và `DailySkillPractice.xpEarned`.
* Các route học khác (`/api/exams/attempts`, `/api/games/record`, `/api/reading/[id]/submit`, `/api/user/skill-practice`, `/api/study-plan/task-complete`, `/api/ai/sessions`) hiện chưa dùng bộ tính hệ số chung.

### 2. Kiến trúc đề xuất (`xpMultiplierService.ts`) — Chờ Duyệt Trước S6
1. **Hàm trung tâm `resolveXpAward(userId, baseXp, context, now?)`:**
   * Đọc quyền lợi thực qua `getEntitlement(userId, { now })` (theo hạn UTC thực tế, thay cho cột `profile.isPremium` thô) + kiểm tra `profile.doubleXpUntil > now`.
   * Với **hoạt động học tập cá nhân** (`vocab`, `listening`, `reading`, `grammar`, `exam`, `game`, `onboarding`):
     * `personalXp = baseXp * multiplier` (`multiplier = 2` nếu đang Premium hoặc còn hiệu lực Double XP, ngược lại `1`).
     * `rankingXp = baseXp` (**luôn giữ 1X**).
   * Với **đấu trường PvP (`/api/pvp/match-submit`)**:
     * `personalXp = baseXp` (`1X`) và `rankingXp = baseXp` (`1X`) — **không nhân X2 XP từ gói Premium vào PvP** theo Q7.
2. **Cách tách XP xếp hạng / PvP khỏi XP cá nhân (Đề xuất Phương án 1 — Additive, 0 làm lệch bảng xếp hạng):**
   * Thêm `rankingXp Int @default(0) @map("ranking_xp")` vào `Profile` (backfill `ranking_xp = total_xp` lúc tạo cột) cho bảng xếp hạng All-time.
   * Thêm `baseXpEarned Int @default(0) @map("base_xp_earned")` vào `DailySkillPractice` (backfill `base_xp_earned = xp_earned` lúc tạo cột) cho `app/api/leaderboard/route.ts` (Tuần/Tháng) và `infrastructure/database/seasonStore.ts` (Mùa).
   * Nhờ đó: Học viên Premium vẫn nhận **X2 XP** cho cấp độ/tiến độ cá nhân (`Profile.totalXp`, biểu đồ `DailySkillPractice.xpEarned`), trong khi **Bảng xếp hạng & Mùa giải & PvP công bằng 100% trên thang `1X`** (`rankingXp` & `baseXpEarned`).

---

## Kế Hoạch Gộp Hai Kill Switch Khi Rebase `feat/premium-redesign` Lên `main`

Hiện tồn tại hai module kiểm tra `PAYMENTS_ENABLED` trên hai nhánh tách biệt:
1. Nhánh `hotfix/payments-old-flow-lockdown` (`fde00c0d`): `infrastructure/security/paymentKillSwitch.ts` (`isPaymentsEnabled` so sánh `env.PAYMENTS_ENABLED?.trim() === "true"` + `buildPaymentsDisabledResponsePayload()`), được dùng tại:
   * Backend cũ: `app/api/subscription/{checkout,confirm,webhook}/route.ts` (trả `503` khi tắt; riêng `checkout/route.ts` giữ toàn bộ thông tin tài khoản/ngân hàng/QR/mã chuyển khoản `XP PRO` ở server-only).
   * Trang `/premium` SSR (`app/(dashboard)/premium/page.tsx` gọi `isPaymentsEnabled()` truyền xuống `PremiumPageClient.tsx` -> hiển thị nút `Chưa mở bán` vô hiệu hóa kèm `PaymentsClosedNotice` khi tắt).
2. Nhánh `feat/premium-redesign`: `features/payments/shared/killSwitch.ts` (`isPaymentsEnabled` so sánh `.trim().toLowerCase() === "true"`, được re-export qua `features/payments/server/security.ts` và dùng tại `app/api/payments/{orders,plans}/route.ts` cùng 3 route cũ).

Khi PR hotfix được hợp nhất vào `main` và rebase `feat/premium-redesign` lên `main`, thực hiện hợp nhất thành **một nguồn chân lý duy nhất** theo thứ tự sau:
1. **Giữ một implementation duy nhất tại `infrastructure/security/paymentKillSwitch.ts`:**
   * Chuẩn hóa hàm `isPaymentsEnabled(env = process.env): boolean` dùng `(env.PAYMENTS_ENABLED ?? "").trim().toLowerCase() === "true"` (mặc định tắt với mọi giá trị khác `"true"` / `undefined` / `""` / `"false"` / `"0"`).
   * Giữ helper `buildPaymentsDisabledResponsePayload()` tại đây để tất cả endpoint trả chung mã lỗi HTTP `503` và `code: "PAYMENTS_DISABLED"`.
2. **Xóa file trùng lặp & cập nhật import trên `feat/premium-redesign`:**
   * Xóa `features/payments/shared/killSwitch.ts` và hợp nhất re-export/import trong `features/payments/server/security.ts`, `app/api/payments/orders/route.ts`, `app/api/payments/plans/route.ts`, `app/api/subscription/{checkout,confirm,webhook}/route.ts`, và `app/(dashboard)/premium/page.tsx` sang `@/infrastructure/security/paymentKillSwitch`.
   * Giữ lại hành vi SSR từ hotfix trên `/premium` (`Chưa mở bán` + `PaymentsClosedNotice` khi `isPaymentsEnabled()` trả `false`) và giữ thông tin thanh toán cũ ở server-only cho tới khi chuyển hoàn toàn sang PayOS.
3. **Phân tách rõ phạm vi chặn khi tắt `PAYMENTS_ENABLED`:**
   * **Chặn (`503` / vô hiệu hóa CTA):** Toàn bộ luồng tạo đơn mới (`POST /api/payments/orders`), toàn bộ luồng thanh toán cũ (`GET/POST /api/subscription/checkout`, `POST /api/subscription/confirm`, `POST /api/subscription/webhook`), và nút mua gói trên `/premium` (`Chưa mở bán`).
   * **Vẫn cho phép chạy bình thường:** `GET /api/payments/plans` (trả `paymentsEnabled: false` để UI đồng bộ mượt), `POST /api/payments/webhooks/[provider]`, `GET /api/payments/orders/[id]`, `GET /api/cron/payments-reconcile`, `getActiveEntitlement`, và `GET /api/subscription/status` + `GET /api/auth/me` (đảm bảo đơn đã chuyển tiền trước khi tắt công tắc vẫn kích hoạt xong và người đang Premium không bị ảnh hưởng).
4. **Kiểm tra chống trùng lặp sau rebase:** Chạy kiểm tra không còn từ khóa `features/payments/shared/killSwitch` và chỉ tồn tại duy nhất một hàm `function isPaymentsEnabled` trong toàn repo trước khi đẩy nhánh.

---

## Ghi Nhận Bổ Sung: R5 & Bảng Giá Trị Premium Thực Tế (Chưa Sửa Code)

### 1. Rủi ro R5 — Hiệu lực X2 XP sau khi hết hạn
* **Hiện trạng:** `X2 XP` có thể còn hiệu lực sau khi gói đã hết hạn vì route (như `app/api/user/activity-award/route.ts:52-60` và `app/api/onboarding/complete/route.ts:201-207`) chỉ đọc cột cache `Profile.isPremium` mà không đối chiếu `premiumExpiresAt > now` hay bảng entitlement thật.
* **Phương án xử lý ở S6:** Thay mọi điểm đọc cột thô `Profile.isPremium` bằng **hàm trung tâm phía máy chủ theo `SubscriptionEntitlement` còn hạn** (`status = ACTIVE` và `isLifetime = true || endsAt > now` theo UTC server). Không dựa vào cron chạy bù để hạ quyền đúng hạn.

### 2. Bảng Giá Trị Premium Thực Tế Trong Code (Chỉ Liệt Kê Mục Premium-only Có Thật)

| Giá trị / Quyền lợi | Cơ chế thực tế cho Premium | Trạng thái với người dùng Miễn phí (Free) |
| :--- | :--- | :--- |
| **Hệ số `X2 XP` hoạt động học tập** | Nhân đôi XP tự động suốt thời hạn gói (không áp dụng cho PvP/bảng xếp hạng ở S6) | Mặc định `1X`; **có thể mua thuốc `X2 XP` 30 phút bằng `100` Vàng** tại `/shop` (`app/api/shop/purchase/route.ts`) |
| **Tặng sẵn Khiên bảo vệ chuỗi Streak** | Cộng `+1` Khiên (gói 1 tháng) hoặc `+3` Khiên (gói 15 tháng; gói Trọn đời cũ `+99`) ngay khi kích hoạt | **Có thể tự kiếm Vàng và mua Khiên Streak** (`50` Vàng / `120` Vàng cho 3 Khiên) tại `/shop` |
| **Trang bị Avatar kèm gói (`0 Vàng`)** | Mở khóa `Mũ Cử Nhân Cú Vàng` (15 tháng & Trọn đời cũ) và `Vương Miện Hoàng Gia VIP` (Trọn đời cũ) miễn phí | **Có thể tự kiếm Vàng và mua bằng `250` Vàng (`premium_owl`) hoặc `300` Vàng (`golden_badge`)** tại `/shop` |
| **Huy hiệu `PRO` trên Hồ sơ** | Hiển thị huy hiệu `PRO` cạnh tên tại `ProfileHeroCard` khi gói còn hiệu lực | Không hiển thị huy hiệu `PRO` |
| **Cộng dồn thời hạn khi gia hạn sớm** | Nối tiếp ngày sử dụng mới từ `max(endsAt, now)` | Không áp dụng |

> **Ghi chú — Quyết định sản phẩm của chủ dự án:** Theo trạng thái code hiện tại, người dùng Free **vẫn mua được Khiên Streak, thuốc `X2 XP` 30 phút, Cú Vàng và Vương Miện bằng Vàng** kiếm từ quá trình học, và toàn bộ nội dung bài học/đề thi/AI hiện đang mở cho Free. Nếu cần bổ sung thêm giá trị khác biệt cho gói Premium ngoài danh sách trên, đây là **quyết định sản phẩm của chủ dự án** (tài liệu thiết kế này không tự đề xuất giới hạn tính năng cho gói miễn phí).

---

## Nội Dung và Pháp Lý Cần Có Trước Khi Mở Bán

> **Nguyên tắc biên soạn:** Mọi điều khoản pháp lý chính thức dưới đây chỉ được ghi nhận dưới dạng danh mục yêu cầu bắt buộc từ ma trận kiểm tra nhất quán nội dung và **cần luật sư** rà soát, soạn thảo chuẩn hóa trước khi bật thanh toán thật. Tài liệu này không tự viết câu chữ điều khoản thay cho luật sư.

| Hạng mục | Yêu cầu cần hoàn thiện trước khi mở bán | Trạng thái |
|---|---|---|
| **1. Điều khoản gói trả phí — Hoàn tiền** | Quy định rõ điều kiện, thời hạn xem xét, quy trình xử lý hoàn tiền hoặc từ chối hoàn tiền đối với gói đã kích hoạt và giao dịch chuyển sai số tiền/nội dung. | **cần luật sư** |
| **2. Điều khoản gói trả phí — Thời hạn & cách tính** | Nêu thống nhất cách tính thời hạn gói theo đồng hồ UTC máy chủ (ví dụ gói 1 tháng, gói 15 tháng quy đổi `456 ngày`, quy tắc cộng dồn nối tiếp từ `max(endsAt, now)` khi gia hạn sớm). | **cần luật sư** |
| **3. Điều khoản gói trả phí — Không tự gia hạn** | Khẳng định rõ mô hình thanh toán từng lần (one-time), **không** tự động gia hạn hoặc tự động trừ tiền định kỳ cho tới khi có cổng đăng ký định kỳ riêng được công bố. | **cần luật sư** |
| **4. Điều khoản gói trả phí — Hủy đơn chờ & hết hạn** | Quy định trạng thái đơn `pending`, thời điểm hết hạn phiên thanh toán (`expiresAt`), quyền hủy đơn chưa thanh toán của người dùng và cách xử lý nếu lỡ chuyển khoản sau khi đơn hết hạn. | **cần luật sư** |
| **5. Định nghĩa gói `"trọn đời"`** | Nếu giữ bán hoặc tiếp tục hỗ trợ gói `"trọn đời"`, phải định nghĩa rõ phạm vi "trọn đời dịch vụ/sản phẩm", trường hợp ngừng vận hành hệ thống và quyền lợi tối thiểu đi kèm. | **cần luật sư** |
| **6. Chính sách Bảo mật — Dữ liệu thanh toán & hóa đơn** | Bổ sung mục xử lý dữ liệu thanh toán (trạng thái đơn, số tiền, mã tham chiếu giao dịch từ cổng thanh toán, lịch sử gia hạn) và thời hạn lưu trữ chứng từ/hóa đơn theo luật kế toán và bảo vệ dữ liệu cá nhân. | **cần luật sư** |
| **7. Liên kết điều khoản trên `/premium` & `/premium/checkout`** | Hiển thị liên kết trực tiếp tới Điều khoản dịch vụ/thanh toán và Chính sách bảo mật ngay tại trang chọn gói `/premium` và trang thanh toán `/premium/checkout` trước bước tạo đơn. | **cần luật sư** |
| **8. Kênh liên hệ hỗ trợ đơn lỗi** | Ghi nhận kênh hỗ trợ thật, có người vận hành kiểm tra (địa chỉ email hỗ trợ/bảo mật đã xác thực hoạt động) ở cả điều khoản, chân trang và màn hình đơn lỗi/hết hạn. | **cần luật sư** |
| **9. Không hứa "kích hoạt tức thì"** | Gỡ bỏ mọi cam kết kích hoạt tức thì vô điều kiện; nêu rõ quyền lợi chỉ được kích hoạt sau khi máy chủ nhận và xác thực hợp lệ tín hiệu đối soát/webhook thanh toán. | **cần luật sư** |
| **10. Mã đơn hàng không nhúng `userId`** | Định dạng mã đơn hàng và nội dung tham chiếu chuyển khoản không được chứa/tiết lộ `userId` (dùng mã ngẫu nhiên khó đoán như `orderCode` / token đối soát độc lập). | **cần luật sư** (phối hợp triển khai ở luồng thanh toán mới) |



