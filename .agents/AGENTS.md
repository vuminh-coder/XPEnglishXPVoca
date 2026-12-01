<!-- BEGIN:project-rules -->
# Workspace Custom Rules

## Modular Documentation & `.antigravity` Structure Rule
All detailed specifications, route catalogs, design tokens, policies, rules, and agent skills are organized modularly inside `.antigravity/`:
- `.antigravity/rules/` — `[luôn đọc]` Token-lean core rules divided into `agent/`, `code/`, and `docs/`.
- `.antigravity/agents/` — `[khi nhận vai]` Role definitions for specialized agents.
- `.antigravity/commands/` — `[khi bạn gõ lệnh]` Reusable command playbooks (`/build`, `/audit-page`, `/sync-docs`, `/verify-release`).
- `.antigravity/hooks/` — `[tự động]` Lifecycle hook configurations.
- `.antigravity/policies/` — `[khi sắp ghi file]` File safety, DB caching, RBAC/anti-cheat, and YouTube anti-hallucination policies.
- `.antigravity/references/` — `[khi cần tra]` Modular technical documentation (`architecture-and-roadmap.md`, `ui-ux-guidelines.md`, `design-tokens.md`, `routes-directory.md`, `api-endpoints.md`, `feature-modules.md`, `changelog-archive.md`).
- `.antigravity/skills/` — `[khi đúng việc]` On-demand skills registered via `.agents/skills.json`.

Whenever adding, modifying, or removing any pages, routes, features, or UI design tokens in this repository, keep `.antigravity/rules/` concise (high-signal mandates only), update the corresponding detailed file in `.antigravity/references/` or `.antigravity/policies/`, and keep the root `README.md` concise under 250 lines.

## Git Commit Language Rule
- Always write `git commit` messages (subject and optional body) in clear **Vietnamese**. You may keep a short lowercase type prefix (`feat:`, `fix:`, `chore:`, `refactor:`) followed by a Vietnamese description, e.g. `feat(dashboard): tinh gọn chữ và loại bỏ số liệu lặp`.
<!-- END:project-rules -->
