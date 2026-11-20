# Tài Liệu Tra Cứu: 20 Quy Tắc UI/UX Wadhah Aloui & Chuẩn Giao Diện Agency

> **`[khi cần tra]`** — Được tách ra từ `.antigravity/rules/` để tiết kiệm token ở tầng `[luôn đọc]`. Đọc đầy đủ trước khi thiết kế mới hoặc kiểm toán giao diện trang.

---

## 1. Bộ 20 Quy Tắc Wadhah Aloui & Agency Bento Tier

1. **Trạng thái tải (Loading):** Dùng Skeleton Loading (`ShimmerBox`, `ShimmerCircle`, `ShimmerText`) đồng bộ hình học 1:1 với `page.tsx` (`0px CLS`) thay vì spinner xoay cổ điển.
2. **Tìm kiếm / Chọn danh sách:** Vừa cho phép gõ từ khóa lọc nhanh (Search Input) vừa cho cuộn danh sách trực tiếp (ví dụ: Smart Combobox chọn chủ đề Video / AI Conversation).
3. **Khoảng cách nhóm (Spacing):** Nhóm phần tử liên quan đặt sát nhau (ví dụ nhãn–giá trị `gap-1.5` hoặc list `divide-y` gọn), nhóm không liên quan đặt tách xa hơn. Tránh dùng `justify-between` kéo dãn tạo khoảng trắng chết.
4. **Bộ lọc khoảng giá trị:** Dùng thanh trượt (slider) hai đầu hoặc thanh trượt trực quan cho khoảng điểm / thông số.
5. **Nhất quán phong cách:** Đồng bộ kiểu dáng, độ bo góc, viền hairline và màu sắc giữa các thẻ cùng nhóm.
6. **Nhãn cho ô nhập (Label):** Luôn dùng nhãn ngoài (`<label htmlFor="...">`, có thể `sr-only` cho chat/search thanh gọn) hoặc float label; tuyệt đối không dùng `placeholder` thay cho nhãn.
7. **Nội dung dài:** Thêm nút `"Xem thêm" / "Thu gọn"` (`Read more`) để mở rộng văn bản dài (ví dụ mô tả nhiệm vụ trên `DashboardMissionDeck.tsx`).
8. **Ưu tiên thông tin (Typography Hierarchy):** Làm nổi bật số liệu chính bằng kích cỡ lớn (`font-display font-black tabular-nums`) và màu nhấn ngữ nghĩa.
9. **Khoảng cách trong lưới (Grid):** Dùng khoảng cách cột và hàng đồng đều (`gap-4 sm:gap-5` hoặc `gap-5 sm:gap-6`).
10. **Bo góc đồng tâm (Concentric Radii / Double-Bezel):** Giảm dần bo góc phần tử con theo công thức `calc(outer_radius - padding)`: Thẻ Bento ngoài `rounded-2xl` -> phần tử tương tác trong `rounded-xl` -> badge/chip `rounded-lg` hoặc `rounded-md` (ngoại lệ `rounded-full` cho Avatar, chấm tròn và pill tabs).
11. **Hướng dẫn nhập liệu (Input mask):** Dùng định dạng gợi ý / tự động chuẩn hóa cho dữ liệu nhạy cảm định dạng (OTP, ngày giờ, tốc độ).
12. **Gợi ý trong thanh tìm kiếm:** Điền placeholder chỉ dẫn rõ ràng (ví dụ `"VD: Phân biệt 'affect' và 'effect'?"`).
13. **Vị trí nút hành động (CTA):** Đặt nút hành động chính ở phần dưới hoặc vùng ngón tay cái thuận tiện (Thumb-Zone trên Mobile).
14. **Chọn 2–3 giá trị:** Hiển thị trực tiếp các tùy chọn dạng Segmented Pills / Radio / Checkbox; không giấu vào dropdown.
15. **Kiểu ô nhập (Input box):** Dùng khung viền bao quanh (`border`) hoàn chỉnh thay vì chỉ kẻ gạch dưới.
16. **Căn chỉnh nội dung:** Số liệu thẳng cột với `tabular-nums`, mã số/huy hiệu căn giữa, văn bản/email căn trái; tránh vỡ dòng thừa và tránh `italic` trang trí gây khó đọc.
17. **Màu sắc ở Chế độ Tối (Dark mode):** Giảm độ bão hòa (desaturation) của các màu nhấn (`dark:text-sky-400`, `dark:text-amber-400`, `dark:text-emerald-400`, `--primary-400: #72a4dc`, `--primary-500: #558cc9`) để chống mỏi mắt.
18. **Số lượng nút chính (Single Primary Button):** Mỗi vùng nhìn chỉ dùng **duy nhất 1 nút Primary** nổi bật (`#0059bb` hoặc `#10b981` cho nút Điểm danh Emerald CTA); các nút phụ dùng Tonal Secondary hoặc Ghost.
19. **Văn bản trên nút:** Dùng động từ hành động cụ thể (`"Bắt đầu ngay"`, `"Điểm danh ngay"`, `"Nhận thưởng"`, `"Gửi câu hỏi"`) thay vì nhãn mơ hồ.
20. **Quy tắc phối màu 60 - 30 - 10 & Điểm nhấn ngữ nghĩa:**
    - **60% Nền & Cấu trúc:** Trắng giấy ấm `#fffefb` / Slate sáng / `#020617` Dark Slate tối giản.
    - **30% Thương hiệu:** Xanh Hoàng Gia `#0059bb` cho nút Primary, Tab đang chọn và Icon định danh chính.
    - **10% Điểm nhấn chức năng:**
      - **Amber `#f59e0b`:** Gamification, Chuỗi Streak, Top 1–3, Thưởng Vàng.
      - **Emerald `#10b981`:** Đáp án đúng, Thành tích XP, Từ đã thuộc, Nút Điểm danh CTA.
      - **Purple `#8b5cf6`:** Gemini AI Tutor, Ngữ pháp AI, Hội thoại AI.
      - **Cherry Red / Rose `#f43f5e` / `#e11d48`:** Chỉ dùng có chọn lọc cho Phòng Thi Thử Đề Chuẩn (`/study/exam-prep`), Đấu trường PvP (`/study/pvp`), Đếm ngược thời gian gấp gáp và Trạng thái báo lỗi/cảnh báo.
      - **Soft Pink `#ec4899`:** Giới hạn cho chủ đề Thời trang/Làm đẹp hoặc Quà tặng đặc biệt.

---

## 2. Quy Chuẩn Bổ Sung Cho Mobile, Layout & Accessibility

- **HTML5 Hợp Lệ:** Tuyệt đối không lồng `<button>` bên trong `<Link>` (`<a>`). Tách riêng vùng link và action button hoặc biến cả hàng thành `<Link>` duy nhất.
- **WCAG 2.1 AA & Typography:** Độ tương phản chữ đạt `>= 4.5:1`; cỡ chữ tối thiểu cho nội dung đọc/học là `text-xs` (`12px`), không dùng chữ siêu nhỏ dưới `12px` trên body; không lạm dụng `italic`.
- **Keyboard & Focus:** Bổ sung vòng nét `:focus-visible`, thuộc tính `role="progressbar"` (`aria-valuenow`/`min`/`max`), `aria-pressed` cho toggle, mũi tên `ArrowLeft`/`ArrowRight` cho Tabs (WAI-ARIA Tabs), và hỗ trợ `Escape` đóng modal/drawer.
- **Reduced Motion:** Tôn trọng `prefers-reduced-motion` qua `useReducedMotion()` của `framer-motion` cho các animation lặp vô hạn (như `StreakFlame3D`).
- **Tương thích Mobile (`360px` – `390px`):**
  - `0px` tràn ngang (`horizontal overflow`); các tab/chip dài dùng thanh trượt ngang mượt (`overflow-x-auto no-scrollbar touch-pan-x`) thay vì nén chữ gây cắt `...`.
  - Chừa khoảng đệm chân trang `pb-24 sm:pb-8` (hoặc `pb-28`) để tránh bị `BottomNav` (50px) và `FloatingAiChatbot` (`bottom: 76px` trên mobile) che nút cuối.
  - Ở các Studio tập trung (Reading, Dictation, Shadowing, Exam), tự động ẩn `BottomNav` để trả không gian hiển thị.
  - Nút Top Action/Header giữ cấu trúc `AppTopHeader` đồng bộ trên Mobile (`lg:hidden` khi Desktop đã gộp Header vào Studio Workspace).

---

## 3. Nguyên Tắc Tạo Khối, Bố Cục & Tactile EdTech (Từ VOCA.VN × XP-Voca v3.0)
- **Không biến mọi khối thành Card giống nhau:** Chọn đúng cấu trúc theo bản chất nội dung — **Card** (khối độc lập), **Section** (dải nền xen kẽ `#fffefb` / `#f5f7fa`), **Panel** (workspace chia cột), **List** (`divide-y` tuần tự), **Split Layout** (Hero/Studio), **Grid** (`gap-5`).
- **Chống lồng Card & Viền tràn lan:** Tuyệt đối không đặt Card có viền+shadow bên trong Card khác; phần tử con ưu tiên tonal surface hoặc đường chia mảnh, không đóng viền tất cả thành phần.
- **Tactile EdTech Buttons:** Nút `primary`, `success`, `secondary` sử dụng viền đáy `border-b-[3px]` chắc tay kèm hiệu ứng nhấn `active:translate-y-[1px]`. Chi tiết tokens xem [voca-design-system.md](./voca-design-system.md).
