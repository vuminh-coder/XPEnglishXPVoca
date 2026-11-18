# XP English & XP Voca — Hệ Thống Học Tiếng Anh Thông Minh AI

Nền tảng học tiếng Anh tương tác tích hợp **Gia sư AI 1-on-1**, **Lộ trình 24 Unit S-Curve**, **Luyện nghe chép chính tả (Dictation)**, **Luyện nói nhại giọng bản xứ (Shadowing)**, **Thi thử 37 đề chuẩn TOEIC/IELTS** và **Đấu trường từ vựng 1v1 (PvP)**.

---

## 🧠 Kiến Trúc Tài Liệu & Cấu Hình Mô-Đun (`.antigravity/`)

Toàn bộ quy tắc thiết kế, kỹ năng AI Agent, danh mục trang, API và tài liệu kỹ thuật được tổ chức gọn gàng theo chuẩn mô-đun trong thư mục [`.antigravity/`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/README.md):

```text
.antigravity/
├── agents/                     # Chuyên gia AI: Frontend UI, Backend API, AI Pedagogy, QA Auditor
├── commands/                   # Playbooks: /audit-page, /sync-docs, /verify-release
├── hooks/                      # Lifecycle hooks (hooks.json)
├── policies/                   # Bảo mật RBAC, Tối ưu Prisma/Cache, Chống bịa phụ đề YouTube
├── references/                 # Tài liệu kỹ thuật chi tiết & Lịch sử cập nhật
├── rules/                      # 20 Quy tắc UI/UX, Quy ước Next.js 16 & Đồng bộ tài liệu
├── skills/                     # 8 gói kỹ năng chuyên biệt (Progressive Disclosure)
│   ├── animation-vocabulary/
│   ├── apple-design/
│   ├── context-handoff/
│   ├── diagram-design/
│   ├── emil-design-eng/
│   ├── improve-animations/
│   ├── qa-testing/
│   └── review-animations/
└── README.md
```

### 📚 Chỉ Mục Tài Liệu Tham Chiếu Nhanh
- 🎨 **Design Tokens & Quy tắc 60-30-10**: [`.antigravity/references/design-tokens.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/design-tokens.md)
- 🗺️ **Danh mục Trang & Routes (`/app`)**: [`.antigravity/references/routes-directory.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/routes-directory.md)
- ⚡ **Danh mục API Endpoints (`/app/api`)**: [`.antigravity/references/api-endpoints.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/api-endpoints.md)
- 🧩 **Kiến trúc các Phân hệ cốt lõi**: [`.antigravity/references/feature-modules.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/feature-modules.md)
- 🛡️ **Chính sách Bảo mật, CSDL & YouTube**: [`.antigravity/policies/`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/policies/security-and-rbac.md)
- 📜 **Lưu trữ Lịch sử Kiểm toán & Changelog chi tiết**: [`.antigravity/references/changelog-archive.md`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/changelog-archive.md)

---

## 🏛️ Cấu Trúc Mã Nguồn (Feature-Based Modular Architecture)

```text
├── .antigravity/               # Hệ thống Agents, Commands, Hooks, Policies, References, Rules & Skills
├── .agents/                    # Cầu nối tự động nạp skills.json & AGENTS.md cho Antigravity
├── app/                        # Next.js 16 App Router (Pages, Layouts, Loading Skeletons & API Routes)
│   ├── (auth)/                 # Đăng nhập, Đăng ký, Khôi phục mật khẩu
│   ├── (dashboard)/            # Không gian học tập chính (/dashboard, /roadmap, /study/*, /ai/*, /analytics)
│   └── api/                    # RESTful Route Handlers
├── features/                   # Các phân hệ nghiệp vụ độc lập (components, hooks, services, utils, data)
│   ├── ai/ & ai-tutor/         # Gia sư AI 1-on-1 & Hội thoại tình huống
│   ├── analytics/              # Biểu đồ sóng âm & Ma trận hoạt động 6 tháng
│   ├── dashboard/              # 8 Bento Widgets & Custom Hooks trang Bảng điều khiển
│   ├── exam-prep/              # Phòng thi thử 37 đề TOEIC & IELTS
│   ├── listening/ & shadowing/ # Studio luyện nghe Dictation, Shadowing & Bóc tách phụ đề YouTube
│   ├── practice/ & review/     # Phòng luyện từ vựng 100dvh & Ôn tập SM-2
│   ├── roadmap/                # Lộ trình 24 Unit S-Curve (144 chặng)
│   └── vocabulary/             # Kho từ vựng CEFR & Từ điển 1-chạm (deepDictionary)
├── infrastructure/             # Prisma DB Client, Upstash Redis sharedStore, Auth & Rate Limiter
├── shared/                     # UI Components dùng chung, Hooks, Utils & Types
├── stores/                     # Zustand State Stores (auth, user, dashboard, skillChart, vocabulary)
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
