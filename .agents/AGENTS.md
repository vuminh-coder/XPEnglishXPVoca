<!-- BEGIN:project-rules -->
# Workspace Custom Rules

## Modular Documentation & `.antigravity` Structure Rule
All detailed specifications, route catalogs, design tokens, policies, rules, and agent skills are organized modularly inside `.antigravity/`:
- `.antigravity/agents/` — Role definitions for specialized agents.
- `.antigravity/commands/` — Reusable workflow playbooks.
- `.antigravity/hooks/` — Lifecycle hook configurations.
- `.antigravity/policies/` — Security, DB caching, and anti-hallucination policies.
- `.antigravity/references/` — Modular technical documentation (`routes-directory.md`, `api-endpoints.md`, `design-tokens.md`, `feature-modules.md`, `changelog-archive.md`).
- `.antigravity/rules/` — UI/UX 20 rules, Next.js 16 conventions, and documentation sync rules.
- `.antigravity/skills/` — On-demand skills registered via `.agents/skills.json`.

Whenever adding, modifying, or removing any pages, routes, features, or UI design tokens in this repository, update the corresponding modular file in `.antigravity/references/` (and keep the root `README.md` concise under 250 lines).
<!-- END:project-rules -->
