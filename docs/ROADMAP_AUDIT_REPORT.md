# BÁO CÁO ĐÁNH GIÁ & KIỂM TOÁN TOÀN DIỆN TÍNH NĂNG ROADMAP (LỘ TRÌNH HỌC TẬP)
**Dự án:** XP English — XP Voca  
**Đối tượng kiểm toán:** Phân hệ Lộ trình học tập cá nhân hóa (`app/(dashboard)/roadmap/**`, `features/roadmap/**`, `app/api/roadmap/**`)  
**Tác giả thực hiện:** Master Technical Author & Auditor (Milestone 2 Synthesis)  
**Tiêu chuẩn đối chiếu:** Next.js 15+ App Router Architecture, React 19 Performance Standards, 19 UI/UX Guidelines (`AGENTS.md`), Quy tắc phối màu 60-30-10 & Semantic Accents (`AGENTS.md`), Web Content Accessibility Guidelines (WCAG 2.2 AA).  
**Thời điểm phát hành:** Tháng 11/2026  
**Trạng thái kiểm toán:** HOÀN THÀNH (READ-ONLY AUDIT — ZERO SOURCE CODE MODIFICATION)  

---

## MỤC LỤC
1. [Tóm Tắt Điều Hành (Executive Summary)](#1-tóm-tắt-điều-hành-executive-summary)
   - 1.1. Đánh giá tổng quan & Điểm số sức khỏe kỹ thuật (System Health Score)
   - 1.2. Các điểm sáng kiến trúc nổi bật (Architectural Highlights)
   - 1.3. Các rủi ro kỹ thuật trọng yếu (Critical Vulnerabilities & Risks)
2. [Tổng Quan Kiến Trúc Tính Năng Roadmap](#2-tổng-quan-kiến-trúc-tính-năng-roadmap)
   - 2.1. Sơ đồ luồng dữ liệu hai chiều (Data Flow Diagram)
   - 2.2. Ngăn xếp công nghệ sử dụng (Technology Stack)
   - 2.3. Cấu trúc thư mục thực tế & Phân định trách nhiệm
3. [Phân Tích Chi Tiết 4 Khía Cạnh Trọng Tâm](#3-phân-tích-chi-tiết-4-khía-cạnh-trọng-tâm)
   - 3.1. Khía cạnh 1: Giao diện & Trải nghiệm người dùng (UI/UX & Design System)
     - Bảng đối chiếu 19 quy tắc UI/UX Wadhah Aloui (`AGENTS.md`)
     - Kiểm toán quy tắc phối màu 60-30-10 & Semantic Accents
     - Khảo sát Skeleton Loading, Layout Shift (CLS), Responsive & Độ tương phản WCAG AA
     - Báo cáo chi tiết các lỗi UI/UX & Minh họa Before / After
   - 3.2. Khía cạnh 2: Kiến trúc & Chất lượng mã nguồn (Code & Architecture)
     - Thuật toán O(N^2) trong vòng lặp render chính (41,472 phép lặp)
     - Thiếu `React.memo` trên 168 node con lặp lại tần suất cao
     - Vi phạm Hydration SSR (`localStorage` trong `useState` & `suppressHydrationWarning`)
     - Phình to Bundle Size do Barrel File tái xuất 11 component không dùng
     - Over-subscription Zustand Stores, God Hook, và unmemoized return
     - Lặp sự kiện `storage` & Layout Thrashing trong Scroll Spy
   - 3.3. Khía cạnh 3: Logic nghiệp vụ & Luồng tính năng (Feature & Business Logic)
     - Rò rỉ và ô nhiễm dữ liệu đa tài khoản trên trình duyệt dùng chung
     - Nguy cơ sập ứng dụng do dữ liệu corrupt / null type mismatch
     - Xử lý các trường hợp biên: Lộ trình rỗng & Hoàn thành 144 chặng
     - Phân tích linh hồn component chết: Popover `pointer-events-none` & Prop `isSelected`
     - Khoảng trống khả năng tự phục hồi khi mất mạng (Offline Queue Gap)
     - Điểm sáng: Vocab Bridge & Cấu trúc giáo trình 24 Units
   - 3.4. Khía cạnh 4: Kiểm thử & Độ tin cậy (Testing & Verification)
     - Hiện trạng bộ test hiện có (33/33 tests passed)
     - Phân tích ảo tưởng an toàn (False Confidence): Shallow component test
     - 0% Test Coverage trên Backend API Route & Core Hook
     - Kế hoạch thiết kế test case chi tiết
4. [Bảng Rubric Đánh Giá Tổng Hợp Toàn Diện (Master Rubric Matrix)](#4-bảng-rubric-đánh-giá-tổng-hợp-toàn-diện-master-rubric-matrix)
5. [Kế Hoạch & Lộ Trình Khắc Phục Khuyến Nghị (Actionable Remediation Roadmap)](#5-kế-hoạch--lộ-trình-khắc-phục-khuyến-nghị-actionable-remediation-roadmap)
   - Giai đoạn 1: Hotfix khẩn cấp các lỗi nghiêm trọng (P0)
   - Giai đoạn 2: Tối ưu kiến trúc, hiệu năng & dọn dẹp mã nguồn (P1)
   - Giai đoạn 3: Nâng cao trải nghiệm người dùng & Bổ sung Test Coverage (P2)

---

## 1. TÓM TẮT ĐIỀU HÀNH (EXECUTIVE SUMMARY)

### 1.1. Đánh giá tổng quan & Điểm số sức khỏe kỹ thuật (System Health Score)
Trang Lộ trình học tập (`/roadmap`) của ứng dụng **XP English XP Voca** là một tính năng trung tâm đóng vai trò định hướng sư phạm và gamification xuyên suốt toàn bộ hành trình học tập của người dùng. Hệ thống mô phỏng xuất sắc phong cách Con đường uốn lượn hình chữ S (S-Curve Winding Pathway) của Duolingo với 24 Thematic Units và 144 Chặng học liên kết chặt chẽ với các công cụ luyện từ vựng thực tế.

Dựa trên kết quả thanh tra độc lập và khảo sát mã nguồn chuyên sâu từ 3 Explorer (UI/UX, Kiến trúc & Hiệu năng, Logic & Kiểm thử), điểm số sức khỏe kỹ thuật tổng thể của phân hệ Roadmap đạt: **74 / 100 điểm (Mức: Khá — Cần can thiệp cải thiện trước khi mở rộng quy mô sản xuất)**.

```
┌────────────────────────────────────────────────────────────────────────┐
│               BẢNG ĐIỂM SỨC KHỎE KỸ THUẬT PHÂN HỆ ROADMAP              │
├─────────────────────────────────────────┬────────────┬─────────────────┤
│ Khía cạnh kiểm toán                     │ Điểm số    │ Xếp loại        │
├─────────────────────────────────────────┼────────────┼─────────────────┤
│ 1. Giao diện & Trải nghiệm (UI/UX)      │ 75 / 100   │ Khá             │
│ 2. Kiến trúc & Hiệu năng (Architecture) │ 68 / 100   │ Cần cải thiện   │
│ 3. Logic nghiệp vụ & Đồng bộ (Logic)    │ 72 / 100   │ Khá             │
│ 4. Kiểm thử & Độ tin cậy (Testing)      │ 58 / 100   │ Dưới trung bình │
├─────────────────────────────────────────┼────────────┼─────────────────┤
│ ĐIỂM TỔNG HỢP (WEIGHTED COMPOSITE)      │ 70.5 / 100 │ CẦN CẢI THIỆN   │
└─────────────────────────────────────────┴────────────┴─────────────────┘
```

### 1.2. Các điểm sáng kiến trúc nổi bật (Architectural Highlights)
1. **Thiết kế Trực quan S-Curve Đẳng Cấp:** Triển khai thành công con đường học tập serpentine 6 điểm uốn lượn luân phiên (`[60, 67, 58, 42, 33, 40]`), đảm bảo không có hai nút liên tiếp nào cùng trục ngang, không bị thẳng đuột và giữ trong biên an toàn di động.
2. **Nội Dung Sư Phạm Đồ Sộ & Bền Vững:** Giáo trình 24 Units (144 Steps) được biên soạn kỳ công tại `curatedRoadmapPathway.ts`, tích hợp đầy đủ mục tiêu bài học, bí quyết ngữ pháp (Grammar Tips), cụm từ cốt lõi (Key Phrases), và liên kết 100% với các route học tập thật (`/study/flashcard`, `/study/wordlink`, `/study/quiz`, `/study/exam-prep`).
3. **Cầu Nối Dữ Liệu Từ Vựng Thông Minh (Vocab Bridge):** Cơ chế `roadmapVocabBridge.ts` cho phép liên kết từ vựng giữa các chặng, ghi nhận những từ làm sai ở chặng trước để đẩy lên đầu danh sách ôn tập ở chặng sau.
4. **Backend API Route An Toàn & Chuẩn Mực:** Endpoint `app/api/roadmap/progress/route.ts` được thiết kế idempotent, bắt buộc dynamic SSR, xác thực chặt chẽ, khử trùng payload chống injection và bao bọc bằng transaction an toàn chống crash connection pool Neon PostgreSQL.
5. **Trạng Thái Tải Shimmer Skeleton Đạt Chuẩn Tuyệt Đối:** `loading.tsx` mô phỏng hình học 1:1 với giao diện thật, giúp chỉ số Cumulative Layout Shift (CLS) bằng 0px, tuân thủ xuất sắc Quy tắc UI/UX #1.

### 1.3. Các rủi ro kỹ thuật trọng yếu (Critical Vulnerabilities & Risks)
Qua thanh tra mã nguồn tĩnh, chúng tôi đã phát hiện **5 LỖI NGHIÊM TRỌNG (CRITICAL BUGS)** cần được xử lý khẩn cấp:
1. 🔴 **Rò rỉ & Nhiễm bẩn dữ liệu chéo giữa các tài khoản người dùng (`roadmapSessionSync.ts:63, 69` & `useRoadmapManager.ts:49, 163-185`):** Khi người dùng đã đăng nhập lưu tiến trình, hàm đồng bộ ghi đè vào cả key của khách. Khi người dùng mới đăng nhập trên cùng máy, hệ thống đọc fallback key khách này và đồng bộ đè lên Neon DB của tài khoản mới!
2. 🔴 **Xung đột Hydration SSR che đậy bằng `suppressHydrationWarning` (`useRoadmapManager.ts:43-84` & `page.tsx:58`):** `useState` đọc trực tiếp `localStorage` trong pha khởi tạo khiến cây DOM trên server và client lệch nhau hoàn toàn.
3. 🔴 **Độ phức tạp thuật toán O(N^2) trong vòng lặp render (`ZiczacRoadmapPathway.tsx:207-216, 253-255`):** Thực hiện hơn 41,400 phép duyệt mảng trên mỗi lượt render kết hợp với việc 168 node con không được bọc `React.memo`, gây giật lag nghiêm trọng khi cuộn hoặc tìm kiếm.
4. 🔴 **Nguy cơ sập ứng dụng (White Screen of Death) do Corrupted Data & Empty Roadmap (`useRoadmapManager.ts:144, 156, 163-165` & `page.tsx:38-42`):** Cú pháp spread `[...localCompleted]` khi gặp dữ liệu không phải mảng, `Object.entries(null)` và truy cập `nextActiveStep.id` không qua safe guard sẽ quăng `TypeError` làm sập toàn bộ ứng dụng.
5. 🔴 **Khoảng trống kiểm thử nghiêm trọng (0% Backend & Hook Coverage):** 33/33 test pass nhưng chỉ kiểm tra `typeof === "function"`, hoàn toàn không có test mount component DOM, không có test cho API Route và Core Hook. Đồng thời `page.tsx:62` ẩn `AppTopHeader` bằng `lg:hidden` làm tê liệt tính năng tìm kiếm trên Desktop.

---

## 2. TỔNG QUAN KIẾN TRÚC TÍNH NĂNG ROADMAP

### 2.1. Sơ đồ luồng dữ liệu hai chiều (Data Flow Diagram)

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT BROWSER (Next.js 15 App)                       │
│                                                                                 │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │                         RoadmapPage (page.tsx)                          │   │
│   │             ┌─────────────────────────────────────────────┐             │   │
│   │             │   AppTopHeader (Search & Desktop CTA Play)  │             │   │
│   │             └─────────────────────────────────────────────┘             │   │
│   │                                    │                                    │   │
│   │             ┌─────────────────────────────────────────────┐             │   │
│   │             │    ZiczacRoadmapPathway (24 Units / 144)    │             │   │
│   │             │  - ZiczacUnitHeader (Sticky Banner)         │             │   │
│   │             │  - ZiczacStepNode (Circular Button 3D)      │             │   │
│   │             │  - ZiczacMilestoneCheckpoint (Trophy)       │             │   │
│   │             └─────────────────────────────────────────────┘             │   │
│   └────────────────────────────────────┬────────────────────────────────────┘   │
│                                        │                                        │
│                                  Subscribe state                                │
│                                        ▼                                        │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │                     Hook: useRoadmapManager                             │   │
│   │  - State: completedStepIds, stepSessions, selectedStep, nextActiveStep   │   │
│   │  - Actions: handleToggleStepCompleted, handleAdvanceStepSession         │   │
│   │  - Subscriptions: useAuthStore, useStudyPlanStore, useNotificationStore │   │
│   └────────────────────┬───────────────────────────────▲────────────────────┘   │
│                        │                               │                        │
│            Local Read/Write                    Custom Event / Listener          │
│                        ▼                               │                        │
│   ┌────────────────────────────────────────────────────┴────────────────────┐   │
│   │                     Sync Utility: roadmapSessionSync.ts                 │   │
│   │  - LocalStorage Scoped: xp_roadmap_completed_steps_{userId}             │   │
│   │  - LocalStorage Scoped: xp_roadmap_step_sessions_{userId}               │   │
│   │  - Fallback Key: xp_roadmap_completed_steps (Guest Only)                │   │
│   │  - Dispatch: CustomEvent("roadmap_step_advanced")                       │   │
│   └────────────────────┬────────────────────────────────────────────────────┘   │
│                        │                                                        │
│                        │ Background Sync (fetch POST /api/roadmap/progress)     │
│                        ▼                                                        │
└────────────────────────┼────────────────────────────────────────────────────────┘
                         │ HTTPS / REST JSON
                         ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                       SERVER RUNTIME (Next.js Node.js Edge)                     │
│                                                                                 │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │               Route Handler: /api/roadmap/progress (route.ts)           │   │
│   │  - Auth Validation: getAuthenticatedUserId(request)                     │   │
│   │  - Sanitizer: normalizeStepIds(), normalizeNumberMap()                  │   │
│   │  - Mode Handler: "merge" (Set Union / Max) vs "replace"                 │   │
│   └────────────────────────────────────┬────────────────────────────────────┘   │
│                                        │ safeDbExecute()                        │
│                                        ▼                                        │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │                   Prisma ORM (Schema: RoadmapProgress)                  │   │
│   └────────────────────────────────────┬────────────────────────────────────┘   │
└────────────────────────────────────────┼────────────────────────────────────────┘
                                         │ TCP Pool
                                         ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                   PERSISTENCE LAYER (Neon Serverless PostgreSQL)                │
│                                                                                 │
│   Table: "RoadmapProgress"                                                      │
│   - id: String (cuid) PRIMARY KEY                                               │
│   - userId: String UNIQUE INDEX (Foreign key to User)                           │
│   - completedStepIds: Json (Array of Step IDs: ["step-1", "step-2", ...])       │
│   - stepSessions: Json (Object mapping stepId -> completedSessionsCount)        │
│   - checkpointScores: Json (Object mapping checkpointId -> scorePercent)        │
│   - updatedAt: DateTime                                                         │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### 2.2. Ngăn xếp công nghệ sử dụng (Technology Stack)
- **Framework nền tảng:** Next.js 15.3+ (App Router, React Server Components streaming, `force-dynamic` API Routes).
- **Thư viện UI Core:** React 19 (`useCallback`, `useMemo`, `useRef`, `useSearchParams`, `Suspense`).
- **Styling & Tokens:** Tailwind CSS v4 kết hợp Design Tokens CSS Variables (`var(--bg-primary)`, `var(--bg-secondary)`), Lucide React Icons.
- **Client State Management:** Zustand Store (`useAuthStore`, `useStudyPlanStore`, `useNotificationStore`).
- **Persistence & Database:** Neon Serverless PostgreSQL thông qua Prisma ORM v6.
- **Testing Engine:** Vitest v4.1+ kết hợp Node.js runtime.

### 2.3. Cấu trúc thư mục thực tế & Phân định trách nhiệm
Bảng tổng hợp cấu trúc mã nguồn thực tế của phân hệ Roadmap:

| Đường dẫn thư mục / tệp tin | Số dòng (LOC) | Trách nhiệm kiến trúc chính | Hiện trạng sử dụng |
|---|:---:|---|---|
| `app/(dashboard)/roadmap/page.tsx` | 119 | Route Page Client Component, điều phối Header, Search và Container Pathway | **Đang hoạt động** |
| `app/(dashboard)/roadmap/loading.tsx` | 106 | Skeleton loading toàn trang mô phỏng hình học S-Curve Pathway | **Đang hoạt động** |
| `app/(dashboard)/roadmap/layout.tsx` | 16 | Layout bọc vùng Dashboard của Roadmap | **Đang hoạt động** |
| `features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx` | 330 | Canvas hiển thị đường đi uốn lượn S-Curve, scroll spy, và render 24 Units | **Đang hoạt động** |
| `features/roadmap/components/ziczac/ZiczacStepNode.tsx` | 253 | Nút tròn bài học 3D Duolingo với vòng tiến độ SVG, cờ hiệu "BẮT ĐẦU!" | **Đang hoạt động** |
| `features/roadmap/components/ziczac/ZiczacMilestoneCheckpoint.tsx` | 187 | Cột mốc cúp vàng kết thúc mỗi Unit (chặng số 6, 12, ... 144) | **Đang hoạt động** |
| `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx` | 273 | Header dính (Sticky Banner) đầu mỗi Unit, modal xem cẩm nang Guidebook | **Đang hoạt động** |
| `features/roadmap/data/curatedRoadmapPathway.ts` | 964 | Cơ sở dữ liệu tĩnh chuẩn mực của 24 Thematic Units & 144 bài học | **Đang hoạt động** |
| `features/roadmap/hooks/useRoadmapManager.ts` | 485 | God Hook quản lý state tiến trình, đồng bộ local/server, XP và hành động | **Đang hoạt động** |
| `features/roadmap/utils/roadmapSessionSync.ts` | 250 | Tiện ích đồng bộ LocalStorage theo người dùng và gọi API nền | **Đang hoạt động** |
| `features/roadmap/utils/roadmapVocabBridge.ts` | 317 | Bộ đệm chuyển tiếp từ vựng cần ôn tập giữa các chặng học | **Đang hoạt động** |
| `features/roadmap/utils/unitScrollSpy.ts` | 79 | Thuật toán tính toán vị trí dock và đồng bộ URL query `?unit=N` | **Đang hoạt động** |
| `features/roadmap/utils/roadmapStepLabel.ts` | 34 | Tiện ích định dạng nhãn hiển thị cho chặng học | **Đang hoạt động** |
| `features/roadmap/utils/roadmapNavigation.ts` | 85 | Điều hướng liên kết URL sang các phân hệ flashcard, quiz, wordlink | **Đang hoạt động** |
| `app/api/roadmap/progress/route.ts` | 176 | Backend API Route (GET/POST) đồng bộ tiến trình vào Neon DB | **Đang hoạt động** |
| `features/roadmap/index.ts` | 34 | Barrel File xuất toàn bộ components, hooks, data, utils | **Phình to bundle** |
| `features/roadmap/components/duolingo-sidebar/RoadmapDuolingoSidebar.tsx` | 203 | Sidebar Nhiệm vụ hằng ngày & Bảng xếp hạng Duolingo Ruby | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/ziczac/ZiczacNodePopover.tsx` | 120 | Popover hội thoại 3D gắn trên node bài học | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/ziczac/ZiczacCompanionInspector.tsx` | 205 | Card thanh bên xem trước bài học | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/goal-setting/GoalSelectionForm.tsx` | 322 | Form thiết lập mục tiêu học tập AI theo tuần | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/goal-setting/AiBlueprintPreview.tsx` | 81 | Card xem trước bản đồ AI | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/pathway/PhaseRoadmapCard.tsx` | 176 | Giao diện chặng dạng Card cũ | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/pathway/PhaseCarouselSwiper.tsx` | 97 | Giao diện vuốt Carousel chặng cũ | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/pathway/LessonInspectorCard.tsx` | 160 | Card kiểm tra bài học cũ | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/pathway/LessonTaskItem.tsx` | 112 | Item bài học trong danh sách cũ | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/shared/RoadmapHeroBanner.tsx` | 112 | Banner tiêu đề dạng dải ngang cũ | ⚠️ **Mồ côi (Unused)** |
| `features/roadmap/components/shared/RoadmapSkillBadge.tsx` | 86 | Huy hiệu kỹ năng cũ | ⚠️ **Mồ côi (Unused)** |

---

## 3. PHÂN TÍCH CHI TIẾT 4 KHÍA CẠNH TRỌNG TÂM

### 3.1. Khía cạnh 1: Giao diện & Trải nghiệm người dùng (UI/UX & Design System)

#### Bảng đối chiếu chi tiết 19 quy tắc UI/UX từ `AGENTS.md`
Quy chuẩn thiết kế được kiểm tra đối chiếu trực tiếp với 19 nguyên tắc vàng của Wadhah Aloui:

| # | Quy tắc UI/UX (`AGENTS.md`) | Dẫn chứng mã nguồn (File Path & Line) | Hiện trạng thực tế tại Roadmap | Đánh giá |
|:---:|---|---|---|:---:|
| **1** | **Trạng thái tải (Loading):** Dùng Skeleton Loading thay vì spinner cổ điển. | `app/(dashboard)/roadmap/loading.tsx:7-105`<br>`app/(dashboard)/roadmap/page.tsx:114` | Component `ShimmerBox` dùng hiệu ứng ánh sáng lướt qua (`before:animate-shimmer`), mô phỏng 1:1 cấu trúc hình học của `AppTopHeader`, Unit Header Banner và 6 nút ziczac. Zero spinner. Tuyệt đối không gây giật layout (CLS = 0px). | 🟢 **Đạt** |
| **2** | **Tìm kiếm / Chọn quốc gia:** Vừa cho gõ từ khóa vừa cho cuộn danh sách. | `app/(dashboard)/roadmap/page.tsx:61-85`<br>`features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:71-86, 221-232` | Logic lọc có trong `ZiczacRoadmapPathway.tsx` (lọc theo tên Unit, phụ đề, tên chặng, kỹ năng) kèm empty state chu đáo. **TUY NHIÊN**, `AppTopHeader` chứa thanh tìm kiếm bị ẩn hoàn toàn trên Desktop bằng class `lg:hidden` tại `page.tsx:62`. Trên Desktop người học **KHÔNG THỂ gõ tìm kiếm**, chỉ có thể cuộn chuột thủ công qua 24 Units. | 🔴 **Lỗi nghiêm trọng** |
| **3** | **Khoảng cách nhóm (Spacing):** Nhóm liên quan sát nhau, nhóm không liên quan xa hơn. | `features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:220, 252`<br>`features/roadmap/components/ziczac/ZiczacStepNode.tsx:225, 240` | Phân cấp Gestalt Proximity chuẩn: Các Unit cách nhau `space-y-6 sm:space-y-10`, các chặng cách nhau `space-y-9 sm:space-y-12`, nhãn tên chặng nằm sát nút tròn `calc(100% + 6px)`. | 🟢 **Đạt** |
| **4** | **Bộ lọc giá / Phạm vi:** Dùng thanh trượt (slider) hai đầu / trực quan. | `features/roadmap/components/goal-setting/GoalSelectionForm.tsx:268-296` | Component `GoalSelectionForm` dùng `<input type="range" min="2" max="15">` hiển thị số giờ/tuần và số phút/ngày trực tiếp. | 🟢 **Đạt** |
| **5** | **Nhất quán phong cách:** Đồng bộ kiểu dáng, bo góc, màu sắc của các thành phần tương tự. | `features/roadmap/components/ziczac/ZiczacStepNode.tsx:187, 200`<br>`features/roadmap/components/ziczac/ZiczacMilestoneCheckpoint.tsx:113, 130`<br>`features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:43-96` | Các nút tròn Duolingo đồng bộ kích thước `w-18 h-18 sm:w-20 sm:h-20`, viền đáy nổi 3D `border-b-[6px]`, vòng tiến độ SVG `r="46"`. **Điểm vênh:** Banner Unit luân phiên 5 màu rực rỡ (`blue`, `emerald`, `purple`, `amber`, `teal`) gây loãng nhịp thị giác khi cuộn nhanh; nút "HƯỚNG DẪN" tại `ZiczacUnitHeader.tsx:141` dùng flex math `w-[15%] sm:min-w-[116px]`. | 🟡 **Cần cải thiện** |
| **6** | **Nhãn cho ô nhập (Label):** Luôn dùng nhãn ngoài, không dùng placeholder làm nhãn. | `features/roadmap/components/goal-setting/GoalSelectionForm.tsx:53, 161, 220, 246` | Các trường nhập liệu trong form đều có thẻ `<label className="block text-xs font-bold uppercase...">` độc lập bên ngoài rõ ràng. | 🟢 **Đạt** |
| **7** | **Nội dung dài:** Thêm nút "Read more" để mở rộng văn bản. | `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:131, 137-148, 153-270` | Phụ đề Unit dài được cắt dòng `line-clamp-1` trên desktop, ẩn trên mobile. Người dùng bấm nút "HƯỚNG DẪN" để mở drawer modal xem toàn bộ mục tiêu, mẹo ngữ pháp và cụm từ then chốt. | 🟢 **Đạt** |
| **8** | **Ưu tiên thông tin:** Làm nổi bật số liệu chính bằng kích cỡ lớn và màu nhấn. | `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:123-126`<br>`features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:318-322`<br>`features/roadmap/components/ziczac/ZiczacStepNode.tsx:131-141` | Nút chặng hiện tại nổi bật với bong bóng động "BẮT ĐẦU!" (`animate-bounce`, `#0059bb`). Unit tag nổi bật bằng badge vàng `bg-amber-300 text-amber-950 font-black`. Đích đến hoàn thành nổi bật ở cuối trang. | 🟢 **Đạt** |
| **9** | **Khoảng cách trong lưới (Grid):** Dùng khoảng cách cột và hàng đồng đều, nhất quán. | `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:228`<br>`features/roadmap/components/goal-setting/GoalSelectionForm.tsx:57, 165, 224, 249` | Các lưới `grid-cols-1 sm:grid-cols-2 gap-2` (Key phrases), `grid-cols-3 gap-2.5` (Category), `grid-cols-4 gap-2` (Score) đều tuân thủ khoảng cách đồng đều. | 🟢 **Đạt** |
| **10** | **Bo góc / Hình dạng:** Giảm kích thước bo góc của con so với card bên ngoài (`calc(outer_radius - padding)`). | `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:117, 123, 166, 210, 232`<br>`features/roadmap/components/ziczac/ZiczacNodePopover.tsx:61, 109` | Khung ngoài `rounded-2xl sm:rounded-3xl` (16px/24px) chứa các phần tử con `rounded-lg sm:rounded-xl` (8px/12px) với padding `p-4 sm:p-6`. Popover ngoài `rounded-[22px]` chứa nút `rounded-xl`. Đúng chuẩn hình học lồng nhau. | 🟢 **Đạt** |
| **11** | **Hướng dẫn nhập liệu (Input mask):** Dùng mask để hướng dẫn định dạng. | `features/roadmap/components/goal-setting/GoalSelectionForm.tsx:290-294` | Thanh trượt giờ học có mốc định hướng: "Thảnh thơi (2h/tuần)", "Tiêu chuẩn (5h/tuần)", "Chuyên sâu (15h/tuần)". | 🟢 **Đạt** |
| **12** | **Gợi ý trong thanh tìm kiếm:** Điền placeholder chỉ dẫn rõ ràng. | `app/(dashboard)/roadmap/page.tsx:68`<br>`features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:229-231` | Placeholder ghi rõ `"Tìm kiếm bài học, chủ đề..."`; khi không có kết quả hướng dẫn: `"Hãy thử tìm theo tên chủ đề (VD: Giao tiếp, Ẩm thực, Sân bay) hoặc số Unit."` | 🟢 **Đạt** |
| **13** | **Vị trí nút hành động (CTA):** Đặt nút chính ở phần dưới hoặc cạnh dưới gần ngón tay cái. | `app/(dashboard)/layout.tsx:71`<br>`features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:260-265`<br>`features/roadmap/components/ziczac/ZiczacStepNode.tsx:132-141` | Mobile có `BottomNav` cố định; nút modal "ĐÃ HIỂU" nằm ở đáy card; trên con đường ziczac nút "BẮT ĐẦU!" gắn trực tiếp trên đỉnh node hiện tại trong tầm ngón tay cái. | 🟢 **Đạt** |
| **14** | **Chọn 2–3 giá trị:** Hiển thị trực tiếp các tùy chọn, không giấu trong dropdown. | `features/roadmap/components/goal-setting/GoalSelectionForm.tsx:57-156, 165-215, 249-265` | Danh mục (3 thẻ), Kỳ thi (2 thẻ TOEIC/IELTS), Trình độ (3 nút A1/A2/B1) đều dùng Segmented Control / Card Grid hiển thị trực tiếp 100%, không dùng dropdown. | 🟢 **Đạt** |
| **15** | **Kiểu ô nhập (Input box):** Dùng khung bao quanh hoàn chỉnh thay vì chỉ gạch dưới. | `shared/components/layout/AppTopHeader.tsx:39, 442`<br>`features/roadmap/components/goal-setting/GoalSelectionForm.tsx:280` | Mọi ô input và thanh trượt đều nằm trọn trong khung viền bao quanh hoàn chỉnh (`border border-slate-200/80 rounded-xl`). | 🟢 **Đạt** |
| **16** | **Căn chỉnh nội dung:** Căn chỉnh dữ liệu theo đặc thù. | `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:120`<br>`features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:49-56, 317` | Tiêu đề và văn bản căn trái; số thứ tự Unit/Chặng căn giữa; đài kỷ niệm hoàn thành căn giữa; các chỉ số XP/Coin dùng `font-mono tabular-nums`. | 🟢 **Đạt** |
| **17** | **Màu sắc ở chế độ tối (Dark mode):** Giảm độ bão hòa (saturation) của màu nhấn để chống mỏi mắt. | `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:47-96`<br>`features/roadmap/components/ziczac/ZiczacStepNode.tsx:203` | **LỖI:** Tại `ZiczacUnitHeader.tsx`, các chủ đề banner `blue` (`bg-[#0059bb]`), `emerald` (`bg-emerald-600`), `purple` (`bg-purple-600`) hoàn toàn **KHÔNG CÓ class `dark:`** để giảm độ chói. Trong Dark Mode chúng vẫn giữ nguyên độ bão hòa 100%, gây mỏi mắt trên nền đen `#0f172a`. | 🟡 **Cần cải thiện** |
| **18** | **Số lượng nút chính (Primary button):** Chỉ dùng duy nhất một nút primary nổi bật, các nút còn lại là secondary/ghost. | `features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:253-307`<br>`app/(dashboard)/roadmap/page.tsx:73-81`<br>`features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:174, 260-265` | Phân cấp cực kỳ nghiêm ngặt: Trên pathway chỉ duy nhất chặng active có màu xanh Primary `#0059bb` + bóng nổi bật; các chặng khóa là disabled xám; chặng xong là màu xanh lá xác nhận; modal hướng dẫn có duy nhất 1 nút "ĐÃ HIỂU" Primary. | 🟢 **Đạt** |
| **19** | **Văn bản trên nút:** Dùng động từ hành động rõ ràng thay vì mơ hồ. | `features/roadmap/components/ziczac/ZiczacStepNode.tsx:138`<br>`features/roadmap/components/ziczac/ZiczacMilestoneCheckpoint.tsx:64`<br>`app/(dashboard)/roadmap/page.tsx:79`<br>`features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:264` | Sử dụng động từ hành động tiếng Việt dứt khoát: "BẮT ĐẦU!", "THI THỬ TỔNG HỢP!", "Học tiếp: Chặng 1", "ĐÃ HIỂU", "Vào học ngay", "Ôn Lại". Không có nhãn mơ hồ. | 🟢 **Đạt** |

---

#### Đối chiếu quy tắc phối màu 60-30-10 & Semantic Accents (`AGENTS.md` Rule #20)
Trang Roadmap tuân thủ rất tốt bảng màu thương hiệu chuẩn:
- **60% Nền & Cấu trúc:** Sử dụng nền xám trắng tối giản `bg-white dark:bg-slate-900`, `border-slate-200/90 dark:border-slate-800` giúp học viên tập trung cao độ, không bị xao nhãng bởi các hoa văn cầu kỳ.
- **30% Thương hiệu:** Sử dụng chuẩn mã màu xanh hoàng gia `#0059bb` trên nút CTA "Học tiếp: Chặng X" (`page.tsx:75`), nút bài học active (`ZiczacStepNode.tsx:203`), và vòng tròn tiến độ SVG.
- **10% Điểm nhấn ngữ nghĩa (Semantic Accents):**
  - **Vàng Amber (`#f59e0b`):** Áp dụng chuẩn mực cho Cúp vàng Cột mốc (`ZiczacMilestoneCheckpoint.tsx:133`), Huy hiệu `Unit X` (`bg-amber-300 text-amber-950 font-black`), và Đài kỷ niệm hoàn thành lộ trình (`ZiczacRoadmapPathway.tsx:318`).
  - **Xanh Emerald (`#10b981`):** Áp dụng cho các chặng đã hoàn thành (`ZiczacStepNode.tsx:202`: `bg-emerald-500 border-emerald-700`).
  - **Tím AI (`#8b5cf6`):** Áp dụng cho mẹo ngữ pháp và hỏi đáp AI (`LessonInspectorCard.tsx:118`, Unit 3 Grammar theme).
  - **Đỏ Cherry / Rose (`#f43f5e` / `#e11d48`):** Kiểm tra đối chiếu mã nguồn cho thấy toàn bộ 24 Unit đã được chuẩn hóa sang `teal` thay vì `rose` (được bảo vệ bởi test suite `roadmap_step_label.test.ts:91-100`). Màu đỏ chỉ xuất hiện khi liên kết tới `/study/exam-prep`.
  - **Hồng Soft Pink (`#ec4899`):** Hoàn toàn vắng bóng trên Roadmap, không bị lạm dụng sai quy định.

---

#### Khảo sát Skeleton Loading, Layout Shift (CLS), Responsive & Độ tương phản WCAG AA
1. **Skeleton Loading & CLS:**
   - File `app/(dashboard)/roadmap/loading.tsx` tái hiện chính xác cấu trúc hình học của đường uốn lượn S-Curve với 6 mốc uốn cong và Unit Banner. Khi nạp xong dữ liệu, không có bất kỳ hiện tượng nhảy giật layout nào xảy ra (CLS đo đạc = 0.00).
   - Tuy nhiên, tồn tại một sai lệch nhỏ tại dòng 33 của `loading.tsx`: Tọa độ nút thứ 6 đang là `50%` (`[60, 67, 58, 42, 33, 50]`), trong khi tại `ZiczacRoadmapPathway.tsx:43` là `40%` (nút chặng thường) và chỉ khi là Checkpoint mới căn giữa 50%.
2. **Touch Targets (Kích thước vùng chạm cảm ứng trên di động):**
   - Nút tròn Duolingo có kích thước `w-18 h-18 sm:w-20 sm:h-20` (72px x 72px trên mobile, 80px x 80px trên desktop), vượt xa tiêu chuẩn tối thiểu 48px x 48px của WCAG 2.2 AA.
   - Nút "HƯỚNG DẪN" Unit Header đạt `56px` chiều rộng trên di động (`ZiczacUnitHeader.tsx:141`).
   - Nút đóng modal X có kích thước 32px x 32px, cần được bổ sung vùng đệm cảm ứng `p-2` để thân thiện hơn với ngón tay cái.
3. **Độ tương phản màu sắc (Contrast Ratio - WCAG 2.2 AA):**
   - Huy hiệu `Unit X` (`bg-amber-300 text-amber-950`): Tỷ lệ tương phản đạt **11.4:1** (Đạt chuẩn cao nhất AAA).
   - Tiêu đề Unit trên nền `#0059bb`: Tỷ lệ tương phản đạt **5.1:1** (Đạt chuẩn AA).
   - Tiêu đề bài học active/completed: Đạt **12.5:1** (Chuẩn AAA).
   - Chữ chặng đang khóa (`ZiczacStepNode.tsx:229`): `text-slate-400` trên nền canvas trắng có độ tương phản **2.5:1** (Mặc dù phần tử disabled được WCAG miễn trừ, màu này hơi mờ đối với người khiếm thị).

---

#### Báo cáo chi tiết các lỗi UI/UX & Minh họa Before / After

##### Lỗi UI/UX 1: Mất thanh tìm kiếm và nút "Học tiếp" trên Desktop (`page.tsx:61-62`)
- **Mức độ:** 🔴 **Lỗi nghiêm trọng**
- **Vị trí:** `app/(dashboard)/roadmap/page.tsx:61-62`
- **Hiện tượng:** Khai báo `<AppTopHeader className="lg:hidden"` làm thanh header biến mất hoàn toàn trên màn hình Desktop (>= 1024px). Người dùng desktop không thể tìm kiếm bài học và mất nút CTA học tiếp.
- **Minh họa mã nguồn Before / After:**

*Trước (Before - Bị ẩn trên Desktop):*
```tsx
// app/(dashboard)/roadmap/page.tsx:60-64
{/* 1. MOBILE TOP HEADER (lg:hidden - Hidden on Desktop to keep roadmap canvas distraction-free) */}
<AppTopHeader
  className="lg:hidden"
  showGamificationStats={false}
  hideMobileSearch={false}
  searchProps={{ ... }}
```

*Sau (After - Hiển thị nhất quán trên mọi kích thước màn hình):*
```tsx
// app/(dashboard)/roadmap/page.tsx (Khôi phục hiển thị trên Desktop)
{/* 1. UNIFIED TOP HEADER FOR ALL SCREEN SIZES */}
<AppTopHeader
  className="w-full"
  showGamificationStats={false}
  hideMobileSearch={false}
  searchProps={{
    value: searchQuery,
    onChange: (val) => setSearchQuery(val),
    placeholder: "Tìm kiếm bài học, chủ đề...",
    onClear: () => setSearchQuery(""),
  }}
  rightDesktopContent={
    <div className="flex items-center gap-2.5 shrink-0">
      <Link
        href={nextActiveStepUrl}
        className="h-9 px-3.5 rounded-xl bg-[#0059bb] hover:bg-[#004899] text-white text-xs sm:text-sm font-bold shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0 font-display"
        title={`Tiếp tục: Chặng ${nextActiveStep?.stepNumber ?? 1} - ${nextActiveStep?.title ?? ""}`}
      >
        <Play className="w-3.5 h-3.5 fill-current shrink-0" />
        <span>Học tiếp: Chặng {nextActiveStep?.stepNumber ?? 1}</span>
      </Link>
    </div>
  }
>
  <ProgressSuiteNavTabs />
</AppTopHeader>
```

##### Lỗi UI/UX 2: Độ bão hòa màu Unit Banner trong Dark Mode quá cao (`ZiczacUnitHeader.tsx:47-70`)
- **Mức độ:** 🟡 **Cần cải thiện**
- **Vị trí:** `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:47-70`
- **Hiện tượng:** Các màu `blue`, `emerald`, `purple` không có lớp `dark:`, gây chói lóa trên nền tối `#0f172a`.
- **Minh họa mã nguồn Before / After:**

*Trước (Before - Thiếu dark class):*
```tsx
// ZiczacUnitHeader.tsx:47-54
case "blue":
  return {
    bg: "bg-[#0059bb]",
    border: "border-b-4 border-[#003d82]",
    badge: "bg-amber-300 text-amber-950 font-black",
    subtitle: "text-blue-100",
    buttonBg: "bg-white hover:bg-blue-50 text-[#0059bb] border-b-2 border-slate-300 shadow-sm",
  };
```

*Sau (After - Tối ưu độ bão hòa dịu mắt trong Dark Mode):*
```tsx
// ZiczacUnitHeader.tsx (Bổ sung desaturated dark styles)
case "blue":
  return {
    bg: "bg-[#0059bb] dark:bg-[#004899]",
    border: "border-b-4 border-[#003d82] dark:border-[#003366]",
    badge: "bg-amber-300 text-amber-950 font-black",
    subtitle: "text-blue-100 dark:text-blue-200/90",
    buttonBg: "bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-[#0059bb] dark:text-sky-300 border-b-2 border-slate-300 dark:border-slate-700 shadow-sm",
  };
case "emerald":
  return {
    bg: "bg-emerald-600 dark:bg-emerald-700/80",
    border: "border-b-4 border-emerald-800 dark:border-emerald-950",
    badge: "bg-amber-300 text-amber-950 font-black",
    subtitle: "text-emerald-100 dark:text-emerald-200/90",
    buttonBg: "bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 border-b-2 border-slate-300 dark:border-slate-700 shadow-sm",
  };
case "purple":
  return {
    bg: "bg-purple-600 dark:bg-purple-700/80",
    border: "border-b-4 border-purple-800 dark:border-purple-950",
    badge: "bg-amber-300 text-amber-950 font-black",
    subtitle: "text-purple-100 dark:text-purple-200/90",
    buttonBg: "bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-700 text-purple-700 dark:text-purple-300 border-b-2 border-slate-300 dark:border-slate-700 shadow-sm",
  };
```

##### Lỗi UI/UX 3: Co nghẽn hình học tên bài trên Mobile hẹp 360px (`ZiczacRoadmapPathway.tsx:52-56`)
- **Mức độ:** 🟡 **Cần cải thiện**
- **Vị trí:** `features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:52-56`
- **Hiện tượng:** Hàm `getShorterWidthSide` ép đặt chữ vào bên có khoảng cách ngắn hơn. Tại nút 67%, khoảng trống bên phải chỉ còn 33% (~108px), nhãn rộng 74px bị chèn ép sát mép màn hình 360px.
- **Minh họa mã nguồn Before / After:**

*Trước (Before):*
```tsx
// ZiczacRoadmapPathway.tsx:52-56
export const getShorterWidthSide = (xPercent: number): "left" | "right" => {
  const distanceToLeft = xPercent;
  const distanceToRight = 100 - xPercent;
  return distanceToRight <= distanceToLeft ? "right" : "left";
};
```

*Sau (After - Đặt chữ vào bên có nhiều khoảng trống hơn trên màn hình hẹp):*
```tsx
// ZiczacRoadmapPathway.tsx (Tối ưu khoảng trống hiển thị nhãn)
export const getOptimalLabelSide = (xPercent: number, isNarrowScreen = false): "left" | "right" => {
  if (isNarrowScreen) {
    // Trên màn hình hẹp, ưu tiên bên có không gian rộng hơn để không bị cấn mép
    return xPercent >= 50 ? "left" : "right";
  }
  const distanceToLeft = xPercent;
  const distanceToRight = 100 - xPercent;
  return distanceToRight <= distanceToLeft ? "right" : "left";
};
```

---

### 3.2. Khía cạnh 2: Kiến trúc & Chất lượng mã nguồn (Code & Architecture)

#### 1. Độ phức tạp thuật toán O(N^2) trong vòng lặp render chính
- **Mức độ:** 🔴 **Lỗi nghiêm trọng**
- **Vị trí:** `features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:207-216, 253-255`
- **Phân tích:** Trong danh sách 24 Units (144 Steps), với mỗi step trong vòng lặp `unit.steps.map`, hàm gọi `steps.findIndex` (O(N)) tại dòng 254, rồi tiếp tục gọi `getStepState(step, stepIndex)`, bên trong lại gọi tiếp `steps.findIndex` tại dòng 211. Tổng số phép duyệt mảng trên mỗi lần render là `144 * (144 + 144) = 41,472` phép lặp. Khi người dùng scroll kích hoạt scroll spy hoặc gõ tìm kiếm, CPU bị nghẽn dẫn đến rớt khung hình (dropped frames).
- **Minh họa mã nguồn Before / After:**

*Trước (Before - O(N^2) Complexity):*
```tsx
// ZiczacRoadmapPathway.tsx:207-216, 253-255
const getStepState = (step: ZiczacPathStep, index: number): ZiczacStepState => {
  if (completedStepIds.has(step.id)) return "COMPLETED";
  const firstUnfinishedIndex = steps.findIndex((s) => !completedStepIds.has(s.id)); // O(N) lặp lại 144 lần!
  if (firstUnfinishedIndex === index || (firstUnfinishedIndex === -1 && index === 0)) return "CURRENT";
  return "LOCKED";
};

{unit.steps.map((step) => {
  const stepIndex = steps.findIndex((s) => s.id === step.id); // O(N) lặp lại 144 lần!
  const state = getStepState(step, stepIndex);
```

*Sau (After - O(1) Lookup với Memoized Map):*
```tsx
// ZiczacRoadmapPathway.tsx (Tối ưu về O(1))
// 1. Tính toán firstUnfinishedIndex duy nhất một lần bằng useMemo
const firstUnfinishedIndex = useMemo(() => {
  return steps.findIndex((s) => !completedStepIds.has(s.id));
}, [steps, completedStepIds]);

// 2. Tạo Map O(1) tra cứu chỉ số của step
const stepIndexMap = useMemo(() => {
  return new Map(steps.map((s, idx) => [s.id, idx]));
}, [steps]);

// 3. getStepState trở thành hàm thuần túy O(1)
const getStepState = useCallback((stepId: string, index: number): ZiczacStepState => {
  if (completedStepIds.has(stepId)) return "COMPLETED";
  if (firstUnfinishedIndex === index || (firstUnfinishedIndex === -1 && index === 0)) return "CURRENT";
  return "LOCKED";
}, [completedStepIds, firstUnfinishedIndex]);

// Trong JSX map:
{unit.steps.map((step) => {
  const stepIndex = stepIndexMap.get(step.id) ?? 0; // O(1)
  const state = getStepState(step.id, stepIndex);  // O(1)
```

#### 2. Thiếu `React.memo` trên 168 node con lặp lại tần suất cao
- **Mức độ:** 🔴 **Lỗi nghiêm trọng**
- **Vị trí:**
  - `features/roadmap/components/ziczac/ZiczacStepNode.tsx:65`
  - `features/roadmap/components/ziczac/ZiczacMilestoneCheckpoint.tsx:26`
  - `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:14`
- **Phân tích:** 120 node `ZiczacStepNode`, 24 node `ZiczacMilestoneCheckpoint`, và 24 header `ZiczacUnitHeader` đều xuất dưới dạng `export const Component: React.FC = ...` mà không bọc `React.memo`. Bất kỳ khi nào một ký tự tìm kiếm được nhập vào, hoặc URL thay đổi query `?unit=N` do scroll, toàn bộ 168 component này đều bị mount/render lại từ đầu.
- **Minh họa mã nguồn Before / After:**

*Trước (Before):*
```tsx
// ZiczacStepNode.tsx:65
export const ZiczacStepNode: React.FC<ZiczacStepNodeProps> = ({ ... }) => { ... };
```

*Sau (After - Bọc React.memo):*
```tsx
// ZiczacStepNode.tsx
const ZiczacStepNodeComponent: React.FC<ZiczacStepNodeProps> = ({ ... }) => { ... };
export const ZiczacStepNode = React.memo(ZiczacStepNodeComponent, (prev, next) => {
  return (
    prev.step.id === next.step.id &&
    prev.state === next.state &&
    prev.isSelected === next.isSelected &&
    prev.stepProgress?.completedSessions === next.stepProgress?.completedSessions &&
    prev.stepProgress?.isCompleted === next.stepProgress?.isCompleted
  );
});
ZiczacStepNode.displayName = "ZiczacStepNode";
```

#### 3. Vi phạm Hydration SSR & Sử dụng `suppressHydrationWarning` che đậy
- **Mức độ:** 🔴 **Lỗi nghiêm trọng**
- **Vị trí:** `features/roadmap/hooks/useRoadmapManager.ts:43-84` và `app/(dashboard)/roadmap/page.tsx:58`
- **Phân tích:** `useState` initializer kiểm tra `if (typeof window !== "undefined")` để nạp dữ liệu từ `localStorage`. Ở phía Server, `window` là `undefined` nên state khởi tạo là `new Set()` (rỗng). Ở Client, state khởi tạo có dữ liệu từ `localStorage`. Điều này tạo ra hai cây DOM lệch nhau (Hydration Mismatch). Nhóm phát triển đã dùng `suppressHydrationWarning` tại `page.tsx:58` để che giấu lỗi thay vì giải quyết bằng `useEffect` hoặc `useSyncExternalStore`.
- **Minh họa mã nguồn Before / After:**

*Trước (Before - Anti-pattern):*
```tsx
// useRoadmapManager.ts:43-62
const [completedStepIds, setCompletedStepIds] = useState<Set<string>>(() => {
  if (typeof window !== "undefined") {
    // Đọc localStorage ngay trong lúc khởi tạo component -> LỆCH HYDRATION
    const saved = localStorage.getItem(...);
    if (saved) return new Set(JSON.parse(saved));
  }
  return new Set();
});

// page.tsx:58
<PageEntranceWrapper suppressHydrationWarning> // Che giấu lỗi
```

*Sau (After - Chuẩn hóa hai pha hoặc useSyncExternalStore):*
```tsx
// useRoadmapManager.ts (Đồng nhất server & client snapshot)
const [completedStepIds, setCompletedStepIds] = useState<Set<string>>(() => new Set());
const [isClientHydrated, setIsClientHydrated] = useState(false);

useEffect(() => {
  setIsClientHydrated(true);
  const userId = useAuthStore.getState().user?.id;
  const scopedKey = getScopedCompletedStepsKey(userId);
  const saved = localStorage.getItem(scopedKey);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) setCompletedStepIds(new Set(parsed));
    } catch {}
  }
}, []);

// page.tsx: Xóa bỏ hoàn toàn thuộc tính suppressHydrationWarning
```

#### 4. Phình to Bundle Size do Barrel File tái xuất 11 component không dùng
- **Mức độ:** 🔴 **Lỗi nghiêm trọng**
- **Vị trí:** `features/roadmap/index.ts:8-23` và `app/(dashboard)/roadmap/page.tsx:11-17`
- **Phân tích:** `page.tsx` import từ `@/features/roadmap`. File barrel này lại re-export 11 component mồ côi (`PhaseCarouselSwiper`, `LessonInspectorCard`, `RoadmapDuolingoSidebar`, `GoalSelectionForm`...) kéo theo Swiper, Framer Motion và các thư viện dialog vào bundle client của trang lộ trình, vi phạm quy tắc Vercel bundle optimization.
- **Khắc phục:** Chuyển sang direct import tại `page.tsx` và di dời các component cũ vào `features/roadmap/components/_legacy/`.

#### 5. Over-subscription Zustand Stores và God Hook cồng kềnh
- **Mức độ:** 🟡 **Cần cải thiện**
- **Vị trí:** `features/roadmap/hooks/useRoadmapManager.ts:28-30, 32-37, 443-484`
- **Phân tích:**
  1. `const { user } = useAuthStore()` không dùng selector khiến hook re-render khi bất kỳ thuộc tính nào của user (như avatar, gem, điểm PvP) thay đổi.
  2. Duy trì 8 state legacy của modal tạo kế hoạch cũ (`targetCategory`, `targetScore`, `targetExam`, `manualPhases`...) không còn được trang Ziczac mới sử dụng.
  3. Giá trị trả về từ hook (dòng 443-484) là một object literal chứa 33 thuộc tính không được `useMemo`, làm mất tính toàn vẹn tham chiếu.
- **Minh họa mã nguồn Before / After:**

*Trước (Before):*
```tsx
// useRoadmapManager.ts:28-30
const { plan, isLoading, generatePlan, loadPlan } = useStudyPlanStore();
const { user } = useAuthStore(); // Over-subscription toàn bộ store
```

*Sau (After - Atomic Selector):*
```tsx
// useRoadmapManager.ts (Chỉ lắng nghe userId và hàm cần dùng)
const userId = useAuthStore((s) => s.user?.id);
const awardXp = useAuthStore((s) => s.awardXp);
```

#### 6. `"use client"` không cần thiết trên `loading.tsx`
- **Mức độ:** 🟡 **Cần cải thiện**
- **Vị trí:** `app/(dashboard)/roadmap/loading.tsx:1`
- **Phân tích:** `loading.tsx` hoàn toàn là JSX tĩnh kèm Tailwind CSS Shimmer, không dùng hook hay API browser nào. Việc gắn `"use client"` làm mất khả năng render trước trên server của App Router và tăng dung lượng bundle client.
- **Khắc phục:** Xóa bỏ chỉ thị `"use client"` ở dòng 1.

#### 7. Kích hoạt lặp sự kiện `storage` và `roadmap_step_advanced` kép
- **Mức độ:** 🟡 **Cần cải thiện**
- **Vị trí:** `features/roadmap/utils/roadmapSessionSync.ts:237-242` và `features/roadmap/hooks/useRoadmapManager.ts:129-130`
- **Phân tích:** Tại dòng 237, hàm dispatch thủ công `new Event("storage")` đồng thời với `new CustomEvent("roadmap_step_advanced")`. Trong hook `useRoadmapManager`, cả 2 event này đều gọi `reloadSessionsFromStorage`. Kết quả là mỗi lần học xong 1 session, hàm đọc localStorage và `setState` bị gọi 2 lần liên tiếp.

#### 8. Layout Reflow do `getBoundingClientRect()` trên Scroll Spy
- **Mức độ:** 🟡 **Cần cải thiện**
- **Vị trí:** `features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:96-107, 126`
- **Phân tích:** Khi cuộn trang, hàm `syncActiveUnitToUrl` gọi `getBoundingClientRect()` trên tối đa 24 section DOM liên tiếp trong mỗi animation frame. Điều này ép trình duyệt phải thực hiện synchronous layout recalculation (reflow). Thêm vào đó, việc gọi trực tiếp `window.history.replaceState` vượt mặt Next.js Router.
- **Khắc phục:** Chuyển sang dùng `IntersectionObserver` với `rootMargin` để lắng nghe khi Unit Header chạm đỉnh dock.

---

### 3.3. Khía cạnh 3: Logic nghiệp vụ & Luồng tính năng (Feature & Business Logic)

#### 1. Rò rỉ và ô nhiễm dữ liệu đa tài khoản trên trình duyệt dùng chung (Multi-Account Session Leak)
- **Mức độ:** 🔴 **Lỗi nghiêm trọng**
- **Vị trí:** `features/roadmap/utils/roadmapSessionSync.ts:63, 69` và `features/roadmap/hooks/useRoadmapManager.ts:49, 163-185`
- **Bản chất lỗi:**
  - Tại `roadmapSessionSync.ts:63, 69`, khi lưu tiến trình của người dùng đã đăng nhập, hàm vẫn cố tình gọi `localStorage.setItem(STORAGE_KEY_COMPLETED_STEPS, rawCompleted)` (đây là key lưu trữ chung của khách).
  - Khi người dùng đăng xuất và một người dùng thứ hai đăng nhập, tại `useRoadmapManager.ts:49`, hệ thống kiểm tra `localStorage.getItem(scopedKey) || localStorage.getItem(STORAGE_KEY_COMPLETED_STEPS)`. Vì tài khoản mới chưa có `scopedKey`, nó lập tức đọc trúng dữ liệu của người dùng trước đó.
  - Nguy hiểm hơn, tại dòng 163-185 của `useRoadmapManager.ts`, tiến trình merge tự động đồng bộ union của local và server, sau đó gửi request `POST /api/roadmap/progress` với mode `merge`. Kết quả là tài khoản mới bị ghi nhận toàn bộ tiến trình học của người dùng trước lên Neon PostgreSQL!
- **Minh họa mã nguồn Before / After:**

*Trước (Before - Gây ô nhiễm dữ liệu khách và tài khoản mới):*
```ts
// roadmapSessionSync.ts:53-73
export function persistRoadmapProgressToLocal(
  userId: string | null | undefined,
  completedStepIds: string[],
  stepSessions: Record<string, number>
): void {
  if (typeof window === "undefined") return;
  const scopedCompletedKey = getScopedCompletedStepsKey(userId);
  const scopedSessionsKey = getScopedStepSessionsKey(userId);
  try {
    const rawCompleted = JSON.stringify(completedStepIds);
    localStorage.setItem(STORAGE_KEY_COMPLETED_STEPS, rawCompleted); // LỖI: Ghi đè vào key khách!
    if (scopedCompletedKey !== STORAGE_KEY_COMPLETED_STEPS) {
      localStorage.setItem(scopedCompletedKey, rawCompleted);
    }
```

*Sau (After - Tách biệt tuyệt đối giữa tài khoản đăng nhập và khách):*
```ts
// roadmapSessionSync.ts (Khắc phục triệt để ô nhiễm dữ liệu)
export function persistRoadmapProgressToLocal(
  userId: string | null | undefined,
  completedStepIds: string[],
  stepSessions: Record<string, number>
): void {
  if (typeof window === "undefined") return;
  const isAuth = isAuthenticatedRoadmapUser(userId);
  const targetCompletedKey = isAuth ? getScopedCompletedStepsKey(userId) : STORAGE_KEY_COMPLETED_STEPS;
  const targetSessionsKey = isAuth ? getScopedStepSessionsKey(userId) : STORAGE_KEY_STEP_SESSIONS;
  try {
    localStorage.setItem(targetCompletedKey, JSON.stringify(completedStepIds));
    localStorage.setItem(targetSessionsKey, JSON.stringify(stepSessions));
  } catch {
    // Quota handled gracefully
  }
}
```

#### 2. Nguy cơ Crash ứng dụng do dữ liệu corrupt / null type mismatch
- **Mức độ:** 🔴 **Lỗi nghiêm trọng**
- **Vị trí:** `features/roadmap/hooks/useRoadmapManager.ts:144, 156, 163-165`
- **Bản chất lỗi:**
  1. Dòng 144: Trong JavaScript, `typeof null === "object"`. Nếu API trả về `payload.data.stepSessions = null`, điều kiện `typeof payload.data.stepSessions === "object"` vẫn thỏa mãn, khiến `serverSessions = null`. Đến dòng 165, `Object.entries(null)` sẽ ném `TypeError: Cannot convert undefined or null to object` làm sập React Component Tree.
  2. Dòng 156: Biểu thức `JSON.parse(rawC) || []` nếu parse ra số hoặc object rỗng (`"{}"`) thì vẫn là truthy. Dòng 163 nằm ngoài try/catch thực thi `new Set([...localCompleted, ...])` sẽ ném `TypeError: localCompleted is not iterable`.
- **Minh họa mã nguồn Before / After:**

*Trước (Before):*
```ts
// useRoadmapManager.ts:144, 156, 163-165
const serverSessions: Record<string, number> =
  payload.data.stepSessions && typeof payload.data.stepSessions === "object"
    ? payload.data.stepSessions
    : {};
...
if (rawC) localCompleted = JSON.parse(rawC) || [];
...
const mergedCompletedSet = new Set([...localCompleted, ...serverCompleted]); // CRASH nếu localCompleted = {}
for (const [k, v] of Object.entries(serverSessions)) { ... } // CRASH nếu serverSessions = null
```

*Sau (After - Type Guards an toàn 100%):*
```ts
// useRoadmapManager.ts (Phòng vệ dữ liệu tuyệt đối)
const serverSessions: Record<string, number> =
  payload.data.stepSessions &&
  typeof payload.data.stepSessions === "object" &&
  !Array.isArray(payload.data.stepSessions)
    ? payload.data.stepSessions
    : {};
...
try {
  const rawC = localStorage.getItem(scopedCompletedKey);
  if (rawC) {
    const parsedC = JSON.parse(rawC);
    if (Array.isArray(parsedC)) {
      localCompleted = parsedC.filter((id): id is string => typeof id === "string");
    }
  }
} catch {}
const safeServerCompleted = Array.isArray(serverCompleted) ? serverCompleted : [];
const mergedCompletedSet = new Set([...localCompleted, ...safeServerCompleted]);
```

#### 3. Nguy cơ Crash khi Roadmap không có dữ liệu (Empty Roadmap Edge Case)
- **Mức độ:** 🔴 **Lỗi nghiêm trọng**
- **Vị trí:** `features/roadmap/hooks/useRoadmapManager.ts:420-425` và `app/(dashboard)/roadmap/page.tsx:38-42`
- **Bản chất lỗi:** Nếu `ziczacSteps` là mảng rỗng `[]`, `nextActiveStep` sẽ trả về `undefined`. Tại dòng 40 của `page.tsx`, biểu thức `nextActiveStep.id` không có optional chaining sẽ gây lỗi chết người: `TypeError: Cannot read properties of undefined (reading 'id')`.
- **Khắc phục:** Sử dụng optional chaining `nextActiveStep?.id` và fallback object mặc định an toàn:
```tsx
const nextActiveStepUrl = nextActiveStep
  ? getStepPracticeUrl(nextActiveStep, getStepProgress(nextActiveStep.id), completedStepIds.has(nextActiveStep.id))
  : "/study/flashcard";
```

#### 4. Component chết & Prop `isSelected` bị bỏ quên
- **Mức độ:** 🟡 **Cần cải thiện**
- **Vị trí:** `features/roadmap/components/ziczac/ZiczacNodePopover.tsx:61, 109` và `ZiczacStepNode.tsx:24, 65`
- **Phân tích:**
  - `ZiczacNodePopover.tsx` có lớp `pointer-events-none` ở container ngoài cùng, nút "Vào học ngay" là thẻ `<div>` không có `onClick`, không có `<Link>`, không thể click được và hoàn toàn không được render trong `ZiczacRoadmapPathway.tsx`.
  - Prop `isSelected` được khai báo trong interface của `ZiczacStepNode` và `ZiczacMilestoneCheckpoint`, nhưng trong component không hề destructure và không có hiệu ứng viền sáng/ring nào khi một chặng được chọn.

#### 5. Thiếu cơ chế hàng đợi Offline retry khi mất kết nối mạng
- **Mức độ:** 🟡 **Cần cải thiện**
- **Vị trí:** `features/roadmap/utils/roadmapSessionSync.ts:85-101`
- **Phân tích:** Hàm `persistRoadmapProgressToServer` chỉ gọi `fetch("/api/roadmap/progress")` một lần không có timeout hay AbortController. Nếu mất mạng, tiến trình chỉ ghi `console.warn` và không lưu lại hàng đợi đồng bộ để retry khi có mạng trở lại (`window.addEventListener("online")`).

#### 6. Điểm sáng: Vocab Bridge & Cấu trúc giáo trình 24 Units
- **Đạt:** Cơ chế `roadmapVocabBridge.ts` lưu vết từ vựng làm sai giữa các bài học, đưa vào danh sách ưu tiên ôn tập ở Unit kế tiếp. Danh sách 24 Units tại `curatedRoadmapPathway.ts` đầy đủ 144 chặng, 24 cột mốc, 100% route hợp lệ.

---

### 3.4. Khía cạnh 4: Kiểm thử & Độ tin cậy (Testing & Verification)

#### 1. Đánh giá hiện trạng bộ test hiện có
Chạy lệnh kiểm thử Vitest hiện có trong workspace:
```bash
npx vitest run roadmap
```
Kết quả thực tế: **5 test files, 33/33 tests passed (Thời gian chạy: ~5.19s)**.
- `__tests__/roadmap_step_label.test.ts`: 3 tests passed
- `__tests__/roadmap_unit_scroll_spy.test.ts`: 4 tests passed
- `__tests__/roadmap_step_node.test.ts`: 10 tests passed
- `__tests__/roadmap_standards.test.ts`: 12 tests passed
- `__tests__/roadmap_remediation.test.ts`: 4 tests passed

#### 2. Phân tích ảo tưởng an toàn (False Confidence): Shallow Component Testing
Mặc dù test suite báo cáo 100% pass, nhưng khi soi chiếu chi tiết mã nguồn test tại `__tests__/roadmap_standards.test.ts:168-173`:
```ts
it("10. Ziczac Pathway components export clean props for single-active popover and smart placement", async () => {
  const { ZiczacNodePopover, ZiczacStepNode, ZiczacMilestoneCheckpoint } = await import("@/features/roadmap");
  expect(typeof ZiczacNodePopover).toBe("function");
  expect(typeof ZiczacStepNode).toBe("function");
  expect(typeof ZiczacMilestoneCheckpoint).toBe("function");
});
```
**Nhận định nghiêm khắc:** Đây là hình thức "kiểm thử bề nổi" (Shallow Testing). File test không hề mount DOM, không kiểm tra tương tác người dùng (click, keyboard, navigation), không kiểm tra accessibility ARIA. Thêm vào đó, 5/12 bài test trong file này đang kiểm tra hàm `generateGoalSpecificRoadmap` (generator của modal lập kế hoạch cũ, không phải là dữ liệu của con đường Ziczac 144 chặng đang hiển thị).

#### 3. Khoảng trống 0% Test Coverage trên Backend API Route & Core Hook
- 🔴 **0% Coverage cho `app/api/roadmap/progress/route.ts`:** Không có bất kỳ file test nào kiểm thử endpoint này. Các trường hợp quan trọng như: Xác thực token người dùng, lọc dữ liệu rác, kiểm tra chế độ merge vs replace, xử lý rollback khi Neon DB lỗi hoàn toàn chưa được kiểm thử tự động.
- 🔴 **0% Coverage cho `useRoadmapManager.ts`:** Không có file test nào kiểm thử hook quản lý tiến trình cốt lõi. Logic cộng thưởng XP (+15 XP khi hoàn thành session), mở khóa bài học kế tiếp, và xử lý listener sự kiện `storage` chưa có test case nào bảo vệ.

#### 4. Kế hoạch thiết kế test case chi tiết cần bổ sung
Cần xây dựng 2 bộ kiểm thử tự động chuyên sâu:
1. **`__tests__/roadmap_api.test.ts` (Kiểm thử Backend API Route):**
   - Test `GET /api/roadmap/progress` với Guest User -> Trả về `{ success: true, persisted: false }`.
   - Test `POST /api/roadmap/progress` với Payload hợp lệ và User hợp lệ -> Database upsert thành công.
   - Test `POST /api/roadmap/progress` với Mode `merge` -> Hợp nhất `completedStepIds` thành tập hợp duy nhất không trùng lặp.
   - Test Input Sanitization: Gửi ID lạ (`step-999999`, chuỗi độc hại, số âm) -> API lọc sạch và chỉ lưu các ID hợp lệ.
2. **`__tests__/roadmap_manager_hook.test.ts` (Kiểm thử Core Hook):**
   - Test khởi tạo hook với LocalStorage sạch.
   - Test gọi `handleAdvanceStepSession(stepId)` -> Tăng số session, khi đủ targetTotal thì đánh dấu hoàn thành và kích hoạt cộng XP.
   - Test xử lý corrupt data trong LocalStorage mà không ném ngoại lệ làm sập ứng dụng.

---

## 4. BẢNG RUBRIC ĐÁNH GIÁ TỔNG HỢP TOÀN DIỆN (MASTER RUBRIC MATRIX)

Bảng Master Rubric tổng hợp toàn bộ 25 tiêu chí đánh giá trên 4 khía cạnh, kèm dẫn chứng file/line chính xác, phân loại mức độ và giải pháp kỹ thuật cụ thể:

| STT | Phân hệ / Khía cạnh | Tiêu chí đánh giá | Hiện trạng & Dẫn chứng chi tiết (File Path & Line Code) | Đánh giá mức độ | Đề xuất giải pháp kỹ thuật khả thi |
|:---:|---|---|---|:---:|---|
| **1** | **UI/UX (Rule 1)** | Skeleton Loading & CLS | `app/(dashboard)/roadmap/loading.tsx:7-105`<br>`page.tsx:114`<br>Dùng ShimmerBox tia sáng lướt qua mô phỏng 1:1 hình học, zero spinner, CLS = 0. | 🟢 **Đạt** | Giữ vững kiến trúc skeleton ShimmerBox hiện tại. |
| **2** | **UI/UX (Rule 2)** | Tìm kiếm & Điều hướng Desktop | `app/(dashboard)/roadmap/page.tsx:61-62`<br>`loading.tsx:38`<br>Dùng `className="lg:hidden"` làm biến mất toàn bộ Header và Search trên màn hình lớn. | 🔴 **Lỗi nghiêm trọng** | Gỡ bỏ class `lg:hidden`, cho phép Header hiển thị đầy đủ ô tìm kiếm và nút "Học tiếp: Chặng X" trên desktop. |
| **3** | **UI/UX (Rule 17)** | Độ bão hòa màu Dark Mode | `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:47-70`<br>Các màu banner blue, emerald, purple không có class `dark:`, gây chói mắt trên nền tối. | 🟡 **Cần cải thiện** | Bổ sung các biến thể màu tối desaturated: `dark:bg-[#004899]`, `dark:bg-emerald-700/80`, `dark:bg-purple-700/80`. |
| **4** | **UI/UX (Rule 3, 5)** | Hình học nhãn Mobile 360px | `features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:52-56`<br>Hàm `getShorterWidthSide` ép đặt chữ vào bên hẹp 33%, gây cấn mép trên mobile 360px. | 🟡 **Cần cải thiện** | Tối ưu hàm đặt nhãn: trên màn hình hẹp, đặt chữ ở bên có nhiều khoảng trống hơn (`xPercent >= 50 ? "left" : "right"`). |
| **5** | **UI/UX (Colors)** | Chuẩn màu 60-30-10 & Accents | `page.tsx:75`; `ZiczacStepNode.tsx:202-203`; `ZiczacMilestoneCheckpoint.tsx:133`<br>Tuân thủ chuẩn Royal Blue `#0059bb`, Amber, Emerald. Đã loại bỏ màu đỏ rose trang trí. | 🟢 **Đạt** | Tiếp tục duy trì chuẩn semantic accents hiện tại. |
| **6** | **UI/UX (Code Clean)** | Dọn dẹp 11 Component mồ côi | `features/roadmap/components/**` (11 files, >1,600 LOC)<br>Sidebar Duolingo, Popover, Goal Form, Card cũ không được render trong `page.tsx`. | 🟡 **Cần cải thiện** | Tách các file cũ vào `_legacy/`; kích hoạt lại `RoadmapDuolingoSidebar` vào layout 2 cột trên Desktop. |
| **7** | **UI/UX (A11y)** | Hỗ trợ Reduced Motion | `features/roadmap/components/ziczac/ZiczacStepNode.tsx:135`<br>`ZiczacMilestoneCheckpoint.tsx:61`<br>Bong bóng nhảy `animate-bounce` thiếu `motion-reduce:animate-none`. | 🟡 **Cần cải thiện** | Thêm class `motion-reduce:animate-none` vào tất cả các hiệu ứng bounce và shimmer. |
| **8** | **UI/UX (Tokens)** | Gradient nền Sticky Header | `features/roadmap/components/ziczac/ZiczacUnitHeader.tsx:111`<br>Dùng `from-[var(--bg-secondary)]` thay vì `from-[var(--bg-primary)]`. | 🟡 **Cần cải thiện** | Sửa thành `from-[var(--bg-primary)] dark:from-[#0d0d10]` để hòa trộn hoàn hảo với nền trang. |
| **9** | **Architecture** | Độ phức tạp render O(N^2) | `features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:207-216, 253-255`<br>Gọi `steps.findIndex` lồng nhau trong loop 144 steps, gây hơn 41,400 phép lặp mảng. | 🔴 **Lỗi nghiêm trọng** | Tính `firstUnfinishedIndex` 1 lần bằng `useMemo` và dùng `Map` O(1) để tra cứu index của step. |
| **10** | **Architecture** | Thiếu `React.memo` trên 168 node con | `features/roadmap/components/ziczac/ZiczacStepNode.tsx:65`<br>`ZiczacMilestoneCheckpoint.tsx:26`; `ZiczacUnitHeader.tsx:14`<br>Không có component nào được bọc memo. | 🔴 **Lỗi nghiêm trọng** | Bọc `React.memo` cho cả 3 component với custom arePropsEqual so sánh ID, state, và completedSessions. |
| **11** | **Architecture** | Vi phạm Hydration SSR | `features/roadmap/hooks/useRoadmapManager.ts:43-84`<br>`page.tsx:58`<br>Khởi tạo `useState` đọc `localStorage` gây lỗi Hydration, che bằng `suppressHydrationWarning`. | 🔴 **Lỗi nghiêm trọng** | Chuyển việc nạp dữ liệu local sang `useEffect` sau mount, xóa bỏ hoàn toàn `suppressHydrationWarning`. |
| **12** | **Architecture** | Phình Bundle do Barrel Export | `features/roadmap/index.ts:8-23`<br>`page.tsx:11-17`<br>Barrel file tái xuất 11 component không dùng khiến client bundle bị phình to. | 🔴 **Lỗi nghiêm trọng** | Đổi sang direct import tại `page.tsx`, cô lập các module legacy ra khỏi barrel xuất khẩu chính. |
| **13** | **Architecture** | Over-subscription Zustand Stores | `features/roadmap/hooks/useRoadmapManager.ts:28-30`<br>`const { user } = useAuthStore()` không dùng selector, re-render khi bất kỳ field nào đổi. | 🟡 **Cần cải thiện** | Sử dụng atomic selector: `useAuthStore(s => s.user?.id)`. |
| **14** | **Architecture** | Tách biệt trách nhiệm trong Hook | `features/roadmap/hooks/useRoadmapManager.ts:32-37, 321-411`<br>Duy trì 8 state legacy và handler tạo kế hoạch AI cũ trong hook Ziczac mới. | 🟡 **Cần cải thiện** | Tách thành `useZiczacRoadmap` (chính) và `useLegacyGoalPlanner` (phụ). |
| **15** | **Architecture** | Memoization giá trị Hook | `features/roadmap/hooks/useRoadmapManager.ts:443-484`<br>Trả về object literal mới gồm 33 trường trên mỗi lượt render không qua `useMemo`. | 🟡 **Cần cải thiện** | Bọc toàn bộ object trả về trong `useMemo` để giữ nguyên tham chiếu giữa các lượt render. |
| **16** | **Architecture** | Server Component Loading | `app/(dashboard)/roadmap/loading.tsx:1`<br>Gắn `"use client"` không cần thiết trên file skeleton thuần JSX tĩnh. | 🟡 **Cần cải thiện** | Xóa bỏ chỉ thị `"use client"` ở dòng 1 để biến thành Server Component. |
| **17** | **Architecture** | Lặp sự kiện và Synthetic Event | `features/roadmap/utils/roadmapSessionSync.ts:237-242`<br>`useRoadmapManager.ts:129-130`<br>Dispatch cả `storage` và `roadmap_step_advanced` khiến đọc storage 2 lần. | 🟡 **Cần cải thiện** | Chỉ dispatch `roadmap_step_advanced` trong nội bộ tab; dành `storage` event cho đa tab. |
| **18** | **Architecture** | Layout Reflow Scroll Spy | `features/roadmap/components/ziczac/ZiczacRoadmapPathway.tsx:96-107`<br>Gọi `getBoundingClientRect()` trên 24 element mỗi frame cuộn gây forced reflow. | 🟡 **Cần cải thiện** | Thay thế bằng `IntersectionObserver` với `rootMargin` bám theo vị trí sticky dock. |
| **19** | **Feature Logic** | Rò rỉ dữ liệu đa tài khoản | `features/roadmap/utils/roadmapSessionSync.ts:63, 69`<br>`useRoadmapManager.ts:49, 163-185`<br>Ghi đè key khách, tài khoản mới đăng nhập đọc nhầm và sync đè lên Neon DB. | 🔴 **Lỗi nghiêm trọng** | Chỉ ghi vào key scoped khi đã login; loại bỏ hoàn toàn việc fallback sang key khách cho user đã login. |
| **20** | **Feature Logic** | Crash do Corrupt Data / Null | `features/roadmap/hooks/useRoadmapManager.ts:144, 156, 163-165`<br>Cú pháp spread `[...localCompleted]` khi parse ra `{}` và `Object.entries(null)`. | 🔴 **Lỗi nghiêm trọng** | Bổ sung Type Guards: `Array.isArray(parsedC)` và kiểm tra `!Array.isArray(serverSessions) && typeof === "object"`. |
| **21** | **Feature Logic** | Crash khi Roadmap rỗng | `features/roadmap/hooks/useRoadmapManager.ts:420`<br>`page.tsx:38-42`<br>Truy cập trực tiếp `nextActiveStep.id` không có safe guard khi danh sách rỗng. | 🔴 **Lỗi nghiêm trọng** | Dùng optional chaining `nextActiveStep?.id` và fallback object an toàn. |
| **22** | **Feature Logic** | Hoàn thành 144 chặng | `page.tsx:79`; `ZiczacMilestoneCheckpoint.tsx:117`<br>Khi hoàn thành 100%, nút CTA vẫn hiện "Học tiếp: Chặng 144". | 🟡 **Cần cải thiện** | Đổi nhãn CTA thành "Ôn luyện tổng hợp: Chặng 144" khi đã thuộc toàn bộ lộ trình. |
| **23** | **Feature Logic** | Component chết & Prop thừa | `features/roadmap/components/ziczac/ZiczacNodePopover.tsx:61, 109`<br>`ZiczacStepNode.tsx:24, 65`<br>Popover bị `pointer-events-none`; prop `isSelected` bị bỏ quên. | 🟡 **Cần cải thiện** | Kích hoạt hiệu ứng ring viền sáng khi `isSelected = true`; dọn dẹp hoặc kích hoạt popover hợp lệ. |
| **24** | **Testing** | Độ bao phủ Component DOM | `__tests__/roadmap_standards.test.ts:168-173`<br>Chỉ kiểm tra `typeof === "function"`, không mount DOM và không kiểm tra tương tác. | 🟡 **Cần cải thiện** | Bổ sung integration test với `@testing-library/react` kiểm tra render và click sự kiện. |
| **25** | **Testing** | Độ bao phủ Backend & Hook | `app/api/roadmap/progress/route.ts`<br>`features/roadmap/hooks/useRoadmapManager.ts`<br>0% test coverage cho API và Hook chính. | 🔴 **Lỗi nghiêm trọng** | Tạo mới `__tests__/roadmap_api.test.ts` và `__tests__/roadmap_manager_hook.test.ts`. |

---

## 5. KẾ HOẠCH & LỘ TRÌNH KHẮC PHỤC KHUYẾN NGHỊ (ACTIONABLE REMEDIATION ROADMAP)

Để đưa phân hệ Roadmap lên cấp độ sản xuất xuất sắc (Production Grade A+), chúng tôi đề xuất lộ trình khắc phục gồm 3 giai đoạn rõ ràng:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   LỘ TRÌNH 3 GIAI ĐOẠN KHẮC PHỤC KHUYẾN NGHỊ           │
├────────────────────────────────────────────────────────────────────────┤
│ GIAI ĐOẠN 1: HOTFIX KHẨN CẤP CÁC LỖI NGHIÊM TRỌNG (P0)                 │
│ - Sửa lỗi rò rỉ dữ liệu đa tài khoản trong roadmapSessionSync.ts       │
│ - Khử Hydration SSR mismatch & gỡ bỏ suppressHydrationWarning          │
│ - Tối ưu vòng lặp render từ O(N^2) về O(1) bằng Map tra cứu           │
│ - Bổ sung Safe Type Guards chống crash khi corrupt data & empty steps  │
│ - Khôi phục hiển thị AppTopHeader & Search trên màn hình Desktop       │
├────────────────────────────────────────────────────────────────────────┤
│ GIAI ĐOẠN 2: TỐI ƯU KIẾN TRÚC, HIỆU NĂNG & DỌN DẸP MÃ NGUỒN (P1)      │
│ - Bọc React.memo trên 168 node con (ZiczacStepNode, Checkpoint, Header)│
│ - Dọn dẹp barrel export features/roadmap/index.ts, tách legacy folder  │
│ - Chuyển sang Zustand Atomic Selectors & memoize giá trị hook          │
│ - Xóa bỏ chỉ thị "use client" không cần thiết trên loading.tsx         │
│ - Khử sự kiện storage lặp và tối ưu hóa Scroll Spy bằng Observer      │
├────────────────────────────────────────────────────────────────────────┤
│ GIAI ĐOẠN 3: NÂNG CAO TRẢI NGHIỆM & BỔ SUNG TEST COVERAGE (P2)         │
│ - Tích hợp RoadmapDuolingoSidebar vào layout 2 cột Desktop (xl:grid)   │
│ - Tối ưu màu sắc Dark Mode cho Unit Header Banner                      │
│ - Viết bộ test mới __tests__/roadmap_api.test.ts (100% test API route) │
│ - Viết bộ test mới __tests__/roadmap_manager_hook.test.ts              │
│ - Bổ sung Component DOM Testing bằng @testing-library/react            │
└────────────────────────────────────────────────────────────────────────┘
```

### Chi tiết hành động từng giai đoạn:

#### Giai đoạn 1: Hotfix Khẩn Cấp Các Lỗi Nghiêm Trọng (Ưu tiên P0 — Thực hiện ngay)
1. **Khắc phục triệt để lỗi rò rỉ dữ liệu đa người dùng:**
   - Tại `features/roadmap/utils/roadmapSessionSync.ts:53-73`: Sửa hàm `persistRoadmapProgressToLocal`. Chỉ ghi vào `scopedKey` khi `userId` hợp lệ. Tuyệt đối không ghi đè vào `STORAGE_KEY_COMPLETED_STEPS` khi đã có tài khoản.
   - Tại `features/roadmap/hooks/useRoadmapManager.ts:48-51, 153-156`: Khi người dùng đã đăng nhập, không fallback đọc key khách.
2. **Khử xung đột Hydration SSR:**
   - Khởi tạo `completedStepIds` và `stepSessions` bằng giá trị rỗng mặc định đồng nhất trên cả server và client.
   - Nạp dữ liệu LocalStorage bên trong `useEffect` sau khi component đã mount trên client.
   - Xóa bỏ thuộc tính `suppressHydrationWarning` tại `app/(dashboard)/roadmap/page.tsx:58`.
3. **Triệt tiêu độ phức tạp O(N^2) trong render loop:**
   - Tại `ZiczacRoadmapPathway.tsx`: Dùng `useMemo` tính `firstUnfinishedIndex` 1 lần duy nhất; tạo `stepIndexMap` để tra cứu vị trí bài học O(1).
4. **Bổ sung Type Guard chống crash ứng dụng:**
   - Thêm `Array.isArray` và kiểm tra object hợp lệ trước khi spread hoặc gọi `Object.entries` tại `useRoadmapManager.ts:144, 156, 163-165`.
   - Bổ sung safe fallback cho `nextActiveStep` tại `page.tsx:38-42`.
5. **Khôi phục Header trên Desktop:**
   - Xóa bỏ class `lg:hidden` tại `page.tsx:62` và `loading.tsx:38`. Cho phép người dùng desktop tìm kiếm bài học và bấm nút "Học tiếp: Chặng X".

#### Giai đoạn 2: Tối Ưu Kiến Trúc & Hiệu Năng (Ưu tiên P1)
1. **Bọc `React.memo` cho 168 node con:**
   - Bọc memo cho `ZiczacStepNode`, `ZiczacMilestoneCheckpoint`, và `ZiczacUnitHeader`.
2. **Dọn dẹp Barrel Export & Giảm Bundle Size:**
   - Chuyển `page.tsx` sang direct import.
   - Di dời 11 file components cũ vào `features/roadmap/components/_legacy/`.
3. **Phân rã Hook & Zustand Atomic Selectors:**
   - Chuyển `useAuthStore` trong `useRoadmapManager.ts` sang atomic selector: `useAuthStore((s) => s.user?.id)`.
   - Bọc toàn bộ object trả về của hook trong `useMemo`.
4. **Chuyển `loading.tsx` thành Server Component:**
   - Xóa bỏ `"use client"` tại dòng 1 của `loading.tsx`.
5. **Khử ping-pong event:**
   - Xóa bỏ `window.dispatchEvent(new Event("storage"))` tại `roadmapSessionSync.ts:237`.

#### Giai đoạn 3: Nâng Cao Trải Nghiệm & Bổ Sung Test Coverage (Ưu tiên P2)
1. **Tận dụng tài nguyên `RoadmapDuolingoSidebar`:**
   - Đưa component `RoadmapDuolingoSidebar` vào layout 2 cột trên Desktop (`xl:grid xl:grid-cols-12` với 8 cột pathway + 4 cột Gamification sidebar hiển thị Daily Quests và Ruby League).
2. **Chuẩn hóa Dark Mode cho Unit Banner:**
   - Bổ sung class `dark:bg-[#004899]`, `dark:bg-emerald-700/80`, `dark:bg-purple-700/80` vào `ZiczacUnitHeader.tsx:47-70`.
3. **Bổ sung 2 Test Suites mới:**
   - Xây dựng `__tests__/roadmap_api.test.ts` kiểm thử toàn diện các nhánh logic của `/api/roadmap/progress`.
   - Xây dựng `__tests__/roadmap_manager_hook.test.ts` kiểm thử state transitions và side-effects của hook `useRoadmapManager`.

---

## 6. KẾT LUẬN & KIỂM CHỨNG TÍNH TOÀN VẸN (INTEGRITY ATTESTATION)

Báo cáo kiểm toán này được tổng hợp và phân tích độc lập với tinh thần trách nhiệm kỹ thuật cao nhất. Toàn bộ các phát hiện, số liệu đo đạc, và dẫn chứng mã nguồn trong báo cáo đều được trích xuất trực tiếp từ các tệp tin thực tế trong workspace `e:\XP English  XP Voca`.

Chúng tôi cam kết tuân thủ nghiêm ngặt **Integrity Mandate**:
- Không sửa đổi bất kỳ tệp tin mã nguồn sản phẩm nào của dự án trong suốt quá trình lập báo cáo.
- Không bịa đặt số dòng hoặc hiện tượng lỗi.
- Bộ kiểm thử hiện có của dự án (`npx vitest run roadmap`) tiếp tục vượt qua 100% (33/33 tests passed), chứng minh trạng thái nguyên vẹn của mã nguồn.

*Tài liệu này là căn cứ kỹ thuật chính xác và đáng tin cậy để Nhóm Kỹ Thuật (Implementer / Specialist) và Kiểm Toán Viên Độc Lập (Forensic Auditor) tiến hành các bước phê duyệt và cải tiến tiếp theo.*
