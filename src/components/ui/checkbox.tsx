'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type ChangeEventHandler,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface CheckboxProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'size' | 'type' | 'onChange'
  > {
  checked?: boolean;
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  variant?: 'filled' | 'outline';
  size?: 'sm' | 'md';
  label?: ReactNode;
  description?: ReactNode;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      checked,
      indeterminate = false,
      onCheckedChange,
      onChange,
      variant = 'filled',
      size = 'md',
      label,
      description,
      error,
      disabled = false,
      id: providedId,
      'aria-describedby': providedDescribedBy,
      className,
      ...rest
    },
    ref,
  ) {
    const generatedId = useId();
    const id = providedId ?? generatedId;
    const errorId = `${id}-err`;
    const describedBy =
      [providedDescribedBy, error ? errorId : undefined]
        .filter(Boolean)
        .join(' ') || undefined;
    const innerRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = Boolean(indeterminate);
      }
    }, [indeterminate]);

    const boxSize = size === 'sm' ? 'h-4 w-4 rounded' : 'h-5 w-5 rounded-md';
    const iconSize = size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5';

    const inputEl = (
      <span className="relative inline-flex shrink-0">
        <input
          ref={(node) => {
            innerRef.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
          }}
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => {
            onChange?.(event);
            onCheckedChange?.(event.target.checked);
          }}
          className={cn(
            'peer cursor-pointer appearance-none border-[1.5px] bg-surface transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
            boxSize,
            error
              ? 'border-[color:var(--error)]'
              : 'border-border-strong [&:not(:checked)]:hover:border-foreground',
            variant === 'filled'
              ? 'checked:border-primary checked:bg-primary'
              : 'checked:border-primary checked:bg-surface',
            indeterminate &&
              (variant === 'filled'
                ? 'border-primary bg-primary'
                : 'border-primary bg-surface'),
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
          {...rest}
        />
        <Check
          className={cn(
            'pointer-events-none absolute inset-0 m-auto stroke-[3] transition-opacity',
            iconSize,
            variant === 'filled' ? 'text-primary-foreground' : 'text-primary',
            indeterminate ? 'opacity-0' : 'opacity-0 peer-checked:opacity-100',
          )}
          aria-hidden="true"
        />
        <Minus
          className={cn(
            'pointer-events-none absolute inset-0 m-auto stroke-[3] transition-opacity',
            iconSize,
            variant === 'filled' ? 'text-primary-foreground' : 'text-primary',
            indeterminate ? 'opacity-100' : 'opacity-0',
          )}
          aria-hidden="true"
        />
      </span>
    );

    if (!label && !description && !error) {
      return (
        <label
          htmlFor={id}
          className={cn(
            'inline-flex min-h-11 min-w-11 items-center justify-center',
            disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
            className,
          )}
        >
          {inputEl}
        </label>
      );
    }

    return (
      <div className={cn('space-y-1', className)}>
        <label
          htmlFor={id}
          className={cn(
            'inline-flex w-fit min-h-11 items-start gap-3 py-1.5 text-sm md:min-h-0 md:py-0',
            disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
          )}
        >
          <span className={description ? 'mt-0.5' : undefined}>{inputEl}</span>
          <span className="min-w-0">
            {label ? (
              <span className="block font-medium text-foreground">{label}</span>
            ) : null}
            {description ? (
              <span className="mt-0.5 block text-xs text-muted">
                {description}
              </span>
            ) : null}
          </span>
        </label>
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs text-[color:var(--error-text)]"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
