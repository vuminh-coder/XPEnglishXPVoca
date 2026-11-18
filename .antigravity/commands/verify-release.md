# Command: Pre-Release Verification (`/verify-release`)

## Purpose
Execute the mandatory 4-step verification pipeline before finalizing any feature or fix.

## Commands
```powershell
# 1. ESLint check on modified files (must be 0 errors, 0 warnings)
npx eslint <modified-files>

# 2. TypeScript compiler check
npx tsc --noEmit

# 3. Vitest unit & DOM test suite
npx vitest run

# 4. Production Next.js build check
npx next build --webpack
```
