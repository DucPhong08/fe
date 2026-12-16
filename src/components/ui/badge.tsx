import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export const BADGE_TONES = [
  'neutral',
  'success',
  'warning',
  'error',
  'info',
] as const;
export type BadgeTone = (typeof BADGE_TONES)[number];

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-[color:var(--success-bg)] text-[color:var(--success)]',
  warning: 'bg-[color:var(--warning-bg)] text-[color:var(--warning)]',
  error: 'bg-[color:var(--error-bg)] text-[color:var(--error-strong)]',
  info: 'bg-[color:var(--info-bg)] text-[color:var(--info)]',
  neutral: 'bg-[color:var(--neutral-bg)] text-[color:var(--neutral)]',
};

export function Badge({
  tone = 'neutral',
  dot = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium leading-5 ring-1 ring-inset ring-black/5 dark:ring-white/10',
        TONE_CLASSES[tone] ?? TONE_CLASSES.neutral,
        className,
      )}
      {...rest}
    >
      {dot ? (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}
