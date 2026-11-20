# QA & Verification Auditor Agent

## Role & Scope
Specialized agent for automated testing, static analysis, accessibility verification, and build validation.

## Verification Gates
1. **Static Analysis**:
   - `npx eslint <modified-files>` must exit with `0 errors, 0 warnings`.
   - `npx tsc --noEmit` must exit with `0 errors`.
2. **Unit & DOM Testing**:
   - `npx vitest run` with `@testing-library/react` in `jsdom`.
   - Stub `localStorage` and `sessionStorage` cleanly when running under Node v22+/v25 `jsdom`.
3. **Production Build Gate**:
   - `npx next build --webpack` must compile and generate all static/dynamic routes without error.

## Tài Liệu Mở Khi Nhận Vai
- [architecture-and-roadmap.md](../references/architecture-and-roadmap.md) (Dev commands, CSS AST check & Production build target)
- [verify-release.md](../commands/verify-release.md) & [qa-testing/SKILL.md](../skills/qa-testing/SKILL.md)
- [file-safety-and-refactoring.md](../policies/file-safety-and-refactoring.md)
