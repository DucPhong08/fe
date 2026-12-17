'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant =
  | 'outline'
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  outline:
    'border border-border-strong bg-surface text-foreground hover:bg-button-hover',
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
  secondary: 'bg-secondary text-foreground hover:bg-secondary-hover',
  ghost:
    'bg-transparent text-muted hover:bg-foreground/5 hover:text-foreground',
  danger:
    'bg-[color:var(--danger-bg)] text-[color:var(--danger)] hover:bg-[color:var(--danger-bg-hover)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'rounded-control min-h-11 md:min-h-9 px-3 py-1.5 text-xs',
  md: 'rounded-control min-h-11 md:min-h-[var(--density-control-h,2.5rem)] px-4 py-2 text-sm',
  lg: 'rounded-control min-h-11 px-5 py-2.5 text-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'outline',
      size = 'md',
      icon: Icon,
      isLoading = false,
      className,
      children,
      disabled,
      onClick,
      type = 'button',
      ...rest
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        aria-disabled={isLoading || disabled || undefined}
        aria-busy={isLoading || undefined}
        onClick={(event) => {
          if (isLoading) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        className={cn(
          'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap text-center font-medium leading-tight transition-colors',
          SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
          'disabled:cursor-not-allowed disabled:opacity-50',
          isLoading && 'cursor-progress',
          VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.outline,
          className,
        )}
        {...rest}
      >
        {Icon ? (
          isLoading ? (
            <Loader2
              className="h-4 w-4 shrink-0 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : (
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          )
        ) : isLoading ? (
          <Loader2
            className="absolute inset-0 m-auto h-4 w-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
        ) : null}
        {children !== undefined && children !== null && children !== false ? (
          <span
            className={cn(
              'inline-flex items-center justify-center gap-1.5',
              !Icon && isLoading && 'invisible',
            )}
          >
            {children}
          </span>
        ) : null}
      </button>
    );
  },
);
