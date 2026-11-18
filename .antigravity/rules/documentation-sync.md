# Rule: Modular Documentation Auto-Update

Khi thêm, sửa hoặc xóa bất kỳ trang (`app/`), API route (`app/api/`), tính năng (`features/`) hoặc design token nào trong kho mã nguồn:

1. **Không làm phình file `README.md` ở thư mục gốc**:
   - File `README.md` ở thư mục gốc chỉ giữ vai trò trang tổng quan ngắn gọn (< 250 dòng) và mục lục liên kết tới `.antigravity/`.
2. **Cập nhật đúng file tham chiếu chuyên biệt trong `.antigravity/references/`**:
   - Thay đổi trang / route Frontend -> Cập nhật `.antigravity/references/routes-directory.md`.
   - Thay đổi API Backend -> Cập nhật `.antigravity/references/api-endpoints.md`.
   - Thay đổi Design Tokens / Màu sắc / Bo góc -> Cập nhật `.antigravity/references/design-tokens.md`.
   - Thay đổi kiến trúc tính năng hoặc UI/UX từng phân hệ -> Cập nhật `.antigravity/references/feature-modules.md`.
