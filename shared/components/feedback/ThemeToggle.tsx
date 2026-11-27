'use client';

import {
  ThemeModeIcon,
  ThemePopoverButton,
} from '@/shared/components/feedback/ThemeSelector';
import { getThemeMeta, resolveThemeId, useUiStore } from '@/stores/uiStore';

export default function ThemeToggle() {
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const activeMeta = getThemeMeta(resolveThemeId(theme));

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-main transition-colors cursor-pointer inline-flex items-center justify-center"
      title={`Chuyển nhanh Sáng/Tối (${activeMeta.label})`}
      aria-label={`Chuyển nhanh Sáng/Tối (${activeMeta.label})`}
    >
      <ThemeModeIcon option={activeMeta} className="w-4 h-4" strokeWidth={2} />
    </button>
  );
}

export { ThemePopoverButton };