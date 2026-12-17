'use client';
import { useTranslations } from 'next-intl';

import type { ReactNode } from 'react';
import { RotateCw, SearchX, type LucideIcon } from 'lucide-react';
import { NANO_BANANA_SCENES } from '@/lib/nano-banana';
import { Button } from './button';
import { StudioImage } from './user-avatar';

export interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  query?: string;
  hasActiveFilter?: boolean;
  onClear?: () => void;
}

function truncateQuery(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length <= 24) return trimmed;
  return `${trimmed.slice(0, 24)}…`;
}

export function EmptyState({
  title,
  message: messageProp,
  icon: Icon,
  action,
  query,
  hasActiveFilter = false,
  onClear,
}: EmptyStateProps) {
  const t = useTranslations();

  const message = messageProp ?? t('table.empty');
  const trimmedQuery = query?.trim() ?? '';
  const isFiltered = Boolean(trimmedQuery) || hasActiveFilter;

  if (!isFiltered) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
        <div className="relative flex items-center justify-center rounded-card bg-[color:var(--vibe-surface-tint)] px-6 py-3 ring-1 ring-border/70">
          <StudioImage
            src={NANO_BANANA_SCENES.empty.src}
            fallbackSrc={NANO_BANANA_SCENES.empty.fallbackSrc}
            alt={t('table.emptyArtAlt')}
            width={240}
            height={180}
            className="h-32 w-auto rounded-[calc(var(--radius-control)-0.25rem)] select-none object-cover"
          />
          {Icon ? (
            <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-muted shadow-card">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
          ) : null}
        </div>
        <div className="space-y-1">
          {title ? (
            <p className="text-sm font-semibold text-foreground">{title}</p>
          ) : null}
          <p className="max-w-md text-sm leading-relaxed text-pretty text-muted">
            {message}
          </p>
        </div>
        {action ? <div className="mt-1">{action}</div> : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[color:var(--vibe-surface-tint)] text-muted ring-1 ring-border/70">
        <SearchX className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground">
          {t('table.noResults')}
        </p>
        <p className="max-w-md text-sm leading-relaxed text-pretty text-muted">
          {trimmedQuery
            ? t.rich('table.noMatch', {
                query: truncateQuery(trimmedQuery),
                term: (chunks) => (
                  <span
                    className="font-medium text-foreground"
                    title={trimmedQuery}
                  >
                    {chunks}
                  </span>
                ),
              })
            : t('table.noMatchFilter')}
        </p>
      </div>
      {onClear ? (
        <div className="mt-1">
          <Button variant="outline" size="md" onClick={onClear}>
            {t('table.resetFilters')}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  reason?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title: titleProp,
  reason,
  onRetry,
}: ErrorStateProps) {
  const t = useTranslations();

  const title = titleProp ?? t('table.error');
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 px-4 py-10 text-center"
    >
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[color:var(--error-text)]">
          {title}
        </p>
        {reason ? (
          <p className="max-w-md text-sm leading-relaxed text-pretty text-muted">
            {reason}
          </p>
        ) : null}
      </div>
      {onRetry ? (
        <Button variant="outline" icon={RotateCw} onClick={onRetry}>
          {t('common.retry')}
        </Button>
      ) : null}
    </div>
  );
}
