'use client';

import { useTranslations } from 'next-intl';
import { queryString } from '@/lib/api-client';
import type { BaseQueryParams } from '@/types/api';

interface DevQueryInfoProps {
  status: string;
  total?: number;
  params: BaseQueryParams;
}

export function DevQueryInfo({ status, total, params }: DevQueryInfoProps) {
  const t = useTranslations();

  if (process.env.NODE_ENV !== 'development') return null;

  return (
    <details className="rounded-card border border-border p-4 text-sm text-muted">
      <summary className="-my-3 cursor-pointer rounded py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:my-0 md:py-0">
        {t('users.queryInfo')}
      </summary>
      <p className="mt-3">
        {status} ·{' '}
        {total === undefined ? '—' : t('users.count', { count: total })}
      </p>
      <code className="break-all">GET /users{queryString(params)}</code>
    </details>
  );
}
