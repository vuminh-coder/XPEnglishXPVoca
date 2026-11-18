# Command: Deep Page Audit (`/audit-page`)

## Purpose
Run a comprehensive 360-degree audit on a target page or feature module in XP English.

## Checklist
1. **HTML5 & WCAG 2.1 AA Compliance**:
   - Verify zero `<button>` elements nested inside `<Link>` (`<a>`).
   - Verify `:focus-visible` rings, `aria-label`, `aria-pressed`, `role="progressbar"`, and keyboard navigation (`Tab`, `Enter`, `Space`, `ArrowLeft`/`ArrowRight`).
   - Verify color contrast ratio `>= 4.5:1` for body text and `>= 3.0:1` for large text/UI controls.
2. **UI/UX Rules (`AGENTS.md` Rules 1–20)**:
   - Single Primary CTA (`#0059bb`) per screen (Rule #18); all secondary actions use tonal/outline pills.
   - Concentric border radii (`rounded-2xl` outer card -> `rounded-xl` inner element, Rule #10).
   - 1:1 `loading.tsx` skeleton matching `page.tsx` geometry for `0px CLS` (Rule #1).
3. **React Performance**:
   - Isolate high-frequency input state (search/chat inputs) from root page components.
   - Wrap pure bento widgets in `React.memo`.
   - Avoid synchronous DOM measurement loops (`getBoundingClientRect` inside `ResizeObserver` / `setTimeout`).
