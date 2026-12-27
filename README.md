# XP English & XP Voca — Hệ Thống Học Tiếng Anh Thông Minh AI

Nền tảng học tiếng Anh tương tác tích hợp **Gia sư AI 1-on-1**, **Lộ trình 24 Unit S-Curve (144 chặng)**, **Trung tâm Luyện Nghe – Nói hợp nhất (Dictation & Shadowing)**, **40 bài đọc chuyên sâu**, **Thi thử 39 đề chuẩn TOEIC/IELTS** và **Đấu trường từ vựng 1v1 (PvP)**.

---

## 🧠 Kiến Trúc Tài Liệu & Sổ Tay Dự Án (`.antigravity/`)

Toàn bộ nội quy cốt lõi (`[luôn đọc]`), vai trò AI Agent, danh mục trang, API, Design Tokens, quy chuẩn bảo mật & cơ sở dữ liệu được tổ chức mô-đun theo mức độ ưu tiên token trong [`.antigravity/README.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/README.md):

```text
.antigravity/               sổ tay dự án
├── README.md               mục lục của sổ tay                       [khi cần]
├── rules/                  nội quy cốt lõi, tối ưu token            [luôn đọc]
│   ├── agent/              cách làm việc: gọn gàng, chia việc
│   ├── code/               kiến trúc modular, Next.js 16, 60-30-10
│   └── docs/               tài liệu để đâu, cập nhật roadmap
├── agents/                 vai trò: Frontend UI, Backend, AI, QA    [khi nhận vai]
├── commands/               lệnh tắt: /build, /audit-page, /sync-docs [khi bạn gõ lệnh]
├── skills/                 8 cẩm nang UI/Animation/QA/Handoff       [khi đúng việc]
├── references/             tra cứu chi tiết (Stack, Routes, API...) [khi cần tra]
├── policies/               an toàn file, DB/Cache, RBAC & YouTube   [khi sắp ghi file]
└── hooks/                  lifecycle hooks (hooks.json)             [tự động]
```

### 📚 Chỉ Mục Tài Liệu Tham Chiếu Nhanh (`[khi cần]`)
- 🏛️ **Kiến trúc, Tech Stack, Lệnh & Roadmap**: [`.antigravity/references/architecture-and-roadmap.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/architecture-and-roadmap.md)
- ✨ **20 Quy tắc UI/UX Wadhah Aloui & Mobile/A11y**: [`.antigravity/references/ui-ux-guidelines.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/ui-ux-guidelines.md)
- 🎨 **Design Tokens, Hệ CSS 5 tầng & NavTabs**: [`.antigravity/references/design-tokens.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/design-tokens.md)
- 🗺️ **Danh mục Trang & Redirects (`/app`)**: [`.antigravity/references/routes-directory.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/routes-directory.md)
- ⚡ **Danh mục API Endpoints (`/app/api`)**: [`.antigravity/references/api-endpoints.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/api-endpoints.md)
- 🧩 **Đặc tả Các Phân Hệ & Kho Học Liệu**: [`.antigravity/references/feature-modules.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/feature-modules.md)
- 🛡️ **Quy định An toàn File, DB/Cache, Bảo mật & YouTube**: [`.antigravity/policies/file-safety-and-refactoring.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/policies/file-safety-and-refactoring.md) · [`database-and-caching.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/policies/database-and-caching.md) · [`security-and-rbac.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/policies/security-and-rbac.md) · [`anti-hallucination-youtube.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/policies/anti-hallucination-youtube.md)
- 📜 **Kho Lưu Trữ Lịch Sử & Changelog Đầy Đủ**: [`.antigravity/references/changelog-archive.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/changelog-archive.md)

---

## 🏛️ Cấu Trúc Mã Nguồn (Feature-Based Modular Architecture)

```text
├── .antigravity/               # Sổ tay dự án: Rules, Agents, Commands, Skills, References, Policies, Hooks
├── .agents/                    # Cầu nối tự động nạp skills.json & AGENTS.md cho Antigravity
├── app/                        # Next.js 16 App Router (Pages, Layouts, CSS 5 tầng, Loading Skeletons & API)
│   ├── (auth)/                 # Đăng nhập (OAuth 2.0/Email), Đăng ký, Khôi phục mật khẩu
│   ├── (dashboard)/            # Không gian học tập chính (/dashboard, /roadmap, /study/*, /ai/*, /analytics)
│   └── api/                    # RESTful Route Handlers
├── features/                   # 21 phân hệ nghiệp vụ độc lập (components, hooks, services, utils, data)
│   ├── ai/                       # Hội thoại AI hợp nhất, Chatbot toàn cục (Ctrl+/) & 6 Personas CEFR
│   ├── analytics/ & dashboard/ # Dashboard 12-cột, Check-in Emerald CTA, Heatmap 6 tháng & Waveform SVG
│   ├── exam-prep/ & reading/   # Thi thử 39 đề TOEIC/IELTS (2.908Q) & 40 bài đọc Master Edition (200Q)
│   ├── listening/, shadowing/  # Studio Dictation, Shadowing (159 audio / 8 chủ đề & 40 curated YouTube videos)
│   ├── practice/ & review/     # Trung tâm Luyện Từ & Câu 2 tầng (11 chủ đề / 219 bài, Nối từ, Ghép câu) & SM-2 (0–5)
│   ├── roadmap/ & pvp/         # Lộ trình 24 Unit S-Curve (144 chặng) & Đấu trường 1v1 PvP Live
│   └── vocabulary/             # 60 bài A1–A2 + 159 bài B1–C2 (`shared/data/deepDictionary` & `vocabSeedRegistry`)
├── infrastructure/             # Prisma DB Client, Upstash Redis sharedStore, Auth (PBKDF2/JWT), Rate Limiter
├── shared/                     # UI Components dùng chung, AppTopHeader, Sidebar, `shared/data/`, `storageKeys.ts`
├── stores/                     # Zustand State Stores (auth, user, dashboard, skillChart, vocabulary, video)
└── __tests__/ & tests/         # Bộ kiểm thử đơn vị/DOM (Vitest) & E2E (Playwright)
```

---

## 🚀 Khởi Chạy & Kiểm Thử

```bash
# 1. Cài đặt phụ thuộc
npm install

# 2. Khởi chạy máy chủ phát triển (http://localhost:3000)
npm run dev

# 3. Kiểm tra tĩnh & bộ kiểm thử tự động
npx eslint .
npx tsc --noEmit
npx vitest run

# 4. Tạo bản dựng sản xuất
npx next build --webpack
```
