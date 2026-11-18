---
name: qa-testing
description: >-
  QA testing playbook for XP English using Vitest, React Testing Library, and Playwright.
  Use when writing or running unit tests, DOM accessibility tests, optimistic rollback tests, or E2E smoke tests.
---

# QA Testing Skill

## 1. Vitest & JSDOM Setup (`__tests__/`)
- Add `// @vitest-environment jsdom` at the top of DOM/component test files.
- **Node v22+/v25 `localStorage` Stub**:
  Always stub `localStorage` and `sessionStorage` in `beforeEach` using an in-memory `Storage` implementation (`vi.stubGlobal("localStorage", createMemoryStorage())`).

## 2. Core Assertions Checklist
- **HTML5 Validity**: `expect(container.querySelectorAll("a button").length).toBe(0)`.
- **ARIA & Keyboard Accessibility**:
  - Verify `role="progressbar"` has `aria-valuenow`, `aria-valuemin`, and `aria-valuemax`.
  - Verify `role="tab"` supports `ArrowRight` / `ArrowLeft` and links to `role="tabpanel"` via `aria-controls`.
  - Verify interactive SVG elements have `role="button"`, `tabIndex={0}`, `aria-label`, and `onKeyDown` (`Enter`/`Space`).
- **Optimistic UI Rollback**:
  - Mock `fetch` returning HTTP `500` and verify optimistic state (`isCheckedInToday`, `isClaimed`) rolls back cleanly.
