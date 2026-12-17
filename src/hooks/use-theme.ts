'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { brand } from '@/config/brand';
import { readStorage } from './use-local-storage';

export const THEME_MODES = ['light', 'dark'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const ACCENT_COLORS = [
  'neutral',
  'blue',
  'teal',
  'violet',
  'amber',
] as const;
export type AccentColor = (typeof ACCENT_COLORS)[number];

export const DENSITY_MODES = ['compact', 'comfortable', 'spacious'] as const;
export type DensityMode = (typeof DENSITY_MODES)[number];

export const RADIUS_MODES = ['sharp', 'default', 'rounded'] as const;
export type RadiusMode = (typeof RADIUS_MODES)[number];

export const VIBE_MODES = ['calm', 'studio', 'spark'] as const;
export type VibeMode = (typeof VIBE_MODES)[number];

export interface ThemePreferences {
  theme: ThemeMode;
  accent: AccentColor;
  density: DensityMode;
  radius: RadiusMode;
  vibe: VibeMode;
}

const PREFS_STORAGE_KEY = 'base-fe-prefs';
const LEGACY_THEME_KEY = 'base-fe-theme';
const AUTOSAVE_PREF_KEY = 'base-fe-pref-autosave';
const PREFS_EVENT = 'base-fe-prefs-change';

const DEFAULT_PREFS: ThemePreferences = {
  theme: 'light',
  accent: brand.accent,
  density: 'comfortable',
  radius: 'default',
  vibe: 'studio',
};

const VALID_ACCENTS = new Set<AccentColor>(ACCENT_COLORS);
const VALID_DENSITIES = new Set<DensityMode>(DENSITY_MODES);
const VALID_RADII = new Set<RadiusMode>(RADIUS_MODES);
const VALID_VIBES = new Set<VibeMode>(VIBE_MODES);

function sanitizePrefs(raw: Partial<ThemePreferences> | null): ThemePreferences {
  return {
    theme: raw?.theme === 'dark' ? 'dark' : 'light',
    accent:
      raw?.accent && VALID_ACCENTS.has(raw.accent)
        ? raw.accent
        : DEFAULT_PREFS.accent,
    density:
      raw?.density && VALID_DENSITIES.has(raw.density)
        ? raw.density
        : DEFAULT_PREFS.density,
    radius:
      raw?.radius && VALID_RADII.has(raw.radius)
        ? raw.radius
        : DEFAULT_PREFS.radius,
    vibe:
      raw?.vibe && VALID_VIBES.has(raw.vibe)
        ? raw.vibe
        : DEFAULT_PREFS.vibe,
  };
}

export function readDomPrefs(): ThemePreferences {
  if (typeof document === 'undefined') return DEFAULT_PREFS;
  const root = document.documentElement;
  return sanitizePrefs({
    theme: root.classList.contains('dark') ? 'dark' : 'light',
    accent: root.dataset.accent as AccentColor | undefined,
    density: root.dataset.density as DensityMode | undefined,
    radius: root.dataset.radius as RadiusMode | undefined,
    vibe: root.dataset.vibe as VibeMode | undefined,
  });
}

function readStoredPrefs(): ThemePreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ThemePreferences> | null;
      if (parsed && typeof parsed === 'object') {
        return sanitizePrefs(parsed);
      }
    }
    const legacy = window.localStorage.getItem(LEGACY_THEME_KEY);
    if (legacy === 'dark' || legacy === 'light') {
      const migrated = sanitizePrefs({ theme: legacy });
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(migrated));
      window.localStorage.removeItem(LEGACY_THEME_KEY);
      return migrated;
    }
  } catch {
    // Bỏ qua khi trình duyệt chặn localStorage hoặc JSON không hợp lệ
  }
  return readDomPrefs();
}

function applyDomPrefs(prefs: ThemePreferences): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', prefs.theme === 'dark');
  root.dataset.theme = prefs.theme;
  root.dataset.accent = prefs.accent;
  root.dataset.density = prefs.density;
  root.dataset.radius = prefs.radius;
  root.dataset.vibe = prefs.vibe;
}

function broadcastPrefs(prefs: ThemePreferences, shouldPersist: boolean): void {
  if (typeof window === 'undefined') return;
  if (shouldPersist) {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Bỏ qua khi trình duyệt chặn localStorage ở chế độ riêng tư
    }
  }
  window.dispatchEvent(
    new CustomEvent<ThemePreferences>(PREFS_EVENT, { detail: prefs }),
  );
}

export function useTheme() {
  const [prefs, setPrefs] = useState<ThemePreferences>(DEFAULT_PREFS);
  const [mounted, setMounted] = useState(false);
  const prefsRef = useRef<ThemePreferences>(DEFAULT_PREFS);
  prefsRef.current = prefs;
  const mountedRef = useRef(false);

  useEffect(() => {
    const initial = readDomPrefs();
    const stored = readStoredPrefs();
    const resolved =
      typeof document !== 'undefined' &&
      document.documentElement.dataset.density &&
      document.documentElement.dataset.vibe
        ? initial
        : stored;
    prefsRef.current = resolved;
    mountedRef.current = true;
    applyDomPrefs(resolved);
    setPrefs(resolved);
    setMounted(true);

    const onCustomSync = (event: Event) => {
      const detail = (event as CustomEvent<ThemePreferences>).detail;
      if (detail) {
        const next = sanitizePrefs(detail);
        prefsRef.current = next;
        applyDomPrefs(next);
        setPrefs(next);
      }
    };

    const onStorageSync = (event: StorageEvent) => {
      if (event.key !== PREFS_STORAGE_KEY) return;
      const next = readStoredPrefs();
      prefsRef.current = next;
      applyDomPrefs(next);
      setPrefs(next);
    };

    window.addEventListener(PREFS_EVENT, onCustomSync);
    window.addEventListener('storage', onStorageSync);
    return () => {
      window.removeEventListener(PREFS_EVENT, onCustomSync);
      window.removeEventListener('storage', onStorageSync);
    };
  }, []);

  const updatePrefs = useCallback(
    (updater: (prev: ThemePreferences) => ThemePreferences, forcePersist = false) => {
      const current = mountedRef.current ? prefsRef.current : readStoredPrefs();
      const next = sanitizePrefs(updater(current));
      const autoSave =
        forcePersist || readStorage(AUTOSAVE_PREF_KEY, true);
      prefsRef.current = next;
      setPrefs(next);
      applyDomPrefs(next);
      broadcastPrefs(next, autoSave);
    },
    [],
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      updatePrefs((prev) => ({ ...prev, theme }));
    },
    [updatePrefs],
  );

  const toggleTheme = useCallback(() => {
    updatePrefs((prev) => ({
      ...prev,
      theme: readDomPrefs().theme === 'dark' ? 'light' : 'dark',
    }));
  }, [updatePrefs]);

  const setAccent = useCallback(
    (accent: AccentColor) => {
      updatePrefs((prev) => ({ ...prev, accent }));
    },
    [updatePrefs],
  );

  const setDensity = useCallback(
    (density: DensityMode) => {
      updatePrefs((prev) => ({ ...prev, density }));
    },
    [updatePrefs],
  );

  const setRadius = useCallback(
    (radius: RadiusMode) => {
      updatePrefs((prev) => ({ ...prev, radius }));
    },
    [updatePrefs],
  );

  const setVibe = useCallback(
    (vibe: VibeMode) => {
      updatePrefs((prev) => ({ ...prev, vibe }));
    },
    [updatePrefs],
  );

  const savePreferences = useCallback(() => {
    broadcastPrefs(prefsRef.current, true);
  }, []);

  const resetPreferences = useCallback(() => {
    prefsRef.current = DEFAULT_PREFS;
    setPrefs(DEFAULT_PREFS);
    applyDomPrefs(DEFAULT_PREFS);
    broadcastPrefs(DEFAULT_PREFS, true);
  }, []);

  return {
    theme: prefs.theme,
    isDark: mounted && prefs.theme === 'dark',
    mounted,
    accent: prefs.accent,
    density: prefs.density,
    radius: prefs.radius,
    vibe: prefs.vibe,
    setTheme,
    toggleTheme,
    setAccent,
    setDensity,
    setRadius,
    setVibe,
    savePreferences,
    resetPreferences,
  };
}
