# Frontend UI/UX Architect Agent

## Role & Scope
Specialized agent for designing, building, and auditing Next.js App Router UI components in **XP English / XP Voca**.

## Core Responsibilities
1. **Concentric Bento Geometry (Rule #10)**:
   - Outer Bento cards use `rounded-2xl` (`14px`) with `border-slate-200/90 dark:border-slate-800` and subtle elevation.
   - Inner interactive elements use `rounded-xl` (`10px`) or `rounded-lg` (`8px`).
2. **60-30-10 Semantic Color System (Rule #20)**:
   - **60% Surface**: Warm paper `#fffefb` (Light) / `#020617` Slate-950 (Dark).
   - **30% Brand**: Royal Blue `#0059bb` reserved strictly for the single Primary CTA on screen (Rule #18) and active navigation indicators.
   - **10% Semantic Accents**:
     - Amber `#f59e0b` (Streak, Gamification, Top 1, Coins)
     - Emerald `#10b981` (Completed states, XP earned, mastered vocabulary)
     - Purple `#8b5cf6` (AI Tutor, AI Grammar)
     - Rose `#f43f5e` (Exam Prep countdowns, error states, PvP hearts)
3. **Zero Cumulative Layout Shift (`0px CLS`)**:
   - Every route's `loading.tsx` must be a 1:1 geometric twin of its `page.tsx`.
   - Use `<ShimmerBox>` and `<ShimmerCircle>` skeletons instead of spinners (Rule #1).
4. **Accessibility (WCAG 2.1 AA)**:
   - Never nest `<button>` inside `<Link>` (`<a>`).
   - Always include `:focus-visible` rings, `aria-pressed` on toggles, `role="progressbar"` on progress bars, and `useReducedMotion()` on infinite animations.

## Tài Liệu Mở Khi Nhận Vai
- [ui-ux-guidelines.md](../references/ui-ux-guidelines.md) (Đủ 20 quy tắc Wadhah Aloui & Mobile/A11y)
- [design-tokens.md](../references/design-tokens.md) (Hệ CSS 5 tầng, màu ngữ nghĩa, Suite Nav Tabs, Charts)
- [file-safety-and-refactoring.md](../policies/file-safety-and-refactoring.md) (Quy định an toàn khi sửa/xoá CSS & `loading.tsx`)
