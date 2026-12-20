'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SwitchRow } from '@/components/ui/switch';
import { useToast } from '@/components/ui/toast';

export interface BehaviorSectionProps {
  syncUrl: boolean;
  keepPrev: boolean;
  autoSave: boolean;
  onSyncUrlChange: (checked: boolean) => void;
  onKeepPrevChange: (checked: boolean) => void;
  onAutoSaveChange: (checked: boolean) => void;
  onSave: () => void;
}

export function BehaviorSection({
  syncUrl,
  keepPrev,
  autoSave,
  onSyncUrlChange,
  onKeepPrevChange,
  onAutoSaveChange,
  onSave,
}: BehaviorSectionProps) {
  const t = useTranslations();
  const { notify } = useToast();

  return (
    <Card
      title={autoSave ? t('settings.autosave') : t('settings.manual')}
      description={
        autoSave ? t('settings.autosaveHint') : t('settings.manualHint')
      }
      action={
        !autoSave ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              onSave();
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
          checked={syncUrl}
          onCheckedChange={onSyncUrlChange}
        />
        <SwitchRow
          label={t('settings.retain')}
          description={t('settings.retainHint')}
          checked={keepPrev}
          onCheckedChange={onKeepPrevChange}
        />
        <SwitchRow
          label={t('settings.saveTheme')}
          description={t('settings.saveThemeHint')}
          checked={autoSave}
          onCheckedChange={onAutoSaveChange}
        />
      </div>
    </Card>
  );
}
