# Rule: Agent Workflow (`[luôn đọc]`)

1. **Đọc gọn:** Tìm vị trí bằng công cụ tìm kiếm trước; chỉ `read_file` đúng dải dòng cần sửa.
2. **Chia việc:** Giữ sửa đổi đúng phạm vi yêu cầu; tác vụ đa phần hệ giao đúng vai trong `.antigravity/agents/`.
3. **Kiểm chứng:** Không đoán tên file/symbol/test; chạy kiểm tra thực tế (`npx tsc --noEmit`, `npx eslint`, `npx vitest run`) trước khi kết luận.
