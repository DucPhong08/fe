'use client';
import { useTranslations } from 'next-intl';

import { Fragment, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Check, Columns3, Rows3, X } from 'lucide-react';
import type { DensityMode } from '@/hooks/use-theme';
import { selectionText } from '@/lib/table-state';
import type { SortOrder } from '@/types/api';
import { Button } from './button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu';
import { SearchInput } from './input';

export interface ToolbarColumnMeta {
  id: string;
  header: ReactNode;
  sortable?: boolean;
  hideable?: boolean;
}

export interface ToolbarFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

export interface DataTableToolbarProps {
  selectable: boolean;
  selectedCount: number;
  selectedOnPageCount?: number;
  onSelectionChange?: (keys: string[]) => void;
  bulkActions?: ReactNode;

  onSearchChange?: (value: string) => void;
  searchValue?: string;
  searchPlaceholder: string;
  filterSlot?: ReactNode;
  toolbarActions?: ReactNode;

  showMobileSort: boolean;
  sortableColumns: readonly ToolbarColumnMeta[];
  sortField?: string;
  sortOrder: SortOrder;
  onSortChange?: (field: string) => void;
  onSortSelect?: (field: string, order: SortOrder) => void;

  enableColumnVisibility: boolean;
  hideableColumns: readonly ToolbarColumnMeta[];
  visibleColumnCount: number;
  columnVisibility: Record<string, boolean>;
  onToggleColumnVisible: (colId: string, nextVisible: boolean) => void;

  enableDensityToggle: boolean;
  density?: DensityMode;
  onDensityChange: (next: DensityMode) => void;

  filterChips?: readonly ToolbarFilterChip[];
  hasActiveFilter: boolean;
  onClearFilters?: () => void;
}

export function DataTableToolbar({
  selectable,
  selectedCount,
  selectedOnPageCount,
  onSelectionChange,
  bulkActions,
  onSearchChange,
  searchValue,
  searchPlaceholder,
  filterSlot,
  toolbarActions,
  showMobileSort,
  sortableColumns,
  sortField,
  sortOrder,
  onSortChange,
  onSortSelect,
  enableColumnVisibility,
  hideableColumns,
  visibleColumnCount,
  columnVisibility,
  onToggleColumnVisible,
  enableDensityToggle,
  density,
  onDensityChange,
  filterChips,
  hasActiveFilter,
  onClearFilters,
}: DataTableToolbarProps) {
  const t = useTranslations();
  const tableText = useTranslations('table');

  const DENSITY_OPTIONS: readonly { value: DensityMode; label: string }[] = [
    { value: 'compact', label: t('settings.compact') },
    { value: 'comfortable', label: t('settings.comfortable') },
    { value: 'spacious', label: t('settings.spacious') },
  ];

  const showBulkBar = selectable && selectedCount > 0;
  const hasToolbarControls = Boolean(
    onSearchChange ||
    filterSlot ||
    toolbarActions ||
    enableColumnVisibility ||
    enableDensityToggle ||
    showMobileSort,
  );
  const showChipsRow =
    Boolean(filterChips && filterChips.length > 0) ||
    (hasActiveFilter && Boolean(onClearFilters));

  if (!hasToolbarControls && !showBulkBar && !showChipsRow) return null;

  const activeSortColumn = sortableColumns.find((col) => col.id === sortField);
  const activeSortLabel =
    typeof activeSortColumn?.header === 'string'
      ? activeSortColumn.header
      : (activeSortColumn?.id ?? t('table.default'));
  const SortIcon = sortOrder === 'asc' ? ArrowUp : ArrowDown;

  return (
    <>
      {hasToolbarControls || showBulkBar ? (
        showBulkBar ? (
          <div
            role="region"
            aria-label={t('table.bulk')}
            className="flex min-h-11 flex-wrap items-center justify-between gap-3 rounded-card border border-border-strong bg-surface px-4 py-2"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium tabular-nums text-foreground">
                {selectionText(selectedCount, selectedOnPageCount, tableText)}
              </span>
              {onSelectionChange ? (
                <button
                  type="button"
                  onClick={() => onSelectionChange([])}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-lg px-2.5 text-xs font-medium text-muted underline-offset-4 hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring sm:px-2"
                >
                  {t('table.clear')}
                </button>
              ) : null}
            </div>
            {bulkActions ? (
              <div className="flex flex-wrap items-center gap-2">
                {bulkActions}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="flex min-h-11 flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
              {onSearchChange ? (
                <div className="w-full min-w-0 sm:max-w-sm">
                  <SearchInput
                    aria-label={searchPlaceholder}
                    placeholder={searchPlaceholder}
                    value={searchValue ?? ''}
                    onValueChange={onSearchChange}
                  />
                </div>
              ) : null}
              {filterSlot ? (
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {filterSlot}
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
              {showMobileSort ? (
                <div className="sm:hidden">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        icon={SortIcon}
                        className="px-3"
                        aria-label={t(
                          sortOrder === 'asc'
                            ? 'table.sortAsc'
                            : 'table.sortDesc',
                          { column: activeSortLabel },
                        )}
                      >
                        {activeSortLabel}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuLabel>
                        {t('table.chooseSort')}
                      </DropdownMenuLabel>
                      {sortableColumns.map((col) => {
                        const label =
                          typeof col.header === 'string' ? col.header : col.id;
                        const isAsc =
                          sortField === col.id && sortOrder === 'asc';
                        const isDesc =
                          sortField === col.id && sortOrder === 'desc';
                        return (
                          <Fragment key={col.id}>
                            <DropdownMenuItem
                              onSelect={() =>
                                onSortSelect
                                  ? onSortSelect(col.id, 'asc')
                                  : onSortChange?.(col.id)
                              }
                            >
                              <span className="flex items-center justify-between gap-2">
                                <span>
                                  {t('table.ascending', { column: label })}
                                </span>
                                {isAsc ? (
                                  <Check
                                    className="h-4 w-4 text-primary"
                                    aria-hidden="true"
                                  />
                                ) : null}
                              </span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() =>
                                onSortSelect
                                  ? onSortSelect(col.id, 'desc')
                                  : onSortChange?.(col.id)
                              }
                            >
                              <span className="flex items-center justify-between gap-2">
                                <span>
                                  {t('table.descending', { column: label })}
                                </span>
                                {isDesc ? (
                                  <Check
                                    className="h-4 w-4 text-primary"
                                    aria-hidden="true"
                                  />
                                ) : null}
                              </span>
                            </DropdownMenuItem>
                          </Fragment>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ) : null}

              <div
                className={showMobileSort ? 'hidden gap-2 sm:flex' : 'contents'}
              >
                {enableColumnVisibility && hideableColumns.length > 0 ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        icon={Columns3}
                        aria-label={t('table.columnSettings')}
                      >
                        {t('table.columns')}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-60">
                      <DropdownMenuLabel>
                        {t('table.visible')}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {hideableColumns.map((col) => {
                        const isVisible = columnVisibility[col.id] !== false;
                        const isLastVisible =
                          isVisible && visibleColumnCount <= 1;
                        return (
                          <DropdownMenuItem
                            key={col.id}
                            closeOnSelect={false}
                            disabled={isLastVisible}
                            onSelect={() =>
                              onToggleColumnVisible(col.id, !isVisible)
                            }
                          >
                            <span className="flex items-center justify-between gap-3">
                              <span className="truncate">
                                {typeof col.header === 'string'
                                  ? col.header
                                  : col.id}
                              </span>
                              {isVisible ? (
                                <Check
                                  className="h-4 w-4 shrink-0 text-primary"
                                  aria-hidden="true"
                                />
                              ) : null}
                            </span>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}

                {enableDensityToggle ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        icon={Rows3}
                        aria-label={t('table.changeDensity')}
                      >
                        {t('table.density')}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>
                        {t('settings.density')}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {DENSITY_OPTIONS.map((opt) => {
                        const active = density === opt.value;
                        return (
                          <DropdownMenuItem
                            key={opt.value}
                            onSelect={() => onDensityChange(opt.value)}
                          >
                            <span className="flex items-center justify-between gap-3">
                              <span>{opt.label}</span>
                              {active ? (
                                <Check
                                  className="h-4 w-4 shrink-0 text-primary"
                                  aria-hidden="true"
                                />
                              ) : null}
                            </span>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}
              </div>
              {toolbarActions}
            </div>
          </div>
        )
      ) : null}

      {showChipsRow ? (
        <div className="scrollbar-clean flex items-center gap-3 overflow-x-auto pb-1">
          {filterChips?.map((chip) => (
            <span
              key={chip.id}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-surface py-0.5 pl-2.5 pr-1 text-xs font-medium text-foreground"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={t('table.removeFilter', { label: chip.label })}
                className="relative inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-muted transition-colors before:absolute before:-inset-2 hover:bg-foreground/10 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
          {onClearFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg px-2.5 py-1 text-xs font-medium text-muted underline-offset-4 hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring sm:px-2"
            >
              {t('table.clearFilters')}
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
