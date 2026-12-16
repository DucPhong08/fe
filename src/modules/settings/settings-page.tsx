'use client';
import { useTranslations, useFormatter } from 'next-intl';

import { Check, Moon, RotateCcw, Sparkles, Sun } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, StatCard } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { SwitchRow } from '@/components/ui/switch';
import { useToast } from '@/components/ui/toast';
import { brand } from '@/config/brand';
import { useLocalStorage } from '@/hooks/use-local-storage';
import {
  useTheme,
  type AccentColor,
  type DensityMode,
  type RadiusMode,
  type ThemeMode,
} from '@/hooks/use-theme';
import { cn } from '@/lib/cn';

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
    setTheme,
    setAccent,
    setDensity,
    setRadius,
    savePreferences,
    resetPreferences,
  } = useTheme();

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

            <div className="space-y-2.5">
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
                        'flex cursor-pointer flex-col items-start gap-2 rounded-control border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus',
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
