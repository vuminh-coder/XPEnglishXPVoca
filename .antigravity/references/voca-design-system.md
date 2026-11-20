# Tài Liệu Tra Cứu: Phân Tích VOCA.VN & Hệ Thống Thiết Kế XP-Voca Unified v3.0

> **`[khi cần tra]`** — Phân tích phong cách tham khảo từ `https://www.voca.vn/` (qua `app.css`, `voca-main.css?v=29`, DOM & viewport Desktop `1440x900` / Mobile `390x844` gồm `/`, `/library`, `/store`) và chuẩn hóa thành **Design System thống nhất cho toàn bộ XP English | XP Voca** theo đúng `AGENTS.md` Rules 1–20.

---

## PHẦN 1. PHÂN TÍCH PHONG CÁCH THIẾT KẾ THAM KHẢO (`VOCA.VN`)

### 1. Design Language
- **Phong cách tổng thể:** EdTech Gamification thân thiện, giàu năng lượng (lấy cảm hứng Duolingo hiện đại): nền sáng tương phản cao, CTA xanh lá nổi bật có độ dày vật lý 3D (bottom lip), minh họa vector mascot + hộp khóa học isometric 3D, phân tầng màu rõ ràng theo cấp độ CEFR (`A0–C2`) và kỹ năng.
- **Nhịp điệu trang:** Luân phiên giữa các dải nền rộng toàn màn hình (`#FFFFFF` -> `#F5F5F5` -> `#1CB0F6` -> `#0064D6`), giữ khối thông tin thoáng, tiêu đề lớn rõ nét, tránh nhồi chữ.

### 2. Color System Thực Đo Trên `voca.vn`
| Nhóm Màu | Giá Trị Đo Thực Tế (`app.css` & Pages) | Vai Trò Trên `voca.vn` |
|:---|:---|:---|
| **Brand Blue** | `--color-blue: #1CB0F6`, `#0064D6`, `#042C60`, `#84D8FF`, `#DDF4FF`, `#EBFBFF` | Navbar `100px`, Footer, các band CTA lớn, badge & tiêu đề navy |
| **Primary CTA Green** | `--color-green: #58CC02`, `--color-border-green: #58A700`, hover `#64E207`, `#F2FFE8` | Nút hành động chính (`ĐĂNG KÝ`, `BẮT ĐẦU MIỄN PHÍ`, `BẮT ĐẦU HỌC NGAY`) |
| **Neutrals & Surfaces** | `#FFFFFF`, `#F5F5F5` (section alt), `#F7F7F7` (search input), `#F8F8F8` (secondary hover) | Bề mặt thẻ, nền xen kẽ phân vùng nội dung không cần border dày |
| **Text & Borders** | `#201F1F`, `#4C4C4C` (`body`), `#3D3D3D`, `#777777`, `#AFAFAF`; Border `#E5E5E5` (`2px`–`4px`) | Độ tương phản cao giữa tiêu đề đậm và mô tả phụ |
| **Skill & CEFR Accents** | Vocab `#00C5F9`, Grammar `#2BC788`, Sentence `#FF014E`, Pronunciation `#FFB020`, Music `#8A29B2`, CEFR `#CE82FF`, Alert/Sale `#FF4B4B`, Streak `#FFC432` | Mã hóa màu trực quan từng kỹ năng, trình độ A1–C2 và thẻ ưu đãi |

### 3. Typography
- **Font:** `BalooTamma` (rounded geometric friendly sans) + fallback sans-serif (`body` 14px, `line-height: 1.43`).
- **Hierarchy:** Hero `h1` `30px/38px`; Section `h2` lớn `50px–64px` (mobile `25px–36px`); Card `h3` `32px–48px`; Card title `h4` `20px–30px`; mô tả `15px–17px`; Button `13px–15px` in hoa đậm (`12px` mobile). Không có `letter-spacing` gắt.

### 4. Layout & Spacing
- **Containers:** Căn giữa linh hoạt theo bản chất khối: Header `1156px`, Hero `930px` (split `49.5% / 50.5%`), Steps/Plan `1100px`, Differentiators `1180px` (3 cột `gap: 12px`), Footer `1094px`, Library `1214px–1254px`.
- **Section Padding:** `45px–100px` chiều dọc, tách phần rõ rệt thay vì gộp mọi thứ vào một lưới thẻ đồng dạng.
- **Responsive (`<=1200px`, `<=991px`, `<=767px`):** Desktop 2–3 cột tự chuyển sang 1 cột gọn gàng trên mobile (`h2` co từ `64px -> 36px`), bỏ bo góc ở khối tin/hành trình tràn viền mobile (`26px -> 0px`), footer chuyển từ 5 cột sang accordion `+`/`-`.

### 5. Shape, Shadow & Depth
- **Triết lý "Crisp Border + Tactile Lip":** Hạn chế bóng đổ nặng nề; dùng viền sạch `2px solid #E5E5E5` cho thẻ & ô tìm kiếm, chỉ giữ ambient shadow mịn cho step cards (`0 0 50px rgba(56,56,56,0.1)`) và navbar cố định (`0 4px 19px #00000030`). Không lạm dụng glassmorphism mờ đục.
- **Bo góc:** Step Card `40px`, Video `32px`, Bento/Diff Card `24px`, Onboarding `21px`, Testimonial/Store Card `16px`, Button CTA `15px` (`12px` login, `9px` register mobile), Search Input `11px`, Tag Pill `20px–31px`.
- **Nút Bấm Tactile 3D:** `height: 50px`, `border-bottom: 4px–5px` màu tối hơn (`#58A700`, `#E5E5E5`, `#84D8FF`), tạo phản hồi nhấn xuống rõ ràng khi chạm/click.

### 6. Micro-Interactions
- Card `.active`: `opacity: 0.5 -> 1`, `translateY(-4px)` + zoom nhẹ hình `scale(1.03)` trong `0.4s ease`.
- Button hover: `filter: brightness(1.1)` hoặc `#FFFFFF -> #F8F8F8`.
- Search bar expand: `max-width 828px -> 928px` (`0.35s ease`). Card danh mục thư viện hover `scale(1.005)` (`0.15s ease-in-out`).

---

## PHẦN 2. HỆ THỐNG THIẾT KẾ XP-VOCA UNIFIED v3.0 (DUNG HỢP & CHUẨN HÓA)

> **Nguyên tắc dung hợp (Không sao chép mù quáng):** Giữ trọn bản sắc học thuật cao cấp của **XP English | XP Voca** theo `AGENTS.md` (Nền giấy ấm `#fffefb`, Brand `#0059bb` Royal Blue, `Be Vietnam Pro`, Dark Mode dịu mắt, `0px CLS` Skeleton) đồng thời tích hợp những điểm mạnh nhất từ **VOCA.VN** (Tactile Bottom-Lip CTA Buttons, Bề mặt `#f7f8fa`/`#f5f5f5` sạch không viền rác, Mã hóa màu CEFR/Kỹ năng nhất quán, Rhythm chuyển dải nội dung đa dạng Card/Section/Panel/Split/List thay vì card giống nhau).

### A. Color Tokens (`app/styles/core/tokens.css`)
- **Semantic Core Tokens:**
  - `--color-primary`: `#0059bb` (`hover`: `#004ba0`, `lip`: `#003d82`, `tint`: `#eff6ff`) — **30% Thương hiệu** (`AGENTS.md` #20).
  - `--color-secondary`: `#0f172a` / `#334155` (Tonal Neutral Actions) & `#0284c7` (Sky Info/Course Accent).
  - `--color-accent`: `#f59e0b` (Amber Streak/Coins/Top 1) & `#8b5cf6` (Purple AI Tutor).
  - `--color-success`: `#10b981` (`hover`: `#059669`, `lip`: `#047857`, `tint`: `#ecfdf5`) — Check-in Emerald CTA, Đáp án đúng, Từ đã thuộc.
  - `--color-warning`: `#f59e0b` (`tint`: `#fffbeb`).
  - `--color-danger`: `#f43f5e` / `#e11d48` (`lip`: `#be123c`, `tint`: `#fff1f2`) — Chỉ dùng có chọn lọc cho Exam Prep, PvP Hearts, Timer gấp, Báo lỗi.
  - `--color-info`: `#0284c7` (`tint`: `#f0f9ff`).
  - **Light Mode Surfaces (60%):**
    - `--color-background`: `#fffefb` (Warm Paper Canvas chuẩn mắt).
    - `--color-background-subtle`: `#f5f7fa` (Dải Section xen kẽ lấy cảm hứng `#F5F5F5` của VOCA).
    - `--color-surface`: `#ffffff` (Card & Panel nổi).
    - `--color-surface-hover`: `#f8fafc` (`#F8F8F8` hover cảm giác VOCA).
    - `--color-surface-input`: `#f7f9fc` (Nền input lấy cảm hứng `#F7F7F7` của VOCA khi nghỉ, chuyển `#ffffff` khi focus).
    - `--color-border`: `#e2e8f0` (1px–1.5px hairline tiêu chuẩn) & `--color-border-strong`: `#cbd5e1` (Bottom lip cho nút Secondary).
    - `--color-text-primary`: `#0f172a`, `--color-text-secondary`: `#475569`, `--color-text-muted`: `#64748b`.
  - **Dark Mode Desaturated Tokens (`[data-theme="dark"]`, Rule #17):**
    - `--color-primary`: `#4f86c6` (`hover`: `#6497d3`, `lip`: `#2f5a8f`, `tint`: `rgba(79,134,198,0.14)`).
    - `--color-success`: `#34d399` (`hover`: `#10b981`, `lip`: `#059669`, `tint`: `rgba(52,211,153,0.14)`).
    - `--color-background`: `#05070b`, `--color-background-subtle`: `#0b1018`, `--color-surface`: `#0f172a`, `--color-surface-hover`: `#162033`, `--color-surface-input`: `#111827`.
    - `--color-border`: `rgba(148,163,184,0.16)`, `--color-border-strong`: `rgba(148,163,184,0.28)`.
    - `--color-text-primary`: `#f1f5f9`, `--color-text-secondary`: `#cbd5e1`, `--color-text-muted`: `#94a3b8`.

### B. Typography Tokens
- **Font Families:** `--font-sans` & `--font-display` dùng `Be Vietnam Pro`; `--font-mono` dùng `JetBrains Mono` / monospace (`tabular-nums` cho điểm, XP, giờ thi).
- **Scale chuẩn (`>= 12px` trên mọi văn bản đọc):**
  - `--text-caption`: `0.75rem` (`12px` / lh `1rem`) — nhãn phụ, badge, metadata (không dùng `10px`/`11px` cho chữ đọc nội dung!).
  - `--text-sm`: `0.875rem` (`14px` / lh `1.375rem`) — Body UI tiêu chuẩn, nút, input.
  - `--text-base`: `0.9375rem` (`15px` / lh `1.5rem`) — Nội dung đọc/hội thoại/mô tả card.
  - `--text-lg`: `1.125rem` (`18px` / lh `1.625rem`) — Subheading & card title nổi bật.
  - `--text-xl`: `1.25rem` (`20px` / lh `1.75rem`) — Section title / Dialog title.
  - `--text-2xl`: `1.5rem` (`24px` / lh `2rem`) — Page H1 trên Dashboard/Studios.
  - `--text-3xl`: `1.875rem` (`30px` / lh `2.375rem`) — H1 Auth/Hub.
  - `--text-hero`: `clamp(2rem, 3.5vw, 3rem)` (`32px–48px` / lh `1.15`) — Hero Public / Marketing.

### C. Spacing Scale (Base-4 Strict)
`4px` (`--space-1`), `8px` (`--space-2`), `12px` (`--space-3`), `16px` (`--space-4`), `24px` (`--space-6`), `32px` (`--space-8`), `48px` (`--space-12`), `64px` (`--space-16`).

### D. Radius Scale (Concentric Double-Bezel — Rule #10)
- `--radius-sm`: `6px` (`rounded-md`) — Checkbox, progress bar, mini tag nội tuyến.
- `--radius-md`: `8px` (`rounded-lg`) — Badges nhỏ, table cell highlight, nav tab con.
- `--radius-lg`: `12px` (`rounded-xl`) — **Button, Input, Select, Item row bên trong Card, Dropdown menu** (xóa bỏ hoàn toàn `rounded-xs` 2px rời rạc!).
- `--radius-xl`: `16px` (`rounded-2xl`) — **Card, Modal, Drawer, Panel chính**.
- `--radius-2xl`: `24px` (`rounded-3xl`) — Hero showcase / Marketing feature frames.
- `--radius-pill`: `9999px` (`rounded-full`) — Avatar, Pill badges, Segmented capsule tabs.

### E. Shadow & Elevation Tokens
- `--shadow-subtle`: `0 1px 2px rgba(15, 23, 42, 0.04)` — Input, pill, table header.
- `--shadow-card`: `0 2px 8px -2px rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.03)` — Card nghỉ & Panel.
- `--shadow-elevated`: `0 10px 24px -6px rgba(15, 23, 42, 0.09), 0 4px 10px -4px rgba(15, 23, 42, 0.04)` — Hover card, Dropdown, Sticky bar.
- `--shadow-modal`: `0 24px 48px -12px rgba(15, 23, 42, 0.18)` — Modal, Dialog, Mobile Drawer.

### F. Component & Block Composition Standards (Phần 5)
1. **Tactile Button (`Button.tsx`):**
   - Loại bỏ `bg-gradient-premium` tím pha xanh cũ trên nút `primary`; dùng `--color-primary` (`#0059bb`) phẳng + **Tactile Lip `border-b-[3px] border-[#003d82]`** (`hover:bg-[#004ba0]`, `active:translate-y-[1px] active:border-b-[1px]`), lấy cảm hứng trực tiếp từ sự chắc tay của nút VOCA.VN.
   - Tương tự cho `success` (Emerald `#10b981` + lip `#047857`), `danger` (Rose `#e11d48` + lip `#9f1239`), `secondary` (White + `border border-slate-200 border-b-[3px] border-b-slate-300/90` + `hover:bg-slate-50`).
   - Duy trì đúng Rule #18: **1 Primary CTA / màn hình**, nút phụ dùng `secondary` / `tonal` / `ghost`.
2. **Block Composition — KHÔNG lạm dụng Card giống nhau:**
   - **Card (`rounded-2xl`, `bg-[var(--color-surface)]`):** Chỉ dùng cho cụm thông tin độc lập, không lồng card có viền + shadow bên trong card khác (cấm `Card > DoubleBezelCard` hoặc `box > box` cùng cấp border). Phần tử bên trong card dùng nền tonal nhẹ hoặc `divide-y` không viền.
   - **Section (`py-10 sm:py-16`):** Khối chủ đề phân tầng bằng nền xen kẽ (`#fffefb` <-> `#f5f7fa` <-> `#0059bb` spotlight), không đóng khung card bao quanh cả section.
   - **Panel (`rounded-2xl bg-[var(--color-surface)]` chia cột workspace):** Khu vực công cụ (Workspace Studio 2 cột Reading / Dictation / Exam / AI).
   - **List (`divide-y` phẳng, bo `rounded-xl` khi hover):** Danh sách tuần tự (Nhiệm vụ ngày, bảng từ vựng, lịch sử bài thi, bảng xếp hạng).
   - **Split Layout & Grid:** Hero 2 cột, Bento 12 cột cân đối, lưới `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3/4 gap-5`.
3. **Unified Primitives (`shared/components/ui/`):**
   - `Input.tsx` (External Label chuẩn Rule #6, nền `--color-surface-input`, `border-slate-200/90`, focus ring `--color-primary`, error tint Rose).
   - `Select.tsx`, `Tabs.tsx` (Animated pill tabs chuẩn Spring), `Modal.tsx` (ESC + Backdrop + Focus trap), `Table.tsx`, `EmptyState.tsx`, `PageShell.tsx` / `SectionHeader.tsx`.
   - `CEFRBadge.tsx` & `Badge.tsx`: Nâng cỡ chữ `sm` lên tối thiểu `12px` (`text-xs`), chuẩn hóa màu CEFR (`A1`/`A2` Emerald-Teal, `B1`/`B2` Royal/Sky Blue, `C1`/`C2` Purple AI).

---

## PHẦN 3. KẾT QUẢ KIỂM TOÁN SOURCE CODE HIỆN TẠI (TRƯỚC KHI TRIỂN KHAI)

1. **Tình trạng đo trước khi triển khai:**
   - `rounded-xs` (2px) từng tồn tại **`57` chỗ**, `text-[10px]` **`288` chỗ**, `text-[11px]` **`444` chỗ**, và nền phân mảnh giữa `bg-[#fffefb]` (`35`) và `bg-slate-50` (`510`).
2. **Cam kết bất biến (Invariant):** Tuyệt đối giữ nguyên API contracts, Prisma queries, Zustand stores, RBAC `proxy.ts`, Anti-Cheat và business logic hiện có.

---

## PHẦN 4. KẾT QUẢ ÁP DỤNG HỆ THỐNG THIẾT KẾ TRÊN TOÀN WEBSITE

- **Design Tokens & CSS (`app/styles/`):** `core/tokens.css`, `core/base.css`, `components/{buttons,cards,inputs,tabs-tags,feedback}.css` đã chuyển sang biến semantic `--color-*` thống nhất (`#fffefb` Light / `#05070b` Dark, `#f5f7fa` subtle, `#f7f9fc` input, `--color-primary: #0059bb`, `--color-primary-lip: #003d82`, Dark Mode desaturated Rule #17), giữ 100% tương thích selector legacy.
- **Shared UI & Layout Kit (`shared/components/ui/` & `layout/`):** Nâng cấp tactile 3D bottom-lip trên `Button.tsx`, `Card.tsx` (`noPadding`, `subtle`, `panel`, `rounded-2xl`), `DoubleBezelCard.tsx`, `Badge.tsx` (`>=12px`), `CEFRBadge.tsx`, `SearchFilterBar.tsx`, `AppTopHeader.tsx` (`bg-[#fffefb]/95`, `HeaderPillContainer` `#f5f7fa`), `Footer.tsx`; bổ sung trọn bộ primitives `Input.tsx`, `Select.tsx`, `Modal.tsx`, `Tabs.tsx`, `Table.tsx`, `EmptyState.tsx`, `PageShell.tsx`.
- **Chuẩn hóa bo góc & nền toàn repo:** Đã xóa toàn bộ `57/57` chỗ `rounded-xs` về `rounded-md`/`rounded-xl`; thống nhất nền `#fffefb` trên public (`/` + `loading.tsx`, `/privacy`, `/terms`), auth (`/login`, `/register`, `/forgot-password` + `(auth)/layout.tsx`), và toàn bộ dashboard/study hubs (`/dashboard`, `/vocabulary`, `/vocabulary/[id]`, `/review`, `/myvocab`, `/community/*`, `/ai`, `/onboarding`, `/profile`, `/profile/achievements`, `/settings`, `/shop`, `/admin`, `/premium/*`, `/study/exam-prep`, `/study/exam-prep/result`, `/study/grammar`, `/study/grammar/[id]`, `/study/pvp`, `/study/match`, `/study/games`, `/study/rooms`, `/study/reading/[id]`).
- **Tái cấu trúc khối theo bản chất nội dung:** Giảm card-in-card dư thừa tại `ReviewWorkspace`, `PvPLobby`, `SeasonRankCard`, `CommunitySidebar`, `GroupDetailModal`, `CheckoutQrTerminal`, `DashboardLeaderboardCard` sang nền tonal `#f5f7fa` + lưới/list sạch, giữ đồng nhất nút bấm tactile `#0059bb` / `#003d82` trên CTA chính.
