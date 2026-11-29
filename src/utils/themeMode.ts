export type ThemeMode = 'light' | 'dark';

export const THEME_MODE_STORAGE_KEY = 'qc2_theme_mode_v1';

export function parseThemeModeValue(raw: string | null | undefined): ThemeMode | null {
  if (raw === 'light' || raw === 'dark') return raw;
  return null;
}

export function loadThemeModePreference(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = parseThemeModeValue(
      window.localStorage.getItem(THEME_MODE_STORAGE_KEY)
    );
    if (saved !== null) return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'light';
}

export function saveThemeModePreference(mode: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage write errors
  }
}

export function applyThemeModeToDocument(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.style.colorScheme = mode;
}
