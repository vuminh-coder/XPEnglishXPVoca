# Policy: Database Query Performance & Caching Standard

> **`[khi sắp ghi file / sửa backend]`** — Quy chuẩn hiệu năng truy vấn Prisma / Neon PostgreSQL & bộ nhớ đệm đa tầng từ `README.md`.

---

## 1. Golden Rule & 8 Optimization Layers
> **Workflow bắt buộc:** $\text{MEASURE} \rightarrow \text{UNDERSTAND} \rightarrow \text{EXPLAIN} \rightarrow \text{IDENTIFY BOTTLENECK} \rightarrow \text{OPTIMIZE} \rightarrow \text{BENCHMARK} \rightarrow \text{VERIFY} \rightarrow \text{MONITOR}$

1. **Level 1 — Query & Logic:** Chỉ định rõ `select` cho cột cần dùng (cấm `SELECT *` / over-fetching trên bảng lớn), loại bỏ N+1, lọc sớm trên trường đánh index (sargability), bounded pagination (`take`), không waterfall tuần tự (`Promise.all()` cho truy vấn độc lập).
2. **Level 2 — Index Strategy:** Tận dụng chỉ mục hiện có và Composite Indexes (`@@index([orderIndex])`, `@@index([level, orderIndex])`, `@@index([category, orderIndex])`, `@@index([planId, date])`, `@@index([userId, status])`).
3. **Level 3 — Schema & Aggregation:** Dùng phép đếm vô hướng trực tiếp trong PostgreSQL (`SELECT COUNT(*)::int ... HAVING SUM(...) > ...`) thay vì tải toàn bộ user về Node.js RAM để tính thứ hạng.
4. **Level 4 — Connection Pool & Engine:** Giảm checkout kết nối Neon PgBouncer (mục tiêu gộp 6 truy vấn thành **1 Single Root Query**); bọc truy vấn bằng `safeDbExecute` chống cold-start timeout.
5. **Level 5 — Cache Layer:** `MemoryCache` (tối đa `500` entries, tự loại 20% kiểu LRU khi đầy) kèm vô hiệu hóa chủ động (`invalidateDashboardCache(userId)`, `invalidateAnalyticsCache(userId)`).

---

## 2. Mẫu Báo Cáo Tối Ưu Hóa (Khi Audit Truy Vấn Chậm)
Khi kiểm toán hoặc tối ưu truy vấn nặng, báo cáo ngắn gọn theo khung:
`Problem` -> `Root Cause` -> `Before` -> `Optimization Implemented` -> `After` -> `Trade-offs & Verification`.

*Master Rule:* Tuyệt đối ưu tiên **đo lường thực tế (`EXPLAIN ANALYZE` / thời gian phản hồi)** trước khi tối ưu suy đoán; kết quả đúng phải đi trước tốc độ.

---

## 3. Quy Tắc Thực Thi Cụ Thể Theo Endpoint
- **Dashboard (`/api/dashboard/overview`):** Single Root Query + **In-Flight Request Coalescing** qua `inFlightOverviewMap` (`X-Cache: IN_FLIGHT_COALESCED`) triệt tiêu Cache Stampede + **Contiguous Index Range Scan** (`date: { gte: minDateStr, lte: maxDateStr }` thay `OR` lồng nhau) + `take: 7` cho `dailyTasks`. MemoryCache TTL **`30s`**.
- **Analytics (`/api/user/analytics`):** Single Root Query trên `Profile` + Scalar Rank Count + `select: { skill, date, minutes, xpEarned }` cho `dailySkillPractices`. TTL **`60s`**.
- **Leaderboard (`/api/leaderboard`) & Exams (`/api/exams`):** Bounded `take <= 50`, Selective Projection loại bỏ nội dung câu hỏi/bài đọc ở danh sách tổng quan. TTL **`60s`**.
- **Listening Catalog & Detail (`/api/listening/lessons*`):** Danh mục bỏ `transcript` nặng (giảm 98% JSON size, từ ~2.5MB xuống ~35KB); chi tiết bài học dùng MemoryCache TTL **`300s`** (vô hiệu hóa ngay khi cập nhật/reset `/api/listening/progress`). Transaction ACID `prisma.$transaction` cho cập nhật tiến độ + XP + `DailySkillPractice`.
- **Vocabulary (`/api/vocabulary*`):** TTL **`30s`**, selective fields trên từ điển & SM-2 (`interval, easeFactor, repetitions, proficiency`).

---

## 4. Client 2-Tier SWR, Rollback & Múi Giờ
- **Tier 1 (Zustand RAM Stores):** `useDashboardStore`, `useUserStore`, `useVocabularyStore`, `videoStore`, `gameCatalogStore` cho điều hướng `0ms` không reload.
- **Tier 2 (Browser Storage SWR):** Hydrate dữ liệu từ `localStorage`/`sessionStorage` (trong `useEffect` hoặc sau guard SSR an toàn) rồi đối soát ngầm với API; riêng URL có `?id=` (Listening/Shadowing) dùng `resolveCanonicalLessonId` ngay từ Frame 0 và không gắn `lessonsList` vào dependency `useEffect` tải chi tiết (chống Double Network Fetch).
- **Tier 3 (Serverless `sharedStore`):** Upstash Redis với fallback Prisma `EphemeralState` giúp chia sẻ rate-limit/state bền vững giữa các serverless instances.
- **Optimistic UI Snapshot & Rollback:** Mọi thao tác cập nhật lạc quan (Điểm danh, Nhận thưởng Quest, Thích/Đăng bài) bắt buộc chụp snapshot state trước khi gọi API và tự rollback nguyên trạng nếu API thất bại.
- **Chuẩn Múi Giờ:** Mọi ranh giới ngày cho Streak, Check-in, Daily Quests và SM-2 Review bắt buộc dùng `shared/utils/dateUtils.ts` theo múi giờ **`Asia/Ho_Chi_Minh`**.
