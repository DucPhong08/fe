import { useTranslations } from 'next-intl';
import { queryString } from '@/lib/api-client';
import type { BaseQueryParams } from '@/types/api';

export function UsersInspector({
  params,
  status,
  total,
}: {
  params: BaseQueryParams;
  status: string;
  total?: number;
}) {
  const t = useTranslations();

  return (
    <details className="rounded-card border border-border p-4 text-sm text-muted">
      <summary className="cursor-pointer">{t('users.queryInfo')}</summary>
      <p className="mt-3">
        {status} ·{' '}
        {total === undefined ? '—' : t('users.count', { count: total })}
      </p>
      <code className="break-all">GET /users{queryString(params)}</code>
    </details>
  );
}
