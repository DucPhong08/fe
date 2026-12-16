'use client';
import { useTranslations } from 'next-intl';

import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight } from 'lucide-react';
import type { DensityMode } from '@/hooks/use-theme';
import { cn } from '@/lib/cn';
import { getPageSelectionState, togglePageSelection } from '@/lib/table-state';
import type { SortOrder } from '@/types/api';
import { Checkbox } from './checkbox';
import { DataTableToolbar } from './data-table-toolbar';
import { EmptyState, ErrorState } from './empty-state';
import { Pagination, type PaginationProps } from './pagination';
import { TableSkeleton } from './skeleton';

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  accessorKey?: keyof T;
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  hideable?: boolean;
  defaultHidden?: boolean;
  sticky?: boolean;
  widthClassName?: string;
  headerClassName?: string;
  cellClassName?: string;
  hideBelow?: 'sm' | 'md' | 'lg';
}

export interface DataTableFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T) => string;
  caption?: string;
  isLoading?: boolean;
  isFetching?: boolean;
  skeletonRowCount?: number;
  error?: string | null;
  onRetry?: () => void;

  sortField?: string;
  sortOrder?: SortOrder;
  onSortChange?: (field: string) => void;
  onSortSelect?: (field: string, order: SortOrder) => void;

  searchValue?: string;
  appliedSearch?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filterSlot?: ReactNode;
  filterChips?: readonly DataTableFilterChip[];
  hasActiveFilter?: boolean;
  onClearFilters?: () => void;
  toolbarActions?: ReactNode;

  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: ReactNode;

  selectable?: boolean;
  selectedKeys?: readonly string[];
  onSelectionChange?: (keys: string[]) => void;
  bulkActions?: ReactNode;

  enableColumnVisibility?: boolean;
  columnVisibility?: Record<string, boolean>;
  onColumnVisibilityChange?: (columnId: string, visible: boolean) => void;

  enableDensityToggle?: boolean;
  density?: DensityMode;
  onDensityChange?: (density: DensityMode) => void;

  renderExpandedRow?: (row: T) => ReactNode;
  expandedKeys?: readonly string[];
  onToggleExpand?: (key: string) => void;

  rowActions?: (row: T) => ReactNode;
  rowActionsHeader?: string;

  stickyHeader?: boolean;
  stickyFirstColumn?: boolean;
  renderMobileRow?: (row: T) => ReactNode;
  pagination?: PaginationProps;
  tableClassName?: string;
  className?: string;
}

const HIDE_BELOW_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'hidden sm:table-cell',
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
};

interface CellPad {
  thBtn: string;
  thPlain: string;
  td: string;
}

const CELL_PAD: Record<DensityMode, CellPad> = {
  compact: { thBtn: 'px-3', thPlain: 'px-3 py-2', td: 'px-3 py-2' },
  comfortable: { thBtn: 'px-4', thPlain: 'px-4 py-3', td: 'px-4 py-3' },
  spacious: { thBtn: 'px-5', thPlain: 'px-5 py-3.5', td: 'px-5 py-4' },
};

const DEFAULT_CELL_PAD: CellPad = {
  thBtn: 'px-[var(--density-cell-x,1rem)]',
  thPlain: 'px-[var(--density-cell-x,1rem)] py-[var(--density-cell-y,0.75rem)]',
  td: 'px-[var(--density-cell-x,1rem)] py-[var(--density-cell-y,0.75rem)]',
};

function cellPad(density?: DensityMode): CellPad {
  return (density && CELL_PAD[density]) ?? DEFAULT_CELL_PAD;
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  isLoading = false,
  isFetching = false,
  skeletonRowCount = 5,
  error = null,
  onRetry,
  sortField,
  sortOrder = 'asc',
  onSortChange,
  onSortSelect,
  searchValue,
  appliedSearch,
  onSearchChange,
  searchPlaceholder: searchPlaceholderProp,
  filterSlot,
  filterChips,
  hasActiveFilter = false,
  onClearFilters,
  toolbarActions,
  emptyTitle,
  emptyMessage,
  emptyAction,
  selectable = false,
  selectedKeys = [],
  onSelectionChange,
  bulkActions,
  enableColumnVisibility = false,
  columnVisibility: controlledColVis,
  onColumnVisibilityChange,
  enableDensityToggle = false,
  density: controlledDensity,
  onDensityChange,
  renderExpandedRow,
  expandedKeys: controlledExpandedKeys,
  onToggleExpand,
  rowActions,
  rowActionsHeader: rowActionsHeaderProp,
  stickyHeader = false,
  stickyFirstColumn = false,
  renderMobileRow,
  pagination,
  tableClassName,
  className,
}: DataTableProps<T>) {
  const t = useTranslations();

  const rowActionsHeader = rowActionsHeaderProp ?? t('table.actions');
  const searchPlaceholder = searchPlaceholderProp ?? t('common.search');
  const [internalColVis, setInternalColVis] = useState<Record<string, boolean>>(
    () => {
      const init: Record<string, boolean> = {};
      for (const col of columns) {
        if (col.defaultHidden) init[col.id] = false;
      }
      return init;
    },
  );
  const [internalDensity, setInternalDensity] = useState<
    DensityMode | undefined
  >(undefined);
  const [internalExpandedKeys, setInternalExpandedKeys] = useState<string[]>(
    [],
  );
  const [isScrolledX, setIsScrolledX] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setIsScrolledX(el.scrollLeft > 0);
  }, [rows.length, columns.length]);

  const effectiveColVis = controlledColVis ?? internalColVis;
  const effectiveDensity = controlledDensity ?? internalDensity;
  const effectiveExpandedKeys = controlledExpandedKeys ?? internalExpandedKeys;

  const setColVisible = (colId: string, nextVisible: boolean) => {
    if (onColumnVisibilityChange) {
      onColumnVisibilityChange(colId, nextVisible);
      return;
    }
    setInternalColVis((prev) => ({ ...prev, [colId]: nextVisible }));
  };

  const setDensity = (next: DensityMode) => {
    if (onDensityChange) {
      onDensityChange(next);
      return;
    }
    setInternalDensity(next);
  };

  const toggleExpand = (key: string) => {
    if (onToggleExpand) {
      onToggleExpand(key);
      return;
    }
    setInternalExpandedKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const visibleColumns = useMemo(
    () => columns.filter((col) => effectiveColVis[col.id] !== false),
    [columns, effectiveColVis],
  );

  const hideableColumns = useMemo(
    () => columns.filter((col) => col.hideable !== false),
    [columns],
  );

  const sortableColumns = useMemo(
    () => visibleColumns.filter((col) => col.sortable),
    [visibleColumns],
  );

  const pageRowKeys = useMemo(() => rows.map(getRowKey), [rows, getRowKey]);
  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);
  const expandedSet = useMemo(
    () => new Set(effectiveExpandedKeys),
    [effectiveExpandedKeys],
  );

  const { selectedOnPageCount, allOnPageSelected, someOnPageSelected } =
    useMemo(
      () => getPageSelectionState(selectedKeys, pageRowKeys),
      [selectedKeys, pageRowKeys],
    );

  const togglePageRows = (checked: boolean) => {
    if (!onSelectionChange) return;
    onSelectionChange(togglePageSelection(selectedKeys, pageRowKeys, checked));
  };

  const handleToggleRow = (key: string, checked: boolean) => {
    if (!onSelectionChange) return;
    if (checked) {
      if (!selectedSet.has(key)) onSelectionChange([...selectedKeys, key]);
    } else {
      onSelectionChange(selectedKeys.filter((k) => k !== key));
    }
  };

  const padding = cellPad(effectiveDensity);
  const lastStickyColIdx = visibleColumns.reduce(
    (acc, col, idx) =>
      Boolean(col.sticky) || (stickyFirstColumn && idx === 0) ? idx : acc,
    -1,
  );
  const hasLeftSticky = lastStickyColIdx >= 0;
  const selectableStickyLeft = renderExpandedRow ? 'left-10' : 'left-0';
  const firstDataStickyLeft =
    renderExpandedRow && selectable
      ? 'left-[5.25rem]'
      : renderExpandedRow
        ? 'left-10'
        : selectable
          ? 'left-11'
          : 'left-0';
  const showEmptyOrError = !isLoading && (Boolean(error) || rows.length === 0);
  const showMobileSort = Boolean(
    renderMobileRow &&
    sortableColumns.length > 0 &&
    (onSortChange || onSortSelect),
  );

  const totalColSpan =
    visibleColumns.length +
    (selectable ? 1 : 0) +
    (renderExpandedRow ? 1 : 0) +
    (rowActions ? 1 : 0);

  const hasCustomMinWidth = Boolean(
    tableClassName && /(?:^|\s)min-w-/.test(tableClassName),
  );

  return (
    <div className={cn('min-w-0 space-y-3', className)}>
      <DataTableToolbar
        selectable={selectable}
        selectedCount={selectedKeys.length}
        selectedOnPageCount={selectedOnPageCount}
        onSelectionChange={onSelectionChange}
        bulkActions={bulkActions}
        onSearchChange={onSearchChange}
        searchValue={searchValue}
        searchPlaceholder={searchPlaceholder}
        filterSlot={filterSlot}
        toolbarActions={toolbarActions}
        showMobileSort={showMobileSort}
        sortableColumns={sortableColumns}
        sortField={sortField}
        sortOrder={sortOrder}
        onSortChange={onSortChange}
        onSortSelect={onSortSelect}
        enableColumnVisibility={enableColumnVisibility}
        hideableColumns={hideableColumns}
        visibleColumnCount={visibleColumns.length}
        columnVisibility={effectiveColVis}
        onToggleColumnVisible={setColVisible}
        enableDensityToggle={enableDensityToggle}
        density={effectiveDensity}
        onDensityChange={setDensity}
        filterChips={filterChips}
        hasActiveFilter={hasActiveFilter}
        onClearFilters={onClearFilters}
      />

      {isLoading ? (
        <TableSkeleton
          columns={Math.max(1, totalColSpan)}
          rows={skeletonRowCount}
        />
      ) : (
        <div
          aria-busy={isFetching || undefined}
          className="relative w-full max-w-full overflow-hidden rounded-card border border-border bg-surface"
        >
          {isFetching ? (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-30 h-0.5 overflow-hidden"
              >
                <div className="h-full w-1/3 animate-progress-slide bg-primary motion-reduce:animate-pulse" />
              </div>
              <span className="sr-only" role="status">
                {t('table.update')}
              </span>
            </>
          ) : null}

          {renderMobileRow && !showEmptyOrError ? (
            <div className="divide-y divide-border sm:hidden">
              {rows.map((row) => {
                const key = getRowKey(row);
                const isSelected = selectedSet.has(key);
                const isExpanded = expandedSet.has(key);
                return (
                  <div
                    key={key}
                    className={cn(
                      'p-4 transition-colors',
                      isSelected && 'bg-[color:var(--surface-selected)]',
                    )}
                  >
                    <div className="flex items-start gap-2">
                      {selectable ? (
                        <div className="pt-0.5">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              handleToggleRow(key, checked)
                            }
                            aria-label={t('table.select', { key })}
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        {renderMobileRow(row)}
                      </div>
                      <div className="flex shrink-0 flex-col items-center gap-1">
                        {renderExpandedRow ? (
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-label={
                              isExpanded
                                ? t('table.collapse')
                                : t('table.expandDetail')
                            }
                            onClick={() => toggleExpand(key)}
                            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:h-8 sm:w-8"
                          >
                            <ChevronRight
                              className={cn(
                                'h-4 w-4 transition-transform duration-150 motion-reduce:transition-none',
                                isExpanded && 'rotate-90',
                              )}
                              aria-hidden="true"
                            />
                          </button>
                        ) : null}
                        {rowActions ? rowActions(row) : null}
                      </div>
                    </div>
                    {renderExpandedRow && isExpanded ? (
                      <div className="mt-3 rounded-xl border border-border bg-background p-3">
                        {renderExpandedRow(row)}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : null}

          <div
            ref={scrollContainerRef}
            onScroll={(e) => setIsScrolledX(e.currentTarget.scrollLeft > 0)}
            className={cn(
              'w-full overflow-x-auto',
              stickyHeader && 'max-h-[34rem] overflow-y-auto',
              renderMobileRow && 'hidden sm:block',
            )}
          >
            <table
              className={cn(
                'w-full border-collapse text-left text-sm',
                !hasCustomMinWidth && 'min-w-[720px]',
                tableClassName,
              )}
            >
              {caption ? (
                <caption className="sr-only">{caption}</caption>
              ) : null}
              <thead
                className={cn(stickyHeader && 'sticky top-0 z-20 bg-surface')}
              >
                <tr className="border-b border-border bg-surface">
                  {renderExpandedRow ? (
                    <th
                      scope="col"
                      className={cn(
                        'w-10 min-w-[2.5rem] max-w-[2.5rem] px-2 py-3',
                        hasLeftSticky &&
                          cn(
                            'sticky left-0 bg-surface',
                            stickyHeader ? 'z-30' : 'z-10',
                          ),
                      )}
                    >
                      <span className="sr-only">{t('table.expand')}</span>
                    </th>
                  ) : null}

                  {selectable ? (
                    <th
                      scope="col"
                      className={cn(
                        'w-11 min-w-[2.75rem] max-w-[2.75rem] px-3 py-3',
                        hasLeftSticky &&
                          cn(
                            'sticky bg-surface',
                            selectableStickyLeft,
                            stickyHeader ? 'z-30' : 'z-10',
                          ),
                      )}
                    >
                      {rows.length > 0 && !error ? (
                        <Checkbox
                          checked={allOnPageSelected}
                          indeterminate={someOnPageSelected}
                          onCheckedChange={togglePageRows}
                          aria-label={t('table.selectPage')}
                        />
                      ) : (
                        <span
                          className="inline-block h-5 w-5"
                          aria-hidden="true"
                        />
                      )}
                    </th>
                  ) : null}

                  {visibleColumns.map((col, idx) => {
                    const isSorted = sortField === col.id;
                    const ariaSort =
                      col.sortable && isSorted
                        ? sortOrder === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined;
                    const isStickyCol =
                      Boolean(col.sticky) || (stickyFirstColumn && idx === 0);
                    const isLastSticky = idx === lastStickyColIdx;

                    return (
                      <th
                        key={col.id}
                        scope="col"
                        aria-sort={ariaSort}
                        className={cn(
                          'whitespace-nowrap text-xs font-medium text-muted',
                          col.sortable && onSortChange
                            ? 'p-0'
                            : padding.thPlain,
                          col.align === 'right' && 'text-right',
                          col.align === 'center' && 'text-center',
                          col.hideBelow && HIDE_BELOW_CLASSES[col.hideBelow],
                          col.widthClassName,
                          isStickyCol &&
                            cn(
                              'sticky bg-surface',
                              idx === 0 ? firstDataStickyLeft : 'left-0',
                              stickyHeader ? 'z-30' : 'z-10',
                              isLastSticky &&
                                isScrolledX &&
                                'shadow-[2px_0_8px_-4px_rgba(0,0,0,0.14)] after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-border-strong',
                            ),
                          col.headerClassName,
                        )}
                      >
                        {col.sortable && onSortChange ? (
                          <button
                            type="button"
                            onClick={() => onSortChange(col.id)}
                            className={cn(
                              'inline-flex h-11 w-full cursor-pointer items-center gap-1 whitespace-nowrap font-medium transition-colors hover:bg-transparent hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus',
                              padding.thBtn,
                              col.align === 'right'
                                ? 'flex-row-reverse justify-start'
                                : col.align === 'center'
                                  ? 'justify-center'
                                  : 'justify-start',
                              isSorted ? 'text-foreground' : 'text-muted',
                            )}
                          >
                            <span>{col.header}</span>
                            {isSorted ? (
                              sortOrder === 'asc' ? (
                                <ArrowUp
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                              ) : (
                                <ArrowDown
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                              )
                            ) : (
                              <ArrowUpDown
                                className="h-3.5 w-3.5 shrink-0 opacity-60"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        ) : (
                          col.header
                        )}
                      </th>
                    );
                  })}

                  {rowActions ? (
                    <th
                      scope="col"
                      className="sticky right-0 z-10 w-12 whitespace-nowrap bg-surface px-3 py-3 text-right text-xs font-medium text-muted"
                    >
                      <span className="sr-only">{rowActionsHeader}</span>
                    </th>
                  ) : null}
                </tr>
              </thead>

              {!showEmptyOrError ? (
                <tbody className="divide-y divide-border">
                  {rows.map((row) => {
                    const key = getRowKey(row);
                    const isSelected = selectedSet.has(key);
                    const isExpanded = expandedSet.has(key);

                    return (
                      <Fragment key={key}>
                        <tr
                          className={cn(
                            'group transition-colors',
                            isSelected
                              ? 'bg-[color:var(--surface-selected)]'
                              : 'hover:bg-surface-hover',
                          )}
                        >
                          {renderExpandedRow ? (
                            <td
                              className={cn(
                                'w-10 min-w-[2.5rem] max-w-[2.5rem] px-2 py-2 align-middle',
                                hasLeftSticky &&
                                  cn(
                                    'sticky left-0 z-10 transition-colors',
                                    isSelected
                                      ? 'bg-[color:var(--surface-selected)]'
                                      : 'bg-surface group-hover:bg-surface-hover',
                                  ),
                              )}
                            >
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                aria-label={
                                  isExpanded
                                    ? t('table.collapseRow', { key })
                                    : t('table.expandRow', { key })
                                }
                                onClick={() => toggleExpand(key)}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                              >
                                <ChevronRight
                                  className={cn(
                                    'h-4 w-4 transition-transform duration-150 motion-reduce:transition-none',
                                    isExpanded && 'rotate-90',
                                  )}
                                  aria-hidden="true"
                                />
                              </button>
                            </td>
                          ) : null}

                          {selectable ? (
                            <td
                              className={cn(
                                'w-11 min-w-[2.75rem] max-w-[2.75rem] px-3 py-2 align-middle',
                                hasLeftSticky &&
                                  cn(
                                    'sticky z-10 transition-colors',
                                    selectableStickyLeft,
                                    isSelected
                                      ? 'bg-[color:var(--surface-selected)]'
                                      : 'bg-surface group-hover:bg-surface-hover',
                                  ),
                              )}
                            >
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={(checked) =>
                                  handleToggleRow(key, checked)
                                }
                                aria-label={t('table.select', { key })}
                              />
                            </td>
                          ) : null}

                          {visibleColumns.map((col, idx) => {
                            const isStickyCol =
                              Boolean(col.sticky) ||
                              (stickyFirstColumn && idx === 0);
                            const isLastSticky = idx === lastStickyColIdx;
                            const value = col.cell
                              ? col.cell(row)
                              : col.accessorKey
                                ? (row[col.accessorKey] as ReactNode)
                                : null;

                            return (
                              <td
                                key={col.id}
                                className={cn(
                                  'align-middle text-foreground',
                                  padding.td,
                                  col.align === 'right' &&
                                    'text-right tabular-nums',
                                  col.align === 'center' && 'text-center',
                                  col.hideBelow &&
                                    HIDE_BELOW_CLASSES[col.hideBelow],
                                  col.widthClassName,
                                  isStickyCol &&
                                    cn(
                                      'sticky z-10 transition-colors',
                                      idx === 0
                                        ? firstDataStickyLeft
                                        : 'left-0',
                                      isSelected
                                        ? 'bg-[color:var(--surface-selected)]'
                                        : 'bg-surface group-hover:bg-surface-hover',
                                      isLastSticky &&
                                        isScrolledX &&
                                        'shadow-[2px_0_8px_-4px_rgba(0,0,0,0.14)] after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-border-strong',
                                    ),
                                  col.cellClassName,
                                )}
                              >
                                {value ?? <span className="text-muted">—</span>}
                              </td>
                            );
                          })}

                          {rowActions ? (
                            <td
                              className={cn(
                                'sticky right-0 z-10 w-12 whitespace-nowrap px-3 py-2 text-right align-middle',
                                isSelected
                                  ? 'bg-[color:var(--surface-selected)]'
                                  : 'bg-surface group-hover:bg-surface-hover',
                              )}
                            >
                              {rowActions(row)}
                            </td>
                          ) : null}
                        </tr>

                        {renderExpandedRow && isExpanded ? (
                          <tr className="bg-background/60">
                            <td
                              colSpan={totalColSpan}
                              className="px-4 py-3.5 text-sm text-foreground"
                            >
                              {renderExpandedRow(row)}
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              ) : null}
            </table>
          </div>

          {showEmptyOrError ? (
            <div className="px-4">
              {error ? (
                <ErrorState
                  title={t('table.listError')}
                  reason={error}
                  onRetry={onRetry}
                />
              ) : (
                <EmptyState
                  title={emptyTitle}
                  message={emptyMessage}
                  action={emptyAction}
                  query={appliedSearch ?? searchValue}
                  hasActiveFilter={hasActiveFilter}
                  onClear={onClearFilters}
                />
              )}
            </div>
          ) : null}

          {pagination && !error ? (
            <Pagination
              {...pagination}
              rowCount={pagination.rowCount ?? rows.length}
              isLoading={isLoading || isFetching}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
