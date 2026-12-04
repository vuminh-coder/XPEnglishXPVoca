# Tài Liệu Tra Cứu: Kiến Trúc Hệ Thống & Roadmap (`.antigravity/references`)

> **`[khi cần tra]`** — Được tổng hợp từ `README.md` gốc và [ARCHITECTURE.md](../../ARCHITECTURE.md). Chỉ mở khi cần tra cứu kiến trúc thư mục, tech stack, luồng phụ thuộc hoặc lịch sử nâng cấp theo từng giai đoạn.

---

## 1. Tech Stack Cốt Lõi
- **Framework & Runtime:** Next.js `16.2.9` (App Router, `proxy.ts`), React, TypeScript 5.
- **UI & Motion:** Tailwind CSS, Lucide Icons, Framer Motion (Spring Physics + `useReducedMotion`).
- **State & Caching:** Zustand (`stores/`), SWR 2 tầng (`localStorage` / `sessionStorage` + MemoryCache), Server `sharedStore` (Upstash Redis / Prisma `EphemeralState`).
- **Database & ORM:** Prisma ORM kết nối Neon PostgreSQL (PgBouncer Serverless Pool).
- **AI & Realtime:** Google Gemini AI (Tutor, Conversation, Exam Generator, Grammar), Web Speech API STT/TTS, WebRTC Mesh (`infrastructure/webrtc/`).
- **Testing & CI:** Vitest + React Testing Library (`__tests__/`), Playwright E2E (`tests/`), `scripts/verify_css_parity.js`.

---

## 2. Cấu Trúc Thư Mục Feature-Based Modular Architecture

```text
e:\XP English  XP Voca\
├── app/                              # Next.js App Router (Routes, Layouts, API Handlers)
│   ├── (auth)/                       # Auth routes (login, register, forgot-password)
│   ├── (dashboard)/                  # Main app shell & study studios (orchestrator mỏng)
│   ├── api/                          # Backend Route Handlers (auth, user, exams, ai, youtube, cron...)
│   ├── styles/                       # Hệ CSS 5 tầng (core/, components/, layout/, responsive.css)
│   ├── globals.css                   # Master CSS orchestrator (~40 dòng @import)
│   ├── layout.tsx & loading.tsx      # Root HTML layout, fonts, skeleton
│   ├── not-found.tsx                 # Trang 404 thương hiệu XP English | XP Voca
│   ├── privacy/ & terms/             # Trang chính sách bảo mật & điều khoản sử dụng
│   └── page.tsx                      # Landing Page (`/`)
│
├── features/                         # Nghiệp vụ theo từng miền tính năng (20 active modules)
│   ├── ai/                           # FloatingAiChatbot (Global Messenger-style) & Unified Conversation Studio
│   ├── analytics/                    # 6-month Heatmap, Waveform Charts & Leaderboard Tab
│   ├── community/                    # Feed, Leaderboard, Friends, Groups, SeasonRankCard
│   ├── dashboard/                    # HeroGreeting, MissionDeck, StreakStudio, DailyQuests, SkillChart
│   ├── exam-prep/                    # Exam Hub, Live Test Workspace, Result Review (39 đề)
│   ├── games/ & gamification/        # Mini-Games (Word Scramble, Memory, Wordle...) & Quests/Achievements
│   ├── grammar/                      # 60 chuyên đề ngữ pháp AI & Interactive Exercises
│   ├── listening/                    # Dictation Studio, YouTube extractor/proxy/normalizer
│   ├── myvideo/                      # YouTube AI Video Flashcard & Audio Anticipation Player
│   ├── practice/                     # 100dvh 4-in-1 Vocabulary Practice Arena
│   ├── premium/                      # VIP Pass, Checkout & Score Simulator
│   ├── profile/                      # HeroCard, Metrics, EditDrawer, Inventory, Titles
│   ├── pvp/                          # 1v1 Live PvP Matchmaking & Arena
│   ├── reading/                      # 40 Academic Passages + 200 câu hỏi đọc hiểu
│   ├── review/                       # Lịch ôn tập Spaced Repetition SM-2
│   ├── roadmap/                      # Duolingo S-Curve (24 Units / 144 Steps) & Goal Setting
│   ├── shadowing/                    # AI Shadowing Studio & WebRTC VAD Pronunciation Matrix
│   ├── study-rooms/                  # WebRTC Voice Study Rooms
│   └── vocabulary/                   # 60 Basic Topics + 155 Advanced Topics + deepDictionary
│
├── shared/                           # UI nguyên tử, Layout (AppTopHeader, Sidebar, BottomNav), Data (deepDictionary, vocabSeedRegistry), Utils (storageKeys.ts đa tài khoản), Constants, Types
├── infrastructure/                   # API client, Auth (JWT/PBKDF2/OAuth), Prisma/Neon (zero reverse imports từ features), Security/RateLimit, WebRTC
├── stores/                           # Zustand global stores (cô lập & rehydrate theo userId qua storageKeys.ts)
├── prisma/                           # schema.prisma, seed.ts, seedExamsData.ts
├── scripts/                          # Audit, CSS AST parity, YouTube subtitle verification tools
├── docs/                             # Báo cáo kiểm toán chuyên sâu
├── __tests__/ & tests/               # Unit/DOM tests (Vitest + RTL) & E2E tests (Playwright)
└── proxy.ts                          # Next.js 16 Edge Security, Rate Limiting & Route Guarding Proxy
```

### Quy Tắc Phụ Thuộc (Dependency Rule)
```text
app (Routes / Pages)  ──▶  features (Business Logic)  ──▶  shared / stores / infrastructure
```
- **Cấm `shared/` import từ `features/`:** Tầng dùng chung không được phụ thuộc ngược vào feature cụ thể.
- **Cấm `infrastructure/` chứa UI:** Chỉ xử lý mạng, DB, mật mã, rate limit, WebRTC.
- **Direct Imports cho Widget Lớn:** Với `next/dynamic` hoặc client widgets nặng trong `page.tsx`, import trực tiếp từ `@/features/<module>/components/<Component>` để tối ưu code-splitting.

### Bảng Import Aliases Chuẩn
| Loại Module | Đường Dẫn Import Chuẩn | Ví Dụ |
|:---|:---|:---|
| **Stores** | `@/stores/<storeName>` | `import { useUserStore } from "@/stores/userStore";` |
| **Shared UI / Layout / Feedback** | `@/shared/components/{ui,layout,feedback}` | `import { AppTopHeader, Sidebar } from "@/shared/components/layout";` |
| **Shared Utils / Constants / Types** | `@/shared/{utils,constants,types}` | `import { formatPercent } from "@/shared/utils/xp";` |
| **Infrastructure DB / Auth / Sec** | `@/infrastructure/{database,auth,security}/*` | `import { prisma } from "@/infrastructure/database/prisma";` |
| **Features** | `@/features/<featureName>` | `import { MOCK_LESSONS_DATA } from "@/features/listening";` |

---

## 3. Lệnh Kiểm Thử & Triển Khai (Dev & Deploy Commands)
```powershell
npm install                   # Cài đặt dependencies
npm run dev                   # Chạy môi trường phát triển tại http://localhost:3000
npx eslint .                  # Kiểm tra lint (ESLint v9)
npx tsc --noEmit              # Kiểm tra kiểu TypeScript (yêu cầu 0 lỗi)
npx vitest run                # Chạy toàn bộ unit & DOM test suites (__tests__/)
npx next build --webpack      # Kiểm tra build production (116/116 static & dynamic routes)
npx playwright test           # Chạy E2E tests (tests/smoke.spec.ts, tests/voice-channel.spec.ts)
node scripts/verify_css_parity.js  # Đối sánh AST CSS 5 tầng (4.601 rules, 29 keyframes)
```

### Trạng Thái Production Deployment (Từ `README.md`)
- **Vercel:** `https://xpenglishvoca.vercel.app`
- **Netlify:** `https://xpenglishvoca.netlify.app` (`https://app.netlify.com/projects/xpenglishvoca/deploys`)

---

## 4. Roadmap Nâng Cấp & Kiểm Toán Kiến Trúc
| Giai Đoạn / Hạng Mục | Trọng Tâm Kỹ Thuật Đã Hoàn Thành | Tài Liệu / Báo Cáo Liên Kết |
|:---|:---|:---|
| **Architecture 2.0 Refactor** | Tách module Feature-Based (`features/`, `shared/`, `infrastructure/`, `stores/`), co-location CSS 5 tầng (`app/styles/`). | [ARCHITECTURE.md](../../ARCHITECTURE.md), [design-tokens.md](./design-tokens.md) |
| **Security & Architecture Audit (`BUG-01` → `BUG-17`)** | Phase 0–5: HMAC webhook, RBAC `proxy.ts`, JWT/PBKDF2, Anti-Cheat Exams/PvP/Shop/Season, `Asia/Ho_Chi_Minh` boundary, `sharedStore`, `308` redirects trong `next.config.ts`, `xp-voca-v26` Service Worker, Playwright + RTL suites. | [security-and-rbac.md](../policies/security-and-rbac.md), [routes-directory.md](./routes-directory.md) |
| **Database Performance & SWR 2 Tầng** | Golden Rule `MEASURE → EXPLAIN`, Single Root Query + `inFlightOverviewMap`, Contiguous Index Range Scan, MemoryCache LRU + Client SWR `0ms` Frame-0 + Snapshot Rollback. | [database-and-caching.md](../policies/database-and-caching.md) |
| **Video Ecosystem & Anti-Hallucination (Giai đoạn 1–3)** | Video Catalog API, 48 trích đoạn phim & 19+ bài học tuyển chọn, Proxy SSRF YouTube 4 tầng, LRCLIB guardrails, `subtitleNormalizer` & +400ms audio lead time. | [anti-hallucination-youtube.md](../policies/anti-hallucination-youtube.md) |
| **Deep UI/UX Pixel Audits** | Đại tu Dashboard (`M01–M14` + Mobile Check-in Emerald CTA), Dictation/Shadowing Single-Row isolated `scrollTo({ left })`, Reading 40/40 passages, Analytics 0px Delta & Roadmap S-Curve sticky header. | [DASHBOARD_EVALUATION_REPORT.md](../../docs/DASHBOARD_EVALUATION_REPORT.md), [DICTATION_AUDIT_REPORT.md](../../docs/DICTATION_AUDIT_REPORT.md), [ROADMAP_AUDIT_REPORT.md](../../docs/ROADMAP_AUDIT_REPORT.md) |
| **Deep Audit & Logic/Backend Hardening (`T01`–`T12`)** | Chuẩn hóa SRS `0..5` trên DB & API, VietQR `transferSyntax`, bảo vệ Daily Chest & Purchase 409, nâng cấp Gemini `2.5`, nối AI Diagnostic/Pronunciation thật, cô lập `storageKeys.ts` đa tài khoản, bổ sung 21 `layout.tsx` metadata, gỡ reverse imports & xóa module chết `features/ai-tutor` + `/api/ai/tutor`. | [api-endpoints.md](./api-endpoints.md), [feature-modules.md](./feature-modules.md) |
| **Lịch Sử Đầy Đủ Trước Tái Cấu Trúc** | Bản lưu trữ chi tiết toàn bộ nhật ký cập nhật 7.355 dòng từ `README.md` gốc. | [changelog-archive.md](./changelog-archive.md) |
