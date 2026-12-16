'use client';
import { useTranslations } from 'next-intl';

import type { ReactNode } from 'react';
import { RotateCw, type LucideIcon } from 'lucide-react';
import { Button } from './button';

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
      <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
        {Icon ? (
          <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-foreground/5 text-muted">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        ) : null}
        {title ? (
          <p className="text-sm font-medium text-foreground">{title}</p>
        ) : null}
        <p className="max-w-md text-sm text-muted">{message}</p>
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
      <p className="text-sm font-medium text-foreground">
        {t('table.noResults')}
      </p>
      <p className="max-w-md text-sm text-muted">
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
      {onClear ? (
        <div className="mt-2">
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
      className="flex flex-col items-center gap-3 py-8 text-center"
    >
      <div>
        <p className="text-sm font-medium text-[color:var(--error-text)]">
          {title}
        </p>
        {reason ? <p className="mt-1 text-sm text-muted">{reason}</p> : null}
      </div>
      {onRetry ? (
        <Button variant="outline" icon={RotateCw} onClick={onRetry}>
          {t('common.retry')}
        </Button>
      ) : null}
    </div>
  );
}
