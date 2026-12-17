'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      hasError = false,
      showCount = false,
      rows = 3,
      maxLength,
      value,
      defaultValue,
      className,
      ...rest
    },
    ref,
  ) {
    const currentLen =
      typeof value === 'string'
        ? value.length
        : typeof defaultValue === 'string'
          ? defaultValue.length
          : 0;

    return (
      <div className="w-full space-y-1">
        <textarea
          ref={ref}
          rows={rows}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={hasError || undefined}
          className={cn(
            'w-full resize-y rounded-control border bg-surface px-4 py-2.5 text-base text-foreground transition-colors placeholder:text-muted focus:outline-none md:text-sm dark:bg-white/4',
            hasError
              ? 'border-[color:var(--error)] focus:border-[color:var(--error)] focus:ring-2 focus:ring-[color:var(--error-ring)]'
              : 'border-border-strong focus:border-focus focus:ring-2 focus:ring-focus-ring',
            'disabled:cursor-not-allowed disabled:opacity-50',
            className,
          )}
          {...rest}
        />
        {showCount && maxLength !== undefined ? (
          <p className="text-right text-xs tabular-nums text-muted">
            {currentLen} / {maxLength}
          </p>
        ) : null}
      </div>
    );
  },
);
