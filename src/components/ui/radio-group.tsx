'use client';

import { useId, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  disabled?: boolean;
}

export interface RadioGroupProps {
  label?: string;
  options: readonly RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  layout?: 'row' | 'column' | 'card';
  variant?: 'filled' | 'outline';
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function RadioGroup({
  label,
  options,
  value: controlledValue,
  defaultValue,
  onValueChange,
  name: providedName,
  layout = 'column',
  variant = 'filled',
  error,
  disabled = false,
  className,
}: RadioGroupProps) {
  const generatedName = useId();
  const errorId = `${generatedName}-err`;
  const groupName = providedName ?? generatedName;
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? options[0]?.value ?? '',
  );
  const currentValue =
    controlledValue !== undefined ? controlledValue : internalValue;

  const selectValue = (next: string) => {
    if (controlledValue === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  };

  const radioClasses = cn(
    'h-5 w-5 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] transition-[border-color,border-width] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-50',
    error
      ? 'border-[color:var(--error)]'
      : 'border-border-strong [&:not(:checked)]:hover:border-foreground',
    variant === 'filled'
      ? 'bg-surface checked:border-[6px] checked:border-primary'
      : 'bg-clip-content p-[3px] checked:border-2 checked:border-primary checked:bg-primary',
  );

  return (
    <fieldset
      disabled={disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      className={cn('space-y-3', className)}
    >
      {label ? (
        <legend className="text-sm font-medium text-foreground">{label}</legend>
      ) : null}

      <div
        className={cn(
          layout === 'row' && 'flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-6',
          layout === 'column' && 'flex flex-col gap-2.5',
          layout === 'card' && 'grid grid-cols-1 gap-3 sm:grid-cols-2',
        )}
      >
        {options.map((opt) => {
          const isDisabled = disabled || Boolean(opt.disabled);
          const isChecked = currentValue === opt.value;
          const Icon = opt.icon;

          if (layout === 'card') {
            return (
              <label
                key={opt.value}
                className={cn(
                  'flex items-start gap-3 rounded-control border border-border-strong bg-surface p-4 transition-colors has-[:checked]:border-focus has-[:checked]:ring-2 has-[:checked]:ring-focus',
                  isDisabled
                    ? 'cursor-not-allowed opacity-50'
                    : 'cursor-pointer hover:bg-surface-hover',
                )}
              >
                <input
                  type="radio"
                  name={groupName}
                  value={opt.value}
                  checked={isChecked}
                  disabled={isDisabled}
                  aria-describedby={error ? errorId : undefined}
                  onChange={() => selectValue(opt.value)}
                  className={cn(radioClasses, 'mt-0.5')}
                />
                {Icon ? (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background text-muted">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">
                    {opt.label}
                  </span>
                  {opt.description ? (
                    <span className="mt-1 block text-xs text-muted">
                      {opt.description}
                    </span>
                  ) : null}
                </span>
              </label>
            );
          }

          return (
            <label
              key={opt.value}
              className={cn(
                'flex w-fit min-h-11 items-start gap-3 text-sm md:min-h-8',
                isDisabled
                  ? 'cursor-not-allowed opacity-50'
                  : 'cursor-pointer',
              )}
            >
              <input
                type="radio"
                name={groupName}
                value={opt.value}
                checked={isChecked}
                disabled={isDisabled}
                aria-describedby={error ? errorId : undefined}
                onChange={() => selectValue(opt.value)}
                className={cn(radioClasses, opt.description ? 'mt-0.5' : 'mt-0.5 md:mt-0')}
              />
              <span className="min-w-0">
                <span className="block font-medium text-foreground">
                  {opt.label}
                </span>
                {opt.description ? (
                  <span className="mt-0.5 block text-xs text-muted">
                    {opt.description}
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-[color:var(--error-text)]"
        >
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
