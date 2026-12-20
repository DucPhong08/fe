import {
  Feather,
  LayoutGrid,
  Moon,
  Sun,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type {
  AccentColor,
  DensityMode,
  RadiusMode,
  ThemeMode,
  VibeMode,
} from '@/hooks/use-theme';

export const PREVIEW_ROWS = [
  { id: '1', labelKey: 'common.account', active: true },
  { id: '2', labelKey: 'settings.notifications', active: false },
  { id: '3', labelKey: 'settings.schedule', active: true },
] as const satisfies readonly {
  id: string;
  labelKey: string;
  active: boolean;
}[];

export type SettingsPreviewRow = (typeof PREVIEW_ROWS)[number];

export const THEME_OPTIONS = [
  {
    value: 'light',
    labelKey: 'settings.light',
    descriptionKey: 'settings.lightHint',
    icon: Sun,
  },
  {
    value: 'dark',
    labelKey: 'settings.dark',
    descriptionKey: 'settings.darkHint',
    icon: Moon,
  },
] as const satisfies readonly {
  value: ThemeMode;
  labelKey: string;
  descriptionKey: string;
  icon: LucideIcon;
}[];

export const ACCENT_OPTIONS = [
  {
    value: 'neutral',
    labelKey: 'settings.neutral',
    swatchLight: '#181818',
    swatchDark: '#e9edf5',
  },
  {
    value: 'blue',
    labelKey: 'settings.blue',
    swatchLight: '#1d4ed8',
    swatchDark: '#60a5fa',
  },
  {
    value: 'teal',
    labelKey: 'settings.teal',
    swatchLight: '#0f766e',
    swatchDark: '#2dd4bf',
  },
  {
    value: 'violet',
    labelKey: 'settings.violet',
    swatchLight: '#6d28d9',
    swatchDark: '#a78bfa',
  },
  {
    value: 'amber',
    labelKey: 'settings.amber',
    swatchLight: '#b45309',
    swatchDark: '#fbbf24',
  },
] as const satisfies readonly {
  value: AccentColor;
  labelKey: string;
  swatchLight: string;
  swatchDark: string;
}[];

export const DENSITY_OPTIONS = [
  {
    value: 'compact',
    labelKey: 'settings.compact',
    descriptionKey: 'settings.compactHint',
  },
  {
    value: 'comfortable',
    labelKey: 'settings.comfortable',
    descriptionKey: 'settings.comfortableHint',
  },
  {
    value: 'spacious',
    labelKey: 'settings.spacious',
    descriptionKey: 'settings.spaciousHint',
  },
] as const satisfies readonly {
  value: DensityMode;
  labelKey: string;
  descriptionKey: string;
}[];

export const RADIUS_OPTIONS = [
  { value: 'sharp', labelKey: 'settings.sharp' },
  { value: 'default', labelKey: 'settings.normal' },
  { value: 'rounded', labelKey: 'settings.rounded' },
] as const satisfies readonly {
  value: RadiusMode;
  labelKey: string;
}[];

export const VIBE_OPTIONS = [
  {
    value: 'calm',
    labelKey: 'settings.vibeCalm',
    tagKey: 'settings.vibeTagCalm',
    descriptionKey: 'settings.vibeCalmHint',
    icon: Feather,
  },
  {
    value: 'studio',
    labelKey: 'settings.vibeStudio',
    tagKey: 'settings.vibeTagStudio',
    descriptionKey: 'settings.vibeStudioHint',
    icon: LayoutGrid,
  },
  {
    value: 'spark',
    labelKey: 'settings.vibeSpark',
    tagKey: 'settings.vibeTagSpark',
    descriptionKey: 'settings.vibeSparkHint',
    icon: Zap,
  },
] as const satisfies readonly {
  value: VibeMode;
  labelKey: string;
  tagKey: string;
  descriptionKey: string;
  icon: LucideIcon;
}[];
