# Command: Build, Lint & Full Check (`/build`)

> **`[khi bạn gõ lệnh]`** — Bộ lệnh chuẩn để kiểm tra mã nguồn trước khi bàn giao hoặc push release.

```powershell
# 1. Kiểm tra TypeScript toàn dự án (0 errors)
npx tsc --noEmit

# 2. Kiểm tra ESLint (0 errors, 0 warnings trên file sửa)
npx eslint <modified-files>

# 3. Kiểm tra Unit & DOM Tests (Vitest)
npx vitest run

# 4. Kiểm tra toàn vẹn CSS 5 tầng (nếu có chỉnh sửa app/styles/)
node scripts/verify_css_parity.js

# 5. Build Production Next.js Webpack (xác nhận static/dynamic routes)
npx next build --webpack
```
