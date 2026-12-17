'use client';
import { useTranslations } from 'next-intl';

import { useId, useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  className?: string;
}

export function Switch({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  size = 'md',
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  className,
}: SwitchProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isChecked =
    controlledChecked !== undefined ? controlledChecked : internalChecked;

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (controlledChecked === undefined) {
      setInternalChecked(next);
    }
    onCheckedChange?.(next);
  };

  const trackSize = size === 'sm' ? 'h-5 w-9' : 'h-6 w-11';
  const thumbSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const thumbShift =
    size === 'sm'
      ? isChecked
        ? 'translate-x-4'
        : 'translate-x-0'
      : isChecked
        ? 'translate-x-5'
        : 'translate-x-0';

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      disabled={disabled}
      onClick={toggle}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors before:absolute before:-inset-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
        trackSize,
        isChecked
          ? 'bg-primary hover:bg-primary-hover'
          : 'bg-[#767f8e] hover:bg-[#646d7b] dark:bg-[#6c7588] dark:hover:bg-[#7d8699]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none rounded-full shadow-sm transition-transform duration-150 motion-reduce:transition-none',
          thumbSize,
          thumbShift,
          isChecked ? 'bg-primary-foreground' : 'bg-surface',
        )}
      />
    </button>
  );
}

export type SwitchSaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface SwitchRowProps extends Omit<SwitchProps, 'aria-labelledby'> {
  label: ReactNode;
  description?: ReactNode;
  error?: string;
  disabledReason?: string;
  saveStatus?: SwitchSaveStatus;
  onRetry?: () => void;
}

export function SwitchRow({
  label,
  description,
  error,
  disabledReason,
  saveStatus = 'idle',
  onRetry,
  disabled = false,
  className,
  ...switchProps
}: SwitchRowProps) {
  const t = useTranslations();

  const labelId = useId();
  const subText =
    error ?? (disabled ? disabledReason : undefined) ?? description;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 py-3.5',
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <p id={labelId} className="text-sm font-medium text-foreground">
            {label}
          </p>
          {saveStatus === 'saving' ? (
            <span role="status" className="text-xs text-muted">
              {t('common.saving')}
            </span>
          ) : saveStatus === 'saved' ? (
            <span
              role="status"
              className="inline-flex items-center gap-1 text-xs text-muted"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {t('common.saved')}
            </span>
          ) : saveStatus === 'error' ? (
            <span
              role="alert"
              className="inline-flex items-center gap-1.5 text-xs text-[color:var(--error-text)]"
            >
              {t('common.notSaved')}
              {onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded font-medium underline underline-offset-4 hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:min-h-8"
                >
                  {t('common.retry')}
                </button>
              ) : null}
            </span>
          ) : null}
        </div>
        {subText ? (
          <p
            className={cn(
              'mt-1 text-sm',
              error ? 'text-[color:var(--error-text)]' : 'text-muted',
            )}
          >
            {subText}
          </p>
        ) : null}
      </div>

      <Switch aria-labelledby={labelId} disabled={disabled} {...switchProps} />
    </div>
  );
}
