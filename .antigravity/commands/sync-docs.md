# Command: Sync Modular Documentation (`/sync-docs`)

> **`[khi bạn gõ lệnh]`** — Đồng bộ Sổ tay `.antigravity/` mà không làm phình `README.md` gốc hay tầng `[luôn đọc]` (`rules/`).

## Quy Trình Thực Hiện
1. **Giữ tầng `[luôn đọc]` (`rules/`) tối giản:**
   - Chỉ đặt nguyên tắc cốt lõi ngắn gọn trong `.antigravity/rules/{agent,code,docs}/`.
   - Không dán bảng liệt kê dài hay chi tiết triển khai vào `rules/`.
2. **Giữ `README.md` gốc ngắn gọn (`< 250` dòng):**
   - Chỉ giữ tổng quan, kiến trúc cây thư mục cao cấp, lệnh dev nhanh và liên kết trỏ vào `.antigravity/`.
3. **Cập nhật đúng tài liệu `[khi cần tra]` & `[khi sắp ghi file]`:**
   - Route / Page / Redirect -> `.antigravity/references/routes-directory.md`
   - API Route -> `.antigravity/references/api-endpoints.md`
   - UI 20 Rules / Responsive / A11y -> `.antigravity/references/ui-ux-guidelines.md`
   - Design Tokens / CSS Tiers / NavTabs -> `.antigravity/references/design-tokens.md`
   - Tính năng & Học liệu -> `.antigravity/references/feature-modules.md`
   - Kiến trúc, Stack, Roadmap -> `.antigravity/references/architecture-and-roadmap.md`
   - Database / Cache / Security / File Safety -> `.antigravity/policies/*`
4. **Kiểm tra liên kết:** Xác nhận mọi đường dẫn Markdown trong `.antigravity/README.md`, `README.md` và `.agents/AGENTS.md` đều tồn tại thật trên đĩa.
