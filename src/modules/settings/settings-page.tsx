'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { STORAGE_KEYS } from '@/config/storage-keys';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useTheme, type VibeMode } from '@/hooks/use-theme';
import {
  AccentSection,
  DensitySection,
  RadiusSection,
  ThemeSection,
  VibeSection,
} from './components/appearance-sections';
import { BehaviorSection } from './components/behavior-section';
import { PreviewSection } from './components/preview-section';

export function SettingsPageContent() {
  const t = useTranslations();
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

  const [variantByVibe, setVariantByVibe] = useState<
    Partial<Record<VibeMode, number>>
  >({});
  const [syncUrlPref, setSyncUrlPref] = useLocalStorage(
    STORAGE_KEYS.syncUrlPref,
    true,
  );
  const [keepPrevPref, setKeepPrevPref] = useLocalStorage(
    STORAGE_KEYS.keepPrevPref,
    true,
  );
  const [autoSavePref, setAutoSavePref] = useLocalStorage(
    STORAGE_KEYS.autosavePref,
    true,
  );

  const activeVibe: VibeMode = mounted ? vibe : 'studio';

  const handleShufflePrompt = (targetVibe: VibeMode, variantCount: number) => {
    setVariantByVibe((prev) => ({
      ...prev,
      [targetVibe]: ((prev[targetVibe] ?? 0) + 1) % variantCount,
    }));
  };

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
                setVariantByVibe({});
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
            <ThemeSection
              value={theme}
              mounted={mounted}
              onChange={setTheme}
            />
            <VibeSection value={vibe} mounted={mounted} onChange={setVibe} />
            <AccentSection
              value={accent}
              isDark={isDark}
              mounted={mounted}
              onChange={setAccent}
            />
          </div>
        </Card>

        <Card title={t('settings.shape')} description={t('settings.shapeHint')}>
          <div className="space-y-6">
            <DensitySection
              value={density}
              mounted={mounted}
              onChange={setDensity}
            />
            <RadiusSection
              value={radius}
              mounted={mounted}
              onChange={setRadius}
            />
          </div>
        </Card>

        <BehaviorSection
          syncUrl={syncUrlPref}
          keepPrev={keepPrevPref}
          autoSave={autoSavePref}
          onSyncUrlChange={setSyncUrlPref}
          onKeepPrevChange={setKeepPrevPref}
          onAutoSaveChange={setAutoSavePref}
          onSave={savePreferences}
        />
      </div>

      <div className="min-w-0 space-y-6 lg:col-span-2">
        <PreviewSection
          vibe={vibe}
          mounted={mounted}
          variantIndex={variantByVibe[activeVibe] ?? 0}
          onShuffle={handleShufflePrompt}
        />
      </div>
    </div>
  );
}
