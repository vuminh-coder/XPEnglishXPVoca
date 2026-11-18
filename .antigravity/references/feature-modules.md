# Kiến Trúc Các Phân Hệ Cốt Lõi (`.antigravity/references/feature-modules.md`)

## 1. Bảng Điều Khiển Học Tập (`/dashboard` & `features/dashboard/`)
- **Kiến trúc Custom Hooks & `React.memo`**:
  - `useDashboardOverview.ts`: Quản lý SWR cache `localStorage`, đồng bộ `/api/dashboard/overview` và tự động rollback Optimistic UI khi API điểm danh hoặc nhận thưởng báo lỗi (`M08`).
  - `useDashboardLeaderboard.ts` & `useActiveRoadmapMission.ts`: Đồng bộ bảng xếp hạng và tiến độ lộ trình thực tế (`readRoadmapProgressFromLocal`).
  - Toàn bộ 8 widget được bọc trong `React.memo` và `DashboardWidgetErrorBoundary.tsx`; trạng thái gõ câu hỏi AI được cô lập hoàn toàn bên trong `DashboardAiTutorWidget.tsx`.
- **Khối Lớn Không Viền Trên Nền Giấy Ấm (Đồng bộ phong cách `/analytics`)**:
  - `DashboardHeroGreeting.tsx`: Đặt trực tiếp trên nền `#fffefb` (`dark:bg-slate-950`), loại bỏ card viền/đổ bóng bao quanh và vạch chia ngang thừa; dải 4 chỉ số dùng `lg:divide-x`, icon `rounded-xl` và cỡ số `text-lg sm:text-xl font-black` đồng nhất với `AnalyticsMetricsBar`.
  - `DashboardMissionDeck.tsx`: Loại bỏ viền `border` bao ngoài khối gradient Royal Blue.
  - `DashboardSkillChartCard.tsx` & `DashboardAiTutorWidget.tsx`: Khối biểu đồ, thanh gợi ý luyện tập và vùng phản hồi/loading của AI Tutor bên trong Bento card dùng nền sắc độ nhẹ (`bg-slate-50/80 dark:bg-slate-950/70 rounded-xl`) không viền/đổ bóng lồng nhau.
  - `DashboardQuickActionsGrid.tsx`: Bỏ card viền/đổ bóng bao quanh ở cả chế độ `inline` (Desktop `flex-1 auto-rows-fr`) và `full` (Mobile/Tablet), giữ tiêu đề đường kẻ mảnh và 4 ô phím tắt nền sắc độ nhẹ không viền (`bg-slate-100/75 dark:bg-slate-900/75`); đồng bộ 1:1 với `app/(dashboard)/dashboard/loading.tsx` (`0px CLS` kể cả kích thước `ShimmerCircle`).
- **Khối Nhiệm Vụ Hôm Nay (`DashboardDailyQuestsCard.tsx`)**:
  - 5 dòng nhiệm vụ phân bổ cân đối với chiều cao khớp khít cột bên trái (`flex-1 h-full`).
  - Chân thẻ tích hợp nhãn `Tiến độ nhiệm vụ ngày — X/5 hoàn thành` và **Thanh tiến độ 5 đoạn (`grid-cols-5`)** tự động bật sáng màu icon tương ứng của từng nhiệm vụ hoàn thành từ trái sang phải.

## 2. Lộ Trình 24 Unit S-Curve (`/roadmap` & `features/roadmap/`)
- **Đồng bộ 2 chiều Server + Local (`roadmapSessionSync.ts`)**:
  - Phân lập khóa `localStorage` nghiêm ngặt theo `userId` (`isAuthenticatedRoadmapUser`), đồng bộ tự động với `/api/roadmap/progress`.
- **Thanh tìm kiếm & Học tiếp nội tuyến trên Desktop**:
  - Ẩn `AppTopHeader` trên Desktop (`lg:hidden`), hiển thị thanh công cụ tìm kiếm Unit/Chặng và nút `"Học tiếp: Chặng X"` ngay trên đỉnh trang Desktop.
  - Tính toán Unit đang xem bằng thuật toán nhị phân `O(log N)` (`unitScrollSpy.ts`).

## 3. Studio Luyện Nghe Dictation & Luyện Nói Shadowing (`/study/dictation` & `/study/shadowing`)
- **Khung từ 1 hàng ngang & Cuộn ngang cô lập (`0px window.scrollY`)**:
  - Sử dụng `container.scrollTo({ left })` thay vì `scrollIntoView()` để tự động trượt đón từ tiếp theo mà không làm giật cuộn khung nhìn trang chính.
- **Hệ thống bóc tách phụ đề YouTube đa tầng (`youtubeTrackExtractor.ts` & `subtitleNormalizer.ts`)**:
  - Khám phá phụ đề qua nhiều Innertube client + Same-Origin Proxy (`/api/youtube/subtitles/proxy`), khử trùng lặp rolling ASR và tuân thủ tuyệt đối chính sách không tự bịa phụ đề.

## 4. Gia Sư AI 1-on-1 & Hội Thoại Tình Huống (`/ai/tutor` & `/ai/conversation`)
- **Từ điển 1-chạm (`deepDictionary.ts`)**: Tự động đưa từ chia số nhiều/động từ về từ gốc để tra phiên âm IPA và nghĩa tiếng Việt chính xác.
- **Khớp đáy `0px Delta` & `0px CLS`**: Giữ cố định chiều cao khung chat và thanh nhập liệu cả khi thu âm và phát âm.
