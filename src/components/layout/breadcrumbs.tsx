import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { frontendEnv } from '@/config/env';
import { cn } from '@/lib/cn';
import type { BreadcrumbItem } from './nav-types';

export type { BreadcrumbItem } from './nav-types';

export interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const t = useTranslations();

  if (items.length === 0) return null;

  const backTarget = items.length > 1 ? items[items.length - 2] : items[0];

  return (
    <nav
      aria-label={t('common.breadcrumb')}
      className={cn('min-w-0', className)}
    >
      {!backTarget?.href && (
        <span className="block truncate text-sm font-semibold sm:hidden">
          {frontendEnv.appName}
        </span>
      )}
      {backTarget?.href ? (
        <Link
          href={backTarget.href}
          title={backTarget.label}
          className="inline-flex min-h-11 max-w-full items-center gap-1 rounded text-sm text-muted transition-colors hover:text-foreground focus:outline-none focus-visible:underline focus-visible:ring-2 focus-visible:ring-focus-ring sm:hidden"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{backTarget.label}</span>
        </Link>
      ) : null}

      <ol className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li
              key={`${item.label}-${idx}`}
              className="flex min-w-0 items-center gap-2"
            >
              {idx > 0 ? (
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
              ) : null}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  title={item.label}
                  className="inline-flex min-h-11 max-w-48 items-center rounded text-muted transition-colors hover:text-foreground focus:outline-none focus-visible:underline focus-visible:ring-2 focus-visible:ring-focus-ring md:min-h-9"
                >
                  <span className="truncate">{item.label}</span>
                </Link>
              ) : (
                <span
                  title={item.label}
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(
                    'inline-flex h-8 max-w-56 items-center truncate',
                    isLast ? 'font-medium text-foreground' : 'text-muted',
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
