'use client';
import { useTranslations, useFormatter } from 'next-intl';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Select, type SelectOption } from './select';

export interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  /** Dùng cho chế độ withTotal=false (total=-1) để biết còn trang sau hay không. */
  canNext?: boolean;
  /** Số dòng thực nhận của trang hiện tại, fallback suy luận canNext khi withTotal=false. */
  rowCount?: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  isLoading?: boolean;
  limitOptions?: readonly number[];
  itemLabel?: string;
  className?: string;
}

type PageSlot = number | 'ellipsis-left' | 'ellipsis-right';

/** Xây cửa sổ 7 ô cố định theo luật phân trang (1 … 11 12 13 … 129). */
function pageWindow(page: number, totalPages: number): PageSlot[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (page <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis-right', totalPages];
  }
  if (page >= totalPages - 3) {
    return [
      1,
      'ellipsis-left',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [
    1,
    'ellipsis-left',
    page - 1,
    page,
    page + 1,
    'ellipsis-right',
    totalPages,
  ];
}

const DEFAULT_LIMIT_OPTIONS = [5, 10, 20, 50] as const;

export function Pagination({
  page,
  limit,
  total,
  totalPages,
  canNext,
  rowCount,
  onPageChange,
  onLimitChange,
  isLoading = false,
  limitOptions = DEFAULT_LIMIT_OPTIONS,
  itemLabel,
  className,
}: PaginationProps) {
  const t = useTranslations();
  const format = useFormatter();

  const safeTotal = Number.isFinite(total) ? Math.trunc(total) : 0;
  if (safeTotal === 0) return null;

  const safeLimit =
    Number.isFinite(limit) && limit >= 1
      ? Math.trunc(limit)
      : DEFAULT_LIMIT_OPTIONS[1];

  const selectOptions: SelectOption[] = limitOptions.map((opt) => ({
    value: String(opt),
    label: `${opt}`,
  }));

  // Chế độ không đếm tổng (withTotal=false -> total=-1, totalPages=-1)
  if (safeTotal < 0) {
    const safePage = Number.isFinite(page) ? Math.max(1, Math.trunc(page)) : 1;
    const safeRowCount =
      rowCount !== undefined && Number.isFinite(rowCount)
        ? Math.max(0, Math.trunc(rowCount))
        : undefined;

    if (safeRowCount === 0 && safePage <= 1) return null;

    const canGoNext =
      canNext !== undefined
        ? canNext
        : safeRowCount !== undefined
          ? safeRowCount >= safeLimit
          : true;

    return (
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3',
          className,
        )}
      >
        <p className="text-sm tabular-nums text-muted">
          {t('table.page', { page: safePage })}
        </p>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          {onLimitChange ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-xs text-muted">{t('table.pageSize')}</span>
              <Select
                aria-label={t('table.sizeLabel')}
                value={String(safeLimit)}
                disabled={isLoading}
                onChange={(e) => onLimitChange(Number(e.target.value))}
                options={selectOptions}
                wrapperClassName="w-20"
                className="h-9 rounded-lg pl-2.5 pr-7 text-xs md:text-xs"
              />
            </div>
          ) : null}

          <nav
            aria-label={t('table.pagination')}
            className="flex items-center gap-1"
          >
            <button
              type="button"
              disabled={isLoading || safePage <= 1}
              onClick={() => onPageChange(safePage - 1)}
              aria-label={t('table.previous')}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent md:h-9 md:w-9"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="px-2 text-sm font-medium tabular-nums text-foreground">
              {t('table.page', { page: safePage })}
            </span>

            <button
              type="button"
              disabled={isLoading || !canGoNext}
              onClick={() => onPageChange(safePage + 1)}
              aria-label={t('table.next')}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent md:h-9 md:w-9"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
    );
  }

  const derivedPages = Math.max(1, Math.ceil(safeTotal / safeLimit));
  const safeTotalPages =
    Number.isFinite(totalPages) && totalPages >= 1
      ? Math.trunc(totalPages)
      : derivedPages;
  const safePage = Number.isFinite(page)
    ? Math.min(Math.max(1, Math.trunc(page)), safeTotalPages)
    : 1;
  const from = Math.min((safePage - 1) * safeLimit + 1, safeTotal);
  const to = Math.min(safePage * safeLimit, safeTotal);

  const slots = pageWindow(safePage, safeTotalPages);
  const minLimitOption = Math.min(...limitOptions);
  const showLimitSelect = Boolean(onLimitChange) && safeTotal > minLimitOption;

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3',
        className,
      )}
    >
      <p className="text-sm tabular-nums text-muted">
        <span className="hidden sm:inline">
          {t('table.range', { from, to })}{' '}
        </span>
        {format.number(safeTotal)}{' '}
        {itemLabel ?? t('table.unit', { count: safeTotal })}
      </p>

      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        {showLimitSelect ? (
          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-xs text-muted">{t('table.pageSize')}</span>
            <Select
              aria-label={t('table.sizeLabel')}
              value={String(safeLimit)}
              disabled={isLoading}
              onChange={(e) => onLimitChange?.(Number(e.target.value))}
              options={selectOptions}
              wrapperClassName="w-20"
              className="h-9 rounded-lg pl-2.5 pr-7 text-xs md:text-xs"
            />
          </div>
        ) : null}

        {safeTotalPages > 1 ? (
          <nav
            aria-label={t('table.pagination')}
            className="flex items-center gap-1"
          >
            <button
              type="button"
              disabled={isLoading || safePage <= 1}
              onClick={() => onPageChange(safePage - 1)}
              aria-label={t('table.previous')}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent md:h-9 md:w-9"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Màn hẹp < sm: hiển thị gọn ‹ 12 / 129 › */}
            <span className="px-2 text-sm font-medium tabular-nums text-foreground sm:hidden">
              {safePage} / {safeTotalPages}
            </span>

            {/* Màn >= sm: cửa sổ trang đầy đủ */}
            <div className="hidden items-center gap-1 sm:flex">
              {slots.map((slot) => {
                if (typeof slot !== 'number') {
                  return (
                    <span
                      key={slot}
                      aria-hidden="true"
                      className="inline-flex h-9 min-w-7 items-center justify-center text-sm text-muted"
                    >
                      …
                    </span>
                  );
                }

                const isCurrent = slot === safePage;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isLoading}
                    aria-current={isCurrent ? 'page' : undefined}
                    aria-label={t('table.page', { page: slot })}
                    onClick={() => onPageChange(slot)}
                    className={cn(
                      'inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border px-2 text-sm font-medium tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50 md:h-9 md:min-w-9',
                      isCurrent
                        ? 'border-transparent bg-secondary text-foreground'
                        : 'border-transparent text-foreground/75 hover:bg-foreground/5 hover:text-foreground',
                    )}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={isLoading || safePage >= safeTotalPages}
              onClick={() => onPageChange(safePage + 1)}
              aria-label={t('table.next')}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent md:h-9 md:w-9"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}
