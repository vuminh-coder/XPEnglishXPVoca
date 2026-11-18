---
name: improve-animations
description: >-
  Workflow for upgrading and optimizing UI animations for smoothness, reduced-motion accessibility, and zero layout thrashing.
  Use when refactoring janky transitions, replacing height animations with flexbox, or adding reduced-motion support.
---

# Improve Animations Skill

## Step-by-Step Optimization Workflow
1. **Eliminate Layout Thrashing**:
   - Search for inline `style={{ height }}` driven by `ResizeObserver` or `getBoundingClientRect()`.
   - Replace with CSS Grid (`items-stretch`) or Flexbox (`flex-1 min-h-0 overflow-y-auto`).
2. **Respect `prefers-reduced-motion`**:
   - Import `useReducedMotion` from `framer-motion`.
   - Gate all `repeat: Infinity` animations (`StreakFlame3D`, ambient glows, floating sparks) behind `const shouldAnimate = animate && !prefersReducedMotion;`.
3. **Stabilize `requestAnimationFrame` Hooks**:
   - Store current animated values in a `useRef` (`currentYRef`) rather than reading React state inside `useEffect` dependencies, and memoize target arrays with `useMemo`.
