'use client';
import { useRef, useState, type KeyboardEvent } from 'react';
import { useTranslations, useFormatter } from 'next-intl';

import {
  Check,
  Feather,
  LayoutGrid,
  Moon,
  RotateCcw,
  Shuffle,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, StatCard } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { SwitchRow } from '@/components/ui/switch';
import { useToast } from '@/components/ui/toast';
import { StudioImage } from '@/components/ui/user-avatar';
import { brand } from '@/config/brand';
import { useLocalStorage } from '@/hooks/use-local-storage';
import {
  useTheme,
  type AccentColor,
  type DensityMode,
  type RadiusMode,
  type ThemeMode,
  type VibeMode,
} from '@/hooks/use-theme';
import { cn } from '@/lib/cn';
import {
  NANO_BANANA_COVERS,
  NANO_BANANA_COVER_VARIANTS,
  VIBE_BADGE_CLASSES,
  generateNanoBananaPreview,
  type NanoBananaGenerateResult,
} from '@/lib/nano-banana';

export function SettingsPageContent() {
  const t = useTranslations();
  const format = useFormatter();

  const THEME_OPTIONS = [
    {
      value: 'light',
      label: t('settings.light'),
      description: t('settings.lightHint'),
      icon: Sun,
    },
    {
      value: 'dark',
      label: t('settings.dark'),
      description: t('settings.darkHint'),
      icon: Moon,
    },
  ] as const;

  const ACCENT_OPTIONS: readonly {
    value: AccentColor;
    label: string;
    swatchLight: string;
    swatchDark: string;
  }[] = [
    {
      value: 'neutral',
      label: t('settings.neutral'),
      swatchLight: '#181818',
      swatchDark: '#e9edf5',
    },
    {
      value: 'blue',
      label: t('settings.blue'),
      swatchLight: '#1d4ed8',
      swatchDark: '#60a5fa',
    },
    {
      value: 'teal',
      label: t('settings.teal'),
      swatchLight: '#0f766e',
      swatchDark: '#2dd4bf',
    },
    {
      value: 'violet',
      label: t('settings.violet'),
      swatchLight: '#6d28d9',
      swatchDark: '#a78bfa',
    },
    {
      value: 'amber',
      label: t('settings.amber'),
      swatchLight: '#b45309',
      swatchDark: '#fbbf24',
    },
  ];

  const DENSITY_OPTIONS = [
    {
      value: 'compact',
      label: t('settings.compact'),
      description: t('settings.compactHint'),
    },
    {
      value: 'comfortable',
      label: t('settings.comfortable'),
      description: t('settings.comfortableHint'),
    },
    {
      value: 'spacious',
      label: t('settings.spacious'),
      description: t('settings.spaciousHint'),
    },
  ] as const;

  const RADIUS_OPTIONS = [
    { value: 'sharp', label: t('settings.sharp') },
    { value: 'default', label: t('settings.normal') },
    { value: 'rounded', label: t('settings.rounded') },
  ] as const;

  const VIBE_OPTIONS = [
    {
      value: 'calm',
      label: t('settings.vibeCalm'),
      tag: t('settings.vibeTagCalm'),
      description: t('settings.vibeCalmHint'),
      icon: Feather,
    },
    {
      value: 'studio',
      label: t('settings.vibeStudio'),
      tag: t('settings.vibeTagStudio'),
      description: t('settings.vibeStudioHint'),
      icon: LayoutGrid,
    },
    {
      value: 'spark',
      label: t('settings.vibeSpark'),
      tag: t('settings.vibeTagSpark'),
      description: t('settings.vibeSparkHint'),
      icon: Zap,
    },
  ] as const;

  const PREVIEW_ROWS = [
    { id: '1', label: t('common.account'), active: true },
    { id: '2', label: t('settings.notifications'), active: false },
    { id: '3', label: t('settings.schedule'), active: true },
  ];

  const { notify } = useToast();
  const {
    theme,
    isDark,
    mounted,
    accent,
    density,
    radius,
    vibe,
    setTheme,
    setAccent,
    setDensity,
    setRadius,
    setVibe,
    savePreferences,
    resetPreferences,
  } = useTheme();

  const activeVibe: VibeMode = mounted ? vibe : 'studio';
  const activeCover = NANO_BANANA_COVERS[activeVibe];
  const [shuffledPreview, setShuffledPreview] = useState<{
    vibe: VibeMode;
    index: number;
    result: NanoBananaGenerateResult;
  } | null>(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const shuffleSeqRef = useRef(0);
  const vibeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function selectVibe(next: VibeMode) {
    shuffleSeqRef.current += 1;
    setIsShuffling(false);
    setVibe(next);
  }

  function handleVibeKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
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
    selectVibe(target.value);
    vibeRefs.current[nextIdx]?.focus();
  }

  const previewCoverSrc =
    shuffledPreview?.vibe === activeVibe
      ? shuffledPreview.result.src
      : activeCover.src;
  const previewPrompt =
    shuffledPreview?.vibe === activeVibe
      ? shuffledPreview.result.prompt
      : activeCover.prompt;
  const previewSource =
    shuffledPreview?.vibe === activeVibe
      ? shuffledPreview.result.source
      : 'local-preset';

  const handleShufflePrompt = async () => {
    const variants = NANO_BANANA_COVER_VARIANTS[activeVibe];
    const currentIndex =
      shuffledPreview?.vibe === activeVibe ? shuffledPreview.index : 0;
    const nextIndex = (currentIndex + 1) % variants.length;
    const seq = ++shuffleSeqRef.current;

    setIsShuffling(true);
    try {
      const result = await generateNanoBananaPreview({
        kind: 'cover',
        vibe: activeVibe,
        mood: activeCover.mood,
        variantIndex: nextIndex,
        prompt: variants[nextIndex]?.prompt ?? activeCover.prompt,
      });
      if (shuffleSeqRef.current === seq) {
        setShuffledPreview({ vibe: activeVibe, index: nextIndex, result });
      }
    } finally {
      if (shuffleSeqRef.current === seq) {
        setIsShuffling(false);
      }
    }
  };

  const [syncUrlPref, setSyncUrlPref] = useLocalStorage(
    'base-fe-pref-sync-url',
    true,
  );
  const [keepPrevPref, setKeepPrevPref] = useLocalStorage(
    'base-fe-pref-keep-prev',
    true,
  );
  const [autoSavePref, setAutoSavePref] = useLocalStorage(
    'base-fe-pref-autosave',
    true,
  );

  const previewColumns: DataTableColumn<(typeof PREVIEW_ROWS)[number]>[] = [
    { id: 'label', header: t('settings.content'), accessorKey: 'label' },
    {
      id: 'active',
      header: t('common.status'),
      align: 'right',
      cell: (row) => (
        <Badge tone={row.active ? 'success' : 'neutral'} dot>
          {row.active ? t('settings.on') : t('settings.off')}
        </Badge>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="min-w-0 space-y-6 lg:col-span-3">
        <Card
          title={t('settings.colors')}
          description={t('settings.colorHint')}
          action={
            <Button
              variant="outline"
              size="sm"
              icon={RotateCcw}
              onClick={() => {
                shuffleSeqRef.current += 1;
                setShuffledPreview(null);
                setIsShuffling(false);
                resetPreferences();
                notify({
                  tone: 'info',
                  title: t('settings.resetTitle'),
                  description: t('settings.resetHint'),
                });
              }}
            >
              {t('common.reset')}
            </Button>
          }
        >
          <div className="space-y-6">
            <RadioGroup
              label={t('settings.theme')}
              layout="card"
              options={THEME_OPTIONS}
              value={mounted ? theme : 'light'}
              onValueChange={(val) => setTheme(val as ThemeMode)}
            />

            <div className="space-y-2.5 border-t border-border pt-5">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {t('settings.vibe')}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {t('settings.vibeHint')}
                </p>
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
                        vibeRefs.current[idx] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => selectVibe(item.value)}
                      onKeyDown={(e) => handleVibeKeyDown(e, idx)}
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
                            {item.label}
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
                          {item.tag}
                        </p>
                        <p className="text-xs leading-relaxed text-muted">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-border pt-5">
              <p className="text-sm font-medium text-foreground">
                {t('settings.accent')}
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {ACCENT_OPTIONS.map((item) => {
                  const active =
                    (mounted ? accent : brand.accent) === item.value;
                  const swatchColor =
                    mounted && isDark ? item.swatchDark : item.swatchLight;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAccent(item.value)}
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
                          {item.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        <Card title={t('settings.shape')} description={t('settings.shapeHint')}>
          <div className="space-y-6">
            <RadioGroup
              label={t('settings.density')}
              layout="column"
              options={DENSITY_OPTIONS}
              value={mounted ? density : 'comfortable'}
              onValueChange={(val) => setDensity(val as DensityMode)}
            />

            <div className="border-t border-border pt-5">
              <RadioGroup
                label={t('settings.radius')}
                layout="row"
                options={RADIUS_OPTIONS}
                value={mounted ? radius : 'default'}
                onValueChange={(val) => setRadius(val as RadiusMode)}
              />
            </div>
          </div>
        </Card>

        <Card
          title={autoSavePref ? t('settings.autosave') : t('settings.manual')}
          description={
            autoSavePref ? t('settings.autosaveHint') : t('settings.manualHint')
          }
          action={
            !autoSavePref ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  savePreferences();
                  notify({
                    tone: 'success',
                    title: t('settings.savedTitle'),
                    description: t('settings.savedHint'),
                  });
                }}
              >
                {t('settings.save')}
              </Button>
            ) : undefined
          }
        >
          <div className="divide-y divide-border">
            <SwitchRow
              label={t('settings.url')}
              description={t('settings.urlHint')}
              checked={syncUrlPref}
              onCheckedChange={setSyncUrlPref}
            />
            <SwitchRow
              label={t('settings.retain')}
              description={t('settings.retainHint')}
              checked={keepPrevPref}
              onCheckedChange={setKeepPrevPref}
            />
            <SwitchRow
              label={t('settings.saveTheme')}
              description={t('settings.saveThemeHint')}
              checked={autoSavePref}
              onCheckedChange={setAutoSavePref}
            />
          </div>
        </Card>
      </div>

      <div className="min-w-0 space-y-6 lg:col-span-2">
        <Card
          variant="elevated"
          title={t('settings.preview')}
          badge={<Badge tone="info">{t('settings.live')}</Badge>}
          description={t('settings.previewHint')}
        >
          <div className="space-y-4">
            <div className="overflow-hidden rounded-card border border-border bg-[color:var(--vibe-surface-tint)]">
              <div className="relative">
                <StudioImage
                  src={previewCoverSrc}
                  fallbackSrc={activeCover.fallbackSrc}
                  alt={t('settings.coverAlt', {
                    vibe: t(activeCover.labelKey),
                  })}
                  width={1200}
                  height={440}
                  className="aspect-[3/1] w-full object-cover"
                />
                <div className="absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface/90 px-2.5 py-0.5 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm">
                    <Sparkles className="h-3 w-3 text-primary" aria-hidden="true" />
                    {t(activeCover.labelKey)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-surface/90 px-2 py-0.5 text-[11px] font-medium text-muted backdrop-blur-sm">
                    {previewSource === 'remote-api'
                      ? t('settings.sourceRemote')
                      : t('settings.sourcePreset')}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-border/80 bg-surface/75 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-foreground">
                    {t('settings.promptLabel')}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Shuffle}
                    isLoading={isShuffling}
                    onClick={() => void handleShufflePrompt()}
                  >
                    {t('settings.shufflePrompt')}
                  </Button>
                </div>
                <p className="rounded-control border border-border/70 bg-background/80 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-muted">
                  {previewPrompt}
                </p>
              </div>
            </div>

            <StatCard
              label={t('settings.completion')}
              value={format.number(0.986, {
                style: 'percent',
                maximumFractionDigits: 1,
              })}
              delta={format.number(0.024, {
                style: 'percent',
                maximumFractionDigits: 1,
                signDisplay: 'always',
              })}
              trend="up"
              icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
            />

            <div className="space-y-2.5 rounded-card border border-border bg-background p-3">
              <Input
                aria-label={t('settings.sampleInput')}
                defaultValue={t('settings.sample')}
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="primary" size="sm">
                  {t('settings.primary')}
                </Button>
                <Button variant="outline" size="sm">
                  {t('settings.secondary')}
                </Button>
                <Badge tone="success" dot>
                  {t('common.saved')}
                </Badge>
              </div>
            </div>

            <DataTable
              caption={t('settings.table')}
              columns={previewColumns}
              rows={PREVIEW_ROWS}
              getRowKey={(row) => row.id}
              tableClassName="min-w-0"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
