# Policy: Database Query Performance & Caching Standard

## 1. Prisma Query Rules
- **No Over-fetching**: Luôn chỉ định rõ `select` cho các trường cần thiết, không dùng `findMany()` mặc định trên bảng lớn.
- **No Sequential Waterfalls**: Sử dụng `Promise.all()` cho các truy vấn độc lập (ví dụ trong `/api/dashboard/overview`).
- **Bounded Lists**: Mọi truy vấn danh sách phải có `take` giới hạn hợp lý và sắp xếp qua cột có đánh chỉ mục (`@@index`).

## 2. Multi-Tier Caching & Optimistic UI
- **Tier 1 (In-Memory Zustand Store)**: `useDashboardStore`, `useUserStore`, `useVocabularyStore` giữ trạng thái RAM 0ms khi chuyển trang.
- **Tier 2 (Browser Storage SWR)**: `localStorage` / `sessionStorage` hiển thị dữ liệu tức thì ở Frame 0 và đồng bộ ngầm từ API.
- **Tier 3 (Serverless Shared Store)**: `sharedStore` (Upstash Redis / Prisma `EphemeralState` fallback) lưu trữ trạng thái dùng chung giữa các serverless instances.
- **Optimistic Rollback**: Mọi thao tác Optimistic UI (Điểm danh, Nhận thưởng nhiệm vụ) bắt buộc chụp snapshot trước khi cập nhật và tự động hoàn tác (rollback) nếu API trả lỗi.
