'use client';
import { useFormatter, useTranslations } from 'next-intl';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  ArrowUpRight,
  LockKeyhole,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StudioImage } from '@/components/ui/user-avatar';
import { useTheme, type VibeMode } from '@/hooks/use-theme';
import { NANO_BANANA_COVERS } from '@/lib/nano-banana';
import type { AccountRow } from '@/modules/users/users.types';
import { recentUsersQuery, summaryQuery } from '@/modules/users/users.api';
import {
  Identity,
  RoleBadge,
  Status,
} from '@/modules/users/components/user-cells';
import { errorMessage } from '@/lib/api-error';

const VIBE_SUBTITLE_KEY = {
  calm: 'dashboard.welcomeCalm',
  studio: 'dashboard.welcomeStudio',
  spark: 'dashboard.welcomeSpark',
} as const;

export function OverviewTable() {
  const t = useTranslations();
  const format = useFormatter();
  const { vibe, mounted } = useTheme();
  const activeVibe: VibeMode = mounted ? vibe : 'studio';
  const cover = NANO_BANANA_COVERS[activeVibe];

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

      <section
        aria-label={t('dashboard.studioBadge')}
        className="relative overflow-hidden rounded-card border border-border bg-surface shadow-card"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,var(--vibe-glow),transparent_58%),radial-gradient(ellipse_at_bottom_right,var(--vibe-glow-secondary),transparent_58%)]"
        />
        <div className="relative grid gap-5 p-5 sm:p-6 lg:grid-cols-[1.25fr_0.95fr] lg:items-center">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[color:var(--vibe-badge-bg)] px-3 py-1 text-xs font-medium text-[color:var(--vibe-badge-text)]">
                <Sparkles className="size-3.5" aria-hidden="true" />
                {t('dashboard.studioBadge')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/85 px-2.5 py-1 text-xs font-medium text-foreground">
                <span className="flex items-center gap-1" aria-hidden="true">
                  {cover.palette.map((swatch) => (
                    <span
                      key={swatch}
                      className="size-2 rounded-full ring-1 ring-black/10 dark:ring-white/15"
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </span>
                <span>{t(cover.labelKey)}</span>
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold tracking-tight text-balance text-foreground sm:text-xl">
                {t('dashboard.welcomeTitle')}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-pretty text-muted">
                {t(VIBE_SUBTITLE_KEY[activeVibe])}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/users"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-control bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:min-h-9"
              >
                <Users className="size-3.5" aria-hidden="true" />
                {t('dashboard.quickUsers')}
              </Link>
              <Link
                href="/settings"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-border-strong bg-surface/90 px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-button-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:min-h-9"
              >
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                {t('dashboard.quickSettings')}
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-control border border-border/80 bg-[color:var(--vibe-surface-tint)] p-2 shadow-card">
            <StudioImage
              src={cover.src}
              fallbackSrc={cover.fallbackSrc}
              alt={t('dashboard.coverAlt', {
                vibe: t(cover.labelKey),
              })}
              width={1200}
              height={440}
              className="aspect-[3/1] w-full rounded-[calc(var(--radius-control)-0.25rem)] object-cover"
            />
          </div>
        </div>
      </section>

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
            <Link
              key={href}
              href={href}
              className="group block rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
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
            className="flex min-h-11 items-center gap-1 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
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
          empty={{ title: t('users.empty') }}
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
