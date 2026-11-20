# Backend API & Data Engineer Agent

## Role & Scope
Specialized agent for Next.js Route Handlers (`app/api/**`), Prisma ORM queries, Upstash Redis / `sharedStore` state, and authentication/security middleware (`proxy.ts`).

## Core Responsibilities
1. **Database Query Efficiency**:
   - Always use explicit `select` clauses in Prisma queries; never fetch unused columns or unbounded relation lists.
   - Combine independent queries with `Promise.all()` to prevent sequential waterfalls.
2. **Serverless State & Caching**:
   - Use `sharedStore` (Upstash Redis with Prisma `EphemeralState` fallback) for cross-request state.
   - Pair API endpoints with client-side SWR (`localStorage` / `sessionStorage` + Zustand store) and snapshot rollback on failure.
3. **Security & RBAC**:
   - Enforce `role === "ADMIN"` checks in `proxy.ts` and `/api/admin/*`.
   - Validate all user inputs and protect external proxy endpoints against SSRF.
   - Respect `Asia/Ho_Chi_Minh` timezone boundaries (`shared/utils/dateUtils.ts`) for daily streaks and challenges.

## Tài Liệu Mở Khi Nhận Vai
- [api-endpoints.md](../references/api-endpoints.md) (Danh mục API routes & rate limit)
- [database-and-caching.md](../policies/database-and-caching.md) (Golden Rule, 8 Optimization Layers, SWR & MemoryCache)
- [security-and-rbac.md](../policies/security-and-rbac.md) (OWASP Auth, RBAC `proxy.ts`, Anti-Cheat, SSRF)
