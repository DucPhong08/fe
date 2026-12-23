'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { STORAGE_KEYS, WINDOW_EVENTS } from '@/config/storage-keys';
import {
  DEFAULT_PREFS,
  sanitizePrefs,
  type AccentColor,
  type DensityMode,
  type RadiusMode,
  type ThemeMode,
  type ThemePreferences,
  type VibeMode,
} from '@/lib/theme';
import { readStorage } from './use-local-storage';

export {
  ACCENT_COLORS,
  DENSITY_MODES,
  RADIUS_MODES,
  THEME_MODES,
  VIBE_MODES,
  type AccentColor,
  type DensityMode,
  type RadiusMode,
  type ThemeMode,
  type ThemePreferences,
  type VibeMode,
} from '@/lib/theme';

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
    const raw = window.localStorage.getItem(STORAGE_KEYS.prefs);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ThemePreferences> | null;
      if (parsed && typeof parsed === 'object') {
        return sanitizePrefs(parsed);
      }
    }
    const legacy = window.localStorage.getItem(STORAGE_KEYS.legacyTheme);
    if (legacy === 'dark' || legacy === 'light') {
      const migrated = sanitizePrefs({ theme: legacy });
      window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(migrated));
      window.localStorage.removeItem(STORAGE_KEYS.legacyTheme);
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
      window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs));
    } catch {
      // Bỏ qua khi trình duyệt chặn localStorage ở chế độ riêng tư
    }
  }
  window.dispatchEvent(
    new CustomEvent<ThemePreferences>(WINDOW_EVENTS.prefsChange, {
      detail: prefs,
    }),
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
      if (event.key !== STORAGE_KEYS.prefs) return;
      const next = readStoredPrefs();
      prefsRef.current = next;
      applyDomPrefs(next);
      setPrefs(next);
    };

    window.addEventListener(WINDOW_EVENTS.prefsChange, onCustomSync);
    window.addEventListener('storage', onStorageSync);
    return () => {
      window.removeEventListener(WINDOW_EVENTS.prefsChange, onCustomSync);
      window.removeEventListener('storage', onStorageSync);
    };
  }, []);

  const updatePrefs = useCallback(
    (updater: (prev: ThemePreferences) => ThemePreferences, forcePersist = false) => {
      const current = mountedRef.current ? prefsRef.current : readStoredPrefs();
      const next = sanitizePrefs(updater(current));
      const autoSave =
        forcePersist || readStorage(STORAGE_KEYS.autosavePref, true);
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
