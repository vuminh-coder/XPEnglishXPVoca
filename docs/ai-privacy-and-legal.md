# Quyền Riêng Tư & Checklist Pháp Chế Cho Tính Năng AI (XP English | XP Voca)

> **[CẦN LUẬT SƯ / PHÁP CHẾ DUYỆT]**  
> Tài liệu này tổng hợp hiện trạng kỹ thuật thực tế trong mã nguồn tính đến đợt khắc phục Hội thoại AI (Giai đoạn 7) để bộ phận Pháp chế / Luật sư đối chiếu trước khi ban hành Chính sách Bảo mật & Điều khoản Sử dụng chính thức.

---

## 1. Dữ liệu người dùng gửi ra bên thứ ba (Google Gemini API)

Mọi lời gọi AI tạo sinh gửi HTTPS `POST` tới `https://generativelanguage.googleapis.com/v1beta/models/*:generateContent`:

| Luồng tính năng & Endpoint | Nội dung người học được gửi sang Google Gemini | Dữ liệu định danh tài khoản (`email`, `passwordHash`, JWT)? | Ghi chú kỹ thuật đã kiểm tra |
|---|---|---|---|
| **Hội thoại AI & Gia sư** (`POST /api/ai/chat`) | Tối đa `16` tin nhắn gần nhất trong phiên (`<= 1000` ký tự/tin), tên & mô tả chủ đề (kể cả Custom Topic người dùng tự nhập), tên/giọng điệu nhân vật AI, trình độ `userLevel`, danh sách từ đã luyện `previousWords` | **Không** (chỉ gửi nội dung học/hội thoại, đã lọc chỉ thị tiêm prompt tại server) | Khách (Guest) dùng thử cũng gửi nội dung gõ trực tiếp tới Gemini |
| **Luyện viết & Thi thử** (`POST /api/ai/writing`, `/api/ai/exam-writing-grade`, `/api/ai/exam-explain`, `/api/ai/ui-critique`) | Chủ đề và bài luận `essay` / `userEssay`, nội dung câu hỏi/đoạn văn/bài làm, góp ý UI (`comments`, `route`) | **Không** | Hiện chưa chặn độ dài tối đa văn bản gửi lên ở `writing` và `exam-writing-grade` |
| **Gia sư Ngữ pháp** (`POST /api/ai/grammar`, `/api/ai/grammar/explain`) | Chủ đề ngữ pháp, trình độ, các câu hỏi/câu ví dụ trong khung chat | **Không** | Hướng dẫn `mode="guide"` được cache 30 ngày dùng chung |
| **AI Mentor phòng học nhóm** (`POST /api/study-rooms/[id]/messages` khi nhắc `@ai`) | Nội dung tin nhắn có chứa `@ai` do thành viên phòng nhập | **Không** | Thành viên phòng học có thể vô tình gõ thông tin cá nhân sau tag `@ai` |
| **YouTube Study Set / AI Transcribe** (`/api/youtube/study-set`, `/api/youtube/ai-transcribe`) | `videoTitle` và transcript/phụ đề video do YouTube cung cấp hoặc người dùng dán vào (`rawTranscript`) | **Không** | Nội dung là phụ đề video công khai hoặc đoạn văn bản người dùng dán lên |

### Hạng mục `[CẦN LUẬT SƯ DUYỆT]` về bên thứ ba

1. Xác nhận gói thanh toán **Google Gemini API (Paid tier vs Free tier)** và điều khoản **Data Processing / Zero Data Retention**: Google có sử dụng prompt của học viên để huấn luyện mô hình hay lưu log tại Mỹ/khu vực ngoài Việt Nam không (liên quan Nghị định 13/2023/NĐ-CP về chuyển dữ liệu cá nhân ra nước ngoài & GDPR).
2. Cần cảnh báo ngắn trên UI trước khi gõ (đặc biệt ở Hội thoại AI & `@ai` phòng học) nhắc người học **không nhập số điện thoại, CMND/CCCD, mật khẩu hoặc thông tin nhạy cảm** vào khung chat.
3. Rà soát cơ chế đồng ý của phụ huynh nếu ứng dụng hướng tới người dùng dưới 16 tuổi.

---

## 2. Dữ liệu AI lưu trữ trong Cơ sở dữ liệu & Trình duyệt

### 2.1. Bảng `ai_practice_sessions` (PostgreSQL — `prisma/schema.prisma`)

- Lưu toàn bộ từng phiên luyện tập AI của người dùng đã đăng nhập:
  - Định danh & ngữ cảnh: `id`, `user_id`, `mode` (`conversation`), `topic_id`, `persona_id`
  - **Nội dung hội thoại:** `messages` (kiểu `Json`, lưu lịch sử câu thoại của học viên và AI)
  - Kết quả đánh giá & chống gian lận: `overall_score`, `grade`, `evaluation_metrics` (`Json`), `time_spent_seconds`, `xp_earned`, `status` (`IN_PROGRESS`, `COMPLETED`, `ARCHIVED`), `first_genuine_turn_at` (`TIMESTAMPTZ`), `created_at`, `updated_at`
- *(Lưu ý với khách Guest chưa đăng nhập: không lưu phiên vào `ai_practice_sessions`; chỉ giữ trên RAM state của phiên trình duyệt hiện tại).*

### 2.2. Các bảng & bộ nhớ liên quan khác

- **`room_messages` (`prisma.roomMessage`)**: lưu tin nhắn phòng học nhóm và câu trả lời của `@ai` (`isAi = true`).
- **`ephemeral_states` (`sharedStore`)**: lưu bộ đếm XP ngày (`ai_session_daily:{userId}:{date}`), dấu thời gian lượt hợp lệ đầu tiên (`ai_conv_first_turn:{userId}:{sessionId}` TTL tạm), và cache bài giảng ngữ pháp công cộng.
- **Trình duyệt (`localStorage`)**: lưu bản sao tóm tắt kết quả phiên (`xp_conv_result_*`) phân tách theo `userId` (`getScopedStorageKey`), cài đặt người dùng (`xp_user_settings_*`), nhiệm vụ ngày (`xp_daily_challenges_*`).

---

## 3. Chính sách Thời hạn Lưu giữ (Retention Policy) — `[CẦN LUẬT SƯ DUYỆT]`

- **Hiện trạng mã nguồn:**
  - Chưa có tác vụ nền (`cron job`) tự động xóa cứng (`DELETE FROM ai_practice_sessions`) các phiên luyện tập cũ theo thời gian hoặc các bản ghi đang ở trạng thái `ARCHIVED`.
  - Việc xóa lịch sử hội thoại hiện thực hiện **xóa mềm** (`UPDATE ai_practice_sessions SET status = 'ARCHIVED'`).
- **Đề xuất cần Luật sư / Pháp chế chốt con số cụ thể trước khi viết cron job:**
  1. Dữ liệu bản nháp `IN_PROGRESS` bỏ dở: giữ tối đa **30 ngày** rồi xóa cứng.
  2. Dữ liệu người dùng đã bấm Xóa (`status = 'ARCHIVED'`): ẩn danh hoặc xóa cứng trường `messages` sau **30 ngày** (hoặc xóa cứng ngay nếu pháp chế yêu cầu tuân thủ nghiêm quyền xóa dữ liệu).
  3. Lịch sử `COMPLETED` và `room_messages`: thời hạn lưu giữ tối đa (ví dụ **12–24 tháng** kể từ lần hoạt động cuối hoặc xóa theo yêu cầu đóng tài khoản).

---

## 4. Kiểm toán thực tế Nút & Luồng Xóa dữ liệu của Người học

Đã kiểm tra trực tiếp cả giao diện (UI) và API trong mã nguồn hiện tại:

| Khả năng xóa dữ liệu | Trạng thái hiện tại trong mã nguồn | Chi tiết đường dẫn & hành vi thực tế | Khoảng trống cần quyết định trước khi mở rộng |
|---|---|---|---|
| **Xóa từng buổi hội thoại AI** | **Đã có & hoạt động (Xóa mềm DB + xóa sạch `localStorage`)** | UI: [`AiConversationHistoryDrawer.tsx`](../features/ai/conversation/components/AiConversationHistoryDrawer.tsx#L286-L317) có nút *"Xóa buổi hội thoại"* -> bước xác nhận *"Xóa?"*, gọi `handleDeletePastSession` ([`useAiConversationSession.ts`](../features/ai/conversation/hooks/useAiConversationSession.ts#L300-L321)) gửi `DELETE /api/ai/sessions?sessionId=...` và gỡ các key `xp_conv_result_*` khỏi `localStorage`. Server ([`app/api/ai/sessions/route.ts`](../app/api/ai/sessions/route.ts)) kiểm tra quyền sở hữu (chặn `403` nếu xóa phiên người khác), rate limit `12 req/phút/user`, và cập nhật `status = 'ARCHIVED'`. | Cần pháp chế quyết định: khi người dùng bấm *"Xóa buổi hội thoại"*, có cần **xóa trắng cột `messages` / xóa cứng khỏi PostgreSQL** thay vì chỉ chuyển `status = 'ARCHIVED'` (nhằm giữ khóa chống replay XP mà vẫn xóa nội dung hội thoại cá nhân) hay không? |
| **Xóa bộ nhớ tạm trình duyệt** | **Đã có** | Trang [`/settings`](../app/(dashboard)/settings/page.tsx) mục *"Tài khoản và bộ nhớ tạm"* có nút *"Xóa bộ nhớ tạm"* xóa `xp_daily_challenges_*` và `xp_user_settings_*` khỏi `localStorage`. | Không xóa dữ liệu trên máy chủ DB. |
| **Xóa toàn bộ lịch sử hội thoại AI / Xóa vĩnh viễn tài khoản** | **Chưa có** | Kiểm tra `app/api/user/*` và `app/(dashboard)/settings/page.tsx` không có nút *"Xóa toàn bộ lịch sử AI"* hoặc *"Xóa tài khoản / Export dữ liệu cá nhân"*. | **[CẦN LUẬT SƯ / SẢN PHẨM DUYỆT]** Bổ sung endpoint xóa/ẩn danh tài khoản & nút xóa toàn bộ bản ghi hội thoại tại `/settings` trước khi phát hành chính thức. |
