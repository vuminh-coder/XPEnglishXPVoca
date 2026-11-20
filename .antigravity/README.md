# `.antigravity/` — Sổ Tay Dự Án XP English / XP Voca

> **`[khi cần]`** — Mục lục tổng quan của sổ tay dự án.
> **Mẹo tiết kiệm token:** Chỉ nhóm **`rules/` (`[luôn đọc]`)** được nạp thường xuyên ở mức tối giản; toàn bộ tài liệu tra cứu chi tiết từ `README.md` được đặt vào các thư mục **`[khi cần]`** bên dưới để chỉ mở đúng lúc cần dùng.

```text
.antigravity/               sổ tay dự án
├── README.md               mục lục của sổ tay                       [khi cần]
├── rules/                  nội quy, phải luôn tuân theo             [luôn đọc]
│   ├── agent/              cách làm việc: gọn gàng, chia việc
│   ├── code/               cách đặt tên, xếp thư mục code
│   └── docs/               tài liệu để đâu, cập nhật roadmap
├── agents/                 vai trò: lập trình viên, kiểm thử viên... [khi nhận vai]
├── commands/               lệnh tắt: gõ /build, /audit-page...      [khi bạn gõ lệnh]
├── skills/                 cẩm nang: vẽ sơ đồ, kiểm thử...          [khi đúng việc]
├── references/             tài liệu tra cứu: API, phân quyền...     [khi cần tra]
├── policies/               quy định an toàn khi ghi, xoá file       [khi sắp ghi file]
└── hooks/                  chuông báo tự chạy theo sự kiện          [tự động]
```

---

## 1. Nội Quy Cốt Lõi — `rules/` `[luôn đọc]`
- **[rules/agent/workflow.md](./rules/agent/workflow.md)** — Tìm trước đọc gọn, chia việc theo vai, kiểm chứng thực tế trước khi kết luận.
- **[rules/code/standards.md](./rules/code/standards.md)** — Feature-Based Architecture, quy tắc phụ thuộc ngược, Next.js 16 `proxy.ts`, HTML5/A11y/0px CLS, 60-30-10 & Single Primary CTA.
- **[rules/docs/maintenance.md](./rules/docs/maintenance.md)** — Phân tầng tài liệu, giữ `README.md` gốc `< 250` dòng và đồng bộ `.antigravity/references/`.

## 2. Tài Liệu Tra Cứu — `references/` `[khi cần tra]`
- **[architecture-and-roadmap.md](./references/architecture-and-roadmap.md)** — Tech stack, cây thư mục Feature-Based 21 modules, import aliases, lệnh dev/deploy, URL Vercel/Netlify & roadmap tổng hợp (`BUG-01..BUG-17`, Video, Audits).
- **[ui-ux-guidelines.md](./references/ui-ux-guidelines.md)** — Đủ 20 Quy tắc Wadhah Aloui, chuẩn Mobile (`360px–390px`), `BottomNav` / `pb-24` & WCAG 2.1 AA.
- **[design-tokens.md](./references/design-tokens.md)** — Hệ 5 tầng CSS co-location (`app/styles/`), tokens Light/Dark, quy tắc Logo/PWA, bảng màu icon, Suite Nav Tabs ($\le 4$ tabs), Toast Dynamic Island & High-DPI Line/Waveform Charts.
- **[voca-design-system.md](./references/voca-design-system.md)** — Phân tích `VOCA.VN` & Hệ thống Thiết kế thống nhất **XP-Voca Unified v3.0** (Color/Typography/Spacing/Radius/Shadow/Component Tokens, Tactile 3D CTA & Quy chuẩn Tạo Khối Section/Panel/List).
- **[routes-directory.md](./references/routes-directory.md)** — Danh mục đầy đủ toàn bộ trang Frontend (`/` / `(auth)` / `(dashboard)`), `loading.tsx` parity & bảng `308` redirects trong `next.config.ts`.
- **[api-endpoints.md](./references/api-endpoints.md)** — Toàn bộ REST Route Handlers (`/api/*`) nhóm theo domain, xác thực & rate limit.
- **[feature-modules.md](./references/feature-modules.md)** — Đặc tả chi tiết từng phân hệ: Dashboard (Check-in Emerald CTA), Analytics, Roadmap S-Curve (24 Unit / 144 bước), Từ vựng (60 cơ bản + 155 nâng cao + SM-2), Reading (40 bài / 200Q), Dictation/Shadowing (122 audio + 48 clips phim), Exam Prep (39 đề TOEIC/IELTS), AI Tutor/Conversation & Mini-Games.
- **[changelog-archive.md](./references/changelog-archive.md)** — Kho lưu trữ toàn văn lịch sử cập nhật chi tiết trước khi mô-đun hóa.

## 3. Quy Định An Toàn & Hiệu Năng — `policies/` `[khi sắp ghi file]`
- **[file-safety-and-refactoring.md](./policies/file-safety-and-refactoring.md)** — Kiểm tra caller trước khi xoá, chuyển hướng `308`, bảo toàn học liệu & đồng bộ `loading.tsx` / `verify_css_parity.js`.
- **[database-and-caching.md](./policies/database-and-caching.md)** — Golden Rule `MEASURE → EXPLAIN`, 8 Optimization Layers, Single Root Query, `inFlightOverviewMap`, MemoryCache LRU, Client 2-Tier SWR + Rollback & `Asia/Ho_Chi_Minh`.
- **[security-and-rbac.md](./policies/security-and-rbac.md)** — RBAC `proxy.ts`, Sliding Window Rate Limits (`5/15m`, `100/m`), OWASP PBKDF2/JWT/OAuth CSRF, Anti-Cheat (Exams/Games/PvP/Shop/Season), Webhook HMAC, SSRF & `userId` isolation.
- **[anti-hallucination-youtube.md](./policies/anti-hallucination-youtube.md)** — Chống bịa phụ đề (`404`/`422`), 4-tier proxy, LRCLIB guardrails, `subtitleNormalizer` & `+0.400s` Audio Anticipation.

## 4. Vai Trò Chuyên Biệt — `agents/` `[khi nhận vai]`
- **[frontend-ui-architect.md](./agents/frontend-ui-architect.md)** — Thiết kế Bento đồng tâm, 60-30-10, 0px CLS & WCAG 2.1 AA.
- **[backend-api-engineer.md](./agents/backend-api-engineer.md)** — Prisma selective query, `sharedStore`, RBAC `proxy.ts` & múi giờ Việt Nam.
- **[ai-pedagogy-specialist.md](./agents/ai-pedagogy-specialist.md)** — Gia sư AI, `deepDictionary`, Dictation/Shadowing track scroll & YouTube Anti-Hallucination.
- **[qa-verification-auditor.md](./agents/qa-verification-auditor.md)** — Static analysis, Vitest/RTL, Playwright & `next build --webpack`.

## 5. Lệnh Tắt, Kỹ Năng & Hooks
- **`commands/` `[khi bạn gõ lệnh]`:** [/build (`build-and-check.md`)](./commands/build-and-check.md), [/audit-page (`audit-page.md`)](./commands/audit-page.md), [/sync-docs (`sync-docs.md`)](./commands/sync-docs.md), [/verify-release (`verify-release.md`)](./commands/verify-release.md).
- **`skills/` `[khi đúng việc]`:** Đăng ký qua [`.agents/skills.json`](../.agents/skills.json) — `animation-vocabulary`, `apple-design`, `context-handoff`, `diagram-design`, `emil-design-eng`, `improve-animations`, `qa-testing`, `review-animations`.
- **`hooks/` `[tự động]`:** [hooks.json](./hooks/hooks.json) & [hooks/README.md](./hooks/README.md) (`SessionStart`, `PreToolUse`, `PostToolUse`, `Stop`).
