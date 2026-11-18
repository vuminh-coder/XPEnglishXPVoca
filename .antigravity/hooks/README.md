# Lifecycle Hooks (`.antigravity/hooks`)

Thư mục này chứa cấu hình Lifecycle Hooks (`hooks.json`) cho Antigravity Agent.

## Các Sự Kiện Hỗ Trợ
- `SessionStart`: Chạy 1 lần khi bắt đầu phiên hội thoại mới.
- `PreToolUse`: Chạy trước khi công cụ (`run_command`, `edit_file`, `write_file`) thực thi.
- `PostToolUse`: Chạy sau khi công cụ hoàn tất (ví dụ: kiểm tra linter hoặc type-check).
- `Stop`: Chạy khi vòng lặp thực thi kết thúc.

> [!NOTE]
> Để bật một hook trên toàn workspace, đặt `"enabled": true` và sao chép hoặc liên kết `hooks.json` vào `.agents/hooks.json`.
