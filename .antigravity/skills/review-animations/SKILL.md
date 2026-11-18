---
name: review-animations
description: >-
  Audit checklist for reviewing motion quality, CLS impact, and performance of animations across XP English pages.
  Use when auditing a page's motion design, checking skeleton-to-content transitions, or diagnosing frame drops.
---

# Review Animations Skill

## Motion Audit Checklist
1. **Zero CLS on Hydration (`0px CLS`)**:
   - Does `loading.tsx` match the exact padding, border radius (`rounded-2xl`), and grid proportions (`lg:grid-cols-12`) of `page.tsx`?
   - Does the LCP heading (`<h1>`) stay mounted in the DOM during loading?
2. **Duration & Damping Bounds**:
   - Micro-interactions and tab switches should settle within `150ms–320ms`.
   - Spring animations should be critically damped (`stiffness: 420–500`, `damping: 30–35`) with no excessive oscillation.
3. **CPU / Main-Thread Idle Cost**:
   - Verify that idle pages have at most 1 ambient animation and pause it automatically when `useReducedMotion()` is true.
