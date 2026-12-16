import { useTranslations } from 'next-intl';
import type { HTMLAttributes, ReactNode } from 'react';
import { Minus, TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { CardSkeleton, Skeleton } from './skeleton';

export const CARD_VARIANTS = [
  'default',
  'outlined',
  'elevated',
  'muted',
  'interactive',
] as const;
export type CardVariant = (typeof CARD_VARIANTS)[number];

export const CARD_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export type CardDensity = (typeof CARD_DENSITIES)[number];

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  badge?: ReactNode;
  footer?: ReactNode;
  variant?: CardVariant;
  density?: CardDensity;
  isFlushList?: boolean;
  isLoading?: boolean;
  loadingLines?: number;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'border border-border bg-surface',
  outlined: 'border border-border-strong bg-surface',
  elevated: 'border border-border bg-surface shadow-card',
  muted: 'border border-border bg-surface-hover',
  interactive:
    'border border-border bg-surface transition-colors hover:border-border-strong hover:bg-surface-hover focus-within:ring-2 focus-within:ring-focus',
};

const DENSITY_PAD: Record<CardDensity, string> = {
  compact: 'p-4',
  comfortable: 'p-5',
  spacious: 'p-6',
};

const DEFAULT_PAD = 'p-[var(--density-card-p,1.25rem)]';

interface FlushPad {
  card: string;
  header: string;
  body: string;
  footer: string;
}

const FLUSH_PAD: Record<CardDensity, FlushPad> = {
  compact: { card: 'py-4', header: 'px-4', body: 'px-2', footer: 'px-4 py-3' },
  comfortable: {
    card: 'py-5',
    header: 'px-5',
    body: 'px-2',
    footer: 'px-5 py-3',
  },
  spacious: {
    card: 'py-6',
    header: 'px-6',
    body: 'px-3',
    footer: 'px-6 py-3.5',
  },
};

const DEFAULT_FLUSH_PAD: FlushPad = {
  card: 'py-[var(--density-card-p,1.25rem)]',
  header: 'px-[var(--density-card-p,1.25rem)]',
  body: 'px-2',
  footer: 'px-[var(--density-card-p,1.25rem)] py-3',
};

function densityPad(density?: CardDensity): string {
  return (density && DENSITY_PAD[density]) ?? DEFAULT_PAD;
}

function flushPad(density?: CardDensity): FlushPad {
  return (density && FLUSH_PAD[density]) ?? DEFAULT_FLUSH_PAD;
}

export function Card({
  title,
  description,
  icon,
  action,
  badge,
  footer,
  variant = 'default',
  density,
  isFlushList = false,
  isLoading = false,
  loadingLines = 3,
  className,
  children,
  ...rest
}: CardProps) {
  if (isLoading) {
    return (
      <CardSkeleton
        lines={loadingLines}
        hasHeader={Boolean(title || description || action || badge)}
        density={density}
        variant={variant}
        className={className}
      />
    );
  }

  const hasHeader = Boolean(title || description || action || badge);
  const hasCustomPadding = Boolean(className && /(?:^|\s)p-/.test(className));
  const flush = flushPad(density);

  return (
    <section
      className={cn(
        'flex min-w-0 flex-col rounded-card',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.default,
        isFlushList ? flush.card : !hasCustomPadding && densityPad(density),
        className,
      )}
      {...rest}
    >
      {hasHeader ? (
        <header
          className={cn(
            'flex items-start justify-between gap-3',
            isFlushList ? flush.header : 'mb-4',
            isFlushList && !action && 'mb-1.5',
          )}
        >
          <div className="min-w-0 space-y-1">
            {title || badge ? (
              <div
                className={cn(
                  'flex min-w-0 flex-wrap items-center gap-2',
                  Boolean(action) && 'min-h-10',
                )}
              >
                {icon ? (
                  <span className="inline-flex shrink-0 items-center text-muted">
                    {icon}
                  </span>
                ) : null}
                {title ? (
                  <h2 className="text-base font-semibold text-balance text-foreground">
                    {title}
                  </h2>
                ) : null}
                {badge}
              </div>
            ) : null}
            {description ? (
              <p className="text-sm text-pretty text-muted">{description}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
      ) : null}

      <div className={cn('min-h-0 min-w-0 flex-1', isFlushList && flush.body)}>
        {children}
      </div>

      {footer ? (
        <footer
          className={cn(
            'border-t border-border text-sm text-muted',
            isFlushList ? cn('mt-3', flush.footer) : 'mt-4 pt-3',
          )}
        >
          {footer}
        </footer>
      ) : null}
    </section>
  );
}

export interface CardHeaderProps extends HTMLAttributes<HTMLElement> {
  hasAction?: boolean;
}

export function CardHeader({
  hasAction = false,
  className,
  children,
  ...rest
}: CardHeaderProps) {
  return (
    <header
      className={cn(
        'mb-4 flex items-start justify-between gap-3',
        hasAction && 'min-h-10',
        className,
      )}
      {...rest}
    >
      {children}
    </header>
  );
}

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: 'h2' | 'h3' | 'h4';
}

export function CardTitle({
  as: Tag = 'h2',
  className,
  children,
  ...rest
}: CardTitleProps) {
  return (
    <Tag
      className={cn(
        'text-base font-semibold text-balance text-foreground',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function CardDescription({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-sm text-pretty text-muted', className)} {...rest}>
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('min-h-0 min-w-0 flex-1', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLElement>) {
  return (
    <footer
      className={cn(
        'mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-sm text-muted',
        className,
      )}
      {...rest}
    >
      {children}
    </footer>
  );
}

export const STAT_TRENDS = ['up', 'down', 'neutral'] as const;
export type StatTrend = (typeof STAT_TRENDS)[number];

export interface StatCardProps {
  label: string;
  value: ReactNode;
  delta?: string;
  trend?: StatTrend;
  icon?: ReactNode;
  hint?: string;
  isLoading?: boolean;
  variant?: CardVariant;
  density?: CardDensity;
  className?: string;
}

const TREND_STYLES: Record<StatTrend, { color: string; Icon: LucideIcon }> = {
  up: { color: 'text-[color:var(--success)]', Icon: TrendingUp },
  down: { color: 'text-[color:var(--error-text)]', Icon: TrendingDown },
  neutral: { color: 'text-muted', Icon: Minus },
};

export function StatCard({
  label,
  value,
  delta,
  trend = 'neutral',
  icon,
  hint,
  isLoading = false,
  variant = 'default',
  density,
  className,
}: StatCardProps) {
  const t = useTranslations();

  const variantClass = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.default;

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        className={cn(
          'rounded-card',
          variantClass,
          densityPad(density),
          className,
        )}
      >
        <span className="sr-only">{t('common.loadingMetric', { label })}</span>
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3.5 w-24 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
        <Skeleton className="mt-3 h-7 w-28 rounded-md" />
        <Skeleton className="mt-2.5 h-3 w-36 rounded-full" />
      </div>
    );
  }

  const trendStyle = TREND_STYLES[trend] ?? TREND_STYLES.neutral;
  const TrendIcon = trendStyle.Icon;

  return (
    <section
      className={cn(
        'flex min-w-0 flex-col justify-between rounded-card',
        variantClass,
        densityPad(density),
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted sm:text-sm">{label}</p>
        {icon ? (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-background text-muted">
            {icon}
          </span>
        ) : null}
      </div>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <p className="text-[1.75rem] font-bold leading-tight tracking-tight tabular-nums text-foreground">
          {value}
        </p>
        {delta ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 text-xs font-medium tabular-nums',
              trendStyle.color,
            )}
          >
            <TrendIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{delta}</span>
          </span>
        ) : null}
      </div>

      {hint ? <p className="mt-2 text-xs text-muted">{hint}</p> : null}
    </section>
  );
}
