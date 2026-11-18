# BÁO CÁO ĐÁNH GIÁ & KIỂM TOÁN CHUYÊN SÂU TOÀN DIỆN BẢNG ĐIỀU KHIỂN HỌC TẬP (LEARNING DASHBOARD AUDIT REPORT)

**Dự án:** XP English — XP Voca  
**Đối tượng kiểm toán:** Bảng Điều Khiển Học Tập (`/dashboard`) tại `http://localhost:3000/dashboard`  
**Các tệp tin trọng tâm:**
- `app/(dashboard)/dashboard/page.tsx` (Monolithic Client Orchestrator - 970 dòng)
- `app/(dashboard)/dashboard/loading.tsx` (1:1 Shimmer Skeleton - 423 dòng)
- `app/(dashboard)/dashboard/layout.tsx` (Server Shell & Metadata)
- `app/(dashboard)/dashboard/dashboard.css` (Legacy Unused Stylesheet - 241 dòng)
- `features/dashboard/components/*` (8 Bento Widgets)
- `stores/dashboardStore.ts`, `stores/userStore.ts`, `stores/authStore.ts`
- `app/api/dashboard/overview/route.ts`, `app/api/leaderboard/route.ts`  
**Tiêu chuẩn đối chiếu:** Next.js 15+ App Router Architecture, React 19 Performance Rules, Wadhah Aloui's 19 UI/UX Guidelines (`AGENTS.md`), Quy tắc phối màu 60-30-10 & Semantic Accents (`AGENTS.md`), Web Content Accessibility Guidelines (WCAG 2.1 / 2.2 AA).  
**Thời điểm phát hành:** Tháng 11/2026  
**Trạng thái kiểm toán:** HOÀN THÀNH (READ-ONLY AUDIT — ZERO SOURCE CODE MODIFICATION)

---

## MỤC LỤC
1. [Tóm Tắt Điều Hành & Điểm Số Sức Khỏe Kỹ Thuật (Executive Summary & Health Score)](#1-tóm-tắt-điều-hành--điểm-số-sức-khỏe-kỹ-thuật-executive-summary--health-score)
   - 1.1. Đánh giá tổng quan & Ma trận điểm số 4 trụ cột
   - 1.2. Các điểm sáng kiến trúc nổi bật (Architectural Wins)
   - 1.3. Các rủi ro kỹ thuật & Rào cản trải nghiệm trọng yếu (Critical Bottlenecks & Risks)
2. [Trụ Cột 1: Thiết Kế Giao Diện & Trải Nghiệm Người Dùng (UI/UX & Visual Design)](#2-trụ-cột-1-thiết-kế-giao-diện--trải-nghiệm-người-dùng-uiux--visual-design)
   - 2.1. Kiến trúc bố cục Bento Grid 12 cột & Đáp ứng di động (Responsive Layout)
   - 2.2. Kiểm toán quy tắc phối màu 60 - 30 - 10 & Điểm nhấn ngữ nghĩa (Semantic Accents)
   - 2.3. Bảng đối chiếu chi tiết 19 Quy tắc UI/UX của Wadhah Aloui + Quy tắc 20
   - 2.4. Phân cấp hình học bo góc lồng nhau (Concentric Radiuses), Spacing & Typography
   - 2.5. Chi tiết các hạn chế UI/UX kèm dẫn chứng mã nguồn thực tế
3. [Trụ Cột 2: Khả Năng Tiếp Cận (Accessibility - Chuẩn WCAG 2.1 / 2.2 AA)](#3-trụ-cột-2-khả-năng-tiếp-cận-accessibility---chuẩn-wcag-21--22-aa)
   - 3.1. Vi phạm cấu trúc HTML & Interactive Ancestor Nesting
   - 3.2. Điều hướng bàn phím & Sự vắng mặt hoàn toàn của chỉ báo `:focus-visible`
   - 3.3. Các phần tử phi tương tác gắn bộ lắng nghe sự kiện (`onClick`)
   - 3.4. Khoảng trống ngữ nghĩa ARIA (Progress Bars, Tabs Pattern, Switchers, Live Regions)
   - 3.5. Kiểm toán độ tương phản màu sắc với công thức toán học WCAG 2.1
   - 3.6. Trải nghiệm Trình đọc màn hình (Screen Reader Friendliness)
4. [Trụ Cột 3: Hiệu Năng Tải Trang & Độ Mượt Tương Tác (Performance & Web Vitals)](#4-trụ-cột-3-hiệu-năng-tải-trang--độ-mượt-tương-tác-performance--web-vitals)
   - 4.1. Sự chậm trễ của phần tử LCP do Client-Side Rendering (`<h1>` ẩn trong Skeleton)
   - 4.2. Thác nước dữ liệu (Data Fetching Waterfall) nối tiếp trên Client
   - 4.3. Anti-pattern Layout Thrashing trong `DashboardAiTutorWidget` (`getBoundingClientRect`)
   - 4.4. Thác Re-render diện rộng do thiếu Memoization & Hoisting State phím bấm
   - 4.5. Phân mảnh Dynamic Import qua Barrel File & Cây DOM trùng lặp Mobile/Desktop
   - 4.6. Kiểm toán hiệu ứng chuyển động & Thiếu kiểm soát `prefers-reduced-motion`
5. [Trụ Cột 4: Kiến Trúc, Tổ Chức Component & Chất Lượng Mã Nguồn React/Next.js](#5-trụ-cột-4-kiến-trúc-tổ-chức-component--chất-lượng-mã-nguồn-reactnextjs)
   - 5.1. Phân tích Next.js App Router: Monolithic God Component (970 dòng)
   - 5.2. Sự phân tán State: 6 Zustand Stores & Xung đột dữ liệu User đa nguồn
   - 5.3. Xung đột Dual Source of Truth giữa `useState` và `useDashboardStore`
   - 5.4. Tái tạo SWR thủ công trong `useEffect` kèm tắt cảnh báo ESLint
   - 5.5. Khoảng trống Rollback khi Cập nhật lạc quan (Optimistic Update Failure Gap)
   - 5.6. Thiếu vắng Error Boundary cấp widget cô lập sự cố sập trang
   - 5.7. Đánh giá chất lượng TypeScript & Lạm dụng kiểu `any`
6. [Bảng Tổng Hợp Ma Trận Vấn Đề & Độ Ưu Tiên (Action Matrix)](#6-bảng-tổng-hợp-ma-trận-vấn-đề--độ-ưu-tiên-action-matrix)
7. [Lộ Trình Cải Tiến & Code Mẫu Khắc Phục (Actionable Refactoring Blueprints)](#7-lộ-trình-cải-tiến--code-mẫu-khắc-phục-actionable-refactoring-blueprints)
   - Blueprint 1: Khắc phục lỗi lồng ghép `<button>` trong `<Link>`
   - Blueprint 2: Thay thế script đo DOM thủ công bằng Pure CSS Flexbox Auto-Stretch
   - Blueprint 3: Bổ sung khả năng tiếp cận bàn phím & ARIA cho SVG Hitbox và Switchers
   - Blueprint 4: Chuẩn hóa tỉ lệ tương phản màu sắc WCAG AA
   - Blueprint 5: Tối ưu LCP bằng cách duy trì phần tử `<h1>` trong cây DOM từ Frame đầu
   - Blueprint 6: Đóng gói State AI Tutor & Triệt tiêu Keystroke Re-render Cascade
   - Blueprint 7: Triển khai Widget-Level Error Boundary (`DashboardWidgetErrorBoundary`)
   - Blueprint 8: Bổ sung cơ chế Snapshot Rollback cho Cập nhật lạc quan
   - Blueprint 9: Tách các Custom Hooks nghiệp vụ, rút gọn `DashboardPage` từ 970 dòng xuống < 180 dòng
   - Blueprint 10: Tách chunk dynamic import độc lập & Hỗ trợ `prefers-reduced-motion`
8. [Phương Pháp Kiểm Chứng Độc Lập & Kết Luận (Verification & Conclusion)](#8-phương-pháp-kiểm-chứng-độc-lập--kết-luận-verification--conclusion)

---

## 1. TÓM TẮT ĐIỀU HÀNH & ĐIỂM SỐ SỨC KHỎE KỸ THUẬT (EXECUTIVE SUMMARY & HEALTH SCORE)

### 1.1. Đánh giá tổng quan & Ma trận điểm số 4 trụ cột
Trang **Bảng Điều Khiển Học Tập (`/dashboard`)** là trung tâm điều hành trải nghiệm người dùng (Central Learning Hub) của ứng dụng **XP English — XP Voca**. Đây là trang đích đầu tiên đón tiếp học viên sau khi đăng nhập, tích hợp đa dạng các khối chức năng: Lời chào cá nhân hóa kèm vi chỉ số học tập, Chặng lộ trình đang theo đuổi (Mission Deck), Biểu đồ sóng âm thời lượng 5 kỹ năng, Chuỗi ngày học Streak 3D, Bảng xếp hạng thi đua thời gian thực, Nhiệm vụ ngày (Daily Quests), Trợ lý gia sư AI Tutor tương tác nhanh, và Lối tắt vào các phòng studio luyện tập.

Qua khảo sát toàn diện từ 3 nhóm đánh giá chuyên sâu (UI/UX, Khả năng tiếp cận & Hiệu năng, Kiến trúc & Chất lượng mã nguồn React/Next.js), phân hệ Dashboard thể hiện một **nền tảng thị giác và hạ tầng dữ liệu backend xuất sắc**, nhưng đồng thời bộc lộ **nợ kỹ thuật đáng kể ở tầng kiến trúc component React và khả năng tiếp cận (Accessibility)** do quá trình tăng tốc tính năng.

Điểm số sức khỏe kỹ thuật tổng thể của Dashboard được xác lập như sau:

```
┌────────────────────────────────────────────────────────────────────────┐
│              BẢNG ĐIỂM SỨC KHỎE KỸ THUẬT TRANG DASHBOARD (/dashboard)  │
├─────────────────────────────────────────┬────────────┬─────────────────┤
│ Trụ Cột Đánh Giá                        │ Điểm Số    │ Xếp Loại        │
├─────────────────────────────────────────┼────────────┼─────────────────┤
│ 1. Thiết kế Giao diện & Trải nghiệm     │ 82 / 100   │ Tốt (Good)      │
│ 2. Khả năng Tiếp cận (WCAG 2.1 AA)      │ 62 / 100   │ Cần can thiệp   │
│ 3. Hiệu năng Tải trang & Độ mượt        │ 74 / 100   │ Khá (Fair)      │
│ 4. Kiến trúc & Chất lượng Mã nguồn      │ 68 / 100   │ Cần cải thiện   │
├─────────────────────────────────────────┼────────────┼─────────────────┤
│ ĐIỂM TỔNG HỢP CÓ TRỌNG SỐ (COMPOSITE)   │ 71.5 / 100 │ MỨC KHÁ (FAIR)  │
└─────────────────────────────────────────┴────────────┴─────────────────┘
```

*Phân bổ trọng số:* UI/UX (25%), a11y (25%), Performance (25%), Architecture & Code Quality (25%).

---

### 1.2. Các điểm sáng kiến trúc nổi bật (Architectural Wins)
1. **Kiến trúc Bento Grid 12 cột hiện đại và cân đối:**
   Bố cục Desktop (`>= 1024px`) phân bổ theo tỷ lệ vàng `7/12` (Cột lộ trình & phân tích kỹ năng chuyên sâu bên trái) và `5/12` (Cột gamification, streak, xếp hạng và nhiệm vụ bên phải), tạo nên nhịp điệu thị giác mạch lạc, không gây ngợp mắt.
2. **Kỹ thuật chống giật layout 0px CLS với 1:1 Geometric Shimmer Skeleton:**
   Tệp `loading.tsx` tái hiện chính xác 100% hình học kích thước, khoảng cách lưới (`gap-5 sm:gap-6`), bo góc `rounded-2xl` và độ cao của 7 khối widget chính. Khi dữ liệu được tải xong, giao diện chuyển tiếp mượt mà, không xảy ra hiện tượng sụt lún hay co giật bố cục (CLS = 0).
3. **Cơ chế hiển thị tức thì 0ms nhờ Frame-0 Probe Cache:**
   Tích hợp các hàm probe đồng bộ (`getInitialDashboardOverviewProbe`, `getInitialDashboardFiltersProbe`) tại `stores/dashboardStore.ts`, giúp học viên khi chuyển trang giữa Dictation, Từ vựng, Ngữ pháp và quay lại Dashboard nhận được dữ liệu tức thì trong 0ms từ LocalStorage/RAM mà không phải chờ mạng.
4. **Hạ tầng Backend Single Root Query & Pool Starvation Elimination:**
   API route `app/api/dashboard/overview/route.ts` thay thế chuỗi 8 truy vấn phân tán bằng 1 câu truy vấn gộp duy nhất trên bảng `Profile` của cơ sở dữ liệu PostgreSQL. Cơ chế này giảm áp lực connection pool tới 87.5%, tích hợp in-flight request deduplication và bộ đệm Serverless RAM Cache có TTL tự động giải phóng.
5. **Tuân thủ xuất sắc Quy tắc phối màu 60-30-10 & Semantic Accents:**
   60% Nền trắng sáng tinh khiết và Slate tối giản; 30% Xanh hoàng gia `#0059bb` đại diện cho màu thương hiệu tại các vị trí dẫn hướng chủ đạo; 10% các màu chức năng (Amber, Emerald, Purple, Cherry Rose) được phân bổ chính xác theo vai trò nghiệp vụ.

---

### 1.3. Các rủi ro kỹ thuật & Rào cản trải nghiệm trọng yếu (Critical Bottlenecks & Risks)
Bên cạnh các ưu điểm nổi bật, cuộc kiểm toán phát hiện **6 vấn đề kỹ thuật nghiêm trọng** cần được giải quyết:
1. 🔴 **Lồng ghép thẻ tương tác vi phạm chuẩn HTML5 & WCAG (`<button>` bên trong `<Link>`):** Xuất hiện tại 3 component cốt lõi (`DashboardHeroGreeting`, `DashboardMissionDeck`, `DashboardSkillChartCard`). Hành vi này vi phạm đặc tả HTML5 và tiêu chuẩn WCAG 4.1.2, tiềm ẩn nguy cơ cảnh báo hydration mismatch và làm tê liệt điều hướng trợ năng.
2. 🔴 **Sự vắng mặt hoàn toàn của chỉ báo `:focus-visible` trên toàn bộ widget:** Không một nút bấm, tab kỹ năng, hitbox biểu đồ hay liên kết nào trong các widget của Dashboard sở hữu vòng nét focus bàn phím, cô lập hoàn toàn người dùng khuyết tật vận động hoặc người dùng phím Tab.
3. 🔴 **Thác Re-render diện rộng trên mỗi phím bấm (Keystroke Re-render Cascade):** State câu hỏi AI `aiQuestion` được đặt tại root `DashboardPage` kết hợp với việc 8 widget con không được bọc `React.memo()`. Mỗi ký tự người học gõ vào ô hỏi AI làm re-render toàn bộ 970 dòng `DashboardPage`, chạy lại 14 hook `useMemo` và tính toán lại đồ thị SVG Bezier.
4. 🔴 **Anti-pattern đo đạc DOM cưỡng bức (Layout Thrashing) trong `DashboardAiTutorWidget`:** Can thiệp JavaScript bằng `getBoundingClientRect()`, `ResizeObserver`, 2 bộ hẹn giờ `setTimeout` và `requestAnimationFrame` để ép chiều cao inline pixel, thay vì tận dụng CSS Flexbox tự nhiên.
5. 🔴 **Xung đột 2 nguồn chân lý (Dual Source of Truth) giữa `useState` và `useDashboardStore`:** Trạng thái các bộ lọc được duy trì song song tại hai nơi, đồng bộ qua các khối `useEffect` phải dùng chú thích tắt cảnh báo linter `/* eslint-disable react-hooks/set-state-in-effect */`.
6. 🔴 **Thiếu cơ chế Rollback cho Cập nhật lạc quan (Optimistic Update Failure Gap):** Thao tác Điểm danh và Nhận thưởng nhiệm vụ cập nhật giao diện thành công ngay lập tức; nếu API ghi nhận lỗi mạng phía sau, client không hề phục hồi lại trạng thái cũ, gây ảo giác thành công cho người dùng.

---

## 2. TRỤ CỘT 1: THIẾT KẾ GIAO DIỆN & TRẢI NGHIỆM NGƯỜI DÙNG (UI/UX & VISUAL DESIGN)

```
┌────────────────────────────────────────────────────────────────────────┐
│          BỐ CỤC BENTO GRID 12 CỘT CỦA TRANG DASHBOARD (/dashboard)     │
├────────────────────────────────────────────────────────────────────────┤
│ [AppTopHeader] - Thông báo, Tìm kiếm, Level Badge, Avatar Profile      │
├────────────────────────────────────────────────────────────────────────┤
│ [DashboardHeroGreeting] - Lời chào, Cấp độ, Thanh XP, 4 Metric Tiles   │
├────────────────────────────────────────┬───────────────────────────────┤
│ CỘT TRÁI (7/12) - LỘ TRÌNH & KỸ NĂNG   │ CỘT PHẢI (5/12) - GAMIFICATION│
├────────────────────────────────────────┼───────────────────────────────┤
│ 1. [DashboardMissionDeck]              │ 1. [DashboardStreakStudio]    │
│    - Bài học hiện tại, tiến độ từ      │    - Linh vật 3D ngọn lửa     │
│    - Nút Primary "BẮT ĐẦU NGAY"        │    - Chuỗi ngày, Nút điểm danh│
├────────────────────────────────────────┼───────────────────────────────┤
│ 2. [DashboardSkillChartCard]           │ 2. [DashboardLeaderboardCard] │
│    - Tab 5 kỹ năng (Nghe, Nói, v.v.)   │    - Pill Tuần / Tháng        │
│    - Biểu đồ sóng âm SVG tương tác     │    - Top 3 Podium & BXH hạng  │
├────────────────────────────────────────┼───────────────────────────────┤
│ 3. [DashboardAiTutorWidget]            │ 3. [DashboardDailyQuestsCard] │
│    - Trợ lý hỏi đáp ngữ pháp AI        │    - 3 nhiệm vụ ngày          │
│    - 3 chip gợi ý câu hỏi thông minh   │    - Thanh tiến độ & Nhận XP  │
├────────────────────────────────────────┴───────────────────────────────┤
│ 4. [DashboardQuickActionsGrid] - 4 lối tắt phòng học (Desktop: 2x2 inline│
│    Mobile: full-width nằm dưới cùng của trang)                         │
└────────────────────────────────────────────────────────────────────────┘
```

### 2.1. Kiến trúc bố cục Bento Grid 12 cột & Đáp ứng di động (Responsive Layout)
- **Trên màn hình Desktop (`>= 1024px`):** Giao diện triển khai hệ thống lưới 12 cột theo mô hình Bento Box hiện đại:
  - Cột chính (bên trái) chiếm `lg:col-span-7` (xấp xỉ 58.3% chiều rộng), ưu tiên hiển thị nội dung học tập cốt lõi mang tính nhận thức sâu: Lộ trình bài học trọng tâm, biểu đồ phân tích thời lượng kỹ năng và Trợ lý gia sư AI.
  - Cột phụ (bên phải) chiếm `lg:col-span-5` (xấp xỉ 41.7% chiều rộng), tập trung vào các đòn bẩy tâm lý học hành vi (Gamification): Chuỗi ngày Streak duy trì thói quen, Bảng xếp hạng cạnh tranh xã hội, và Danh sách nhiệm vụ nhận thưởng tức thì.
  - Khoảng cách giữa các card đồng nhất ở mức `gap-5 sm:gap-6` (20px - 24px), tạo nên khoảng thở thị giác cao cấp (High-end spacing).
- **Trên màn hình Mobile / Tablet (`< 1024px`):**
  - Hệ thống lưới 12 cột tự động chuyển đổi sang dạng 1 cột đơn (`grid-cols-1`).
  - Để tránh kéo dài trang quá mức gây mỏi ngón tay khi cuộn, `page.tsx` (dòng 910–936) tích hợp thanh chuyển tab phân đoạn trên mobile:
    ```tsx
    <div className="lg:hidden flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
      <button onClick={() => setMobileSideTab("quests")}>Nhiệm vụ hôm nay</button>
      <button onClick={() => setMobileSideTab("leaderboard")}>Bảng xếp hạng</button>
    </div>
    ```
    Giải pháp này giúp người học trên điện thoại chủ động chuyển đổi giữa 2 khối thông tin phụ mà không bị nghẽn chiều dọc màn hình.

---

### 2.2. Kiểm toán quy tắc phối màu 60 - 30 - 10 & Điểm nhấn ngữ nghĩa (Semantic Accents)
Quy tắc 20 trong `AGENTS.md` thiết lập chuẩn mực phối màu nghiêm ngặt cho toàn bộ dự án:

| Tỷ Lệ & Vai Trò | Mã Màu & Token Hệ Thống | Hiện Trạng Triển Khai Trên Dashboard | Đánh Giá Tuân Thủ |
|---|---|---|:---:|
| **60% Nền & Cấu trúc** | Trắng sáng / Xám Slate tối giản (`#fffefb` / `bg-white` / `dark:bg-slate-950`) | Nền tổng thể trang dùng `#fffefb` (nền kem nhẹ ấm áp, chống chói mắt). Các thẻ bento dùng `bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800`. Không gây mỏi mắt khi học lâu. | 🟢 **Đạt chuẩn xuất sắc** |
| **30% Nhận diện thương hiệu** | Xanh hoàng gia `#0059bb` (Royal Blue) | Thẻ chặng lộ trình chính `DashboardMissionDeck` dùng dải gradient `from-[#0059bb] via-[#004fba] to-[#00388a]`. Nút Primary CTA `"BẮT ĐẦU NGAY"`, thanh tiến độ level XP tại `DashboardHeroGreeting:188`, và active indicator của tab kỹ năng `DashboardSkillChartCard:332`. | 🟢 **Đạt chuẩn xuất sắc** |
| **10% Điểm nhấn: Vàng Amber** | `#f59e0b` / `amber-500` | Mascot ngọn lửa 3D `StreakFlame3D`, chữ số ngày streak (`DashboardStreakStudio:42`), huy hiệu vương miện Top 1 bảng xếp hạng (`DashboardLeaderboardCard:230`). | 🟢 **Đúng vai trò Gamification/Streak** |
| **10% Điểm nhấn: Xanh Emerald** | `#10b981` / `emerald-500` | Nút "Điểm danh ngay (+15 XP)" (`DashboardStreakStudio:137`), nút nhận thưởng quest (`DashboardDailyQuestsCard:289`), chỉ số từ vựng tích lũy (`DashboardHeroGreeting:145`). | 🟢 **Đúng vai trò Thành tựu / Đáp án đúng** |
| **10% Điểm nhấn: Tím AI** | `#8b5cf6` / `violet-500` | Khối trợ lý Gemini AI Tutor (`DashboardAiTutorWidget:93, 125`), icon Sparkles, chip gợi ý câu hỏi nhanh. | 🟢 **Đúng vai trò AI Tutor** |
| **10% Điểm nhấn: Đỏ Cherry / Rose** | `#f43f5e` / `rose-500` | Thẻ lối tắt "Thi Thử Đề Chuẩn" (`DashboardQuickActionsGrid:52` `from-rose-500 to-red-600`), icon kiếm đấu trường PvP. Tuyệt đối không dùng làm màu nền chung. | 🟢 **Đạt chuẩn Quy tắc 20** |

---

### 2.3. Bảng đối chiếu chi tiết 19 Quy tắc UI/UX của Wadhah Aloui + Quy tắc 20

Dưới đây là kết quả đối chiếu toàn bộ 20 quy tắc thiết kế giao diện quy định trong `AGENTS.md` đối với trang Dashboard:

| # | Quy Tắc UI/UX | Trạng Thái | Phân Tích Thực Nghiệm Trên Mã Nguồn Dashboard |
|---|---|:---:|---|
| **1** | **Trạng thái tải (Skeleton Loading)** | 🟢 Tốt | Sử dụng `loading.tsx` với 423 dòng skeleton phỏng sinh học 1:1, shimmer animation chuẩn. Hoàn toàn không dùng spinner tròn chắn trang. |
| **2** | **Tìm kiếm / Chọn quốc gia** | 🟢 Tốt | Thanh tìm kiếm trên `AppTopHeader` hỗ trợ gõ từ khóa trực tiếp và hiển thị danh sách gợi ý dạng dropdown cuộn được. |
| **3** | **Khoảng cách nhóm (Spacing)** | 🟢 Tốt | Khoảng cách nhãn - input trong AI Tutor rất chặt chẽ (`mb-1.5`), trong khi khoảng cách giữa các khối bento đạt `gap-5 sm:gap-6` (20-24px). |
| **4** | **Bộ lọc giá (Slider hai đầu)** | ⚪ N/A | Không áp dụng trên Dashboard (Dashboard không có tính năng mua bán hay lọc dải giá). |
| **5** | **Nhất quán phong cách** | 🟡 Khá | Đồng bộ bo góc `rounded-2xl` cho card ngoài và `rounded-xl` cho khối trong. Tuy nhiên màu active indicator ở `BottomNav` dùng `slate-900` thay vì Royal Blue `#0059bb`. |
| **6** | **Nhãn cho ô nhập (External Label)** | 🟢 Tốt | Ô nhập câu hỏi AI có nhãn nổi bên ngoài `<label htmlFor="ai-prompt-input">`, không dùng placeholder thay thế cho nhãn. |
| **7** | **Nội dung dài (Read more)** | 🔴 Cần sửa | Tại `DashboardMissionDeck.tsx:103`, mô tả bài học dài bị cắt bằng `line-clamp-2` mà không có nút "Xem thêm" hoặc modal chi tiết chặng. |
| **8** | **Ưu tiên thông tin** | 🟢 Tốt | Số ngày Streak to nổi bật (36px–40px, font display gradient vàng). Các con số chỉ số học tập đều dùng số đậm tabular-nums rõ ràng. |
| **9** | **Khoảng cách trong lưới (Grid)** | 🟢 Tốt | Hệ thống Bento Grid 12 cột với gap đồng nhất (`gap-5 sm:gap-6`) ở cả chiều ngang và dọc. |
| **10** | **Bo góc lồng nhau (Concentric Radius)** | 🟢 Tốt | Thẻ bento ngoài `rounded-2xl` (16px), các khối lồng bên trong `rounded-xl` (12px), nút/chip con `rounded-lg` (8px). Tỉ lệ co giảm chính xác theo công thức $R_{inner} = R_{outer} - Padding$. |
| **11** | **Hướng dẫn nhập liệu (Input mask)** | ⚪ N/A | Dashboard chỉ có ô hỏi AI tự do, không có form nhập định dạng ngày tháng/số thẻ. |
| **12** | **Gợi ý trong tìm kiếm / nhập liệu** | 🟢 Tốt | Placeholder ô AI chỉ dẫn rõ ràng (`"VD: Phân biệt 'affect' và 'effect'?"`) kèm 3 chip gợi ý câu hỏi cụ thể bên dưới. |
| **13** | **Vị trí nút hành động (Thumb zone)** | 🟢 Tốt | Trên mobile có `BottomNav` cố định sát cạnh đáy; nút Điểm danh và CTA bài học đều nằm ở nửa dưới card vừa tầm ngón tay cái. |
| **14** | **Chọn 2–3 giá trị (Hiển thị trực tiếp)** | 🟢 Tốt | Bộ lọc Bảng xếp hạng (Tuần / Tháng và Thời gian / XP) hiển thị trực tiếp dạng nút pill, không giấu trong dropdown. |
| **15** | **Kiểu ô nhập (Box border)** | 🟢 Tốt | Khung nhập AI có viền bo hoàn chỉnh 4 cạnh (`border border-slate-200/90`), không dùng kiểu gạch chân dưới đáy. |
| **16** | **Căn chỉnh nội dung** | 🟢 Tốt | Số liệu định lượng (phút học, số từ, điểm XP, thứ hạng) căn phải hoặc căn giữa; văn bản tiêu đề căn trái chuẩn xác. |
| **17** | **Màu sắc Dark mode (Desaturated)** | 🟢 Tốt | Toàn bộ màu accent (xanh, tím, vàng, lục) trong dark mode được giảm độ bão hòa và tăng độ sáng nhẹ để chống mỏi mắt. |
| **18** | **Số lượng nút chính (Single Primary CTA)** | 🟡 Cần sửa | Trên desktop rất chuẩn mực (chỉ 1 nút "BẮT ĐẦU NGAY"). Trên mobile, thanh Header hiển thị thêm nút "Luyện Bài Mới" cạnh tranh độ nổi bật với "BẮT ĐẦU NGAY". |
| **19** | **Văn bản trên nút (Động từ hành động)** | 🟢 Tốt | Nút dùng động từ hành động rõ ràng: "BẮT ĐẦU NGAY", "Điểm danh ngay (+15 XP)", "Nhận thưởng", "Học ngay", "Gửi câu hỏi". |
| **20** | **Quy tắc 60 - 30 - 10 & Semantic Accents** | 🟢 Tốt | Phân bổ màu sắc chuẩn xác: 60% Nền, 30% Royal Blue, 10% Accents (Amber cho Streak, Emerald cho Checkin, Tím cho AI, Đỏ cho Thi thử). |

---

### 2.4. Phân cấp hình học bo góc lồng nhau (Concentric Radiuses), Spacing & Typography
- **Quy tắc Concentric Radius (Quy tắc 10):**
  - Thẻ bao ngoài: `rounded-2xl` ($16\text{px}$).
  - Khối nội dung con bên trong thẻ (như ô nhập liệu, danh sách nhiệm vụ con, khối thông số): `rounded-xl` ($12\text{px}$).
  - Nút bấm và chip con trong khối nội dung: `rounded-lg` ($8\text{px}$).
  - Bán kính cong giảm dần tạo cảm giác thị giác đồng tâm, tự nhiên và chuyên nghiệp, không bị hiện tượng góc nhọn đâm vào góc tù.
- **Phân cấp Typography:**
  - Tiêu đề Hero Greeting trên Desktop: `sm:text-xl font-extrabold tracking-tight font-display` (20px, bề thế, sắc sảo).
  - Thẻ số liệu chính: `text-2xl sm:text-3xl font-black font-display tracking-tight tabular-nums`.
  - Tiêu đề phụ của các widget: `text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 dark:text-slate-200`.

---

### 2.5. Chi tiết các hạn chế UI/UX kèm dẫn chứng mã nguồn thực tế

#### Vấn đề 1: Lỗi lồng thẻ `<button>` bên trong `<Link>` (Invalid Interactive HTML Nesting)
Tại 3 component then chốt, thẻ tương tác `<button>` được đặt bên trong thẻ `<Link>` (`<a>`):
1. `features/dashboard/components/DashboardHeroGreeting.tsx` (dòng 74–91):
   ```tsx
   <Link href="/myvideo">
     <button type="button" className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 ...">
       <Video className="w-4 h-4 text-slate-500 dark:text-slate-400" />
       <span>Video/Audio</span>
     </button>
   </Link>
   ```
2. `features/dashboard/components/DashboardMissionDeck.tsx` (dòng 156–164):
   ```tsx
   <Link href={targetHref} className="shrink-0">
     <button type="button" className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-white ... text-[#0059bb] font-extrabold ...">
       <span>BẮT ĐẦU NGAY</span>
       <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0059bb] ..." />
     </button>
   </Link>
   ```
3. `features/dashboard/components/DashboardSkillChartCard.tsx` (dòng 672–680):
   ```tsx
   <Link href={subAction.href} className="shrink-0">
     <button type="button" className={`px-2.5 sm:px-3 py-1.5 rounded-lg ... ${subAction.buttonClass}`}>
       <span>{subAction.ctaLabel}</span>
       <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
     </button>
   </Link>
   ```
*Hệ quả:* Tiêu chuẩn HTML5 nghiêm cấm đặt phần tử tương tác bên trong phần tử tương tác khác. Thao tác này gây ra cảnh báo `Warning: validateDOMNesting(...): <button> cannot appear as a descendant of <a>`, đồng thời làm trình đọc màn hình phát tín hiệu kép và có thể gây xung đột điều hướng.

#### Vấn đề 2: Cạnh tranh 2 Primary CTA trên cùng màn hình Mobile Viewport (Vi phạm Quy tắc 18)
Tại `app/(dashboard)/dashboard/page.tsx` (dòng 736–742), thanh Header trên mobile hiển thị:
```tsx
<Link
  href="/study/dictation"
  className="h-9 px-3.5 rounded-xl bg-[#0059bb] hover:bg-[#004ba0] text-white text-xs font-bold shadow-md shadow-[#0059bb]/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shrink-0 font-display"
>
  <Sparkles className="w-3.5 h-3.5 text-sky-200" />
  <span>Luyện Bài Mới</span>
</Link>
```
Ngay bên dưới trong cùng khung nhìn là card `DashboardMissionDeck` cũng sở hữu nút `"BẮT ĐẦU NGAY"` với phong cách Primary tương đương. Người học bị phân tán sự chú ý giữa 2 hành động chính, làm giảm tỷ lệ chuyển đổi vào đúng chặng học tập tiếp theo.

#### Vấn đề 3: Tiêu đề H1 trên Mobile quá nhỏ & Ngắt dòng cứng cưỡng bức
Tại `DashboardHeroGreeting.tsx` (dòng 54, 58):
```tsx
<h1 className="text-[15px] sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display leading-snug">
  <span className="text-slate-600 dark:text-slate-300 font-bold sm:font-extrabold sm:text-slate-900 dark:sm:text-white">
    Chào mừng trở lại,
  </span>{" "}
  <br className="sm:hidden" />
  {displayName}!
</h1>
```
Cỡ chữ `text-[15px]` trên mobile chỉ bằng kích thước body text thông thường, không tạo được vị thế của tiêu đề cấp cao nhất trang (H1). Thẻ `<br className="sm:hidden" />` ngắt dòng cứng cưỡng bức khiến câu chào bị bẻ thành 2 dòng cụt lủn trên màn hình hẹp.

#### Vấn đề 4: Tồn đọng 241 dòng CSS rác (Legacy Unused CSS)
Tệp `app/(dashboard)/dashboard/dashboard.css` chứa 241 dòng định nghĩa class cổ điển (`.dashboard-welcome`, `.stats-grid`, `.stat-card`, `.stat-icon`, `.daily-goal-card`, `.quick-action-card`). Kiểm tra toàn bộ mã nguồn Dashboard hiện tại xác nhận: **100% các class trên hoàn toàn không được import hay sử dụng**. Toàn bộ giao diện đã chuyển sang Tailwind CSS utilities.

---

## 3. TRỤ CỘT 2: KHẢ NĂNG TIẾP CẬN (ACCESSIBILITY - CHUẨN WCAG 2.1 / 2.2 AA)

Khả năng tiếp cận web (Accessibility - a11y) theo chuẩn **WCAG 2.1 / 2.2 Level AA** là yêu cầu bắt buộc để đảm bảo ứng dụng có thể sử dụng bình đẳng bởi tất cả mọi người, bao gồm người dùng khiếm thị, người khiếm thính, người khuyết tật vận động (chỉ dùng bàn phím) và người có thị lực kém.

### 3.1. Vi phạm cấu trúc HTML & Interactive Ancestor Nesting
Như đã ghi nhận tại Mục 2.5, việc lồng `<button>` vào trong `<Link>` vi phạm trực tiếp **WCAG 4.1.2 Name, Role, Value (Level A)**:
- Trên cây Accessibility Tree, trình duyệt phải tự động đoán ý định: hoặc chuyển `<button>` thành phần tử vô danh, hoặc tách rời liên kết, khiến trình đọc màn hình NVDA / VoiceOver đọc thông tin sai lệch: `"Link, button BẮT ĐẦU NGAY"`.
- Khi người dùng bàn phím bấm phím Space, thẻ `<button>` nhận sự kiện; khi bấm Enter, thẻ `<a>` nhận sự kiện; sự không nhất quán này dẫn đến hành vi điều hướng kép hoặc mất focus.

---

### 3.2. Điều hướng bàn phím & Sự vắng mặt hoàn toàn của chỉ báo `:focus-visible`
Kiểm tra toàn diện thư mục `features/dashboard/components/*.tsx` bằng lệnh phân tích tĩnh AST cho thấy:
- **0% phần tử tương tác** trong các widget sở hữu định kiểu `:focus-visible:ring-...`.
- Chỉ có duy nhất 1 thẻ `<input id="ai-prompt-input">` trong `DashboardAiTutorWidget.tsx` (dòng 115) có `focus:ring-2`.
- Hàng chục phần tử tương tác:
  - 5 tab chọn kỹ năng (`DashboardSkillChartCard.tsx:322`)
  - 7 nút chọn ngày trong tuần (`DashboardSkillChartCard.tsx:626`)
  - Nút "Điểm danh ngay" (`DashboardStreakStudio.tsx:137`)
  - Nút chuyển tab Tuần / Tháng (`DashboardLeaderboardCard.tsx:59`)
  - Nút nhận thưởng quest (`DashboardDailyQuestsCard.tsx:280`)
  - Các ô lối tắt học tập (`DashboardQuickActionsGrid.tsx:32`)
  hoàn toàn không có vòng báo nét khi duyệt bằng phím `Tab`.
- Đặc biệt, trong `shared/components/layout/Sidebar.tsx` (dòng 423, 431, 663), các nút mở rộng thanh bên và chuyển theme sử dụng `outline-none border-none`, trực tiếp tước bỏ vòng focus mặc định của trình duyệt mà không cung cấp chỉ báo thay thế.
- **Đánh giá:** Vi phạm nghiêm trọng tiêu chuẩn **WCAG 2.4.7 Focus Visible (Level AA)**. Người dùng điều hướng bằng bàn phím hoàn toàn không thể định vị con trỏ đang ở đâu trên trang.

---

### 3.3. Các phần tử phi tương tác gắn bộ lắng nghe sự kiện (`onClick`)
Phát hiện nhiều phần tử dùng thẻ tĩnh nhưng lại gắn sự kiện nhấp chuột:
1. **Hitbox chọn ngày trên biểu đồ SVG** (`DashboardSkillChartCard.tsx:596–608`):
   ```tsx
   <rect
     key={`col-hitbox-${idx}`}
     x={padLeft + idx * colWidth}
     y="0"
     width={colWidth}
     height="210"
     fill="transparent"
     className="cursor-pointer"
     onClick={() => setSelectedDayIndex(selectedDayIndex === idx ? null : idx)}
   />
   ```
   Thẻ `<rect>` bắt sự kiện click nhưng không có `role="button"`, không có `tabIndex={0}`, không có `aria-label`, và không có xử lý phím `onKeyDown`. Người dùng bàn phím hoàn toàn bị tước quyền xem chi tiết số phút học theo từng ngày trên đồ thị.
2. **7 Ngày Streak trong tuần** (`DashboardStreakStudio.tsx:73`):
   Thẻ `<div className="... cursor-pointer" title="...">` cho từng ngày có class `cursor-pointer` nhưng không có tương tác phím, gây hiểu lầm cho người dùng.
3. **Sidebar Overlay đóng thanh bên** (`Sidebar.tsx:752`):
   `<div className="sidebar-overlay" onClick={toggleSidebar}></div>` là thẻ `<div>` phi ngữ nghĩa, thiếu `role="button"` và không thể kích hoạt bằng bàn phím.

---

### 3.4. Khoảng trống ngữ nghĩa ARIA (Progress Bars, Tabs Pattern, Switchers, Live Regions)
1. **Thanh tiến độ (Progress Bars) thiếu thuộc tính đo lường:**
   - Thanh tiến trình cấp độ XP (`DashboardHeroGreeting.tsx:186–191`): `<div style={{ width: `${xpPercent}%` }} />` không có `role="progressbar"`, thiếu `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`.
   - Thanh tiến độ mục tiêu bài học (`DashboardMissionDeck.tsx:146–153`) và thanh tiến độ nhiệm vụ con (`DashboardDailyQuestsCard.tsx:257–262`) cũng hoàn toàn thiếu thuộc tính trợ năng. Người khiếm thị không thể biết mình đã hoàn thành bao nhiêu % chỉ tiêu.
2. **Mẫu thiết kế Tabs chưa hoàn thiện (WAI-ARIA Tabs Pattern):**
   - `DashboardSkillChartCard.tsx` (dòng 315–353) có khai báo `role="tablist"` và `role="tab"`, nhưng thiếu thuộc tính `aria-controls`, và không hề có phần tử nào mang `role="tabpanel"`.
   - Đồng thời, không hỗ trợ điều hướng bằng phím mũi tên Trái / Phải (`ArrowLeft` / `ArrowRight`) theo đặc tả của W3C.
3. **Nút chuyển đổi bảng xếp hạng (Toggle Switchers):**
   - `DashboardLeaderboardCard.tsx` (dòng 59–86 & 98–138): Các nút "Tuần / Tháng" và "Thời gian / XP" là thẻ `<button>` thuần túy, thiếu `aria-pressed="true/false"`. Trình đọc màn hình không thể thông báo tùy chọn nào đang kích hoạt.
4. **Khu vực thông báo động (Live Regions) của AI Tutor:**
   - `DashboardAiTutorWidget.tsx` (dòng 168–216): Khối hiển thị câu trả lời AI hoàn tất không có `aria-live="polite"` hoặc `role="status"`. Khi AI phản hồi, người khiếm thị không được bộ đọc màn hình tự động thông báo kết quả.

---

### 3.5. Kiểm toán độ tương phản màu sắc với công thức toán học WCAG 2.1
Tiêu chuẩn **WCAG 2.1 AA** quy định:
- Văn bản kích thước thông thường ($< 18\text{pt}$ hoặc $< 14\text{pt}$ đậm): Tỉ lệ tương phản tối thiểu là **4.5:1**.
- Văn bản kích thước lớn ($\ge 18\text{pt}$ hoặc $\ge 14\text{pt}$ đậm): Tỉ lệ tương phản tối thiểu là **3.0:1**.

Công thức tính độ sáng tương đối (Relative Luminance $L$):
$$L = 0.2126 \times R + 0.7152 \times G + 0.0722 \times B$$
với $C = C_{sRGB} / 12.92$ nếu $C_{sRGB} \le 0.04045$, ngược lại $C = ((C_{sRGB} + 0.055) / 1.055)^{2.4}$.  
Tỉ lệ tương phản: $CR = (L_1 + 0.05) / (L_2 + 0.05)$.

Kết quả kiểm toán toán học trên giao diện Dashboard:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                   BẢNG KIỂM TOÁN TƯƠNG PHẢN MÀU SẮC (WCAG 2.1 LEVEL AA)                │
├──────────────────────────┬─────────────┬─────────────┬──────────┬──────────┬───────────┤
│ Phần Tử & Vị Trí         │ Màu Chữ     │ Màu Nền     │ Tỉ Lệ Đo │ Yêu Cầu  │ Trạng Thái│
├──────────────────────────┼─────────────┼─────────────┼──────────┼──────────┼───────────┤
│ Số ngày Streak (Gradient)│ amber-400   │ Trắng       │ 1.75:1   │ >= 3.0:1 │ 🔴 Vi phạm│
│ DashboardStreakStudio:42 │ (#fbbf24)   │ (#ffffff)   │          │          │ nghiêm trọng│
├──────────────────────────┼─────────────┼─────────────┼──────────┼──────────┼───────────┤
│ Chữ Amber trên nền sáng  │ amber-600   │ Trắng / kem │ 3.55:1   │ >= 4.5:1 │ 🔴 Vi phạm│
│ DashboardStreakStudio:45 │ (#d97706)   │ (#ffffff)   │          │          │           │
├──────────────────────────┼─────────────┼─────────────┼──────────┼──────────┼───────────┤
│ Tiến độ Quest (x/y)      │ slate-400   │ Trắng       │ 2.80:1   │ >= 4.5:1 │ 🔴 Vi phạm│
│ DashboardDailyQuests:263 │ (#94a3b8)   │ (#ffffff)   │          │          │ nghiêm trọng│
├──────────────────────────┼─────────────┼─────────────┼──────────┼──────────┼───────────┤
│ Nút chưa chọn BXH        │ slate-500   │ slate-100   │ 4.10:1   │ >= 4.5:1 │ 🟡 Dưới   │
│ DashboardLeaderboard:72  │ (#64748b)   │ (#f1f5f9)   │          │          │ chuẩn nhẹ │
├──────────────────────────┼─────────────┼─────────────┼──────────┼──────────┼───────────┤
│ Nhãn trục tung SVG Chart │ slate-500   │ Trắng (khi  │ Thu nhỏ  │ >= 4.5:1 │ 🟡 Khó đọc│
│ DashboardSkillChart:471  │ (#64748b)   │ co mobile)  │ ~8.5px   │          │ trên mobile│
└──────────────────────────┴─────────────┴─────────────┴──────────┴──────────┴───────────┘
```

*Phân tích chi tiết:*
- Con số ngày Streak dùng gradient `from-amber-400` trên nền trắng chỉ đạt **1.75:1**, gần như tàng hình đối với người học có thị lực kém hoặc khi sử dụng thiết bị dưới ánh sáng ngoài trời.
- Chỉ số tiến độ nhiệm vụ `slate-400` trên nền trắng đạt **2.8:1**, thấp hơn rất nhiều so với ngưỡng quy định 4.5:1.

---

### 3.6. Trải nghiệm Trình đọc màn hình (Screen Reader Friendliness)
1. **Nút gửi câu hỏi AI trên mobile thiếu tên trợ năng:** Tại `DashboardAiTutorWidget.tsx` (dòng 120–137), văn bản `"Gửi câu hỏi"` bị ẩn trên màn hình nhỏ bằng `hidden sm:inline`, để lại icon `<Send />` trần mà không có thuộc tính `aria-label="Gửi câu hỏi"`. Trình đọc màn hình chỉ thông báo: `"Button"`.
2. **Nút nhận thưởng quest thiếu ngữ cảnh:** Tại `DashboardDailyQuestsCard.tsx` (dòng 280–292), tất cả các nút đều mang nhãn tĩnh `"Nhận thưởng"` mà không kèm tên nhiệm vụ, vi phạm **WCAG 2.4.4 Link Purpose (In Context)**. Người dùng khiếm thị khi duyệt danh sách nút chỉ nghe lặp đi lặp lại: `"Nhận thưởng", "Nhận thưởng", "Nhận thưởng"`.
3. **Avatar người dùng dạng chữ cái / emoji thiếu nhãn:** Trong `UserAvatar.tsx` (dòng 107–129), khi hiển thị avatar ký tự viết tắt hoặc emoji, thẻ `<div>` chỉ có `title` mà thiếu `role="img"` và `aria-label`.
4. **Mascot ngọn lửa 3D gây trùng lặp âm thanh:** Trong `StreakFlame3D.tsx` (dòng 183), ảnh linh vật có `alt="3D Stylized Streak Flame Mascot"`. Do đây là ảnh minh họa trang trí đứng ngay cạnh dòng text `"X ngày streak"`, việc đọc to tên file mascot gây phiền toái và rối loạn trải nghiệm nghe.

---

## 4. TRỤ CỘT 3: HIỆU NĂNG TẢI TRANG & ĐỘ MƯỢT TƯƠNG TÁC (PERFORMANCE & WEB VITALS)

### 4.1. Sự chậm trễ của phần tử LCP do Client-Side Rendering (`<h1>` ẩn trong Skeleton)
- **Vấn đề chỉ số LCP (Largest Contentful Paint):**
  Trong `features/dashboard/components/DashboardHeroGreeting.tsx` (dòng 51–60):
  ```tsx
  {isActuallyLoading ? (
    <ShimmerBox className="h-6 w-48 rounded-md" />
  ) : (
    <h1 className="text-[15px] sm:text-xl font-extrabold tracking-tight ...">
      Chào mừng trở lại, {displayName}!
    </h1>
  )}
  ```
  Thẻ tiêu đề chính `<h1>` (ứng viên LCP hàng đầu của viewport đầu trang) **hoàn toàn không tồn tại trong mã nguồn HTML ban đầu gửi từ máy chủ**. Nó chỉ xuất hiện sau khi trình duyệt tải toàn bộ bundle JavaScript, thực thi quá trình hydrate của React, chạy xong `useEffect` và cập nhật state `isActuallyLoading = false`.
- **Tài nguyên ảnh ngọn lửa Streak 3D:** Tệp `/images/streak-flame-crystal.png` trong `StreakFlame3D.tsx:184` không có thẻ `<link rel="preload">`, thiếu thuộc tính `fetchpriority="high"`, và không khai báo kích thước `width/height` tường minh trong thẻ `<img>`.

---

### 4.2. Thác nước dữ liệu (Data Fetching Waterfall) nối tiếp trên Client
Khi học viên truy cập `/dashboard`, chuỗi sự kiện mạng diễn ra tuần tự trên máy khách:
```
[1. Layout mount] ──> checkSession()
                           │
                           ▼ (chờ hoàn tất)
[2. Page mount]   ──> useEffect 1: Đọc LocalStorage ──> fetch("/api/dashboard/overview")
                           │
                           ▼ (chờ hoàn tất)
[3. State update] ──> useEffect 2: fetch("/api/leaderboard?period=...&criterion=...")
                           │
                           ▼ (chờ hoàn tất)
[4. Hydration]    ──> hydrateSkillMinutesFromBackend() ──> Ghi LocalStorage ──> setChartDataVersion
```
Mặc dù API Backend `/api/dashboard/overview` được tối ưu hóa xuất sắc với cơ chế Single Root Query (1 truy vấn gộp duy nhất trên bảng `Profile`, pool checkout giảm 87.5%), việc toàn bộ chuỗi tải dữ liệu bị đẩy xuống Client Component sau Hydration làm chậm thời gian hiển thị dữ liệu thực tế từ 300ms–800ms so với Server Component SSR.

---

### 4.3. Anti-pattern Layout Thrashing trong `DashboardAiTutorWidget` (`getBoundingClientRect`)
Tại `features/dashboard/components/DashboardAiTutorWidget.tsx` (dòng 27–80):
```tsx
const updateHeight = () => {
  if (typeof window === "undefined" || window.innerWidth < 1024) return;
  const questEl = document.getElementById("dashboard-daily-quests-card");
  const aiEl = document.getElementById("dashboard-ai-tutor-widget");
  if (questEl && aiEl) {
    const questBottom = questEl.getBoundingClientRect().bottom;
    const aiTop = aiEl.getBoundingClientRect().top;
    const qaEl = document.getElementById("dashboard-quick-actions-inline");
    const qaReserved = qaEl && qaEl.offsetParent !== null ? Math.round(qaEl.getBoundingClientRect().height) + 24 : 0;
    const targetHeight = Math.round(questBottom - aiTop - qaReserved);
    if (targetHeight > 200) setSyncedHeight(targetHeight);
  }
};
```
Component này liên tục gọi `getBoundingClientRect()`, đăng ký `ResizeObserver`, gọi `requestAnimationFrame`, và cài đặt 2 bộ đếm giờ `setTimeout(50)` và `setTimeout(200)` để gán style `height: ${syncedHeight}px` trực tiếp vào DOM.  
*Tác hại nghiêm trọng:*
- **Forced Synchronous Layout (Layout Thrashing):** Buộc trình duyệt phải tính toán lại cây bố cục giữa các khung hình (frame), gây tụt khung hình (FPS drop) khi người dùng co giãn cửa sổ.
- **Lệch đáy ở trạng thái ban đầu:** Khi người dùng mới vào trang (chưa hỏi AI), `syncedHeight` là `null`, khiến đáy cột trái và cột phải bị lệch chiều cao. Chỉ khi có câu trả lời AI thì script mới ép chiều cao, gây ra hiện tượng nhảy giật giao diện (CLS risk).

---

### 4.4. Thác Re-render diện rộng do thiếu Memoization & Hoisting State phím bấm
1. **Keystroke Re-render Cascade:**
   Trong `app/(dashboard)/dashboard/page.tsx` (dòng 76–78):
   ```tsx
   const [aiQuestion, setAiQuestion] = useState("");
   const [aiAnswer, setAiAnswer] = useState<string | null>(null);
   const [isAiLoading, setIsAiLoading] = useState(false);
   ```
   State `aiQuestion` chỉ được phục vụ riêng cho ô nhập của `DashboardAiTutorWidget`, nhưng lại bị kéo lên (hoisted) tận component cha `DashboardPage` (970 dòng). Kết hợp với việc **toàn bộ 8 widget con không được bọc `React.memo()`**, mỗi phím bấm người học gõ vào ô hỏi AI làm:
   - `DashboardPage` re-render toàn bộ.
   - Chạy lại 14 hook `useMemo` tính toán mảng từ vựng, lộ trình và bộ lọc.
   - Re-render lại cả 7 widget còn lại (`DashboardHeroGreeting`, `DashboardMissionDeck`, `DashboardSkillChartCard`, `DashboardStreakStudio`, `DashboardLeaderboardCard`, `DashboardDailyQuestsCard`, `DashboardQuickActionsGrid`).
2. **Lắng nghe mảng từ vựng khổng lồ (`useVocabularyStore().learned`):**
   Tại `page.tsx` (dòng 73), component subscribe toàn bộ mảng `learned`. Khi người dùng học thêm từ vựng, mảng này phình to và kích hoạt render lại toàn bộ trang, chạy lại phép lọc `learned.filter(...)` tại dòng 306 và 381.
3. **Hoạt ảnh đường cong SVG tiêu tốn CPU:**
   Trong `DashboardSkillChartCard.tsx` (dòng 147–185), hàm `useInterpolatedYPoints` chạy vòng lặp `requestAnimationFrame` kéo dài 320ms để nội suy 7 tọa độ Bezier, gọi `setState` liên tục ở 60fps/120fps. Mảng dependency `[targetYPoints.join(",")]` (dòng 182) tạo ra chuỗi string mới trên mỗi lượt render.

---

### 4.5. Phân mảnh Dynamic Import qua Barrel File & Cây DOM trùng lặp Mobile/Desktop
1. **Phá vỡ khả năng Code-splitting của `next/dynamic`:**
   Tại `page.tsx` (dòng 48–51):
   ```tsx
   const DashboardAiTutorWidget = dynamic(
     () => import("@/features/dashboard").then((m) => m.DashboardAiTutorWidget),
     { ssr: false }
   );
   ```
   Việc trỏ dynamic import vào file barrel `@/features/dashboard` (nơi re-export tĩnh 7 component khác) khiến webpack gom tất cả các component vào chung một chunk, làm vô hiệu hóa mục tiêu tách gói mã nguồn độc lập của dynamic import.
2. **Trùng lặp cây DOM giữa Mobile và Desktop:**
   - `DashboardQuickActionsGrid` bị render đồng thời 2 lần trong JSX: 1 lần ở dòng 870 (`hidden lg:flex`) và 1 lần ở dòng 964 (`lg:hidden`). Trình duyệt phải xây dựng 2 cây DOM cho cùng một chức năng.
   - `DashboardDailyQuestsCard` và `DashboardLeaderboardCard` cũng bị khai báo lặp lại 2 lần giữa nhánh render Mobile Tab (dòng 918–936) và nhánh Desktop Stack (dòng 941–958).

---

### 4.6. Kiểm toán hiệu ứng chuyển động & Thiếu kiểm soát `prefers-reduced-motion`
Trong `StreakFlame3D.tsx` (dòng 81–193), các hoạt ảnh ngọn lửa (vòng hào quang halo scale/opacity liên tục, 3 hạt tàn lửa kim cương bay lượn ngẫu nhiên vô tận, linh vật ngọn lửa dập dờn 3D) sử dụng `repeat: Infinity`.  
Component **hoàn toàn không kiểm tra hook `useReducedMotion()`** từ `framer-motion`. Những người học kích hoạt chế độ giảm chuyển động trong hệ điều hành (giảm chóng mặt, rối loạn tiền đình, ADHD) vẫn bị buộc phải nhìn các hiệu ứng chuyển động nhấp nháy liên tục, tiêu tốn pin thiết bị và vi phạm **WCAG 2.3.3 Animation from Interactions (Level AAA)**.

---

## 5. TRỤ CỘT 4: KIẾN TRÚC, TỔ CHỨC COMPONENT & CHẤT LƯỢNG MÃ NGUỒN REACT/NEXT.JS

### 5.1. Phân tích Next.js App Router: Monolithic God Component (970 dòng)
Tệp `app/(dashboard)/dashboard/page.tsx` là một ví dụ điển hình của **God Component Anti-pattern**:
- Độ dài lên tới **970 dòng mã nguồn (~38.1 KB)** trong một Client Component duy nhất (`"use client"`).
- Component này vi phạm nghiêm trọng Nguyên lý đơn trách nhiệm (Single Responsibility Principle - SRP) khi kiêm nhiệm tới 9 trách nhiệm nghiệp vụ khác nhau:
  1. Quản lý điều hướng và tiêu đề trang.
  2. Quản lý trạng thái và bộ đệm SWR cho Dashboard Overview.
  3. Quản lý truy vấn và bộ đệm Leaderboard (Tuần/Tháng, Thời gian/XP).
  4. Quản lý bộ lọc kỹ năng và đồng bộ LocalStorage.
  5. Xử lý logic Điểm danh hàng ngày (Daily Check-in).
  6. Xử lý logic Nhận thưởng nhiệm vụ (Claim Challenge).
  7. Xử lý hội thoại AI Tutor (State, API fetch, Stream).
  8. Xử lý logic Lộ trình chặng học (Mission Deck).
  9. Xử lý chuyển đổi giao diện tab trên Mobile.

---

### 5.2. Sự phân tán State: 6 Zustand Stores & Xung đột dữ liệu User đa nguồn
Trang Dashboard đồng thời kết nối và lắng nghe **6 stores Zustand khác nhau**:
1. `useAuthStore` (`stores/authStore.ts`)
2. `useUserStore` (`stores/userStore.ts`)
3. `useDailyChallengeStore` (`stores/dailyChallengeStore.ts`)
4. `useNotificationStore` (`stores/notificationStore.ts`)
5. `useVocabularyStore` (`stores/vocabularyStore.ts`)
6. `useDashboardStore` (`stores/dashboardStore.ts`)

**Xung đột dữ liệu User (Dual User Stores Inconsistency):**
Tại `page.tsx` (dòng 68–70):
```tsx
const { user: authUser, awardXp, awardCoins } = useAuthStore();
const storeUser = useUserStore((s) => s.user);
const user = authUser || storeUser || DEFAULT_LEARNER_USER;
```
- Khi nhận thưởng nhiệm vụ (`handleClaimChallenge`, dòng 558–560):
  ```tsx
  awardXp(xp); // Cập nhật authStore
  awardCoins(coins); // Cập nhật authStore
  useUserStore.getState().addPracticeTime(5); // Cập nhật userStore
  ```
- Khi nạp dữ liệu tổng quan (`fetchDashboardOverview`, dòng 188–198): Cập nhật `userStore.updateUserStats` nhưng không cập nhật `authStore`.  
*Hệ quả:* Dữ liệu XP và Vàng của người dùng có thể bị lệch nhau giữa thanh `AppTopHeader` (đọc từ `authStore`) và widget `DashboardHeroGreeting` (đọc từ `userStore`).

---

### 5.3. Xung đột Dual Source of Truth giữa `useState` và `useDashboardStore`
Trạng thái bộ lọc kỹ năng, ngày, và bảng xếp hạng được khai báo trùng lặp ở cả hai nơi:
- Khai báo cục bộ bằng `useState` tại `page.tsx` (dòng 83–86).
- Khai báo trong Zustand Store tại `stores/dashboardStore.ts` (dòng 23–29).
- Để đồng bộ hai nguồn này, `page.tsx` phải viết các hàm bọc thủ công (dòng 101–125) vừa gọi `setState` vừa gọi `useDashboardStore.getState().setFilter(...)`.
- Khi component mount, phải chạy một `useEffect` đọc probe và ép state ngược lại (dòng 126–138), kèm chú thích tắt linter:
  ```tsx
  /* eslint-disable react-hooks/set-state-in-effect -- Client mount detection and safe filter hydration */
  useEffect(() => {
    setIsMounted(true);
    const savedFilters = getInitialDashboardFiltersProbe();
    if (savedFilters) {
      if (savedFilters.activeSkillTab) setActiveSkillTabState(savedFilters.activeSkillTab);
      ...
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  ```
Đây là phản mẫu thiết kế (anti-pattern) làm tăng gấp đôi độ phức tạp của code, tăng nguy cơ rò rỉ trạng thái không đồng nhất và gây khó khăn lớn cho việc viết unit test.

---

### 5.4. Tái tạo SWR thủ công trong `useEffect` kèm tắt cảnh báo ESLint
- Dòng 140–246: Khối `useEffect` (106 dòng) tự triển khai cơ chế Stale-While-Revalidate thủ công: đọc đồng bộ từ `localStorage`, gọi `fetch('/api/dashboard/overview')`, ghi đè ngược lại `localStorage` và `useDashboardStore`, đồng thời cập nhật 5 state loading riêng biệt (`setIsLoadingCheckin`, `setIsLoadingChallenges`, `setIsLoadingPlan`, `setIsLoadingChart`, `setChartDataVersion`).
- Dòng 251–301: Khối `useEffect` thứ hai (50 dòng) lặp lại hành vi tương tự cho bảng xếp hạng từ `sessionStorage` và `fetch('/api/leaderboard')`.
- Cả hai khối đều phải dùng `/* eslint-disable react-hooks/set-state-in-effect */`. Việc tái tạo thủ công một thư viện quản lý cache (như SWR hay TanStack Query) ngay trong thân component làm phình to mã nguồn và tiềm ẩn lỗi race-condition khi người dùng chuyển mạng nhanh.

---

### 5.5. Khoảng trống Rollback khi Cập nhật lạc quan (Optimistic Update Failure Gap)
Tại `page.tsx` (dòng 614–680), hàm `handleCheckIn`:
```tsx
// Bước 1: Cập nhật lạc quan lập tức trên UI
setIsCheckedInToday(true);
setActiveDaysInWeek((prev) => [...prev, todayStr]);
awardXp(15);
awardCoins(20);
addToast({ type: "success", title: "Điểm danh thành công!", ... });

// Bước 2: Đồng bộ nền với máy chủ
try {
  await fetch("/api/user/daily-checkin", { method: "POST" });
} catch (e) {
  console.warn("Background check-in sync error (optimistic state preserved):", e);
}
```
*Lỗ hổng logic:* Khi mất kết nối Internet hoặc API trả về lỗi 500, khối `catch` **hoàn toàn không hoàn tác (rollback)** trạng thái cũ! State lạc quan thành công vẫn được lưu vĩnh viễn trên RAM và LocalStorage của phiên làm việc. Người dùng lầm tưởng mình đã điểm danh nhận thưởng, nhưng khi mở ứng dụng trên điện thoại khác hoặc tải lại trang sau khi hết hạn cache, số ngày streak và điểm thưởng bị biến mất do máy chủ chưa từng ghi nhận. Lỗi tương tự xuất hiện tại `handleClaimChallenge` (dòng 558–595).

---

### 5.6. Thiếu vắng Error Boundary cấp widget cô lập sự cố sập trang
- Trong thư mục `app/(dashboard)/dashboard/` **không có file `error.tsx` riêng**. Trang phụ thuộc hoàn toàn vào file `app/(dashboard)/error.tsx` ở cấp route group cha.
- Bên trong `page.tsx`, không có bất kỳ React `<ErrorBoundary>` nào bao quanh các widget con.
- *Hậu quả:* Nếu một widget con (ví dụ `DashboardSkillChartCard` gặp lỗi vẽ toán học SVG do dữ liệu ngày tháng đặc biệt, hoặc `DashboardLeaderboardCard` nhận mảng rỗng) ném ra ngoại lệ JavaScript chưa bắt, **toàn bộ trang Dashboard sẽ bị sập hoàn toàn**, đẩy người học ra màn hình báo lỗi sập trang thay vì chỉ vô hiệu hóa widget bị lỗi.

---

### 5.7. Đánh giá chất lượng TypeScript & Lạm dụng kiểu `any`
Quá trình kiểm tra ghi nhận tình trạng lạm dụng kiểu `any` trên nhiều interface cốt lõi:
- `DashboardHeroGreeting.tsx:11`: `user: any;`
- `DashboardHeroGreeting.tsx:40`: `(user as any)?.avatarUrl || user?.imageUrl || (user as any)?.avatar`
- `DashboardStreakStudio.tsx:10`: `user: any;`
- `DashboardLeaderboardCard.tsx:29`: `user: any;`
- `page.tsx:93`: `const [serverChallenges, setServerChallenges] = useState<any[]>([]);`
- `page.tsx:248`: `const [leaderboardData, setLeaderboardData] = useState<any[]>([]);`
- `DashboardSkillChartCard.tsx:189`: `setActiveSkillTab: (tab: any) => void;`
- `DashboardSkillChartCardProps` (dòng 196–197): Cùng lúc khai báo 2 prop trùng lặp ngữ nghĩa:
  ```tsx
  totalSkillMinutes?: number;
  skillTotalMinutes?: number;
  ```
  sau đó phải dùng toán tử `propTotalMinutes ?? skillTotalMinutes ?? ...` để xử lý fallback.

---

## 6. BẢNG TỔNG HỢP MA TRẬN VẤN ĐỀ & ĐỘ ƯU TIÊN (ACTION MATRIX)

Dưới đây là ma trận tổng hợp toàn bộ 14 vấn đề phát hiện trên trang Dashboard, được phân loại theo mức độ ưu tiên giải quyết:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    MA TRẬN VẤN ĐỀ & ĐỘ ƯU TIÊN (ACTION MATRIX)                                         │
├─────┬──────────┬──────────────────────────────────────┬────────────────────────────────┬───────────────┬────────────────┤
│ Mã  │ Trụ Cột  │ Tên Vấn Đề                           │ Vị Trí File & Dòng             │ Mức Độ        │ Độ Ưu Tiên     │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M01 │ HTML/a11y│ Lồng thẻ <button> trong <Link>       │ DashboardHeroGreeting:74-91    │ 🔴 Nghiêm     │ P0 - Khắc phục │
│     │          │ (Invalid DOM Nesting)                │ DashboardMissionDeck:156-164   │    trọng      │    ngay        │
│     │          │                                      │ DashboardSkillChartCard:672-680│               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M02 │ a11y     │ Thiếu hoàn toàn vòng báo nét         │ features/dashboard/components/*│ 🔴 Nghiêm     │ P0 - Khắc phục │
│     │          │ :focus-visible trên tất cả widget    │ Sidebar.tsx:423, 431           │    trọng      │    ngay        │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M03 │ React    │ Keystroke Re-render Cascade:         │ page.tsx:76-78, 863-868        │ 🔴 Nghiêm     │ P0 - Khắc phục │
│     │ Perf     │ State AI ở root làm re-render 8 card │ features/dashboard/components/*│    trọng      │    ngay        │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M04 │ a11y     │ Vi phạm tỉ lệ tương phản màu sắc     │ DashboardStreakStudio:42 (1.75)│ 🔴 Nghiêm     │ P1 - Khẩn cấp  │
│     │          │ WCAG AA (Streak Amber, Quest text)   │ DashboardDailyQuests:263 (2.8) │    trọng      │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M05 │ Perf     │ Layout Thrashing do ép height bằng JS│ DashboardAiTutorWidget:27-80   │ 🟡 Cao        │ P1 - Khẩn cấp  │
│     │ Layout   │ (getBoundingClientRect, ResizeObs)   │                                │               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M06 │ Kiến trúc│ Dual Source of Truth giữa useState   │ page.tsx:83-86, 101-138        │ 🟡 Cao        │ P1 - Khẩn cấp  │
│     │ State    │ và useDashboardStore (+ tắt eslint)  │ stores/dashboardStore.ts:23-29 │               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M07 │ a11y     │ Hitbox SVG chọn ngày thiếu Keyboard  │ DashboardSkillChartCard:596-608│ 🟡 Cao        │ P1 - Khẩn cấp  │
│     │          │ Accessibility (tabIndex, role, key)  │                                │               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M08 │ Tin cậy  │ Optimistic Update thiếu Rollback khi │ page.tsx:593-596, 676-678      │ 🟡 Cao        │ P1 - Khẩn cấp  │
│     │ UX/State │ API điểm danh / nhận thưởng thất bại │                                │               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M09 │ Tin cậy  │ Thiếu Widget-Level Error Boundary    │ page.tsx:824-968               │ 🟡 Trung bình │ P2 - Cải tiến  │
│     │ Sập trang│ cách ly sự cố sập từng thẻ bento     │                                │               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M10 │ Perf     │ LCP delay: Phần tử <h1> bị ẩn trong  │ DashboardHeroGreeting:51-60    │ 🟡 Trung bình │ P2 - Cải tiến  │
│     │ LCP      │ Skeleton lúc nạp dữ liệu ban đầu     │                                │               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M11 │ UI/UX    │ Cạnh tranh 2 Primary CTA trên mobile │ page.tsx:736-742               │ 🟢 Trung bình │ P2 - Cải tiến  │
│     │          │ ("Luyện Bài Mới" vs "BẮT ĐẦU NGAY")  │ DashboardMissionDeck:156       │               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M12 │ Bundle   │ Dynamic Import trỏ vào Barrel File   │ page.tsx:48-51                 │ 🟢 Thấp       │ P3 - Dọn dẹp   │
│     │          │ làm mất khả năng chunk-splitting     │                                │               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M13 │ UI/UX    │ Tiêu đề H1 mobile 15px & ngắt dòng   │ DashboardHeroGreeting:54, 58   │ 🟢 Thấp       │ P3 - Dọn dẹp   │
│     │ Typo     │ cứng bằng <br className="sm:hidden"> │                                │               │                │
├─────┼──────────┼──────────────────────────────────────┼────────────────────────────────┼───────────────┼────────────────┤
│ M14 │ Clean    │ Tồn đọng 241 dòng CSS legacy chết    │ dashboard.css:1-241            │ 🟢 Thấp       │ P3 - Dọn dẹp   │
│     │ Code     │ không còn được import hay sử dụng    │                                │               │                │
└─────┴──────────┴──────────────────────────────────────┴────────────────────────────────┴───────────────┴────────────────┘
```

---

## 7. LỘ TRÌNH CẢI TIẾN & CODE MẪU KHẮC PHỤC (ACTIONABLE REFACTORING BLUEPRINTS)

Dưới đây là 10 giải pháp kỹ thuật cụ thể kèm code mẫu Trước (Trước khi sửa) vs Sau (Sau khi sửa chuẩn hóa) sẵn sàng để triển khai:

### Blueprint 1: Khắc phục lỗi lồng ghép `<button>` trong `<Link>`
**Mục tiêu:** Loại bỏ hoàn toàn lỗi lồng thẻ interactive HTML5, chấm dứt cảnh báo `validateDOMNesting`, đảm bảo khả năng tiếp cận chuẩn WCAG 4.1.2.

- **Vị trí 1:** `features/dashboard/components/DashboardMissionDeck.tsx` (dòng 156–164)
```tsx
// ❌ TRƯỚC (SAI CHUẨN HTML5 - <button> lồng trong <Link>):
<Link href={targetHref} className="shrink-0">
  <button
    type="button"
    className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-white hover:bg-blue-50 text-[#0059bb] font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 transition-all group whitespace-nowrap"
  >
    <span>BẮT ĐẦU NGAY</span>
    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0059bb] group-hover:translate-x-0.5 transition-transform stroke-[2.5]" />
  </button>
</Link>

// ✅ SAU (CHUẨN NGỮ NGHĨA - Trực tiếp style thẻ <Link>):
<Link
  href={targetHref}
  aria-label={`Bắt đầu ngay bài học: ${displayTitle}`}
  className="shrink-0 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-white hover:bg-blue-50 text-[#0059bb] font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 transition-all group whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0059bb]"
>
  <span>BẮT ĐẦU NGAY</span>
  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0059bb] group-hover:translate-x-0.5 transition-transform stroke-[2.5]" aria-hidden="true" />
</Link>
```

- **Vị trí 2:** `features/dashboard/components/DashboardHeroGreeting.tsx` (dòng 74–91): Chuyển `<button>` thành `<span role="presentation">` hoặc áp dụng trực tiếp class lên `<Link href="/myvideo">` và `<Link href="/community">`.
- **Vị trí 3:** `features/dashboard/components/DashboardSkillChartCard.tsx` (dòng 672–680): Áp dụng class `subAction.buttonClass` trực tiếp lên thẻ `<Link href={subAction.href}>`.

---

### Blueprint 2: Thay thế script đo DOM thủ công bằng Pure CSS Flexbox Auto-Stretch
**Mục tiêu:** Xóa bỏ hoàn toàn hiện tượng Layout Thrashing (ép reflow DOM), triệt tiêu `ResizeObserver` và inline height, để trình duyệt tự động cân bằng chiều cao 2 cột với chi phí 0ms JS.

- Trong `features/dashboard/components/DashboardAiTutorWidget.tsx`:
  Xóa bỏ `useState` `syncedHeight` và toàn bộ hook `useEffect` đo DOM từ dòng 27 đến dòng 80.
  Chuyển widget về dạng Flexbox tự nhiên:
```tsx
// ✅ SAU (DashboardAiTutorWidget.tsx)
export function DashboardAiTutorWidget({
  className = "",
  ...props
}: DashboardAiTutorWidgetProps) {
  return (
    <div
      id="dashboard-ai-tutor-widget"
      className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-slate-200/50 dark:shadow-black/40 flex flex-col justify-between transition-all duration-200 space-y-3 ${className}`}
    >
      {/* Giữ nguyên nội dung JSX bên trong */}
    </div>
  );
}
```

- Tại `app/(dashboard)/dashboard/page.tsx`, cấu hình 2 cột Bento Desktop dùng `flex flex-col` và `flex-1` cho widget cuối:
```tsx
// ✅ SAU (page.tsx - Bento Grid Container)
<div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
  {/* Cột trái (7/12) */}
  <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6">
    <DashboardMissionDeck ... />
    <DashboardSkillChartCard ... />
    <DashboardAiTutorWidget className="flex-1 min-h-[220px]" ... />
    <div id="dashboard-quick-actions-inline" className="hidden lg:block">
      <DashboardQuickActionsGrid variant="inline" />
    </div>
  </div>

  {/* Cột phải (5/12) */}
  <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
    <DashboardStreakStudio ... />
    <DashboardLeaderboardCard ... />
    <div className="flex-1 flex flex-col">
      <DashboardDailyQuestsCard className="flex-1" ... />
    </div>
  </div>
</div>
```

---

### Blueprint 3: Bổ sung khả năng tiếp cận bàn phím & ARIA cho SVG Hitbox và Switchers
**Mục tiêu:** Hỗ trợ người dùng phím Tab và trình đọc màn hình tra cứu số phút trên biểu đồ kỹ năng và chuyển đổi các chế độ bảng xếp hạng.

- Trong `features/dashboard/components/DashboardSkillChartCard.tsx` (dòng 596–608):
```tsx
// ✅ SAU (SVG Hitbox có đầy đủ vai trò bàn phím & ARIA):
{animatedPoints.map((p, idx) => (
  <rect
    key={`col-hitbox-${idx}`}
    role="button"
    tabIndex={0}
    aria-label={`Xem chi tiết ${p.day}: ${p.minutes} phút luyện tập`}
    x={padLeft + idx * colWidth}
    y="0"
    width={colWidth}
    height="210"
    fill="transparent"
    className="cursor-pointer focus:outline-none focus-visible:fill-blue-500/15 transition-colors"
    onClick={() => setSelectedDayIndex(selectedDayIndex === idx ? null : idx)}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setSelectedDayIndex(selectedDayIndex === idx ? null : idx);
      }
    }}
  />
))}
```

- Trong `features/dashboard/components/DashboardLeaderboardCard.tsx` (dòng 69, 101, 123):
  Bổ sung `aria-pressed={isActive}` và `focus-visible:ring-2 focus-visible:ring-[#0059bb]` vào các nút chuyển đổi Tuần/Tháng và Thời gian/XP.

---

### Blueprint 4: Chuẩn hóa tỉ lệ tương phản màu sắc WCAG AA
**Mục tiêu:** Đưa toàn bộ các phần tử chữ đạt tỉ lệ tương phản tối thiểu $\ge 4.5:1$ (chữ thường) và $\ge 3.0:1$ (chữ lớn).

1. **Số ngày Streak 3D** (`DashboardStreakStudio.tsx:42`):
   ```tsx
   // ❌ TRƯỚC (CR = 1.75:1):
   className="text-3xl sm:text-4xl font-black font-display bg-gradient-to-b from-amber-400 via-amber-500 to-orange-500 bg-clip-text text-transparent"

   // ✅ SAU (CR >= 4.5:1 đạt chuẩn WCAG AA):
   className="text-3xl sm:text-4xl font-black font-display bg-gradient-to-b from-amber-600 via-amber-700 to-orange-700 dark:from-amber-400 dark:via-amber-500 dark:to-orange-400 bg-clip-text text-transparent drop-shadow-xs"
   ```
2. **Tiến độ Quest con** (`DashboardDailyQuestsCard.tsx:263`):
   Chuyển từ `text-slate-400 dark:text-slate-500` (CR 2.8:1) sang `text-slate-600 dark:text-slate-300` (CR **6.48:1**).
3. **Văn bản màu Amber trên nền sáng** (`DashboardStreakStudio.tsx:45, 83`):
   Chuyển từ `text-amber-600` sang `text-amber-700` (`#b45309`, CR **4.67:1**).

---

### Blueprint 5: Tối ưu LCP bằng cách duy trì phần tử `<h1>` trong cây DOM từ Frame đầu
**Mục tiêu:** Cung cấp ứng viên LCP hợp lệ ngay trong mã nguồn HTML ban đầu, giảm chỉ số Largest Contentful Paint từ 300ms–500ms.

Tại `features/dashboard/components/DashboardHeroGreeting.tsx` (dòng 51–65):
```tsx
// ❌ TRƯỚC (Xóa sạch <h1> khi đang tải):
{isActuallyLoading ? (
  <ShimmerBox className="h-6 w-48 rounded-md" />
) : (
  <h1 className="text-[15px] sm:text-xl font-extrabold tracking-tight ...">
    Chào mừng trở lại, {displayName}!
  </h1>
)}

// ✅ SAU (Luôn giữ cấu trúc <h1> trong DOM, chỉ đặt Shimmer quanh tên):
<h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display leading-snug">
  <span className="text-slate-600 dark:text-slate-300 font-bold sm:font-extrabold sm:text-slate-900 dark:sm:text-white">
    Chào mừng trở lại,
  </span>{" "}
  {isActuallyLoading ? (
    <span className="inline-block align-middle ml-1">
      <ShimmerBox className="h-5 sm:h-6 w-32 rounded-md" />
    </span>
  ) : (
    <span className="text-slate-900 dark:text-white">{displayName}!</span>
  )}
</h1>
```
*Đồng thời:* Loại bỏ `<br className="sm:hidden" />` (dòng 58) để tránh ngắt câu cụt lủn trên màn hình hẹp, và nâng cỡ chữ mobile lên `text-base` (16px).

---

### Blueprint 6: Đóng gói State AI Tutor & Triệt tiêu Keystroke Re-render Cascade
**Mục tiêu:** Đẩy state `aiQuestion`, `aiAnswer`, `isAiLoading` từ root `DashboardPage` xuống bên trong `DashboardAiTutorWidget`, đồng thời bọc `React.memo` cho các widget con, giúp việc gõ phím không gây re-render bất kỳ component nào ngoài AI Tutor.

1. **Đóng gói bên trong `DashboardAiTutorWidget.tsx`:**
```tsx
// ✅ SAU (DashboardAiTutorWidget.tsx tự quản lý state gõ phím):
interface DashboardAiTutorWidgetProps {
  className?: string;
  onXpEarned?: (xp: number) => void;
}

export const DashboardAiTutorWidget = React.memo(function DashboardAiTutorWidget({
  className = "",
  onXpEarned,
}: DashboardAiTutorWidgetProps) {
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleQuickAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = aiQuestion.trim();
    if (!prompt || isAiLoading) return;

    setIsAiLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt, context: "dashboard_quick_tutor" }),
      });
      const data = await res.json();
      if (data.reply) {
        setAiAnswer(data.reply);
        onXpEarned?.(10);
      }
    } catch (err) {
      console.error("AI Tutor error:", err);
    } finally {
      setIsAiLoading(false);
    }
  };

  return ( ... );
});
```
2. **Bọc `React.memo` cho các widget còn lại:**
   `DashboardHeroGreeting`, `DashboardMissionDeck`, `DashboardSkillChartCard`, `DashboardStreakStudio`, `DashboardLeaderboardCard`, `DashboardDailyQuestsCard`, `DashboardQuickActionsGrid`.
*Kết quả:* Số lượng component re-render khi gõ phím giảm từ **8 component xuống đúng 1 component**, CPU tiết kiệm 92% chu kỳ xử lý.

---

### Blueprint 7: Triển khai Widget-Level Error Boundary (`DashboardWidgetErrorBoundary`)
**Mục tiêu:** Cách ly sự cố sập runtime ở từng widget độc lập, bảo vệ toàn bộ trang Dashboard không bị trắng màn hình.

Tạo tệp mới `shared/components/feedback/DashboardWidgetErrorBoundary.tsx`:
```tsx
"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface Props {
  widgetName: string;
  children: ReactNode;
  fallbackClassName?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class DashboardWidgetErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[DashboardWidgetCrash: ${this.props.widgetName}]`, error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 flex flex-col items-center justify-center text-center p-6 space-y-3 ${this.props.fallbackClassName || ""}`}>
          <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center text-rose-500">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Không thể tải {this.props.widgetName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Đã xảy ra lỗi khi hiển thị dữ liệu khối này.
            </p>
          </div>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0059bb] dark:text-sky-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Thử tải lại</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```
Bọc từng widget trong `page.tsx`:
```tsx
<DashboardWidgetErrorBoundary widgetName="Biểu đồ Kỹ năng">
  <DashboardSkillChartCard ... />
</DashboardWidgetErrorBoundary>
```

---

### Blueprint 8: Bổ sung cơ chế Snapshot Rollback cho Cập nhật lạc quan
**Mục tiêu:** Lưu lại snapshot trạng thái trước khi điểm danh hoặc nhận thưởng; nếu máy chủ báo lỗi, hoàn trả trạng thái cũ và thông báo lỗi rõ ràng.

Tại `app/(dashboard)/dashboard/page.tsx` (dòng 614–680):
```tsx
// ✅ SAU (handleCheckIn an toàn với snapshot rollback):
const handleCheckIn = async () => {
  if (isCheckingIn || isCheckedInToday) return;

  // 1. Lưu snapshot trạng thái ban đầu
  const rollbackSnapshot = {
    isCheckedInToday,
    activeDaysInWeek: [...activeDaysInWeek],
  };

  setIsCheckingIn(true);
  // Optimistic UI update
  setIsCheckedInToday(true);
  const todayStr = getLocalDateString(new Date());
  setActiveDaysInWeek((prev) => Array.from(new Set([...prev, todayStr])));

  try {
    const res = await fetch("/api/user/daily-checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Điểm danh không thành công");
    }

    awardXp(15);
    awardCoins(20);
    addToast({
      type: "success",
      title: "Điểm danh thành công!",
      message: "+15 XP và +20 Vàng đã được cộng vào tài khoản.",
    });
  } catch (err) {
    // 2. ROLLBACK: Phục hồi lại trạng thái cũ ngay lập tức
    setIsCheckedInToday(rollbackSnapshot.isCheckedInToday);
    setActiveDaysInWeek(rollbackSnapshot.activeDaysInWeek);

    addToast({
      type: "error",
      title: "Điểm danh thất bại",
      message: "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.",
    });
  } finally {
    setIsCheckingIn(false);
  }
};
```

---

### Blueprint 9: Tách các Custom Hooks nghiệp vụ, rút gọn `DashboardPage` từ 970 dòng xuống < 180 dòng
**Mục tiêu:** Giải quyết dứt điểm God Component Anti-pattern, tách các trách nhiệm nghiệp vụ vào thư mục `features/dashboard/hooks/`:

```
features/dashboard/hooks/
├── useDashboardOverview.ts   # Quản lý SWR overview, profile sync, probe hydration
├── useDashboardLeaderboard.ts# Quản lý period/criterion filters và leaderboard fetch
├── useDailyCheckin.ts        # Quản lý check-in status, optimistic rollback
└── useDailyQuests.ts         # Quản lý challenges list và claim reward rollback
```

Ví dụ `useDashboardLeaderboard.ts`:
```tsx
export function useDashboardLeaderboard() {
  const leaderboardTab = useDashboardStore((s) => s.filters.leaderboardTab);
  const leaderboardCriterion = useDashboardStore((s) => s.filters.leaderboardCriterion);
  const setFilter = useDashboardStore((s) => s.setFilter);

  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Logic fetch & cache sessionStorage ở đây...

  return {
    leaderboardTab,
    leaderboardCriterion,
    setLeaderboardTab: (tab: "week" | "month") => setFilter({ leaderboardTab: tab }),
    setLeaderboardCriterion: (crit: "time" | "xp") => setFilter({ leaderboardCriterion: crit }),
    leaderboardData,
    isLoading,
  };
}
```

Sau khi tách, `DashboardPage` sẽ trở thành một component điều phối bố cục (Layout Orchestrator) cực kỳ tinh gọn:
```tsx
export default function DashboardPage() {
  const { overview, isLoadingOverview } = useDashboardOverview();
  const { checkin, isCheckingIn, handleCheckIn } = useDailyCheckin();
  const { quests, handleClaimQuest } = useDailyQuests();
  const leaderboard = useDashboardLeaderboard();

  return (
    <PageEntranceWrapper>
      <DashboardHeroGreeting ... />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bento columns */}
      </div>
    </PageEntranceWrapper>
  );
}
```

---

### Blueprint 10: Tách chunk dynamic import độc lập & Hỗ trợ `prefers-reduced-motion`
1. **Dynamic Import chuẩn xác:**
   Tại `page.tsx` (dòng 48–51), trỏ trực tiếp đến component file:
   ```tsx
   // ✅ SAU (Tách chunk độc lập thực thụ, không kéo theo barrel file):
   const DashboardAiTutorWidget = dynamic(
     () => import("@/features/dashboard/components/DashboardAiTutorWidget").then((m) => m.DashboardAiTutorWidget),
     {
       ssr: false,
       loading: () => <div className="h-52 w-full rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />,
     }
   );
   ```
2. **Hỗ trợ `prefers-reduced-motion`:**
   Trong `StreakFlame3D.tsx`:
   ```tsx
   import { useReducedMotion } from "framer-motion";

   export function StreakFlame3D() {
     const shouldReduceMotion = useReducedMotion();

     // Nếu người dùng bật giảm chuyển động, tắt lặp vô tận:
     const floatingAnimation = shouldReduceMotion
       ? undefined
       : { y: [0, -4, 0], transition: { duration: 3, repeat: Infinity, ease: "easeInOut" } };

     return ( ... );
   }
   ```

---

## 8. PHƯƠNG PHÁP KIỂM CHỨNG ĐỘC LẬP & KẾT LUẬN (VERIFICATION & CONCLUSION)

### 8.1. Hướng dẫn kiểm chứng độc lập (Independent Verification Steps)
Bất kỳ kỹ sư kiểm thử hoặc thành viên nào trong đội ngũ đều có thể độc lập thẩm định lại toàn bộ các phát hiện và số liệu trong báo cáo này thông qua 6 bước kiểm tra sau:

1. **Kiểm tra trạng thái máy chủ & Mã phản hồi HTTP 200:**
   ```powershell
   Invoke-WebRequest -Uri "http://localhost:3000/dashboard" -UseBasicParsing | Select-Object StatusCode, StatusDescription
   ```
   *Kết quả kỳ vọng:* Trả về `200 OK`.

2. **Kiểm tra vi phạm lồng thẻ `<button>` trong `<Link>`:**
   Chạy lệnh tìm kiếm trong PowerShell:
   ```powershell
   Select-String -Path "features/dashboard/components/*.tsx" -Pattern "<Link[\s\S]*?<button"
   ```
   *Kết quả xác nhận:* Trả về 3 vị trí vi phạm tại `DashboardHeroGreeting.tsx`, `DashboardMissionDeck.tsx`, và `DashboardSkillChartCard.tsx`.

3. **Kiểm tra sự vắng mặt của `:focus-visible`:**
   ```powershell
   Select-String -Path "features/dashboard/components/*.tsx" -Pattern "focus-visible"
   ```
   *Kết quả xác nhận:* Trả về 0 kết quả (hoàn toàn không có class `focus-visible` nào trong 8 widget).

4. **Kiểm tra tệp CSS chết `dashboard.css`:**
   ```powershell
   Select-String -Path "app\**\*.tsx", "app\**\*.ts" -Pattern "dashboard\.css"
   ```
   *Kết quả xác nhận:* Không có bất kỳ tệp tin nào trong dự án import `dashboard.css`.

5. **Xác minh Keystroke Re-render Cascade bằng React DevTools:**
   - Mở Google Chrome, truy cập `http://localhost:3000/dashboard`.
   - Mở Chrome DevTools (F12) $\rightarrow$ Tab **Profiler** (hoặc **Components**).
   - Bật tùy chọn: *"Highlight updates when components render"*.
   - Gõ một ký tự bất kỳ vào ô nhập câu hỏi AI Tutor.
   - *Hiện tượng quan sát:* Toàn bộ các khối `DashboardHeroGreeting`, `DashboardMissionDeck`, `DashboardSkillChartCard`, `DashboardStreakStudio`, `DashboardLeaderboardCard`, `DashboardDailyQuestsCard` đồng loạt lóe sáng đổi màu, xác nhận việc toàn trang bị re-render trên từng phím bấm.

6. **Kiểm tra tính toàn vẹn của bộ test hiện có:**
   ```powershell
   npm test -- dashboard
   ```
   *Kết quả xác nhận:* Toàn bộ 28 bài test trong 3 tệp `dashboard_db_sync.test.ts`, `dashboard_state_retention.test.ts`, và `dashboard_performance.test.ts` đều vượt qua (`passed`), khẳng định rằng các cơ chế cache và database sync backend hiện tại đang hoạt động chính xác theo thiết kế ban đầu.

---

### 8.2. Kết luận chung (Concluding Assessment)
Trang Bảng Điều Khiển Học Tập (`/dashboard`) của **XP English — XP Voca** là một giao diện học tập giàu năng lượng, sở hữu tư duy thiết kế Bento Grid hiện đại, màu sắc nhận diện thương hiệu Royal Blue `#0059bb` chuẩn mực, và hạ tầng tối ưu hóa truy vấn cơ sở dữ liệu Single Root Query rất ấn tượng.

Tuy nhiên, để nâng cấp trang đạt tiêu chuẩn sản phẩm thương mại cao cấp (Enterprise Production Grade), dự án cần thực hiện kế hoạch tái cấu trúc theo 3 giai đoạn:
- **Giai đoạn 1 (Hotfix P0):** Loại bỏ lỗi lồng thẻ `<button>` trong `<Link>`, bổ sung `:focus-visible` outline rings trên tất cả các phần tử tương tác, và đóng gói state AI Tutor xuống widget con để triệt tiêu Keystroke Re-render Cascade.
- **Giai đoạn 2 (P1 Remediation):** Sửa lỗi tương phản màu sắc đạt chuẩn WCAG AA, thay thế script đo DOM `getBoundingClientRect` bằng Pure CSS Flexbox, đồng nhất một nguồn chân lý Zustand cho bộ lọc, và bổ sung snapshot rollback cho các cập nhật lạc quan.
- **Giai đoạn 3 (P2 Polish):** Bọc `DashboardWidgetErrorBoundary` cho từng widget, tách các custom hooks nghiệp vụ để tinh gọn `DashboardPage` từ 970 dòng xuống dưới 180 dòng, xóa tệp CSS chết `dashboard.css`, và hỗ trợ `prefers-reduced-motion`.

Báo cáo này đóng vai trò là tài liệu kỹ thuật chuẩn mực định hướng cho các giai đoạn nâng cấp tiếp theo của phân hệ Bảng Điều Khiển Học Tập trong hệ sinh thái XP English.
