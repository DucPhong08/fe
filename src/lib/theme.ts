import { brand } from '@/config/brand';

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

export const DEFAULT_PREFS: ThemePreferences = {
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

export function sanitizePrefs(
  raw: Partial<ThemePreferences> | null,
): ThemePreferences {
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
