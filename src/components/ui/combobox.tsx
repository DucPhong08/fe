'use client';
import { useTranslations } from 'next-intl';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useFloatingPortal } from '@/hooks/use-floating-portal';
import { useOverlayLayer } from '@/hooks/use-overlay-layer';
import { cn } from '@/lib/cn';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: readonly ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  clearable?: boolean;
  hasError?: boolean;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  className?: string;
}

export function Combobox({
  options,
  value = '',
  onValueChange,
  placeholder: placeholderProp,
  searchPlaceholder: searchPlaceholderProp,
  emptyText: emptyTextProp,
  clearable = true,
  hasError = false,
  disabled = false,
  id: providedId,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  className,
}: ComboboxProps) {
  const t = useTranslations();

  const emptyText = emptyTextProp ?? t('common.noResults');
  const searchPlaceholder = searchPlaceholderProp ?? t('common.search');
  const placeholder = placeholderProp ?? t('common.choose');
  const generatedId = useId();
  const triggerId = providedId ?? generatedId;
  const listboxId = `${triggerId}-listbox`;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIdx, setHighlightedIdx] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const closePopup = useCallback(() => setOpen(false), []);
  const portal = useFloatingPortal({
    open,
    onClose: closePopup,
    triggerRef,
    floatingRef,
    boundaryRef: rootRef,
    matchTriggerWidth: true,
  });

  useOverlayLayer({
    open,
    onEscape: () => {
      setOpen(false);
      triggerRef.current?.focus();
    },
    lockScroll: false,
  });

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.description?.toLowerCase().includes(q),
    );
  }, [options, query]);

  const findNextEnabledIdx = useCallback(
    (list: readonly ComboboxOption[], start: number, step: 1 | -1): number => {
      const len = list.length;
      if (len === 0) return 0;
      for (let offset = 0; offset < len; offset += 1) {
        const candidate = (((start + offset * step) % len) + len) % len;
        if (!list[candidate]?.disabled) return candidate;
      }
      return 0;
    },
    [],
  );

  const activeOption =
    open && portal.mounted ? filteredOptions[highlightedIdx] : undefined;
  const activeOptionId =
    activeOption && !activeOption.disabled
      ? `${listboxId}-opt-${highlightedIdx}`
      : undefined;

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }

    const selectedIdx = filteredOptions.findIndex(
      (opt) => opt.value === value && !opt.disabled,
    );
    setHighlightedIdx(
      selectedIdx >= 0
        ? selectedIdx
        : findNextEnabledIdx(filteredOptions, 0, 1),
    );

    const frame = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
    // Chỉ khởi tạo vị trí khi mở popup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open || !activeOptionId) return;
    document.getElementById(activeOptionId)?.scrollIntoView({
      block: 'nearest',
    });
  }, [open, activeOptionId]);

  const selectOption = (opt: ComboboxOption) => {
    if (opt.disabled) return;
    onValueChange?.(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const count = filteredOptions.length;
    if (count === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIdx((prev) =>
        findNextEnabledIdx(filteredOptions, prev + 1, 1),
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIdx((prev) =>
        findNextEnabledIdx(filteredOptions, prev - 1, -1),
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = filteredOptions[highlightedIdx];
      if (target && !target.disabled) {
        selectOption(target);
      }
    }
  };

  let triggerBorderClass =
    'border-border-strong focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus-ring';
  if (hasError) {
    triggerBorderClass =
      'border-[color:var(--error)] focus-visible:ring-2 focus-visible:ring-[color:var(--error-ring)]';
  } else if (open) {
    triggerBorderClass =
      'border-focus ring-2 ring-focus focus-visible:ring-focus-ring';
  }

  return (
    <div ref={rootRef} className={cn('relative w-full', className)}>
      <div className="relative flex items-center">
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          role="combobox"
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open && portal.mounted ? listboxId : undefined}
          aria-activedescendant={activeOptionId}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          aria-invalid={hasError || undefined}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          className={cn(
            'flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-control border bg-surface px-4 text-left text-base transition-colors focus:outline-none md:h-[var(--density-control-h,2.5rem)] md:text-sm dark:bg-white/4',
            clearable && selectedOption ? 'pr-[4.5rem]' : 'pr-10',
            triggerBorderClass,
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          <span
            className={cn(
              'min-w-0 truncate',
              selectedOption ? 'text-foreground' : 'text-muted',
            )}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </button>

        {clearable && selectedOption && !disabled ? (
          <button
            type="button"
            aria-label={t('common.clearSelection')}
            onClick={(e) => {
              e.stopPropagation();
              onValueChange?.('');
              triggerRef.current?.focus();
            }}
            className="absolute right-7 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}

        <ChevronDown
          className={cn(
            'pointer-events-none absolute right-3 h-4 w-4 text-muted transition-transform duration-150 motion-reduce:transition-none',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </div>

      {open && portal.mounted
        ? createPortal(
            <div
              ref={floatingRef}
              onKeyDown={handleKeyDown}
              data-side={portal.resolvedSide}
              style={portal.style}
              className="z-[70] overflow-hidden rounded-card border border-border bg-surface-overlay shadow-popover"
            >
              <div className="flex items-center gap-2 border-b border-border px-3 py-2 focus-within:ring-2 focus-within:ring-inset focus-within:ring-focus-ring">
                <Search
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  role="searchbox"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setHighlightedIdx(0);
                  }}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  aria-controls={listboxId}
                  aria-autocomplete="list"
                  aria-activedescendant={activeOptionId}
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
                />
              </div>

              <div
                id={listboxId}
                role="listbox"
                className="flex max-h-64 flex-col gap-1 overflow-y-auto p-1"
              >
                {filteredOptions.length === 0 ? (
                  <p className="px-3 py-4 text-center text-sm text-muted">
                    {emptyText}
                  </p>
                ) : (
                  filteredOptions.map((opt, idx) => {
                    const isSelected = opt.value === value;
                    const isHighlighted = idx === highlightedIdx;
                    return (
                      <button
                        key={opt.value}
                        id={`${listboxId}-opt-${idx}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={opt.disabled}
                        onMouseEnter={() => setHighlightedIdx(idx)}
                        onClick={() => selectOption(opt)}
                        className={cn(
                          'flex min-h-11 w-full cursor-pointer items-start justify-between gap-2 rounded-control px-3 py-2 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring',
                          isHighlighted && 'bg-item-hover',
                          isSelected && 'font-medium',
                          'disabled:cursor-not-allowed disabled:opacity-50',
                        )}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-pretty text-foreground">
                            {opt.label}
                          </span>
                          {opt.description ? (
                            <span className="mt-0.5 block text-xs text-muted">
                              {opt.description}
                            </span>
                          ) : null}
                        </span>
                        {isSelected ? (
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-foreground"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
