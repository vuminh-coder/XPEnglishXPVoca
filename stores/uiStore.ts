import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';
export type ThemePalette = 'neutral' | 'purple' | 'pink' | 'blue';
export type ThemeId =
  | 'light'
  | 'dark'
  | 'purple-light'
  | 'purple-dark'
  | 'pink-light'
  | 'pink-dark'
  | 'blue-light'
  | 'blue-dark';
export type ThemePreference = ThemeId | 'system';

export interface ThemeOptionMeta {
  id: ThemeId;
  label: string;
  mode: ThemeMode;
  palette: ThemePalette;
  icon: 'sun' | 'moon';
  iconColorClass: string;
  iconHex: string;
  preview: {
    canvas: string;
    subtle: string;
    surface: string;
    primary: string;
    primaryLip: string;
    border: string;
    text: string;
  };
}

export const THEME_STORAGE_KEY = 'xp_theme_preference';
export const DEFAULT_THEME_ID: ThemeId = 'blue-light';

/**
 * 8 curated themes ordered to match the reference menu:
 * Sáng -> Tối -> Tím Sáng -> Tím Tối -> Hồng Sáng -> Hồng Tối -> Xanh Sáng -> Xanh Tối.
 */
export const THEME_OPTIONS: readonly ThemeOptionMeta[] = [
  {
    id: 'light',
    label: 'Sáng',
    mode: 'light',
    palette: 'neutral',
    icon: 'sun',
    iconColorClass: 'text-slate-900 dark:text-slate-100',
    iconHex: '#0f172a',
    preview: {
      canvas: '#fffefb',
      subtle: '#f4f5f7',
      surface: '#ffffff',
      primary: '#1e293b',
      primaryLip: '#0f172a',
      border: '#e2e8f0',
      text: '#0f172a',
    },
  },
  {
    id: 'dark',
    label: 'Tối',
    mode: 'dark',
    palette: 'neutral',
    icon: 'moon',
    iconColorClass: 'text-slate-900 dark:text-slate-200',
    iconHex: '#cbd5e1',
    preview: {
      canvas: '#090a0f',
      subtle: '#11131a',
      surface: '#151821',
      primary: '#475569',
      primaryLip: '#1e293b',
      border: '#262b38',
      text: '#f1f5f9',
    },
  },
  {
    id: 'purple-light',
    label: 'Tím Sáng',
    mode: 'light',
    palette: 'purple',
    icon: 'sun',
    iconColorClass: 'text-purple-500 dark:text-purple-400',
    iconHex: '#a855f7',
    preview: {
      canvas: '#fcfaff',
      subtle: '#f4effe',
      surface: '#ffffff',
      primary: '#7c3aed',
      primaryLip: '#5b21b6',
      border: '#e5dcf8',
      text: '#1e1338',
    },
  },
  {
    id: 'purple-dark',
    label: 'Tím Tối',
    mode: 'dark',
    palette: 'purple',
    icon: 'moon',
    iconColorClass: 'text-purple-400 dark:text-purple-300',
    iconHex: '#c084fc',
    preview: {
      canvas: '#0b0714',
      subtle: '#130d22',
      surface: '#18112b',
      primary: '#8b5cf6',
      primaryLip: '#5b21b6',
      border: '#2d2049',
      text: '#f5f3ff',
    },
  },
  {
    id: 'pink-light',
    label: 'Hồng Sáng',
    mode: 'light',
    palette: 'pink',
    icon: 'sun',
    iconColorClass: 'text-pink-500 dark:text-pink-400',
    iconHex: '#ec4899',
    preview: {
      canvas: '#fff9fb',
      subtle: '#fdeef4',
      surface: '#ffffff',
      primary: '#db2777',
      primaryLip: '#9d174d',
      border: '#f7d6e6',
      text: '#381224',
    },
  },
  {
    id: 'pink-dark',
    label: 'Hồng Tối',
    mode: 'dark',
    palette: 'pink',
    icon: 'moon',
    iconColorClass: 'text-pink-400 dark:text-pink-300',
    iconHex: '#f472b6',
    preview: {
      canvas: '#12070d',
      subtle: '#1b0c15',
      surface: '#23101c',
      primary: '#e14f96',
      primaryLip: '#9d174d',
      border: '#3f1c31',
      text: '#fdf2f8',
    },
  },
  {
    id: 'blue-light',
    label: 'Xanh Sáng',
    mode: 'light',
    palette: 'blue',
    icon: 'sun',
    iconColorClass: 'text-blue-600 dark:text-blue-400',
    iconHex: '#2563eb',
    preview: {
      canvas: '#f8fbff',
      subtle: '#edf4ff',
      surface: '#ffffff',
      primary: '#0059bb',
      primaryLip: '#003d82',
      border: '#d8e6fa',
      text: '#0f172a',
    },
  },
  {
    id: 'blue-dark',
    label: 'Xanh Tối',
    mode: 'dark',
    palette: 'blue',
    icon: 'moon',
    iconColorClass: 'text-blue-400 dark:text-blue-300',
    iconHex: '#60a5fa',
    preview: {
      canvas: '#040914',
      subtle: '#091326',
      surface: '#0e1b33',
      primary: '#4f86c6',
      primaryLip: '#2f5a8f',
      border: '#1c3259',
      text: '#eff6ff',
    },
  },
] as const;

const THEME_META_MAP = new Map<ThemeId, ThemeOptionMeta>(
  THEME_OPTIONS.map((option) => [option.id, option])
);

const OPPOSITE_MODE_MAP: Record<ThemeId, ThemeId> = {
  light: 'dark',
  dark: 'light',
  'purple-light': 'purple-dark',
  'purple-dark': 'purple-light',
  'pink-light': 'pink-dark',
  'pink-dark': 'pink-light',
  'blue-light': 'blue-dark',
  'blue-dark': 'blue-light',
};

export function isValidThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_META_MAP.has(value as ThemeId);
}

export function isValidThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || isValidThemeId(value);
}

export function resolveThemeId(
  preference: ThemePreference | string | null | undefined,
  prefersDarkOS?: boolean
): ThemeId {
  if (isValidThemeId(preference)) {
    return preference;
  }
  if (preference === 'system') {
    const isDark =
      typeof prefersDarkOS === 'boolean'
        ? prefersDarkOS
        : typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches;
    return isDark ? 'dark' : 'light';
  }
  return DEFAULT_THEME_ID;
}

export function getThemeMeta(themeId: ThemeId): ThemeOptionMeta {
  return THEME_META_MAP.get(themeId) ?? THEME_META_MAP.get(DEFAULT_THEME_ID)!;
}

export function resolveThemeAttributes(
  preference: ThemePreference | string | null | undefined,
  prefersDarkOS?: boolean
): {
  themeId: ThemeId;
  mode: ThemeMode;
  palette: ThemePalette;
  themeColor: string;
} {
  const themeId = resolveThemeId(preference, prefersDarkOS);
  const meta = getThemeMeta(themeId);
  return {
    themeId: meta.id,
    mode: meta.mode,
    palette: meta.palette,
    themeColor: meta.preview.canvas,
  };
}

export function isDarkTheme(
  preference: ThemePreference | string | null | undefined,
  prefersDarkOS?: boolean
): boolean {
  return resolveThemeAttributes(preference, prefersDarkOS).mode === 'dark';
}

export function getOppositeModeTheme(
  preference: ThemePreference | string | null | undefined,
  prefersDarkOS?: boolean
): ThemeId {
  const resolvedId = resolveThemeId(preference, prefersDarkOS);
  return OPPOSITE_MODE_MAP[resolvedId];
}

export function applyThemeAttributesToDocument(
  preference: ThemePreference | string | null | undefined
): ThemeId {
  const resolved = resolveThemeAttributes(preference);
  if (typeof document === 'undefined') {
    return resolved.themeId;
  }
  const root = document.documentElement;
  root.setAttribute('data-theme', resolved.mode);
  root.setAttribute('data-theme-id', resolved.themeId);
  root.setAttribute('data-palette', resolved.palette);
  root.style.colorScheme = resolved.mode;

  const themeMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"][data-xp-theme-color]'
  );
  if (themeMeta) {
    themeMeta.setAttribute('content', resolved.themeColor);
  }
  return resolved.themeId;
}

interface UiState {
  theme: ThemePreference;
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  hideBottomNav: boolean;
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setHideBottomNav: (hide: boolean) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  theme: DEFAULT_THEME_ID,
  sidebarOpen: false,
  sidebarCollapsed: false,
  hideBottomNav: false,

  setTheme: (theme) => {
    const normalized: ThemePreference = isValidThemePreference(theme)
      ? theme
      : DEFAULT_THEME_ID;
    applyThemeAttributesToDocument(normalized);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, normalized);
      } catch {
        // Ignore storage quota or private mode errors
      }
    }
    set({ theme: normalized });
  },

  toggleTheme: () => {
    const next = getOppositeModeTheme(get().theme);
    applyThemeAttributesToDocument(next);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage quota or private mode errors
      }
    }
    set({ theme: next });
  },

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleSidebarCollapsed: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed: boolean) => set({ sidebarCollapsed: collapsed }),
  setHideBottomNav: (hide: boolean) => set({ hideBottomNav: hide }),
}));
