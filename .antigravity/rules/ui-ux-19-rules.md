# Rule: 20 UI/UX Design Guidelines (Wadhah Aloui & Agency Bento Tier)

Các quy tắc giao diện bắt buộc áp dụng cho toàn bộ dự án **XP English / XP Voca**:

1. **Trạng thái tải (Loading):** Dùng Skeleton Loading (`ShimmerBox`, `ShimmerCircle`) đồng bộ hình học 1:1 (`0px CLS`) thay vì spinner cổ điển.
2. **Tìm kiếm / Chọn danh sách:** Vừa cho gõ từ khóa lọc nhanh vừa cho cuộn danh sách.
3. **Khoảng cách nhóm (Spacing):** Nhóm liên quan đặt sát nhau, nhóm không liên quan đặt xa hơn.
4. **Bộ lọc khoảng giá trị:** Dùng thanh trượt (slider) hai đầu.
5. **Nhất quán phong cách:** Đồng bộ kiểu dáng, độ bo góc, viền và màu sắc của các nhóm thành phần tương tự.
6. **Nhãn cho ô nhập (Label):** Luôn dùng nhãn ngoài (`<label htmlFor="...">`) hoặc float label, không dùng placeholder thay cho nhãn.
7. **Nội dung dài:** Thêm nút `"Xem thêm" / "Thu gọn"` (`Read more`) để mở rộng văn bản dài.
8. **Ưu tiên thông tin:** Làm nổi bật số liệu chính bằng kích cỡ lớn (`font-display font-black tabular-nums`) và màu nhấn.
9. **Khoảng cách trong lưới (Grid):** Dùng khoảng cách cột và hàng đồng đều, nhất quán (`gap-5 sm:gap-6`).
10. **Bo góc đồng tâm (Concentric Radii):** Giảm kích thước bo góc của phần tử con bên trong so với thẻ Bento bên ngoài (`rounded-2xl` ngoài -> `rounded-xl` trong -> `rounded-lg` nút nhỏ).
11. **Hướng dẫn nhập liệu (Input mask):** Dùng mask để hướng dẫn định dạng dữ liệu.
12. **Gợi ý trong thanh tìm kiếm:** Điền placeholder chỉ dẫn rõ ràng (ví dụ: `"VD: Phân biệt 'affect' và 'effect'?"`).
13. **Vị trí nút hành động (CTA):** Đặt nút chính ở vị trí thuận tiện gần vùng thao tác.
14. **Chọn 2–3 giá trị:** Hiển thị trực tiếp các tùy chọn (segmented pill / radio / checkbox), không giấu trong dropdown.
15. **Kiểu ô nhập (Input box):** Dùng khung bao quanh (`border`) hoàn chỉnh thay vì chỉ gạch dưới.
16. **Căn chỉnh nội dung:** Căn chỉnh dữ liệu theo đặc thù (con số `tabular-nums`, mã số căn giữa, văn bản căn trái).
17. **Màu sắc ở chế độ tối (Dark mode):** Giảm độ bão hòa của màu nhấn để chống mỏi mắt.
18. **Số lượng nút chính (Single Primary Button):** Chỉ dùng duy nhất một nút Primary (`#0059bb`) nổi bật trên mỗi vùng nhìn, các nút còn lại dùng kiểu Tonal Secondary hoặc Ghost.
19. **Văn bản trên nút:** Dùng động từ hành động rõ ràng (`"Bắt đầu ngay"`, `"Nhận thưởng"`, `"Gửi câu hỏi"`).
20. **Quy tắc phối màu 60 - 30 - 10 & Điểm nhấn ngữ nghĩa (Semantic Accents):**
    - **60% Nền & Cấu trúc:** Trắng giấy ấm `#fffefb` / Xám Slate tối giản.
    - **30% Thương hiệu:** Xanh hoàng gia `#0059bb` cho nút Primary, Icon nhận diện và Tab chính.
    - **10% Điểm nhấn chức năng:**
      - Vàng Amber (`#f59e0b`): Gamification, Chuỗi Streak, Top 1, Thưởng Vàng.
      - Xanh Emerald (`#10b981`): Đáp án đúng, Thành tích XP, Từ đã thuộc.
      - Tím AI (`#8b5cf6`): Gemini AI Tutor, Ngữ pháp AI.
      - Đỏ Cherry / Rose (`#f43f5e` / `#e11d48`): Phòng Thi Thử Đề Chuẩn (`/study/exam-prep`), Đếm ngược gấp gáp, Báo lỗi sai, Trái tim PvP.
      - Hồng Soft Pink (`#ec4899`): Chủ đề Thời trang/Làm đẹp hoặc Quà tặng đặc biệt.
