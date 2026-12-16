'use client';
import { useTranslations, useLocale } from 'next-intl';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useFloatingPortal } from '@/hooks/use-floating-portal';
import { useOverlayLayer } from '@/hooks/use-overlay-layer';
import { cn } from '@/lib/cn';

export interface DatePickerProps {
  /** Chuỗi ngày chuẩn ISO YYYY-MM-DD hoặc null. */
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  clearable?: boolean;
  hasError?: boolean;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  className?: string;
}

type CalendarView = 'days' | 'months' | 'years';

function parseIsoDate(iso?: string | null): Date | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(year, month, day);
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month ||
    d.getDate() !== day
  ) {
    return null;
  }
  return d;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function calendarCells(year: number, month: number) {
  const firstOfMonth = new Date(year, month, 1);
  // Thứ Hai = 0 ... Chủ nhật = 6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);

  const cells: Array<{ date: Date; iso: string; inMonth: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    );
    cells.push({
      date: cellDate,
      iso: toIsoDate(cellDate),
      inMonth: cellDate.getMonth() === month,
    });
  }
  return cells;
}

export function DatePicker({
  value = null,
  onValueChange,
  placeholder: placeholderProp,
  minDate,
  maxDate,
  clearable = true,
  hasError = false,
  disabled = false,
  id: providedId,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  className,
}: DatePickerProps) {
  const t = useTranslations();
  const locale = useLocale();
  const dateFormat = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const monthFormat = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  });
  const longDateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'long' });
  const WEEKDAYS =
    locale === 'vi'
      ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const MONTH_NAMES =
    locale === 'vi'
      ? Array.from({ length: 12 }, (_, i) => `Th${i + 1}`)
      : [
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
          'Oct',
          'Nov',
          'Dec',
        ];

  const placeholder = placeholderProp ?? t('common.chooseDate');
  const generatedId = useId();
  const triggerId = providedId ?? generatedId;

  const selectedDate = useMemo(() => parseIsoDate(value), [value]);
  const todayIso = useMemo(() => toIsoDate(new Date()), []);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<CalendarView>('days');
  const [cursorYear, setCursorYear] = useState(
    () => selectedDate?.getFullYear() ?? new Date().getFullYear(),
  );
  const [cursorMonth, setCursorMonth] = useState(
    () => selectedDate?.getMonth() ?? new Date().getMonth(),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);

  const closePopup = useCallback(() => setOpen(false), []);
  const portal = useFloatingPortal({
    open,
    onClose: closePopup,
    triggerRef,
    floatingRef,
    boundaryRef: rootRef,
  });

  useOverlayLayer({
    open,
    onEscape: () => {
      setOpen(false);
      triggerRef.current?.focus();
    },
    lockScroll: false,
  });

  useEffect(() => {
    if (!open) {
      setView('days');
      return;
    }
    const base = selectedDate ?? new Date();
    setCursorYear(base.getFullYear());
    setCursorMonth(base.getMonth());
  }, [open, selectedDate]);

  const cells = useMemo(
    () => calendarCells(cursorYear, cursorMonth),
    [cursorYear, cursorMonth],
  );

  const yearBlockStart = Math.floor(cursorYear / 12) * 12;
  const yearGrid = useMemo(
    () => Array.from({ length: 12 }, (_, idx) => yearBlockStart + idx),
    [yearBlockStart],
  );

  const isOutOfRange = (iso: string): boolean => {
    if (minDate && iso < minDate) return true;
    if (maxDate && iso > maxDate) return true;
    return false;
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(cursorYear, cursorMonth + delta, 1);
    setCursorYear(next.getFullYear());
    setCursorMonth(next.getMonth());
  };

  const handleHeaderPrev = () => {
    if (view === 'days') shiftMonth(-1);
    else if (view === 'months') setCursorYear((y) => y - 1);
    else setCursorYear((y) => y - 12);
  };

  const handleHeaderNext = () => {
    if (view === 'days') shiftMonth(1);
    else if (view === 'months') setCursorYear((y) => y + 1);
    else setCursorYear((y) => y + 12);
  };

  const selectedIso = selectedDate ? toIsoDate(selectedDate) : null;

  return (
    <div ref={rootRef} className={cn('relative w-full', className)}>
      <div className="relative flex items-center">
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          className={cn(
            'flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-control border bg-surface px-4 text-left text-base tabular-nums transition-colors focus:outline-none md:h-[var(--density-control-h,2.5rem)] md:text-sm dark:bg-white/4',
            clearable && selectedDate ? 'pr-[4.5rem] md:pr-14' : 'pr-10',
            hasError
              ? 'border-[color:var(--error)] focus-visible:ring-2 focus-visible:ring-[color:var(--error-ring)]'
              : open
                ? 'border-focus ring-2 ring-focus'
                : 'border-border-strong focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          <span className={selectedDate ? 'text-foreground' : 'text-muted'}>
            {selectedDate ? dateFormat.format(selectedDate) : placeholder}
          </span>
        </button>

        {clearable && selectedDate && !disabled ? (
          <button
            type="button"
            aria-label={t('common.clearDate')}
            onClick={(e) => {
              e.stopPropagation();
              onValueChange?.(null);
              triggerRef.current?.focus();
            }}
            className="absolute right-7 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus md:right-8 md:h-7 md:w-7"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}

        <Calendar
          className="pointer-events-none absolute right-3 h-4 w-4 text-muted"
          aria-hidden="true"
        />
      </div>

      {open && portal.mounted
        ? createPortal(
            <div
              ref={floatingRef}
              role="dialog"
              aria-label={t('common.calendar')}
              data-side={portal.resolvedSide}
              style={portal.style}
              className="z-[70] w-72 max-w-[calc(100vw-2rem)] rounded-card border border-border bg-surface-overlay p-3 shadow-popover"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setView((v) =>
                      v === 'days'
                        ? 'months'
                        : v === 'months'
                          ? 'years'
                          : 'days',
                    )
                  }
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-control px-2 text-sm font-medium text-foreground transition-colors hover:bg-item-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {view === 'days'
                    ? monthFormat.format(new Date(cursorYear, cursorMonth, 1))
                    : view === 'months'
                      ? `${cursorYear}`
                      : `${yearBlockStart} – ${yearBlockStart + 11}`}
                  <ChevronDown
                    className="h-3.5 w-3.5 text-muted"
                    aria-hidden="true"
                  />
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={t('common.previousRange')}
                    onClick={handleHeaderPrev}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-item-hover hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={t('common.nextRange')}
                    onClick={handleHeaderNext}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-item-hover hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative">
                <div
                  aria-hidden={view !== 'days'}
                  className={cn(
                    view !== 'days' && 'pointer-events-none invisible',
                  )}
                >
                  <div className="mb-1 grid grid-cols-7 text-center">
                    {WEEKDAYS.map((wd) => (
                      <span
                        key={wd}
                        className="py-1 text-xs font-medium text-muted"
                      >
                        {wd}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-y-1">
                    {cells.map((cell) => {
                      const isSelected = cell.iso === selectedIso;
                      const isToday = cell.iso === todayIso;
                      const isDisabled = isOutOfRange(cell.iso);
                      const date = longDateFormat.format(cell.date);
                      const fullDateLabel = isToday
                        ? t('common.today', { date })
                        : date;
                      return (
                        <button
                          key={cell.iso}
                          type="button"
                          disabled={isDisabled}
                          aria-label={fullDateLabel}
                          aria-pressed={isSelected}
                          tabIndex={view === 'days' ? 0 : -1}
                          onClick={() => {
                            onValueChange?.(cell.iso);
                            setOpen(false);
                            triggerRef.current?.focus();
                          }}
                          className={cn(
                            'relative flex h-9 w-full cursor-pointer flex-col items-center justify-center rounded-control text-xs tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                            isSelected
                              ? 'bg-primary font-medium text-primary-foreground'
                              : isDisabled
                                ? 'cursor-not-allowed text-muted opacity-50'
                                : cell.inMonth
                                  ? 'text-foreground hover:bg-item-hover'
                                  : 'text-muted hover:bg-item-hover',
                            isToday && !isSelected && 'font-semibold',
                          )}
                        >
                          <span>{cell.date.getDate()}</span>
                          {isToday ? (
                            <span
                              aria-hidden="true"
                              className={cn(
                                'mt-0.5 h-1 w-1 rounded-full',
                                isSelected
                                  ? 'bg-primary-foreground'
                                  : 'bg-primary',
                              )}
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {view === 'months' ? (
                  <div className="absolute inset-0 grid grid-cols-3 gap-2 bg-surface-overlay py-1">
                    {MONTH_NAMES.map((label, mIdx) => {
                      const isSelectedMonth = Boolean(
                        selectedDate &&
                        selectedDate.getFullYear() === cursorYear &&
                        selectedDate.getMonth() === mIdx,
                      );
                      return (
                        <button
                          key={label}
                          type="button"
                          aria-label={monthFormat.format(
                            new Date(cursorYear, mIdx, 1),
                          )}
                          aria-pressed={isSelectedMonth}
                          onClick={() => {
                            setCursorMonth(mIdx);
                            setView('days');
                          }}
                          className={cn(
                            'flex h-10 cursor-pointer items-center justify-center rounded-control text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                            isSelectedMonth
                              ? 'bg-primary font-medium text-primary-foreground'
                              : 'text-foreground hover:bg-item-hover',
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {view === 'years' ? (
                  <div className="absolute inset-0 grid grid-cols-3 gap-2 bg-surface-overlay py-1">
                    {yearGrid.map((year) => {
                      const isSelectedYear =
                        selectedDate?.getFullYear() === year;
                      return (
                        <button
                          key={year}
                          type="button"
                          aria-label={t('common.year', { year })}
                          aria-pressed={isSelectedYear}
                          onClick={() => {
                            setCursorYear(year);
                            setView('months');
                          }}
                          className={cn(
                            'flex h-10 cursor-pointer items-center justify-center rounded-control text-sm tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                            isSelectedYear
                              ? 'bg-primary font-medium text-primary-foreground'
                              : 'text-foreground hover:bg-item-hover',
                          )}
                        >
                          {year}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
