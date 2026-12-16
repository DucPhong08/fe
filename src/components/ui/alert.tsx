import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/cn';

export const ALERT_TONES = ['info', 'warning', 'error', 'success'] as const;
export type AlertTone = (typeof ALERT_TONES)[number];

export interface AlertProps {
  tone?: AlertTone;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const TONE_STYLES: Record<
  AlertTone,
  { container: string; icon: string; title: string; Icon: LucideIcon }
> = {
  warning: {
    container:
      'border-[color:var(--warning-border)] bg-[color:var(--warning-bg)]',
    icon: 'text-[color:var(--warning)]',
    title: 'text-[color:var(--warning)]',
    Icon: AlertTriangle,
  },
  error: {
    container: 'border-[color:var(--error-border)] bg-[color:var(--error-bg)]',
    icon: 'text-[color:var(--error-text)]',
    title: 'text-[color:var(--error-text)]',
    Icon: AlertCircle,
  },
  success: {
    container:
      'border-[color:var(--success-border)] bg-[color:var(--success-bg)]',
    icon: 'text-[color:var(--success)]',
    title: 'text-[color:var(--success)]',
    Icon: CheckCircle2,
  },
  info: {
    container: 'border-border bg-surface',
    icon: 'text-[color:var(--info)]',
    title: 'text-foreground',
    Icon: Info,
  },
};

export function Alert({
  tone = 'info',
  title,
  description,
  action,
  onDismiss,
  className,
}: AlertProps) {
  const t = useTranslations();

  const styles = TONE_STYLES[tone] ?? TONE_STYLES.info;
  const { Icon } = styles;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-card border p-4',
        styles.container,
        className,
      )}
    >
      <Icon
        className={cn('mt-0.5 h-5 w-5 shrink-0', styles.icon)}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className={cn('text-sm font-medium', styles.title)}>{title}</p>
        {description ? (
          <div className="mt-0.5 text-sm text-pretty text-foreground/80">
            {description}
          </div>
        ) : null}
      </div>
      {action || onDismiss ? (
        <div className="flex shrink-0 items-center gap-1 self-center">
          {action}
          {onDismiss ? (
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t('common.closeNotice')}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:h-8 sm:w-8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
