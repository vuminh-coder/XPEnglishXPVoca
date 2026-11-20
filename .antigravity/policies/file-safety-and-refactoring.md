# Policy: File Safety, Refactoring & Deletion Guardrails

> **`[khi sắp ghi file / xoá file]`** — Quy định an toàn khi tạo mới, sửa đổi cấu trúc, di chuyển hoặc xoá file trong dự án.

---

## 1. An Toàn Trước Khi Xoá hoặc Hợp Nhất File / Route
- **Kiểm tra Caller Toàn Cục Trước Khi Xoá:** Trước khi xoá bất kỳ component, util, CSS file hoặc API route nào, bắt buộc chạy `rg` tìm toàn bộ nơi `import` hoặc gọi HTTP trên toàn repo (`app/`, `features/`, `shared/`, `stores/`, `__tests__/`, `tests/`).
- **Hợp Nhất Route Qua Redirect `308`:** Khi gộp hoặc đổi đường dẫn trang công khai (như `/study/listening` -> `/study/dictation`, `/study/plan` -> `/analytics`, `/leaderboard` -> `/community/leaderboard`), thêm bản ghi `permanent: true` trong `next.config.ts` thay vì xoá thẳng làm gãy liên kết cũ.
- **Bảo Toàn Dữ Liệu Học Liệu Độc Nhất (`0` Duplicate Sentences):** Không ghi đè hàng loạt kho câu thoại Listening/Shadowing (`1.285+` câu độc nhất), Reading Passages (`passage_r1..40`), hay Exam Bank (`39` đề) nếu chưa chạy lại các bộ test kiểm định (`data_uniqueness.test.ts`, `exam_bank_audit.test.ts`).

---

## 2. An Toàn Khi Sửa Code, CSS & Comments
- **Bảo Toàn Comment & Docstrings:** Giữ nguyên các comment/docstring hiện có không liên quan tới phần sửa; chỉ cập nhật những chỗ thay đổi hành vi thực sự.
- **Tách CSS & Kiểm Chứng AST:** Khi sửa các tầng trong `app/styles/`, giữ nguyên thứ tự `@import` trong `app/globals.css` và chạy `node scripts/verify_css_parity.js` để đảm bảo 0 rule bị rơi rớt.
- **Không Bỏ Quên Đồng Bộ `loading.tsx`:** Khi đổi bố cục lưới, padding hay header của `page.tsx`, cập nhật đồng bộ `loading.tsx` cùng thư mục để giữ `0px CLS`.
- **Cô Lập File Nháp:** Tuyệt đối không ghi file tạm ra Desktop hay root workspace; mọi file log/scratch đưa vào artifact directory của hội thoại hoặc xóa sạch trước khi hoàn tất.
