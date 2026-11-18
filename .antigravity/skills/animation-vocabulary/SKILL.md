---
name: animation-vocabulary
description: >-
  Standardized Framer Motion and CSS animation vocabulary for XP English.
  Use when implementing spring transitions, shared layoutId pills, stagger entrances,
  Bezier curve morphing, or micro-interactions.
---

# Animation Vocabulary Skill

## 1. Spring Physics Tokens (Framer Motion)
- **Segmented Tab / Pill Indicator (`layoutId`)**:
  ```tsx
  transition={{ type: "spring", stiffness: 450, damping: 32 }}
  ```
- **Card Hover & Tap Micro-Interaction**:
  ```tsx
  whileHover={{ y: -1 }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: "spring", stiffness: 350, damping: 20 }}
  ```
- **Modal / Popover Entrance**:
  ```tsx
  initial={{ opacity: 0, scale: 0.96, y: 6 }}
  animate={{ opacity: 1, scale: 1, y: 0 }}
  exit={{ opacity: 0, scale: 0.96, y: 4 }}
  transition={{ duration: 0.16, ease: "easeOut" }}
  ```

## 2. Continuous Path Interpolation
- For SVG waveform/Bezier curves (`DashboardSkillChartCard`, `HighDpiWaveformChart`), interpolate Y-coordinates via `requestAnimationFrame` with cubic ease-out (`1 - Math.pow(1 - progress, 3)`) over `320ms`.

## 3. Accessibility & Reduced Motion
- Always call `useReducedMotion()` from `framer-motion` on infinite or ambient animations (`StreakFlame3D`) and disable looping keyframes when the user prefers reduced motion.
