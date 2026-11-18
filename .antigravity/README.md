# Hệ Thống Cấu Hình & Tri Thức Mô-Đun `.antigravity`

Thư mục `.antigravity/` là trung tâm lưu trữ toàn bộ **Agents, Commands, Hooks, Policies, References, Rules và Skills** của dự án **XP English / XP Voca**, thay thế cho việc dồn hàng nghìn dòng tài liệu vào một file `.md` duy nhất.

---

## 📂 Cấu Trúc Thư Mục

```text
.antigravity/
├── agents/                     # Định nghĩa vai trò các Sub-Agents chuyên trách
│   ├── ai-pedagogy-specialist.md
│   ├── backend-api-engineer.md
│   ├── frontend-ui-architect.md
│   └── qa-verification-auditor.md
├── commands/                   # Các kịch bản lệnh chuẩn hóa (Playbooks)
│   ├── audit-page.md
│   ├── sync-docs.md
│   └── verify-release.md
├── hooks/                      # Cấu hình Lifecycle Hooks (Pre/PostToolUse)
│   ├── hooks.json
│   └── README.md
├── policies/                   # Chính sách bảo mật, hiệu năng CSDL & chống bịa phụ đề
│   ├── anti-hallucination-youtube.md
│   ├── database-and-caching.md
│   └── security-and-rbac.md
├── references/                 # Tài liệu tham chiếu kỹ thuật & lịch sử cập nhật
│   ├── api-endpoints.md
│   ├── changelog-archive.md
│   ├── design-tokens.md
│   ├── feature-modules.md
│   └── routes-directory.md
├── rules/                      # Quy tắc thiết kế UI/UX & quy ước Next.js 16
│   ├── documentation-sync.md
│   ├── nextjs-conventions.md
│   └── ui-ux-19-rules.md
├── skills/                     # Các gói kỹ năng chuyên sâu (On-Demand Progressive Disclosure)
│   ├── animation-vocabulary/
│   ├── apple-design/
│   ├── context-handoff/
│   ├── diagram-design/
│   ├── emil-design-eng/
│   ├── improve-animations/
│   ├── qa-testing/
│   └── review-animations/
└── README.md                   # Tài liệu hướng dẫn cấu trúc .antigravity
```

---

## 🔗 Cơ Chế Tích Hợp Tự Động Với Antigravity IDE / CLI

- **Skills Discovery (`.agents/skills.json`)**: Tự động đăng ký `.antigravity/skills` vào hệ thống Progressive Disclosure của Antigravity (chỉ nạp nội dung `SKILL.md` khi tác vụ cần đến, tiết kiệm tối đa Context Window).
- **Rules & Policies (`.agents/AGENTS.md` & `AGENTS.md`)**: Liên kết trực tiếp tới `.antigravity/rules/` và `.antigravity/references/`.
