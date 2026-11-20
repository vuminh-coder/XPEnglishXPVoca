# Rule: Code & UI Standards (`[luôn đọc]`)

1. **Feature-Based Modularity:** Nghiệp vụ đặt ở `features/<domain>/`, dùng chung ở `shared/`, kết nối ngoài ở `infrastructure/`, global state ở `stores/`, `app/` chỉ giữ route orchestrator mỏng. Cấm `shared/` import `features/` và cấm `infrastructure/` chứa UI.
2. **Next.js 16 & React:** Tra `node_modules/next/dist/docs/` cho API mới; guard & RBAC ở `proxy.ts`; direct import widget client lớn (tránh nặng barrel); khớp SSR rồi mới hydrate `localStorage`/`window` trong `useEffect` (0 Hydration Mismatch).
3. **HTML5, A11y & CLS:** Cấm lồng `<button>` trong `<Link>`; đủ `:focus-visible`, ARIA và `loading.tsx` khớp 1:1 `page.tsx` (`0px CLS`, dùng Skeleton thay spinner).
4. **UI 60-30-10 & XP-Voca Tactile:** Nền 60% `#fffefb`/`#f5f7fa` (Dark `#05070b`), thương hiệu 30% `#0059bb`, nút bấm Tactile bottom-lip & tối đa **1 Primary CTA** per view, bo góc đồng tâm (`rounded-2xl` -> `rounded-xl`, bỏ `rounded-xs`), chữ đọc `>= 12px`, chọn lọc Card/Section/Panel/List (cấm lạm dụng card lồng card).
5. **Tra chi tiết (`[khi cần]`):** [voca-design-system.md](../../references/voca-design-system.md) · [ui-ux-guidelines.md](../../references/ui-ux-guidelines.md) · [design-tokens.md](../../references/design-tokens.md)
