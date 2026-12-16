'use client';
import { useFormatter, useTranslations } from 'next-intl';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  ArrowUpRight,
  LockKeyhole,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import type { AccountRow } from '@/modules/users/users.types';
import { recentUsersQuery, summaryQuery } from '@/modules/users/users.api';
import {
  Identity,
  RoleBadge,
  Status,
} from '@/modules/users/components/user-cells';
import { errorMessage } from '@/lib/api-error';

export function OverviewTable() {
  const t = useTranslations();
  const format = useFormatter();
  const columns: DataTableColumn<AccountRow>[] = [
    {
      id: 'user',
      header: t('common.account'),
      cell: (row) => <Identity row={row} />,
    },
    {
      id: 'role',
      header: t('common.role'),
      cell: (row) => <RoleBadge row={row} />,
    },
    {
      id: 'isActive',
      header: t('common.status'),
      cell: (row) => <Status active={row.isActive} />,
    },
    {
      id: 'createdAt',
      header: t('users.createdAt'),
      cell: (row) => format.dateTime(new Date(row.createdAt), 'shortDate'),
    },
  ];

  const summary = useQuery(summaryQuery);
  const recent = useQuery(recentUsersQuery);
  const { total, active, admins } = summary.data ?? {
    total: 0,
    active: 0,
    admins: 0,
  };
  const metrics = [
    {
      href: '/users',
      label: t('dashboard.total'),
      value: total,
      icon: Users,
      tone: 'bg-primary-light text-primary',
    },
    {
      href: '/users?status=active',
      label: t('dashboard.active'),
      value: active,
      icon: UserCheck,
      tone: 'bg-[color:var(--success-bg)] text-[color:var(--success)]',
    },
    {
      href: '/users?status=locked',
      label: t('dashboard.locked'),
      value: total - active,
      icon: LockKeyhole,
      tone: 'bg-[color:var(--warning-bg)] text-[color:var(--warning)]',
    },
    {
      href: '/users?role=admin',
      label: t('dashboard.admins'),
      value: admins,
      icon: ShieldCheck,
      tone: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
    },
  ];

  return (
    <>
      {(summary.isPaused || recent.isPaused) && (
        <Alert
          tone="warning"
          title={t('common.offline')}
          description={t('common.refreshOnReconnect')}
        />
      )}
      {summary.error ? (
        <Alert
          title={t('dashboard.loadError')}
          description={errorMessage(summary.error, t)}
          tone="error"
          action={
            <Button onClick={() => void summary.refetch()}>
              {t('common.retry')}
            </Button>
          }
        />
      ) : (
        <section
          aria-label={t('dashboard.stats')}
          className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
        >
          {metrics.map(({ href, label, value, icon: Icon, tone }) => (
            <Link key={href} href={href} className="group rounded-card">
              <StatCard
                label={label}
                value={format.number(value)}
                isLoading={summary.isPending}
                variant="interactive"
                className="relative h-full shadow-sm group-hover:border-primary/50"
                icon={
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${tone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                }
              />
            </Link>
          ))}
        </section>
      )}
      <section className="space-y-4" aria-labelledby="recent-title">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="recent-title"
            className="text-lg font-semibold tracking-tight"
          >
            {t('dashboard.recent')}
          </h2>
          <Link
            className="flex min-h-11 items-center gap-1 rounded text-sm font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-focus"
            href="/users"
          >
            {t('dashboard.viewAll')}
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
        <DataTable
          columns={columns}
          rows={recent.data ?? []}
          getRowKey={(row) => row.id}
          caption={t('dashboard.recent')}
          isLoading={recent.isPending}
          error={recent.error ? errorMessage(recent.error, t) : null}
          onRetry={() => void recent.refetch()}
          emptyTitle={t('users.empty')}
          renderMobileRow={(row) => (
            <div className="space-y-2">
              <Identity row={row} />
              <div className="flex items-center justify-between gap-2">
                <Status active={row.isActive} />
                <span className="text-xs text-muted">
                  {format.dateTime(new Date(row.createdAt), 'shortDate')}
                </span>
              </div>
            </div>
          )}
        />
      </section>
    </>
  );
}
