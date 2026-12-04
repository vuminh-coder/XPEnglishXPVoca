import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';
export type ThemePalette = 'folio';
export type ThemeId = 'light' | 'dark';
export type ThemePreference = ThemeId | 'system';

export interface ThemeOptionMeta {
  id: ThemeId;
  label: string;
  description: string;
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
export const DEFAULT_THEME_ID: ThemeId = 'light';
export const SIDEBAR_COLLAPSED_STORAGE_KEY = 'xp_sidebar_collapsed';

export function readPersistedSidebarCollapsed(): boolean | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY);
    if (raw === '1' || raw === 'true') return true;
    if (raw === '0' || raw === 'false') return false;
    return null;
  } catch {
    return null;
  }
}

export function writePersistedSidebarCollapsed(collapsed: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, collapsed ? '1' : '0');
  } catch {
    // Ignore storage quota or private mode errors
  }
}

/**
 * 2 cohesive Folio themes: Sáng (Giấy vở & mực bút máy) & Tối (Bàn học đêm).
 * Legacy theme keys (blue-*, purple-*, pink-*) auto-migrate cleanly to light / dark.
 */
export const THEME_OPTIONS: readonly ThemeOptionMeta[] = [
  {
    id: 'light',
    label: 'Sáng',
    description: 'Giấy vở trắng và mực xanh coban',
    mode: 'light',
    palette: 'folio',
    icon: 'sun',
    iconColorClass: 'text-brand-text',
    iconHex: '#0B4EA2',
    preview: {
      canvas: '#F6F8FB',
      subtle: '#EDF1F7',
      surface: '#FFFFFF',
      primary: '#0B4EA2',
      primaryLip: '#062B5C',
      border: '#D7E0EC',
      text: '#121B28',
    },
  },
  {
    id: 'dark',
    label: 'Tối',
    description: 'Nền học đêm dịu mắt và mực xanh dịu',
    mode: 'dark',
    palette: 'folio',
    icon: 'moon',
    iconColorClass: 'text-brand-text',
    iconHex: '#74B3FF',
    preview: {
      canvas: '#0C121D',
      subtle: '#1A2436',
      surface: '#131B29',
      primary: '#185BB5',
      primaryLip: '#0F3E80',
      border: '#253247',
      text: '#EEF2F7',
    },
  },
] as const;

const LEGACY_DARK_THEMES = new Set(['dark', 'blue-dark', 'purple-dark', 'pink-dark']);
const LEGACY_LIGHT_THEMES = new Set(['light', 'blue-light', 'purple-light', 'pink-light']);

const THEME_META_MAP = new Map<ThemeId, ThemeOptionMeta>(
  THEME_OPTIONS.map((option) => [option.id, option])
);

const OPPOSITE_MODE_MAP: Record<ThemeId, ThemeId> = {
  light: 'dark',
  dark: 'light',
};

export function normalizeLegacyThemePreference(value: unknown): ThemePreference | null {
  if (typeof value !== 'string') return null;
  if (value === 'system') return 'system';
  if (LEGACY_DARK_THEMES.has(value)) return 'dark';
  if (LEGACY_LIGHT_THEMES.has(value)) return 'light';
  return null;
}

export function isValidThemeId(value: unknown): value is ThemeId {
  return value === 'light' || value === 'dark';
}

export function isValidThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || isValidThemeId(value);
}

export function resolveThemeId(
  preference: ThemePreference | string | null | undefined,
  prefersDarkOS?: boolean
): ThemeId {
  const normalized = normalizeLegacyThemePreference(preference);
  if (normalized === 'light' || normalized === 'dark') {
    return normalized;
  }
  if (normalized === 'system') {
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
  setTheme: (theme: ThemePreference | string) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean, persist?: boolean) => void;
  initSidebarCollapsedFromStorage: () => boolean | null;
  setHideBottomNav: (hide: boolean) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  theme: DEFAULT_THEME_ID,
  sidebarOpen: false,
  sidebarCollapsed: false,
  hideBottomNav: false,

  setTheme: (theme) => {
    const normalized: ThemePreference =
      normalizeLegacyThemePreference(theme) ?? DEFAULT_THEME_ID;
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
  toggleSidebarCollapsed: () => {
    const next = !get().sidebarCollapsed;
    writePersistedSidebarCollapsed(next);
    set({ sidebarCollapsed: next });
  },
  setSidebarCollapsed: (collapsed: boolean, persist = false) => {
    if (persist) {
      writePersistedSidebarCollapsed(collapsed);
    }
    set({ sidebarCollapsed: collapsed });
  },
  initSidebarCollapsedFromStorage: () => {
    const persisted = readPersistedSidebarCollapsed();
    if (persisted !== null) {
      set({ sidebarCollapsed: persisted });
    }
    return persisted;
  },
  setHideBottomNav: (hide: boolean) => set({ hideBottomNav: hide }),
}));
