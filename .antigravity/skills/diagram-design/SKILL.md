---
name: diagram-design
description: >-
  Guidelines for authoring clear Mermaid architecture, sequence, and state diagrams in markdown artifacts and reports.
  Use when visualizing system architecture, data flows, SWR caching pipelines, or component hierarchies.
---

# Diagram Design Skill

## Supported Mermaid Diagram Types
Only use supported Mermaid diagram types in reports and artifacts:
- `flowchart TD` / `flowchart LR`
- `sequenceDiagram`
- `stateDiagram-v2`
- `classDiagram`
- `erDiagram`

## Syntax Safety Rules
1. **Always Quote Labels with Special Characters**:
   - Write `nodeId["Component (React.memo)"]` instead of `nodeId[Component (React.memo)]`.
2. **No HTML Tags Inside Labels**:
   - Use plain text or line breaks without raw `<br/>` tags inside node definitions.
3. **Color & Semantic Grouping**:
   - Group related layers (`Client UI`, `Zustand Store`, `Next.js API Route`, `Prisma / Redis`) using `subgraph` blocks.
