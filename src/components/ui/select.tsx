'use client';

import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  options: readonly SelectOption[];
  hasError?: boolean;
  wrapperClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      options,
      hasError = false,
      className,
      wrapperClassName = 'w-full',
      ...rest
    },
    ref,
  ) {
    const hasOverride = (pattern: RegExp) =>
      Boolean(className && pattern.test(className));

    return (
      <div className={cn('relative inline-flex', wrapperClassName)}>
        <select
          ref={ref}
          aria-invalid={hasError || undefined}
          className={cn(
            'w-full cursor-pointer appearance-none border bg-surface pl-3.5 pr-9 text-foreground transition-colors focus:outline-none dark:bg-white/4',
            !hasOverride(/(?:^|\s)(?:[a-z]+:)?h-/) &&
              'h-11 md:h-[var(--density-control-h,2.5rem)]',
            !hasOverride(/(?:^|\s)(?:[a-z]+:)?rounded(?:-|$)/) &&
              'rounded-control',
            !hasOverride(/(?:^|\s)(?:[a-z]+:)?text-(?:xs|sm|base|lg)/) &&
              'text-base md:text-sm',
            hasError
              ? 'border-[color:var(--error)] focus:border-[color:var(--error)] focus:ring-2 focus:ring-[color:var(--error-ring)]'
              : 'border-border-strong focus:border-focus focus:ring-2 focus:ring-focus-ring',
            'disabled:cursor-not-allowed disabled:opacity-50',
            className,
          )}
          {...rest}
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={opt.disabled}
              className="bg-surface text-foreground"
            >
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-muted"
          aria-hidden="true"
        />
      </div>
    );
  },
);
