---
name: apple-design
description: >-
  Apple Human Interface and Bento Grid design principles tailored for XP English.
  Use when designing or refactoring cards, headers, typography hierarchy, concentric border radii,
  and warm paper surfaces.
---

# Apple & Bento Design System Skill

## 1. Surface & Elevation Architecture
- **Canvas Background**: Warm paper `#fffefb` in Light Mode (`bg-[#fffefb] dark:bg-slate-950`) to eliminate eye strain during long study sessions.
- **Outer Bento Card**: `rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-slate-200/50 dark:shadow-black/40`.
- **Concentric Inner Elements (Rule #10)**: Inner pods, tab bars, and sub-cards use `rounded-xl`; buttons and badges inside them use `rounded-lg` or `rounded-md`.

## 2. Optical Typography & Hierarchy
- **Minimum Font Size**: Never use font sizes smaller than `11px` (`text-[11px]` only for mono badges; `text-xs` `12px` minimum for all readable labels and body copy).
- **Tabular Numerals**: Always apply `tabular-nums` (`font-mono` or `font-display`) on counters, timers, XP readouts, streak numbers, and progress percentages so digits never jitter.
- **Single Primary CTA (Rule #18)**: At most one solid Royal Blue (`#0059bb`) Primary CTA per view; secondary actions use tonal fills (`bg-blue-50 text-[#0059bb]` or `bg-emerald-50 text-emerald-700`).
