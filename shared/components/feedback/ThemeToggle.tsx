'use client';

import {
  ThemeModeIcon,
  ThemePopoverButton,
} from '@/shared/components/feedback/ThemeSelector';
import { useUiStore } from '@/stores/uiStore';

export default function ThemeToggle() {
  const resolvedTheme = useUiStore((state) => state.resolvedTheme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const label =
    resolvedTheme === 'dark'
      ? 'Chuyển sang chế độ sáng'
      : 'Chuyển sang chế độ tối';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="w-9 h-9 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-[var(--color-control-border)] text-main transition-colors cursor-pointer inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
      title={label}
      aria-label={label}
    >
      <ThemeModeIcon mode={resolvedTheme} className="w-4 h-4" strokeWidth={2} />
    </button>
  );
}

export { ThemePopoverButton };
