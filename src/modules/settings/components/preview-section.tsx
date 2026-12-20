'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { Shuffle, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, StatCard } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { StudioImage } from '@/components/ui/user-avatar';
import type { VibeMode } from '@/hooks/use-theme';
import {
  NANO_BANANA_COVERS,
  NANO_BANANA_COVER_VARIANTS,
} from '@/lib/nano-banana';
import { PREVIEW_ROWS, type SettingsPreviewRow } from '../settings.constants';

export function PreviewSection({
  vibe,
  mounted,
  variantIndex,
  onShuffle,
}: {
  vibe: VibeMode;
  mounted: boolean;
  variantIndex: number;
  onShuffle: (activeVibe: VibeMode, variantCount: number) => void;
}) {
  const t = useTranslations();
  const format = useFormatter();

  const activeVibe: VibeMode = mounted ? vibe : 'studio';
  const activeCover = NANO_BANANA_COVERS[activeVibe];
  const variants = NANO_BANANA_COVER_VARIANTS[activeVibe];
  const activeVariant =
    variants[variantIndex % variants.length] ?? variants[0];

  const previewColumns: DataTableColumn<SettingsPreviewRow>[] = [
    {
      id: 'label',
      header: t('settings.content'),
      cell: (row) => t(row.labelKey),
    },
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
              src={activeVariant.src}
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
                {t('settings.sourcePreset')}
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
                onClick={() => onShuffle(activeVibe, variants.length)}
              >
                {t('settings.shufflePrompt')}
              </Button>
            </div>
            <p className="rounded-control border border-border/70 bg-background/80 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-muted">
              {activeVariant.prompt}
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
  );
}
