'use client';
import { useTranslations } from 'next-intl';

import {
  createContext,
  useCallback,
  useContext,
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

interface TabsContextValue {
  uid: string;
  activeValue: string;
  variant: TabsVariant;
  selectValue: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error('Tabs components must be used within <Tabs>.');
  }
  return ctx;
}

export interface TabsProps {
  variant?: TabsVariant;
  items?: readonly TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  ariaLabel?: string;
  className?: string;
  children?: ReactNode;
}

export function Tabs({
  variant = 'boxed',
  items,
  value,
  defaultValue,
  onValueChange,
  ariaLabel: ariaLabelProp,
  className,
  children,
}: TabsProps) {
  const t = useTranslations();

  const ariaLabel = ariaLabelProp ?? t('common.tabs');
  const uid = useId();
  const initial = defaultValue ?? items?.[0]?.value ?? '';
  const [internalValue, setInternalValue] = useState(initial);
  const activeValue = value !== undefined ? value : internalValue;

  const selectValue = useCallback(
    (next: string) => {
      if (value === undefined) {
        setInternalValue(next);
      }
      onValueChange?.(next);
    },
    [onValueChange, value],
  );

  return (
    <TabsContext.Provider
      value={{
        uid,
        activeValue,
        variant,
        selectValue,
      }}
    >
      <div className={cn('w-full', className)}>
        {items ? (
          <>
            <TabsList ariaLabel={ariaLabel}>
              {items.map((item) => (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  icon={item.icon}
                  count={item.count}
                  disabled={item.disabled}
                >
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="mt-3">
              {items.map((item) => (
                <TabsContent key={item.value} value={item.value}>
                  {item.content}
                </TabsContent>
              ))}
            </div>
          </>
        ) : (
          children
        )}
      </div>
    </TabsContext.Provider>
  );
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

export interface TabsListProps {
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
}

export function TabsList({
  ariaLabel: ariaLabelProp,
  className,
  children,
}: TabsListProps) {
  const t = useTranslations();

  const ariaLabel = ariaLabelProp ?? t('common.tabList');
  const { variant, activeValue, selectValue } = useTabsContext();
  const listRef = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const listEl = listRef.current;
    if (!listEl) return;
    const triggers = Array.from(
      listEl.querySelectorAll<HTMLButtonElement>(
        '[role="tab"]:not([disabled])',
      ),
    );
    const count = triggers.length;
    if (count === 0) return;

    const currentIdx = Math.max(
      0,
      triggers.findIndex((el) => el.dataset.tabValue === activeValue),
    );
    let targetIdx: number | null = null;

    if (event.key === 'ArrowRight') {
      targetIdx = (currentIdx + 1) % count;
    } else if (event.key === 'ArrowLeft') {
      targetIdx = (currentIdx - 1 + count) % count;
    } else if (event.key === 'Home') {
      targetIdx = 0;
    } else if (event.key === 'End') {
      targetIdx = count - 1;
    }

    if (targetIdx === null) return;
    const nextEl = triggers[targetIdx];
    const nextValue = nextEl?.dataset.tabValue;
    if (!nextEl || !nextValue) return;

    event.preventDefault();
    selectValue(nextValue);
    nextEl.focus();
  };

  return (
    <div className="scrollbar-clean max-w-full overflow-x-auto py-0.5">
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        className={cn(LIST_CLASSES[variant] ?? LIST_CLASSES.boxed, className)}
      >
        {children}
      </div>
    </div>
  );
}

export interface TabsTriggerProps {
  value: string;
  icon?: LucideIcon;
  count?: number;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function TabsTrigger({
  value,
  icon: Icon,
  count,
  disabled = false,
  className,
  children,
}: TabsTriggerProps) {
  const { uid, activeValue, variant, selectValue } = useTabsContext();
  const isSelected = activeValue === value;

  return (
    <button
      id={`${uid}-tab-${value}`}
      data-tab-value={value}
      type="button"
      role="tab"
      aria-selected={isSelected}
      aria-controls={`${uid}-panel-${value}`}
      tabIndex={isSelected ? 0 : -1}
      disabled={disabled}
      onClick={() => selectValue(value)}
      className={cn(
        triggerClasses(variant, isSelected),
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      {Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
      <span>{children}</span>
      {count !== undefined ? (
        <span
          className={cn(
            'text-xs font-normal tabular-nums',
            variant === 'solid' && isSelected
              ? 'text-primary-foreground/80'
              : 'text-foreground/70',
          )}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}

export interface TabsContentProps {
  value: string;
  className?: string;
  children: ReactNode;
}

export function TabsContent({ value, className, children }: TabsContentProps) {
  const { uid, activeValue } = useTabsContext();
  const isSelected = activeValue === value;

  if (!isSelected) return null;

  return (
    <div
      id={`${uid}-panel-${value}`}
      role="tabpanel"
      aria-labelledby={`${uid}-tab-${value}`}
      tabIndex={0}
      className={cn(
        'rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring',
        className,
      )}
    >
      {children}
    </div>
  );
}
