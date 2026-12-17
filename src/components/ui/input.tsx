'use client';
import { useTranslations } from 'next-intl';

import {
  forwardRef,
  useId,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { hasError = false, className, ...rest },
  ref,
) {
  const hasOverride = (pattern: RegExp) =>
    Boolean(className && pattern.test(className));

  return (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        'border bg-surface text-foreground transition-colors placeholder:text-muted focus:outline-none dark:bg-white/4',
        !hasOverride(/(?:^|\s)(?:[a-z]+:)?w-/) && 'w-full',
        !hasOverride(/(?:^|\s)(?:[a-z]+:)?h-/) &&
          'h-11 md:h-[var(--density-control-h,2.5rem)]',
        !hasOverride(/(?:^|\s)(?:[a-z]+:)?rounded(?:-|$)/) && 'rounded-control',
        !hasOverride(/(?:^|\s)(?:[a-z]+:)?p[xlr]?-/) && 'px-4',
        !hasOverride(/(?:^|\s)(?:[a-z]+:)?text-(?:xs|sm|base|lg|xl)/) &&
          'text-base md:text-sm',
        hasError
          ? 'border-[color:var(--error)] focus:border-[color:var(--error)] focus:ring-2 focus:ring-[color:var(--error-ring)]'
          : 'border-border-strong focus:border-focus focus:ring-2 focus:ring-focus-ring',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...rest}
    />
  );
});

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: (controlProps: {
    id: string;
    hasError: boolean;
    'aria-describedby'?: string;
  }) => ReactNode;
}

export function FormField({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: FormFieldProps) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const msgId = `${id}-msg`;
  const hasMessage = Boolean(error || hint);

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block w-fit cursor-pointer text-sm font-medium text-foreground"
      >
        {label}
        {required ? (
          <span
            aria-hidden="true"
            className="ml-0.5 text-[color:var(--error-text)]"
          >
            *
          </span>
        ) : null}
      </label>
      {children({
        id,
        hasError: Boolean(error),
        'aria-describedby': hasMessage ? msgId : undefined,
      })}
      <p
        id={msgId}
        role={error ? 'alert' : undefined}
        hidden={!hasMessage}
        className={cn(
          'min-h-4 text-xs',
          error ? 'text-[color:var(--error-text)]' : 'text-muted',
        )}
      >
        {error ?? hint ?? ''}
      </p>
    </div>
  );
}

export interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'onChange'
> {
  value: string;
  onValueChange: (next: string) => void;
  clearLabel?: string;
}

export function SearchInput({
  value,
  onValueChange,
  clearLabel: clearLabelProp,
  className,
  ...rest
}: SearchInputProps) {
  const t = useTranslations();

  const clearLabel = clearLabelProp ?? t('common.clearSearch');
  const inputRef = useRef<HTMLInputElement>(null);
  const hasWidthOverride = Boolean(
    className && /(?:^|\s)(?:[a-z]+:)?w-/.test(className),
  );

  return (
    <div className={cn('relative', !hasWidthOverride && 'w-full', className)}>
      <Search
        className="pointer-events-none absolute inset-y-0 left-3.5 my-auto h-4 w-4 text-muted"
        aria-hidden="true"
      />
      <Input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        className="pl-10 pr-12 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
        {...rest}
      />
      {value ? (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => {
            onValueChange('');
            inputRef.current?.focus();
          }}
          className="absolute inset-y-0 right-0 my-auto inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
