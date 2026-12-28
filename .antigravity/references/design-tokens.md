# Tài Liệu Tra Cứu: Design Tokens & Hệ Thống CSS 5 Tầng

> **`[khi cần tra]`** — Thông số màu sắc, CSS Architecture, Iconography, Layout Container, Toast và Biểu đồ SVG tổng hợp từ `README.md` và chuẩn hóa **XP-Voca Unified v3.0** (xem thêm phân tích VOCA.VN tại [voca-design-system.md](./voca-design-system.md)).

---

## 1. Kiến Trúc CSS 5 Tầng & Co-location (`app/styles/`)

Thay thế file `globals.css` nguyên khối cũ (4.812 dòng), hệ thống tổ chức CSS qua orchestrator [`app/globals.css`](../../app/globals.css) (~40 dòng `@import` giữ đúng thứ tự cascade) và kiểm định AST tự động bằng `node scripts/verify_css_parity.js` (`4.601 CSS rules`, `29 keyframes`):

1. **Tầng 1 — Core (`app/styles/core/`):**
   - `tokens.css`: `:root`, `[data-theme="dark"]`, CSS custom properties (`--primary-50..900`, `--neutral-650`, `--bg-card`, `--shadow-md`, shell layout tokens theo `rem` để co giãn đồng bộ).
   - `agency-utilities.css`: Double-bezel, `.tactile`, `.lift`, `.icon-well`.
   - `base.css`: `@layer base`, reset, headings `h1–h6`, `html { font-size: 16px }` (`< 1024px`) và `@media (min-width: 1024px) { html { font-size: 17.6px; } }` (`1.10x` Desktop baseline).
   - `utilities.css`: `@layer utilities`, `.hide-scrollbar`, tiện ích UI/UX.
   - `animations.css`: `@keyframes` (`shimmer`, `audioBar`, `authBlobMorph`, `fadeIn`, `bounce`, `spin`).
2. **Tầng 2 — Components (`app/styles/components/`):** `buttons.css`, `inputs.css`, `cards.css`, `badges-avatars.css`, `tabs-tags.css`, `feedback.css`, `rewards.css`.
3. **Tầng 3 — Layout (`app/styles/layout/`):** `navbar.css`, `sidebar.css`, `right-sidebar.css`, `main-content.css`.
4. **Tầng 4 — Page Co-location:** CSS riêng theo màn hình (`app/landing.css`, `app/(auth)/auth.css`, `vocabulary.css`, `community.css`, `review.css`, `ai-chat.css`, `profile.css`, `admin.css`). *(Lưu ý: `dashboard.css` thừa đã được loại bỏ trong đợt Audit `M14`, và `practice.css` legacy đã được gỡ bỏ khi chuyển `/study/practice` sang Tailwind focus studio).*
5. **Tầng 5 — Responsive & Print (`app/styles/responsive.css`):** Media queries `@media (max-width: 1280px)` và `@media print`.

---

## 2. Hệ Màu Thương Hiệu & Bảng Màu Folio Sáng/Tối (`stores/uiStore.ts` + `tokens.css`)

- **Bảng Màu Thống Nhất (Giấy Vở & Mực Bút Máy — `THEME_OPTIONS`, mặc định `DEFAULT_THEME_ID = "light"` / `xp_theme_preference`):**
  - `light` (**Sáng**): Nền `#F6F8FB` (`canvas`), Bề mặt `#FFFFFF` (`surface`), Ô phụ `#EDF1F7`, Kẻ dòng `#D7E0EC`, Chữ chính `#121B28` / phụ `#465468` / mờ `#5B6A7F`, Thương hiệu Mực Bút Máy `#0B4EA2` (hover `#083D82`, tint `#EAF1FB`).
  - `dark` (**Tối**): Nền `#0C121D` (`canvas`), Bề mặt `#131B29` (`surface`), Ô phụ `#1A2436`, Kẻ dòng `#253247`, Chữ chính `#EEF2F7` / phụ `#A3B2C7` / mờ `#8C9CB2`, Thương hiệu `#185BB5` / Link `#74B3FF` (tint `#15253E`).
  - **Tương thích & Di trú tự động:** Các mã theme cũ (`blue-*`, `purple-*`, `pink-*`) được ánh xạ an toàn sang `light` hoặc `dark` trong `THEME_INIT_SCRIPT` (`app/layout.tsx`) và `normalizeLegacyThemePreference()` (`stores/uiStore.ts`).
- **DOM Attributes & State:** `applyThemeAttributesToDocument` gắn `data-theme="light|dark"`, `data-theme-id="light|dark"` và `data-palette="folio"`. Đảo cực qua `getOppositeModeTheme(theme)` và `isDarkTheme(theme)`.
- **Typography (`app/layout.tsx` + `app/globals.css`):**
  - `--font-display`: **`Bitter`** (Slab-serif rõ nét cho tiêu đề và câu/từ mẫu tiếng Anh, `line-height` rộng hơn sans).
  - `--font-sans`: **`IBM Plex Sans`** (UI tiếng Việt, nội dung, số liệu `tabular-nums`, loại bỏ `font-mono` khỏi nhãn UI nhỏ).
- **Semantic Tailwind `@theme inline` Bridges (`app/globals.css`):**
  - **Nền:** `bg-canvas`, `bg-canvas-subtle`, `bg-surface`, `bg-surface-hover`, `bg-surface-input`, `bg-sidebar`, `bg-navbar`.
  - **Viền & Chữ:** `border-theme`, `border-theme-strong`, `divide-[var(--xp-border)]`, `text-main`, `text-sub`, `text-muted-theme`.
  - **Thương hiệu & Điểm nhấn ngữ nghĩa:** `bg-brand`, `hover:bg-brand-hover`, `border-brand-lip`, `border-brand-subtle`, `bg-brand-tint`, `text-brand-text`, cộng cặp màu Study Emerald (`bg-emerald-accent`, `bg-emerald-tint`, `text-emerald-text`), Ledger Amber (`bg-amber-accent`, `bg-amber-tint`, `text-amber-text`) và Correction Crimson (`bg-crimson-accent`, `bg-crimson-tint`, `text-crimson-text`). Không dùng gradient trang trí nhiều dải.
  - **Messenger Chat & Pill Surface Tokens (`tokens.css`):** Khai báo biến `--messenger-page-bg`, `--messenger-user-bg` (`#9E1A70`), `--messenger-user-text`, `--messenger-ai-bg` (`#F0F0F2` / `#303030`), `--messenger-ai-text`, `--messenger-fix-bg`, `--messenger-divider`, `--messenger-muted`, `--messenger-error-del`, `--messenger-error-add` cho luồng hội thoại AI; các ô nhập liệu và nút hành động sử dụng đồng bộ kiểu Messenger-pill (`rounded-full bg-surface-input border-theme focus:bg-surface focus:border-brand`).
- **Bộ Chọn Giao Diện (`shared/components/feedback/ThemeSelector.tsx`):** Công tắc 2 lựa chọn trực tiếp `Sáng | Tối` trên `ThemePopoverButton`, `ThemeMenuSublist`, cùng 2 thẻ xem trước trong `/settings` (`ThemeVisualCardsGrid`).

---

## 3. Thương Hiệu, PWA & Triệt Tiêu Tap-Highlight
- **Exclusive Brand Display Rule:** Không hiển thị đồng thời ảnh logo mascot và chữ `XP English | XP Voca` tại cùng một vị trí (Sidebar mở rộng hiển thị text; Sidebar thu gọn hiển thị duy nhất icon).
- **PWA Manifest (`public/manifest.json`):** Toàn bộ icons dùng `"purpose": "any"` giữ nền trong suốt trên iOS Safari & Android Chrome (`public/icons/icon-any-192x192.png`, `512x512`, `public/apple-touch-icon.png` 180x180, `favicon-16x16/32x32`).
- **Mobile Touch Polish:** `-webkit-tap-highlight-color: transparent` toàn cục; mở khóa pinch-zoom trên `viewport` trong `app/layout.tsx`.

---

## 4. Layout Container, Top Header & Suite Nav Tabs
- **Fluid Ultra-Wide Canvas:** `w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-3.5 sm:py-6 pb-24 sm:pb-8`. *(Một số studio đọc/nghe/nói chuẩn hóa `max-w-6xl xl:max-w-7xl mx-auto` + nền `bg-canvas` và ẩn `AppTopHeader` trên Desktop bằng `lg:hidden` để hợp nhất header ngay vào khối Studio).*
- **`AppTopHeader` (`h-[50px] sm:h-14`):** Đồng bộ chiều cao với Mobile `BottomNav` (`h-[50px]`), `hideThemeAndAvatarOnDesktop = true` tránh lặp User Card với `Sidebar.tsx`; Mobile Sidebar Drawer giữ cố định chiều rộng `min(85vw, 290px)` và ẩn Footer Card (`hidden lg:block`).
- **Quy Tắc Tối Đa 4 Tab (`<= 4 tabs`):** Toàn bộ các cụm tab trong `shared/components/layout/nav-tabs/` dùng chung `layoutId` chuẩn Spring (`stiffness: 450, damping: 32, mass: 0.8`) + `prefetch={true}`:
  - `StudySuiteNavTabs` (`studySuiteNavActiveTab`): 4 trụ cột cố định vĩnh viễn — `Luyện Nghe – Nói` (`/study/listening-speaking/audio`), `Đọc hiểu` (`/study/reading`), `Luyện từ vựng` (`/study/practice`), `Thi thử đề` (`/study/exam-prep`).
  - `VideoSuiteNavTabs` (`videoSuiteNavActiveTab`): 3 tab — `Video của tôi` (`/myvideo`), `Luyện Nghe – Nói` (`/study/listening-speaking/video`), `Kho từ vựng` (`/vocabulary`).
  - `AiSuiteNavTabs` (`aiSuiteNavActiveTab`): Trung tâm AI, Hội thoại AI, Ngữ pháp AI.
  - `VocabSuiteNavTabs` (`vocabSuiteNavActiveTab`): Danh sách từ, Sổ từ của tôi, Lịch ôn tập, Video của tôi.
  - `ProgressSuiteNavTabs` (`progressSuiteNavActiveTab`): Lộ trình, Thống kê, Xếp hạng.
  - `ProfileSuiteNavTabs` (`profileSuiteNavActiveTab`): Hồ sơ, Thành tích, Cài đặt.
  - `ShopSuiteNavTabs`: Gạch chân tinh gọn (`Cửa hàng`, `Nâng cấp Premium`, `Hồ sơ`).
- **Bảng Màu Icon Đa Sắc Ngữ Nghĩa (`HeaderPillItem` & `Sidebar.tsx`):**
  - `Trang chủ` / `Hồ sơ` / `Video của tôi` / `Hội thoại AI`: `text-brand-text`
  - `Lộ trình` / `Xếp hạng` / `Premium`: `text-amber-500`
  - `Từ vựng` / `Sổ từ` / `Luyện đọc`: `text-emerald-500`
  - `Dictation` / `Cài đặt` / `Phòng học`: `text-indigo-500`
  - `Shadowing` / `Bạn bè`: `text-sky-500`
  - `Ngữ pháp AI`: `text-purple-500`
  - `Thi thử đề` / `Đấu trường PvP`: `text-rose-500`
  - `Thống kê` / `Bảng tin`: `text-blue-500`

---

## 5. Animation, Toast, Charts & Skeleton Tokens
- **Motion & Giảm chuyển động (`ClientAuthWrapper` + `PageEntranceAnimation`):** Bọc toàn app bằng `<MotionConfig reducedMotion="user">`; giữ tối đa 1 khoảnh khắc xuất hiện nhẹ ở thẻ thử Hero / MissionDeck (`240ms cubic-bezier(0.22, 1, 0.36, 1)`) và làm phẳng `PageEntranceWrapper` / `MotionItem` thành div tĩnh tránh stagger fade-up đồng loạt. Chuyển tab ngắn gọn `0.11s–0.16s`.
- **Toast Pill Notifications (`shared/components/ui/Toast.tsx`):** Đồng bộ kiểu viên thuốc gọn thấp (`rounded-full`, `p-2`) với nút Điểm danh & các nút Dashboard: nền tint ngữ nghĩa (`bg-emerald-tint`, `bg-crimson-tint`, `bg-amber-tint`, `bg-brand-tint`, `bg-surface`), viền `1px` đồng nhất (bỏ `border-l-2` và `rounded-xl`), badge icon tròn `w-6 h-6 sm:w-7 sm:h-7 rounded-full` màu đặc tương ứng (`bg-emerald-accent`, `bg-crimson-accent`, `bg-amber-accent`, `bg-brand`) kèm ánh xạ icon chuẩn ngữ cảnh (`WifiOff`, `Lock`, `LogIn`, `MicOff`, `VolumeX`, `Clock`, `Coins`, `Download`, `Crown`, `Zap`...) và nút đóng tròn `w-6 h-6 rounded-full`. Mobile neo góc dưới phải trên `BottomNav`; Desktop kéo dài ngang `sm:top-16 sm:right-6 sm:max-w-[36rem] md:max-w-[40rem]` với nội dung súc tích để giảm chiều cao.
- **Biểu Đồ Đường Bezier (Line Chart):** Nét vẽ siêu mảnh `1.3px` (`strokeWidth="1.3"`), trục Y co giãn động (`Math.max(maxVal, defaultMax)`), canvas `700x210` (Dashboard, `padLeft = 64`) & `700x254` (Analytics, `CHART_PAD_LEFT = 56`, 6 mốc Oy chia đều `44px`), nội suy tọa độ `useInterpolatedYPoints` (`320ms`).
- **Audio Spectrum (`StudioWaveformCard`):** 95 cột (`JAGGED_ACOUSTIC_SPEECH_SPIKES_95`), phát sự kiện năng lượng mic qua CustomEvent `xp:audio-energy` -> CSS variable `--live-audio-energy` (GPU `scaleY`, 0 React re-render).
- **Zero-CLS Skeleton (`loading.tsx`):** Khai báo biến `--xp-border: var(--color-border)` trong `tokens.css`; dùng `<ShimmerBox>`, `<ShimmerCircle>` (tự bỏ `w-10 h-10` mặc định khi truyền `w-/h-/size-`), `<ShimmerText>`, và `<AppTopHeaderSkeleton>` (`h-[50px] sm:h-14`, `pill`/`underline`, `showBack`, `hideOnSmallIndices`/`hideOnMediumIndices`) đồng bộ 1:1 qua 55+ `app/**/loading.tsx` cùng các khung trích xuất (`AiSkeletons`, `AdminSkeleton`, `ProfileSkeletons`, `CommunitySkeletonParts`, `PracticeSkeletons`, `PremiumCheckoutSkeleton`, `AdaptiveMediaSkeletons`, `ExamPrepSkeleton`, `ReviewSkeleton`); nút bấm UI chuẩn `Button.tsx` (`rounded-xl focus-visible:ring-brand`).

---

## 6. Sổ Theo Dõi Nợ Kỹ Thuật Màu Tĩnh (Technical Debt Register)

- **Dữ liệu chủ đề từ vựng (`#8b5cf6` → ánh xạ sang token ở đợt sau, chưa sửa):**
  - `features/vocabulary/data/topics/ChuDeDongTuHangNgay.ts:14` (`"color": "#8b5cf6"`)
  - `features/vocabulary/data/advancedVocabularies.ts:321` (`"color": "#8b5cf6"`)
