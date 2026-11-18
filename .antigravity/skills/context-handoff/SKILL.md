---
name: context-handoff
description: >-
  Structured context handoff protocol between agent turns, subagents, and multi-wave teamwork executions.
  Use when summarizing completed work, recording file-level changes, or preparing a handoff report.
---

# Context Handoff Skill

## Handoff Structure
When handing off work between agents or summarizing a multi-phase task, structure the handoff into 4 sections:

1. **Completed Changes (Exact File Paths & Line Ranges)**:
   - List every modified or created file with clickable `file://` links and a 1-line summary of the invariant changed.
2. **Preserved Contracts & Guardrails**:
   - Explicitly list store exports, API response shapes, and test suites that must remain backward-compatible.
3. **Verification Evidence**:
   - Record the exact command outputs observed for `npx eslint`, `npx tsc --noEmit`, `npx vitest run`, and `npx next build --webpack`.
4. **Remaining Open Items**:
   - Prioritize any pending items (`P0` -> `P1` -> `P2`) with exact file targets.
