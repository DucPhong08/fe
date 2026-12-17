'use client';
import { useTranslations } from 'next-intl';

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export type TabsVariant = 'boxed' | 'underline' | 'solid' | 'segmented';

export interface TabItem {
  value: string;
  label: string;
  icon?: LucideIcon;
  count?: number;
  disabled?: boolean;
  content: ReactNode;
}

export interface TabsProps {
  variant?: TabsVariant;
  items: readonly TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  ariaLabel?: string;
  className?: string;
}

const LIST_CLASSES: Record<TabsVariant, string> = {
  underline:
    'flex min-w-full items-center gap-2 px-2 shadow-[inset_0_-1px_0_var(--tab-rail)]',
  segmented:
    'inline-flex w-fit max-w-full items-center gap-1 rounded-xl bg-background p-1 shadow-segment-track',
  solid: 'inline-flex items-center gap-1 px-1',
  boxed: 'inline-flex items-center gap-1 px-1',
};

function triggerClasses(variant: TabsVariant, selected: boolean): string {
  switch (variant) {
    case 'underline':
      return cn(
        'relative box-content inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-2 pb-px text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:min-h-10',
        'after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors',
        selected
          ? 'text-foreground after:bg-foreground'
          : 'text-foreground/70 after:bg-transparent hover:text-foreground',
      );
    case 'solid':
      return cn(
        'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:min-h-9',
        selected
          ? 'bg-primary text-primary-foreground'
          : 'text-foreground/70 hover:bg-foreground/5 hover:text-foreground',
      );
    case 'segmented':
      return cn(
        'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-[color,background-color,box-shadow] duration-150 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:min-h-9',
        selected
          ? 'bg-surface text-foreground shadow-segment-thumb'
          : 'text-foreground/70 hover:text-foreground',
      );
    case 'boxed':
      return cn(
        'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring md:min-h-9',
        selected
          ? 'border-transparent bg-tab-selected text-foreground'
          : 'border-transparent text-foreground/70 hover:bg-foreground/5 hover:text-foreground',
      );
  }
}

export function Tabs({
  variant = 'boxed',
  items,
  value,
  defaultValue,
  onValueChange,
  ariaLabel: ariaLabelProp,
  className,
}: TabsProps) {
  const t = useTranslations();

  const ariaLabel = ariaLabelProp ?? t('common.tabs');
  const uid = useId();
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? items[0]?.value ?? '',
  );
  const activeValue = value !== undefined ? value : internalValue;
  const listRef = useRef<HTMLDivElement>(null);

  function selectValue(next: string) {
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const listEl = listRef.current;
    if (!listEl) return;
    const triggers = Array.from(
      listEl.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])'),
    );
    const count = triggers.length;
    if (count === 0) return;

    const currentIdx = Math.max(
      0,
      triggers.findIndex((el) => el.dataset.tabValue === activeValue),
    );
    let targetIdx: number | null = null;
    if (event.key === 'ArrowRight') targetIdx = (currentIdx + 1) % count;
    else if (event.key === 'ArrowLeft')
      targetIdx = (currentIdx - 1 + count) % count;
    else if (event.key === 'Home') targetIdx = 0;
    else if (event.key === 'End') targetIdx = count - 1;

    if (targetIdx === null) return;
    const nextEl = triggers[targetIdx];
    const nextValue = nextEl?.dataset.tabValue;
    if (!nextEl || !nextValue) return;

    event.preventDefault();
    selectValue(nextValue);
    nextEl.focus();
  }

  const activeItem = items.find((item) => item.value === activeValue);

  return (
    <div className={cn('w-full', className)}>
      <div className="scrollbar-clean max-w-full overflow-x-auto py-0.5">
        <div
          ref={listRef}
          role="tablist"
          aria-label={ariaLabel}
          onKeyDown={onKeyDown}
          className={LIST_CLASSES[variant] ?? LIST_CLASSES.boxed}
        >
          {items.map((item) => {
            const Icon = item.icon;
            const isSelected = activeValue === item.value;
            return (
              <button
                key={item.value}
                id={`${uid}-tab-${item.value}`}
                data-tab-value={item.value}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${uid}-panel-${item.value}`}
                tabIndex={isSelected ? 0 : -1}
                disabled={item.disabled}
                onClick={() => selectValue(item.value)}
                className={cn(
                  triggerClasses(variant, isSelected),
                  'disabled:cursor-not-allowed disabled:opacity-50',
                )}
              >
                {Icon ? (
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : null}
                <span>{item.label}</span>
                {item.count !== undefined ? (
                  <span
                    className={cn(
                      'text-xs font-normal tabular-nums',
                      variant === 'solid' && isSelected
                        ? 'text-primary-foreground/80'
                        : 'text-foreground/70',
                    )}
                  >
                    {item.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
      {activeItem ? (
        <div className="mt-3">
          <div
            id={`${uid}-panel-${activeItem.value}`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${activeItem.value}`}
            tabIndex={0}
            className="rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {activeItem.content}
          </div>
        </div>
      ) : null}
    </div>
  );
}
