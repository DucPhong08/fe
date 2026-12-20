'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { useToast } from '@/components/ui/toast';

interface PreviewRow {
  id: string;
  moduleKey: 'modAuth' | 'modUsers' | 'modAudit' | 'modCache';
  endpoint: string;
  latency: number;
  healthy: boolean;
}

const PREVIEW_ROWS: readonly PreviewRow[] = [
  {
    id: 'r1',
    moduleKey: 'modAuth',
    endpoint: 'POST /auth/login',
    latency: 22,
    healthy: true,
  },
  {
    id: 'r2',
    moduleKey: 'modUsers',
    endpoint: 'GET /users',
    latency: 18,
    healthy: true,
  },
  {
    id: 'r3',
    moduleKey: 'modAudit',
    endpoint: 'GET /audit-logs',
    latency: 34,
    healthy: true,
  },
  {
    id: 'r4',
    moduleKey: 'modCache',
    endpoint: 'GET /monitoring/ready',
    latency: 9,
    healthy: false,
  },
];

export function TableSection() {
  const t = useTranslations();
  const { notify } = useToast();
  const [selected, setSelected] = useState<string[]>([]);

  const columns: DataTableColumn<PreviewRow>[] = [
    {
      id: 'module',
      header: t('showcase.module'),
      cell: (row) => (
        <span className="font-medium text-foreground">
          {t(`showcase.${row.moduleKey}`)}
        </span>
      ),
    },
    {
      id: 'endpoint',
      header: t('showcase.endpoint'),
      cell: (row) => (
        <code className="font-mono text-xs text-muted">{row.endpoint}</code>
      ),
    },
    {
      id: 'latency',
      header: t('showcase.latency'),
      align: 'right',
      cell: (row) => (
        <span className="font-mono text-xs tabular-nums">{row.latency} ms</span>
      ),
    },
    {
      id: 'healthy',
      header: t('common.status'),
      cell: (row) => (
        <Badge tone={row.healthy ? 'success' : 'warning'} dot>
          {row.healthy ? t('showcase.ready') : t('showcase.retrying')}
        </Badge>
      ),
    },
  ];

  return (
    <section aria-labelledby="sec-table" className="space-y-4">
      <div>
        <h2
          id="sec-table"
          className="scroll-mt-5 text-lg font-semibold text-foreground"
        >
          {t('showcase.data')}
        </h2>
        <p className="text-sm text-muted">{t('showcase.tableText')}</p>
      </div>

      <DataTable
        caption={t('showcase.sampleTable')}
        columns={columns}
        rows={PREVIEW_ROWS}
        getRowKey={(row) => row.id}
        selection={{
          keys: selected,
          onChange: setSelected,
          bulkActions: (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                notify({
                  tone: 'info',
                  title: t('showcase.chosen', { count: selected.length }),
                });
                setSelected([]);
              }}
            >
              {t('showcase.record', { count: selected.length })}
            </Button>
          ),
        }}
        density={{ toggle: true }}
        renderMobileRow={(row) => (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {t(`showcase.${row.moduleKey}`)}
              </p>
              <code className="block truncate font-mono text-xs text-muted">
                {row.endpoint}
              </code>
            </div>
            <Badge tone={row.healthy ? 'success' : 'warning'} dot>
              {row.latency} ms
            </Badge>
          </div>
        )}
      />
    </section>
  );
}
