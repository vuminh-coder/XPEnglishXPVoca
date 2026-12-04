import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedThemeMode = 'light' | 'dark';
export type ThemePalette = 'blue' | 'purple' | 'pink' | 'neutral';

export interface ThemePreferenceState {
  mode: ThemeMode;
  palette: ThemePalette;
}

/** Compat aliases kept for existing consumers/tests expecting `'light' | 'dark'` */
export type ThemeId = ResolvedThemeMode;
export type ThemePreference = ThemeId | 'system';

export interface ThemeModeOptionMeta {
  id: ThemeMode;
  label: string;
  shortLabel: string;
  description: string;
}

export interface ThemePalettePreviewColors {
  canvas: string;
  sidebar: string;
  surface: string;
  primary: string;
  primaryLip: string;
  primaryText: string;
  primaryTint: string;
  border: string;
  text: string;
  textSecondary: string;
}

export interface ThemePaletteOptionMeta {
  id: ThemePalette;
  label: string;
  description: string;
  swatch: {
    light: string;
    dark: string;
  };
  preview: {
    light: ThemePalettePreviewColors;
    dark: ThemePalettePreviewColors;
  };
}

export interface ThemeOptionMeta {
  id: ThemeId;
  label: string;
  description: string;
  mode: ResolvedThemeMode;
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
export const SIDEBAR_COLLAPSED_STORAGE_KEY = 'xp_sidebar_collapsed';
export const DEFAULT_THEME_ID: ThemeId = 'light';
export const DEFAULT_THEME_PREFERENCE: ThemePreferenceState = {
  mode: 'system',
  palette: 'blue',
};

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

export const THEME_MODES: readonly ThemeModeOptionMeta[] = [
  {
    id: 'light',
    label: 'Sáng',
    shortLabel: 'Sáng',
    description: 'Nền giấy sáng rõ, dễ đọc ban ngày',
  },
  {
    id: 'dark',
    label: 'Tối',
    shortLabel: 'Tối',
    description: 'Nền tối dịu mắt, giảm chói ban đêm',
  },
  {
    id: 'system',
    label: 'Theo thiết bị',
    shortLabel: 'Thiết bị',
    description: 'Tự động theo cài đặt sáng hoặc tối của hệ điều hành',
  },
] as const;

export const THEME_PALETTES: readonly ThemePaletteOptionMeta[] = [
  {
    id: 'blue',
    label: 'Xanh coban',
    description: 'Mặc định mực xanh bút máy truyền thống',
    swatch: {
      light: '#0b4ea2',
      dark: '#7bb7ff',
    },
    preview: {
      light: {
        canvas: '#f7f9fc',
        sidebar: '#f2f5fa',
        surface: '#ffffff',
        primary: '#0b4ea2',
        primaryLip: '#062b5c',
        primaryText: '#0b4ea2',
        primaryTint: '#eaf1fb',
        border: '#d7e0ec',
        text: '#121b28',
        textSecondary: '#435166',
      },
      dark: {
        canvas: '#0d121c',
        sidebar: '#101622',
        surface: '#141c2b',
        primary: '#1b5eb8',
        primaryLip: '#114184',
        primaryText: '#7bb7ff',
        primaryTint: '#162640',
        border: '#263349',
        text: '#eff3f9',
        textSecondary: '#b2c0d4',
      },
    },
  },
  {
    id: 'purple',
    label: 'Tím',
    description: 'Sắc tím mực tập trung, dịu thị giác',
    swatch: {
      light: '#6d28d9',
      dark: '#c4a9ff',
    },
    preview: {
      light: {
        canvas: '#faf8fd',
        sidebar: '#f5f1fc',
        surface: '#ffffff',
        primary: '#6d28d9',
        primaryLip: '#451691',
        primaryText: '#5e22c2',
        primaryTint: '#f2ebfe',
        border: '#d7e0ec',
        text: '#121b28',
        textSecondary: '#435166',
      },
      dark: {
        canvas: '#100e1b',
        sidebar: '#131021',
        surface: '#171426',
        primary: '#7338d9',
        primaryLip: '#5223a8',
        primaryText: '#c4a9ff',
        primaryTint: '#261b44',
        border: '#2e2847',
        text: '#eff3f9',
        textSecondary: '#b2c0d4',
      },
    },
  },
  {
    id: 'pink',
    label: 'Hồng',
    description: 'Sắc hồng lan lạnh tách biệt rõ với màu báo lỗi',
    swatch: {
      light: '#9e1970',
      dark: '#ef88cc',
    },
    preview: {
      light: {
        canvas: '#fdf7fb',
        sidebar: '#faeff7',
        surface: '#ffffff',
        primary: '#9e1970',
        primaryLip: '#620c44',
        primaryText: '#96176a',
        primaryTint: '#fcebf6',
        border: '#d7e0ec',
        text: '#121b28',
        textSecondary: '#435166',
      },
      dark: {
        canvas: '#160e16',
        sidebar: '#191019',
        surface: '#1e141e',
        primary: '#a8287c',
        primaryLip: '#7b1959',
        primaryText: '#ef88cc',
        primaryTint: '#361931',
        border: '#3d283d',
        text: '#eff3f9',
        textSecondary: '#b2c0d4',
      },
    },
  },
  {
    id: 'neutral',
    label: 'Trung tính',
    description: 'Than chì đơn sắc tối giản, tập trung vào chữ',
    swatch: {
      light: '#242e3d',
      dark: '#cbd5e1',
    },
    preview: {
      light: {
        canvas: '#f8f9fa',
        sidebar: '#f1f3f5',
        surface: '#ffffff',
        primary: '#242e3d',
        primaryLip: '#0b1017',
        primaryText: '#242e3d',
        primaryTint: '#eaeff5',
        border: '#d7e0ec',
        text: '#121b28',
        textSecondary: '#435166',
      },
      dark: {
        canvas: '#111318',
        sidebar: '#14171d',
        surface: '#181b22',
        primary: '#475569',
        primaryLip: '#2f3a4b',
        primaryText: '#cbd5e1',
        primaryTint: '#252c38',
        border: '#2e3442',
        text: '#eff3f9',
        textSecondary: '#b2c0d4',
      },
    },
  },
] as const;

export const THEME_OPTIONS: readonly ThemeOptionMeta[] = [
  {
    id: 'light',
    label: 'Sáng',
    description: 'Giấy vở trắng và mực xanh coban',
    mode: 'light',
    palette: 'blue',
    icon: 'sun',
    iconColorClass: 'text-brand-text',
    iconHex: '#0b4ea2',
    preview: {
      canvas: '#f7f9fc',
      subtle: '#edf1f7',
      surface: '#ffffff',
      primary: '#0b4ea2',
      primaryLip: '#062b5c',
      border: '#d7e0ec',
      text: '#121b28',
    },
  },
  {
    id: 'dark',
    label: 'Tối',
    description: 'Nền học đêm dịu mắt và mực xanh dịu',
    mode: 'dark',
    palette: 'blue',
    icon: 'moon',
    iconColorClass: 'text-brand-text',
    iconHex: '#7bb7ff',
    preview: {
      canvas: '#0d121c',
      subtle: '#1b2538',
      surface: '#141c2b',
      primary: '#1b5eb8',
      primaryLip: '#114184',
      border: '#263349',
      text: '#eff3f9',
    },
  },
] as const;

const THEME_PALETTE_MAP = new Map<ThemePalette, ThemePaletteOptionMeta>(
  THEME_PALETTES.map((option) => [option.id, option])
);

const THEME_META_MAP = new Map<ThemeId, ThemeOptionMeta>(
  THEME_OPTIONS.map((option) => [option.id, option])
);

const LEGACY_STORAGE_MAP: Record<string, ThemePreferenceState> = {
  'blue-light': { mode: 'light', palette: 'blue' },
  'blue-dark': { mode: 'dark', palette: 'blue' },
  'purple-light': { mode: 'light', palette: 'purple' },
  'purple-dark': { mode: 'dark', palette: 'purple' },
  'pink-light': { mode: 'light', palette: 'pink' },
  'pink-dark': { mode: 'dark', palette: 'pink' },
  light: { mode: 'light', palette: 'neutral' },
  dark: { mode: 'dark', palette: 'neutral' },
  system: { mode: 'system', palette: 'blue' },
};

const LEGACY_DARK_THEMES = new Set(['dark', 'blue-dark', 'purple-dark', 'pink-dark']);
const LEGACY_LIGHT_THEMES = new Set(['light', 'blue-light', 'purple-light', 'pink-light']);

export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function isValidThemePalette(value: unknown): value is ThemePalette {
  return value === 'blue' || value === 'purple' || value === 'pink' || value === 'neutral';
}

export function isValidThemeId(value: unknown): value is ThemeId {
  return value === 'light' || value === 'dark';
}

export function isValidThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || isValidThemeId(value);
}

export function getThemePaletteMeta(palette: ThemePalette): ThemePaletteOptionMeta {
  return THEME_PALETTE_MAP.get(palette) ?? THEME_PALETTE_MAP.get(DEFAULT_THEME_PREFERENCE.palette)!;
}

export function readSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

export function resolveThemeMode(
  mode: ThemeMode,
  prefersDarkOS?: boolean
): ResolvedThemeMode {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  const isDark =
    typeof prefersDarkOS === 'boolean' ? prefersDarkOS : readSystemPrefersDark();
  return isDark ? 'dark' : 'light';
}

export function parseThemePreferenceWithStatus(raw: unknown): {
  preference: ThemePreferenceState;
  migrated: boolean;
  valid: boolean;
} {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    if (isValidThemeMode(obj.mode) && isValidThemePalette(obj.palette)) {
      return {
        preference: { mode: obj.mode, palette: obj.palette },
        migrated: false,
        valid: true,
      };
    }
    return {
      preference: { ...DEFAULT_THEME_PREFERENCE },
      migrated: true,
      valid: false,
    };
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed in LEGACY_STORAGE_MAP) {
      return {
        preference: { ...LEGACY_STORAGE_MAP[trimmed] },
        migrated: true,
        valid: true,
      };
    }
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as Record<string, unknown>;
        if (
          parsed &&
          typeof parsed === 'object' &&
          !Array.isArray(parsed) &&
          isValidThemeMode(parsed.mode) &&
          isValidThemePalette(parsed.palette)
        ) {
          return {
            preference: { mode: parsed.mode, palette: parsed.palette },
            migrated: false,
            valid: true,
          };
        }
      } catch {
        // Malformed JSON falls through to default
      }
    }
    return {
      preference: { ...DEFAULT_THEME_PREFERENCE },
      migrated: true,
      valid: false,
    };
  }

  return {
    preference: { ...DEFAULT_THEME_PREFERENCE },
    migrated: false,
    valid: false,
  };
}

export function parseThemePreference(raw: unknown): ThemePreferenceState {
  return parseThemePreferenceWithStatus(raw).preference;
}

export function serializeThemePreference(pref: ThemePreferenceState): string {
  const mode: ThemeMode = isValidThemeMode(pref.mode)
    ? pref.mode
    : DEFAULT_THEME_PREFERENCE.mode;
  const palette: ThemePalette = isValidThemePalette(pref.palette)
    ? pref.palette
    : DEFAULT_THEME_PREFERENCE.palette;
  return JSON.stringify({ mode, palette });
}

export function writeThemePreferenceToStorage(pref: ThemePreferenceState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, serializeThemePreference(pref));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function readAndMigrateThemePreference(): ThemePreferenceState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_THEME_PREFERENCE };
  }

  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw !== null && raw !== '') {
      const result = parseThemePreferenceWithStatus(raw);
      if (result.migrated) {
        writeThemePreferenceToStorage(result.preference);
      }
      return result.preference;
    }

    // Backwards fallback if pre-existing user only stored xp_user_settings.darkMode
    const legacySettingsRaw = localStorage.getItem('xp_user_settings');
    if (legacySettingsRaw) {
      const parsedSettings = JSON.parse(legacySettingsRaw) as Record<string, unknown>;
      if (parsedSettings && typeof parsedSettings.darkMode === 'boolean') {
        const migratedFromSettings: ThemePreferenceState = {
          mode: parsedSettings.darkMode ? 'dark' : 'light',
          palette: DEFAULT_THEME_PREFERENCE.palette,
        };
        writeThemePreferenceToStorage(migratedFromSettings);
        return migratedFromSettings;
      }
    }
  } catch {
    // Ignore localStorage access restrictions
  }

  return { ...DEFAULT_THEME_PREFERENCE };
}

let themeSwitchingRaf1: number | null = null;
let themeSwitchingRaf2: number | null = null;
let themeSwitchingFallbackTimer: ReturnType<typeof setTimeout> | null = null;

function cleanupThemeSwitchingHandles(): void {
  if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
    if (themeSwitchingRaf1 !== null) window.cancelAnimationFrame(themeSwitchingRaf1);
    if (themeSwitchingRaf2 !== null) window.cancelAnimationFrame(themeSwitchingRaf2);
  }
  if (themeSwitchingFallbackTimer !== null) {
    clearTimeout(themeSwitchingFallbackTimer);
  }
  themeSwitchingRaf1 = null;
  themeSwitchingRaf2 = null;
  themeSwitchingFallbackTimer = null;
}

export function applyThemePreferenceToDocument(
  preference: ThemePreferenceState,
  options?: {
    prefersDarkOS?: boolean;
    disableTransitions?: boolean;
  }
): ResolvedThemeMode {
  const mode: ThemeMode = isValidThemeMode(preference.mode)
    ? preference.mode
    : DEFAULT_THEME_PREFERENCE.mode;
  const palette: ThemePalette = isValidThemePalette(preference.palette)
    ? preference.palette
    : DEFAULT_THEME_PREFERENCE.palette;
  const resolved = resolveThemeMode(mode, options?.prefersDarkOS);

  if (typeof document === 'undefined') {
    return resolved;
  }

  const root = document.documentElement;
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shouldTemporarilyDisableTransitions =
    Boolean(options?.disableTransitions) && !prefersReduced;

  if (shouldTemporarilyDisableTransitions) {
    cleanupThemeSwitchingHandles();
    root.classList.add('theme-switching');
  }

  root.setAttribute('data-theme', resolved);
  root.setAttribute('data-theme-id', resolved);
  root.setAttribute('data-palette', palette);
  root.style.colorScheme = resolved;

  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"][data-xp-theme-color]'
  );
  if (meta) {
    const paletteMeta = getThemePaletteMeta(palette);
    meta.setAttribute('content', paletteMeta.preview[resolved].canvas);
  }

  if (shouldTemporarilyDisableTransitions) {
    const removeClass = () => {
      root.classList.remove('theme-switching');
      cleanupThemeSwitchingHandles();
    };
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      themeSwitchingRaf1 = window.requestAnimationFrame(() => {
        themeSwitchingRaf2 = window.requestAnimationFrame(removeClass);
      });
      themeSwitchingFallbackTimer = setTimeout(removeClass, 80);
    } else {
      themeSwitchingFallbackTimer = setTimeout(removeClass, 32);
    }
  }

  return resolved;
}

/* -------------------------------------------------------------------------- */
/* Thin Compatibility Layer (for existing callers/tests)                      */
/* -------------------------------------------------------------------------- */

export function normalizeLegacyThemePreference(value: unknown): ThemePreference | null {
  if (typeof value !== 'string') return null;
  if (value === 'system') return 'system';
  if (LEGACY_DARK_THEMES.has(value)) return 'dark';
  if (LEGACY_LIGHT_THEMES.has(value)) return 'light';
  return null;
}

export function resolveThemeId(
  preference: ThemePreference | string | null | undefined,
  prefersDarkOS?: boolean
): ThemeId {
  const parsed = parseThemePreference(preference);
  return resolveThemeMode(parsed.mode, prefersDarkOS);
}

export function getThemeMeta(themeId: ThemeId): ThemeOptionMeta {
  return THEME_META_MAP.get(themeId) ?? THEME_META_MAP.get(DEFAULT_THEME_ID)!;
}

export function resolveThemeAttributes(
  preference: ThemePreference | string | null | undefined,
  prefersDarkOS?: boolean
): {
  themeId: ThemeId;
  mode: ResolvedThemeMode;
  palette: ThemePalette;
  themeColor: string;
} {
  const parsed = parseThemePreference(preference);
  const resolved = resolveThemeMode(parsed.mode, prefersDarkOS);
  const paletteMeta = getThemePaletteMeta(parsed.palette);
  return {
    themeId: resolved,
    mode: resolved,
    palette: parsed.palette,
    themeColor: paletteMeta.preview[resolved].canvas,
  };
}

export function isDarkTheme(
  preference: ThemePreference | string | null | undefined,
  prefersDarkOS?: boolean
): boolean {
  if (isValidThemeId(preference)) return preference === 'dark';
  if (preference === 'system') return resolveThemeMode('system', prefersDarkOS) === 'dark';
  return resolveThemeAttributes(preference, prefersDarkOS).mode === 'dark';
}

export function getOppositeModeTheme(
  preference: ThemePreference | string | null | undefined,
  prefersDarkOS?: boolean
): ThemeId {
  return isDarkTheme(preference, prefersDarkOS) ? 'light' : 'dark';
}

export function applyThemeAttributesToDocument(
  preference: ThemePreference | string | null | undefined
): ThemeId {
  const parsed = parseThemePreference(preference);
  return applyThemePreferenceToDocument(parsed, { disableTransitions: false });
}

interface UiState {
  mode: ThemeMode;
  palette: ThemePalette;
  resolvedTheme: ResolvedThemeMode;
  /** Compat field mirroring `mode === 'system' ? 'system' : resolvedTheme` */
  theme: ThemePreference;
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  hideBottomNav: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setThemePalette: (palette: ThemePalette) => void;
  setThemePreference: (
    preference: ThemePreferenceState,
    options?: { persist?: boolean; disableTransitions?: boolean }
  ) => void;
  syncThemeFromStorage: () => ThemePreferenceState;
  refreshSystemTheme: (prefersDarkOS?: boolean) => void;
  /** Compat setter: accepts mode `'light'|'dark'|'system'`, legacy key, or JSON */
  setTheme: (theme: ThemePreference | string) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean, persist?: boolean) => void;
  initSidebarCollapsedFromStorage: () => boolean | null;
  setHideBottomNav: (hide: boolean) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  mode: DEFAULT_THEME_PREFERENCE.mode,
  palette: DEFAULT_THEME_PREFERENCE.palette,
  resolvedTheme: resolveThemeMode(DEFAULT_THEME_PREFERENCE.mode),
  theme: 'system',
  sidebarOpen: false,
  sidebarCollapsed: false,
  hideBottomNav: false,

  setThemePreference: (preference, options) => {
    const mode: ThemeMode = isValidThemeMode(preference.mode)
      ? preference.mode
      : DEFAULT_THEME_PREFERENCE.mode;
    const palette: ThemePalette = isValidThemePalette(preference.palette)
      ? preference.palette
      : DEFAULT_THEME_PREFERENCE.palette;
    const resolvedTheme = applyThemePreferenceToDocument(
      { mode, palette },
      { disableTransitions: options?.disableTransitions ?? true }
    );
    if (options?.persist !== false) {
      writeThemePreferenceToStorage({ mode, palette });
    }
    set({
      mode,
      palette,
      resolvedTheme,
      theme: mode === 'system' ? 'system' : resolvedTheme,
    });
  },

  setThemeMode: (mode) => {
    const validMode: ThemeMode = isValidThemeMode(mode)
      ? mode
      : DEFAULT_THEME_PREFERENCE.mode;
    get().setThemePreference(
      { mode: validMode, palette: get().palette },
      { persist: true, disableTransitions: true }
    );
  },

  setThemePalette: (palette) => {
    const validPalette: ThemePalette = isValidThemePalette(palette)
      ? palette
      : DEFAULT_THEME_PREFERENCE.palette;
    get().setThemePreference(
      { mode: get().mode, palette: validPalette },
      { persist: true, disableTransitions: true }
    );
  },

  syncThemeFromStorage: () => {
    const migrated = readAndMigrateThemePreference();
    const resolvedTheme = applyThemePreferenceToDocument(migrated, {
      disableTransitions: false,
    });
    set({
      mode: migrated.mode,
      palette: migrated.palette,
      resolvedTheme,
      theme: migrated.mode === 'system' ? 'system' : resolvedTheme,
    });
    return migrated;
  },

  refreshSystemTheme: (prefersDarkOS) => {
    const current = get();
    if (current.mode !== 'system') return;
    const resolvedTheme = applyThemePreferenceToDocument(
      { mode: 'system', palette: current.palette },
      { prefersDarkOS, disableTransitions: true }
    );
    set({
      resolvedTheme,
      theme: 'system',
    });
  },

  setTheme: (theme) => {
    if (theme === 'light' || theme === 'dark' || theme === 'system') {
      get().setThemePreference(
        { mode: theme, palette: get().palette },
        { persist: true, disableTransitions: true }
      );
      return;
    }
    const parsed = parseThemePreference(theme);
    get().setThemePreference(parsed, { persist: true, disableTransitions: true });
  },

  toggleTheme: () => {
    const current = get();
    const currentResolved =
      current.mode === 'system' ? resolveThemeMode('system') : current.resolvedTheme;
    const nextMode: ResolvedThemeMode = currentResolved === 'dark' ? 'light' : 'dark';
    get().setThemePreference(
      { mode: nextMode, palette: current.palette },
      { persist: true, disableTransitions: true }
    );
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
