import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { CardDensity, CardVariant } from './card';

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-md bg-foreground/5 motion-reduce:animate-none',
        className,
      )}
    />
  );
}

export interface CardSkeletonProps {
  lines?: number;
  hasHeader?: boolean;
  density?: CardDensity;
  variant?: CardVariant;
  className?: string;
}

const LINE_WIDTHS = ['w-3/4', 'w-full', 'w-5/6', 'w-2/3', 'w-4/5'] as const;

const SKELETON_PAD: Record<CardDensity, string> = {
  compact: 'p-4',
  comfortable: 'p-5',
  spacious: 'p-6',
};
const DEFAULT_SKELETON_PAD = 'p-[var(--density-card-p,1.25rem)]';

const SKELETON_VARIANTS: Partial<Record<CardVariant, string>> = {
  outlined: 'border border-border-strong bg-surface',
  elevated: 'border border-border bg-surface shadow-card',
  muted: 'border border-border bg-surface-hover',
};
const DEFAULT_SKELETON_VARIANT = 'border border-border bg-surface';

export function CardSkeleton({
  lines = 3,
  hasHeader = true,
  density,
  variant,
  className,
}: CardSkeletonProps) {
  const t = useTranslations();

  const safeLines = Math.max(1, lines);

  return (
    <div
      aria-busy="true"
      className={cn(
        'rounded-card',
        (variant && SKELETON_VARIANTS[variant]) ?? DEFAULT_SKELETON_VARIANT,
        (density && SKELETON_PAD[density]) ?? DEFAULT_SKELETON_PAD,
        className,
      )}
    >
      <span className="sr-only">{t('common.loadingContent')}</span>
      {hasHeader ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3 rounded-full" />
            <Skeleton className="h-3 w-1/2 rounded-full" />
          </div>
          <Skeleton className="h-8 w-20 shrink-0 rounded-control" />
        </div>
      ) : null}
      <div className="space-y-2.5">
        {Array.from({ length: safeLines }).map((_, idx) => (
          <Skeleton
            key={idx}
            className={cn(
              'h-3 rounded-full',
              LINE_WIDTHS[idx % LINE_WIDTHS.length],
            )}
          />
        ))}
      </div>
    </div>
  );
}

export interface TableSkeletonProps {
  columns: number;
  rows?: number;
  className?: string;
}

export function TableSkeleton({
  columns,
  rows = 5,
  className,
}: TableSkeletonProps) {
  const t = useTranslations();

  const safeCols = Math.max(1, columns);
  const safeRows = Math.max(1, rows);

  return (
    <div
      aria-busy="true"
      className={cn(
        'overflow-hidden rounded-card border border-border bg-surface',
        className,
      )}
    >
      <span className="sr-only">{t('table.loading')}</span>
      <div className="border-b border-border bg-surface-hover px-[var(--density-cell-x,1rem)] py-[var(--density-cell-y,0.75rem)]">
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: `repeat(${safeCols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: safeCols }).map((_, colIdx) => (
            <Skeleton key={colIdx} className="h-3 w-2/3 rounded-full" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: safeRows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="grid items-center gap-4 px-[var(--density-cell-x,1rem)] py-[var(--density-cell-y,0.75rem)]"
            style={{
              gridTemplateColumns: `repeat(${safeCols}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: safeCols }).map((_, colIdx) => (
              <Skeleton
                key={colIdx}
                className={cn(
                  'h-3 rounded-full',
                  colIdx === 0
                    ? 'w-4/5'
                    : colIdx === safeCols - 1
                      ? 'ml-auto w-12'
                      : 'w-3/5',
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
