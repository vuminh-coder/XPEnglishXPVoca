---
name: emil-design-eng
description: >-
  Emil Kowalski-inspired design engineering principles for tactile, responsive, 60fps web interfaces.
  Use when polishing interactive widgets, button feedback, drawers, popovers, and zero-CLS transitions.
---

# Emil Design Engineering Skill

## Core Principles
1. **Tactile Responsiveness**:
   - Every interactive control must respond on press (`active:scale-95` or `active:scale-98`) within 16ms.
   - Pair optimistic state updates with instant visual confirmation and background server persistence + rollback on failure.
2. **GPU-Composited Properties Only**:
   - Animate `transform` (`translate`, `scale`, `rotate`) and `opacity` rather than layout properties (`height`, `width`, `top`, `left`).
   - Never run `getBoundingClientRect()` inside `ResizeObserver` + `setTimeout` loops to force inline pixel heights; let CSS Flexbox/Grid resolve layout natively.
3. **Container-Scoped Scrolling**:
   - In horizontal word tracks (Dictation / Shadowing), use `container.scrollTo({ left })` instead of `element.scrollIntoView()` so the main window never jumps (`window.scrollY === 0px`).
