# Design Tokens & Agency Bento System (`.antigravity/references/design-tokens.md`)

## 1. Quy Tắc Phối Màu 60 - 30 - 10 & Semantic Accents (Rule #20)

| Vai trò | Token / Hex | Tailwind Class | Phạm vi sử dụng |
| :--- | :--- | :--- | :--- |
| **60% Nền & Cấu trúc** | `#fffefb` / `#020617` | `bg-[#fffefb] dark:bg-slate-950` | Nền giấy ấm chống mỏi mắt (Light) & Slate-950 (Dark). |
| **Open-Canvas Sections** | Trong suốt trên nền chính | `space-y-4` / `lg:divide-x` | Header, thanh chỉ số mở (`AnalyticsMetricsBar`, `DashboardHeroGreeting`) & lưới phím tắt (`DashboardQuickActionsGrid`) đặt trực tiếp lên nền `#fffefb` không cần viền card bao ngoài. |
| **Borderless Tonal Wells** | Nền sắc độ nhẹ không viền | `bg-slate-50/80` / `bg-slate-100/75` | Khối nội dung lớn bên trong Bento card (`HighDpiWaveformChart`, `DashboardSkillChartCard`, vùng phản hồi `DashboardAiTutorWidget`) & các ô phím tắt `DashboardQuickActionsGrid` (`rounded-xl`, không dùng `border` hay `shadow-inner`). |
| **Bento Card Surface** | `#ffffff` / `#0f172a` | `bg-white dark:bg-slate-900` | Bề mặt thẻ Bento cho các module phân tích/tương tác kèm viền `border-slate-200/90 dark:border-slate-800`. |
| **30% Thương hiệu** | `#0059bb` | `bg-[#0059bb] text-[#0059bb]` | Nút Primary CTA duy nhất trên màn hình (Rule #18), Tab đang chọn, Icon thương hiệu. |
| **10% Vàng Amber** | `#f59e0b` / `#b45309` | `amber-500` / `text-amber-700` | Gamification, Chuỗi Streak, Top 1 Bảng xếp hạng, Thưởng Vàng. |
| **10% Xanh Emerald** | `#10b981` / `#047857` | `emerald-500` / `text-emerald-700` | Đáp án đúng, Điểm danh hoàn tất, Nhận thưởng XP, Từ đã thuộc. |
| **10% Tím AI** | `#8b5cf6` / `#7c3aed` | `purple-600` / `text-purple-700` | Gemini AI Tutor, Hội thoại AI, Ngữ pháp AI. |
| **10% Đỏ Cherry / Rose** | `#f43f5e` / `#e11d48` | `rose-500` / `text-rose-600` | Phòng Thi Thử Đề Chuẩn (`/study/exam-prep`), Đếm ngược gấp, Báo lỗi sai, Trái tim PvP. |

---

## 2. Bo Góc Đồng Tâm (Concentric Border Radii — Rule #10)

- **Outer Bento Card**: `rounded-2xl` (`14px`) + `p-4 sm:p-5`
- **Inner Pod / Sub-card / Tab Bar**: `rounded-xl` (`10px`)
- **Action Button / Pill**: `rounded-xl` (`10px`) hoặc `rounded-lg` (`8px`)
- **Micro Badge / Tag**: `rounded-md` (`6px`)

---

## 3. Typography & Độ Tương Phản (WCAG 2.1 AA)

- **Font Families**:
  - `--font-sans` / `--font-display`: `"Be Vietnam Pro"`, sans-serif
  - `--font-mono`: `ui-monospace`, `SFMono-Regular`, monospace (`tabular-nums`)
- **Minimum Font Size**: `12px` (`text-xs`) cho toàn bộ nội dung đọc; `11px` (`text-[11px] font-mono`) chỉ dùng cho huy hiệu số liệu phụ có độ tương phản `>= 4.5:1`.
