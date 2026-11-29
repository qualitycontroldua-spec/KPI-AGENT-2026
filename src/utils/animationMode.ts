export const ANIMATION_MODE_STORAGE_KEY = 'qc2_animation_mode_v1';

export function parseAnimationModeValue(raw: string | null | undefined): boolean | null {
  if (raw === 'on' || raw === 'true' || raw === '1') return true;
  if (raw === 'off' || raw === 'false' || raw === '0') return false;
  return null;
}

export function loadAnimationModePreference(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = parseAnimationModeValue(
      window.localStorage.getItem(ANIMATION_MODE_STORAGE_KEY)
    );
    if (saved !== null) return saved;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
  } catch {
    // Ignore storage / matchMedia errors
  }
  return true;
}

export function saveAnimationModePreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      ANIMATION_MODE_STORAGE_KEY,
      enabled ? 'on' : 'off'
    );
  } catch {
    // Ignore storage write errors
  }
}
