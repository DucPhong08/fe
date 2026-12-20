'use client';

import { useRef, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { RadioGroup } from '@/components/ui/radio-group';
import { brand } from '@/config/brand';
import type {
  AccentColor,
  DensityMode,
  RadiusMode,
  ThemeMode,
  VibeMode,
} from '@/hooks/use-theme';
import { cn } from '@/lib/cn';
import { NANO_BANANA_COVERS, VIBE_BADGE_CLASSES } from '@/lib/nano-banana';
import {
  ACCENT_OPTIONS,
  DENSITY_OPTIONS,
  RADIUS_OPTIONS,
  THEME_OPTIONS,
  VIBE_OPTIONS,
} from '../settings.constants';

export function ThemeSection({
  value,
  mounted,
  onChange,
}: {
  value: ThemeMode;
  mounted: boolean;
  onChange: (val: ThemeMode) => void;
}) {
  const t = useTranslations();
  const options = THEME_OPTIONS.map((opt) => ({
    value: opt.value,
    label: t(opt.labelKey),
    description: t(opt.descriptionKey),
    icon: opt.icon,
  }));

  return (
    <RadioGroup
      label={t('settings.theme')}
      layout="card"
      options={options}
      value={mounted ? value : 'light'}
      onValueChange={(val) => onChange(val as ThemeMode)}
    />
  );
}

export function VibeSection({
  value,
  mounted,
  onChange,
}: {
  value: VibeMode;
  mounted: boolean;
  onChange: (val: VibeMode) => void;
}) {
  const t = useTranslations();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeVibe: VibeMode = mounted ? value : 'studio';

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    const len = VIBE_OPTIONS.length;
    let nextIdx: number | null = null;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIdx = (idx + 1) % len;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIdx = (idx - 1 + len) % len;
        break;
      case 'Home':
        nextIdx = 0;
        break;
      case 'End':
        nextIdx = len - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    const target = VIBE_OPTIONS[nextIdx];
    if (!target) return;
    onChange(target.value);
    refs.current[nextIdx]?.focus();
  }

  return (
    <div className="space-y-2.5 border-t border-border pt-5">
      <div>
        <p className="text-sm font-medium text-foreground">
          {t('settings.vibe')}
        </p>
        <p className="mt-0.5 text-xs text-muted">{t('settings.vibeHint')}</p>
      </div>
      <div
        role="radiogroup"
        aria-label={t('settings.vibe')}
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {VIBE_OPTIONS.map((item, idx) => {
          const Icon = item.icon;
          const active = activeVibe === item.value;
          const palette = NANO_BANANA_COVERS[item.value].palette;
          return (
            <button
              key={item.value}
              ref={(el) => {
                refs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(item.value)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                'flex cursor-pointer flex-col items-start justify-between gap-2.5 rounded-control border p-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
                active
                  ? 'border-focus bg-[color:var(--vibe-surface-tint)] ring-2 ring-focus'
                  : 'border-border-strong bg-surface hover:bg-surface-hover',
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-background text-foreground ring-1 ring-border">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="flex items-center gap-1" aria-hidden="true">
                  {palette.map((swatch) => (
                    <span
                      key={swatch}
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </span>
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-semibold text-foreground">
                    {t(item.labelKey)}
                  </p>
                  {active ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
                <p
                  className={cn(
                    'inline-block rounded-full px-2 py-0.5 text-[11px] font-medium',
                    VIBE_BADGE_CLASSES[item.value],
                  )}
                >
                  {t(item.tagKey)}
                </p>
                <p className="text-xs leading-relaxed text-muted">
                  {t(item.descriptionKey)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AccentSection({
  value,
  isDark,
  mounted,
  onChange,
}: {
  value: AccentColor;
  isDark: boolean;
  mounted: boolean;
  onChange: (val: AccentColor) => void;
}) {
  const t = useTranslations();
  const current = mounted ? value : brand.accent;

  return (
    <div className="space-y-2.5 border-t border-border pt-5">
      <p className="text-sm font-medium text-foreground">
        {t('settings.accent')}
      </p>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {ACCENT_OPTIONS.map((item) => {
          const active = current === item.value;
          const swatchColor =
            mounted && isDark ? item.swatchDark : item.swatchLight;
          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.value)}
              className={cn(
                'flex cursor-pointer flex-col items-start gap-2 rounded-control border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
                active
                  ? 'border-focus bg-surface ring-2 ring-focus'
                  : 'border-border-strong bg-surface hover:bg-surface-hover',
              )}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className="h-5 w-5 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                  style={{ backgroundColor: swatchColor }}
                  aria-hidden="true"
                />
                {active ? (
                  <Check
                    className="h-4 w-4 text-foreground"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground">
                  {t(item.labelKey)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DensitySection({
  value,
  mounted,
  onChange,
}: {
  value: DensityMode;
  mounted: boolean;
  onChange: (val: DensityMode) => void;
}) {
  const t = useTranslations();
  const options = DENSITY_OPTIONS.map((opt) => ({
    value: opt.value,
    label: t(opt.labelKey),
    description: t(opt.descriptionKey),
  }));

  return (
    <RadioGroup
      label={t('settings.density')}
      layout="column"
      options={options}
      value={mounted ? value : 'comfortable'}
      onValueChange={(val) => onChange(val as DensityMode)}
    />
  );
}

export function RadiusSection({
  value,
  mounted,
  onChange,
}: {
  value: RadiusMode;
  mounted: boolean;
  onChange: (val: RadiusMode) => void;
}) {
  const t = useTranslations();
  const options = RADIUS_OPTIONS.map((opt) => ({
    value: opt.value,
    label: t(opt.labelKey),
  }));

  return (
    <div className="border-t border-border pt-5">
      <RadioGroup
        label={t('settings.radius')}
        layout="row"
        options={options}
        value={mounted ? value : 'default'}
        onValueChange={(val) => onChange(val as RadiusMode)}
      />
    </div>
  );
}
