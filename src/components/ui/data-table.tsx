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

export interface DataTableSortingProps {
  field?: string;
  order?: SortOrder;
  onChange?: (field: string) => void;
  onSelect?: (field: string, order: SortOrder) => void;
}

export interface DataTableSearchProps {
  value?: string;
  applied?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}

export interface DataTableSelectionProps {
  enabled?: boolean;
  keys?: readonly string[];
  onChange?: (keys: string[]) => void;
  bulkActions?: ReactNode;
}

export interface DataTableExpansionProps<T> {
  keys?: readonly string[];
  onToggle?: (key: string) => void;
  render: (row: T) => ReactNode;
}

export interface DataTableDensityProps {
  toggle?: boolean;
  value?: DensityMode;
  onChange?: (density: DensityMode) => void;
}

export interface DataTableEmptyProps {
  title?: string;
  message?: string;
  action?: ReactNode;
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

  sorting?: DataTableSortingProps;
  search?: DataTableSearchProps;
  selection?: DataTableSelectionProps;
  expansion?: DataTableExpansionProps<T>;
  density?: DataTableDensityProps;
  empty?: DataTableEmptyProps;

  filterSlot?: ReactNode;
  filterChips?: readonly DataTableFilterChip[];
  hasActiveFilter?: boolean;
  onClearFilters?: () => void;
  toolbarActions?: ReactNode;

  enableColumnVisibility?: boolean;
  columnVisibility?: Record<string, boolean>;
  onColumnVisibilityChange?: (columnId: string, visible: boolean) => void;

  rowActions?: (row: T) => ReactNode;
  rowActionsHeader?: string;

  stickyHeader?: boolean;
  stickyFirstColumn?: boolean;
  renderMobileRow?: (row: T) => ReactNode;
  pagination?: PaginationProps;
  tableClassName?: string;
  className?: string;
}

const EMPTY_KEYS: readonly string[] = [];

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

const STICKY_EDGE_SHADOW =
  'shadow-[2px_0_8px_-4px_rgba(0,0,0,0.14)] after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-border-strong';

interface StickyLayout {
  lastStickyColIdx: number;
  hasLeftSticky: boolean;
  selectableStickyLeft: string;
  firstDataStickyLeft: string;
}

function getStickyLayout<T>(
  visibleColumns: readonly DataTableColumn<T>[],
  opts: {
    stickyFirstColumn: boolean;
    selectable: boolean;
    expandable: boolean;
  },
): StickyLayout {
  const lastStickyColIdx = visibleColumns.reduce(
    (acc, col, idx) =>
      Boolean(col.sticky) || (opts.stickyFirstColumn && idx === 0) ? idx : acc,
    -1,
  );
  const selectableStickyLeft = opts.expandable ? 'left-12' : 'left-0';
  let firstDataStickyLeft = 'left-0';
  if (opts.expandable && opts.selectable) {
    firstDataStickyLeft = 'left-[5.75rem]';
  } else if (opts.expandable) {
    firstDataStickyLeft = 'left-12';
  } else if (opts.selectable) {
    firstDataStickyLeft = 'left-11';
  }
  return {
    lastStickyColIdx,
    hasLeftSticky: lastStickyColIdx >= 0,
    selectableStickyLeft,
    firstDataStickyLeft,
  };
}

interface TableHeadProps<T> {
  visibleColumns: readonly DataTableColumn<T>[];
  expandable: boolean;
  selectable: boolean;
  hasRowActions: boolean;
  rowActionsHeader: string;
  hasSelectAll: boolean;
  allOnPageSelected: boolean;
  someOnPageSelected: boolean;
  onTogglePageRows: (checked: boolean) => void;
  sorting?: DataTableSortingProps;
  stickyHeader: boolean;
  stickyFirstColumn: boolean;
  sticky: StickyLayout;
  isScrolledX: boolean;
  padding: CellPad;
}

function TableHead<T>({
  visibleColumns,
  expandable,
  selectable,
  hasRowActions,
  rowActionsHeader,
  hasSelectAll,
  allOnPageSelected,
  someOnPageSelected,
  onTogglePageRows,
  sorting,
  stickyHeader,
  stickyFirstColumn,
  sticky,
  isScrolledX,
  padding,
}: TableHeadProps<T>) {
  const t = useTranslations();
  const sortField = sorting?.field;
  const sortOrder = sorting?.order ?? 'asc';
  const onSortChange = sorting?.onChange;

  return (
    <thead className={cn(stickyHeader && 'sticky top-0 z-20 bg-surface')}>
      <tr className="border-b border-border bg-surface">
        {expandable ? (
          <th
            scope="col"
            className={cn(
              'w-12 min-w-[3rem] max-w-[3rem] px-0.5 py-2',
              sticky.hasLeftSticky &&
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
              'w-11 min-w-[2.75rem] max-w-[2.75rem] px-0 py-1.5 text-center',
              sticky.hasLeftSticky &&
                cn(
                  'sticky bg-surface',
                  sticky.selectableStickyLeft,
                  stickyHeader ? 'z-30' : 'z-10',
                ),
            )}
          >
            {hasSelectAll ? (
              <Checkbox
                checked={allOnPageSelected}
                indeterminate={someOnPageSelected}
                onCheckedChange={onTogglePageRows}
                aria-label={t('table.selectPage')}
              />
            ) : (
              <span className="inline-block h-5 w-5" aria-hidden="true" />
            )}
          </th>
        ) : null}

        {visibleColumns.map((col, idx) => {
          const isSorted = sortField === col.id;
          let ariaSort: 'ascending' | 'descending' | undefined;
          if (col.sortable && isSorted) {
            ariaSort = sortOrder === 'asc' ? 'ascending' : 'descending';
          }
          let SortIndicator = ArrowUpDown;
          if (isSorted) {
            SortIndicator = sortOrder === 'asc' ? ArrowUp : ArrowDown;
          }
          const isStickyCol =
            Boolean(col.sticky) || (stickyFirstColumn && idx === 0);
          const isLastSticky = idx === sticky.lastStickyColIdx;

          return (
            <th
              key={col.id}
              scope="col"
              aria-sort={ariaSort}
              className={cn(
                'whitespace-nowrap text-xs font-medium text-muted',
                col.sortable && onSortChange ? 'p-0' : padding.thPlain,
                col.align === 'right' && 'text-right',
                col.align === 'center' && 'text-center',
                col.hideBelow && HIDE_BELOW_CLASSES[col.hideBelow],
                col.widthClassName,
                isStickyCol &&
                  cn(
                    'sticky bg-surface',
                    idx === 0 ? sticky.firstDataStickyLeft : 'left-0',
                    stickyHeader ? 'z-30' : 'z-10',
                    isLastSticky && isScrolledX && STICKY_EDGE_SHADOW,
                  ),
                col.headerClassName,
              )}
            >
              {col.sortable && onSortChange ? (
                <button
                  type="button"
                  onClick={() => onSortChange(col.id)}
                  className={cn(
                    'inline-flex h-11 w-full cursor-pointer items-center gap-1 whitespace-nowrap font-medium transition-colors hover:bg-transparent hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring',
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
                  <SortIndicator
                    className={cn(
                      'h-3.5 w-3.5 shrink-0',
                      !isSorted && 'opacity-60',
                    )}
                    aria-hidden="true"
                  />
                </button>
              ) : (
                col.header
              )}
            </th>
          );
        })}

        {hasRowActions ? (
          <th
            scope="col"
            className="sticky right-0 z-10 w-12 whitespace-nowrap bg-surface px-3 py-3 text-right text-xs font-medium text-muted"
          >
            <span className="sr-only">{rowActionsHeader}</span>
          </th>
        ) : null}
      </tr>
    </thead>
  );
}

interface TableRowProps<T> {
  row: T;
  rowKey: string;
  visibleColumns: readonly DataTableColumn<T>[];
  selectable: boolean;
  isSelected: boolean;
  onToggleRow: (key: string, checked: boolean) => void;
  renderExpandedRow?: (row: T) => ReactNode;
  isExpanded: boolean;
  onToggleExpand: (key: string) => void;
  rowActions?: (row: T) => ReactNode;
  stickyFirstColumn: boolean;
  sticky: StickyLayout;
  isScrolledX: boolean;
  padding: CellPad;
  totalColSpan: number;
}

function TableRow<T>({
  row,
  rowKey,
  visibleColumns,
  selectable,
  isSelected,
  onToggleRow,
  renderExpandedRow,
  isExpanded,
  onToggleExpand,
  rowActions,
  stickyFirstColumn,
  sticky,
  isScrolledX,
  padding,
  totalColSpan,
}: TableRowProps<T>) {
  const t = useTranslations();
  const rowBgClass = isSelected
    ? 'bg-[color:var(--surface-selected)]'
    : 'bg-surface group-hover:bg-surface-hover';

  return (
    <Fragment>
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
              'w-12 min-w-[3rem] max-w-[3rem] px-0.5 py-1.5 align-middle',
              sticky.hasLeftSticky &&
                cn('sticky left-0 z-10 transition-colors', rowBgClass),
            )}
          >
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-label={
                isExpanded
                  ? t('table.collapseRow', { key: rowKey })
                  : t('table.expandRow', { key: rowKey })
              }
              onClick={() => onToggleExpand(rowKey)}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-muted transition-colors hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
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
              'w-11 min-w-[2.75rem] max-w-[2.75rem] px-0 py-1.5 text-center align-middle',
              sticky.hasLeftSticky &&
                cn(
                  'sticky z-10 transition-colors',
                  sticky.selectableStickyLeft,
                  rowBgClass,
                ),
            )}
          >
            <Checkbox
              checked={isSelected}
              onCheckedChange={(checked) => onToggleRow(rowKey, checked)}
              aria-label={t('table.select', { key: rowKey })}
            />
          </td>
        ) : null}

        {visibleColumns.map((col, idx) => {
          const isStickyCol =
            Boolean(col.sticky) || (stickyFirstColumn && idx === 0);
          const isLastSticky = idx === sticky.lastStickyColIdx;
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
                col.align === 'right' && 'text-right tabular-nums',
                col.align === 'center' && 'text-center',
                col.hideBelow && HIDE_BELOW_CLASSES[col.hideBelow],
                col.widthClassName,
                isStickyCol &&
                  cn(
                    'sticky z-10 transition-colors',
                    idx === 0 ? sticky.firstDataStickyLeft : 'left-0',
                    rowBgClass,
                    isLastSticky && isScrolledX && STICKY_EDGE_SHADOW,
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
              rowBgClass,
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
}

interface MobileListProps<T> {
  rows: readonly T[];
  getRowKey: (row: T) => string;
  renderMobileRow: (row: T) => ReactNode;
  selectable: boolean;
  selectedSet: ReadonlySet<string>;
  onToggleRow: (key: string, checked: boolean) => void;
  renderExpandedRow?: (row: T) => ReactNode;
  expandedSet: ReadonlySet<string>;
  onToggleExpand: (key: string) => void;
  rowActions?: (row: T) => ReactNode;
}

function MobileList<T>({
  rows,
  getRowKey,
  renderMobileRow,
  selectable,
  selectedSet,
  onToggleRow,
  renderExpandedRow,
  expandedSet,
  onToggleExpand,
  rowActions,
}: MobileListProps<T>) {
  const t = useTranslations();

  return (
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
                    onCheckedChange={(checked) => onToggleRow(key, checked)}
                    aria-label={t('table.select', { key })}
                  />
                </div>
              ) : null}
              <div className="min-w-0 flex-1">{renderMobileRow(row)}</div>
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
                    onClick={() => onToggleExpand(key)}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-foreground/5 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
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
  );
}

interface TableStatusProps {
  isLoading?: boolean;
  skeletonColumns?: number;
  skeletonRows?: number;
  error?: string | null;
  onRetry?: () => void;
  empty?: DataTableEmptyProps;
  searchQuery?: string;
  hasActiveFilter?: boolean;
  onClearFilters?: () => void;
}

function TableStatus({
  isLoading,
  skeletonColumns = 1,
  skeletonRows = 5,
  error,
  onRetry,
  empty,
  searchQuery,
  hasActiveFilter,
  onClearFilters,
}: TableStatusProps) {
  const t = useTranslations();

  if (isLoading) {
    return (
      <TableSkeleton
        columns={Math.max(1, skeletonColumns)}
        rows={skeletonRows}
      />
    );
  }

  return (
    <div className="px-4">
      {error ? (
        <ErrorState
          title={t('table.listError')}
          reason={error}
          onRetry={onRetry}
        />
      ) : (
        <EmptyState
          title={empty?.title}
          message={empty?.message}
          action={empty?.action}
          query={searchQuery}
          hasActiveFilter={hasActiveFilter}
          onClear={onClearFilters}
        />
      )}
    </div>
  );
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
  sorting,
  search,
  selection,
  expansion,
  density,
  empty,
  filterSlot,
  filterChips,
  hasActiveFilter = false,
  onClearFilters,
  toolbarActions,
  enableColumnVisibility = false,
  columnVisibility: controlledColVis,
  onColumnVisibilityChange,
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
  const searchPlaceholder = search?.placeholder ?? t('common.search');
  const selectable = Boolean(selection) && selection?.enabled !== false;
  const selectedKeys = selection?.keys ?? EMPTY_KEYS;
  const onSelectionChange = selection?.onChange;
  const enableDensityToggle = density ? (density.toggle ?? true) : false;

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
  const effectiveDensity = density?.value ?? internalDensity;
  const effectiveExpandedKeys = expansion?.keys ?? internalExpandedKeys;

  const setColVisible = (colId: string, nextVisible: boolean) => {
    if (onColumnVisibilityChange) {
      onColumnVisibilityChange(colId, nextVisible);
      return;
    }
    setInternalColVis((prev) => ({ ...prev, [colId]: nextVisible }));
  };

  const setDensity = (next: DensityMode) => {
    if (density?.onChange) {
      density.onChange(next);
      return;
    }
    setInternalDensity(next);
  };

  const toggleExpand = (key: string) => {
    if (expansion?.onToggle) {
      expansion.onToggle(key);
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
      return;
    }
    onSelectionChange(selectedKeys.filter((k) => k !== key));
  };

  const padding =
    (effectiveDensity && CELL_PAD[effectiveDensity]) ?? DEFAULT_CELL_PAD;
  const sticky = getStickyLayout(visibleColumns, {
    stickyFirstColumn,
    selectable,
    expandable: Boolean(expansion),
  });
  const showEmptyOrError = !isLoading && (Boolean(error) || rows.length === 0);
  const showMobileSort = Boolean(
    renderMobileRow &&
      sortableColumns.length > 0 &&
      (sorting?.onChange || sorting?.onSelect),
  );
  const totalColSpan =
    visibleColumns.length +
    (selectable ? 1 : 0) +
    (expansion ? 1 : 0) +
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
        bulkActions={selection?.bulkActions}
        onSearchChange={search?.onChange}
        searchValue={search?.value}
        searchPlaceholder={searchPlaceholder}
        filterSlot={filterSlot}
        toolbarActions={toolbarActions}
        showMobileSort={showMobileSort}
        sortableColumns={sortableColumns}
        sortField={sorting?.field}
        sortOrder={sorting?.order ?? 'asc'}
        onSortChange={sorting?.onChange}
        onSortSelect={sorting?.onSelect}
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
        <TableStatus
          isLoading
          skeletonColumns={totalColSpan}
          skeletonRows={skeletonRowCount}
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
            <MobileList
              rows={rows}
              getRowKey={getRowKey}
              renderMobileRow={renderMobileRow}
              selectable={selectable}
              selectedSet={selectedSet}
              onToggleRow={handleToggleRow}
              renderExpandedRow={expansion?.render}
              expandedSet={expandedSet}
              onToggleExpand={toggleExpand}
              rowActions={rowActions}
            />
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
              <TableHead
                visibleColumns={visibleColumns}
                expandable={Boolean(expansion)}
                selectable={selectable}
                hasRowActions={Boolean(rowActions)}
                rowActionsHeader={rowActionsHeader}
                hasSelectAll={rows.length > 0 && !error}
                allOnPageSelected={allOnPageSelected}
                someOnPageSelected={someOnPageSelected}
                onTogglePageRows={togglePageRows}
                sorting={sorting}
                stickyHeader={stickyHeader}
                stickyFirstColumn={stickyFirstColumn}
                sticky={sticky}
                isScrolledX={isScrolledX}
                padding={padding}
              />

              {!showEmptyOrError ? (
                <tbody className="divide-y divide-border">
                  {rows.map((row) => {
                    const key = getRowKey(row);
                    return (
                      <TableRow
                        key={key}
                        row={row}
                        rowKey={key}
                        visibleColumns={visibleColumns}
                        selectable={selectable}
                        isSelected={selectedSet.has(key)}
                        onToggleRow={handleToggleRow}
                        renderExpandedRow={expansion?.render}
                        isExpanded={expandedSet.has(key)}
                        onToggleExpand={toggleExpand}
                        rowActions={rowActions}
                        stickyFirstColumn={stickyFirstColumn}
                        sticky={sticky}
                        isScrolledX={isScrolledX}
                        padding={padding}
                        totalColSpan={totalColSpan}
                      />
                    );
                  })}
                </tbody>
              ) : null}
            </table>
          </div>

          {showEmptyOrError ? (
            <TableStatus
              error={error}
              onRetry={onRetry}
              empty={empty}
              searchQuery={search?.applied ?? search?.value}
              hasActiveFilter={hasActiveFilter}
              onClearFilters={onClearFilters}
            />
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
