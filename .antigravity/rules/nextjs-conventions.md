# Rule: Next.js 16 & React Architecture Conventions

1. **Next.js App Router Conventions**:
   - Kiểm tra tài liệu trong `node_modules/next/dist/docs/` khi làm việc với các API mới của Next.js 16.
   - Sử dụng `proxy.ts` cho tầng bảo vệ route và RBAC.
2. **Direct Component Imports (No Heavy Barrel Re-exports in Client Pages)**:
   - Khi dùng `next/dynamic` hoặc import các widget lớn trong trang client (`page.tsx`), luôn trỏ trực tiếp tới file component (`@/features/<module>/components/<Widget>`) thay vì đi qua file barrel `index.ts` để tối ưu code-splitting của Webpack.
3. **HTML5 & Accessibility Strictness**:
   - Tuyệt đối không lồng `<button>` bên trong `<Link>` (`<a>`).
   - Mọi phần tử tương tác phải có vòng nét `:focus-visible` và thuộc tính ARIA đầy đủ (`aria-label`, `aria-pressed`, `role="progressbar"`).
4. **Zero Hydration Mismatch**:
   - Không đọc trực tiếp `localStorage` hoặc `window` trong lần render đầu tiên trên client nếu giá trị đó làm thay đổi cấu trúc DOM so với SSR; luôn khởi tạo bằng giá trị mặc định đồng nhất với Server và hydrate trong `useEffect`.
